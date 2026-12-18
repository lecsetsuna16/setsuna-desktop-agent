"""Persistent reminder queue, independent of the desktop conversation."""
import asyncio
import json
import logging
from pathlib import Path
import random
import time

from PySide6.QtCore import QObject, QTimer
from .web_server import session_manager

log = logging.getLogger(__name__).info


class TimerScheduler(QObject):
    def __init__(self, controller):
        super().__init__(controller)
        self.controller = controller
        self.config = controller.config
        self.project_root = controller.project_root
        self.enabled = self.config.timer_enabled
        self.poll_interval = max(0.1, float(self.config.timer_poll_interval))
        self.inbox_path = self._resolve_path(self.config.timer_inbox_file)
        self.tasks_path = self._resolve_path(self.config.timer_tasks_file)
        self.pre_synthesize = self.config.timer_pre_synthesize and self.config.sovits_enabled
        self.tts_idle_sec = max(0.0, float(self.config.timer_tts_idle_sec))
        self.trigger_delay = max(0.0, float(self.config.timer_trigger_delay))
        self._synth_inflight_id = None
        self._synth_inflight_started_at = None
        self._synth_inflight_last_log_at = None
        self._last_busy = False
        self._busy_released_at = None
        self._timer = QTimer(self)
        self._timer.timeout.connect(self._tick)
        if self.enabled:
            self._timer.start(int(self.poll_interval * 1000))

    def refresh_config(self):
        self.enabled = self.config.timer_enabled
        self.poll_interval = max(0.1, float(self.config.timer_poll_interval))
        self.pre_synthesize = self.config.timer_pre_synthesize and self.config.sovits_enabled
        self.tts_idle_sec = max(0.0, float(self.config.timer_tts_idle_sec))
        self.trigger_delay = max(0.0, float(self.config.timer_trigger_delay))
        self.inbox_path = self._resolve_path(self.config.timer_inbox_file)
        self.tasks_path = self._resolve_path(self.config.timer_tasks_file)
        if self.enabled:
            if not self._timer.isActive():
                self._timer.start(int(self.poll_interval * 1000))
        else:
            self._timer.stop()

    def reset(self):
        self._synth_inflight_id = None
        self._synth_inflight_started_at = None
        self._synth_inflight_last_log_at = None
        self._last_busy = False
        self._busy_released_at = None
        # Called before switching characters. Bind pending unclaimed reminders
        # to the outgoing character, including inbox items not yet polled.
        outgoing = self.config.pack_manager.active_pack_id
        for path in (self.inbox_path, self.tasks_path):
            items = self._load_json(path)
            changed = False
            for item in items:
                if isinstance(item, dict) and not item.get("pack_id"):
                    item["pack_id"] = outgoing
                    changed = True
            if changed:
                self._write_json(path, items)

    def _resolve_path(self, value: str) -> Path:
        path = Path(value)
        if not path.is_absolute():
            path = self.project_root / path
        return path

    def _load_json(self, path: Path) -> list:
        if not path.exists():
            return []
        try:
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, list):
                return data
        except Exception as e:
            log(f"[Timer] Failed to read {path}: {e}")
        return []

    def _write_json(self, path: Path, data: list):
        try:
            if path.parent and not path.parent.exists():
                path.parent.mkdir(parents=True, exist_ok=True)
            with open(path, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
        except Exception as e:
            log(f"[Timer] Failed to write {path}: {e}")

    def _normalize_task(self, entry: dict, now: float) -> dict:
        task_id = entry.get("id") or f"timer_{int(now * 1000)}_{random.randint(1000, 9999)}"
        delay_val = entry.get("time", entry.get("delay", entry.get("delay_sec", 0)))
        try:
            delay_sec = float(delay_val)
        except (TypeError, ValueError):
            delay_sec = 0.0
        due_at = entry.get("due_at")
        if due_at is None:
            due_at = now + max(0.0, delay_sec)
        try:
            due_at = float(due_at)
        except (TypeError, ValueError):
            due_at = now
        active_pack_id = getattr(self.config.pack_manager, "active_pack_id", "") or "default"
        return {
            "id": task_id,
            "created_at": float(entry.get("created_at", now)),
            "due_at": due_at,
            "emotion": entry.get("emotion", "<E:smile>"),
            "text_display": entry.get("text_display", ""),
            "text_tts": entry.get("text_tts", ""),
            "audio_path": entry.get("audio_path", ""),
            "status": entry.get("status", "pending"),
            "pack_id": entry.get("pack_id") or active_pack_id
        }

    def _tts_idle(self, now: float) -> bool:
        return (now - self.controller._tts_activity_at) >= self.tts_idle_sec

    def _ready_to_trigger(self, now: float) -> bool:
        if self._busy_released_at is None:
            return True
        return now >= self._busy_released_at + self.trigger_delay

    def _tick(self):
        if not self.enabled:
            return
        now = time.time()
        window = self.controller.main_window
        busy = (window.is_busy or getattr(window, "is_displaying_text", False)
                or getattr(self.controller, "is_busy", False)
                or getattr(self.controller, "_voice_pending", False))
        if self._last_busy and not busy:
            self._busy_released_at = now
        self._last_busy = busy

        tasks = self._load_json(self.tasks_path)
        inbox = self._load_json(self.inbox_path)
        if inbox:
            for entry in inbox:
                if isinstance(entry, dict):
                    tasks.append(self._normalize_task(entry, now))
            self._write_json(self.inbox_path, [])

        def deadline(item):
            try:
                return float(item.get("due_at", now))
            except (TypeError, ValueError):
                return now

        tasks.sort(key=deadline)  # stable FIFO for equal deadlines
        if self.pre_synthesize and not busy and self._tts_idle(now) and self._synth_inflight_id is None:
            for task in tasks:
                if (task.get("status") in ["pending", "ready"] and not task.get("audio_path")
                        and not task.get("speech_failed")):
                    try:
                        if float(task.get("due_at", now)) - now > 120:
                            continue
                    except (TypeError, ValueError):
                        pass
                    task_pack_id = task.get("pack_id") or getattr(self.config.pack_manager, "active_pack_id", "") or "default"
                    if task_pack_id != getattr(self.config.pack_manager, "active_pack_id", ""):
                        continue
                    log(f"[Timer] Pre-synthesize queued. id={task.get('id')} due_at={task.get('due_at')}")
                    self._start_synthesize(task)
                    break

        updated = False
        kept = []
        for task in tasks:
            status = task.get("status", "pending")
            if status in ["done", "failed"]:
                updated = True
                continue
            if task.get("pack_id") and task["pack_id"] != self.config.pack_manager.active_pack_id:
                kept.append(task)
                continue
            due_at = deadline(task)

            if now < due_at or busy or not self._ready_to_trigger(now):
                kept.append(task)
                continue

            # Reserve the display even while the first item awaits synthesis.
            # Keep every later item on disk until its own display turn.
            busy = True
            if self._trigger_task(task):
                if not task.get("broadcasted"):
                    task_copy = task.copy()
                    task_pack_id = task_copy.get("pack_id") or getattr(self.config.pack_manager, "active_pack_id", "") or "default"
                    if task_copy.get("audio_path"):
                        try:
                            audio_p = Path(task_copy["audio_path"])
                            temp_dir = self.project_root / "TEMP"
                            if temp_dir in audio_p.parents:
                                task_copy["audio_url"] = f"/temp/{audio_p.name}"
                        except:
                            pass
                    if task_copy.get("emotion"):
                        try:
                            rel_path = self.config.pack_manager.resolve_sprite_path(
                                task_pack_id,
                                self.config.default_outfit,
                                task_copy.get("emotion")
                            )
                            if rel_path:
                                task_copy["image_url"] = f"/packs/{rel_path}"
                        except:
                            pass

                    asyncio.run_coroutine_threadsafe(
                        session_manager.broadcast_to_pack(task.get("pack_id", "default"), {
                            "type": "timer_event",
                            "task": task_copy,
                            "trigger_at": due_at
                        }),
                        self.controller._loop
                    )


                updated = True
            else:
                if status != "ready":
                    task["status"] = "ready"
                    task.setdefault("ready_since", now)
                    updated = True
                kept.append(task)

        if inbox or updated:
            self._write_json(self.tasks_path, kept)

    def _trigger_task(self, task: dict) -> bool:
        task_pack_id = task.get("pack_id") or getattr(self.config.pack_manager, "active_pack_id", "") or "default"
        active_pack_id = getattr(self.config.pack_manager, "active_pack_id", "") or "default"
        if task_pack_id != active_pack_id:
            log(f"[Timer] Task skipped due to inactive pack. id={task.get('id')} task_pack={task_pack_id} active_pack={active_pack_id}")
            return True
        text = task.get("text_display", "")
        emotion = task.get("emotion", "<E:smile>")
        task_id = task.get("id")
        audio_path = task.get("audio_path")
        if audio_path:
            path = Path(audio_path)
            if path.exists():
                log(f"[Timer] Playing pre-synth audio. id={task_id} path={path}")
                self.controller._trigger_voice_response(text, emotion, voice_file=str(path), is_behavior=False)
                return True
            log(f"[Timer] Audio path missing. id={task_id} path={path}")
        timed_out = False
        if self.pre_synthesize and not task.get("speech_failed"):
            if self._synth_inflight_id is not None:
                if task_id and self._synth_inflight_id == task_id:
                    now = time.time()
                    started_at = self._synth_inflight_started_at or now
                    timeout_sec = max(5.0, float(self.config.sovits_timeout) + 5.0)
                    elapsed = now - started_at
                    if elapsed >= timeout_sec:
                        log(f"[Timer] Synth timeout, falling back to text. id={task_id} waited={elapsed:.1f}s")
                        self._synth_inflight_id = None
                        self._synth_inflight_started_at = None
                        self._synth_inflight_last_log_at = None
                        timed_out = True
                    else:
                        last_log_at = self._synth_inflight_last_log_at or 0.0
                        if now - last_log_at >= 5.0:
                            log(f"[Timer] Awaiting synth result. id={task_id} waited={elapsed:.1f}s")
                            self._synth_inflight_last_log_at = now
                        return False
                if self._synth_inflight_id is not None:
                    log(f"[Timer] Synth busy with another task. id={task_id} inflight={self._synth_inflight_id}")
                    return False
            if not timed_out and self._tts_idle(time.time()) and not self.controller.main_window.is_busy:
                log(f"[Timer] Trigger requests synth. id={task_id}")
                self._start_synthesize(task)
                return False
        self.controller.main_window.show_behavior_response_with_timeout(text, emotion)
        log(f"[Timer] Trigger fell back to text. id={task_id}")
        return True

    async def _synthesize_task(self, task: dict):
        self.controller._mark_tts_activity()
        text = task.get("text_tts") or task.get("text_display") or ""
        emotion = task.get("emotion", "<E:smile>")
        pack_id = task.get("pack_id") or getattr(self.config.pack_manager, "active_pack_id", "") or "default"
        result = await self.controller.services.synthesize(text, emotion, pack_id=pack_id)
        return result

    def _start_synthesize(self, task: dict):
        task_id = task.get("id")
        if not task_id:
            return
        self._synth_inflight_id = task_id
        self._synth_inflight_started_at = time.time()
        self._synth_inflight_last_log_at = self._synth_inflight_started_at
        log(f"[Timer] Synth start. id={task_id} text_tts_len={len(task.get('text_tts') or '')}")
        self.controller._mark_tts_activity()
        future = asyncio.run_coroutine_threadsafe(self._synthesize_task(task), self.controller._loop)
        def _done(fut):
            QTimer.singleShot(0, self, lambda: self._on_synthesize_done(task_id, fut))
        future.add_done_callback(_done)

    def _on_synthesize_done(self, task_id: str, future):
        if task_id != self._synth_inflight_id:
            return
        self._synth_inflight_id = None
        self._synth_inflight_started_at = None
        self._synth_inflight_last_log_at = None
        error = None
        result = None
        try:
            result = future.result()
        except Exception as e:
            error = str(e)
        tasks = self._load_json(self.tasks_path)
        updated = False
        for task in tasks:
            if task.get("id") != task_id:
                continue
            if result and getattr(result, "audio_path", None):
                task["audio_path"] = result.audio_path
                if getattr(result, "duration", None):
                    task["audio_duration"] = float(result.duration)
                    task["duration"] = float(result.duration)
                task["status"] = task.get("status", "pending")
                log(f"[Timer] Synth done. id={task_id} path={result.audio_path}")
            else:
                # A missing voice service must not discard the reminder.
                task["speech_failed"] = True
                task["error"] = error or getattr(result, "error", "unknown_error")
                log(f"[Timer] Synth failed. id={task_id} error={task.get('error')}")
            updated = True
            break
        if updated:
            self._write_json(self.tasks_path, tasks)
