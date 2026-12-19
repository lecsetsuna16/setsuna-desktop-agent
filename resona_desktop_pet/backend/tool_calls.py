"""Tool selection, per-turn tool execution and tool context reduction."""
import asyncio
import json
import logging
import re
from typing import Any, Dict, List, Optional

from ..llm_response_utils import structured_reasoning_fallback
from ..logging_utils import loggable
from .conversation import LLMResponse, log


class ToolCalls:
    """Operations shared by desktop tool requests and subagent continuations."""

    async def _run_subagent(
        self,
        tool_name: str,
        user_question: str,
        pack_id: Optional[str]
    ) -> str:
        if not self._mcp_manager:
            return "SubAgent error: MCP manager not available."

        log(f"[SubAgent] Initializing delegation: {tool_name}")

        mode = "battle" if "battle" in tool_name else "turn"

        if mode in self._subagent_results:
            del self._subagent_results[mode]

        try:
            res = await self._mcp_manager.call_tool(tool_name, {"question": user_question})
            log(f"[SubAgent] Call tool result: {loggable(res)}")

            if not res or not res.strip():
                return f"SubAgent error: MCP tool '{tool_name}' returned empty result."

            try:
                res_data = json.loads(res) if isinstance(res, str) else res
            except json.JSONDecodeError:
                res_data = {"status": "ok", "message": res}

            if isinstance(res_data, dict) and res_data.get("status") == "delegate":
                log(f"[SubAgent] Waiting for Java Mod to finish {mode}...")

                timeout = 600
                import time
                start_wait = time.time()
                while mode not in self._subagent_results:
                    if time.time() - start_wait > timeout:
                        return f"SubAgent error: Timeout waiting for Java Mod ({mode}) to report result."
                    await asyncio.sleep(0.5)

                report = self._subagent_results.pop(mode)
                log(f"[SubAgent] Received result from Java Mod: {loggable(report[:100])}")
                return report
            elif isinstance(res_data, dict) and res_data.get("status") == "error":
                return f"SubAgent delegation failed: {res_data.get('message', 'Unknown error')}"
            else:
                return str(res)
        except Exception as e:
            import traceback
            log(f"[SubAgent] Fatal Error: {traceback.format_exc()}")
            return f"SubAgent delegation error: {e}"

    def _get_tool_intent_re(self) -> re.Pattern:
        """Build and cache the tool-intent regex.
        On first call, static base pattern is extended with ROUTING_KEYWORDS
        declared in loaded MCP source files. Result is cached for the lifetime
        of this backend instance (MCPs don't change at runtime)."""
        if self._tool_intent_re is not None:
            return self._tool_intent_re

        _base = (
            # 打开/启动/操作 动词（带或不带"帮"前缀）
            r"(帮.{0,6})?(打开|开启|启动|运行|关闭|播放|搜索|查一下|查查|查询|获取|抓取|爬取|看看|查看|列出|读取|写入|保存|记录|设置|修改|新建|创建|删除|移动|复制|重命名|清空)"
            # 打开+宾语（网页/软件）
            r"|打开.{0,20}(网页|网站|软件|程序|视频|音乐|浏览器|应用|app)"
            # 常见网站/平台/应用名
            r"|(youtube|bilibili|github|google|spotify|b站|油管|百度|网易云|网易"
            r"|哔哩|qq音乐|qq|steam|twitter|微博|知乎|微信|抖音|钉钉|支付宝"
            r"|vscode|notepad|记事本|计算器|word|excel|ppt|powerpoint|wps)"
            # 实时信息查询
            r"|(实时|当前|最新|今天|今日|现在).{0,20}(价格|行情|汇率|天气|气温|温度|股价|指数|期货|涨跌)"
            r"|查.{0,10}(股票|基金|期货|外汇|汇率|比特币|以太坊|纳斯达克|道琼斯|标普|恒生|A股|港股).{0,10}(价格|行情|走势|多少|涨|跌)"
            r"|(股票|基金|期货|外汇|汇率|比特币|以太坊|纳斯达克|道琼斯|标普).{0,10}(价格|行情|走势|多少)"
            # 定时提醒
            r"|\d+\s*(秒|分钟|小时).{0,6}(后|之后).{0,8}(提醒|叫我|通知)"
            r"|(提醒|定时|闹钟).{0,20}(我|一下)"
            # shell/命令行
            r"|用\s*(cmd|powershell|命令行|终端)"
            # 文件/目录操作
            r"|(文件夹|目录|文件).{0,10}(里|内|有什么|有哪些|列出|查看|看看|打开)"
            r"|(删除|清空).{0,20}(文件|文件夹|目录|所有|全部)"
            # 自然语言价格/信息查询
            r"|告诉我.{0,15}(价格|多少|结果|怎么样|信息|行情|天气|排名|比分|结果)"
            r"|(多少钱|什么价|机票|航班).{0,20}"
            # 音乐控制/感知
            r"|(暂停|继续播放|下一首|上一首|换首歌|切歌|停止播放|往上切|往下切|往前切|往后切|随机切|切一首|切到下一|切到上一)"
            r"|(在听什么|听的什么|现在听|帮我看看.{0,6}音乐|播放什么|听什么歌|猜猜.{0,6}(听|放))"
        )

        # Extend with ROUTING_KEYWORDS from loaded MCP source files
        if self._mcp_manager:
            dynamic_kw = self._mcp_manager.get_routing_keywords()
            if dynamic_kw:
                dynamic_part = "|".join(re.escape(k) for k in dynamic_kw)
                _base = _base + "|" + dynamic_part

        self._tool_intent_re = re.compile(_base, re.IGNORECASE)

        # Schedule one-time background generation for MCPs missing ROUTING_KEYWORDS
        if not self._auto_kw_scheduled and self._mcp_manager:
            self._auto_kw_scheduled = True
            try:
                loop = asyncio.get_event_loop()
                if loop.is_running():
                    asyncio.ensure_future(self._generate_missing_routing_keywords())
            except Exception:
                pass

        return self._tool_intent_re

    async def _generate_missing_routing_keywords(self) -> None:
        """For each loaded MCP missing ROUTING_KEYWORDS, call chat LLM to generate keywords
        and persist them in auto_keywords.json (protected from LLM tool writes)."""
        if not self._mcp_manager:
            return
        missing = self._mcp_manager.get_mcps_needing_keywords()
        if not missing:
            return

        llm_cfg = self.config.get_llm_config()
        chat_model = (
            llm_cfg.get("chat_model_name", "")
            if llm_cfg.get("routing_enabled", False)
            else ""
        ) or llm_cfg.get("model_name", "")
        if not chat_model:
            return

        _log = logging.getLogger(__name__)
        _log.info(f"[LLM] Auto-generating routing keywords for {len(missing)} MCP(s): {[s for s, _ in missing]}")

        for server_name, tools_info in missing:
            try:
                prompt = (
                    f"以下是MCP插件「{server_name}」的工具列表：\n{tools_info}\n\n"
                    f"请生成5-10个中文关键词，用户说这些词时很可能需要用到这个插件。\n"
                    f"只输出JSON数组，例如：[\"关键词1\", \"关键词2\"]，不输出其他内容。"
                )
                _, raw_text, _, _ = await self._call_litellm_raw(
                    messages=[{"role": "user", "content": prompt}],
                    model_name=chat_model,
                    model_type=llm_cfg.get("model_type"),
                    api_key=llm_cfg.get("api_key", ""),
                    base_url=llm_cfg.get("base_url", ""),
                    tools=None,
                    tool_choice=None,
                    temperature=0.3,
                    top_p=1.0,
                    max_tokens=200,
                )
                import json as _json
                m = re.search(r'\[[\s\S]*?\]', raw_text or "")
                if m:
                    kws = _json.loads(m.group(0))
                    if isinstance(kws, list) and kws:
                        self._mcp_manager.save_auto_keyword(server_name, kws)
                        self._tool_intent_re = None  # invalidate cache to include new keywords
            except Exception as e:
                _log.warning(f"[LLM] Auto keyword generation failed for {server_name}: {e}")

    def _prune_mcp_messages(self, messages: List[Dict[str, Any]], pattern: str) -> List[Dict[str, Any]]:
        if not pattern:
            return messages

        groups: List[List[int]] = []

        i = 0
        while i < len(messages):
            msg = messages[i]
            if msg.get("role") == "assistant" and msg.get("tool_calls"):
                tool_calls = msg["tool_calls"]
                matches = any(re.match(pattern, tc.get("function", {}).get("name", "")) for tc in tool_calls)

                if matches:
                    group = [i]
                    j = i + 1
                    while j < len(messages) and messages[j].get("role") == "tool":
                        group.append(j)
                        j += 1
                    groups.append(group)
                    i = j
                    continue
            i += 1

        if len(groups) <= 3:
            return messages

        indices_to_remove = set()
        for group in groups[:-3]:
            for idx in group:
                indices_to_remove.add(idx)

        if not indices_to_remove:
            return messages

        new_messages = [msg for i, msg in enumerate(messages) if i not in indices_to_remove]
        log(f"[LLM] Pruned {len(indices_to_remove)} old messages from context using pattern '{pattern}'.")
        return new_messages

    async def _query_with_tools(
        self,
        messages: list,
        model_name: str,
        model_type: Any,
        api_key: str,
        base_url: str,
        tools: List[Dict[str, Any]],
        max_tool_rounds: int,
        temperature: float = 0.7,
        top_p: float = 1.0,
        max_tokens: int = 500,
        pack_id: Optional[str] = None,
        original_question: str = "",
        attempt=None,
    ) -> LLMResponse:
        def stale():
            return (attempt is not None and attempt.desktop_history is not None
                    and attempt.desktop_history is not self.history)

        allowed = {t["function"]["name"]: t["function"] for t in tools}
        # A library page is stable within a single turn until a player command changes it.
        pages = {}
        finish_without_tools = False
        attempted_retry = False
        if max_tool_rounds <= 0:
            return LLMResponse(error="Tool call exceeded max rounds")

        for _ in range(max_tool_rounds):
            if stale():
                return LLMResponse(error="Conversation changed")
            if len(messages) > 10:
                prefixes = {}
                for msg in messages:
                    if msg.get("role") == "assistant" and msg.get("tool_calls"):
                        for tc in msg["tool_calls"]:
                            name = tc.get("function", {}).get("name", "")
                            p = name.split("_")[0] if "_" in name else ""
                            if p: prefixes[p] = prefixes.get(p, 0) + 1

                if prefixes:
                    top_prefix = max(prefixes, key=prefixes.get)
                    pattern = f"^{top_prefix}_(?!get_manual).*"
                    messages = self._prune_mcp_messages(messages, pattern)

            self._notify_activity()
            if attempt is not None:
                attempt.requests += 1
            _, raw_text, reasoning, tool_calls = await self._call_litellm_raw(
                messages,
                model_name,
                model_type,
                api_key,
                base_url,
                tools=None if attempted_retry or finish_without_tools else tools,
                tool_choice=None if attempted_retry or finish_without_tools else "auto",
                temperature=temperature,
                top_p=top_p,
                max_tokens=max_tokens
            )
            self._notify_activity()

            if tool_calls:
                if attempted_retry or finish_without_tools:
                    return LLMResponse(error="Unexpected tool call during response repair")
                if attempt is not None:
                    attempt.tools_started = True
                serializable_tool_calls = []
                for tc in tool_calls:
                    if hasattr(tc, "model_dump"):
                        serializable_tool_calls.append(tc.model_dump())
                    elif hasattr(tc, "dict"):
                        serializable_tool_calls.append(tc.dict())
                    elif isinstance(tc, dict):
                        serializable_tool_calls.append(tc)
                    else:
                        serializable_tool_calls.append(dict(tc))

                asst_msg = {"role": "assistant", "content": raw_text or "", "tool_calls": serializable_tool_calls}
                if reasoning:
                    asst_msg["reasoning_content"] = reasoning
                messages.append(asst_msg)
                for tool_call in tool_calls:
                    if stale():
                        return LLMResponse(error="Conversation changed")
                    call_id, name, arguments = self._normalize_tool_call(tool_call)
                    if not name:
                        messages.append({"role": "tool", "content": "Tool call missing name.", "tool_call_id": call_id or ""})
                        continue
                    tool_meta = self._mcp_manager.get_tool_metadata(name) if self._mcp_manager else {}
                    parsed_args: Dict[str, Any] = {}
                    if isinstance(arguments, str):
                        if arguments.strip():
                            try:
                                parsed_args = json.loads(arguments)
                            except Exception as e:
                                parsed_args = {"_error": f"Invalid arguments: {e}", "_raw": arguments}
                    elif isinstance(arguments, dict):
                        parsed_args = arguments

                    if not isinstance(parsed_args, dict):
                        parsed_args = {"_error": "Expected an object"}
                    definition = allowed.get(name)
                    props = (definition or {}).get("parameters", {}).get("properties", {})
                    if definition is None or not self._mcp_manager.enabled or any(
                        key in parsed_args and "enum" in spec and parsed_args[key] not in spec["enum"]
                        for key, spec in props.items() if isinstance(spec, dict)
                    ):
                        messages.append({"role": "tool", "content": "Tool or option unavailable this turn.",
                                         "tool_call_id": call_id or ""})
                        continue
                    page = None
                    if name == "setsuna_local_music":
                        if parsed_args.get("command") == "list":
                            page = json.dumps([parsed_args.get("query", ""), parsed_args.get("offset", 0)])
                            if page in pages:
                                # Reuse the tool result and require a final answer instead of polling forever.
                                messages.append({"role": "tool", "content": pages[page],
                                                 "tool_call_id": call_id or ""})
                                finish_without_tools = True
                                continue
                        else:
                            pages.clear()
                    if pack_id:
                        parsed_args = dict(parsed_args, pack_id=pack_id)

                    try:
                        self._notify_activity()
                        if tool_meta.get("subagent"):
                            log(f"[LLM] Delegating '{name}' to SubAgent with question: {loggable(original_question)}")
                            tool_result = await self._run_subagent(name, original_question, pack_id)
                            log(f"[LLM] SubAgent '{name}' finished. Result summary: {loggable(tool_result[:200])}")
                        else:
                            tool_result = await self._mcp_manager.call_tool(name, parsed_args)
                        self._notify_activity()
                    except Exception as e:
                        tool_result = f"Tool error: {e}"

                    if not isinstance(tool_result, str):
                        tool_result = str(tool_result)

                    if page is not None:
                        pages[page] = tool_result
                    if not tool_meta.get("subagent"):
                        log(f"[LLM] Called tool {name}, result: {loggable(tool_result)}")

                    messages.append({"role": "tool", "content": tool_result, "tool_call_id": call_id or ""})
                continue

            if raw_text:
                llm_resp = self._parse_response(raw_text)
                llm_resp.thought = reasoning
                if not llm_resp.error:
                    return llm_resp
                if not attempted_retry:
                    attempted_retry = True
                    retry_msg = {"role": "assistant", "content": raw_text}
                    if reasoning:
                        retry_msg["reasoning_content"] = reasoning
                    messages.append(retry_msg)
                    messages.append({"role": "user", "content": "Your response is not valid JSON. Please return ONLY valid JSON, no other text."})
                    continue
                return llm_resp

            reasoning_candidate = structured_reasoning_fallback(reasoning)
            if reasoning_candidate:
                recovered = self._parse_response(reasoning_candidate)
                if not recovered.error:
                    log("Recovered structured tool-path response from reasoning_content")
                    return recovered

            if not attempted_retry:
                attempted_retry = True
                empty_msg = {"role": "assistant", "content": raw_text or ""}
                if reasoning:
                    empty_msg["reasoning_content"] = reasoning
                messages.append(empty_msg)
                messages.append({"role": "user", "content": "Your response is empty. Please return ONLY valid JSON."})
                continue

            return LLMResponse(error="Empty response from LLM")

        return LLMResponse(error=f"Tool call exceeded max rounds ({max_tool_rounds})")
