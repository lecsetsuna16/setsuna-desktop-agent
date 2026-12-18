import json
import re
import asyncio
import base64
import io
from dataclasses import dataclass
from datetime import datetime
from typing import Optional, Callable, Any, List, Dict, Tuple
from pathlib import Path


import requests
import psutil
import win32con
import win32gui
import win32api
import win32process
from PIL import ImageGrab


def _load_completion():
    # Price metadata is unrelated to inference. Use the installed table even
    # on the first call, without a GitHub lookup on the critical path.
    import os
    os.environ["LITELLM_LOCAL_MODEL_COST_MAP"] = "True"
    from litellm import acompletion as complete
    return complete


async def acompletion(*args, **kwargs):
    # A first import can take seconds. Let voice startup share that time.
    complete = await asyncio.to_thread(_load_completion)
    return await complete(*args, **kwargs)


from ..config import ConfigManager
from ..config.config_manager import vision_default
from ..llm_response_utils import structured_reasoning_fallback
from ..logging_utils import content_logging_enabled, loggable
from ..model_routing import select_request_model, should_use_fallback
from . import memory_store
from .mcp_manager import MCPManager
from .conversation import (CACHE_BREAK, MEMORY_RULES, MEMORY_RULES_READ_ONLY,
                           ConversationContext, ConversationHistory, LLMResponse, log)
from .tool_calls import ToolCalls
from .skill_manager import skill_manager  # Skill 生态接口（预留）


# Longest edge of the screenshot sent to the model when "看屏幕" is on (about 2,600 image tokens on Claude).
VISION_MAX_EDGE = 1920
# Told to the model when "看屏幕" is on but this message goes without a screenshot, so it doesn't pretend to see.
VISION_MISSING_NOTE = (
    "[Screen] The user has screen sharing turned on, but no screenshot could be attached to this message, "
    "so you cannot see their screen right now. If they ask about it, say so honestly."
)


def _cursor_monitor_bbox() -> Optional[Tuple[int, int, int, int]]:
    """Rectangle of the monitor the mouse is on, in the virtual-desktop coordinates ImageGrab uses."""
    try:
        monitor = win32api.MonitorFromPoint(win32api.GetCursorPos(), win32con.MONITOR_DEFAULTTONEAREST)
        return tuple(win32api.GetMonitorInfo(monitor)["Monitor"])
    except Exception:
        return None


@dataclass
class _Attempt:
    desktop_history: Optional[ConversationHistory] = None
    requests: int = 0
    tools_started: bool = False


def _image_rejected(error):
    message = str(error).lower()
    return (any(kind in message for kind in ("image", "vision", "multimodal", "图片", "图像"))
            and any(reason in message for reason in ("unsupported", "not support", "not allowed",
                "not accept", "invalid", "only supports text", "text-only", "rejected", "unknown variant", "不支持", "无效")))


def _join_context(*parts: Optional[str]) -> Optional[str]:
    joined = "\n\n".join(p for p in parts if p)
    return joined or None


def _apply_cache_break(messages: list, cache: bool) -> list:
    """Resolve CACHE_BREAK in the system prompt before sending.

    Claude caches only up to an explicit cache_control mark, so the stable half becomes its own
    block carrying that mark. Other providers (DeepSeek caches common prefixes automatically)
    just get the plain text back.
    """
    resolved = []
    for message in messages:
        content = message.get("content") if isinstance(message, dict) else None
        if isinstance(content, str) and message.get("role") == "system" and CACHE_BREAK in content:
            stable, volatile = content.split(CACHE_BREAK, 1)
            if cache:
                blocks = [{"type": "text", "text": stable, "cache_control": {"type": "ephemeral"}}]
                if volatile.strip():
                    blocks.append({"type": "text", "text": volatile})
                message = {**message, "content": blocks}
            else:
                message = {**message, "content": f"{stable}\n\n{volatile}" if volatile.strip() else stable}
        resolved.append(message)
    return resolved


def _strip_thought_from_response(raw_response: str) -> str:
    """
    存入历史前清理两类会引发下一轮"偷懒跳过工具调用"的痕迹：

    1. thought 字段：直接删除。
       thought 里常含"调用工具执行"等决策描述，模型读到后会在
       下一轮相同场景中直接模仿输出 JSON，跳过实际工具调用。

    2. text_display 里的工具执行结果描述：保留情感句，清理执行句。
       形如"已为您打开 YouTube""Bilibili 也打开了"的句子会让
       模型推断"上下文中曾经成功执行过操作"，在新请求中认为
       无需再次调用工具。检测到执行特征词后，按标点切分保留
       后段的互动/情感句，去掉前段的执行描述。全为执行描述时
       用通用占位替换，确保历史不出现空消息。

    只处理能正常解析的 JSON，解析失败时原样返回，不影响主流程。
    """
    _TOOL_EXEC_KEYWORDS = re.compile(
        r'(?:打开了|开启了|已打开|已开启|已为您打开|帮您打开'
        r'|都.*打开|也.*打开了|为您打开|开了哦|打开啦)',
        re.UNICODE
    )
    try:
        obj = json.loads(raw_response)
        obj.pop("thought", None)

        display = obj.get("text_display", "")
        if display and _TOOL_EXEC_KEYWORDS.search(display):
            # 按句末标点切分，保留不含执行关键词的非空段落
            parts = re.split(r'[。！？～~]', display)
            parts = [p.strip() for p in parts if p.strip() and len(p.strip()) >= 4]
            parts = [p for p in parts if not _TOOL_EXEC_KEYWORDS.search(p)]
            obj["text_display"] = parts[-1] if parts else "嗯，搞定了哦。"

        return json.dumps(obj, ensure_ascii=False)
    except Exception:
        return raw_response


