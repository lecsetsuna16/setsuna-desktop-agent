"""Apply the v110 stance and gesture updates to known releases. Never replace custom builds."""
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
    if target.stat().st_size >= 1024 * 1024:
        return False
    current = sha256(target.read_bytes()).hexdigest()
    supplied = sha256(source.read(1024 * 1024)).hexdigest()
    return ((supplied == ORIGINAL and current in (PREVIOUS, UPDATED))
            or (supplied == PREVIOUS and current == UPDATED))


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


# The official standing patch is data only. Never accept it from another path
# or apply it to an unrecognised MOC. No third-party patch tools are required.
MOC = "packs/setsuna/assets/live2d/fullbody_v110/setsuna_psd2live_v001.moc3"
OLD_MOC = "b921ee0bd35214462742ecea03a17c11be05356177c22ec92c55767662a09d19"
NEW_MOC = "6ad8e5ceeb881c1d06b4584dc64a30c9907f1c6aaea017e549ffed90a4039f56"
DELTA = "66246cdca4f1a80dd7419571ba3cf02dfad4c1cde35d21f5fb4f1b8ef9110b65"
OLD_SIZE, NEW_SIZE, DELTA_SIZE = 676051008, 679646912, 5288523


def stream_hash(stream):
    h = sha256()
    for part in iter(lambda: stream.read(1024 * 1024), b""):
        h.update(part)
    return h.hexdigest()


def moc_hash(path):
    with path.open("rb") as source:
        return stream_hash(source)


def already_standing(path):
    return path.stat().st_size == NEW_SIZE and moc_hash(path) == NEW_MOC


def apply_stance(root, *, optional=False):
    """Rebuild the original MOC in a separate file, then verify and replace."""
    import struct
    import zlib
    root = Path(root).resolve()
    target = root / MOC
    delta = root / "v110-stance.delta"
    if optional and not delta.exists():
        return False
    if target.resolve() != target or not target.is_file():
        if optional:
            return False
        raise ValueError("Install the official full-body model first.")
    if already_standing(target):
        return False
    if target.stat().st_size != OLD_SIZE or moc_hash(target) != OLD_MOC:
        if optional:
            print("保留现有模型，未应用站姿更新。")
            return False
        raise ValueError("Unknown or custom model. Kept the original file.")
    if (delta.resolve() != delta or not delta.is_file() or delta.stat().st_size != DELTA_SIZE
            or moc_hash(delta) != DELTA):
        raise ValueError("Missing or invalid v110-stance.delta. Extract the full update package.")
    payload = zlib.decompress(delta.read_bytes())
    if payload[:8] != b"SV110-01":
        raise ValueError("Invalid patch format")
    staged = None
    try:
        with target.open("rb") as source, tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as dest:
            staged = Path(dest.name)
            pos = 8
            while pos < len(payload):
                start, length = struct.unpack_from("<II", payload, pos)
                pos += 8
                if not 0 < length <= 1024 * 1024 or dest.tell() + length > NEW_SIZE:
                    raise ValueError("Invalid segment length")
                if start == 0xffffffff:
                    data = payload[pos:pos + length]
                    pos += length
                else:
                    source.seek(start)
                    data = source.read(length)
                if len(data) != length:
                    raise ValueError("Incomplete patch")
                dest.write(data)
        if not already_standing(staged) or target.resolve() != target or moc_hash(target) != OLD_MOC:
            raise ValueError("Model verification failed. Kept the original file.")
        os.replace(staged, target)
    finally:
        if staged:
            staged.unlink(missing_ok=True)
    return True


if __name__ == "__main__":
    root = Path(__file__).resolve().parent
    # Validate the renderer before replacing either file.
    renderer = root / RENDERER
    if renderer.resolve() != renderer or not renderer.is_file():
        raise ValueError("No local v110 renderer found")
    tune(renderer.read_bytes())
    changed = apply_stance(root)
    changed = upgrade(root) or changed
    print("Updated v110" if changed else "v110 already updated")
