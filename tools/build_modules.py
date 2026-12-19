"""Build independent Windows overlays from explicit public inputs, without staging the project."""
import argparse
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
if __name__ == "__main__":
    import sys
    sys.path.insert(0, str(ROOT))
APP = "resona_desktop_pet"
PACK = "packs/setsuna"
LIVE = f"{APP}/live2d"
ASSETS = f"{PACK}/assets"
QT = ["PySide6-Addons>=6.8.0"]
AUDIO = ["numpy>=1.26.0", "soundfile>=0.12.1"]
FORMS = {"chibi": "setsuna_chibi_v004c", "fullbody_v110": "fullbody_v110"}
MODULES = {
    "outfits": ("另两套静态服装", []),
    "chibi": ("Q 版 Live2D", ["PySide6>=6.8.0"] + AUDIO),
    "fullbody_v110": ("全身 Live2D v110", ["PySide6>=6.8.0"] + AUDIO),
    "voice": ("雪菜说话音色和参考语音，另需 GPT-SoVITS、FFmpeg", QT + AUDIO + ["PyYAML>=6.0.1"]),
    "stt": ("SenseVoice INT8 离线听写", AUDIO + ["sherpa-onnx>=1.10.0", "sounddevice>=0.5.0"]),
    "behavior": ("感知规则、事件语音和错误语音", QT + ["pynvml>=11.5.0", "GPUtil>=1.4.0", "setuptools>=75; python_version >= '3.12'",
                 "uiautomation>=2.0.0", "pyperclip>=1.8.2"]),
    "tools": ("MCP 工具和 Skills", ["mcp>=1.26,<2", "mcp-server-time==2026.1.26",
              "beautifulsoup4>=4.12.0", "lxml>=5.0.0", "winrt-runtime>=3.0.0",
              "winrt-Windows.Foundation>=3.0.0", "winrt-Windows.Media.Control>=3.0.0"]),
    "web": ("Web、外部 WebSocket 和 QQ 桥", ["fastapi>=0.100.0", "uvicorn>=0.20.0",
            "python-multipart>=0.0.9", "websockets==15.0.1"]),
    "ocr": ("腾讯 OCR 依赖", ["tencentcloud-sdk-python-common>=3.0.0", "tencentcloud-sdk-python-ocr>=3.0.0"]),
    "cover": ("已有翻唱扩展，依赖动态外观、外部 RVC、音色和 UVR", []),
}


def files(folder, *patterns):
    for pattern in patterns:
        matches = sorted((ROOT / folder).glob(pattern))
        if not matches:
            raise FileNotFoundError(f"{folder}/{pattern}")
        for path in matches:
            if path.is_file():
                yield path.relative_to(ROOT).as_posix()


def sprites(index):
    folder = f"{ASSETS}/sprites/setsuna_outfit_0{index}"
    yield f"{folder}/sum.json"
    yield from files(folder, "set*.png")


def core():
    from setup_presets import launcher_names
    yield from ("一键配置.cmd", "setup_presets.py", "v110_update.py", "python_env.py", "python_env.cmd", "bootstrap_python.ps1", *launcher_names())
    yield from ("main.py", "icon.ico", "run.bat", "install.cmd", "modules_setup.py", "requirements.txt",
                "config.example.cfg", "LICENSE", "docs/MODULES.md", "docs/RVC.md", "docs/LEGAL.md")
    for folder in ("", "/backend", "/config", "/physics", "/ui", "/ui/luna"):
        for path in files(APP + folder, "*.py"):
            if Path(path).name not in {"stt_backend.py", "tts_backend.py", "sovits_manager.py", "behavior_monitor.py"}:
                yield path
    yield from (f"{APP}/web_server/__init__.py", f"{APP}/web_server/session_manager.py",
                f"{LIVE}/__init__.py", f"{LIVE}/protocol.py", f"{LIVE}/laugh_hold.py")
    yield f"{PACK}/prompts/SOUL.txt"
    for name in ("thinking", "listening", "error_config", "emotions"):
        yield f"{PACK}/logic/{name}.json"
    yield from sprites(0)


def renderer(web):
    yield from (f"{web}/index.html", f"{web}/v081.js", f"{web}/vendor/Core/live2dcubismcore.min.js")
    yield from files(f"{web}/vendor", "*.md", "licenses/**/*.md", "Core/LICENSE.md",
                     "Framework/Shaders/WebGL/*.frag", "Framework/Shaders/WebGL/*.vert")


