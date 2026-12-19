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


def save_lines(pm, text):
    path = local_path(pm)
    lines = [s.strip() for s in text.splitlines() if s.strip()]
    if not lines:
        path.unlink(missing_ok=True)
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, suffix=".local.txt", delete=False) as f:
        temp = Path(f.name)
        f.write(("\n".join(lines) + "\n").encode("utf8"))
    try:
        temp.replace(path)
    finally:
        temp.unlink(missing_ok=True)
