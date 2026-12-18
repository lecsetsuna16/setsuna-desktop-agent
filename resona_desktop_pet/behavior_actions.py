"""Qt-side behavior triggers, idle scheduling and action chains for the desktop."""
import asyncio
import logging
import random
import threading
import time

from PySide6.QtCore import QTimer
from PySide6.QtWidgets import QApplication

log = logging.getLogger(__name__).info


class BehaviorActions:
    """Controller mixin. All timers and UI mutations remain on its Qt thread."""

    def _try_chat_trigger(self, text, source):
        if (source != "desktop" or not self.config.behavior_enabled or self.config.disable_actions
                or not self.behavior_monitor or self._pack_switch_pending or self.singing_triggers_suppressed
                or self.main_window.manual_hidden or time.time() < self._trigger_cooldown_end):
            return False
        try:
            actions = self.behavior_monitor.match_chat(text)
        except Exception:
            logging.exception("Chat trigger evaluation failed")
            return False
        if not actions:
            return False
        self._last_question_time = time.time()
        self._idle_trigger_count = 0
        self.main_window.io.edit.clear()
        self._handle_behavior_trigger(actions)
        return True

    def _handle_behavior_trigger(self, actions: list):
        if not self.config.behavior_enabled:
            return
        if self.singing_triggers_suppressed:
            self._sync_singing_trigger_guard()
            return
        if not actions or self.main_window.manual_hidden: return
        if self._pack_switch_pending: return
        if self.config.disable_actions: return
        if self.interaction_locked: return
        if self.main_window.is_processing or self.main_window.is_listening or self._voice_pending:
            return

        if self.is_busy:
            return

        if self.config.idle_trigger_enabled:
            self._halve_idle_time()

        now = time.time()
        is_debug = self.config.debug_trigger
        if is_debug:
            self._execute_actions_chain(actions)
            return
        if self.is_busy or now < self._trigger_cooldown_end:
            if not self._pending_triggers:
                self._pending_triggers.append(actions)
        else:
            self._trigger_cooldown_end = now + self.config.trigger_cooldown
            self._execute_actions_chain(actions)
    def _check_pending_triggers(self):
        if not self.config.behavior_enabled:
            self._pending_triggers.clear()
            return
        if self._voice_pending:
            return
        if self.singing_triggers_suppressed:
            self._sync_singing_trigger_guard()
            return
        now = time.time()
        if self.config.disable_actions:
            if self._pending_triggers:
                self._pending_triggers = []
            return
        if self._last_busy_state and not self.main_window.is_busy:
            self._post_busy_cooldown_end = now + self.config.post_busy_delay
        self._last_busy_state = self.main_window.is_busy
        if self._pending_triggers and not self.is_busy and now >= self._post_busy_cooldown_end and now >= self._trigger_cooldown_end:
            log("[Main] Executing pending trigger from queue.")
            trigger = self._pending_triggers.pop(0)
            self._trigger_cooldown_end = now + self.config.trigger_cooldown
            self._execute_actions_chain(trigger)


    def _check_idle_trigger(self):
        if self.singing_triggers_suppressed:
            self._last_question_time = time.time()
            return
        if not self.config.idle_trigger_enabled or self._voice_pending:
            return
        if self.is_busy:
            return
        now = time.time()
        elapsed = now - self._last_question_time
        start_delay = self.config.idle_trigger_start_delay
        if elapsed < start_delay:
            return
        probability = self.config.idle_trigger_probability
        min_triggers = self.config.idle_trigger_min_triggers
        adjusted_elapsed = elapsed - start_delay
        seconds_passed = int(adjusted_elapsed)
        if seconds_passed <= 0:
            return
        if self._idle_trigger_count < min_triggers:
            if random.random() < probability or self._idle_trigger_count < seconds_passed * probability:
                self._trigger_idle_question()
        else:
            if random.random() < probability:
                self._trigger_idle_question()

    def _trigger_idle_question(self):
        if self.singing_triggers_suppressed:
            return
        if self.is_busy:
            return
        self._idle_trigger_count += 1
        log(f"[Main] Idle trigger activated (count: {self._idle_trigger_count})")
        prompt = self.config.idle_trigger_prompt
        self._last_question_time = time.time()
        self.main_window.start_thinking()
        self._submit(self._query_llm_idle(prompt, self._conversation_generation,
                                         self.config.pack_manager.active_pack_id))

    async def _query_llm_idle(self, prompt, generation, pack_id):
        if generation != self._conversation_generation:
            return
        try:
            self.services.warm_voice()
            response = await self.llm_backend.query_idle(prompt, pack_id=pack_id)
            if generation == self._conversation_generation:
                self.llm_response_ready.emit(generation, response)
        except Exception as e:
            log(f"[Main] Idle LLM query failed: {e}")
            from resona_desktop_pet.backend.llm_backend import LLMResponse
            if generation == self._conversation_generation:
                self.llm_response_ready.emit(generation, LLMResponse(error=str(e)))

    def _halve_idle_time(self):
        elapsed = time.time() - self._last_question_time
        halved = elapsed / 2
        self._last_question_time = time.time() - halved
        log(f"[Main] Idle time halved: {elapsed:.1f}s -> {halved:.1f}s (remaining)")

    def _cancel_action_chain(self):
        self._voice_turn += 1
        self._voice_pending = False
        self._stream_turn = self._pending_audio_reply = None
        self._chain_cancelled = True
        self._is_chain_executing = False
        self._drop_tts_results = True
        self._current_sequence = []
        self._current_sequence_idx = 0
        self._pending_triggers = []
        if self._current_chain_callback:
            if self._action_chain_playback_connected:
                try: self.audio_player.playback_finished.disconnect(self._current_chain_callback)
                except: pass
                self._action_chain_playback_connected = False
        self._current_chain_callback = None
        try:
            self.audio_player.stop()
        except Exception:
            pass
        try:
            self.main_window.set_speaking(False)
            self.main_window.finish_processing()
        except Exception:
            pass
        try:
            self._busy_watchdog.stop()
        except Exception:
            pass
    def _execute_actions_chain(self, actions):
        if self.singing_triggers_suppressed:
            return
        if self.config.disable_actions:
            return
        if self.config.action_bring_to_front and not self.config.always_on_top:
            self.main_window.manual_show()

        self._is_chain_executing = True
        self._chain_cancelled = False
        self._current_sequence = actions
        self._current_sequence_idx = 0

        self._current_chain_callback = None

        def execute_next():
            if self._current_chain_callback is not execute_next or not self.config.behavior_enabled:
                return
            if self.singing_triggers_suppressed:
                self._cancel_action_chain()
                return
            if self._chain_cancelled:
                return
            if self.config.disable_actions:
                self._chain_cancelled = True
                self._is_chain_executing = False
                return
            if self._current_sequence_idx >= len(self._current_sequence):
                if self._current_chain_callback and self._action_chain_playback_connected:
                    try: self.audio_player.playback_finished.disconnect(self._current_chain_callback)
                    except: pass
                    self._action_chain_playback_connected = False
                self._current_chain_callback = None
                self._is_chain_executing = False
                return

            action = self._current_sequence[self._current_sequence_idx]
            self._current_sequence_idx += 1

            if action.get("type") == "random_group":
                branches = action.get("branches", [])
                if branches:
                    selected = random.choices(branches, weights=[b.get("weight", 1.0) for b in branches])[0]
                    self._current_sequence = selected.get("actions", []) + self._current_sequence[self._current_sequence_idx:]
                    self._current_sequence_idx = 0
                execute_next()
                return

            if action.get("type") == "delay":

                try:
                    sec_val = action.get("sec", 1.0)

                    sec = float(sec_val) if sec_val is not None else 1.0

                    sec = max(0.0, min(sec, 300.0))
                    delay_ms = int(sec * 1000)
                    QTimer.singleShot(delay_ms, execute_next)
                except (ValueError, TypeError, OverflowError) as e:
                    log(f"[Main] Delay action 参数错误: {action.get('sec')}, 错误: {e}")

                    execute_next()
                return

            if action.get("type") == "speak":
                if not self._action_chain_playback_connected:
                    self.audio_player.playback_finished.connect(execute_next)
                    self._action_chain_playback_connected = True
                self._trigger_voice_response(action.get("text", ""), action.get("emotion", "<E:smile>"), action.get("voice_file"), is_behavior=True)
                if self._current_chain_callback is not execute_next:
                    return
                if not self.main_window.is_speaking:
                    # Text-only rules and missing event files never emit EndOfMedia.
                    self.audio_player.playback_finished.disconnect(execute_next)
                    self._action_chain_playback_connected = False
                    QTimer.singleShot(max(1, self.main_window.text_display_timer.remainingTime()), execute_next)
                return

            self._execute_single_action(action)
            execute_next()

        self._current_chain_callback = execute_next
        execute_next()
    def _unlock_interaction(self):
        self.interaction_locked = False
        self.main_window.set_hard_lock(False)
        self.main_window.manual_show()
    def _execute_single_action(self, action):
        atype = action.get("type")
        mw = self.main_window
        if atype == "move_to":
            pos = action.get("pos", "bottom_right")
            screen = QApplication.primaryScreen().availableGeometry()
            if pos == "top_left": mw.move(20, 20)
            elif pos == "bottom_right": mw.move(screen.width() - mw.width() - 20, screen.height() - mw.height() - 20)
        elif atype == "fade_out":
            mw.fade_to(action.get("opacity", 0.3))
            mw.set_fade_recovery(action.get("hover_recovery", 0.0))
            fade_sec = action.get("sec")
            if fade_sec:
                try:
                    sec = float(fade_sec)
                    sec = max(0.0, min(sec, 300.0))
                    QTimer.singleShot(int(sec * 1000), lambda: mw.fade_to(1.0))
                except (ValueError, TypeError, OverflowError):
                    pass
        elif atype == "lock_interaction":
            duration = action.get("sec", 0.0)
            try:
                dur = float(duration) if duration is not None else 0.0
                dur = max(0.0, min(dur, 300.0))
                if dur > 0:
                    self.interaction_locked = True
                    mw.set_hard_lock(True, highlight=True)
                    QTimer.singleShot(int(dur * 1000), self._unlock_interaction)
            except (ValueError, TypeError, OverflowError):
                pass
        elif atype == "physics_add_directional_acceleration":
            if mw.physics_bridge:
                engine = mw.physics_bridge.engine
                try:
                    direction = int(action.get("direction", 1))
                except (ValueError, TypeError):
                    direction = 1
                try:
                    magnitude = float(action.get("magnitude", 0.0))
                except (ValueError, TypeError):
                    magnitude = 0.0
                direction = max(1, min(direction, 8))
                dirs = [
                    (1, 0),
                    (1, -1),
                    (0, -1),
                    (-1, -1),
                    (-1, 0),
                    (-1, 1),
                    (0, 1),
                    (1, 1)
                ]
                dx, dy = dirs[direction - 1]
                engine.accel_x += dx * magnitude
                engine.accel_y += dy * magnitude
                engine.accel_enabled = True
        elif atype == "physics_disable_temporarily":
            if mw.physics_bridge:
                try:
                    sec = float(action.get("sec", 1.0))
                except (ValueError, TypeError):
                    sec = 1.0
                sec = max(0.0, min(sec, 300.0))
                mw.physics_bridge.set_enabled(False)
                QTimer.singleShot(int(sec * 1000), lambda: mw.physics_bridge.set_enabled(True))
        elif atype == "physics_multiply_forces":
            if mw.physics_bridge:
                engine = mw.physics_bridge.engine
                try:
                    multiplier = float(action.get("multiplier", 1.0))
                except (ValueError, TypeError):
                    multiplier = 1.0
                try:
                    sec = float(action.get("sec", 1.0))
                except (ValueError, TypeError):
                    sec = 1.0
                sec = max(0.0, min(sec, 300.0))
                mw._physics_force_token += 1
                token = mw._physics_force_token
                mw._physics_force_restore = (engine.gravity, engine.accel_x, engine.accel_y)
                engine.gravity *= multiplier
                engine.accel_x *= multiplier
                engine.accel_y *= multiplier
                def restore():
                    if getattr(mw, "_physics_force_token", 0) == token and mw.physics_bridge:
                        restore_vals = getattr(mw, "_physics_force_restore", None)
                        if restore_vals:
                            engine.gravity, engine.accel_x, engine.accel_y = restore_vals
                QTimer.singleShot(int(sec * 1000), restore)
        elif atype == "exit_app":
            log("[Main] Exit action triggered.")
            self.force_exit()
        else:
            if self.config.plugins_enabled:
                pm = self.config.pack_manager
                if atype in pm.plugin_action_map:
                    pid = pm.plugin_action_map[atype]
                    module = pm.loaded_plugins.get(pid)
                    if module:
                        log(f"[Main] Forwarding action '{atype}' to plugin '{pid}'")
                        params = action.get("params", [])
                        threading.Thread(target=module.execute_action, args=(atype, params), daemon=True).start()
