"""Optional local desktop status lines, independent of the distributable JSON."""
import json
from pathlib import Path
from tempfile import NamedTemporaryFile


def local_path(pm):
    key = pm.active_pack_id
    if not key or key in (".", "..") or Path(key).name != key:
        raise ValueError("无效的角色包名称")
    path = pm.packs_dir / key / "logic/thinking.local.txt"
    if path.resolve() != path.absolute():
        raise ValueError("不能通过链接读写思考提示")
    return path


def load_lines(pm):
    local = local_path(pm)
    if local.is_file():
        lines = [s.strip() for s in local.read_text(encoding="utf-8-sig").splitlines() if s.strip()]
        if lines:
            return lines
    path = pm.get_path("logic", "thinking")
    if not path or not path.is_file():
        return []
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    if not isinstance(data, list):
        return []
    values = [item.get("text") if isinstance(item, dict) else item for item in data]
    return [value.strip() for value in values if isinstance(value, str) and value.strip()]


def _replace(path, payload):
    if payload is None:
        path.unlink(missing_ok=True)
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    f = NamedTemporaryFile(dir=path.parent, suffix=".local.txt", delete=False)
    temp = Path(f.name)
    try:
        with f:
            f.write(payload)
        temp.replace(path)
    finally:
        temp.unlink(missing_ok=True)


def save_with_config(config, text):
    """None keeps the current override, a blank edit restores the pack default."""
    if text is None:
        return config.save()
    path = local_path(config.pack_manager)
    original = path.read_bytes() if path.exists() else None
    lines = [s.strip() for s in text.splitlines() if s.strip()]
    _replace(path, ("\n".join(lines) + "\n").encode("utf8") if lines else None)
    try:
        config.save()
    except Exception:
        _replace(path, original)
        raise
