"""Reproduce the small v110 renderer update without touching model data.

Only the exact released v110 renderer and its updated version are accepted.
"""
from hashlib import sha256
from pathlib import Path
import os
import tempfile

RENDERER = "packs/setsuna/assets/live2d/fullbody_v110_web/v081.js"
ORIGINAL = "cfee5259dfbfb11e154e4ebd1a6162ddfb49fa694e0bf7127309260151a7aee2"
UPDATED = "8572a68d53841fdaeabd683e30aad55ab5c084d2fb7a5e2fe46d1c5439ec07dc"

# Keep the authored pose and the normal release filter. Suppress its entire
# cycle after an interruption, so a reply never resumes in the middle of a pose.
IDLE_HANDS = """    clasp() {
      if (!resting || quietFor < duration || Math.floor(time / duration) % 4 !== 3) return 0;
      return opts.hands * idle * read("ParamArmAction", time);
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
    if digest != ORIGINAL:
        raise ValueError("Unexpected v110 renderer. Keep custom builds unchanged.")
    src = data.decode("utf-8")
    src = src.replace("let speechAge = 0,", "let quietFor = 0, resting = false,")
    src = src.replace("speechAge = talking ? speechAge + dt : 0;",
                      "resting = allow && !active && !talking;\n      quietFor = resting ? quietFor + dt : 0;")
    src = src[:src.index("    clasp() {")] + IDLE_HANDS + src[src.index("    settle(dt,"):]
    src = src.replace("let last2 = -Infinity;", "let nextDraw = 0, wasVisible = null;", 1)
    start = src.index("      if (now - last2 < interval")
    src = src[:start] + CLOCK + src[src.index("\n      return true;", start):]
    result = src.encode("utf-8")
    if sha256(result).hexdigest() != UPDATED:
        raise ValueError("Unexpected v110 patch result.")
    return result


def is_updated_copy(target, source):
    """Allow repairing missing files from the original verified overlay."""
    return (target.stat().st_size < 1024 * 1024
            and sha256(target.read_bytes()).hexdigest() == UPDATED
            and sha256(source.read(1024 * 1024)).hexdigest() == ORIGINAL)


def upgrade(root, *, optional=False):
    target = Path(root).resolve() / RENDERER
    if target.resolve() != target or not target.is_file():
        if optional:
            return False
        raise ValueError("No local v110 renderer found")
    initial = target.read_bytes()
    if optional and sha256(initial).hexdigest() not in (ORIGINAL, UPDATED):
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