class LLMBackend(ConversationContext, ToolCalls):

    def __init__(self, config: ConfigManager, log_path: Optional[Path] = None, mcp_manager: Optional[MCPManager] = None):
        self.config = config
        self.log_path = log_path
        self.history = ConversationHistory(max_rounds=config.max_rounds)
        self._mcp_manager = mcp_manager
        self._subagent_results: Dict[str, str] = {}
        if mcp_manager is not None:
            memory_store.install_memory_tools(mcp_manager, config)

        self._active_model_name = None
        self._active_model_signature = None
        self._ocr_last_text = None
        self._ocr_same_count = 0
        self._ocr_disabled = False
        self._ip_context = None
        self._last_ip_fetch_time = 0
        self._on_activity_callback = None
        self._tool_intent_re: Optional[re.Pattern] = None  # built lazily, cached for lifetime
        self._auto_kw_scheduled: bool = False  # ensure background keyword generation runs once

        if config.enable_ip_context:
            import threading
            threading.Thread(target=self._fetch_ip_context_sync, daemon=True).start()

        # ── Skill 系统初始化 ──────────────────────────────────────────────────
        if config.skills_enabled:
            skill_manager.load_all()
            # TODO: 校验 skill 依赖的 MCP tools 是否已加载

    def set_on_activity_callback(self, callback: Callable[[], None]):
        self._on_activity_callback = callback

    def set_subagent_result(self, mode: str, report: str):
        self._subagent_results[mode] = report

    def _notify_activity(self):
        if self._on_activity_callback:
            self._on_activity_callback()

        import time
        current_time = time.time()
        if self.config.enable_ip_context and (self._ip_context is None or current_time - self._last_ip_fetch_time > 3600):
            import threading
            threading.Thread(target=self._fetch_ip_context_sync, daemon=True).start()

        self.reconnect()

    def _fetch_ip_context_sync(self):
        try:
            import time
            self._last_ip_fetch_time = time.time()
            response = requests.get("http://ip-api.com/json/?lang=zh-CN", timeout=5)
            if response.status_code == 200:
                data = response.json()
                if data.get("status") == "success":
                    ip = data.get("query")
                    country = data.get("country")
                    region = data.get("regionName")
                    city = data.get("city")
                    isp = data.get("isp")
                    new_ip_context = f"{ip} ({country}, {region}, {city}, ISP: {isp})"
                    if self._ip_context != new_ip_context:
                        self._ip_context = new_ip_context
                        print(f"[LLM] IP Context initialized: {self._ip_context}")
                else:
                    print(f"[LLM] IP-API error: {data.get('message')}")
        except Exception as e:
            print(f"[LLM] Failed to fetch IP context: {e}")

    def reconnect(self):
        llm_cfg = self.config.get_llm_config()
        model_type = llm_cfg["model_type"]
        model_name = llm_cfg["model_name"]
        api_key = llm_cfg["api_key"]
        base_url = llm_cfg.get("base_url", "")

        new_signature = (model_type, model_name, api_key, base_url)
        if new_signature == self._active_model_signature:
            return

        print(f"[LLM] Initializing LLM session for: {model_name}")
        self._active_model_name = model_name
        self._active_model_signature = new_signature
        print(f"[LLM] Client metadata initialized.")

    def _extract_tool_calls(self, response: Any) -> List[Any]:
        if isinstance(response, dict):
            choices = response.get("choices", [])
        else:
            choices = getattr(response, "choices", [])
        if not choices:
            return []
        first = choices[0]
        if isinstance(first, dict):
            message = first.get("message") or {}
        else:
            message = getattr(first, "message", None) or {}
        if isinstance(message, dict):
            tool_calls = message.get("tool_calls")
        else:
            tool_calls = getattr(message, "tool_calls", None)
        return tool_calls or []

    def _normalize_tool_call(self, tool_call: Any) -> Tuple[Optional[str], Optional[str], Any]:
        if isinstance(tool_call, dict):
            call_id = tool_call.get("id")
            func = tool_call.get("function") or {}
            name = func.get("name")
            arguments = func.get("arguments")
            return call_id, name, arguments
        call_id = getattr(tool_call, "id", None)
        func = getattr(tool_call, "function", None)
        name = getattr(func, "name", None) if func else None
        arguments = getattr(func, "arguments", None) if func else None
        return call_id, name, arguments

    def _extract_text_content(self, content: Any) -> str:
        if isinstance(content, list):
            for part in content:
                if isinstance(part, dict) and part.get("type") == "text":
                    return part.get("text", "")
            return ""
        return content if isinstance(content, str) else str(content)

    def _normalize_model_name(self, model_type: Any, model_name: str) -> str:
        if not model_name:
            return model_name
        if "/" in model_name:
            return model_name
        provider = None
        if model_type == "local":
            provider = "openai"
        elif model_type == 1:
            provider = "openai"
        elif model_type == 2:
            provider = "deepseek"
        elif model_type == 3:
            provider = "anthropic"
        elif model_type == 4:
            provider = "moonshot"
        elif model_type == 5:
            provider = "gemini"
        elif model_type == 6:
            provider = "xai"
        elif model_type in [7, 8, 9, 10]:
            provider = "openai"
        if provider:
            return f"{provider}/{model_name}"
        return model_name

    def _extract_litellm_message(self, response: Any) -> tuple[str, str]:
        if isinstance(response, dict):
            choices = response.get("choices", [])
        else:
            choices = getattr(response, "choices", [])
        if not choices:
            return "", ""
        first = choices[0]
        if isinstance(first, dict):
            message = first.get("message") or {}
        else:
            message = getattr(first, "message", None) or {}
        if isinstance(message, dict):
            raw_text = message.get("content") or ""
            reasoning = message.get("reasoning_content") or ""
        else:
            raw_text = getattr(message, "content", "") or ""
            reasoning = getattr(message, "reasoning_content", "") or ""
        if not isinstance(raw_text, str):
            raw_text = self._extract_text_content(raw_text)
        if not isinstance(reasoning, str):
            reasoning = str(reasoning)
        return raw_text, reasoning

    def _get_visible_processes_on_active_monitor(self) -> list:
        hwnd = win32gui.GetForegroundWindow()
        if not hwnd:
            return []
        active_monitor = win32api.MonitorFromWindow(hwnd, win32con.MONITOR_DEFAULTTONEAREST)
        results = []

        def enum_callback(handle, acc):
            if not win32gui.IsWindowVisible(handle):
                return
            title = win32gui.GetWindowText(handle)
            if not title:
                return
            monitor = win32api.MonitorFromWindow(handle, win32con.MONITOR_DEFAULTTONULL)
            if monitor != active_monitor:
                return
            _, pid = win32process.GetWindowThreadProcessId(handle)
            try:
                proc_name = psutil.Process(pid).name()
            except Exception:
                proc_name = "unknown"
            acc.append(f"{proc_name} | {title}")

        win32gui.EnumWindows(enum_callback, results)
        return sorted(set(results))

    def _prepare_image_base64(self) -> str:
        screenshot = ImageGrab.grab()
        img_byte_arr = io.BytesIO()
        screenshot.save(img_byte_arr, format="PNG")
        return base64.b64encode(img_byte_arr.getvalue()).decode("utf-8")

    def _prepare_vision_image_base64(self) -> str:
        """Screenshot for the model itself: the monitor under the mouse, shrunk to 1080p and saved as JPEG.
        A full 2K/4K PNG costs several times more tokens and can exceed the API's image size limit."""
        bbox = _cursor_monitor_bbox()
        shot = ImageGrab.grab(bbox=bbox, all_screens=True) if bbox else ImageGrab.grab()
        screenshot = shot.convert("RGB")
        screenshot.thumbnail((VISION_MAX_EDGE, VISION_MAX_EDGE))
        buffer = io.BytesIO()
        screenshot.save(buffer, format="JPEG", quality=85)
        return base64.b64encode(buffer.getvalue()).decode("utf-8")

    def _baidu_ocr(self, image_base64: str, api_key: str, secret_key: str) -> str:
        session = requests.Session()
        session.trust_env = False
        token_url = f"https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id={api_key}&client_secret={secret_key}"
        token_resp = session.get(token_url, timeout=10)
        if token_resp.status_code != 200:
            raise RuntimeError(token_resp.text)
        token_data = token_resp.json()
        access_token = token_data.get("access_token")
        if not access_token:
            raise RuntimeError(token_resp.text)
        request_url = "https://aip.baidubce.com/rest/2.0/ocr/v1/accurate_basic"
        params = {"image": image_base64}
        headers = {"content-type": "application/x-www-form-urlencoded"}
        ocr_resp = session.post(f"{request_url}?access_token={access_token}", data=params, headers=headers, timeout=15)
        if ocr_resp.status_code != 200:
            raise RuntimeError(ocr_resp.text)
        ocr_data = ocr_resp.json()
        words = [item.get("words", "") for item in ocr_data.get("words_result", [])]
        return "\n".join([w for w in words if w])

    def _tencent_ocr(self, image_base64: str, secret_id: str, secret_key: str) -> str:
        try:
            from tencentcloud.common import credential
            from tencentcloud.ocr.v20181119 import ocr_client, models
        except Exception as e:
            raise RuntimeError(f"Tencent OCR SDK not available: {e}")
        cred = credential.Credential(secret_id, secret_key)
        client = ocr_client.OcrClient(cred, "ap-shanghai")
        req = models.GeneralBasicOCRRequest()
        req.ImageBase64 = image_base64
        resp = client.GeneralBasicOCR(req)
        detections = resp.TextDetections or []
        texts = [item.DetectedText for item in detections if getattr(item, "DetectedText", None)]
        return "\n".join(texts)

    def _run_ocr(self, ocr_config: dict) -> str:
        image_base64 = self._prepare_image_base64()
        provider = ocr_config.get("provider")
        if provider == "baidu":
            return self._baidu_ocr(image_base64, ocr_config["api_key"], ocr_config["secret_key"])
        if provider == "tencent":
            return self._tencent_ocr(image_base64, ocr_config["secret_id"], ocr_config["secret_key"])
        raise RuntimeError(f"Unsupported OCR provider: {provider}")

    async def _get_ocr_context(self, ocr_config: Optional[dict] = None) -> Optional[str]:
        if ocr_config is None:
            ocr_config = self.config.get_ocr_config()
        ocr_active = ocr_config.get("enabled") and not self._ocr_disabled and not ocr_config.get("vlm_enabled", False)
        process_active = ocr_config.get("include_process_list", False)

        if not ocr_active and not process_active:
            return None

        blocks = []

        if ocr_active:
            try:
                ocr_text = await asyncio.to_thread(self._run_ocr, ocr_config)
                if ocr_text:
                    ocr_text = ocr_text.strip()
                    if ocr_text == self._ocr_last_text:
                        self._ocr_same_count += 1
                    else:
                        self._ocr_same_count = 0
                    self._ocr_last_text = ocr_text

                    if self._ocr_same_count >= 2:
                        self._ocr_disabled = True
                    else:
                        blocks.append(f"OCR Result:\n{ocr_text}")
            except Exception as e:
                print(f"[LLM] OCR Context Error: {e}")

        if process_active:
            try:
                process_items = await asyncio.wait_for(
                    asyncio.to_thread(self._get_visible_processes_on_active_monitor),
                    timeout=5
                )
            except asyncio.TimeoutError:
                process_items = []
            except Exception:
                process_items = []
            if process_items:
                process_text = "\n".join([f"- {item}" for item in process_items])
                blocks.append(f"Foreground Monitor Processes:\n{process_text}")

        if not blocks:
            return None
        return "\n\n".join(blocks)

    def _parse_response(self, text: str) -> LLMResponse:
        response = LLMResponse(raw_response=text)
        log(f"Raw response from API: {loggable(text)}")

        json_str = text.strip()
        if "```" in json_str:
            match = re.search(r"```(?:json)?\s*(.*?)\s*```", json_str, re.DOTALL)
            if match:
                json_str = match.group(1).strip()

        if not json_str.startswith("{"):
            match = re.search(r"({.*})", json_str, re.DOTALL)
            if match:
                json_str = match.group(1).strip()

        try:
            data = json.loads(json_str)
            response.emotion = data.get("emotion", "<E:smile>")
            response.text_display = data.get("text_display", "")
            response.text_tts = data.get("text_tts", response.text_display)
            return response
        except json.JSONDecodeError as e:
            log(f"JSON Parse Error: {e} | Candidate: {loggable(json_str)}")
            response.error = f"JSON parsing failed: {str(e)}"
            return response

    def _plain_text_fallback_response(self, text: str, reasoning: str = "") -> LLMResponse:
        """Keep a malformed chat response visible without feeding Chinese text to Japanese TTS."""
        clean = (text or "").strip()
        clean = re.sub(r"^```(?:text)?\s*|\s*```$", "", clean, flags=re.IGNORECASE).strip()
        paragraphs = [part.strip() for part in re.split(r"\n\s*\n", clean) if part.strip()]

        # DeepSeek occasionally puts an inner monologue in a leading parenthesized block.
        while len(paragraphs) > 1:
            first = paragraphs[0]
            if ((first.startswith("（") and first.endswith("）"))
                    or (first.startswith("(") and first.endswith(")"))
                    or first.lower().startswith("<think>")):
                paragraphs.pop(0)
            else:
                break

        display = "\n\n".join(paragraphs).strip() or clean
        response = LLMResponse(
            emotion="<E:smile>",
            text_display=display,
            text_tts="",
            thought=reasoning,
            raw_response=json.dumps({
                "emotion": "<E:smile>",
                "text_display": display,
                "text_tts": "",
            }, ensure_ascii=False),
            skip_tts=True,
        )
        log("Structured response repair failed; using display-only plain-text fallback")
        return response

    def _log_interaction(self, request_data: Any, response_raw: str):
        from io import StringIO
        from ..logging_utils import write_diagnostic
        import copy

        if not self.log_path: return

        def mask_base64(obj):
            if isinstance(obj, dict):
                new_dict = {}
                for k, v in obj.items():
                    if k == "url" and isinstance(v, str) and v.startswith("data:image/"):
                        new_dict[k] = v[:50] + "... [BASE64 TRUNCATED]"
                    elif k == "data" and isinstance(v, str) and len(v) > 200:
                        new_dict[k] = v[:50] + "... [BASE64 TRUNCATED]"
                    elif k == "content" and isinstance(v, str) and "[User IP:" in v:
                        import re
                        new_dict[k] = re.sub(r"\[User IP:.*?\]", "[User IP: MASKED]", v)
                    else:
                        new_dict[k] = mask_base64(v)
                return new_dict
            elif isinstance(obj, list):
                return [mask_base64(item) for item in obj]
            return obj

        try:
            safe_data = mask_base64(request_data)
            self.log_path.parent.mkdir(parents=True, exist_ok=True)
            if not content_logging_enabled():
                write_diagnostic(self.log_path, self._interaction_summary(safe_data, response_raw))
                return
            with StringIO() as f:
                ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                f.write(f"\n={'='*20} {ts} {'='*20}\n")
                if isinstance(safe_data, str):
                    f.write(f"[STATUS] {safe_data}\n")
                else:
                    if isinstance(safe_data, dict) and "messages" in safe_data:
                        msgs = safe_data["messages"]
                        if len(msgs) > 3:
                            compact_data = copy.deepcopy(safe_data)
                            compact_data["messages"] = [msgs[0], "... [HISTORY TRUNCATED] ...", msgs[-1]]
                            f.write(f"[REQUEST (COMPACT)]\n{json.dumps(compact_data, ensure_ascii=False, indent=2)}\n")
                        else:
                            f.write(f"[REQUEST]\n{json.dumps(safe_data, ensure_ascii=False, indent=2)}\n")
                    else:
                        f.write(f"[REQUEST]\n{json.dumps(safe_data, ensure_ascii=False, indent=2)}\n")

                f.write(f"[RESPONSE RAW]\n{response_raw}\n")
                write_diagnostic(self.log_path, f.getvalue())

        except Exception as e:
            print(f"[LLM] Logging error: {e}")

    @staticmethod
    def _interaction_summary(request_data: Any, response_raw: str) -> str:
        """Metadata-only entry: the system prompt carries the user's memory, so no text by default."""
        ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        if isinstance(request_data, str):
            # Exception text can echo the request, so it is hidden like any other content.
            return f"\n{'=' * 20} {ts} {'=' * 20}\n[STATUS] {request_data}\n{loggable(response_raw)}\n"
        data = request_data if isinstance(request_data, dict) else {}
        messages = data.get("messages") or []
        roles: Dict[str, int] = {}
        for message in messages:
            role = message.get("role", "?") if isinstance(message, dict) else "?"
            roles[role] = roles.get(role, 0) + 1
        role_text = ", ".join(f"{role} {count}" for role, count in roles.items())
        chars = len(json.dumps(messages, ensure_ascii=False))
        reasoning = "yes" if response_raw.startswith("[Reasoning]") else "no"
        return (f"\n{'=' * 20} {ts} {'=' * 20}\n"
                f"[REQUEST] model={data.get('model')} messages={len(messages)} ({role_text}) "
                f"chars={chars} tools={len(data.get('tools') or [])}\n"
                f"[RESPONSE] chars={len(response_raw)} reasoning={reasoning}\n")

    def _extract_usage_stats(self, response: Any) -> Tuple[Optional[int], Optional[int], Optional[int], Optional[int]]:
        usage = None
        if hasattr(response, "usage") and response.usage:
            usage = response.usage
        elif isinstance(response, dict):
            usage = response.get("usage")

        if usage:
            prompt = getattr(usage, "prompt_tokens", None) or usage.get("prompt_tokens") if isinstance(usage, dict) else getattr(usage, "prompt_tokens", None)
            if prompt is None:
                prompt = getattr(usage, "input_tokens", None) or (usage.get("input_tokens") if isinstance(usage, dict) else None)

            completion = getattr(usage, "completion_tokens", None) or (usage.get("completion_tokens") if isinstance(usage, dict) else None)
            if completion is None:
                completion = getattr(usage, "output_tokens", None) or (usage.get("output_tokens") if isinstance(usage, dict) else None)

            total = getattr(usage, "total_tokens", None) or (usage.get("total_tokens") if isinstance(usage, dict) else None)

            cached = None
            prompt_details = getattr(usage, "prompt_tokens_details", None) or (usage.get("prompt_tokens_details") if isinstance(usage, dict) else None)
            if prompt_details:
                cached = getattr(prompt_details, "cached_tokens", None) or (prompt_details.get("cached_tokens") if isinstance(prompt_details, dict) else None)

            if cached is None:
                cached = getattr(usage, "cached_tokens", None) or (usage.get("cached_tokens") if isinstance(usage, dict) else None)

            return prompt, completion, total, cached
        return None, None, None, None

    async def _call_litellm_raw(
        self,
        messages: list,
        model_name: str,
        model_type: Any,
        api_key: str,
        base_url: str,
        tools: Optional[List[Dict[str, Any]]] = None,
        tool_choice: Optional[str] = None,
        temperature: float = 0.7,
        top_p: float = 1.0,
        max_tokens: int = 500
    ) -> Tuple[Any, str, str, List[Any]]:
        resolved_model = self._normalize_model_name(model_type, model_name)
        # LiteLLM's DeepSeek adapter flattens content lists to text, silently
        # stripping images. Use its compatible serializer on the same endpoint.
        if resolved_model.startswith("deepseek/") and any(
            isinstance(msg.get("content"), list) and
            any(isinstance(part, dict) and part.get("type") == "image_url"
                for part in msg["content"]) for msg in messages
        ):
            import os
            base_url = base_url or os.environ.get("DEEPSEEK_API_BASE") or "https://api.deepseek.com"
            base_url = base_url.rstrip("/").removesuffix("/chat/completions")
            resolved_model = "openai/" + resolved_model.removeprefix("deepseek/")
            api_key = api_key or os.environ.get("DEEPSEEK_API_KEY")
            if not api_key:
                raise ValueError("Missing DeepSeek API key")
        if "gemini-3" in resolved_model.lower() and temperature < 1.0:
            print(f"[LLM] Overriding temperature for {resolved_model}: {temperature} -> 1.0 (Required for Gemini 3)")
            temperature = 1.0
        is_claude = resolved_model.startswith("anthropic/")
        messages = _apply_cache_break(messages, cache=is_claude)
        # Current Claude models reject temperature/top_p ("deprecated for this model"); let them use defaults.
        sampling = {} if is_claude else {"temperature": temperature, "top_p": top_p}
        if is_claude and self.config.get_llm_config().get("effort"):
            # Passed as Anthropic's own output_config: LiteLLM's reasoning_effort maps newer
            # Claude models to budget_tokens, which they reject.
            sampling["output_config"] = {"effort": self.config.get_llm_config()["effort"]}
        request_payload = {
            "model": resolved_model,
            "messages": messages,
            **sampling,
            "max_tokens": max_tokens
        }
        if base_url:
            request_payload["base_url"] = base_url
        if tools:
            request_payload["tools"] = tools
            if tool_choice:
                request_payload["tool_choice"] = tool_choice

        print(f"[LLM] Sending to {resolved_model}")
        response = await acompletion(
            model=resolved_model,
            messages=messages,
            **sampling,
            max_tokens=max_tokens,
            api_key=api_key or None,
            base_url=base_url or None,
            tools=tools or None,
            tool_choice=tool_choice or None
        )
        prompt_tokens, completion_tokens, total_tokens, cached_tokens = self._extract_usage_stats(response)
        if prompt_tokens is not None or completion_tokens is not None or total_tokens is not None or cached_tokens is not None:
            log(f"Token usage: prompt={prompt_tokens} completion={completion_tokens} total={total_tokens} cached={cached_tokens}")
        else:
            log("Token usage: unavailable")
        raw_text, reasoning = self._extract_litellm_message(response)
        for tag in ["think", "thinking"]:
            if f"<{tag}>" in raw_text:
                pattern = rf"<{tag}>(.*?)</{tag}>"
                match = re.search(pattern, raw_text, re.DOTALL)
                if match:
                    reasoning += match.group(1).strip()
                    raw_text = re.sub(pattern, "", raw_text, flags=re.DOTALL).strip()
        tool_calls = self._extract_tool_calls(response)
        log_content = f"[Reasoning]\n{reasoning}\n\n[Content]\n{raw_text}" if reasoning else raw_text
        self._log_interaction(request_payload, log_content)
        return response, raw_text, reasoning, tool_calls

    async def _query_litellm(
        self,
        messages: list,
        model_name: str,
        model_type: Any,
        api_key: str,
        base_url: str,
        temperature: float = 0.7,
        top_p: float = 1.0,
        max_tokens: int = 500
    ) -> LLMResponse:
        try:
            self._notify_activity()
            _, raw_text, reasoning, _ = await self._call_litellm_raw(
                messages,
                model_name,
                model_type,
                api_key,
                base_url,
                tools=None,
                tool_choice=None,
                temperature=temperature,
                top_p=top_p,
                max_tokens=max_tokens
            )
            self._notify_activity()
            if not raw_text:
                # Some DeepSeek-compatible endpoints occasionally put the complete
                # structured answer in reasoning_content while leaving content empty.
                reasoning_candidate = structured_reasoning_fallback(reasoning)
                if reasoning_candidate:
                    recovered = self._parse_response(reasoning_candidate)
                    if not recovered.error:
                        log("Recovered structured response from reasoning_content")
                        return recovered

                log("Chat model returned empty content; requesting one structured retry")
                retry_messages = list(messages)
                retry_messages.append({
                    "role": "user",
                    "content": (
                        "Return the answer to the preceding request again. Put the final answer in "
                        "message.content as ONLY valid JSON with thought, emotion, text_display, "
                        "and text_tts. Do not leave message.content empty."
                    ),
                })
                try:
                    _, retry_text, retry_reasoning, _ = await self._call_litellm_raw(
                        retry_messages,
                        model_name,
                        model_type,
                        api_key,
                        base_url,
                        tools=None,
                        tool_choice=None,
                        temperature=min(temperature, 0.3),
                        top_p=top_p,
                        max_tokens=max_tokens,
                    )
                    self._notify_activity()
                    retry_candidate = (retry_text or "").strip()
                    if not retry_candidate:
                        retry_candidate = structured_reasoning_fallback(retry_reasoning)
                    if retry_candidate:
                        retried_response = self._parse_response(retry_candidate)
                        retried_response.thought = (
                            "" if retry_candidate == (retry_reasoning or "").strip()
                            else retry_reasoning
                        )
                        if not retried_response.error:
                            return retried_response
                except Exception as retry_error:
                    log(f"Empty response retry failed: {retry_error}")
                return LLMResponse(
                    error="Empty response from LLM after one retry",
                    thought=reasoning,
                )

            llm_resp = self._parse_response(raw_text)
            llm_resp.thought = reasoning
            if not llm_resp.error:
                return llm_resp

            log("Chat response was not valid JSON; requesting one structured repair")
            repair_messages = list(messages)
            repair_messages.append({"role": "assistant", "content": raw_text})
            repair_messages.append({
                "role": "user",
                "content": (
                    "Convert your previous answer to the exact JSON schema required by the system prompt. "
                    "Return ONLY valid JSON with thought, emotion, text_display, and text_tts; "
                    "no Markdown or extra text."
                ),
            })
            try:
                _, repaired_text, repaired_reasoning, _ = await self._call_litellm_raw(
                    repair_messages,
                    model_name,
                    model_type,
                    api_key,
                    base_url,
                    tools=None,
                    tool_choice=None,
                    temperature=min(temperature, 0.3),
                    top_p=top_p,
                    max_tokens=max_tokens,
                )
                self._notify_activity()
                if repaired_text:
                    repaired_response = self._parse_response(repaired_text)
                    repaired_response.thought = repaired_reasoning or reasoning
                    if not repaired_response.error:
                        return repaired_response
            except Exception as repair_error:
                log(f"Structured response repair request failed: {repair_error}")

            return self._plain_text_fallback_response(raw_text, reasoning)
        except Exception as e:
            self._log_interaction("EXCEPTION", str(e))
            return LLMResponse(error=str(e))

    async def query_raw(
        self,
        messages: list,
        temperature: float = 0.7,
        top_p: float = 1.0,
        max_tokens: int = 500,
        tools: Optional[List[Dict[str, Any]]] = None,
        tool_choice: Optional[str] = None
    ) -> Dict[str, Any]:
        llm_cfg = self.config.get_llm_config()
        self._notify_activity()
        _, raw_text, reasoning, tool_calls = await self._call_litellm_raw(
            messages,
            llm_cfg["model_name"],
            llm_cfg["model_type"],
            llm_cfg["api_key"],
            llm_cfg.get("base_url", ""),
            tools=tools,
            tool_choice=tool_choice,
            temperature=temperature,
            top_p=top_p,
            max_tokens=max_tokens
        )
        self._notify_activity()
        return {
            "raw_text": raw_text,
            "reasoning": reasoning,
            "tool_calls": tool_calls
        }

    async def query(self, question: str, history: Optional[ConversationHistory] = None, extra_context: Optional[str] = None, pack_id: Optional[str] = None, source: str = "desktop") -> LLMResponse:
        # Pin this turn before tool preparation, OCR or any network await.
        shared = history is None
        history = self.history if shared else history
        if source == "desktop" and getattr(self._mcp_manager, "enabled", False):
            prepare = getattr(self._mcp_manager, "prepare_tools", None)
            if prepare:
                await prepare()
        if shared and history is not self.history:
            return LLMResponse(error="Conversation changed")
        memory_store.begin_turn(source, question, pack_id)
        llm_config = self.config.get_llm_config()
        model_type = llm_config["model_type"]
        api_key = llm_config["api_key"]
        base_url = llm_config.get("base_url", "")

        # ── 可选手动路由逻辑 ──────────────────────────────────────────────────
        # routing_enabled=false 时，聊天、工具与 Skill 均统一使用 model_name。
        # routing_enabled=true 时，默认走 chat，命中工具意图才升级到 main。
        # chat 偶尔误判（自己决定调工具）代价 = 多一轮 LLM，稍慢；
        # reasoner 做纯聊天代价 = 思考模式开销，每次多 8s+，体验差。
        #
        # 开启后的规则（MCP 启用时）：
        #   - 命中 _TOOL_INTENT → main 模型（reasoner，工具调用更可靠）
        #   - 未命中            → chat 模型（低延迟）
        # MCP 未启用时走 chat；未填 chat_model_name 时仍走 main。
        _routing_enabled = llm_config.get("routing_enabled", False)
        _mcp_active = (
            self._mcp_manager is not None
            and self._mcp_manager.enabled
            and self._mcp_manager.has_tools()
            and source == "desktop"
        )

        # ── Skill 路由提升（路由前预计算，结果复用于 _build_messages）────────
        # 只调用一次 match()，后续通过参数传入，不重复计算
        _matched_skills = skill_manager.match(question) if self.config.skills_enabled else []
        _skill_wants_reasoner = skill_manager.requires_reasoner(_matched_skills)

        # 路由关闭时不要构建关键词正则，也不要启动缺失关键词的后台生成任务。
        _has_tool_intent = False
        if _routing_enabled:
            _has_tool_intent = bool(self._get_tool_intent_re().search(question))

        model_name, _route_reason = select_request_model(
            llm_config,
            mcp_active=_mcp_active,
            has_tool_intent=_has_tool_intent,
            skill_wants_reasoner=_skill_wants_reasoner,
        )
        log(f"[Router] {_route_reason}")
        # ──────────────────────────────────────────────────────────────────────

        current_signature = (model_type, model_name, api_key, base_url)
        if current_signature != self._active_model_signature:
            self.reconnect()

        try:
            ocr_config = self.config.get_ocr_config()
            ocr_context = None
            image_base64 = None

            vision_wanted = False
            def can_see(name):
                if name == llm_config["model_name"] or llm_config.get("vision_explicit"):
                    return bool(llm_config.get("vision"))
                return vision_default(model_type, name)

            image_capable = can_see(model_name)
            if source == "desktop":
                ocr_context = await self._get_ocr_context(ocr_config)
                # Read the switch live (not from ocr_config above): it may have been turned off while OCR ran.
                vision_wanted = self.config.screen_vision_on
                if vision_wanted and image_capable:
                    try:
                        image_base64 = await asyncio.wait_for(
                            asyncio.to_thread(self._prepare_vision_image_base64),
                            timeout=10
                        )
                    except Exception as e:
                        log(f"[Vision] Screenshot failed, sending text only: {type(e).__name__}")
                        image_base64 = None
                    if not self.config.screen_vision_on:
                        vision_wanted, image_base64 = False, None  # switched off during the capture

            if shared and history is not self.history:
                return LLMResponse(error="Conversation changed")
            context = extra_context or ocr_context
            if vision_wanted and not image_base64:
                context = _join_context(context, VISION_MISSING_NOTE)
            if image_base64:
                messages = self._build_messages_with_image(question, context, image_base64, history, pack_id=pack_id, source=source, matched_skills=_matched_skills)
            else:
                messages = self._build_messages(question, context, history, pack_id=pack_id, source=source, matched_skills=_matched_skills)
            processed_question = self._extract_text_content(messages[-1]["content"])
            tools: List[Dict[str, Any]] = []
            max_tool_rounds = 0
            if source == "desktop" and self._mcp_manager and self._mcp_manager.enabled and self._mcp_manager.has_tools():
                tools = self._mcp_manager.get_tools(public_only=True)
                max_tool_rounds = max(self._mcp_manager.max_tool_rounds, 0)
            prompt_parts = []
            if self.config.enable_time_context:
                prompt_parts.append("time")
            if self.config.enable_ip_context and self._ip_context:
                prompt_parts.append("ip")
            if ocr_context:
                if "OCR Result" in ocr_context:
                    prompt_parts.append("ocr")
                if "Foreground Monitor Processes" in ocr_context:
                    prompt_parts.append("process")
                if "OCR Result" not in ocr_context and "Foreground Monitor Processes" not in ocr_context:
                    prompt_parts.append("extra_context")
            if image_base64 and image_capable:
                prompt_parts.append("image")

            if history.get_messages():
                prompt_parts.append("history")

            supported_types = {"local", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10}
            _flash_rounds = min(max_tool_rounds, 6)

            async def _ask(messages, model, rounds, attempt):
                if shared and history is not self.history:
                    return LLMResponse(error="Conversation changed")
                if model_type not in supported_types:
                    return LLMResponse(error=f"Unsupported model type: {model_type}")
                options = dict(temperature=llm_config.get("temperature", 0.7),
                               top_p=llm_config.get("top_p", 1.0),
                               max_tokens=llm_config.get("max_tokens", 500))
                if tools:
                    try:
                        return await self._query_with_tools(
                            messages, model, model_type, api_key, base_url, tools=tools,
                            max_tool_rounds=rounds, pack_id=pack_id, original_question=question,
                            attempt=attempt, **options)
                    except Exception as exc:
                        if attempt.requests != 1 or not image_base64 or not _image_rejected(exc):
                            raise
                        return LLMResponse(error=str(exc))
                return await self._query_litellm(
                    messages, model, model_type, api_key, base_url, **options)

            def text_only():
                nonlocal context, image_base64
                image_base64 = None
                context = _join_context(context, VISION_MISSING_NOTE)
                return self._build_messages(question, context, history, pack_id=pack_id,
                                            source=source, matched_skills=_matched_skills)

            async def request(messages, model, rounds):
                nonlocal processed_question
                attempt = _Attempt(desktop_history=history if shared else None)
                response = await _ask(messages, model, rounds, attempt)
                if shared and history is not self.history:
                    return LLMResponse(error="Conversation changed"), True
                if (image_base64 and not attempt.tools_started and attempt.requests <= 1
                        and _image_rejected(response.error)):
                    log("[Vision] Model rejected the screenshot, retrying text only")
                    messages = text_only()
                    processed_question = self._extract_text_content(messages[-1]["content"])
                    response = await _ask(messages, model, rounds, attempt)
                return response, attempt.tools_started

            response, tools_started = await request(messages, model_name, _flash_rounds)
            # Retrying a different route after a tool ran can replay a side effect.
            if not tools_started and should_use_fallback(
                llm_config, has_error=bool(response.error), has_tools=bool(tools),
                selected_model=model_name,
            ):
                fallback = llm_config["fallback_model_name"]
                log(f"[Router] {model_name} failed → fallback: {fallback}")
                if image_base64 and (not can_see(fallback) or not self.config.screen_vision_on):
                    messages = text_only()
                elif image_base64:
                    messages = self._build_messages_with_image(
                        question, context, image_base64, history, pack_id=pack_id,
                        source=source, matched_skills=_matched_skills)
                else:
                    messages = self._build_messages(question, context, history, pack_id=pack_id,
                                                    source=source, matched_skills=_matched_skills)
                processed_question = self._extract_text_content(messages[-1]["content"])
                response, _ = await request(messages, fallback, max_tool_rounds)

        except Exception as e:
            response = LLMResponse(error=f"Request Failed: {e}")

        if not response.error and response.text_display and (not shared or history is self.history):
            history.add("user", processed_question)
            # ── FIX: 存入历史前去掉 thought 字段 ──────────────────────────────
            # 原因：历史中的 thought 会暴露上一轮的决策逻辑（如"调用工具执行"），
            # 导致模型在下一轮看到历史后直接模仿输出 JSON，跳过实际工具调用。
            history.add("assistant", _strip_thought_from_response(response.raw_response))
            # ──────────────────────────────────────────────────────────────────
            if source == "desktop":
                asyncio.create_task(self._write_daily_log(question, pack_id))

        return response

    async def query_idle(self, question: str, pack_id: Optional[str] = None) -> LLMResponse:
        history = self.history
        llm_config = self.config.get_llm_config()
        model_type = llm_config["model_type"]
        # 单模型模式下空闲触发同样使用 model_name；仅显式开启路由时使用 chat。
        _chat_model = (
            llm_config.get("chat_model_name", "")
            if llm_config.get("routing_enabled", False)
            else ""
        )
        model_name = _chat_model if _chat_model else llm_config["model_name"]
        api_key = llm_config["api_key"]
        base_url = llm_config.get("base_url", "")

        current_signature = (model_type, model_name, api_key, base_url)
        if current_signature != self._active_model_signature:
            self.reconnect()

        try:
            messages = self._build_messages(question, extra_context=None, history=history, pack_id=pack_id, source="idle_trigger")

            supported_types = {"local", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10}
            if model_type in supported_types:
                response = await self._query_litellm(
                    messages,
                    model_name,
                    model_type,
                    api_key,
                    base_url,
                    temperature=llm_config.get("temperature", 0.7),
                    top_p=llm_config.get("top_p", 1.0),
                    max_tokens=llm_config.get("max_tokens", 500)
                )
            else:
                response = LLMResponse(error=f"Unsupported model type: {model_type}")
        except Exception as e:
            response = LLMResponse(error=f"Request Failed: {e}")

        if not response.error and response.text_display and history is self.history:
            history.add("user", "Automatic idle trigger")
            history.add("assistant", _strip_thought_from_response(response.raw_response))

        return response

    def clear_history(self) -> None:
        self.history = ConversationHistory(max_rounds=self.history.max_rounds)
