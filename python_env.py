"""Windows bootstrap. Use only the standard library, even on an old PATH Python.

The .cmd bridge accepts only fixed slot numbers, never paths parsed from stdout.
"""
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
PREFERENCE = (12, 11, 13, 10, 14)
SLOTS = {
    10: "runtime/python.exe",
    11: "venv/Scripts/python.exe",
    12: ".setsuna-venv/Scripts/python.exe",
    13: ".venv/Scripts/python.exe",
    15: ".setsuna-python/python.exe",
}
NO_ENV = 20
NEED_PORTABLE = 21
FLAGS = ("-I", "-B", "-X", "utf8")
# Validate the interpreter itself, not the environment directory name.
PROBE = """import sys, sysconfig, json, importlib.util
has = lambda name: importlib.util.find_spec(name) is not None
print(json.dumps(dict(
    prefix=sys.prefix, version=list(sys.version_info[:3]),
    stable=sys.version_info.releaselevel == 'final',
    implementation=sys.implementation.name, platform=sysconfig.get_platform(),
    free_threaded=bool(sysconfig.get_config_var('Py_GIL_DISABLED')),
    pip=has('pip'), venv=has('venv') and has('ensurepip'),
    missing=[m for m in ('PySide6','requests','psutil','aiohttp','PIL','litellm','keyboard','win32api') if not has(m)]
)))"""


def venv_version(venv_dir):
    """Return (major, minor) from venv\\pyvenv.cfg, or None when it is missing or unreadable."""
    try:
        lines = (Path(venv_dir) / "pyvenv.cfg").read_text(encoding="utf-8").splitlines()
    except (OSError, UnicodeError):
        return None
    for line in lines:
        key, _, value = line.partition("=")
        if key.strip() in ("version", "version_info"):
            try:
                major, minor = value.strip().split(".")[:2]
                return int(major), int(minor)
            except ValueError:
                return None
    return None


def local_rejection(root, slot, info):
    reason = rejection(info)
    if reason:
        return reason
    directory = root / Path(SLOTS[slot]).parts[0]
    if Path(info["prefix"]).resolve() != directory.resolve():
        return "环境目录与解释器不一致，跳过以保护其他 Python"
    recorded = venv_version(directory)
    if recorded and recorded != tuple(info["version"][:2]):
        return "pyvenv.cfg 与解释器版本不匹配，不能混用二进制依赖"
    return ""


def check_imports(root, path):
    modules = ["PySide6.QtWidgets", "win32api", "pythoncom", "PIL.Image"]
    optional = {
        "chibi": ["PySide6.QtWebEngineWidgets"],
        "fullbody_v110": ["PySide6.QtWebEngineWidgets"],
        "tools": ["mcp.server.fastmcp"],
        "behavior": ["GPUtil"],
        "voice": ["PySide6.QtMultimedia", "soundfile", "yaml"],
        "stt": ["sherpa_onnx", "sounddevice"],
    }
    for name, imports in optional.items():
        if (root / "addons" / (name + ".txt")).is_file():
            modules.extend(imports)
    try:
        result = subprocess.run([str(path), *FLAGS, "-c", "import " + ", ".join(dict.fromkeys(modules))],
                                capture_output=True, timeout=45)
    except (OSError, subprocess.TimeoutExpired):
        return "无法完成组件加载检查"
    if result.returncode:
        lines = result.stderr.decode("utf-8", "replace").splitlines()
        return lines[-1] if lines else "组件加载失败，退出码 " + str(result.returncode)
    return ""


def rejection(info):
    if info["implementation"] != "cpython" or info["platform"].lower() != "win-amd64":
        return "需要 Windows x64 CPython"
    if info["free_threaded"] or not info["stable"]:
        return "需要常规稳定版（不使用 free-threaded 或预览版）"
    if info["version"][0] != 3 or info["version"][1] not in PREFERENCE:
        return "支持 Python 3.10–3.14，推荐 3.12"
    return ""


def probe(exe):
    try:
        result = subprocess.run([str(exe), *FLAGS, "-c", PROBE], capture_output=True, timeout=12)
        if result.returncode == 0:
            return json.loads(result.stdout.splitlines()[-1])
    except (OSError, subprocess.TimeoutExpired, ValueError, IndexError):
        pass
    return None


