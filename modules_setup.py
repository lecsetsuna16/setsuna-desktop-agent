"""Install only ZIPs matching the catalog bundled with the base download."""
import argparse
import os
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
# The Windows embeddable distribution may exclude the script directory.
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import setup_presets as presets
import v110_update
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


def unpack(root, paths, *, engine=False):
    root = root.resolve()
    pending = {}
    prefixes = {"GPT-SoVITS"} if engine else {
        "resona_desktop_pet", "mcpserver", "skills", "models", "addons", "packs",
        "qq_bridge.py", "start_qq_bridge.bat",
    }
    for path in paths:
        with ZipFile(path) as archive:
            for member in archive.infolist():
                rel = Path(member.filename)
                target = root / rel
                if (rel.is_absolute() or ".." in rel.parts or ":" in member.filename
                        or target.resolve() != target or not target.is_relative_to(root)
                        or not rel.parts or rel.parts[0] not in prefixes
                        or rel.name.lower().endswith(".local.txt")
                        or {s.lower() for s in rel.parts} & {"memory", "prompts", "config.cfg", "state.json"}):
                    raise ValueError(f"禁止覆盖：{rel}")
                if target in pending:
                    if pending[target][1].CRC != member.CRC:
                        raise ValueError(f"包内容冲突：{rel}")
                    continue
                if target.exists():
                    if rel.as_posix() == v110_update.MOC and member.file_size == v110_update.OLD_SIZE:
                        if v110_update.already_standing(target):
                            with archive.open(member) as original:
                                if v110_update.stream_hash(original) == v110_update.OLD_MOC:
                                    continue
                    if rel.as_posix() == v110_update.RENDERER:
                        with archive.open(member) as original:
                            if v110_update.is_updated_copy(target, original):
                                continue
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
    return created


def installed(root, name, info):
    """An old marker alone cannot tell us if a model file was removed."""
    marker = root / "addons" / f"{name}.txt"
    if not marker.is_file():
        return False
    # Older catalogs contain only the archive hash. Recheck the ZIP when available.
    files = info.get("files", {})
    for relative, size in files.items():
        path = root / relative
        if not path.is_file():
            return False
        expected = info.get("code_sha256", {}).get(relative)
        if expected and hashlib.sha256(path.read_bytes()).hexdigest() != expected:
            return False
        actual = path.stat().st_size
        if (relative == v110_update.MOC and size == v110_update.OLD_SIZE
                and path.resolve() == path.absolute() and v110_update.already_standing(path)):
            continue
        if (size and not actual) or (path.suffix.lower() in {
                ".onnx", ".ckpt", ".pth", ".moc3", ".bin"} and actual != size):
            return False
    return True


def configure(root, names, rp, basic=False, *, preset=None):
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
    if preset == "outfits":
        config.set("General", "renderer", "sprite")
    for group in {"tools": ("MCP", "Skills"), "web": ("HTML",), "behavior": ("Behavior",)}.get(preset, ()):
        config.set(group, "enabled", "true")
    if preset == "web":
        config.set("HTML", "webpage_enabled", "true")
    if rp:
        for group in ("Behavior", "IdleTrigger", "Timer", "MCP", "Skills"):
            config.set(group, "enabled", "true")
    config.save()


