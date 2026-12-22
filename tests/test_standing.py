"""Exercise the standing update with a tiny synthetic file, without shipping character data."""
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
import struct
import unittest
import zlib

import v110_update as update
from modules_setup import installed


class StandingUpdateTests(unittest.TestCase):
    def test_repair_idempotence_and_custom_files(self):
        with TemporaryDirectory() as folder:
            root = Path(folder)
            model = root / update.MOC
            model.parent.mkdir(parents=True)
            (root / "addons").mkdir()
            (root / "addons/fullbody_v110.txt").touch()
            src, result = b"leg-heel-toe", b"leg-low-heel-toe"
            changes = (struct.pack("<II", 0, 4) + struct.pack("<II", 0xffffffff, 4)
                       + b"low-" + struct.pack("<II", 4, len(src) - 4))
            delta = zlib.compress(b"SV110-01" + changes)
            file = root / "v110-stance.delta"
            file.write_bytes(delta)
            with patch.multiple(update, OLD_MOC=sha256(src).hexdigest(),
                                NEW_MOC=sha256(result).hexdigest(),
                                OLD_SIZE=len(src), NEW_SIZE=len(result),
                                DELTA=sha256(delta).hexdigest(), DELTA_SIZE=len(delta)):
                model.write_bytes(src)
                file.write_bytes(delta[:-1] + bytes([delta[-1] ^ 1]))
                with self.assertRaises(ValueError):
                    update.apply_stance(root)
                self.assertEqual(src, model.read_bytes())
                file.write_bytes(delta)
                self.assertTrue(update.apply_stance(root))
                self.assertEqual(result, model.read_bytes())
                self.assertFalse(update.apply_stance(root))
                self.assertTrue(installed(root, "fullbody_v110", {"files": {update.MOC: len(src)}}))
                model.write_bytes(b"X" * len(src))
                with self.assertRaises(ValueError):
                    update.apply_stance(root)
                self.assertEqual(b"X" * len(src), model.read_bytes())
                self.assertFalse(update.apply_stance(root, optional=True))
