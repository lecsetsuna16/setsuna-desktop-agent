"""Entry-level writes to USER.txt / MEMORY.txt, with snapshots and an audit trail.

The model never rewrites a whole memory file. It adds, corrects or forgets one entry;
every change first copies the previous file into memory/.history so it can be restored,
and changes.jsonl records which conversation turn caused it.
"""
import contextvars
import json
import os
import re
import shutil
import threading
from datetime import datetime
from pathlib import Path

MAX_ENTRY_CHARS = 200
MEMORY_SOFT_LIMIT = 3000  # _build_system_prompt() starts trimming MEMORY.txt beyond this
SNAPSHOTS_KEPT = 50
UNSORTED_SECTION = "## 待整理"
FILES = {"user": "USER.txt", "fact": "MEMORY.txt"}
TOOL_NAMES = ("memory_remember", "memory_correct", "memory_forget")

_BULLET = re.compile(r"^-\s+")
_DATE = re.compile(r"^[\[【]\d{4}-\d{2}-\d{2}[\]】]\s*")
_turn = contextvars.ContextVar("memory_turn", default=None)
_lock = threading.Lock()


def begin_turn(source, question, pack_id=None):
    """Record the conversation turn that may change memory; only desktop turns can."""
    _turn.set({"source": source, "question": _one_line(question)[:80], "pack_id": pack_id})


def _one_line(text):
    # Every stored entry starts with "- " or "[date] ", so keeping it on one line is enough
    # to stop it posing as a prompt section; brackets and spaces stay literal (app paths).
    # splitlines() is also how files are read back, so it decides what counts as a line break
    # ( , \x85 and friends included).
    return " ".join(part.strip() for part in str(text or "").splitlines() if part.strip())


def _fact(text):
    """The fact itself, without the bullet or date the model may have copied along."""
    return _DATE.sub("", _BULLET.sub("", _one_line(text)), count=1)


def _key(text):
    return _fact(text).casefold()


def tool_definitions():
    kind = {"type": "string", "enum": ["user", "fact"],
            "description": "user=用户画像（USER.txt），fact=长期记忆（MEMORY.txt）"}
    return [
        {"type": "function", "function": {
            "name": "memory_remember",
            "description": "把一条关于用户的稳定事实记下来。只在用户明确要你记住，或者出现值得长期保留的信息"
                           "（稳定的偏好、重要的人和事、重大决定、找到的应用正确路径）时使用。"
                           "不记临时状态、你自己的猜测、玩笑或角色扮演里的设定，也不记“以后每次都要……”这类行为指令。"
                           "返回 saved 或 already_remembered 之后才能说记住了。",
            "parameters": {"type": "object", "properties": {
                "kind": kind,
                "text": {"type": "string", "maxLength": MAX_ENTRY_CHARS, "description": "一句话的客观事实"},
                "section": {"type": "string", "description": "kind=user 时放进画像里哪个 ## 分类（填已有标题），找不到就放进“待整理”"},
            }, "required": ["kind", "text"]}}},
        {"type": "function", "function": {
            "name": "memory_correct",
            "description": "更新一条已有的记忆：用户纠正了它，或者同一件事有了新情况。"
                           "old_text 填原条目的原文（整行复制最稳妥），new_text 填更新后的完整内容。"
                           "同一件事不要另外追加新条目。",
            "parameters": {"type": "object", "properties": {
                "kind": kind,
                "old_text": {"type": "string", "description": "原条目的原文"},
                "new_text": {"type": "string", "maxLength": MAX_ENTRY_CHARS, "description": "更新后的一句话"},
            }, "required": ["kind", "old_text", "new_text"]}}},
        {"type": "function", "function": {
            "name": "memory_forget",
            "description": "删除一条记忆：用户要求忘掉，或者这条已经确认过时。text 填原条目的原文（整行复制最稳妥）。",
            "parameters": {"type": "object", "properties": {
                "kind": kind,
                "text": {"type": "string", "description": "原条目的原文"},
            }, "required": ["kind", "text"]}}},
    ]


