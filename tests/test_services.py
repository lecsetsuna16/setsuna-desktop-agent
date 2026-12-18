"""Service lifecycle contracts. No credentials, microphone or real voice weights required."""
import asyncio
import json
from pathlib import Path
import socket
import tempfile
import threading
from types import SimpleNamespace
import unittest
from unittest.mock import patch, Mock

from resona_desktop_pet.backend.services import RuntimeServices
from resona_desktop_pet.backend.tool_services import ToolServices
from resona_desktop_pet.backend.sovits_manager import SoVITSManager, voice_weights
from resona_desktop_pet.backend.stt_backend import STTBackend
from resona_desktop_pet.backend.tts_backend import TTSBackend
from resona_desktop_pet.config import ConfigManager

ROOT = Path(__file__).resolve().parents[1]


class ServiceTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        path = self.root / "config.cfg"
        path.write_text("[General]\nactive_pack=sample\n[SoVITS]\nenabled=true\n[STT]\nenabled=true\n")
        self.cfg = ConfigManager(str(path))
        self.r = RuntimeServices(self.cfg)
        self.addAsyncCleanup(self.r.close)
        self.created = []
        self.calls = []
        self.loading = threading.Event()
        self.gate = threading.Event()
        self.gate.set()
        owner = self

        class Engine:
            def __init__(self, *args):
                owner.created.append(self)
                self.process = None
                self.aborted = False

            def start(self, timeout, pack_id):
                self.pack = pack_id
                owner.loading.set()
                if not owner.gate.wait(2) or self.aborted:
                    return False
                self.process = SimpleNamespace(poll=lambda: None)
                return True

            def abort(self):
                self.aborted = True
                owner.gate.set()

            def stop(self):
                self.process = None

        class Synth:
            def __init__(self, *a, **kw):
                pass

            async def synthesize(self, text, emotion, **kw):
                owner.calls.append((text, kw["pack_id"]))
                return SimpleNamespace(audio_path="voice.wav", error=None)

        for target, value in (("sovits_manager.SoVITSManager", Engine), ("tts_backend.TTSBackend", Synth)):
            mock = patch("resona_desktop_pet.backend." + target, value)
            mock.start()
            self.addCleanup(mock.stop)

    async def test_cold_boot_and_independent_idle_release(self):
        await self.r.configure()
        self.assertFalse(self.cfg.services_resident)
        self.assertEqual(self.cfg.service_idle_seconds, 300)
        self.assertIsNone(self.r.stt)
        self.assertIsNone(self.r.manager)
        self.assertEqual(self.r.tools._clients, {})
        await self.r.synthesize("first", "smile")
        self.assertTrue(self.r.voice_ready)
        self.r._speech_last -= 301
        await self.r.expire()
        self.assertFalse(self.r.voice_ready)
        self.assertIsNone(self.created[0].process)
        await self.r.synthesize("second", "smile")
        self.assertEqual(len(self.created), 2)

    async def test_single_start_does_not_block_loop_or_late_reply(self):
        self.gate.clear()
        current = [True]
        stale = asyncio.create_task(self.r.synthesize("old", "smile", current=lambda: current[0]))
        self.assertTrue(await asyncio.to_thread(self.loading.wait, 1))
        newer = asyncio.create_task(self.r.synthesize("new", "smile"))
        await self.r.expire()
        self.assertFalse(self.created[0].aborted)
        current[0] = False
        self.gate.set()
        await asyncio.gather(stale, newer)
        self.assertEqual(len(self.created), 1)
        self.assertEqual(self.calls, [("new", "sample")])

    async def test_close_interrupts_cold_boot(self):
        self.gate.clear()
        task = asyncio.create_task(self.r.synthesize("old", "smile"))
        self.assertTrue(await asyncio.to_thread(self.loading.wait, 1))
        await self.r.close()
        self.assertIsNotNone((await task).error)
        self.assertIsNone(self.created[0].process)
        self.assertFalse(self.calls)

    async def test_voice_only_residency_never_primes_other_services(self):
        self.cfg.set("Services", "mode", "voice_resident")
        self.cfg.set("MCP", "enabled", "true")
        with patch.object(self.r, "_prime_listening") as listen, patch.object(self.r.tools, "start") as tools:
            await self.r.configure()
            await asyncio.gather(*list(self.r._background))
            listen.assert_not_called()
            tools.assert_not_called()
        self.assertTrue(self.r.voice_ready)
        self.r._speech_last -= 3600
        await self.r.expire()
        self.assertTrue(self.r.voice_ready)
        await self.r.synthesize("remote", "smile", pack_id="other")
        await self.r.expire()
        self.assertTrue(self.r.voice_ready)
        self.cfg.set("Services", "mode", "on_demand")
        self.r._speech_last -= 3600
        await self.r.expire()
        self.assertIsNone(self.r.manager)

    async def test_parallel_voice_preparation_is_single_and_expires(self):
        self.gate.clear()
        self.r.warm_voice()
        self.r.warm_voice()
        self.assertTrue(await asyncio.to_thread(self.loading.wait, 1))
        t = asyncio.create_task(self.r.synthesize("answer", "smile"))
        await asyncio.sleep(0)
        self.assertFalse(t.done())
        self.gate.set()
        await t
        self.assertEqual(len(self.created), 1)
        self.assertEqual(self.calls, [("answer", "sample")])
        self.r._speech_last -= 3600
        await self.r.expire()
        self.assertFalse(self.r.voice_ready)
        self.cfg.set("SoVITS", "enabled", "false")
        self.r.warm_voice()
        await asyncio.sleep(0)
        self.assertIsNone(self.r.manager)

    async def test_resident_and_disable(self):
        self.cfg.set("Services", "mode", "resident")
        self.cfg.set("STT", "enabled", "false")
        await self.r.configure()
        await asyncio.gather(*list(self.r._background))
        self.assertTrue(self.r.voice_ready)
        self.r._speech_last -= 1e5
        await self.r.expire()
        self.assertTrue(self.r.voice_ready)
        self.cfg.set("SoVITS", "enabled", "false")
        await self.r.configure()
        self.assertIsNone(self.r.manager)
        self.assertTrue((await self.r.synthesize("disabled", "smile")).error)

    async def test_resident_voice_returns_to_desktop_after_remote_turns(self):
        self.cfg.set("Services", "mode", "resident")
        self.cfg.set("STT", "enabled", "false")
        await self.r.configure()
        await asyncio.gather(*list(self.r._background))
        await self.r.synthesize("remote", "smile", pack_id="other")
        async with self.r._speech_lock:
            await self.r.expire()
            self.assertEqual(self.r.manager.pack, "other")
        await self.r.synthesize("more", "smile", pack_id="other")
        await self.r.expire()
        await self.r.expire()
        self.assertTrue(self.r.voice_ready)
        self.assertEqual([e.pack for e in self.created], ["sample", "other", "sample"])
        self.assertEqual(sum(e.process is not None for e in self.created), 1)

    async def test_pack_change_uses_a_new_engine_only_when_requested(self):
        await self.r.synthesize("first", "smile")
        self.cfg.pack_manager.active_pack_id = "second"
        await self.r.configure()
        self.assertIsNone(self.created[0].process)
        self.assertEqual(len(self.created), 1)
        await self.r.synthesize("second", "smile")
        self.assertEqual([engine.pack for engine in self.created], ["sample", "second"])

    async def test_stt_loads_once_and_releases_after_inference(self):
        class Recognizer:
            loads = 0
            def unload(self):
                self.loaded = False
                return True
            async def load_model(self):
                self.loads += 1
                self.loaded = True
                return True
            def recognize_file(self, path):
                return SimpleNamespace(text=path)
            def stop_recording(self):
                pass
            def cleanup(self):
                pass
        rec = self.r.stt = Recognizer()
        results = await asyncio.gather(*(self.r.recognize_file(path) for path in ["a", "b"]))
        self.assertEqual([r.text for r in results], ["a", "b"])
        self.assertEqual(rec.loads, 1)
        self.r._listen_last -= 301
        await self.r.expire()
        self.assertFalse(rec.loaded)
        await self.r.recognize_file("c")
        self.assertEqual(rec.loads, 2)

    async def test_mic_keeps_model_during_capture(self):
        done = []
        rec = self.r.stt = Mock()
        rec.unload.return_value = True
        async def load():
            return True
        async def capture(on_complete):
            rec.callback = on_complete
        rec.load_model = load
        rec.start_recording = capture
        rec.callback = None
        task = asyncio.create_task(self.r.toggle_recording(done.append))
        for _ in range(50):
            if rec.callback:
                break
            await asyncio.sleep(.01)
        self.assertIsNotNone(rec.callback)
        rec.unload.reset_mock()
        self.r._listen_last -= 301
        await self.r.expire()
        rec.unload.assert_not_called()
        await self.r.toggle_recording(done.append)
        rec.stop_recording.assert_called_once()
        rec.callback("recognized")
        await task
        self.assertEqual(done, ["recognized"])

    async def test_web_recognition_does_not_start_voice_or_tools(self):
        self.cfg.set("STT", "enabled", "false")
        self.assertTrue((await self.r.recognize_file("missing.wav")).error)
        self.assertIsNone(self.r.stt)
        self.assertIsNone(self.r.manager)
        self.assertEqual(self.r.tools._clients, {})

    async def test_recording_waits_for_load_before_signalling_ready(self):
        events = []
        rec = self.r.stt = Mock()
        async def load():
            events.append("loaded")
            return True
        async def capture(callback):
            callback("done")
        rec.load_model, rec.start_recording = load, capture
        await self.r.toggle_recording(events.append, lambda: events.append("ready"))
        self.assertEqual(events, ["loaded", "ready", "done"])

    async def test_idle_release_does_not_interrupt_active_speech(self):
        await self.r.synthesize("first", "smile")
        self.r._speech_last -= 600
        async with self.r._speech_lock:
            await self.r.expire()
            self.assertTrue(self.r.voice_ready)
        await self.r.expire()
        self.assertFalse(self.r.voice_ready)

    async def test_pack_switch_preserves_both_reminder_queues(self):
        from PySide6.QtCore import QObject
        from resona_desktop_pet.timers import TimerScheduler
        controller = QObject()
        controller.config = self.cfg
        controller.project_root = self.root
        controller.main_window = SimpleNamespace(is_busy=False)
        scheduler = TimerScheduler(controller)
        scheduler.enabled = True
        scheduler.pre_synthesize = False
        scheduler._write_json(scheduler.inbox_path, [{"id": "incoming", "due_at": 0}])
        scheduler._write_json(scheduler.tasks_path, [{"id": "existing", "pack_id": "sample", "due_at": 0}])
        scheduler.reset()
        self.cfg.pack_manager.active_pack_id = "second"
        self.assertEqual(scheduler._load_json(scheduler.inbox_path)[0]["pack_id"], "sample")
        scheduler._tick()
        queued = scheduler._load_json(scheduler.tasks_path)
        self.assertEqual([task["id"] for task in queued], ["existing", "incoming"])
        self.assertEqual({task["pack_id"] for task in queued}, {"sample"})

    async def test_release_never_deletes_timer_or_shared_temp(self):
        temp = self.root / "TEMP"
        temp.mkdir()
        path = temp / "timer_tasks.json"
        path.write_text("[]")
        tts = TTSBackend(self.cfg)
        tts.cleanup()
        del tts
        self.assertEqual(path.read_text(), "[]")

    async def test_port_collision_is_never_killed_or_adopted(self):
        with socket.socket() as owner:
            owner.bind(("127.0.0.1", 0))
            owner.listen(1)
            manager = SoVITSManager(self.root, owner.getsockname()[1])
            with patch("subprocess.Popen") as start, patch("requests.post") as post:
                self.assertFalse(manager.start(timeout=1, kill_existing=True))
                manager.stop()
                start.assert_not_called()
                post.assert_not_called()
            with socket.create_connection(owner.getsockname(), timeout=1) as client:
                owner.accept()[0].close()

    async def test_declared_missing_voice_never_picks_a_different_pair(self):
        folder = self.root / "models/sovits"
        folder.mkdir(parents=True)
        for name in ("other.ckpt", "other.pth"):
            (folder / name).touch()
        manifest = self.root / "pack.json"
        for pair in ({"gpt_weights": "missing.ckpt", "vits_weights": "missing.pth"},
                     {"gpt_weights": "models/sovits/other.ckpt"},
                     {"gpt_weights": "../external.ckpt", "vits_weights": "models/sovits/other.pth"},
                     {"gpt_weights": "", "vits_weights": ""}):
            with self.subTest(pair=pair):
                manifest.write_text(json.dumps({"character": {"sovits_model": pair}}))
                with self.assertRaises((ValueError, FileNotFoundError)):
                    voice_weights(self.root, folder)
        manifest.write_text("{}")
        self.assertEqual(voice_weights(self.root, folder), (folder / "other.ckpt", folder / "other.pth"))

    async def test_explicit_weight_pair_and_ambiguous_legacy_directory(self):
        folder = self.root / "models/sovits"
        folder.mkdir(parents=True)
        for name in ["old.ckpt", "old.pth", "selected.ckpt", "selected.pth"]:
            (folder / name).touch()
        with self.assertRaises(ValueError):
            voice_weights(self.root, folder)
        data = {"character": {"sovits_model": {"gpt_weights": "models/sovits/selected.ckpt",
                                                "vits_weights": "models/sovits/selected.pth"}}}
        (self.root / "pack.json").write_text(json.dumps(data))
        self.assertEqual(voice_weights(self.root, folder), (folder / "selected.ckpt", folder / "selected.pth"))


