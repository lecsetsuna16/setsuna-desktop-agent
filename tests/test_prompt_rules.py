"""Test the persona and capability boundary without sending prompts to any provider."""
import asyncio
from pathlib import Path
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import AsyncMock, Mock

from resona_desktop_pet.backend.llm_backend import LLMBackend, LLMResponse
from resona_desktop_pet.backend.prompt_rules import persona_text, turn_tools
from resona_desktop_pet.live2d.protocol import EXPRESSIONS, tool_definitions


def function(name):
    return {"type": "function", "function": {"name": name}}


class PromptRulesTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        self.cards = root / "demo" / "prompts"
        self.cards.mkdir(parents=True)
        (self.cards / "SOUL.txt").write_text("PUBLIC CARD", encoding="utf8")
        (self.cards / "SOUL.local.txt").write_text("MY CARD", encoding="utf8")
        (self.cards / "old.txt").write_text("OLD RENDERER CARD", encoding="utf8")
        pm = SimpleNamespace(packs_dir=root, active_pack_id="demo", id_map={"alias": "demo"},
                             pack_data={"character": {"live2d": {"enabled": True, "prompt": "prompts/old.txt"}}})
        self.cfg = SimpleNamespace(pack_manager=pm, active_renderer="live2d",
            live2d_expressions=EXPRESSIONS, sovits_enabled=False, tts_language="ja",
            enable_time_context=False, enable_ip_context=False, screen_vision_on=False,
            ocr_sentence_limit=0, skills_enabled=False, max_rounds=2,
            get_llm_config=lambda: dict(model_type=2, model_name="deepseek-test", api_key="", base_url=""),
            get_ocr_config=lambda: {})
        self.b = LLMBackend(self.cfg)
        self.b._write_daily_log = AsyncMock()
        self.defs = tool_definitions() + [function("schedule_timer_event"), function("memory_remember")]
        self.m = self.b._mcp_manager = SimpleNamespace(enabled=True, max_tool_rounds=4,
            get_tools=Mock(return_value=self.defs), get_tool_metadata=Mock(return_value={}), call_tool=AsyncMock())

    def prompt(self, source="desktop", question="hello"):
        return self.b._build_messages(question, pack_id="alias", source=source)[0]["content"]

    def test_preferred_name_reaches_the_desktop_model_only(self):
        self.cfg.preferred_name = "小夏"
        for source in ("desktop", "idle_trigger", "web_app", "qq", "external_ws"):
            self.assertEqual("小夏" in self.prompt(source), source in ("desktop", "idle_trigger"))

    def test_card_is_independent_of_renderer_and_channel(self):
        for renderer in ("sprite", "live2d"):
            self.cfg.active_renderer = renderer
            for source in ("desktop", "idle_trigger", "web_app", "qq"):
                prompt = self.prompt(source)
                self.assertTrue(prompt.startswith("MY CARD\n"))
                self.assertNotIn("OLD RENDERER CARD", prompt)
                self.assertEqual("setsuna_local_music" in prompt, renderer == "live2d" and source == "desktop")
                self.assertEqual("memory_remember" in prompt, source == "desktop")
                self.assertNotIn("memory_correct", prompt)
        (self.cards / "SOUL.local.txt").unlink()
        self.assertTrue(self.prompt().startswith("PUBLIC CARD\n"))

    def test_card_without_placeholder_still_gets_contract(self):
        self.m.enabled = False
        msg = self.prompt()
        self.assertIn("text_display", msg)
        self.assertIn("<E:laugh>", msg)
        self.assertNotIn("setsuna_", msg)
        self.assertNotIn("memory_remember", msg)
        self.assertIn("空字符串", msg)
        self.cfg.sovits_enabled = True
        self.assertIn("自然日语", self.prompt())
        self.cfg.tts_language = "zh"
        self.assertNotIn("自然日语", self.prompt())
        self.m.get_tools.assert_not_called()

    def test_independent_player_cover_and_timer(self):
        self.assertIn("【翻唱】", self.prompt())
        self.assertNotIn("schedule_timer_event", self.prompt())
        self.cfg.timer_enabled = True
        music = self.defs[0]["function"]
        self.assertEqual(music["name"], "setsuna_local_music")
        music["parameters"]["properties"]["command"]["enum"] = ["list", "play", "pause"]
        self.defs[:] = [self.defs[0], function("schedule_timer_event")]
        msg = self.prompt()
        self.assertIn("setsuna_local_music", msg)
        self.assertIn("schedule_timer_event", msg)
        self.assertNotIn("cover", msg)
        self.assertNotIn("setsuna_perform", msg)
        self.m.max_tool_rounds = 0
        self.assertNotIn("setsuna_local_music", self.prompt())

    def test_first_turn_extension_is_not_saved_in_user_history(self):
        (self.cards / "first_message.local.txt").write_text("TEST OPENER", encoding="utf8")
        msg = self.b._build_messages("hi", model_name="deepseek-test")
        self.assertIn("TEST OPENER", msg[0]["content"])
        self.assertEqual(msg[-1]["content"], "hi")
        self.assertNotIn("TEST OPENER", str(self.b._build_messages("hi", model_name="local")))
        self.assertNotIn("TEST OPENER", str(self.b._build_messages("hi", model_name="deepseek-test", source="qq")))
        self.b.history.add("user", "previous")
        self.assertNotIn("TEST OPENER", str(self.b._build_messages("hi", model_name="deepseek-test")))

    def test_no_body_tools_still_allows_library_query(self):
        for question in ("只查曲库，不要做身体动作。", "别动！", "只用表情", "stay still"):
            tools = turn_tools(self.cfg, self.m, "desktop", question=question)
            names = {d["function"]["name"] for d in tools}
            self.assertIn("setsuna_local_music", names)
            self.assertFalse(names & {"setsuna_perform", "setsuna_sing", "setsuna_reset"})
        self.assertIn("setsuna_perform", self.prompt(question="点头吧"))

    def test_repeated_library_query_reuses_result_then_finishes(self):
        self.m.call_tool.return_value = '{"ok":true,"total":0,"tracks":[]}'
        def call(index, args):
            return (None, "", "", [dict(id=index, type="function", function=dict(
                name="setsuna_local_music", arguments=args))])
        self.b._call_litellm_raw = AsyncMock(side_effect=[
            call("one", '{"command":"list"}'), call("two", '{"command":"list","offset":0}'),
            (None, '{"emotion":"<E:smile>","text_display":"0","text_tts":""}', "", [])])
        response = asyncio.run(self.b.query("只查曲库，不要做动作"))
        self.assertEqual(response.text_display, "0")
        self.m.call_tool.assert_awaited_once()
        self.assertIsNone(self.b._call_litellm_raw.call_args.kwargs["tools"])

    def test_unadvertised_tool_and_hidden_cover_cannot_run(self):
        music = self.defs[0]
        music["function"]["parameters"]["properties"]["command"]["enum"] = ["list"]
        self.m.get_tools.return_value = [music]
        calls = [dict(id=str(i), type="function", function=dict(name=n, arguments=args)) for i, (n, args) in
                 enumerate([("setsuna_reset", "{}"), ("setsuna_local_music", '{"command":"cover"}')])]
        final = '{"emotion":"<E:smile>","text_display":"ok","text_tts":""}'
        self.b._call_litellm_raw = AsyncMock(side_effect=[(None, "", "", calls), (None, final, "", [])])
        response = asyncio.run(self.b.query("test"))
        self.assertIsNone(response.error)
        self.m.call_tool.assert_not_awaited()
        self.m.get_tools.assert_called_once_with(public_only=True)

    def test_query_and_prompt_share_exactly_one_tool_snapshot(self):
        self.m.get_tools.side_effect = [self.defs, []]
        self.b._query_with_tools = AsyncMock(return_value=LLMResponse(text_display="ok", raw_response="{}"))
        reply = asyncio.run(self.b.query("只查曲库，不要做动作"))
        self.assertIsNone(reply.error)
        args, kwargs = self.b._query_with_tools.call_args
        system = args[0][0]["content"]
        names = {x["function"]["name"] for x in kwargs["tools"]}
        for name in ("setsuna_perform", "setsuna_local_music", "setsuna_sing", "memory_remember", "schedule_timer_event"):
            self.assertEqual(name in system, name in names)
        self.m.get_tools.assert_called_once_with(public_only=True)

    def test_legacy_card_does_not_reenable_disabled_actions(self):
        (self.cards / "SOUL.local.txt").write_text(
            "role {{SETSUNA_EXPRESSION_RULES}}\n## 【Live2D 互动规则】\nsetsuna_perform", encoding="utf8")
        self.assertEqual(persona_text(self.cfg), "role")
        self.assertNotIn("setsuna_perform", self.prompt("web_app"))
