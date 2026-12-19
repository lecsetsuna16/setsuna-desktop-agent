"""Filesystem regressions use an empty, disposable workspace."""
import importlib.util
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch


def module(name):
    path = Path(__file__).resolve().parents[1] / "mcpserver" / (name + ".mcp.py")
    spec = importlib.util.spec_from_file_location(name, path)
    tool = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tool)
    return tool


class FilesystemTests(unittest.TestCase):
    def setUp(self):
        self.files = module("filesystem_tools")
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = self.files.SANDBOX_ROOT = Path(tmp.name).resolve() / "user_files"

    def test_workspace_and_confirmation(self):
        f = self.files
        self.assertTrue(f.write_file("说明.txt", "一\n二").startswith("OK"))
        self.assertEqual(f.list_directory("."), ["说明.txt"])
        self.assertEqual(f.search_files(".", "*.txt"), ["说明.txt"])
        self.assertEqual(f.read_file("说明.txt", 2), "二")
        with patch.object(f, "_confirm", return_value=False) as ask:
            self.assertIn("Error", f.write_file("说明.txt", "no"))
            self.assertIn("Error", f.edit_lines("说明.txt", 1, 1, "no"))
            self.assertEqual(ask.call_count, 2)
        self.assertEqual(f.read_file("说明.txt"), "一\n二")
        with patch.object(f, "_confirm", return_value=True):
            self.assertTrue(f.edit_lines("说明.txt", 1, 1, "三").startswith("OK"))
            self.assertEqual(f.read_file("说明.txt"), "三\n二")
            self.assertTrue(f.write_file("说明.txt", "四").startswith("OK"))
        self.assertEqual(f.count_lines("说明.txt"), 1)

    def test_hidden_protected_and_program_files(self):
        f = self.files
        self.root.mkdir()
        for name in ("private.local.txt","code.py","settings.cfg","secrets.json",".env","SOUL.txt"):
            (self.root / name).write_text("private")
        with patch.object(f, "_confirm", side_effect=AssertionError):
            for name in ("../x.txt", str(self.root / "notes.txt"), "config.cfg", "code.py",
                         "note.txt:stream", "private.local.txt", ".env", "secrets.json", "NUL.txt",
                         "backups/test.txt","memory/test.txt","SOUL.txt","file.txt."):
                self.assertIn("Error", f.read_file(name))
                self.assertIn("Error", f.write_file(name, "x"))
                self.assertEqual(-1, f.count_lines(name))
        self.assertEqual(f.list_directory("."), [])
        self.assertIn("Error", f.search_files(".", "../*.txt")[0])
        self.assertIn("Error", f.write_file("large.txt","x"*(f.LIMIT+1)))

    def test_links_and_changed_file_fail_closed(self):
        f = self.files
        self.root.mkdir()
        other = self.root.parent / "notes.txt"
        other.write_text("old")
        os.link(other, self.root / "alias.txt")
        self.assertIn("Error", f.read_file("alias.txt"))
        self.assertIn("Error", f.write_file("alias.txt","new"))
        self.assertEqual(other.read_text(),"old")
        f.write_file("own.txt","before")
        def changed(*args):
            (self.root / "own.txt").write_text("new")
            return True
        with patch.object(f, "_confirm", side_effect=changed):
            self.assertIn("Error", f.write_file("own.txt","ignored"))
        self.assertEqual(f.read_file("own.txt"),"new")

    def test_command_approval_is_mandatory(self):
        shell = module("command_proxy")
        with patch.object(shell, "_require_user_confirmation", return_value=False) as ask, \
                patch.object(shell, "_run_cmd") as execute:
            self.assertIn("Error",shell.exec_shell("cmd echo test"))
            ask.assert_called_once()
            execute.assert_not_called()
