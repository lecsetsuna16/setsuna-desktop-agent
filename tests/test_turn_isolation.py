"""Regression coverage for the desktop, remote and timer turn boundaries."""
import asyncio
import io
import json
from pathlib import Path
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import AsyncMock, Mock, patch

from PySide6.QtCore import QObject

from resona_desktop_pet.backend.llm_backend import LLMBackend, LLMResponse, ConversationHistory
from resona_desktop_pet.config import ConfigManager
from resona_desktop_pet.timers import TimerScheduler
from resona_desktop_pet.web_server.handlers import WebHandlers
from resona_desktop_pet.web_server.session_manager import ClientSession, session_manager


class IsolatedCase(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        cfg = self.root / "config.cfg"
        cfg.write_text("[General]\nactive_pack=sample\ndefault_outfit=default\n[STT]\nenabled=true\n[SoVITS]\nenabled=false\n")
        self.config = ConfigManager(str(cfg))


class RemoteTurnTests(IsolatedCase):
    def setUp(self):
        super().setUp()
        self.desktop = Mock()
        self.query = AsyncMock(return_value=LLMResponse(text_display="reply"))
        self.handler = WebHandlers(SimpleNamespace(config=self.config, project_root=self.root,
            services=Mock(), llm_backend=SimpleNamespace(query=self.query),
            main_window=self.desktop, settings_updated=Mock()))
        self.session = ClientSession("id", "sample", 2)
        self.socket = self.session.websocket = SimpleNamespace(send_json=AsyncMock())

    async def test_qq_and_web_do_not_change_desktop_or_other_clients(self):
        with patch.object(session_manager, "broadcast_all", new_callable=AsyncMock) as broadcast:
            for client in ("qq_bridge", "web_app"):
                self.session.client_type = client
                await self.handler.handle_web_start_recording(self.session)
                await self.handler.handle_web_query("remote", self.session)
                self.assertEqual(self.query.await_args.kwargs["source"], client)
                messages = [c.args[0] for c in self.socket.send_json.await_args_list]
                self.assertEqual(messages[-2]["type"], "speak")
                self.assertEqual(messages[-1]["state"], "idle")
            self.assertEqual(self.desktop.mock_calls, [])
            broadcast.assert_not_awaited()

    async def test_disconnect_and_replacement_never_receive_old_reply(self):
        replacement = SimpleNamespace(send_json=AsyncMock())
        for target in (None, replacement):
            self.session.websocket = self.socket
            async def disconnect(*args, **kwargs):
                self.session.websocket = target
                return LLMResponse(text_display="old")
            self.query.side_effect = disconnect
            await self.handler.handle_web_query("question", self.session)
        replacement.send_json.assert_not_awaited()
        self.assertEqual(self.desktop.mock_calls, [])

    async def test_initial_send_failure_skips_inference(self):
        self.socket.send_json.side_effect = ConnectionError("closed")
        await self.handler.handle_web_query("remote", self.session)
        self.query.assert_not_awaited()
        self.assertEqual(self.desktop.mock_calls, [])

    async def test_cancel_is_propagated_and_returns_idle_to_origin(self):
        self.query.side_effect = asyncio.CancelledError
        with self.assertRaises(asyncio.CancelledError):
            await self.handler.handle_web_query("remote", self.session)
        self.assertEqual(self.socket.send_json.await_args.args[0]["state"], "idle")
        self.assertEqual(self.desktop.mock_calls, [])


    async def test_pack_switch_isolates_remote_history_and_late_speech(self):
        old = self.session.history
        async def change(*a, **kw):
            self.session.select_pack("new")
            kw["history"].add("user", "old")
            return LLMResponse(text_display="old")
        self.query.side_effect = change
        await self.handler.handle_web_query("old", self.session)
        self.assertIsNot(old, self.session.history)
        self.assertEqual(self.session.history.get_messages(), [])
        self.assertNotIn("speak", [c.args[0]["type"] for c in self.socket.send_json.await_args_list])

    async def test_disabled_stt_rejects_before_conversion_and_cleans_late_uploads(self):
        from resona_desktop_pet.web_server import server
        self.config.set("STT", "enabled", "false")
        with patch.object(server, "controller_ref", self.handler), \
                patch.object(server, "main_loop", asyncio.get_running_loop()), \
                patch.object(session_manager, "get_session", return_value=self.session), \
                patch.object(server, "convert_to_wav", return_value=False) as convert:
            response = await server.upload_audio(
                    SimpleNamespace(state=SimpleNamespace(owner=self.session.owner)),
                    SimpleNamespace(file=io.BytesIO(b"data"), size=4, content_type="audio/wav"), "id")
            self.assertEqual(response.status_code, 409)
            convert.assert_not_called()
            self.assertFalse(list(self.root.rglob("*.wav")))
        path = self.root / "late.wav"
        path.touch()
        await self.handler.handle_web_audio(str(path), self.session)
        self.assertFalse(path.exists())

    async def test_wrong_type_or_size_is_rejected_before_audio_conversion(self):
        from resona_desktop_pet.web_server import server
        request = SimpleNamespace(state=SimpleNamespace(owner="browser"))
        self.session.owner = "browser"
        with patch.object(server, "controller_ref", self.handler), patch.object(
                server, "main_loop", asyncio.get_running_loop()), patch.object(
                session_manager, "get_session", return_value=self.session), patch.object(
                server, "convert_to_wav") as convert:
            for size, mime, expected in [(server.MAX_AUDIO + 1, "audio/wav", 413), (4, "text/plain", 415)]:
                file = SimpleNamespace(size=size, content_type=mime, file=io.BytesIO(b"data"))
                response = await server.upload_audio(request, file, "id")
                self.assertEqual(response.status_code, expected)
            convert.assert_not_called()
            self.assertFalse(list(self.root.rglob("*.wav")))

    async def test_failed_conversion_and_dispatch_remove_partial_outputs(self):
        from resona_desktop_pet.web_server import server
        def convert(src, dst):
            dst.write_bytes(b"partial")
            return ok
        for ok in (True, False):
            with patch.object(server, "controller_ref", self.handler), \
                    patch.object(server, "main_loop", asyncio.get_running_loop()), \
                    patch.object(session_manager, "get_session", return_value=self.session), \
                    patch.object(server, "convert_to_wav", side_effect=convert), \
                    patch.object(asyncio, "run_coroutine_threadsafe", side_effect=RuntimeError("closed")):
                response = await server.upload_audio(
                    SimpleNamespace(state=SimpleNamespace(owner=self.session.owner)),
                    SimpleNamespace(file=io.BytesIO(b"data"), size=4, content_type="audio/wav"), "id")
                self.assertEqual(response.status_code, 500)
                self.assertFalse(list(self.root.rglob("*.wav")))

    async def test_audio_cleanup_on_success_disconnect_cancel_and_failure(self):
        for result in ("ok", "disconnected", TimeoutError(), RuntimeError(), asyncio.CancelledError()):
            path = self.root / "upload.wav"
            path.touch()
            self.session.websocket = None if result == "disconnected" else self.socket
            self.handler.services.recognize_file = AsyncMock(
                side_effect=result if isinstance(result, BaseException) else None,
                return_value=SimpleNamespace(text="test", error=None))
            if isinstance(result, asyncio.CancelledError):
                with self.assertRaises(asyncio.CancelledError):
                    await self.handler.handle_web_audio(str(path), self.session)
            else:
                await self.handler.handle_web_audio(str(path), self.session)
            self.assertFalse(path.exists())
            self.assertEqual(self.desktop.mock_calls, [])
        self.query.assert_awaited_once()


class HistoryIsolationTests(IsolatedCase):
    async def test_late_regular_and_idle_turn_cannot_enter_new_session_file(self):
        for idle in (False, True):
            with self.subTest(idle=idle):
                started, release = asyncio.Event(), asyncio.Event()
                async def delayed(*args, **kwargs):
                    started.set()
                    await release.wait()
                    return LLMResponse(text_display="old reply", raw_response="old reply")
                backend = object.__new__(LLMBackend)
                backend.history = ConversationHistory(max_rounds=3)
                backend.config = self.config
                cfg = self.config.get_llm_config()
                backend._active_model_signature = tuple(cfg.get(k, "") for k in
                    ("model_type", "model_name", "api_key", "base_url"))
                backend._mcp_manager = backend._ip_context = None
                backend._get_ocr_context = AsyncMock(return_value=None)
                backend._write_daily_log = AsyncMock()
                backend._build_messages = Mock(return_value=[{"role": "user", "content": "old question"}])
                backend._query_litellm = delayed
                fn = backend.query_idle if idle else backend.query
                task = asyncio.create_task(fn("old question", pack_id="old"))
                await asyncio.wait_for(started.wait(), 2)
                backend.clear_history()
                backend.history.add("user", "new only")
                release.set()
                await task
                path = self.config.pack_manager.packs_dir / "new/memory/last_session.json"
                self.assertTrue(path.resolve().is_relative_to(self.root.resolve()))
                backend.save_last_session("new")
                saved = json.loads(path.read_text(encoding="utf8"))
                self.assertEqual(saved["messages"], [{"role": "user", "content": "new only"}])
                self.assertEqual(backend.history.max_rounds, 3)
                backend._write_daily_log.assert_not_awaited()


class TimerIsolationTests(IsolatedCase):
    async def test_overdue_reminders_wait_for_display_and_survive_restart(self):
        c = QObject()
        c.config, c.project_root = self.config, self.root
        c.main_window = window = SimpleNamespace(is_busy=False, is_displaying_text=False)
        shown = []
        def show(text, emotion):
            shown.append(text)
            window.is_displaying_text = True
        window.show_behavior_response_with_timeout = show
        def restart():
            scheduler = TimerScheduler(c)
            scheduler.enabled = True
            scheduler.trigger_delay = 0
            scheduler.pre_synthesize = False
            return scheduler
        s = restart()
        s._write_json(s.tasks_path, [{"id": n, "text_display": n, "due_at": 0,
            "pack_id": "sample", "broadcasted": True} for n in "abc"])
        self.config.pack_manager.active_pack_id = "away"
        s._tick()
        self.config.pack_manager.active_pack_id = "sample"
        s._tick()
        self.assertEqual(shown, ["a"])
        s = restart()
        s._tick()
        self.assertEqual([t["id"] for t in s._load_json(s.tasks_path)], ["b", "c"])
        for attr in ("is_busy", "is_displaying_text"):
            window.is_displaying_text = False
            setattr(window, attr, True)
            s._tick()
            setattr(window, attr, False)
            s._tick()
        self.assertEqual(shown, list("abc"))
        self.assertEqual(s._load_json(s.tasks_path), [])

    async def test_pending_first_voice_blocks_later_reminder(self):
        c = QObject()
        c.config, c.project_root = self.config, self.root
        c.main_window = SimpleNamespace(is_busy=False, is_displaying_text=False)
        s = TimerScheduler(c)
        s.enabled, s.pre_synthesize = True, False
        s._write_json(s.tasks_path, [{"id": n, "due_at": 0, "broadcasted": True} for n in "ab"])
        s._trigger_task = Mock(return_value=False)
        s._tick()
        s._trigger_task.assert_called_once()
        self.assertEqual(s._trigger_task.call_args.args[0]["id"], "a")