def shared_fullbody():
    """Use only the pinned model data list for this workstation, never copy the workspace."""
    marker = ROOT / "local_trials/setsuna-v110.json"
    slot = ROOT / ASSETS / "live2d/fullbody_v110"
    if (slot / "setsuna_psd2live_v001.model3.json").is_file() or not marker.is_file():
        return None
    if marker.resolve() != marker:
        raise ValueError("Invalid local runtime descriptor")
    record = json.loads(marker.read_text(encoding="utf-8-sig"))
    base = Path(record["runtime"])
    if (not base.is_absolute() or base.resolve() != base or
            base.parts[-2:] != ("立绘_震惊瘫坐验证_v110", "运行包")):
        raise ValueError("Invalid shared runtime path")
    return base, record["files"]


def add_shared_fullbody(archive, source):
    base, pins = source
    manifest = base / "setsuna_psd2live_v001.model3.json"
    if manifest.resolve() != manifest:
        raise ValueError("Invalid shared model")
    refs = json.loads(manifest.read_text(encoding="utf-8-sig"))["FileReferences"]
    expected = {manifest.name, refs["Moc"], refs["Physics"], refs["DisplayInfo"], *refs["Textures"],
                "sing.action.json", "emotion-contract.json", "setsuna_psd2live_v001_icon.png"}
    expected.update(item["File"] for entries in refs["Motions"].values() for item in entries)
    expected.update(item["File"] for item in refs["Expressions"])
    if expected != set(pins) or len(expected) != 63:
        raise ValueError("Unexpected v110 file list")
    for rel in sorted(expected):
        path = base / rel
        if (path.resolve() != path or not path.is_relative_to(base) or not path.is_file()
                or path.relative_to(base).as_posix() != rel or path.suffix not in {".moc3", ".png", ".json"}
                or digest(path) != pins[rel].lower()):
            raise ValueError(f"Invalid v110 asset {rel}")
        dest = f"{ASSETS}/live2d/fullbody_v110/{rel}"
        if rel == "emotion-contract.json":
            data = json.loads(path.read_text(encoding="utf-8-sig"))
            for item in data["expressions"]:
                if "references" in item:
                    item["references"] = [Path(v).name if Path(v).is_absolute() else v for v in item["references"]]
            archive.writestr(dest, json.dumps(data, ensure_ascii=False, indent=1))
        else:
            archive.write(path, dest)


def overlay(name):
    if name in FORMS:
        for module in ("assets", "audio", "canvas", "controls", "local_music", "mouse_gaze", "music_bar",
                       "playlist", "presence", "tools"):
            yield f"{LIVE}/{module}.py"
        folder = f"{ASSETS}/live2d/{FORMS[name]}"
        yield from renderer(folder + "_web" if name == "fullbody_v110" else f"{LIVE}/web")
        if name != "fullbody_v110" or not shared_fullbody():
            yield from files(folder, "*.moc3", "*.json", "*/*.png", "motions/*.motion3.json", "expressions/*.exp3.json")
    elif name == "voice":
        yield f"{APP}/backend/sovits_manager.py"
        yield f"{APP}/backend/tts_backend.py"
        manifest = json.loads((ROOT / PACK / "pack.json").read_text(encoding="utf-8"))
        for key in ("vits_weights", "gpt_weights"):
            path = manifest["character"]["sovits_model"][key]
            if Path(path).parent.as_posix() != "models/sovits" or Path(path).suffix not in (".pth", ".ckpt"):
                raise ValueError(path)
            yield f"{PACK}/{path}"
        yield from files(f"{ASSETS}/audio/extracted_ogg", "*.wav")
    elif name == "stt":
        yield f"{APP}/backend/stt_backend.py"
        for item in ("model.int8.onnx", "tokens.txt", "LICENSE", "README.md"):
            yield f"models/stt/sensevoice/{item}"
    elif name == "behavior":
        yield f"{APP}/behavior_monitor.py"
        yield f"{PACK}/logic/triggers.json"
        # Do not ship retired or private clips left in the workstation's event directory.
        rules = json.loads((ROOT / PACK / "logic/triggers.json").read_text(encoding="utf-8-sig"))
        clips = {action.get("voice_file") for rule in rules for action in rule.get("actions", [])}
        for path in files(f"{ASSETS}/audio", "event_audio/**/*.wav"):
            if Path(path).name in clips:
                yield path
        yield from files(f"{ASSETS}/audio", "error_audio/**/*.wav")
    elif name == "outfits":
        yield from sprites(1)
        yield from sprites(2)
    elif name == "tools":
        for stem in ("command_proxy", "filesystem_tools", "music_sense", "random_tools", "search_tools",
                     "timer_inbox", "web_tools"):
            yield f"mcpserver/{stem}.mcp.py"
        yield "mcpserver/time_tools.mcp.json"
        yield "mcpserver/catalog.json"
        for folder in ("rss-reader", "skill-vetter"):
            yield f"skills/{folder}/SKILL.md"
    elif name == "web":
        yield from ("qq_bridge.py", "start_qq_bridge.bat", f"{APP}/utils/audio_utils.py",
                    f"{APP}/web_server/server.py", f"{APP}/web_server/access.py", f"{APP}/web_server/handlers.py")
        yield from files(f"{APP}/web_server/static", "index.html", "css/*.css", "js/*.js")
    elif name == "cover":
        yield from files(f"{APP}/cover", "*.py", "LICENSE-MakotoPet.txt")
    elif name != "ocr":
        raise ValueError(name)


