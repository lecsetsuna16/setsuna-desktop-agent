"""Exercise setup entry points without touching the user's installation."""
from pathlib import Path
import json
import tempfile
import unittest
from unittest.mock import patch
from zipfile import ZipFile

import modules_setup as installer
import setup_presets as presets
from resona_desktop_pet.config import ConfigManager


class SetupTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory(prefix="setup test ")
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.cfg = self.root / 'config.cfg'
        self.cfg.write_text('[General]\nactive_pack=setsuna\n[User]\nkey=example#keep\n', encoding='utf8')
        self.catalog = {}
        patcher = patch.object(installer, "ROOT", self.root)
        patcher.start()
        self.addCleanup(patcher.stop)

    def prepare(self, *names):
        folder = self.root / 'downloads'
        folder.mkdir(exist_ok=True)
        for name in names:
            path = folder / ('setsuna-' + name + '.zip')
            with ZipFile(path, 'w') as archive:
                archive.writestr('addons/' + name + '.txt', '')
                archive.writestr('models/' + name + '/model.bin', b'fixture')
            import hashlib
            self.catalog[name] = dict(file=path.name, bytes=path.stat().st_size,
                                      sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
                                      files={'models/' + name + '/model.bin': 7})
        (self.root / 'catalog.json').write_text(json.dumps(self.catalog))

    def run_choice(self, key, *inputs):
        with patch('builtins.input', side_effect=inputs):
            installer.main(['--preset', key, '--offline'])

    def test_only_selected_pack_with_cjk_launcher_names(self):
        self.prepare('chibi', 'voice')
        self.run_choice('menu', '03')
        self.assertTrue((self.root / 'addons/chibi.txt').exists())
        self.assertFalse((self.root / 'addons/voice.txt').exists())
        self.assertEqual(ConfigManager(str(self.cfg)).get('General', 'renderer'), 'chibi')
        self.run_choice('chibi')
        self.assertEqual(ConfigManager(str(self.cfg)).get('User', 'key'), 'example#keep')

    def test_cancel_sensitive_and_base_do_not_enable_packs(self):
        self.prepare('tools', 'behavior', 'stt', 'web')
        before = self.cfg.read_bytes()
        for key in ('tools','behavior','stt','web','rp','rp_chibi','engine','basic','cover'):
            self.run_choice(key, '')
        self.run_choice('base')
        self.assertFalse((self.root / 'addons').exists())
        self.assertEqual(before, self.cfg.read_bytes())

    def test_tools_and_behavior_opt_in_individually(self):
        self.prepare('tools', 'behavior','web')
        self.run_choice('tools','y')
        c = ConfigManager(str(self.cfg))
        self.assertTrue(c.mcp_enabled and c.skills_enabled)
        self.assertFalse(c.behavior_enabled or c.html_enabled or c.external_ws_enabled)
        self.run_choice('behavior','y')
        self.run_choice('web','y')
        c = ConfigManager(str(self.cfg))
        self.assertTrue(c.behavior_enabled and c.html_enabled)
        self.assertFalse(c.external_ws_enabled)
        self.run_choice('basic','y')
        self.assertFalse(ConfigManager(str(self.cfg)).mcp_enabled)

    def test_cover_needs_appearance_and_rp_has_exactly_one(self):
        self.prepare('chibi', 'cover', 'voice', 'stt', 'behavior', 'tools')
        self.run_choice('cover', '2')
        self.assertTrue((self.root / 'addons/chibi.txt').exists())
        self.run_choice('rp_chibi','Y')
        c = ConfigManager(str(self.cfg))
        self.assertTrue(c.sovits_enabled and c.stt_enabled and c.behavior_enabled and c.timer_enabled)
        self.assertEqual(c.get('General','renderer'), 'chibi')

    def test_corrupt_archive_never_activates(self):
        self.prepare('chibi')
        (self.root / 'downloads/setsuna-chibi.zip').write_bytes(b'bad')
        before = self.cfg.read_bytes()
        with self.assertRaises(ValueError):
            self.run_choice('chibi')
        self.assertEqual(before, self.cfg.read_bytes())

    def test_missing_pack_download_checked_against_catalog(self):
        self.prepare('chibi')
        path = self.root / 'downloads/setsuna-chibi.zip'
        original = path.read_bytes()
        path.unlink()
        import io
        with patch('modules_setup.urlopen', return_value=io.BytesIO(original)) as get, patch('subprocess.run'):
            installer.main(['--preset','chibi'])
            get.assert_called_once_with(presets.PACKS_URL+'/setsuna-chibi.zip',timeout=60)
        self.assertTrue((self.root / 'addons/chibi.txt').exists())

    def test_repair_missing_files_with_and_without_cached_zip(self):
        import io
        self.prepare('chibi')
        self.run_choice('chibi')
        path = self.root / 'downloads/setsuna-chibi.zip'
        model = self.root / 'models/chibi/model.bin'
        model.unlink()
        self.run_choice('chibi')
        self.assertEqual(model.read_bytes(), b'fixture')
        data = path.read_bytes()
        path.unlink()
        with patch('modules_setup.urlopen') as download:
            self.run_choice('chibi')
            download.assert_not_called()
        model.unlink()
        with patch('modules_setup.urlopen', return_value=io.BytesIO(data)) as get, patch('subprocess.run'):
            installer.main(['--preset', 'chibi'])
            get.assert_called_once()
        self.assertEqual(model.read_bytes(), b'fixture')
        model.write_bytes(b'custom')
        with self.assertRaisesRegex(ValueError, "保留本地文件"):
            self.run_choice('chibi')
        self.assertEqual(model.read_bytes(), b'custom')

    def test_preset_preserves_local_rules_even_when_zip_is_cached(self):
        self.prepare('behavior')
        archive = self.root / 'downloads/setsuna-behavior.zip'
        rel = 'packs/setsuna/logic/triggers.json'
        with ZipFile(archive, 'a') as z:
            z.writestr(rel, '[]')
        import hashlib
        entry = self.catalog['behavior']
        entry.update(bytes=archive.stat().st_size, sha256=hashlib.sha256(archive.read_bytes()).hexdigest())
        entry['files'][rel] = 2
        (self.root / 'catalog.json').write_text(json.dumps(self.catalog))
        self.run_choice('behavior', 'Y')
        (self.root / rel).write_text('[{"custom":true}]')
        self.run_choice('basic', 'Y')
        self.run_choice('behavior', 'Y')
        self.assertTrue(ConfigManager(str(self.cfg)).behavior_enabled)
        self.assertEqual((self.root / rel).read_text(), '[{"custom":true}]')

    def test_security_release_and_stale_code(self):
        import hashlib
        self.prepare("tools", "web")
        for key in ("tools", "web"):
            entry = self.catalog[key]
            path = self.root / "downloads" / entry["file"]
            cached = path.read_bytes()
            path.unlink()
            def get(base, dest, info):
                self.assertEqual(base, presets.SECURITY_URL)
                dest.write_bytes(cached)
            with patch("builtins.input", return_value="y"), patch.object(
                    installer, "fetch", side_effect=get), patch("subprocess.run"):
                installer.main(["--preset", key])
            rel = f"models/{key}/model.bin"
            entry["code_sha256"] = {rel: hashlib.sha256(b"fixture").hexdigest()}
            self.assertTrue(installer.installed(self.root, key, entry))
            (self.root / rel).write_bytes(b"changed")
            self.assertFalse(installer.installed(self.root, key, entry))

    def test_pip_failure_allows_plain_retry_without_removing_other_packs(self):
        import subprocess
        self.prepare('chibi', 'tools')
        self.run_choice('tools', 'y')
        with patch('subprocess.run', side_effect=subprocess.CalledProcessError(1, 'pip')):
            with self.assertRaises(subprocess.CalledProcessError):
                installer.main(['--preset', 'chibi'])
        self.assertFalse((self.root / 'addons/chibi.txt').exists())
        self.assertTrue((self.root / 'addons/tools.txt').exists())
        installer.main(['--offline'])
        self.assertEqual(ConfigManager(str(self.cfg)).get('General', 'renderer'), 'chibi')

    def test_engine_and_module_paths_cannot_cross(self):
        path = self.root / 'test.zip'
        for name, engine in [('GPT-SoVITS/api_v2.py',False), ('packs/demo/config.py',True),
                             ('packs/demo/logic/thinking.local.txt',False), ('packs/demo/prompts/SOUL.txt',False)]:
            with ZipFile(path, 'w') as z:
                z.writestr(name,'test')
            with self.assertRaises(ValueError):
                installer.unpack(self.root,[path],engine=engine)
        with ZipFile(path,'w') as z:
            z.writestr('GPT-SoVITS/api_v2.py','demo')
        installer.unpack(self.root,[path],engine=True)
        self.assertTrue((self.root / 'GPT-SoVITS/api_v2.py').is_file())
