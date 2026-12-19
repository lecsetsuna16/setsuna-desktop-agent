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
            src = b"""const read = (p, t) => 0;
  let time = 0;
  let speechAge = 0, voice = 0, late = 0, fast = 0;
    attention(dt, allow, active, talking, volume) {
      speechAge = talking ? speechAge + dt : 0;
      voice = approach(voice);
    },
    clasp() { return speechAge; },
    settle(dt, data) {}
let last2 = -Infinity;
      if (now - last2 < interval - 0.5) return false;
      last2 = now;
      return true;"""
            prev = src.replace(b"speechAge = 0,", b"quietFor = 0, resting = false,").replace(
                b"let last2 = -Infinity;", b"let nextDraw = 0, wasVisible = null;")
            prev = prev[:prev.index(b"      if (now - last2")] + update.CLOCK.encode() + b"\n      return true;"
            expected = (update.HAND_INTENT + "const read = (p, t) => 0;\n  let time = 0;\n"
                        "  const hands = createHandIntent();\n  let voice = 0, late = 0, fast = 0;\n"
                        "    hands,\n    attention(dt, allow, active, talking, volume) {\n"
                        "      voice = approach(voice);\n    },\n" + update.CLASP +
                        "    settle(dt, data) {}\nlet nextDraw = 0, wasVisible = null;\n" +
                        update.CLOCK + "\n      return true;").encode()
            with patch.object(update, "ORIGINAL", sha256(src).hexdigest()), \
                    patch.object(update, "PREVIOUS", sha256(prev).hexdigest()), \
                    patch.object(update, "UPDATED", sha256(expected).hexdigest()):
                for supplied in (src, prev):
                    path.write_bytes(supplied)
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
""" + update.HAND_INTENT + """
function run(hand, state, seconds, {emotion="shy", level=.5, motion, free=true}={}) {
  let starts = 0, last = 0;
  for (let i=0; i<seconds*60; ++i) {
    const volume=typeof level==="function"?level(i/60):level;
    const on=state==="responding" && volume>0;
    const pose=hand(1/60,state,emotion,free,on,volume,motion);
    if(pose>0 && !last) starts++;
    last=pose;
  }
  return starts;
}
const yes=()=>createHandIntent(()=>0);
let hand=yes();
assert.equal(run(hand,"idle",300),0,"no scheduled idle loop on startup");
assert.equal(run(hand,"responding",120,{level:t=>t%6<4?.4:0}),1,"pauses cannot re-arm");
run(hand,"idle",1);
assert.equal(run(hand,"responding",10),0,"skip next turn even after a long reply");
hand=yes();
assert.equal(run(hand,"responding",6),1);
run(hand,"idle",1);
assert.equal(run(hand,"responding",6),0);
run(hand,"idle",1);
assert.equal(run(hand,"responding",6),0,"45 s cooldown");
run(hand,"idle",35);
assert.equal(run(hand,"responding",6),1);
hand=yes();
run(hand,"responding",3,{level:0});
assert.equal(run(hand,"idle",600),1,"idle is one opportunity, not a loop");
assert.equal(run(yes(),"responding",60,{emotion:"angry"}),0);
assert.equal(run(yes(),"responding",60,{level:.14}),0,"no accent");
assert.equal(run(yes(),"responding",60,{free:false}),0);
for(const motion of ["hands_clasp","hands_pray","hands_fold","share_joy","wave"]){
  const h=yes();
  run(h,"responding",2,{motion});
  assert.equal(run(h,"responding",40),0);
}
let draws=0;
hand=createHandIntent(()=>{draws++;return .09;});
assert.equal(run(hand,"responding",60,{emotion:"smile"}),0);
assert.equal(draws,1,"no per-frame reroll");
assert.equal(run(createHandIntent(()=>.09),"responding",5,{emotion:"shy"}),1);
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
