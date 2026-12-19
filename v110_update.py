"""Apply the v110 gesture update to known releases. Never replace custom builds."""
from pathlib import Path
from hashlib import sha256
import os
import tempfile

RENDERER = "packs/setsuna/assets/live2d/fullbody_v110_web/v081.js"
ORIGINAL = "cfee5259dfbfb11e154e4ebd1a6162ddfb49fa694e0bf7127309260151a7aee2"
PREVIOUS = "8572a68d53841fdaeabd683e30aad55ab5c084d2fb7a5e2fe46d1c5439ec07dc"
UPDATED = "0a77ac7514b5e25c7ed9c0c15febaccbd9e6140345d7d1fcf2beba6c26aa94b6"

HAND_INTENT = """// One decision per reply, never a timer that re-arms while talking.
function createHandIntent(random = Math.random) {
  const chance = {shy: .28, embarrassed: .28, worry: .18, smile_closed: .16, smile: .08};
  let previous = null, remaining = 0, lastReplyHadHands = false, used = false;
  let due = Infinity, poseAge = -1, elapsed = 0, decided = false;
  return function step(dt, state, emotion, free, talking, level, motion) {
    remaining = Math.max(0, remaining - dt);
    if (state !== previous) {
      if (previous === "responding") lastReplyHadHands = used;
      elapsed = 0;
      poseAge = -1;
      due = Infinity;
      decided = false;
      used = false;
      if (state === "idle" && previous === "responding" && remaining === 0 &&
          !lastReplyHadHands && random() < .15) due = 45 + 45 * random();
      previous = state;
    }
    if (["hands_clasp", "hands_fold", "hands_pray", "share_joy"].includes(motion)) {
      remaining = 45;
      used = true;
    }
    if (!free || motion || !Object.hasOwn(chance, emotion) ||
        (state !== "responding" && state !== "idle")) {
      due = Infinity;
      decided = true;
      poseAge = -1;
      return 0;
    }
    elapsed += dt;
    if (state === "responding" && !decided && talking && level >= .12) {
      decided = true;
      if (!lastReplyHadHands && remaining === 0 && random() < chance[emotion])
        due = elapsed + .85 + 1.25 * random();
    }
    if (elapsed >= due) {
      if (state === "idle" || (talking && level >= .18)) {
        poseAge = 0;
        due = Infinity;
        used = true;
        remaining = 45;
      } else if (elapsed > due + 1.5) due = Infinity;
    }
    if (poseAge < 0) return 0;
    poseAge += dt;
    if (poseAge >= 3.8) {
      poseAge = -1;
      return 0;
    }
    return poseAge;
  };
}
"""
# Sample the authored gesture once, from its resting pose to its resting pose.
CLASP = """    clasp(age) {
      return age > 0 ? opts.hands * read("ParamArmAction", 4.6 + age) : 0;
    },
"""
# Retain the fractional part of the draw deadline on high-refresh displays.
# Skip missed slots after a pause instead of trying to render a burst.
CLOCK = """      if (now + 0.5 < nextDraw && visible === wasVisible) return false;
      if (visible !== wasVisible || now - nextDraw >= interval) nextDraw = now;
      wasVisible = visible;
      nextDraw += interval;"""


def tune(data):
    digest = sha256(data).hexdigest()
    if digest == UPDATED:
        return data
    if digest not in (ORIGINAL, PREVIOUS):
        raise ValueError("Unexpected v110 renderer. Keep custom builds unchanged.")
    src = data.decode("utf-8")
    # Replace just the hand timer in the two known renderer revisions.
    start = src.index("  let speechAge =" if digest == ORIGINAL else "  let quietFor =")
    src = src[:start] + "  const hands = createHandIntent();\n  let voice = 0," + src[src.index(" late = 0,", start):]
    start = src.index("    attention(dt, allow, active, talking, volume)")
    src = src[:start] + "    hands,\n    attention(dt, allow, active, talking, volume) {\n" + src[src.index("      voice = approach", start):]
    src = src[:src.index("    clasp() {")] + CLASP + src[src.index("    settle(dt,"):]
    old = '  if (atelier && !action && !returning && awake && name !== "angry" && name !== "cry") armTarget = atelier.clasp();'
    src = src.replace(old, """  if (atelier) {
    const free = awake && !manualActive && !returning && renderVisible && !document.hidden;
    const age = atelier.hands(dt, state, name, free, talking, audioLevel, action?.motion);
    if (!action && age > 0) armTarget = atelier.clasp(age);
  }""")
    src = src.replace("function updateMotion(dt) {\n  if (busy()) {",
                      "function updateMotion(dt) {\n  if (busy()) {\n    atelier?.hands(dt, state, baseEmotion, false, false, 0);")
    if digest == ORIGINAL:
        src = src.replace("let last2 = -Infinity;", "let nextDraw = 0, wasVisible = null;", 1)
        start = src.index("      if (now - last2 < interval")
        src = src[:start] + CLOCK + src[src.index("\n      return true;", start):]
    result = (HAND_INTENT + src).encode("utf-8")
    if sha256(result).hexdigest() != UPDATED:
        raise ValueError("Unexpected v110 patch result.")
    return result


def is_updated_copy(target, source):
    """Allow repairing missing files from the original verified overlay."""
    return (target.stat().st_size < 1024 * 1024
            and sha256(target.read_bytes()).hexdigest() in (PREVIOUS, UPDATED)
            and sha256(source.read(1024 * 1024)).hexdigest() == ORIGINAL)


def upgrade(root, *, optional=False):
    target = Path(root).resolve() / RENDERER
    if target.resolve() != target or not target.is_file():
        if optional:
            return False
        raise ValueError("No local v110 renderer found")
    initial = target.read_bytes()
    if optional and sha256(initial).hexdigest() not in (ORIGINAL, PREVIOUS, UPDATED):
        print("已保留自定义全身渲染器，未套用官方调整。")
        return False
    result = tune(initial)
    if initial == result:
        return False
    with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as tmp:
        staged = Path(tmp.name)
        tmp.write(result)
    try:
        if target.read_bytes() != initial:
            raise ValueError("Renderer changed during update")
        os.replace(staged, target)
    finally:
        staged.unlink(missing_ok=True)
    return True


if __name__ == "__main__":
    changed = upgrade(Path(__file__).resolve().parent)
    print("Updated v110" if changed else "v110 already updated")
