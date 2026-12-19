"""Interpreter selection must not destroy user environments or mix binary wheels."""
from pathlib import Path
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

import modules_setup
import python_env as env
import run_live2d


def candidate(minor=12, **values):
    return dict(dict(version=[3, minor, 1], stable=True, platform="win-amd64",
                     implementation="cpython", free_threaded=False, missing=[],
                     venv=True, pip=True), **values)


class PythonSelectionTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(prefix="雪菜 test ")
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        for key in ("SETSUNA_PYTHON",):
            patcher = patch.dict(os.environ, {key: ""})
            patcher.start()
            self.addCleanup(patcher.stop)

    def local(self, slot):
        f = self.root / env.SLOTS[slot]
        f.parent.mkdir(parents=True, exist_ok=True)
        f.touch()
        return f

    def test_supported_builds_only(self):
        for minor in range(10, 15):
            self.assertFalse(env.rejection(candidate(minor)))
        for info in (candidate(9), candidate(15), candidate(platform="win32"),
                     candidate(platform="win-arm64"), candidate(stable=False),
                     candidate(implementation="pypy"), candidate(free_threaded=True)):
            self.assertTrue(env.rejection(info))

    def test_system_preference_and_explicit_override(self):
        paths = [self.root / str(v) for v in (10, 14, 12, 11)]
        with patch.object(env, 'system_candidates', return_value=paths), patch.object(
                env, 'probe', side_effect=lambda path: candidate(int(path.name))):
            self.assertEqual(env.choose_base(), paths[2])
            os.environ['SETSUNA_PYTHON'] = str(paths[3])
            self.assertEqual(env.choose_base(), paths[3])

    def test_install_and_run_choose_same_healthy_environment(self):
        runtime, venv = self.local(10), self.local(11)
        for unready in (None, candidate(9), candidate(missing=['PySide6']), candidate(pip=False)):
            if unready:
                unready["prefix"] = runtime.parent
            with patch.object(env, 'probe', side_effect=lambda path: unready if path == runtime else candidate(10, prefix=venv.parent.parent)):
                self.assertEqual(env.select(self.root, "install"), 11)
                self.assertEqual(env.select(self.root, "run"), 11)
        with patch.object(env, 'probe', return_value=candidate(10, prefix=self.root/"runtime")):
            self.assertEqual(env.select(self.root, "install"), 10)

    def test_no_clearing_stale_venv(self):
        old = self.local(11)
        old.write_bytes(b'KEEP THIS')
        with patch.object(env, 'choose_base', return_value=Path("python.exe")), patch.object(
                env, 'probe', side_effect=lambda path: None if path == old else candidate(prefix=self.root/".setsuna-venv")), patch.object(
                subprocess, 'call', return_value=0) as create:
            self.assertEqual(env.select(self.root,'install'), 12)
            self.assertEqual(Path(create.call_args.args[0][-1]), self.root / ".setsuna-venv")
            self.assertEqual(old.read_bytes(), b'KEEP THIS')
            self.local(12)
            with patch.object(env, "probe", return_value=None):
                self.assertEqual(env.select(self.root, 'install'), env.NO_ENV)
            create.assert_called_once()

    def test_rejects_foreign_prefix_and_changed_minor(self):
        folder = self.local(11).parent.parent
        info = candidate(12, prefix=folder)
        self.assertFalse(env.local_rejection(self.root, 11, info))
        self.assertTrue(env.local_rejection(self.root, 11, candidate(prefix=self.root)))
        (folder / "pyvenv.cfg").write_text("version_info = 3.11.4\n")
        self.assertTrue(env.local_rejection(self.root, 11, info))

    def test_broken_binary_fails_diagnostics(self):
        folder = self.local(11).parent.parent
        with patch.object(env, 'choose_base', return_value=None), patch.object(
                env, 'probe', return_value=candidate(prefix=folder)), patch.object(
                env, 'check_imports', return_value='DLL load failed'):
            self.assertEqual(env.select(self.root, "check"), env.NO_ENV)

    def test_only_install_can_request_download(self):
        with patch.object(env, "choose_base", return_value=None), patch.object(
                env.shutil, "which", return_value=None):
            self.assertEqual(env.select(self.root, "install"), env.NEED_PORTABLE)
            for mode in ("check", "run"):
                self.assertEqual(env.select(self.root, mode), env.NO_ENV)
        self.assertFalse(list(self.root.iterdir()))

    def test_portable_reuse_after_pip_interruption(self):
        portable = self.local(15).parent
        with patch.object(env, "choose_base", side_effect=AssertionError), patch.object(
                env, "probe", return_value=candidate(prefix=portable, missing=["PySide6"])):
            self.assertEqual(env.select(self.root, "install"), 15)
            self.assertEqual(env.select(self.root, "run"), env.NO_ENV)
        with patch.object(env, "probe", return_value=candidate(prefix=portable)):
            self.assertEqual(env.select(self.root, "run"), 15)

    @unittest.skipUnless(sys.platform == "win32", "Windows installer")
    def test_no_python_rejects_corrupt_cached_tar_and_skips_offline_download(self):
        for name in ("install.cmd", "python_env.cmd", "bootstrap_python.ps1", "python_env.py"):
            shutil.copyfile(Path(env.__file__).with_name(name), self.root / name)
        script = (self.root / "bootstrap_python.ps1").read_text(encoding="utf-8-sig")
        archive = script.split("$archive = '")[1].split("'")[0]
        path = self.root / "downloads" / archive
        path.parent.mkdir()
        path.write_bytes(b"broken")
        blank = str(self.root / "missing")
        system = Path(os.environ["SystemRoot"]) / "System32"
        isolated = dict(os.environ, PATH=str(system), LOCALAPPDATA=blank, APPDATA=blank,
                        SETSUNA_PYTHON="", SETSUNA_NO_PAUSE="1", UV_PYTHON_INSTALL_DIR=blank)
        for args in (["--check-python"], ["--list"], ["--preset", "base", "--offline"], []):
            result = subprocess.run([str(system / "cmd.exe"), "/d", "/c", "install.cmd", *args],
                                    cwd=self.root, env=isolated, capture_output=True, timeout=25)
            self.assertEqual(result.returncode, 1)
            self.assertEqual(b"SHA-256" in result.stdout, not args)
            self.assertEqual(path.read_bytes(), b"broken")
            self.assertFalse((self.root / ".setsuna-python").exists())
            self.assertFalse(list(self.root.glob(".python-stage-*")))

    def test_diagnostics_never_install(self):
        with patch.object(env, 'choose_base', return_value=Path("python.exe")), patch.object(
                subprocess, 'call') as call:
            self.assertEqual(env.select(self.root, "check"), env.NO_ENV)
            call.assert_not_called()
        self.assertFalse(list(self.root.iterdir()))

    def test_self_contained_live2d_environment_never_borrows_site_packages(self):
        (self.root / 'venv/Lib/site-packages').mkdir(parents=True)
        (self.root / 'venv/pyvenv.cfg').write_text('version = 3.12.0\n')
        for folder in ('runtime', '.venv', '.setsuna-venv', '.setsuna-python'):
            self.assertEqual(run_live2d.borrowed_packages(self.root, self.root/folder, (3,12)), (None,None))

    def test_legacy_overlay_compatibility(self):
        extra = modules_setup.compatibility_packages
        self.assertEqual(extra(self.root,(3,14)), [])
        (self.root / 'addons').mkdir()
        for key in ('tools','chibi','behavior'):
            (self.root / f'addons/{key}.txt').touch()
        for m in range(10,15):
            requirements = extra(self.root,(3,m))
            self.assertIn("PySide6>=6.8.0", requirements)
            self.assertIn("mcp>=1.26,<2", requirements)
            self.assertIn("mcp-server-time==2026.1.26", requirements)
            self.assertEqual('setuptools>=75' in requirements,m>=12)

    @unittest.skipUnless(sys.platform == 'win32', 'Windows interpreter')
    def test_check_python_cmd_propagates_failure(self):
        # Use a deterministic stub so the test never depends on installed runtimes.
        script = Path(env.__file__).with_name("install.cmd")
        (self.root / "install.cmd").write_bytes(script.read_bytes())
        for code in (0, 1):
            (self.root / "python_env.cmd").write_text("@exit /b " + str(code) + "\n")
            result = subprocess.run(["cmd.exe", "/d", "/c", "install.cmd", "--check-python"],
                                    cwd=self.root, timeout=10, capture_output=True)
            self.assertEqual(result.returncode, code)

    @unittest.skipUnless(sys.platform == 'win32', 'Windows interpreter')
    def test_actual_probe(self):
        info = env.probe(Path(sys.executable))
        self.assertIsNotNone(info)
        self.assertEqual(info['version'], list(sys.version_info[:3]))
        self.assertFalse(env.rejection(info))
