"""Install only ZIPs matching the catalog bundled with the base download."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
from urllib.request import urlopen
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
FORMS = ("fullbody_v110", "chibi")
RP = ("voice", "stt", "behavior", "tools")


def selected_modules(names, rp):
    names = ["fullbody_v110" if n == "fullbody_v104" else n for n in names]
    if not rp:
        return list(dict.fromkeys(names))
    visuals = [name for name in names if name in FORMS]
    return list(dict.fromkeys([*(visuals or [FORMS[0]]), *RP, *names]))


def check(path, info):
    h = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            h.update(block)
    if path.stat().st_size != info["bytes"] or h.hexdigest() != info["sha256"]:
        raise ValueError(f"校验失败，请检查版本和文件完整性：{path}")


def fetch(base, path, info):
    if not base.startswith("https://"):
        raise ValueError("下载地址需要 HTTPS")
    with tempfile.TemporaryDirectory(dir=path.parent) as folder:
        tmp = Path(folder) / "download.part"
        with urlopen(base.rstrip("/") + "/" + info["file"], timeout=60) as response, tmp.open("wb") as handle:
            shutil.copyfileobj(response, handle)
        check(tmp, info)
        tmp.replace(path)


def unpack(root, paths):
    root = root.resolve()
    pending = {}
    for path in paths:
        with ZipFile(path) as archive:
            for member in archive.infolist():
                rel = Path(member.filename)
                target = root / rel
                if (rel.is_absolute() or ".." in rel.parts or ":" in member.filename
                        or target.resolve() != target or not target.is_relative_to(root)
                        or rel.parts[0] not in {"resona_desktop_pet", "mcpserver", "skills", "models",
                                               "addons", "packs", "qq_bridge.py", "start_qq_bridge.bat"}
                        or set(rel.parts) & {"memory", "config.cfg", "state.json"}):
                    raise ValueError(f"禁止覆盖：{rel}")
                if target in pending:
                    if pending[target][1].CRC != member.CRC:
                        raise ValueError(f"包内容冲突：{rel}")
                    continue
                if target.exists():
                    with archive.open(member) as source, target.open("rb") as existing:
                        while True:
                            data = source.read(1024 * 1024)
                            if data != existing.read(1024 * 1024):
                                raise ValueError(f"保留本地文件，未覆盖：{rel}")
                            if not data:
                                break
                else:
                    pending[target] = (path, member)
    created = []
    try:
        for target, (path, member) in pending.items():
            target.parent.mkdir(exist_ok=True, parents=True)
            with ZipFile(path) as archive, archive.open(member) as source, target.open("xb") as out:
                created.append(target)
                shutil.copyfileobj(source, out)
    except BaseException:
        for target in reversed(created):
            target.unlink(missing_ok=True)
        raise


def configure(root, names, rp, basic=False):
    from resona_desktop_pet.config import ConfigManager
    file = root / "config.cfg"
    if not file.exists():
        shutil.copyfile(root / "config.example.cfg", file)
    if not names and not basic:
        return
    config = ConfigManager(str(file))
    if basic:
        config.set("General", "renderer", "sprite")
        for section in ("SoVITS", "STT", "Behavior", "Timer", "IdleTrigger", "MCP", "Skills",
                        "Weather", "OCR", "HTML", "ExternalAPI", "Physics"):
            config.set(section, "enabled", "false")
        config.set("OCR", "vlm_enabled", "false")
        config.set("OCR", "include_process_list", "false")
        config.set("General", "plugins_enabled", "false")
        config.set("Prompt", "enable_ip_context", "false")
        config.save()
        return
    forms = [key for key in FORMS if key in names]
    if forms:
        config.set("General", "renderer", forms[0])
    if "voice" in names:
        config.set("SoVITS", "enabled", "true")
        config.set("SoVITS", "kill_existing", "false")
    if "stt" in names:
        config.set("STT", "enabled", "true")
    if rp:
        for group in ("Behavior", "IdleTrigger", "Timer", "MCP", "Skills"):
            config.set(group, "enabled", "true")
    config.save()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("names", nargs="*", help="IDs from --list")
    parser.add_argument("--shortcut", action="store_true", help="create a Windows desktop shortcut after installation")
    parser.add_argument("--list", action="store_true")
    parser.add_argument("--basic", action="store_true", help="switch back to static text mode without deleting data")
    parser.add_argument("--rp", action="store_true", help="activate full body (or chibi), speech, STT, behavior, idle, timers and tools")
    parser.add_argument("--base-url", help="HTTPS directory with archives from this release")
    parser.add_argument("--offline", action="store_true", help="reuse existing dependencies, do not run pip")
    args = parser.parse_args()
    if args.shortcut:
        if args.names or args.list or args.basic or args.rp or args.base_url:
            parser.error("--shortcut 单独使用，先完成安装再创建快捷方式。")
        from resona_desktop_pet.desktop_shortcut import create_shortcut
        print("桌面快捷方式已就绪", create_shortcut(ROOT))
        return
    file = ROOT / "catalog.json"
    catalog = json.loads(file.read_text(encoding="utf-8")) if file.exists() else {}
    downloads = ROOT / "downloads"
    downloads.mkdir(exist_ok=True)
    if args.list:
        for name, item in catalog.items():
            state = "已解包" if (ROOT / f"addons/{name}.txt").is_file() else "可选"
            print(f"{name:16s} {item['bytes']/2**20:7.2f} MiB  {state}  {item['title']}")
        return
    if args.basic:
        if args.rp or args.names:
            parser.error("--basic 不与其他组合或功能包同时使用")
        configure(ROOT, [], False, basic=True)
        print("已选用基础模式，重启后生效。已安装的包和个人数据均保留。")
        return
    names = selected_modules(args.names, args.rp)
    if not names:
        names = [key for key, entry in catalog.items() if (downloads / entry["file"]).is_file()
                 and not (ROOT / f"addons/{key}.txt").is_file()]
    paths = []
    for name in names:
        if name not in catalog or name == "core":
            parser.error(f"当前基础包不包含这个功能包的校验信息：{name}")
        info = catalog[name]
        path = downloads / info["file"]
        if not path.exists() and (ROOT / f"addons/{name}.txt").is_file():
            continue
        if not path.exists() and args.base_url:
            fetch(args.base_url, path, info)
        if not path.exists():
            parser.error(f"请将 {info['file']} 放入 downloads 目录")
        check(path, info)
        paths.append(path)
    unpack(ROOT, paths)
    if not args.offline:
        req = [ROOT / "requirements.txt"]
        req.extend(ROOT / f"addons/{key}.txt" for key in catalog if (ROOT / f"addons/{key}.txt").is_file())
        subprocess.run([sys.executable, "-m", "pip", "install", "--prefer-binary",
                        *(arg for f in req for arg in ("-r", str(f)))], check=True)
    configure(ROOT, names, args.rp)
    print("已安装", ", ".join(names) or "基础依赖", "。请重启桌宠，在 Settings → 功能包 查看。")
    if "voice" in names:
        print("请另行准备 GPT-SoVITS/api_v2.py 和 FFmpeg。缺失引擎时仍可使用文字。")
    if "cover" in names:
        print("翻唱扩展需 Live2D、RVC 运行环境、歌声音色和 UVR 分离模型。")


if __name__ == "__main__":
    main()
