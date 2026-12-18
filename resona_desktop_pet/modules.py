"""Lightweight availability checks shared by the desktop and the pack installer."""
from importlib.util import find_spec
from pathlib import Path

from .renderers import FORMS, live_model


def installed(config):
    pm = config.pack_manager
    root = Path(config.config_path).parent
    pack = pm.packs_dir / pm.active_pack_id
    code = root / "resona_desktop_pet"
    renderer = (code / "live2d/canvas.py").is_file() and find_spec("PySide6.QtWebEngineWidgets") is not None
    forms = dict(FORMS) if pm.active_pack_id == "setsuna" else {}
    if pm.active_pack_id != "setsuna":
        forms["live2d"] = pm.get_info("character", {}).get("live2d", {}).get("model")
    result = {form: bool(renderer and live_model(pack, path)) for form, path in forms.items()}
    speech = root / "GPT-SoVITS"
    model = pack / "models/sovits"
    stt = root / config.stt_model_dir
    result.update(
        voice=any(model.glob("*.ckpt")) and any(model.glob("*.pth"))
              and any((pack / "assets/audio/extracted_ogg").glob("*.wav")),
        engine=(speech / "api_v2.py").is_file() or any(speech.glob("*/api_v2.py")),
        stt=any((p.parent / "tokens.txt").is_file() for p in stt.glob("**/*.onnx"))
            and find_spec("sherpa_onnx") is not None,
        tools=any((root / config.mcp_server_dir).glob("*.mcp.*")) and find_spec("mcp") is not None,
        web=(code / "web_server/server.py").is_file() and find_spec("fastapi") is not None,
        behavior=(pack / "logic/triggers.json").is_file(),
        cover=(code / "cover/controller.py").is_file(),
        skills=any((root / "skills").glob("*/SKILL.md")),
    )
    return result
