import os
import asyncio
import json
from types import SimpleNamespace
from concurrent.futures import Future
from pathlib import Path
import tempfile
import time
import unittest
from unittest.mock import Mock, patch
import wave

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
import numpy as np
from PySide6.QtWidgets import QApplication, QMenu, QWidget
from resona_desktop_pet.cover import controller as c
from resona_desktop_pet.cover.singing_voice import SINGING, YASASHII, LEGACY, LEGACY_INDEX, select_voice
from resona_desktop_pet.cover.makoto import octave_continuity, blend_overlap
from resona_desktop_pet.live2d.local_music import LocalMusic, validate_music
from resona_desktop_pet.live2d.protocol import tool_definitions
from resona_desktop_pet.live2d.tools import install_live2d_tools
from resona_desktop_pet.ui.luna.main_window import MainWindow


class CoverTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = QApplication.instance() or QApplication([])

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.source = self.root / "甲 - 歌名.flac"
        self.source.touch()
        self.library = self.root / "library"
        self.library.mkdir()
        self.parent = QWidget()
        self.parent._live2d = Mock()
        self.parent._reply_waiting = False
        self.music = LocalMusic(self.parent, self.library)
        self.addCleanup(self.music.cover.shutdown)

    def test_only_top_level_local_unambiguous_titles(self):
        self.assertEqual(self.source, c.find_song("歌名", self.root))
        (self.root / "乙 - 歌名.wav").touch()
        (self.root / "文本.txt").touch()
        for title in ["歌名", "../歌名", "https://example.org", "文本", "", "不存在"]:
            with self.assertRaises(ValueError):
                c.find_song(title, self.root)
        self.assertEqual(self.source, c.find_song("甲 - 歌名", self.root))

    def test_singing_model_needs_no_index_and_has_a_separate_cache(self):
        weights = self.root / "assets/weights"
        weights.mkdir(parents=True)
        (weights / LEGACY).touch()
        index = self.root / LEGACY_INDEX
        index.parent.mkdir(parents=True)
        index.touch()
        with patch.object(c, "RVC", self.root), patch.object(c, "UVR", self.source), \
             patch.dict(os.environ, {"SETSUNA_RVC_LEGACY": "0", "SETSUNA_RVC_VOICE": ""}):
            self.assertEqual(select_voice(self.root), (LEGACY, LEGACY_INDEX, .35))
            legacy = c.output_path(self.source, self.library)
            (weights / SINGING).touch()
            self.assertEqual(select_voice(self.root), (SINGING, "", 0.))
            singing = c.output_path(self.source, self.library)
            self.assertNotEqual(legacy, singing)
            with patch.dict(os.environ, {"SETSUNA_RVC_LEGACY": "1"}):
                self.assertEqual(legacy, c.output_path(self.source, self.library))
            index.unlink()
            self.assertEqual(singing, c.output_path(self.source, self.library))
            (weights / LEGACY).unlink()
            with patch.dict(os.environ, {"SETSUNA_RVC_LEGACY": "1"}):
                self.assertEqual(select_voice(self.root), (SINGING, "", 0.))
            (weights / SINGING).unlink()
            with self.assertRaises(FileNotFoundError):
                select_voice(self.root)

    def test_yasashii_is_session_only_and_does_not_reuse_ft80_mix(self):
        weights = self.root / "assets/weights"
        weights.mkdir(parents=True)
        (weights / SINGING).touch()
        with patch.object(c, "RVC", self.root), patch.object(c, "UVR", self.source), \
             patch.dict(os.environ, {"SETSUNA_RVC_VOICE": ""}):
            normal = c.output_path(self.source, self.library)
            with patch.dict(os.environ, {"SETSUNA_RVC_VOICE": "yasashii"}):
                with self.assertRaises(FileNotFoundError):
                    select_voice(self.root)
                (weights / YASASHII).touch()
                self.assertEqual(select_voice(self.root), (YASASHII, "", 0.))
                self.assertNotEqual(normal, c.output_path(self.source, self.library))
            self.assertEqual(select_voice(self.root), (SINGING, "", 0.))
            self.assertEqual(normal, c.output_path(self.source, self.library))

    def test_schema_and_menu(self):
        tool = next(t["function"] for t in tool_definitions()
                    if t["function"]["name"] == "setsuna_local_music")
        for cmd in ("cover", "cover_status", "cover_cancel"):
            self.assertIn(cmd, tool["parameters"]["properties"]["command"]["enum"])
            validate_music(dict(command=cmd, query="歌名"))
        for args in (dict(command="cover"), dict(command="cover", query="x", path="arbitrary")):
            with self.assertRaises(ValueError):
                validate_music(args)
        self.parent.local_music = self.music
        owner = type("Owner", (), {"character": self.parent})()
        menu = QMenu()
        MainWindow.populate_cover_menu(owner, menu)
        self.assertTrue(menu.actions()[0].isEnabled())
        self.assertFalse(menu.actions()[-1].isVisible())

    def test_stop_suppresses_late_play_and_reply_defers(self):
        song = self.library / "雪菜.wav"
        song.touch()
        self.music._cover_generation = self.music._generation
        self.music.stop()
        with patch.object(self.music, "_play") as play:
            self.music._cover_ready(song)
            play.assert_not_called()
            self.music._cover_generation = self.music._generation
            self.parent._reply_waiting = True
            self.music._cover_ready(song)
            self.assertEqual(self.music.pending, song)
            play.assert_not_called()

    def test_chat_submission_status_and_cancel(self):
        callbacks = {}
        manager = SimpleNamespace(register_local_tool=lambda schema, handler:
                                  callbacks.update({schema["function"]["name"]: handler}))
        config = SimpleNamespace(pack_manager=SimpleNamespace(
            active_pack_id="setsuna", pack_data={}, id_map={}))

        def send(kind, payload):
            self.assertEqual(kind, "local_music")
            future = Future()
            self.music.dispatch(payload, future)
            return future

        actor = SimpleNamespace(parent=lambda: SimpleNamespace(config=config), request_live2d=send)
        install_live2d_tools(manager, actor)
        def run(**args):
            return json.loads(asyncio.run(callbacks["setsuna_local_music"](args)))

        with patch.object(c, "find_song", return_value=self.source), \
             patch.object(self.music, "start_cover", return_value={"status": "running"}) as start:
            self.assertEqual(run(command="cover", query="歌名")["status"], "running")
            start.assert_called_once_with(self.source)
            self.assertFalse(run(command="cover", path="C:/test.wav", query="x")["ok"])
            self.assertEqual(run(command="cover_status")["status"], "idle")
            self.assertEqual(run(command="cover_cancel")["status"], "idle")

    def test_menu_shows_progress_and_cancel(self):
        from PySide6.QtWidgets import QFileDialog, QProgressDialog
        job = self.music.cover
        owner = QWidget()
        self.parent.local_music = self.music
        owner.character = self.parent
        menu = QMenu()
        MainWindow.populate_cover_menu(owner, menu)
        job.process = Mock()
        job.status = dict(status="running", stage="分离", progress=10, song="歌名")
        try:
            with patch.object(QFileDialog, "getOpenFileName", return_value=(str(self.source), "")), \
                 patch.object(self.music, "start_cover", return_value=job.status):
                menu.actions()[0].trigger()
            dialog = owner.findChild(QProgressDialog)
            self.assertEqual(dialog.value(), 10)
            job.status.update(progress=65)
            job.changed.emit()
            self.assertEqual(dialog.value(), 65)
            dialog.canceled.emit()
            job.process.kill.assert_called_once()
        finally:
            job.process = None
            job.status = dict(status="cancelled")
            job.changed.emit()
        self.assertFalse(dialog.isVisible())

    def test_corrupt_cache_is_not_played(self):
        song = self.library / "broken.wav"
        song.write_bytes(b"RIFF")
        with self.assertRaises((wave.Error, EOFError)):
            c.check_mix(song)

    def test_repair_respects_melody_and_silence(self):
        f = np.full(150, 400.)
        f[30:33] = 200.
        f[75:81] = 0.
        f[95:121] = 200.
        fixed, count = octave_continuity(f)
        self.assertEqual(count, 3)
        f[30:33] = 400.
        np.testing.assert_allclose(fixed, f)
        cross = blend_overlap([100] * 8, [-200] * 8, 8)
        self.assertEqual((cross[0], cross[-1]), (100, -200))

    def test_worker_isolation_exclusion_cancellation_and_cleanup(self):
        import sys
        job = self.music.cover
        dummy = self.root / "dummy.py"
        dummy.write_text("import os,time\nassert os.environ['CUDA_VISIBLE_DEVICES']=='-1'\n"
                         "print('PROGRESS 10 ready',flush=True)\ntime.sleep(30)\n")
        other = c.CoverJob(self.parent, self.library)
        before = os.getenv("CUDA_VISIBLE_DEVICES")
        with patch.object(c, "SCRATCH", self.root / "scratch"), \
             patch.object(c, "WORKER", dummy), \
             patch.object(c, "RVC", self.root), \
             patch.object(c, "output_path", return_value=self.library / "out.wav"), \
             patch.object(c, "interpreter", return_value=Path(sys.executable)):
            job.start(self.source)
            until = time.monotonic() + 6
            while job.status.get("progress") == 0 and time.monotonic() < until:
                self.app.processEvents()
                time.sleep(.01)
            self.assertEqual(job.status.get("progress"), 10)
            with self.assertRaises(ValueError):
                other.start(self.source)
            job.shutdown()
            self.assertEqual(job.status["status"], "cancelled")
            self.assertFalse(list(c.SCRATCH.iterdir()))
            self.assertFalse(list(self.library.iterdir()))
            self.assertEqual(os.getenv("CUDA_VISIBLE_DEVICES"), before)

