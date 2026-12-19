"""The "看屏幕" menu switch: lasts only for this run, never lands in config.cfg, and sends a 1080p JPEG."""
import asyncio
import base64
import configparser
import io
import os
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
from PIL import Image
from PySide6.QtWidgets import QApplication

from resona_desktop_pet.backend import llm_backend
from resona_desktop_pet.config.config_manager import ConfigManager
from resona_desktop_pet.ui.luna.io_overlay import IOOverlay

SAVED = "[General]\nactive_pack = setsuna\n\n[OCR]\nenabled = false\nvlm_enabled = false\n#comment kept\n"


def make_config(path: Path) -> ConfigManager:
    cfg = ConfigManager.__new__(ConfigManager)
    cfg.config_path = path
    cfg.config = configparser.ConfigParser(interpolation=None)
    cfg.config.read(path, encoding="utf-8")
    cfg.screen_vision_override = None
    return cfg


class ScreenVisionSwitchTests(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.path = Path(self.dir.name) / "config.cfg"
        self.path.write_text(SAVED, encoding="utf-8")
        self.cfg = make_config(self.path)

    def tearDown(self):
        self.dir.cleanup()

    def test_menu_switch_overrides_saved_value(self):
        self.assertFalse(self.cfg.get_ocr_config()["vlm_enabled"])
        self.cfg.screen_vision_override = True
        self.assertTrue(self.cfg.get_ocr_config()["vlm_enabled"])
        self.assertFalse(self.cfg.ocr_vlm_enabled)  # the settings dialog still sees the saved value

    def test_other_saves_do_not_persist_the_switch(self):
        self.cfg.screen_vision_override = True
        self.cfg.set("General", "active_pack", "setsuna")  # e.g. switching character pack
        self.cfg.save()
        self.assertIn("vlm_enabled = false", self.path.read_text(encoding="utf-8"))
        self.assertTrue(self.cfg.screen_vision_on)

    def test_vision_defaults_per_model_and_explicit_key(self):
        for section, select, extra, expected in (("Model_3_Claude", 3, "", True), ("Model_2_DeepSeek", 2, "", False),
                                                  ("Model_2_DeepSeek", 2, "vision = true\n", True),
                                                  ("Model_1_OpenAI", 1, "vision = false\n", False)):
            with self.subTest(section=section, extra=extra):
                self.path.write_text(f"[General]\nmodel_select = {select}\n\n[{section}]\napi_key = k\n{extra}", encoding="utf-8")
                self.assertEqual(expected, make_config(self.path).model_supports_vision)

    def test_deepseek_vision_is_per_model_and_explicit_disable_wins(self):
        for name, override, expected in (("deepseek-flash", "", True),
                                         ("deepseek/deepseek-flash", "", True),
                                         ("deepseek-v4-flash-vision-exp", "", True),
                                         ("deepseek-flash", "vision=false", False),
                                         ("deepseek-chat", "", False)):
            with self.subTest(model=name, override=override):
                self.path.write_text("[General]\nmodel_select=2\n[Model_2_DeepSeek]\n"
                                     f"model_name={name}\n{override}\n")
                cfg = make_config(self.path)
                self.assertEqual(cfg.model_supports_vision, expected)
                self.assertFalse(cfg.screen_vision_on)

    def test_manual_vision_chat_route_keeps_the_switch_visible(self):
        self.path.write_text("[General]\nmodel_select=2\n[Model_2_DeepSeek]\n"
                             "model_name=deepseek-chat\nrouting_enabled=true\n"
                             "chat_model_name=deepseek-flash\n[OCR]\nvlm_enabled=true\n")
        cfg = make_config(self.path)
        self.assertTrue(cfg.model_supports_vision)
        cfg.set("Model_2_DeepSeek", "vision", "false")
        self.assertFalse(cfg.model_supports_vision)

    def test_saving_the_setting_replaces_the_switch(self):
        self.cfg.screen_vision_override = True
        self.cfg.set("OCR", "vlm_enabled", "false")  # settings dialog OK
        self.assertIsNone(self.cfg.screen_vision_override)
        self.assertFalse(self.cfg.screen_vision_on)


class VisionImageTests(unittest.TestCase):
    def test_4k_screenshot_is_shrunk_to_1080p_jpeg(self):
        shot = Image.new("RGBA", (3840, 2160), (30, 60, 90, 255))
        with mock.patch.object(llm_backend.ImageGrab, "grab", return_value=shot):
            data = llm_backend.LLMBackend._prepare_vision_image_base64(None)
        image = Image.open(io.BytesIO(base64.b64decode(data)))
        self.assertEqual("JPEG", image.format)
        self.assertEqual((1920, 1080), image.size)

    def test_small_screens_are_not_enlarged(self):
        shot = Image.new("RGB", (1366, 768))
        with mock.patch.object(llm_backend.ImageGrab, "grab", return_value=shot):
            data = llm_backend.LLMBackend._prepare_vision_image_base64(None)
        self.assertEqual((1366, 768), Image.open(io.BytesIO(base64.b64decode(data))).size)

    def test_message_declares_jpeg(self):
        backend = llm_backend.LLMBackend.__new__(llm_backend.LLMBackend)
        with mock.patch.object(llm_backend.LLMBackend, "_build_messages", return_value=[{"role": "user", "content": "看看"}]):
            messages = backend._build_messages_with_image("看看", None, "QUJD")
        self.assertEqual("data:image/jpeg;base64,QUJD", messages[-1]["content"][1]["image_url"]["url"])


class VisionWireTests(unittest.TestCase):
    def test_deepseek_serializer_preserves_jpeg_at_configured_endpoint(self):
        """Exercise the real LiteLLM serializer, intercepting HTTP before any I/O."""
        import httpx
        import json
        backend = object.__new__(llm_backend.LLMBackend)
        backend.log_path = None
        backend._build_messages = lambda *a, **kw: [{"role": "user", "content": "test"}]
        received = []

        async def intercept(client, request, **kw):
            received.append((str(request.url), json.loads(request.content)))
            return httpx.Response(200, request=request, json={
                "id": "local", "object": "chat.completion", "created": 1700000000,
                "model": "deepseek-flash", "choices": [{"index": 0, "finish_reason": "stop",
                "message": {"role": "assistant", "content": "ok"}}]})

        async def exercise():
            with mock.patch.object(llm_backend, "_cursor_monitor_bbox", return_value=None), \
                    mock.patch.object(llm_backend.ImageGrab, "grab",
                                      return_value=Image.new("RGB", (64, 32), (0, 80, 130))):
                jpeg = backend._prepare_vision_image_base64()
            for use_tools in (False, True):
                messages = backend._build_messages_with_image("test", None, jpeg)
                tools = [{"type": "function", "function": {"name": "demo",
                          "parameters": {"type": "object", "properties": {}}}}] if use_tools else None
                await backend._call_litellm_raw(messages, "deepseek-flash", 2, "synthetic",
                    "http://127.0.0.1:1/v1", tools=tools, tool_choice="auto" if tools else None)
                url, body = received[-1]
                self.assertEqual(url, "http://127.0.0.1:1/v1/chat/completions")
                self.assertEqual(body["model"], "deepseek-flash")
                self.assertEqual(bool(body.get("tools")), use_tools)
                content = body["messages"][-1]["content"]
                self.assertEqual(content[1]["image_url"]["url"], "data:image/jpeg;base64," + jpeg)
            self.assertEqual(len(received), 2)

        with mock.patch.dict(os.environ, {"LITELLM_LOCAL_MODEL_COST_MAP": "True"}), \
                mock.patch.object(httpx.AsyncClient, "send", intercept):
            asyncio.run(exercise())


class VisionQueryTests(unittest.TestCase):
    """What query() sends depending on the switch, the model, and what happens during the capture."""

    def run_query(self, vision_model=True, switch_off_during_capture=False, errors=(), tool_steps=None):
        backend = object.__new__(llm_backend.LLMBackend)
        backend.config = SimpleNamespace(
            skills_enabled=False, enable_time_context=False, enable_ip_context=False, screen_vision_on=True,
            get_llm_config=lambda: {"model_type": 3, "model_name": "m", "api_key": "k", "base_url": "", "vision": vision_model},
            get_ocr_config=lambda: {"vlm_enabled": True},
        )
        backend._ip_context, backend._mcp_manager = None, None
        backend._active_model_signature = (3, "m", "k", "")
        backend.history = llm_backend.ConversationHistory()
        captures, sent = [], []

        def capture():
            captures.append(1)
            if switch_off_during_capture:
                backend.config.screen_vision_on = False
            return "IMG"

        async def no_ocr(*_): return None
        async def no_log(*_): return None
        async def ask(messages, *a, **k):
            sent.append(messages)
            if len(sent) <= len(errors):
                return llm_backend.LLMResponse(error=errors[len(sent) - 1])
            return llm_backend.LLMResponse(text_display="ok", raw_response='{"text_display":"ok"}')

        backend._prepare_vision_image_base64 = capture
        backend._build_messages = lambda q, ctx, *a, **k: [{"role": "user", "content": f"{ctx}|{q}"}]
        backend._build_messages_with_image = lambda q, ctx, img, *a, **k: [{"role": "user", "content": [
            {"type": "text", "text": f"{ctx}|{q}"}, {"type": "image_url", "image_url": {"url": img}}]}]
        backend._get_ocr_context, backend._write_daily_log = no_ocr, no_log
        backend._query_litellm = ask
        if tool_steps is not None:
            backend._mcp_manager = SimpleNamespace(
                enabled=True, has_tools=lambda: True, get_tools=lambda **kw: [{"type": "function", "function": {"name": "send"}}],
                max_tool_rounds=3, get_tool_metadata=lambda name: {}, call_tool=mock.AsyncMock(return_value="done"))
            backend._notify_activity = lambda: None
            self.options = []
            async def raw(messages, *args, **kwargs):
                self.options.append(kwargs)
                sent.append(list(messages))
                step = tool_steps[len(sent) - 1]
                if isinstance(step, Exception):
                    raise step
                if callable(step):
                    return step(backend)
                return step
            backend._call_litellm_raw = raw
            backend._parse_response = lambda raw: llm_backend.LLMResponse(text_display="ok", raw_response=raw)
        self.response = asyncio.run(backend.query("看看这个", source="desktop"))
        self.backend = backend
        return captures, sent

    def test_first_tool_request_retries_image_rejection_once_as_text(self):
        _, sent = self.run_query(tool_steps=[ValueError("400 image unsupported"),
                                           (None, '{"text_display":"ok"}', "", [])])
        self.assertIsNone(self.response.error)
        self.assertEqual(len(sent), 2)
        self.assertTrue(self.has_image(sent[0]))
        self.assertFalse(self.has_image(sent[1]))
        self.assertIn("[Screen]", sent[1][-1]["content"])
        self.assertIn("[Screen]", self.backend.history.get_messages()[0]["content"])

    def test_tool_side_effect_is_never_replayed_on_later_rejection(self):
        call = {"id": "1", "type": "function", "function": {"name": "send", "arguments": "{}"}}
        _, sent = self.run_query(tool_steps=[(None, "", "", [call]), ValueError("image unsupported")])
        self.assertTrue(self.response.error)
        self.assertEqual(len(sent), 2)
        self.backend._mcp_manager.call_tool.assert_awaited_once()

    def test_repair_cannot_repeat_a_side_effect(self):
        call = {"id": "1", "type": "function", "function": {"name": "send", "arguments": "{}"}}
        action = (None, "", "", [call])
        _, sent = self.run_query(tool_steps=[ValueError("unknown variant image_url, expected text"),
                                             action, (None, "", "", []), action])
        self.assertEqual(len(sent), 4)
        self.assertTrue(self.response.error)
        self.assertIsNone(self.options[-1]["tools"])
        self.assertIsNone(self.options[-1]["tool_choice"])
        self.backend._mcp_manager.call_tool.assert_awaited_once()

    def test_late_tool_request_after_pack_change_is_never_dispatched(self):
        def switch(backend):
            backend.clear_history()
            call = {"id": "1", "type": "function", "function": {"name": "send", "arguments": "{}"}}
            return None, "", "", [call]
        _, sent = self.run_query(tool_steps=[switch])
        self.assertEqual(len(sent), 1)
        self.backend._mcp_manager.call_tool.assert_not_awaited()
        self.assertEqual(self.backend.history.get_messages(), [])

    def test_tool_timeout_mentioning_image_does_not_repeat(self):
        _, sent = self.run_query(tool_steps=[TimeoutError("image upload timeout")])
        self.assertTrue(self.response.error)
        self.assertEqual(len(sent), 1)

    @staticmethod
    def has_image(messages):
        return isinstance(messages[-1]["content"], list)

    def test_screenshot_attached(self):
        captures, sent = self.run_query()
        self.assertEqual(1, len(captures))
        self.assertTrue(self.has_image(sent[0]))

    def test_text_only_model_gets_no_screenshot_and_is_told_so(self):
        captures, sent = self.run_query(vision_model=False)
        self.assertEqual([], captures)  # nothing is even captured
        self.assertFalse(self.has_image(sent[0]))
        self.assertIn("[Screen]", sent[0][-1]["content"])

    def test_switch_turned_off_during_capture_drops_the_image(self):
        _, sent = self.run_query(switch_off_during_capture=True)
        self.assertFalse(self.has_image(sent[0]))
        self.assertNotIn("[Screen]", sent[0][-1]["content"])

    def test_model_rejecting_the_image_gets_a_text_retry(self):
        _, sent = self.run_query(errors=("400 this model does not support image input",))
        self.assertEqual(2, len(sent))
        self.assertFalse(self.has_image(sent[1]))
        self.assertIn("[Screen]", sent[1][-1]["content"])

    def test_unrelated_errors_are_not_retried(self):
        _, sent = self.run_query(errors=("timeout",))
        self.assertEqual(1, len(sent))


class CursorMonitorTests(unittest.TestCase):
    def test_grabs_the_monitor_under_the_mouse(self):
        shot = Image.new("RGB", (2560, 1440))
        with mock.patch.object(llm_backend.win32api, "GetCursorPos", return_value=(3000, 200)), \
             mock.patch.object(llm_backend.win32api, "MonitorFromPoint", return_value=7), \
             mock.patch.object(llm_backend.win32api, "GetMonitorInfo", return_value={"Monitor": (1920, 0, 4480, 1440)}), \
             mock.patch.object(llm_backend.ImageGrab, "grab", return_value=shot) as grab:
            llm_backend.LLMBackend._prepare_vision_image_base64(None)
        grab.assert_called_once_with(bbox=(1920, 0, 4480, 1440), all_screens=True)


class VisionHintTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = QApplication.instance() or QApplication([])

    def test_placeholder_follows_switch(self):
        overlay = IOOverlay()
        state = {"on": False}
        overlay.vision_state = lambda: state["on"]
        overlay.to_input()
        self.assertEqual("Type and press Enter...", overlay.edit.placeholderText())
        state["on"] = True
        overlay.to_input()
        self.assertIn("屏幕", overlay.edit.placeholderText())
        overlay.deleteLater()


if __name__ == "__main__":
    unittest.main()
