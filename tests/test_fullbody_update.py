"""Offline tests of the v110 adapter, including the exact injected JS functions."""
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import v110_update as update
from resona_desktop_pet.live2d.protocol import validate_perform


class FullBodyTests(unittest.TestCase):
    def test_unchanged_custom_renderer_and_idempotent_upgrade(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            path = root / update.RENDERER
            self.assertFalse(update.upgrade(root, optional=True))
            path.parent.mkdir(parents=True)
            path.write_bytes(b"custom")
            self.assertFalse(update.upgrade(root, optional=True))
            with self.assertRaises(ValueError):
                update.upgrade(root)
            self.assertEqual(path.read_bytes(), b"custom")
            src = b"""let speechAge = 0, voice = 0;
speechAge = talking ? speechAge + dt : 0;
    clasp() { return speechAge; },
    settle(dt, data) {}
let last2 = -Infinity;
      if (now - last2 < interval - 0.5) return false;
      last2 = now;
      return true;"""
            expected = ("let quietFor = 0, resting = false, voice = 0;\n"
                        "resting = allow && !active && !talking;\n"
                        "      quietFor = resting ? quietFor + dt : 0;\n" + update.IDLE_HANDS +
                        "    settle(dt, data) {}\nlet nextDraw = 0, wasVisible = null;\n" +
                        update.CLOCK + "\n      return true;").encode()
            path.write_bytes(src)
            with patch.object(update, "ORIGINAL", sha256(src).hexdigest()), \
                    patch.object(update, "UPDATED", sha256(expected).hexdigest()):
                self.assertTrue(update.upgrade(root))
                self.assertEqual(path.read_bytes(), expected)
                self.assertFalse(update.upgrade(root))
                self.assertTrue(update.is_updated_copy(path, BytesIO(src)))
                self.assertFalse(update.is_updated_copy(path, BytesIO(b"custom")))

    def test_explicit_hands_still_supported(self):
        for name in ("hands_clasp", "hands_fold", "hands_pray"):
            self.assertEqual(validate_perform({"motion": name})["motion"], name)

    @unittest.skipUnless(shutil.which("node"), "Node required for renderer tests")
    def test_idle_cycles_interruption_and_refresh_rates(self):
        js = """
const assert = require('node:assert/strict');
let duration=16, quietFor=0, resting=false, time=0, opts={hands:1}, idle=1;
const read=(_, t)=> t%16>4.6 && t%16<8.5 ? 1 : 0;
const idlePose={
""" + update.IDLE_HANDS + """
};
let starts=[], last=0;
for(let i=0;i<128*60;i++){
  time=i/60; quietFor=time; resting=true;
  const pose=idlePose.clasp();
  if(pose&&!last) starts.push(Math.floor(time));
  last=pose;
}
assert.deepEqual(starts,[52,116]);
time=54; resting=false; assert.equal(idlePose.clasp(),0);
resting=true; quietFor=1; assert.equal(idlePose.clasp(),0);
function limiter(){
  let nextDraw=0, wasVisible=null;
  return function due(now,visible){
    const interval=1000/(visible?30:5);
""" + update.CLOCK + """
    return true;
  };
}
for(const hz of [60,75,90,120,144,165]){
  const due=limiter();
  let count=0;
  for(let i=0;i<10*hz;i++) if(due(i*1000/hz,true)) count++;
  assert.ok(Math.abs(count-300)<=1, String(count));
  assert.ok(due(10000,false));
  assert.ok(!due(10180,false));
  assert.ok(due(10181,true));
  assert.ok(due(30000,true));
  assert.ok(!due(30001,true));
}
"""
        subprocess.run([shutil.which("node"), "-"], input=js.encode(), timeout=12, check=True)