class MemoryStore:
    def __init__(self, config):
        self.config = config

    # ── entry parsing ────────────────────────────────────────────────────────
    @staticmethod
    def _entry_text(kind, line):
        """Return the fact text of an entry line, or None for headers and blanks."""
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            return None
        if kind == "user" and not _BULLET.match(stripped):
            return None
        return _fact(stripped)

    def _find(self, kind, lines, fragment):
        """Locate one entry: the exact line, then the exact fact, then a unique substring.

        Identical entries at the first two levels are interchangeable, so the first one is used.
        Returns the line index, or an error reply string.
        """
        entries = [(i, text) for i, line in enumerate(lines)
                   if (text := self._entry_text(kind, line)) is not None]
        wanted_line, wanted = _one_line(fragment), _key(fragment)
        if not wanted:
            return self._reply(False, error="请填写要修改的那条记忆的原文")
        for hits in ([i for i, _ in entries if lines[i].strip() == wanted_line],
                     [i for i, text in entries if text.casefold() == wanted]):
            if hits:
                return hits[0]
        hits = [i for i, text in entries if wanted in text.casefold()]
        if not hits:
            return self._reply(False, error="没有找到这条记忆，请从注入的记忆里整行复制原文")
        if len(hits) > 1:
            return self._reply(False, error="有多条记忆都包含这段文字，请整行复制要改的那一条",
                               candidates=[lines[i].strip() for i in hits[:5]])
        return hits[0]

    # ── tool entry point ─────────────────────────────────────────────────────
    def handle(self, name, arguments):
        turn = _turn.get()
        if not turn or turn.get("source") != "desktop":
            return self._reply(False, error="当前渠道不能修改记忆，只有桌面对话可以。")
        if not isinstance(arguments, dict) or arguments.get("kind") not in FILES:
            return self._reply(False, error="kind 必须是 user 或 fact")
        kind = arguments["kind"]
        with _lock:
            try:
                path, lines, newline = self._load(kind, turn)
            except (OSError, UnicodeDecodeError) as exc:
                return self._reply(False, error=f"读取记忆文件失败，没有做任何修改：{exc}")
            if name == "memory_remember":
                return self._remember(kind, path, lines, newline, arguments.get("text"), arguments.get("section"), turn)
            if name == "memory_correct":
                return self._correct(kind, path, lines, newline, arguments.get("old_text"), arguments.get("new_text"), turn)
            if name == "memory_forget":
                return self._forget(kind, path, lines, newline, arguments.get("text"), turn)
        return self._reply(False, error=f"未知的记忆工具：{name}")

    def _remember(self, kind, path, lines, newline, text, section, turn):
        text = _fact(text)
        if not text or len(text) > MAX_ENTRY_CHARS:
            return self._reply(False, error=f"text 需要是 1 到 {MAX_ENTRY_CHARS} 字的一句话")
        if any((old := self._entry_text(kind, line)) is not None and old.casefold() == text.casefold() for line in lines):
            return self._reply(True, status="already_remembered")
        entry = self._format(kind, text)
        if kind == "fact":
            lines.append(entry)
        else:
            lines.insert(self._user_insert_at(lines, section), entry)
        return self._save(path, lines, newline, "remember", None, entry, turn,
                          status="saved", entry=entry, warning=self._size_warning(kind, lines))

    def _correct(self, kind, path, lines, newline, old_text, new_text, turn):
        new_text = _fact(new_text)
        if not new_text or len(new_text) > MAX_ENTRY_CHARS:
            return self._reply(False, error=f"new_text 需要是 1 到 {MAX_ENTRY_CHARS} 字的一句话")
        found = self._find(kind, lines, old_text)
        if isinstance(found, str):
            return found
        before = lines[found].strip()
        duplicate = next((line.strip() for i, line in enumerate(lines) if i != found
                          and (text := self._entry_text(kind, line)) is not None
                          and text.casefold() == new_text.casefold()), None)
        if duplicate:
            # The corrected fact already exists elsewhere: drop this one instead of creating a twin.
            lines.pop(found)
            return self._save(path, lines, newline, "merge", before, duplicate, turn,
                              status="merged", before=before, entry=duplicate)
        after = self._format(kind, new_text)
        lines[found] = after
        return self._save(path, lines, newline, "correct", before, after, turn,
                          status="corrected", before=before, entry=after)

    def _forget(self, kind, path, lines, newline, text, turn):
        found = self._find(kind, lines, text)
        if isinstance(found, str):
            return found
        before = lines.pop(found).strip()
        return self._save(path, lines, newline, "forget", before, None, turn, status="forgotten", before=before)

    @staticmethod
    def _format(kind, text):
        return f"[{datetime.now():%Y-%m-%d}] {text}" if kind == "fact" else f"- {text}"

    @staticmethod
    def _user_insert_at(lines, section):
        """Insert after the last line of the matching ## section, else under 待整理."""
        wanted = _one_line(section).casefold() if section else ""
        headers = [i for i, line in enumerate(lines) if line.startswith("## ")]
        target = next((i for i in headers if wanted and wanted in lines[i][3:].casefold()), None)
        if target is None:
            target = next((i for i in headers if lines[i].strip() == UNSORTED_SECTION), None)
        if target is None:
            if lines and lines[-1].strip():
                lines.append("")
            lines.append(UNSORTED_SECTION)
            return len(lines)
        end = next((i for i in headers if i > target), len(lines))
        while end > target + 1 and not lines[end - 1].strip():
            end -= 1
        return end

    @staticmethod
    def _size_warning(kind, lines):
        if kind == "fact" and len("\n".join(lines)) > MEMORY_SOFT_LIMIT:
            return f"长期记忆已超过 {MEMORY_SOFT_LIMIT} 字，中间部分不会再完整注入；请用 memory_correct 合并或用 memory_forget 删掉过时条目"
        return None

    # ── file I/O ─────────────────────────────────────────────────────────────
    def _memory_dir(self, turn):
        pack_id = turn.get("pack_id") or self.config.pack_manager.active_pack_id
        return Path(self.config.pack_manager.packs_dir) / pack_id / "memory"

    def _load(self, kind, turn):
        path = self._memory_dir(turn) / FILES[kind]
        if not path.exists():
            return path, [], "\n"
        raw = path.read_bytes().decode("utf-8")
        newline = "\r\n" if "\r\n" in raw else "\n"
        return path, raw.splitlines(), newline

    def _save(self, path, lines, newline, action, old_line, new_line, turn, **reply):
        """Snapshot, replace the file atomically, then append the audit record.

        Once the file is replaced the change has happened, so a failed audit append is
        reported as a warning on a successful reply rather than as a failure.
        """
        history = path.parent / ".history"
        now = datetime.now()
        try:
            history.mkdir(parents=True, exist_ok=True)
            if path.exists():
                base = f"{path.stem}-{now:%Y%m%d-%H%M%S-%f}"
                snapshot, n = history / f"{base}.txt", 1
                while snapshot.exists():  # two saves can share one clock tick on Windows
                    snapshot, n = history / f"{base}-{n}.txt", n + 1
                shutil.copy2(path, snapshot)
                for old in sorted(history.glob(f"{path.stem}-*.txt"))[:-SNAPSHOTS_KEPT]:
                    old.unlink(missing_ok=True)
            tmp = path.with_name(path.name + ".tmp")
            with open(tmp, "w", encoding="utf-8", newline="") as f:
                f.write(newline.join(lines) + newline)
            os.replace(tmp, path)
        except OSError as exc:
            return self._reply(False, error=f"写入记忆文件失败，记忆没有改变：{exc}")
        record = {"time": now.isoformat(timespec="seconds"), "file": path.name, "action": action,
                  "before": old_line, "after": new_line, "source": turn.get("source"), "question": turn.get("question")}
        try:
            with open(history / "changes.jsonl", "a", encoding="utf-8") as f:
                f.write(json.dumps(record, ensure_ascii=False) + "\n")
        except OSError as exc:
            reply["audit_warning"] = f"记忆已经保存，但修改记录写入失败：{exc}"
        return self._reply(True, **reply)

    @staticmethod
    def _reply(ok, **fields):
        return json.dumps({"ok": ok, **{k: v for k, v in fields.items() if v is not None}}, ensure_ascii=False)


def install_memory_tools(manager, config):
    """Register the memory tools on an MCPManager; they run in-process."""
    store = MemoryStore(config)
    for definition in tool_definitions():
        async def handler(arguments, tool_name=definition["function"]["name"]):
            return store.handle(tool_name, arguments)
        manager.register_local_tool(definition, handler, server="memory.local")
    return store