class ToolServicesTests(unittest.IsolatedAsyncioTestCase):
    async def test_catalog_preserves_tools_without_running_subprocesses(self):
        cfg = ConfigManager(str(ROOT / "config.example.cfg"))
        cfg.set("MCP", "enabled", "true")
        tools = ToolServices(cfg)
        self.addAsyncCleanup(tools.stop)
        self.assertFalse(tools._unknown)
        await tools.prepare_tools()
        self.assertFalse(tools._clients)
        declarations = tools.get_tools()
        async def local(args):
            return "local"
        tools.register_local_tool({"function": {"name": "local"}}, local)
        self.assertEqual(await tools.call_tool("local", {}), "local")
        self.assertFalse(tools._clients)
        params = dict(min_val=3, max_val=7, pack_id="setsuna")
        results = await asyncio.gather(*(tools.call_tool("get_random_numbers", params) for _ in range(2)))
        self.assertEqual(list(tools._clients), ["random_tools.mcp"])
        self.assertTrue(all("error" not in r.lower() for r in results))
        await tools.expire(0)
        self.assertFalse(tools._clients)
        tools.remove_local_tools("live2d.local")
        self.assertEqual(tools.get_tools(), declarations)
        await tools.call_tool("get_random_numbers", params)
        await tools.set_enabled(False)
        self.assertFalse(tools._clients)
        self.assertEqual(tools.get_tools(), [])
        await tools.set_enabled(True)
        self.assertEqual(tools.get_tools(), declarations)
