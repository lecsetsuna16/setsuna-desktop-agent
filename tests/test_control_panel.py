"""Real local IPC, shortcut metadata and settings isolation. No remote calls."""
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest
from unittest.mock import patch

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
from PySide6.QtCore import QEventLoop, QTimer
from PySide6.QtWidgets import QApplication
from resona_desktop_pet.config import ConfigManager
from resona_desktop_pet.desktop_shortcut import create_shortcut
from resona_desktop_pet.panel_instance import PanelInstance
from resona_desktop_pet.ui.settings_dialog import SettingsDialog

ROOT = Path(__file__).resolve().parents[1]


class ControlPanelTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = QApplication.instance() or QApplication([])

    def setUp(self):
        tmp = tempfile.TemporaryDirectory(prefix="pet ui ")
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        (self.root / "logs").mkdir()
        self.path = self.root / "config.cfg"
        shutil.copyfile(ROOT / "config.example.cfg", self.path)
        self.cfg = ConfigManager(str(self.path))

    def panel(self):
        d = SettingsDialog(self.cfg)
        self.addCleanup(d.deleteLater)
        return d

    def test_active_persona_is_shown_instead_of_stale_prompt_setting(self):
        pm = self.cfg.pack_manager
        pm.active_pack_id = "setsuna"
        folder = pm.packs_dir / "setsuna/prompts"
        folder.mkdir(parents=True, exist_ok=True)
        for name in ("SOUL.txt", "SOUL.local.txt"):
            (folder / name).write_text("synthetic", encoding="utf8")
            panel = self.panel()
            self.assertTrue(panel.prompt_file_edit.isReadOnly())
            self.assertEqual(Path(panel.prompt_file_edit.text()), folder / name)

    def test_name_and_status_override_without_disabling_pack(self):
        from resona_desktop_pet.config import thinking
        import json
        pack = self.root / "packs" / "setsuna"
        (pack / "logic").mkdir(parents=True)
        (pack / "pack.json").write_text(json.dumps({
            "character": {"username_default": "主人", "tts_language": "ja"},
            "logic": {"interaction_configs": {"thinking": "logic/thinking.json"}}
        }), encoding="utf8")
        public = pack / "logic/thinking.json"
        public.write_text('[{"text":"正在整理发声的思绪"}]', encoding="utf8")
        self.cfg = ConfigManager(str(self.path))
        panel = self.panel()
        self.assertTrue(panel.use_pack_settings_check.isChecked())
        self.assertEqual(panel.username_edit.text(), "主人")
        self.assertEqual(panel.thinking_edit.toPlainText(), "正在整理发声的思绪")
        panel.username_edit.setText(" 小夏 ")
        panel.thinking_edit.setPlainText("第一句\n \n第二句")
        panel._save_settings()
        self.cfg = ConfigManager(str(self.path))
        self.assertTrue(self.cfg.use_pack_settings)
        self.assertEqual(self.cfg.username, "小夏")
        self.assertEqual(self.cfg.personalize("主人，你好"), "小夏，你好")
        self.assertEqual(thinking.load_lines(self.cfg.pack_manager), ["第一句", "第二句"])
        self.assertEqual(json.loads(public.read_text(encoding="utf8")), [{"text": "正在整理发声的思绪"}])
        panel = self.panel()
        panel.username_edit.clear()
        panel.thinking_edit.clear()
        panel.reject()
        self.assertEqual(thinking.load_lines(self.cfg.pack_manager), ["第一句", "第二句"])
        panel = self.panel()
        panel.username_edit.clear()
        panel.thinking_edit.clear()
        panel._save_settings()
        fresh = ConfigManager(str(self.path))
        self.assertEqual(fresh.username, "主人")
        self.assertEqual(thinking.load_lines(fresh.pack_manager), ["正在整理发声的思绪"])

    def test_clear_preferred_name_with_pack_settings_disabled(self):
        self.cfg.pack_manager.pack_data = {"character": {"username_default": "测试默认名"}}
        self.cfg.set("General", "use_pack_settings", "false")
        self.cfg.set("Custom", "username", "旧称呼")
        self.assertEqual(self.cfg.username, "旧称呼")
        self.cfg.set_username("")
        self.assertEqual(self.cfg.username, "测试默认名")
        self.assertFalse(self.cfg.preferred_name)

    def test_missing_services_from_migrated_config_can_be_switched_off(self):
        for key in ("HTML", "ExternalAPI", "Skills"):
            self.cfg.set(key, "enabled", "true")
        d = self.panel()
        for key in ("HTML", "ExternalAPI", "Skills"):
            check = d.module_checks[key]
            self.assertTrue(check.isEnabled() and check.isChecked())
            check.click()
        d._save_settings()
        fresh = ConfigManager(str(self.path))
        self.assertFalse(fresh.html_enabled or fresh.external_ws_enabled or fresh.skills_enabled)

    def test_failed_config_commit_preserves_card_and_live_settings(self):
        from resona_desktop_pet.config.thinking import local_path
        card = local_path(self.cfg.pack_manager)
        card.parent.mkdir(parents=True, exist_ok=True)
        card.write_bytes(b"alpha\r\nbeta\r\n")
        self.cfg.set("Custom", "username", "test")
        original = self.path.read_bytes(), card.read_bytes(), self.cfg.username
        self.cfg.screen_vision_override = True
        for new_text in ("", "different"):
            d = self.panel()
            d.username_edit.setText("new user")
            d.thinking_edit.setPlainText(new_text)
            real_replace = Path.replace
            def fail_save(path, target):
                if target == self.path:
                    raise PermissionError("simulated failure")
                return real_replace(path, target)
            with patch.object(Path, "replace", fail_save), patch("PySide6.QtWidgets.QMessageBox.critical") as error:
                d._save_settings()
            error.assert_called_once()
            self.assertEqual((self.path.read_bytes(), card.read_bytes(), self.cfg.username), original)
            self.assertEqual(self.cfg.get("Custom", "username"), "test")
            self.assertTrue(self.cfg.screen_vision_override)
            self.assertFalse(list(self.root.glob("*.private.tmp")))

    def test_the_second_launch_requests_the_existing_panel(self):
        owner, client = PanelInstance(self.root), PanelInstance(self.root)
        self.addCleanup(owner.close)
        self.assertFalse(client.notify())
        self.assertTrue(owner.listen())
        opened = []
        event = QEventLoop()
        def show():
            opened.append(True)
            event.quit()
        owner.requested.connect(show)
        self.assertTrue(client.notify())
        QTimer.singleShot(900, event.quit)
        event.exec()
        self.assertEqual(opened, [True])
        self.assertFalse(PanelInstance(self.root / "other").notify())
        owner.close()
        self.assertFalse(client.notify())
        self.assertTrue(client.listen())
        client.close()

    @unittest.skipUnless(os.name == "nt", "Windows shortcuts")
    def test_shortcut_is_reusable_without_forcing_a_model(self):
        import pythoncom
        from win32com.shell import shell
        bin_dir = self.root / "venv" / "Scripts"
        bin_dir.mkdir(parents=True)
        (bin_dir / "pythonw.exe").touch()
        (self.root / "main.py").touch()
        link = create_shortcut(self.root, self.root)
        self.assertEqual(link, create_shortcut(self.root, self.root))
        self.assertEqual(len(list(self.root.glob("*.lnk"))), 1)
        obj = pythoncom.CoCreateInstance(shell.CLSID_ShellLink, None,
                                        pythoncom.CLSCTX_INPROC_SERVER, shell.IID_IShellLink)
        obj.QueryInterface(pythoncom.IID_IPersistFile).Load(str(link))
        self.assertEqual(Path(obj.GetPath(0)[0]), bin_dir / "pythonw.exe")
        self.assertEqual(Path(obj.GetWorkingDirectory()), self.root)
        self.assertEqual(obj.GetArguments(), subprocess.list2cmdline(
            ["-B", "-X", "utf8", str(self.root / "main.py"), "--control-panel"]))

    def test_cancel_keeps_cloud_model_and_ocr_secrets_unchanged(self):
        self.cfg.set("Model_2_DeepSeek", "api_key", "cloud-test")
        self.cfg.set("OCR", "baidu_api_key", "test-ocr")
        self.cfg.save()
        initial = self.path.read_bytes()
        d = self.panel()
        d.model_button.click()
        self.assertEqual(d.tabs.currentWidget(), d.llm_page)
        d.model_name_edit.setText("pending")
        d.model_select_combo.setCurrentIndex(0)
        d.llm_mode_combo.setCurrentText("local")
        d.ocr_provider_combo.setCurrentIndex(1)
        d.ocr_provider_combo.setCurrentIndex(0)
        d.reject()
        self.assertEqual(self.cfg.get_llm_config()["model_name"], "deepseek-flash")
        self.assertEqual(self.cfg.ocr_baidu_api_key, "test-ocr")
        self.assertEqual(self.cfg.model_select, 2)
        self.assertEqual(self.path.read_bytes(), initial)

    def test_save_separates_local_cloud_and_switches_next_request(self):
        self.cfg.set("Model_2_DeepSeek", "api_key", "cloud-test")
        self.cfg.set("Model_2_DeepSeek", "chat_model_name", "old")
        self.cfg.save()
        d = self.panel()
        d.chat_model_name_edit.clear()
        d.model_name_edit.setText("cloud-draft")
        d.llm_mode_combo.setCurrentText("local")
        self.assertEqual(d.api_key_edit.text(), "")
        self.assertFalse(d.model_select_combo.isEnabled())
        d.api_key_edit.setText("local-test")
        d.model_name_edit.setText("local-draft")
        d.llm_mode_combo.setCurrentText("cloud")
        self.assertEqual(d.api_key_edit.text(), "cloud-test")
        self.assertEqual(d.model_name_edit.text(), "cloud-draft")
        d.llm_mode_combo.setCurrentText("local")
        self.assertIn("local-draft", d.model_summary.text())
        d._save_settings()
        fresh = ConfigManager(str(self.path))
        self.assertEqual(fresh.get_llm_config()["api_key"], "local-test")
        self.assertEqual(fresh.get_llm_config()["model_name"], "local-draft")
        self.assertEqual(fresh.get("Model_2_DeepSeek", "api_key"), "cloud-test")
        self.assertEqual(fresh.get("Model_2_DeepSeek", "chat_model_name"), "")
        self.assertEqual(fresh.get("Model_2_DeepSeek", "model_name"), "cloud-draft")

    def test_trigger_and_voice_controls_are_independent(self):
        from resona_desktop_pet.modules import installed
        available = dict(installed(self.cfg), behavior=True, voice=True, engine=True)
        with patch("resona_desktop_pet.modules.installed", return_value=available):
            d = self.panel()
            self.assertIn("Trigger", d.quick_checks["behavior"].text())
            d.quick_checks["behavior"].click()
            d.module_checks["Timer"].click()
            d.module_checks["IdleTrigger"].click()
            d.service_mode.setCurrentIndex(d.service_mode.findData("voice_resident"))
            self.assertTrue(d.idle_seconds.isEnabled())
            self.assertFalse(d.stream_voice.isChecked())
            d.stream_voice.click()
            d._save_settings()
            d = self.panel()
            self.assertTrue(d.quick_checks["behavior"].isChecked())
            self.assertTrue(d.stream_voice.isChecked())
            d.stream_voice.click()
            self.assertEqual(d.service_mode.currentData(), "voice_resident")
            d.quick_checks["behavior"].click()
            d._save_settings()
        cfg = ConfigManager(str(self.path))
        self.assertFalse(cfg.behavior_enabled)
        self.assertTrue(cfg.timer_enabled and cfg.idle_trigger_enabled)
        self.assertTrue(cfg.voice_resident)
        self.assertFalse(cfg.voice_streaming)
        self.assertFalse(cfg.services_resident)

    def test_home_switches_track_detail_tabs_and_module_availability(self):
        d = self.panel()
        for check in d.quick_checks.values():
            self.assertFalse(check.isEnabled())
        from resona_desktop_pet.modules import installed
        available = dict(installed(self.cfg), stt=True, behavior=True, voice=True, engine=True)
        with patch("resona_desktop_pet.modules.installed", return_value=available):
            d = self.panel()
        for name, field in (("voice", d.tts_enabled_check), ("stt", d.stt_enabled_check),
                            ("behavior", d.behavior_enabled_check)):
            d.quick_checks[name].click()
            self.assertTrue(field.isChecked())
            field.click()
            self.assertFalse(d.quick_checks[name].isChecked())
        d.quick_checks["behavior"].click()
        d.module_checks["Timer"].click()
        d._save_settings()
        new = ConfigManager(str(self.path))
        self.assertTrue(new.behavior_enabled and new.timer_enabled)