def system_candidates():
    """Look only for already installed Pythons. Do not execute Store aliases."""
    found = [Path(getattr(sys, "_base_executable", sys.executable))]
    if os.environ.get("SETSUNA_PYTHON"):
        found.insert(0, Path(os.environ["SETSUNA_PYTHON"].strip('"')))
    try:
        result = subprocess.run(["py.exe", "-0p"], capture_output=True, timeout=8)
        for line in result.stdout.decode("utf8", errors="replace").splitlines():
            match = re.search(r"([a-zA-Z]:\\.+?python(?:\d+(?:\.\d+)?)?\.exe)\s*$", line, re.I)
            if match:
                found.append(Path(match[1]))
    except (OSError, subprocess.TimeoutExpired):
        pass
    for name, sub, mask in [
        ("LOCALAPPDATA", "Programs/Python", "Python3*/python.exe"),
        ("APPDATA", "uv/python", "cpython-3.*-windows-x86_64-none/python.exe"),
        ("UV_PYTHON_INSTALL_DIR", "", "cpython-3.*-windows-x86_64-none/python.exe"),
    ]:
        if os.environ.get(name):
            found.extend((Path(os.environ[name]) / sub).glob(mask))
    for folder in os.environ.get("PATH", "").split(os.pathsep):
        if folder and "windowsapps" not in folder.lower():
            found.append(Path(folder.strip('"')) / "python.exe")
    seen = set()
    for path in found:
        try:
            if not path.is_absolute() or not path.is_file():
                continue
            key = path.resolve()
            if key in seen:
                continue
        except (OSError, RuntimeError):
            continue
        seen.add(key)
        yield path


def report(path, info, reason=""):
    version = ".".join(map(str, info["version"])) if info else "无法启动"
    print(f"[Python] {path}  {version}  {reason}", file=sys.stderr)


def choose_base():
    candidates = []
    for path in system_candidates():
        info = probe(path)
        reason = rejection(info) if info else "解释器不可用"
        if info and not reason and not info["venv"]:
            reason = "缺少 venv 或 ensurepip"
        report(path, info, reason)
        if reason:
            continue
        if path == Path(os.environ.get("SETSUNA_PYTHON", "").strip('"')):
            return path
        candidates.append((PREFERENCE.index(info["version"][1]), path))
    return min(candidates, key=lambda item: item[0])[1] if candidates else None


def select(root, mode):
    ready = []
    installable = []
    for slot, rel in SLOTS.items():
        path = root / rel
        if not path.is_file():
            continue
        info = probe(path)
        reason = local_rejection(root, slot, info) if info else "请检查原 Python 是否被移动或卸载"
        if reason:
            report(rel, info, reason)
            continue
        if not info["missing"]:
            ready.append(slot)
        if info["pip"]:
            installable.append(slot)
        if mode == "check":
            status = "缺少 " + ", ".join(info["missing"]) if info["missing"] else "基础依赖已找到"
            report(rel, info, status + ("" if info["pip"] else "，无 pip"))
        if mode != "check" and not info["missing"] and info["pip"]:
            return slot
    ready.sort(key=lambda slot: slot not in installable)
    if mode == "check":
        base = choose_base()
        if base:
            print("新建环境首选", base)
        print("当前启动环境", SLOTS[ready[0]] if ready else "尚未就绪，请运行 install.cmd")
        if not ready:
            return NO_ENV
        error = check_imports(root, root / SLOTS[ready[0]])
        if error:
            print("组件加载失败，请重跑 install.cmd。", error, file=sys.stderr)
            return NO_ENV
        print("关键组件加载正常")
        return ready[0]
    if ready:
        if mode == "run":
            return ready[0]
        # Do not install into a different interpreter than the one used to launch.
        target = root / SLOTS[ready[0]]
        if ready[0] not in (10, 15) and (target.parent.parent / "pyvenv.cfg").is_file():
            if subprocess.call([str(target), *FLAGS, "-m", "ensurepip"]) == 0:
                return ready[0]
        print("已找到可启动的环境，但它没有 pip。请先补齐 pip 后再安装扩展。", file=sys.stderr)
        return NO_ENV
    if mode == "run":
        # Support existing global installs only when no local interpreter is present.
        system = shutil.which("python.exe")
        if (system and "windowsapps" not in system.lower()
                and not any((root / rel).exists() for rel in SLOTS.values())):
            info = probe(system)
            if info and not rejection(info) and not info["missing"]:
                return 14
        print("没有就绪的桌宠环境，请运行 install.cmd 或 install.cmd --check-python。", file=sys.stderr)
        return NO_ENV
    if installable:
        return installable[0]
    base = choose_base()
    if not base:
        print("未找到可用于新建环境的常规版 Python 3.10–3.14 x64。", file=sys.stderr)
        return NEED_PORTABLE
    # Never delete, upgrade in place or clear a broken or unrelated environment.
    for slot in (11, 12):
        exe = root / SLOTS[slot]
        folder = exe.parent.parent
        if os.path.lexists(folder):
            continue
        print(f"[Python] 使用 {base} 创建 {folder.name}，保留已有目录。", file=sys.stderr)
        if subprocess.call([str(base), *FLAGS, "-m", "venv", str(folder)]) == 0:
            info = probe(exe)
            if info and not local_rejection(root, slot, info) and info["pip"]:
                return slot
        print("环境创建失败。请检查写入权限与 Python 的 venv、pip 组件。", file=sys.stderr)
        return NO_ENV
    print("现有 venv 和 .setsuna-venv 均不可用。请备份后改名，或解压到新目录安装。", file=sys.stderr)
    return NO_ENV


if __name__ == "__main__":
    sys.exit(select(ROOT, sys.argv[1] if len(sys.argv) > 1 else "check"))