def compatibility_packages(root, version=None):
    """Also cover the dependency lists inside already published ZIPs."""
    version = version or sys.version_info[:2]
    extra = []
    if any((root / f"addons/{name}.txt").is_file() for name in FORMS):
        # Newer Qt distributions no longer ship WebEngine inside Addons.
        extra.append("PySide6>=6.8.0")
    if (root / "addons/tools.txt").is_file():
        # v2 removed the FastMCP entry point used by the bundled tool processes.
        extra.extend(["mcp>=1.26,<2", "mcp-server-time==2026.1.26"])
    if version >= (3, 12) and (root / "addons/behavior.txt").is_file():
        # GPUtil still imports distutils.spawn, provided by setuptools on 3.12+.
        extra.append("setuptools>=75")
    return extra


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("names", nargs="*", help="IDs from --list")
    parser.add_argument("--shortcut", action="store_true", help="create a Windows desktop shortcut after installation")
    parser.add_argument("--list", action="store_true")
    parser.add_argument("--basic", action="store_true", help="switch back to static text mode without deleting data")
    parser.add_argument("--rp", action="store_true", help="activate full body (or chibi), speech, STT, behavior, idle, timers and tools")
    parser.add_argument("--base-url", help="HTTPS directory with archives from this release")
    parser.add_argument("--offline", action="store_true", help="reuse existing dependencies, do not run pip")
    parser.add_argument("--preset", choices=["menu", *presets.PRESETS], help="配置向导或单个功能")
    args = parser.parse_args(argv)
    preset = args.preset
    if preset:
        if args.names or args.list or args.shortcut or args.basic or args.rp:
            parser.error("--preset 不能与手动选择参数混用。")
        if preset == "menu":
            preset = presets.choose()
        if not preset:
            return
        task = presets.task(ROOT, preset)
        if task is None:
            return
        if preset == "engine":
            return presets.engine_files(ROOT, check, fetch, unpack, args.offline)
        args = parser.parse_args(task, namespace=argparse.Namespace(offline=args.offline,
                                 base_url=args.base_url or presets.PACKS_URL))
        if args.offline or args.basic or args.shortcut:
            args.base_url = None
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
            state = "已解包" if installed(ROOT, name, item) else (
                "缺少文件" if (ROOT / f"addons/{name}.txt").is_file() else "可选")
            print(f"{name:16s} {item['bytes']/2**20:7.2f} MiB  {state}  {item['title']}")
        return
    if args.basic:
        if args.rp or args.names:
            parser.error("--basic 不与其他组合或功能包同时使用")
        configure(ROOT, [], False, basic=True)
        print("已选用基础模式，重启后生效。已安装的包和个人数据均保留。")
        return
    names = selected_modules(args.names, args.rp)
    if not names and not preset:
        names = [key for key, entry in catalog.items() if (downloads / entry["file"]).is_file()
                 and not installed(ROOT, key, entry)]
    if names and preset and not file.is_file():
        if not (ROOT / "tools/build_modules.py").is_file() or not (ROOT / "config.cfg").is_file():
            parser.error("请完整解压 setsuna-core.zip，安装目录中应有 catalog.json。")
        presets.check_source(ROOT, names)
        configure(ROOT, names, args.rp, preset=preset)
        return presets.finish(ROOT, preset)
    paths = []
    for name in names:
        if name not in catalog or name == "core":
            parser.error(f"当前基础包不包含这个功能包的校验信息：{name}")
        info = catalog[name]
        if info["file"] != f"setsuna-{name}.zip" or Path(info["file"]).name != info["file"]:
            parser.error("无效的功能包文件名")
        path = downloads / info["file"]
        # Re-enabling a complete pack must not overwrite customized rules.
        if (not path.exists() or (preset and info.get("files"))) and installed(ROOT, name, info):
            print("已安装，复用本地文件", name)
            continue
        if not path.exists() and args.base_url:
            print(f"正在下载 {path.name}（{info['bytes']/2**20:.1f} MiB）", flush=True)
            base = args.base_url
            if base == presets.PACKS_URL and name in ("web", "tools"):
                base = presets.SECURITY_URL
            if (base == presets.PACKS_URL and name == "fullbody_v110"
                    and info.get("sha256") == "77e678b3dfa1107a7f48e8ef43356316ae2c0b18d35681b931b31918ede55a4c"):
                base = presets.RELEASE + "v110.20261222"
            fetch(base, path, info)
        if not path.exists():
            parser.error(f"请将 {info['file']} 放入 downloads 目录")
        check(path, info)
        paths.append(path)
    created = unpack(ROOT, paths)
    if "fullbody_v110" in names or (ROOT / "addons/fullbody_v110.txt").is_file():
        if v110_update.apply_stance(ROOT, optional=True):
            print("全身 v110 已更新站姿。")
        if v110_update.upgrade(ROOT, optional=True):
            print("全身 v110 已更新。说话时不再循环合手。")
    if not args.offline:
        req = [ROOT / "requirements.txt"]
        req.extend(ROOT / f"addons/{key}.txt" for key in catalog if (ROOT / f"addons/{key}.txt").is_file())
        portable = Path(sys.prefix).resolve() == (ROOT / ".setsuna-python").resolve()
        options = {}
        if portable:
            # Ignore user pip.ini, --user, --target, and prefix overrides.
            options["env"] = {k: v for k, v in os.environ.items() if not k.upper().startswith("PIP_")}
            options["env"]["PIP_CONFIG_FILE"] = os.devnull
        try:
            subprocess.run([sys.executable, "-I", "-m", "pip", "install", "--prefer-binary",
                            *(["--no-cache-dir", "--disable-pip-version-check", "--no-warn-script-location"] if portable else []),
                            *(arg for f in req for arg in ("-r", str(f))),
                            *compatibility_packages(ROOT)], check=True, **options)
        except (OSError, subprocess.CalledProcessError, KeyboardInterrupt):
            # Leave existing add-ons intact. A plain retry must still discover the new ZIPs.
            for path in created:
                if path.parent == ROOT / "addons":
                    path.unlink(missing_ok=True)
            raise
    configure(ROOT, names, args.rp, preset=preset)
    if preset:
        return presets.finish(ROOT, preset)
    print("已安装", ", ".join(names) or "基础依赖", "。请重启桌宠，在 Settings → 功能包 查看。")
    if "voice" in names:
        print("请另行准备 GPT-SoVITS/api_v2.py 和 FFmpeg。缺失引擎时仍可使用文字。")
    if "cover" in names:
        print("翻唱扩展需 Live2D、RVC 运行环境、歌声音色和 UVR 分离模型。")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError, EOFError) as exc:
        print("安装未完成。", exc)
        print("下载失败时，可把同版 ZIP 放进 downloads 后重试。校验失败请重新下载。")
        sys.exit(1)
