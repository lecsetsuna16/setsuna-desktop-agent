"""No models, real microphones or speakers. Simulate the api_v2 HTTP stream and Qt sink."""
import asyncio
from io import BytesIO
import os
from pathlib import Path
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import AsyncMock, Mock, patch
import wave

from aiohttp import web
from aiohttp.test_utils import TestServer
from PySide6.QtWidgets import QApplication
from main import ApplicationController
from resona_desktop_pet.audio_player import AudioPlayer
from resona_desktop_pet.backend import llm_backend
from resona_desktop_pet.backend.tts_backend import TTSBackend, TTSResult
from resona_desktop_pet.config import ConfigManager


def wav(pcm=b"", channels=1):
    buf = BytesIO()
    with wave.open(buf, "wb") as out:
        out.setparams((channels, 2, 32000, 0, "NONE", "NONE"))
        out.writeframes(pcm)
    return buf.getvalue()


class VoiceStreamHTTP(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        path = self.root / "config.cfg"
        path.write_text("[General]\nactive_pack=sample\n[SoVITS]\nenabled=true\n")
        self.cfg = ConfigManager(str(path))
        self.calls = []
        self.gate = asyncio.Event()
        self.data = [wav()[:19], wav()[19:]+b"\x01", b"\x02\x03\x04"]
        self.reject = False
        self.partial = False
        async def post(req):
            data = await req.json()
            self.calls.append(data)
            if data["streaming_mode"] is False:
                return web.Response(body=wav(bytes(1600)), content_type="audio/wav")
            if self.reject:
                return web.Response(status=422)
            resp = web.StreamResponse(headers={"Content-Type": "audio/wav"})
            await resp.prepare(req)
            for part in self.data:
                await resp.write(part)
            await self.gate.wait()
            await resp.write(b"\x05" if self.partial else b"\x05\x06")
            await resp.write_eof()
            return resp
        app = web.Application()
        app.router.add_get("/", lambda r: web.Response())
        app.router.add_post("/tts", post)
        server = TestServer(app)
        await server.start_server()
        self.addAsyncCleanup(server.close)
        self.cfg.set("SoVITS", "api_port", str(server.port))
        self.tts = TTSBackend(self.cfg)
        self.tts._get_emotion_config = lambda *a, **kw: {"ref_wav": "dummy.wav", "ref_lang": "ja"}
        self.tts._resolve_ref_audio_path = lambda *a, **kw: self.root / "dummy.wav"
        self.tts._log_sovits_params = Mock()
        folder = self.root / "packs/sample/models/sovits"
        folder.mkdir(parents=True)
        for item in ("sample.ckpt", "sample.pth"):
            (folder / item).touch()

    async def test_default_batch_unless_streaming_is_explicitly_enabled(self):
        from resona_desktop_pet.backend.services import RuntimeServices
        service = RuntimeServices(self.cfg)
        service.tts = self.tts
        service._voice = AsyncMock(return_value=True)
        self.cfg.set("Services", "mode", "voice_resident")
        self.assertFalse(self.cfg.voice_streaming)  # legacy file without a streaming key
        self.gate.set()
        with patch("subprocess.run", return_value=SimpleNamespace(returncode=1, stderr=b"")):
            for opt in (None, "true", "false"):
                if opt is not None:
                    self.cfg.set("SoVITS", "streaming", opt)
                cb = Mock()
                result = await service.synthesize("test", "smile", on_pcm=cb)
                self.assertFalse(result.error)
                stream = opt == "true"
                self.assertEqual(result.streamed, stream)
                self.assertEqual(cb.called, stream)
                self.assertEqual(bool(result.audio_path), not stream)
                self.assertTrue(self.cfg.voice_resident)
                self.assertIs(self.calls[-1]["parallel_infer"], not stream)
                self.assertIs(self.calls[-1]["split_bucket"], not stream)
        self.assertEqual([r["streaming_mode"] for r in self.calls], [False, 2, False])

    async def test_first_audio_before_eof_and_odd_boundaries(self):
        first = asyncio.Event()
        pieces = []
        def add(rate, data):
            pieces.append((rate, data))
            first.set()
        task = asyncio.create_task(self.tts.synthesize("test", on_pcm=add))
        try:
            await asyncio.wait_for(first.wait(), 3)
            self.assertFalse(task.done())
        finally:
            self.gate.set()
        result = await task
        self.assertEqual(self.calls[0]["streaming_mode"], 2)
        self.assertTrue(result.streamed)
        self.assertFalse(result.error)
        self.assertEqual(result.duration, 3/32000)
        self.assertTrue(all(r == 32000 and len(p) % 2 == 0 for r, p in pieces))
        self.assertEqual(b"".join(b for r, b in pieces), bytes(range(1, 7)))
        self.assertFalse(list(self.root.rglob("*.wav")))

    async def test_invalid_before_first_packet_retries_file_once(self):
        self.reject = True
        cb = Mock()
        with patch("subprocess.run", return_value=SimpleNamespace(returncode=1, stderr=b"")):
            result = await self.tts.synthesize("test", on_pcm=cb)
        self.assertEqual([r["streaming_mode"] for r in self.calls], [2, False])
        cb.assert_not_called()
        self.assertTrue(Path(result.audio_path).is_file())

    async def test_interrupted_after_audio_never_repeats(self):
        self.partial = True
        self.gate.set()
        result = await self.tts.synthesize("test", on_pcm=Mock())
        self.assertTrue(result.error and result.streamed)
        self.assertEqual(len(self.calls), 1)


class PlaybackTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = QApplication.instance() or QApplication([])

    def test_qt_stream_partial_writes_wait_for_eof_and_drain(self):
        p = AudioPlayer()
        sink = Mock()
        sink.error.return_value = SimpleNamespace(name="NoError")
        sink.state.return_value = SimpleNamespace(name="ActiveState")
        sink.bytesFree.return_value = 8192
        device = sink.start.return_value
        device.write.side_effect = lambda data: min(4000, len(data))
        done, start = Mock(), Mock()
        p.playback_started.connect(start)
        p.playback_finished.connect(done)
        with patch("PySide6.QtMultimedia.QAudioSink", return_value=sink):
            p.push_pcm(32000, bytes(16000))
            for _ in range(4):
                p._write_pcm()
            self.assertFalse(p._pcm)
            sink.state.return_value = SimpleNamespace(name="IdleState")
            p._write_pcm()
            done.assert_not_called()
            sink.error.return_value = SimpleNamespace(name="UnderrunError")
            sink.state.return_value = SimpleNamespace(name="ActiveState")
            p.push_pcm(32000, bytes(800))
            p.finish_pcm()
            p._write_pcm()
            done.assert_not_called()
            sink.state.return_value = SimpleNamespace(name="IdleState")
            p._write_pcm()
        start.assert_called_once()
        done.assert_called_once()
        self.assertFalse(p.streaming)

    def test_late_packets_do_not_interrupt_a_draft_or_new_turn(self):
        c = Mock(_voice_turn=4, _stream_turn=None, _cleanup_started=False,
                 _drop_tts_results=False, _pack_switch_pending=False, is_busy=False)
        c.main_window.io.edit.toPlainText.return_value = "draft"
        c.config.sovits_enabled = True
        handler = ApplicationController._handle_tts_pcm
        handler(c, (3, False, 32000, b"old"))
        handler(c, (4, True, 32000, b"late"))
        c.main_window.io.edit.toPlainText.return_value = ""
        handler(c, (4, True, 32000, b"late"))
        c.audio_player.push_pcm.assert_not_called()
        c.main_window.set_speaking.assert_not_called()
        self.assertFalse(c._voice_pending)

    def test_stream_uses_one_reply_event_and_no_file_playback(self):
        c = Mock(_voice_turn=4, _stream_turn=None, _cleanup_started=False,
                 _drop_tts_results=False, _pack_switch_pending=False,
                 _current_text="test", _current_emotion="smile")
        c.config.sovits_enabled = True
        for i in range(2):
            ApplicationController._handle_tts_pcm(c, (4, False, 32000, bytes(64)))
            if not i:
                ApplicationController._on_audio_started(c)
        ApplicationController._handle_tts_ready(c, (4, TTSResult(streamed=True), False))
        c.audio_player.finish_pcm.assert_called_once()
        c.audio_player.play.assert_not_called()
        c.main_window.show_response.assert_called_once_with("test", "smile")
        self.assertIsNone(c._pending_audio_reply)

    def test_litellm_load_uses_local_cost_map(self):
        async def model(**kwargs):
            return "ok"
        with patch.dict(os.environ, {"LITELLM_LOCAL_MODEL_COST_MAP": "False"}), \
                patch.dict(sys.modules, {"litellm": SimpleNamespace(acompletion=model)}):
            self.assertEqual(asyncio.run(llm_backend.acompletion()), "ok")
            self.assertEqual(os.environ["LITELLM_LOCAL_MODEL_COST_MAP"], "True")
