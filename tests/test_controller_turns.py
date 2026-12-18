"""Exercise controller callbacks with no GUI, capture, model or media player."""
import asyncio
from pathlib import Path
import tempfile
import time
from types import SimpleNamespace
import unittest
from unittest.mock import AsyncMock, Mock, patch

from main import ApplicationController


class ControllerTurns(unittest.TestCase):
    def test_behavior_can_start_after_launch_stop_and_reenable_once(self):
        c = Mock()
        c.behavior_monitor = None
        c._cleanup_started = False
        c._sync_behavior_monitor = ApplicationController._sync_behavior_monitor.__get__(c)
        c._submit.side_effect = lambda coro: coro.close()
        c.config.behavior_enabled = False
        c.config.idle_trigger_enabled = False
        first, second = Mock(), Mock()
        first.running = second.running = True
        first.stop.side_effect = lambda: setattr(first, "running", False)
        with patch("main.set_content_logging"), patch(
                "resona_desktop_pet.behavior_monitor.BehaviorMonitor", side_effect=[first, second]) as make:
            ApplicationController._on_settings_saved(c)
            make.assert_not_called()
            c.config.behavior_enabled = True
            ApplicationController._on_settings_saved(c)
            ApplicationController._on_settings_saved(c)
            first.start.assert_called_once()
            first.trigger_matched.connect.assert_called_once()
            c.config.behavior_enabled = False
            ApplicationController._on_settings_saved(c)
            first.stop.assert_called_once()
            c.main_window.file_dropped.disconnect.assert_called_once()
            c.config.behavior_enabled = True
            ApplicationController._on_settings_saved(c)
            self.assertEqual(make.call_count, 1)
            c.sender.return_value = first
            ApplicationController._behavior_finished(c)
            second.start.assert_called_once()
            self.assertIs(c.behavior_monitor, second)

    def test_qt_behavior_restarts_with_exactly_one_file_receiver(self):
        from PySide6.QtCore import QObject, Signal
        from PySide6.QtWidgets import QApplication
        from resona_desktop_pet.behavior_monitor import BehaviorMonitor
        from resona_desktop_pet.config import ConfigManager

        class Window(QObject):
            file_dropped = Signal(dict)

            def set_fullscreen_hidden(self, hidden):
                pass

        class IsolatedController(ApplicationController):
            def __init__(self):
                QObject.__init__(self)

        app = QApplication.instance() or QApplication([])

        def until(condition):
            deadline = time.monotonic() + 3
            while not condition() and time.monotonic() < deadline:
                app.processEvents()
                time.sleep(0.01)
            self.assertTrue(condition())

        # Use real functions for Qt methods. PySide introspects them when
        # connecting slots. Do not probe the clipboard or other applications.
        with tempfile.TemporaryDirectory() as tmp, \
                patch.object(BehaviorMonitor, "_get_clipboard", lambda self: ""), \
                patch.object(BehaviorMonitor, "_perform_checks", lambda self, **kw: None), \
                patch.object(BehaviorMonitor, "load_triggers", lambda self: None):
            cfg = Path(tmp) / "config.cfg"
            cfg.write_text("[General]\nactive_pack=sample\n[Behavior]\nenabled=false\ninterval=30\n")
            c = IsolatedController()
            c.config = ConfigManager(str(cfg))
            c.gpu_vendor = "test"
            c.main_window = Window()
            c._pending_triggers = []
            c._is_chain_executing = False
            c._cleanup_started = False
            c.behavior_monitor = None
            c._sync_behavior_monitor()
            self.assertIsNone(c.behavior_monitor)
            try:
                for _ in range(3):
                    old = c.behavior_monitor
                    c.config.set("Behavior", "enabled", "true")
                    c._sync_behavior_monitor()
                    until(lambda: c.behavior_monitor is not None and c.behavior_monitor is not old
                          and c.behavior_monitor.isRunning())
                    c.main_window.file_dropped.emit({"name": "fake", "ext": ".test"})
                    self.assertEqual(len(c.behavior_monitor._dropped_files), 1)
                    c._trigger_cooldown_end = c._post_busy_cooldown_end = time.time() + 60
                    c._pending_triggers.append([{"type": "speak"}])
                    c.config.set("Behavior", "enabled", "false")
                    c._sync_behavior_monitor()
                    self.assertEqual(c._pending_triggers, [])
                    self.assertEqual((c._trigger_cooldown_end, c._post_busy_cooldown_end), (0, 0))
                until(lambda: c.behavior_monitor is None)
            finally:
                c._cleanup_started = True
                if c.behavior_monitor:
                    c.behavior_monitor.stop()
                    c.behavior_monitor.wait(2000)

    def test_stale_queued_turn_and_delayed_qt_callback_are_ignored(self):
        c = Mock(_conversation_generation=2, _last_llm_response=None)
        c.llm_backend.query = AsyncMock()
        asyncio.run(ApplicationController._query_llm(c, "old", "desktop", 1, "A"))
        c.llm_backend.query.assert_not_awaited()
        ApplicationController._handle_llm_response(c, 1, Mock())
        ApplicationController._handle_stt_result(c, 1, Mock())
        self.assertIsNone(c._last_llm_response)
        c._handle_user_query.assert_not_called()

    def test_queued_track_waits_for_cold_or_warm_intro_and_failure_releases_it(self):
        for ready, error in ((False, None), (True, None), (False, "unavailable")):
            with self.subTest(ready=ready, error=error):
                events = []
                c = Mock(_voice_turn=0, _laugh_hold_id=0, _pack_switch_pending=False,
                         _current_text="intro", _current_emotion="smile", _pending_audio_reply=None)
                c.config.sovits_enabled = True
                c.services.voice_ready = ready
                w = c.main_window
                w.is_speaking = False
                w.set_speaking.side_effect = lambda on: setattr(w, "is_speaking", on)
                music = w.character.local_music
                music.pending = "queued"
                music.start_pending.side_effect = lambda: events.append("track")
                def display(*args):
                    if not w.is_speaking:
                        music.start_pending()
                w.show_response.side_effect = w.show_behavior_response_with_timeout.side_effect = display
                w.on_audio_complete.side_effect = music.start_pending
                c.audio_player.play.side_effect = lambda _: events.append("voice")
                c._submit.side_effect = lambda _: events.append("submit")
                ApplicationController._trigger_voice_response(c, "intro", "smile")
                self.assertEqual(events, ["submit"])
                shown = c._generate_tts.call_args.args[-1]
                res = SimpleNamespace(error=error, audio_path=None if error else "virtual")
                ApplicationController._handle_tts_ready(c, (1, res, shown))
                if error:
                    self.assertEqual(events, ["submit", "track"])
                else:
                    ApplicationController._on_audio_started(c)
                    self.assertEqual(events, ["submit", "voice"])
                    ApplicationController._on_audio_finished(c)
                    self.assertEqual(events, ["submit", "voice", "track"])
