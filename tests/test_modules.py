import json
from pathlib import Path
import tempfile
import unittest
from zipfile import ZipFile

from modules_setup import check, configure, unpack, selected_modules
from resona_desktop_pet.config import ConfigManager
from resona_desktop_pet.renderers import live_model, register_3d, create_3d
from resona_desktop_pet.live2d.protocol import live2d_settings
from resona_desktop_pet.backend.prompt_rules import persona_path
from tools import build_modules as build


class ModulesTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.pack = self.root / "packs/setsuna"
        self.pack.mkdir(parents=True)
        self.path = self.root / "config.cfg"
        self.path.write_text("[General]\nactive_pack=setsuna\n[User]\nkey=old#tag;123\n", encoding="utf-8")
        (self.pack / "pack.json").write_text(json.dumps({
            "pack_info": {"id": "setsuna_v1"},
            "character": {"live2d": {"enabled": True, "model": "portrait.json", "prompt": "private.txt"}}
        }), encoding="utf-8")

    def config(self):
        return ConfigManager(str(self.path))

    def test_legacy_select_install_and_reset_preserve_user_settings(self):
        self.assertEqual(live2d_settings(self.config())[1]["model"], "portrait.json")
        configure(self.root, ["chibi", "voice"], False)
        cfg = self.config()
        self.assertTrue(cfg.sovits_enabled)
        self.assertIn("chibi", live2d_settings(cfg)[1]["model"])
        self.assertIsNone(persona_path(cfg))
        self.assertFalse(cfg.mcp_enabled)
        configure(self.root, ["fullbody_v110", "voice", "stt"], True)
        self.assertTrue(self.config().mcp_enabled)
        configure(self.root, [], False, basic=True)
        cfg = self.config()
        self.assertFalse(cfg.stt_enabled or cfg.sovits_enabled or cfg.behavior_enabled or cfg.mcp_enabled)
        self.assertEqual(live2d_settings(cfg)[1], {})
        self.assertEqual(cfg.get("User", "key"), "old#tag;123")

    def test_only_two_forms_and_one_default_rp_download(self):
        from resona_desktop_pet.renderers import FORMS
        self.assertEqual(set(FORMS), {"chibi", "fullbody_v110"})
        self.assertEqual(set(build.FORMS), set(FORMS))
        self.assertNotIn("live2d", build.MODULES)
        self.assertEqual(set(selected_modules([], True)) & FORMS.keys(), {"fullbody_v110"})
        self.assertEqual(set(selected_modules(["chibi"], True)) & FORMS.keys(), {"chibi"})
        self.assertEqual(selected_modules(["fullbody_v104"], False), ["fullbody_v110"])
        cfg = self.config()
        cfg.set("General", "renderer", "live2d")
        self.assertEqual(live2d_settings(cfg)[1], {})
        for form in ("chibi", "fullbody_v110"):
            path = self.pack / FORMS[form]
            path.parent.mkdir(parents=True)
            path.write_text(json.dumps({"FileReferences": {"Moc": "m.moc3", "Textures": ["t.png"]}}))
            for item in ("m.moc3", "t.png", "emotion-contract.json"):
                (path.parent / item).write_text("{}")
            self.assertEqual(live2d_settings(cfg)[1]["model"], FORMS[form])
        cfg.set("General", "renderer", "fullbody_v104")
        self.assertEqual(live2d_settings(cfg)[1]["model"], FORMS["fullbody_v110"])
        cfg.set("General", "renderer", "chibi")
        self.assertEqual(live2d_settings(cfg)[1]["model"], FORMS["chibi"])

    def test_renderer_fails_closed_on_incomplete_or_escaping_resources(self):
        model = self.pack / "portrait.json"
        refs = {"FileReferences": {"Moc": "pet.moc3", "Textures": ["tex.png"]}}
        model.write_text(json.dumps(refs))
        self.assertIsNone(live_model(self.pack, model))
        for f in ("emotion-contract.json", "pet.moc3", "tex.png"):
            (self.pack / f).write_text("{}")
        self.assertEqual(live_model(self.pack, model), model.resolve())
        refs["FileReferences"]["Textures"] = ["../../config.cfg"]
        model.write_text(json.dumps(refs))
        self.assertIsNone(live_model(self.pack, model))

    def test_unregistered_3d_and_single_factory(self):
        cfg = self.config()
        self.assertIsNone(create_3d(cfg, None))
        self.addCleanup(register_3d, None)
        register_3d(lambda path, parent, config: path)
        self.assertEqual(create_3d(cfg, None), self.pack)

    def test_core_contents_and_public_prompt(self):
        meta = build.build(self.root, "core", {})
        path = self.root / meta["file"]
        check(path, meta)
        with ZipFile(path) as z:
            names = z.namelist()
            self.assertEqual([p for p in names if "/prompts/" in p], ["packs/setsuna/prompts/SOUL.txt"])
            public = z.read("packs/setsuna/prompts/SOUL.txt").decode("utf-8")
            self.assertIn("小木曾雪菜", public)
            for marker in ("角色核心", "setsuna_perform", "setsuna_local_music", "text_tts",
                           "memory_remember", "{{SETSUNA_EXPRESSION_RULES}}", "first_message.local"):
                self.assertNotIn(marker, public)
            from setup_presets import launcher_names
            self.assertTrue({"一键配置.cmd", "setup_presets.py", "v110_update.py", "python_env.cmd", "bootstrap_python.ps1", "python_env.py", *launcher_names()}.issubset(names))
            self.assertFalse(any(n.endswith(".local.txt") for n in names))
            self.assertEqual(json.loads(z.read("packs/setsuna/logic/thinking.json")),
                             [{"text": "正在整理发声的思绪"}])
            self.assertIn("resona_desktop_pet/backend/prompt_rules.py", names)
            self.assertIn("SETSUNA_RVC_ROOT", z.read("docs/RVC.md").decode("utf-8"))
            self.assertNotIn("_DEEPSEEK_INNER_OS_MARKER", z.read("resona_desktop_pet/backend/conversation.py").decode("utf-8"))
            self.assertIn("3D · 待开发", z.read("docs/MODULES.md").decode("utf-8"))
            self.assertIn("3D · 待开发", z.read("resona_desktop_pet/ui/settings_dialog.py").decode("utf-8"))
            self.assertIn("resona_desktop_pet/renderers.py", names)
            self.assertTrue({"3d", "s167"}.isdisjoint(build.MODULES))
            manifest = json.loads(z.read("packs/setsuna/pack.json"))
            self.assertFalse(manifest["character"]["live2d"]["enabled"])
            for token in ("config.cfg", "/memory/", "state.json", "mmd/", "s167/", "local_trials/", "live2d/web/", "/cover/",
                          "/models/", "outfit_01", "stt_backend.py", "tts_backend.py",
                          "behavior_monitor.py", "/assets/audio/", "web_server/server.py"):
                self.assertFalse(any(token in n for n in names), token)
        with self.assertRaises(ValueError):
            check(path, dict(meta, sha256="invalid"))

    def test_reject_escape_or_local_edits_before_writing(self):
        for rel in ("../outside", "packs/setsuna/memory/user.txt", "config.cfg", "packs/setsuna/pack.json"):
            with self.subTest(rel=rel):
                archive = self.root / "overlay.zip"
                with ZipFile(archive, "w") as z:
                    z.writestr("addons/voice.txt", "ok")
                    z.writestr(rel, "different")
                with self.assertRaises(ValueError):
                    unpack(self.root, [archive])
                self.assertFalse((self.root / "addons").exists())

    def test_idempotent_module_install_with_shared_file(self):
        paths = []
        for name in ("chibi", "fullbody_v110"):
            paths.append(self.root / (name + ".zip"))
            with ZipFile(paths[-1], "w") as z:
                z.writestr("resona_desktop_pet/live2d/canvas.py", "shared")
                z.writestr(f"addons/{name}.txt", "dependency")
        unpack(self.root, paths)
        unpack(self.root, paths)
        self.assertEqual((self.root / "addons/chibi.txt").read_text(), "dependency")
