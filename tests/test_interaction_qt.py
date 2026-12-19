import os
import unittest
from types import SimpleNamespace
os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
from PySide6.QtCore import QPoint
from PySide6.QtWidgets import QApplication, QMenu
from resona_desktop_pet.ui.luna.character_view import CharacterView
from resona_desktop_pet.ui.luna.main_window import MainWindow

class InteractionQtTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = QApplication.instance() or QApplication([])
        cls.config = SimpleNamespace(pack_manager=SimpleNamespace(active_pack_id="setsuna", pack_data={}))


    def test_thinking_uses_one_delayed_timer_and_no_immediate_repeat(self):
        from unittest.mock import Mock
        from PySide6.QtCore import QTimer
        timer = QTimer()
        timer.setSingleShot(True)
        cfg = SimpleNamespace(thinking_text_enabled=True, thinking_text_switch=True,
                              thinking_text_time=9, thinking_text_switch_time=3)
        w = SimpleNamespace(is_listening=False, is_processing=True, thinking_timer=timer,
                            config=cfg, thinking_texts=["one"], io=Mock())
        timer.timeout.connect(lambda: MainWindow.show_thinking_text(w))
        MainWindow._schedule_thinking_text(w)
        self.assertEqual(timer.interval(), 9000)
        self.assertEqual(w.io.show_status.call_count, 1)
        w.io.show_status.assert_called_once_with("Thinking...")
        timer.stop()
        timer.timeout.emit()
        w.io.show_status.assert_called_with("one")
        self.assertFalse(timer.isActive())
        w.thinking_texts = ["one", "two"]
        timer.timeout.emit()
        w.io.show_status.assert_called_with("two")
        self.assertTrue(timer.isActive())
        self.assertEqual(timer.interval(), 3000)
        cfg.thinking_text_enabled = False
        MainWindow._schedule_thinking_text(w)
        self.assertFalse(timer.isActive())
        count = w.io.show_status.call_count
        timer.timeout.emit()
        self.assertEqual(w.io.show_status.call_count, count)

    def test_context_menu_only_exposes_singing_and_stop(self):
        calls = []
        recorder = type("Character", (), {"live2d_enabled": True,
            "request_live2d": lambda self, kind, payload: calls.append((kind, payload))})()
        owner = SimpleNamespace(character=recorder, config=self.config)
        menu = QMenu()
        MainWindow.populate_interaction_menu(owner, menu)
        self.assertEqual(["唱歌动作", "停止唱歌"], [a.text() for a in menu.actions()])
        for action in menu.actions(): action.trigger()
        self.assertEqual([("sing", {"command": "start", "duration_seconds": 16}), ("sing", {"command": "stop"})], calls)

    def test_singing_disabled_without_live2d(self):
        owner = SimpleNamespace(character=SimpleNamespace(live2d_enabled=False), config=self.config)
        menu = QMenu()
        MainWindow.populate_interaction_menu(owner, menu)
        self.assertTrue(all(not a.isEnabled() for a in menu.actions()))
