"""Opt-in setup entry points for the v110 desktop packages."""
import shutil

RELEASE = "https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/"
PACKS_URL = RELEASE + "v110.20261219"
SECURITY_URL = RELEASE + "v110.20261219.5"
ENGINE_URL = RELEASE + "v110.20261218"
ENGINE = {
    "engine": (2769353, "7d8147147d6a91a891fa4d50a5eb7deaad867007d9e82731a2377bf8daed6bea"),
    "hubert": (175670588, "a8d212c86ae5ff54dbaaac07dc9d68e3f6fc449338520e0bff4845f50ea6558b"),
    "roberta": (602711306, "8c689559721a94751726d28636846029ba53eb6d6f759103de320f1973a30a37"),
    "text": (714294412, "5c6a3c6480ece7368167bf4ad486900352f07320c6528167182e53bd11b95b17"),
}
PRESETS = {
    "base": "安装基础依赖",
    "fullbody_v110": "全身 Live2D",
    "chibi": "Q 版 Live2D",
    "outfits": "立绘换装",
    "voice": "语音朗读与音色",
    "engine": "语音引擎资源",
    "stt": "离线听写",
    "behavior": "事件触发",
    "tools": "桌面工具与技能",
    "web": "网页与 QQ 桥",
    "ocr": "腾讯文字识别",
    "cover": "翻唱扩展",
    "rp": "全身完整陪伴",
    "rp_chibi": "Q 版完整陪伴",
    "basic": "恢复基础模式",
    "shortcut": "创建桌面快捷方式",
}
NOTICES = {
    "behavior": "允许按本地规则感知应用和窗口等事件。沿用当前感知权限。",
    "tools": "启用桌面工具、记忆写入和技能。工具可读写文件、执行命令或联网，执行命令及覆盖文件须本机确认。",
    "web": "启用网页和 QQ 接口。仅允许本机访问，网页需要配对码。不会登录 QQ。",
    "stt": "启用听写快捷键。录音在本机识别，识别结果会发送给对话模型。",
    "rp": "开启朗读、麦克风听写、感知、主动对话、定时提醒、工具和技能。工具可读写文件、联网和执行命令。",
    "basic": "停用扩展并回到静态文字模式。保留文件、密钥和记忆。",
    "engine": "四个资源包约 1.4 GiB，另需兼容的 Python 运行环境和 FFmpeg。已有完整引擎可跳过。",
}


def launcher_names():
    return {f"功能包配置/{i:02d} {label}.cmd": key
            for i, (key, label) in enumerate(PRESETS.items(), 1)}


def choose():
    print("\n雪菜桌宠  /  按需配置\n请先退出桌宠，输入编号后按回车。输入 0 取消。\n")
    for i, label in enumerate(PRESETS.values(), 1):
        print(f"  {i:02d}  {label}")
    while True:
        number = input("\n选择编号 > ").strip()
        if number in ("", "0"):
            return None
        if number.isdecimal() and 1 <= int(number) <= len(PRESETS):
            return list(PRESETS)[int(number)-1]
        print("没有这个选项，请重新输入。")


def task(root, key):
    print("\n已选择", PRESETS[key], "。请确认已退出桌宠。")
    rp = key in ("rp", "rp_chibi")
    notice = NOTICES.get("rp" if rp else key)
    if notice:
        print(notice)
        if input("继续请按 Y 再回车，直接回车取消 > ").strip().lower() != "y":
            print("已取消，未执行安装或配置。")
            return None
    if key == "cover" and not (root / "resona_desktop_pet/live2d/canvas.py").is_file():
        form = input("翻唱需要动态外观。输入 1 一起安装全身，2 安装 Q 版，回车取消 > ").strip()
        if form not in ("1", "2"):
            return None
        return [("fullbody_v110" if form == "1" else "chibi"), key]
    if rp:
        return ["--rp"] + (["chibi"] if key == "rp_chibi" else [])
    if key in ("basic", "shortcut"):
        return ["--" + key]
    return [] if key == "base" else [key]


def engine_files(root, check, fetch, unpack, offline):
    folder = root / "downloads"
    folder.mkdir(exist_ok=True)
    paths = []
    for key, (size, sha) in ENGINE.items():
        p = folder / f"gpt-sovits-{key}.zip"
        info = {"bytes": size, "sha256": sha, "file": p.name}
        if not p.exists():
            if offline:
                raise FileNotFoundError(f"缺少 {p.name}")
            print("正在下载", p.name, flush=True)
            fetch(ENGINE_URL, p, info)
        check(p, info)
        paths.append(p)
    unpack(root, paths, engine=True)
    print("已安装四份引擎资源。朗读还需要 05 音色包。")
    voice_status(root)


def voice_status(root):
    engine = root / "GPT-SoVITS"
    api = engine / "api_v2.py"
    if not api.is_file():
        api = next(engine.glob("*/api_v2.py"), api)
    if not api.is_file():
        print("请运行 06 语音引擎资源，或放入兼容的 GPT-SoVITS v2 环境。")
    if not (api.parent / "runtime/python.exe").is_file():
        print("请补齐独立运行环境及依赖", api.parent / "runtime/python.exe")
    if not shutil.which("ffmpeg") and not (root / "ffmpeg/bin/ffmpeg.exe").is_file():
        print("未找到 FFmpeg，请安装到 PATH 或 ffmpeg/bin。")
    print("详见 docs/MODULES.md 的 GPT-SoVITS 对白语音一节。")


def finish(root, key):
    if key in ("voice", "rp", "rp_chibi"):
        voice_status(root)
    if key == "web":
        print("重启桌宠，默认网址 http://127.0.0.1:8000/ 。网页配对码在 .setsuna-access/web.key。QQ 需配置 qq_bridge.py 和外部客户端。")
    if key == "ocr":
        print("已准备腾讯 OCR 依赖。请在中控面板 → 识图中选择腾讯、填入凭据并自行开启。")
    if key == "cover":
        print("另需 RVC 环境、歌声权重和 UVR。请阅读 docs/RVC.md，启用 Live2D 后右键进入雪菜翻唱。")
    if key == "outfits":
        print("已切换到静态立绘。右键 Change Outfit 选择服装。")
    print("完成。运行 run.bat 启动桌宠。")


def check_source(root, names):
    from importlib.util import find_spec
    from resona_desktop_pet.config import ConfigManager
    from resona_desktop_pet.modules import installed
    state = installed(ConfigManager(str(root / "config.cfg")))
    state["outfits"] = (root / "packs/setsuna/assets/sprites/setsuna_outfit_02/sum.json").is_file()
    state["ocr"] = find_spec("tencentcloud") is not None
    if not all(state.get(n) for n in names):
        raise ValueError("当前为开发目录，缺少资源。请在新解压的基础包中运行此脚本。")
