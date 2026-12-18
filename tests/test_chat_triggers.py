import json
from pathlib import Path
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

from resona_desktop_pet.behavior_monitor import BehaviorMonitor
from resona_desktop_pet.behavior_actions import BehaviorActions

RULES = Path(__file__).resolve().parents[1] / "packs/setsuna/logic/triggers.json"


class ChatTriggerTests(unittest.TestCase):
    def setUp(self):
        pm = SimpleNamespace(get_path=lambda *_: RULES)
        cfg = SimpleNamespace(config_path=str(RULES), behavior_enabled=True, disable_actions=False,
                              pack_manager=pm, trigger_cooldown=10, debug_trigger=False)
        self.c = SimpleNamespace(config=cfg, singing_triggers_suppressed=False, main_window=Mock(),
                                _pack_switch_pending=False, _trigger_cooldown_end=0,
                                _handle_behavior_trigger=Mock())
        self.c.main_window.manual_hidden = False
        with patch.object(BehaviorMonitor, "_get_clipboard", lambda self: ""):
            self.m = self.c.behavior_monitor = BehaviorMonitor(cfg, self.c)
        self.rule = next(t for t in self.m.triggers if t["id"] == "trigger_setsuna_sad_talk")
        self.phrase = "雪菜，我有重要的话对你说。"

    def send(self, source="desktop"):
        return BehaviorActions._try_chat_trigger(self.c, self.phrase, source)

    def test_actual_pack_rule_plain_chat_and_cooldown(self):
        self.assertIsNone(self.m.match_chat("你好"))
        self.assertTrue(self.send())
        self.c._handle_behavior_trigger.assert_called_once_with(self.rule["actions"])
        self.c.main_window.io.edit.clear.assert_called_once()
        self.assertFalse(self.send())
        self.assertEqual(self.m.trigger_counts, {self.rule["id"]: 1})
        self.assertFalse(any(self.phrase in str(v) for v in vars(self.m).values()))

    def test_disabled_remote_and_singing_never_consume_trigger(self):
        for source in ("web_app", "qq_bridge", "external_ws", "idle_trigger"):
            self.assertFalse(self.send(source))
        self.c.config.behavior_enabled = False
        self.assertFalse(self.send())
        self.c.config.behavior_enabled = True
        self.c.singing_triggers_suppressed = True
        self.assertFalse(self.send())
        self.c.singing_triggers_suppressed = False
        self.m.stop()
        self.assertFalse(self.send())
        self.assertEqual(self.m.trigger_counts, {})
        self.c._handle_behavior_trigger.assert_not_called()

    def test_nested_keywords_and_sensor_gate(self):
        self.m.triggers = [dict(self.rule, logic="AND", conditions=[
            {"logic": "OR", "conditions": [{"type": "keyword_match", "keywords": ["", "HELLO"]}]},
            {"type": "weather_match", "keywords": ["雨"]}])]
        self.assertIsNone(self.m.match_chat("hello"))
        self.m._sensor_state = (None, 0, {}, {"condition": "小雨"})
        self.assertIsNone(self.m.match_chat("other"))
        self.assertEqual(self.m.match_chat("Hello!"), self.rule["actions"])

    def test_pending_trigger_is_discarded_on_disable(self):
        self.c.config.behavior_enabled = False
        self.c._pending_triggers = [self.rule["actions"]]
        BehaviorActions._check_pending_triggers(self.c)
        self.assertEqual(self.c._pending_triggers, [])
