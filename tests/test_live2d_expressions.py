"""A character's emotion contract can be smaller than the shared vocabulary."""
import json
import os
from pathlib import Path
import tempfile
import time
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
from PySide6.QtWidgets import QApplication
from resona_desktop_pet.backend.llm_backend import LLMBackend, ConversationHistory
from resona_desktop_pet.live2d import protocol
from resona_desktop_pet.live2d.canvas import Live2DCanvas, PetBridge
from resona_desktop_pet.live2d.controls import Live2DControls
from resona_desktop_pet.live2d.tools import install_live2d_tools
from resona_desktop_pet.ui.luna.character_view import CharacterView

FULL = tuple(name for name in protocol.EXPRESSIONS if name != "laugh")
CHIBI = protocol.EXPRESSIONS


class ExpressionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = QApplication.instance() or QApplication([])

    def test_contract_before_first_frame_and_future_native_laugh(self):
        with tempfile.TemporaryDirectory() as tmp:
            model = Path(tmp) / "character.model3.json"
            for names in (FULL, CHIBI):
                contract = {"expressions": [{"name": n} for n in reversed(names)] + [{"name": "custom"}]}
                (model.parent / "emotion-contract.json").write_text(json.dumps(contract), encoding="utf-8-sig")
                self.assertEqual(protocol.model_expressions(model), names)

    def test_panel_and_registered_tool_share_native_choices(self):
        for choices in (FULL, CHIBI):
            with self.subTest(count=len(choices)), patch(
                    "resona_desktop_pet.live2d.protocol._motion_groups", return_value={}):
                character = SimpleNamespace(_live2d=SimpleNamespace(expressions=choices),
                    parent=lambda: SimpleNamespace(config=None), set_live2d_audio=Mock())
                panel = Live2DControls(character)
                self.addCleanup(panel.deleteLater)
                self.assertEqual(tuple(panel.expression.itemText(i)
                    for i in range(panel.expression.count())), choices)
                self.assertIn(str(len(choices)), panel.windowTitle())
                manager = Mock()
                install_live2d_tools(manager, character)
                fn = next(c.args[0]["function"] for c in manager.register_local_tool.call_args_list
                          if c.args[0]["function"]["name"] == "setsuna_perform")
                self.assertEqual(fn["parameters"]["properties"]["expression"]["enum"], list(choices))
                self.assertEqual("laugh" in fn["description"], "laugh" in choices)

    def canvas(self, choices):
        canvas = SimpleNamespace(disposed=False, initialized=True, snapshot={"ready": True},
            observed_at=time.monotonic(), expressions=choices, bridge=Mock(), emotion="neutral")
        canvas.send = Live2DCanvas.send.__get__(canvas)
        return canvas

    def test_legacy_emotion_and_perform_resolve_without_mutating_payload(self):
        for choices, expected in ((FULL, "smile_closed"), (CHIBI, "laugh"),
                                  (("neutral", "smile"), "smile"), (("neutral",), "neutral")):
            with self.subTest(expected=expected):
                canvas = self.canvas(choices)
                Live2DCanvas.set_emotion(canvas, "<E:laugh>|voice")
                payload = protocol.validate_perform({"expression": "laugh", "motion": "nod"})
                canvas.send("perform", payload)
                messages = [json.loads(c.args[0]) for c in canvas.bridge.command.emit.call_args_list]
                self.assertEqual(messages[0]["payload"]["emotion"], expected)
                self.assertEqual(messages[1]["payload"], dict(payload, expression=expected))
                self.assertEqual(payload["expression"], "laugh")
                self.assertEqual(canvas.emotion, expected)
                # A queued tool is played only after the final JSON emotion
                # arrives. Its motion must survive any expression substitution.
                actor = SimpleNamespace(_live2d=canvas, _reply_waiting=True,
                    _reply_action=("perform", payload), parent=lambda: SimpleNamespace(is_speaking=True),
                    local_music=SimpleNamespace(has_track=False))
                CharacterView.start_reply_playback(actor)
                command = json.loads(canvas.bridge.command.emit.call_args.args[0])
                self.assertEqual(command["payload"], dict(payload, expression=expected))
                self.assertIsNone(actor._reply_action)

    def test_first_renderer_report_corrects_stale_contract_before_replay(self):
        canvas = self.canvas(CHIBI)
        canvas.initialized = False
        canvas.emotion = "laugh"
        canvas.activity = "idle"
        canvas.model_opacity = 1
        canvas.isVisible = lambda: True
        canvas.expressions_changed = Mock()
        PetBridge.report(SimpleNamespace(canvas=canvas), json.dumps({
            "ready": True, "capabilities": {"expressions": list(FULL)}}))
        self.assertEqual(canvas.expressions, FULL)
        self.assertEqual(canvas.emotion, "smile_closed")
        canvas.expressions_changed.emit.assert_called_once()
        replay = json.loads(canvas.bridge.command.emit.call_args_list[1].args[0])
        self.assertEqual(replay["payload"]["emotion"], "smile_closed")

    def test_unknown_expression_is_not_accepted_as_a_legacy_alias(self):
        with self.assertRaises(ValueError):
            protocol.validate_perform({"expression": "typo"})
        self.assertEqual(protocol.resolve_expression("typo", FULL), "typo")


class ExpressionPromptTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        prompts = root / "setsuna" / "prompts"
        prompts.mkdir(parents=True)
        public = Path(__file__).resolve().parents[1] / "packs/setsuna/prompts/SOUL.txt"
        (prompts / "SOUL.txt").write_bytes(public.read_bytes())
        self.card = prompts / "private.txt"
        self.card.write_text("private {{SETSUNA_EXPRESSION_RULES}}\\n## 【Live2D 互动规则】\\nsetsuna_perform", encoding="utf8")
        pm = SimpleNamespace(packs_dir=root, active_pack_id="setsuna", id_map={}, pack_data={})
        self.backend = object.__new__(LLMBackend)
        self.backend.history = ConversationHistory()
        self.backend.config = SimpleNamespace(pack_manager=pm, active_renderer="live2d",
            live2d_expressions=FULL, get=lambda *args: "fullbody_v110")
        self.backend._mcp_manager = SimpleNamespace(enabled=True,
            get_tools=lambda **kw: protocol.tool_definitions(motions=("none", "nod", "turn"),
                expressions=self.backend.config.live2d_expressions))

    def test_both_cards_and_model_switch(self):
        for card in (None, self.card):
            with self.subTest(card=card), patch.object(protocol, "live2d_prompt_path", return_value=card):
                self.backend.config.live2d_expressions = FULL
                full = self.backend._build_system_prompt()
                self.assertNotIn("{{SETSUNA", full)
                self.assertNotIn("<E:laugh>", full)
                self.assertIn("<E:smile_closed>", full)
                self.assertIn("setsuna_perform", full)
                self.assertIn("none、nod、turn", full)
                self.backend.config.live2d_expressions = CHIBI
                self.assertIn("<E:laugh>", self.backend._build_system_prompt())

    def test_sprite_remote_idle_and_mcp_off_do_not_offer_actions(self):
        for renderer, source, enabled in (("sprite", "desktop", True),
                ("live2d", "web_app", True), ("live2d", "idle_trigger", True),
                ("live2d", "desktop", False)):
            with self.subTest(renderer=renderer, source=source, enabled=enabled):
                self.backend.config.active_renderer = renderer
                self.backend._mcp_manager.enabled = enabled
                prompt = self.backend._build_system_prompt(source=source)
                self.assertNotIn("setsuna_perform", prompt)
                self.assertNotIn("{{SETSUNA", prompt)
                self.assertEqual("<E:smile_closed>" in prompt,
                                 renderer == "live2d" and source != "web_app")
