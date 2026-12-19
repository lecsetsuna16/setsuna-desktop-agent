from fnmatch import fnmatchcase
import os
from pathlib import Path, PureWindowsPath
import stat
import tempfile
import unicodedata

from mcp.server.fastmcp import FastMCP

mcp = FastMCP("FilesystemTools")

ROUTING_KEYWORDS = ["读取文件", "写入文件", "查看文件", "列出目录", "列出文件",
                    "保存文件", "新建文件", "查看目录", "读取", "写入", "保存"]

SANDBOX_ROOT = Path(__file__).resolve().parents[1] / "user_files"
ALLOWED_EXTENSIONS = {".txt", ".md", ".csv", ".json"}
LIMIT = 1024 * 1024


def _plain(name):
    return (name and not name.startswith((".", " ")) and name == name.rstrip(" .")
            and not PureWindowsPath(name).is_reserved()
            and not any(c in '<>:"|?*' or unicodedata.category(c) in ("Cc", "Cf") for c in name)
            and name.casefold() not in {"backups", "memory", "secrets.json", "soul.txt"}
            and not name.casefold().endswith(".local.txt"))


def _regular(path):
    try:
        info = path.lstat()
    except FileNotFoundError:
        return
    if (stat.S_ISLNK(info.st_mode) or getattr(info, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT
            or not (stat.S_ISDIR(info.st_mode) or stat.S_ISREG(info.st_mode) and info.st_nlink == 1)):
        raise ValueError("Links and special files are not allowed")


def _safe_path(path: str, *, directory=False) -> Path:
    if not isinstance(path, str) or len(path) > 240 or PureWindowsPath(path).anchor:
        raise ValueError("Use a relative path under user_files")
    parts = PureWindowsPath(path).parts
    if not all(_plain(p) for p in parts):
        raise ValueError("Invalid name in user_files")
    root = SANDBOX_ROOT
    _regular(root)
    root.mkdir(exist_ok=True)
    target = root
    for part in parts:
        target /= part
        _regular(target)
    if target.resolve() != target or not target.resolve().is_relative_to(root):
        raise ValueError("Outside user_files")
    if directory:
        if not target.is_dir():
            raise ValueError("Directory unavailable")
    elif not parts or target.suffix.lower() not in ALLOWED_EXTENSIONS or target.is_dir():
        raise ValueError("Use txt, md, csv or json files")
    return target


def _check_readable(path):
    return _safe_path(str(path.relative_to(SANDBOX_ROOT)))


def _check_writable(path):
    if "memory" in (p.casefold() for p in path.parts):
        raise ValueError("Use memory_remember for memories")
    return _check_readable(path)


def _list(directory, pattern):
    if not pattern or len(pattern) > 100 or any(c in pattern for c in "\\/:") or "**" in pattern:
        raise ValueError("Use a filename pattern in a single directory")
    base = _safe_path(directory, directory=True)
    found = []
    for item in base.iterdir():
        if not _plain(item.name) or not fnmatchcase(item.name.casefold(), pattern.casefold()):
            continue
        try:
            _regular(item)
            if item.is_dir() or item.suffix.lower() in ALLOWED_EXTENSIONS:
                found.append(item.name)
        except (OSError, ValueError):
            continue
        if len(found) >= 500:
            break
    return sorted(found)


def _read(target):
    with target.open("rb") as f:
        data = f.read(LIMIT + 1)
    if len(data) > LIMIT:
        raise ValueError("File over 1 MiB")
    return data


def _confirm(path, before, after):
    try:
        import ctypes
        summary = (f"桌宠请求覆盖 user_files 中的文件\n{path}\n"
                   f"{len(before)} 字节 → {len(after)} 字节\n"
                   f"新内容开头（最多 180 字）\n{after.decode('utf-8')[:180]!r}\n\n允许这次修改？")
        return ctypes.windll.user32.MessageBoxW(None, summary, "雪菜 · 文件覆盖确认", 0x50124) == 6
    except Exception:
        return False


def _save(name, data, previous):
    target = _safe_path(name)
    if len(data) > LIMIT:
        return "Error: File over 1 MiB"
    if previous is None:
        with target.open("xb") as f:
            f.write(data)
    else:
        if previous == data:
            return "OK: Unchanged"
        if not _confirm(name, previous, data):
            return "Error: Overwrite not approved. Stop here."
        if _safe_path(name) != target or _read(target) != previous:
            return "Error: File changed while waiting"
        with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as tmp:
            staged = Path(tmp.name)
        try:
            staged.write_bytes(data)
            staged.replace(target)
        finally:
            staged.unlink(missing_ok=True)
    return "OK: Saved in user_files"


@mcp.tool()
def list_directory(path: str) -> list[str]:
    """List permitted files under user_files. Use '.' for the root."""
    try:
        return _list(path, "*")
    except (OSError, ValueError):
        return ["Error: Directory unavailable"]


@mcp.tool()
def search_files(directory: str, pattern: str) -> list[str]:
    """Match filenames in one user_files directory, for example *.txt."""
    try:
        return _list(directory, pattern)
    except (OSError, ValueError):
        return ["Error: Invalid directory or pattern"]


@mcp.tool()
def read_file(path: str, start_line: int = 1, end_line: int = -1) -> str:
    """Read a UTF-8 document relative to user_files."""
    try:
        lines = _read(_safe_path(path)).decode("utf-8").splitlines(True)
        return "".join(lines[max(0, start_line - 1):None if end_line == -1 else end_line])
    except (OSError, ValueError):
        return "Error: Cannot read that document"


@mcp.tool()
def count_lines(path: str) -> int:
    """Count lines in a UTF-8 document in user_files."""
    try:
        return len(_read(_safe_path(path)).decode("utf-8").splitlines())
    except (OSError, ValueError):
        return -1


@mcp.tool()
def edit_lines(path: str, start_line: int, end_line: int, new_content: str) -> str:
    """Edit a user_files document after local user confirmation."""
    try:
        before = _read(_safe_path(path))
        lines = before.decode("utf-8").splitlines(True)
        if not 1 <= start_line <= len(lines) or end_line < start_line:
            return "Error: Invalid line range"
        lines[start_line - 1:end_line] = [new_content.rstrip("\r\n") + "\n"] if new_content else []
        return _save(path, "".join(lines).encode(), before)
    except (OSError, ValueError):
        return "Error: Cannot edit that document"


@mcp.tool()
def write_file(path: str, content: str) -> str:
    """Save a UTF-8 txt/md/json/csv under user_files. Overwrites require local confirmation."""
    try:
        target = _safe_path(path)
        return _save(path, content.encode(), _read(target) if target.exists() else None)
    except (OSError, ValueError):
        return "Error: Cannot save that document"


if __name__ == "__main__":
    mcp.run()