def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def public_file(rel):
    path = ROOT / rel
    if not path.is_file() or path.resolve() != path.absolute() or not path.resolve().is_relative_to(ROOT) or (
        set(path.parts) & {"memory", "backups", "logs", "TEMP", "雪菜歌", "mmd", "__pycache__"}
        or path.name in {"state.json", "config.cfg", "auto_keywords.json", "new_prompt.txt"}
        or ("prompts" in path.parts and rel != f"{PACK}/prompts/SOUL.txt")
        or path.name.endswith(".local.txt")
    ):
        raise ValueError(f"Missing or private input: {rel}")
    return path


def build(output, name, catalog):
    dest = output / f"setsuna-{name}.zip"
    inputs = sorted(set(core() if name == "core" else overlay(name)))
    with ZipFile(dest.with_suffix(".part"), "w", compression=ZIP_DEFLATED, compresslevel=3) as archive:
        for rel in inputs:
            archive.write(public_file(rel), rel)
        if name == "fullbody_v110":
            shared = shared_fullbody()
            if shared:
                add_shared_fullbody(archive, shared)
        if name == "core":
            data = json.loads(public_file(f"{PACK}/pack.json").read_text(encoding="utf-8"))
            data["logic"]["prompts"] = [{"id": "default", "path": "prompts/SOUL.txt"}]
            data["character"]["live2d"].pop("prompt", None)
            data["character"]["live2d"]["enabled"] = False
            archive.writestr(f"{PACK}/pack.json", json.dumps(data, ensure_ascii=False, indent=2))
            archive.writestr("catalog.json", json.dumps(catalog, ensure_ascii=False, indent=2))
        else:
            archive.writestr(f"addons/{name}.txt", "\n".join(MODULES[name][1]) + "\n")
        size = sum(i.file_size for i in archive.infolist())
        files = {i.filename: i.file_size for i in archive.infolist() if not i.is_dir()}
    dest.with_suffix(".part").replace(dest)
    info = {"file": dest.name, "title": "单套立绘和文字桌宠" if name == "core" else MODULES[name][0],
            "bytes": dest.stat().st_size, "installed": size, "sha256": digest(dest)}
    if name != "core":
        info["files"] = files
        if name in ("web", "tools"):
            info["code_sha256"] = {rel: digest(public_file(rel)) for rel in inputs
                                   if rel.endswith((".py", ".js", ".html")) and rel != "qq_bridge.py"}
    print(f"{name:16s} {info['bytes']/2**20:8.2f} MiB -> {size/2**20:8.2f} MiB", flush=True)
    return info


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=ROOT / "dist/setsuna")
    parser.add_argument("--core-only", action="store_true")
    parser.add_argument("--only", nargs="+", choices=MODULES)
    args = parser.parse_args()
    args.output.mkdir(exist_ok=True, parents=True)
    catalog = {}
    if not args.core_only:
        for name in args.only or MODULES:
            catalog[name] = build(args.output, name, catalog)
    catalog["core"] = build(args.output, "core", catalog)
    (args.output / "catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8")
    (args.output / "SHA256SUMS.txt").write_text("".join(f"{v['sha256']}  {v['file']}\n" for v in catalog.values()), encoding="utf-8")


if __name__ == "__main__":
    main()
