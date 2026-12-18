"""Select exactly one visual. No renderer libraries are imported during discovery."""
import json
import os
from pathlib import Path

FORMS = {
    "fullbody_v110": "assets/live2d/fullbody_v110/setsuna_psd2live_v001.model3.json",
    "chibi": "assets/live2d/setsuna_chibi_v004c/setsuna_chibi_v004c.model3.json",
}
FULLBODY = "fullbody_v110"
LEGACY_FULLBODY = "fullbody_v104"
_APP = Path(__file__).resolve().parents[1]
_FACTORY_PACK = _APP / "packs" / "setsuna"
_factory_3d = None


def workstation_runtime(pack_root):
    """Only our local full-body pack may opt in to a shared, external data directory."""
    root = Path(pack_root).resolve()
    if root != _FACTORY_PACK or (root / FORMS[FULLBODY]).is_file():
        return None
    marker = _APP / "local_trials" / "setsuna-v110.json"
    try:
        if marker.resolve() != marker or not marker.is_file():
            return None
        info = json.loads(marker.read_text(encoding="utf-8-sig"))
        folder = Path(info["runtime"])
        if not folder.is_absolute() or folder.resolve() != folder or not folder.is_dir():
            return None
        if folder.parts[-2:] != ("立绘_震惊瘫坐验证_v110", "运行包"):
            return None
        return folder
    except (KeyError, TypeError, ValueError, RuntimeError, OSError):
        return None


def model_location(pack_root, relative):
    """Resolve only an explicit v110 slot outside the pack. Keep other paths confined."""
    if not relative:
        return None
    root = Path(pack_root).resolve()
    if relative == FORMS[FULLBODY]:
        shared = workstation_runtime(root)
        if shared is not None:
            candidate = shared / Path(relative).name
            return candidate if candidate.resolve() == candidate else None
    path = (root / relative).resolve()
    return path if path.is_relative_to(root) else None


def fullbody_web(model_path):
    """Return the v110 renderer for the packaged or shared installation."""
    path = Path(model_path).resolve()
    if path.parent.name == FULLBODY:
        return path.parent.with_name(FULLBODY + "_web")
    if path.name == Path(FORMS[FULLBODY]).name and workstation_runtime(_FACTORY_PACK) == path.parent:
        return (_FACTORY_PACK / FORMS[FULLBODY]).parent.with_name(FULLBODY + "_web")
    return None



def register_3d(factory):
    """Register factory(pack_root, parent, config) -> animated QWidget or None.

    The widget implements the desktop canvas contract described in docs/MODULES.md.
    No renderer is registered by default. Pass None to unregister.
    """
    global _factory_3d
    if factory is not None and not callable(factory):
        raise TypeError("Expected a canvas factory")
    _factory_3d = factory


def create_3d(config, parent):
    pm = config.pack_manager
    if _factory_3d:
        return _factory_3d(pm.packs_dir / pm.active_pack_id, parent, config)
    return None


def selection(config):
    override = os.environ.get("RESONA_SETSUNA_FORM_FOR_SESSION")
    # Existing installations follow pack.json until the user chooses a visual.
    form = override or (config.get("General", "renderer", "auto") if hasattr(config, "get") else "auto")
    return FULLBODY if form == LEGACY_FULLBODY else form


def preferred_form(pack_root):
    """Resolve pre-split 'live2d' settings with only the two shipped models."""
    for form, path in FORMS.items():
        if live_model(pack_root, path):
            return form
    return "sprite"


def live_model(pack_root, relative):
    """Fail closed on a partial model installation before starting Chromium."""
    if not relative:
        return None
    try:
        path = model_location(pack_root, relative)
        if path is None or not path.is_file():
            return None
        refs = json.loads(path.read_text(encoding="utf-8-sig"))["FileReferences"]
        required = ["emotion-contract.json", refs["Moc"], *refs["Textures"]]
        if relative == FORMS[FULLBODY] and path.parent == workstation_runtime(pack_root):
            required += [refs["Physics"], refs["DisplayInfo"]]
            required += [entry["File"] for entries in refs["Motions"].values() for entry in entries]
            required += [entry["File"] for entry in refs["Expressions"]]
            web = fullbody_web(path)
            if not web or not all((web / name).is_file() for name in
                                  ("index.html", "v081.js", "vendor/Core/live2dcubismcore.min.js")):
                return None
        if not refs["Textures"]:
            return None
        for entry in required:
            file = (path.parent / entry).resolve()
            if not file.is_relative_to(path.parent) or not file.is_file() or not file.stat().st_size:
                return None
        return path
    except (KeyError, ValueError, OSError, TypeError, RuntimeError):
        return None
