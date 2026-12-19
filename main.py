import sys
import os
from pathlib import Path
project_root = Path(__file__).parent.absolute()
if str(project_root) not in sys.path:
    sys.path.insert(0, str(project_root))
import asyncio
import threading
import traceback
import ctypes
import json
import time
from datetime import datetime
from typing import Optional
from PySide6.QtCore import QObject, Signal, QTimer, Qt, QMetaObject
from PySide6.QtWidgets import QApplication
QApplication.setAttribute(Qt.ApplicationAttribute.AA_ShareOpenGLContexts)
from resona_desktop_pet.live2d import laugh_hold
from resona_desktop_pet.live2d.protocol import live2d_settings
from resona_desktop_pet.config import ConfigManager
from resona_desktop_pet.backend import LLMBackend
from resona_desktop_pet.backend.services import RuntimeServices
from resona_desktop_pet.audio_player import AudioPlayer
from resona_desktop_pet.behavior_actions import BehaviorActions
from resona_desktop_pet.timers import TimerScheduler
from resona_desktop_pet.ui.luna.main_window import MainWindow
from resona_desktop_pet.ui.tray_icon import TrayIcon
from resona_desktop_pet.cleanup_manager import cleanup_manager
from resona_desktop_pet.logging_utils import write_diagnostic, prune_session_logs, set_content_logging, loggable
log_dir = project_root / "logs"
log_dir.mkdir(exist_ok=True)
timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
log_file = log_dir / f"app_{timestamp}.log"
sovits_log_file = log_dir / f"sovits_{timestamp}.log"
llm_log_file = log_dir / f"llm_{timestamp}.log"
import logging


def exception_hook(exctype, value, tb):
    traceback.print_exception(exctype, value, tb)
    logging.error("Uncaught exception:", exc_info=(exctype, value, tb))

sys.excepthook = exception_hook
class TeeLogger:
    def __init__(self, filename, terminal):
        self.terminal = terminal
        self.filename = filename
    def write(self, message):
        if self.terminal is not None:
            self.terminal.write(message)
        write_diagnostic(self.filename, message)
        return len(message)
    def flush(self):
        if self.terminal is not None:
            self.terminal.flush()
    def isatty(self):
        return getattr(self.terminal, 'isatty', lambda: False)()
def log(message):
    logging.info(message)


class ApplicationController(QObject, BehaviorActions):
    llm_response_ready = Signal(int, object)
    tts_ready = Signal(object)
    tts_pcm = Signal(object)
    stt_result_ready = Signal(int, object)
    stt_capture_ready = Signal(int)
    request_stt_start = Signal()
    request_global_show = Signal()
    llm_activity = Signal()
    settings_updated = Signal()
    external_query_signal = Signal(str)
    def __init__(self, sovits_log_path: Optional[Path] = None):
        super().__init__()
        self.config = ConfigManager(str(project_root / "config.cfg"))
        self.project_root = Path(self.config.config_path).parent
        set_content_logging(self.config.log_conversation)
        pm = self.config.pack_manager
        log(f"[Debug] PackManager Active ID: {pm.active_pack_id}")
        
        from importlib.util import find_spec
        if self.config.html_enabled or self.config.external_ws_enabled:
            if (find_spec("resona_desktop_pet.web_server.server") and find_spec("fastapi")
                    and find_spec("uvicorn") and find_spec("websockets")):
                if self.config.html_enabled:
                    QTimer.singleShot(3000, self._start_web_server)
                if self.config.external_ws_enabled:
                    QTimer.singleShot(4000, self._start_external_ws_server)
            else:
                log("[Main] Web package unavailable, skipping web services.")

        log(f"[Debug] PackManager Data Loaded: {bool(pm.pack_data)}")

        pm.load_plugins(self.config.plugins_enabled)

        if pm.pack_data:
            log(f"[Debug] Character Name from Pack: {pm.get_info('character', {}).get('name')}")
        else:
            log("[Debug] CRITICAL: Pack data is empty! Check pack.json path and ID.")
        self._cleanup_temp_dir()
        self._tts_activity_at = time.time()

        # A copied config may refer to modules not present in this installation.
        self.config.tts_unavailable = not (
            find_spec("resona_desktop_pet.backend.tts_backend")
            and find_spec("resona_desktop_pet.backend.sovits_manager")
            and find_spec("PySide6.QtMultimedia") and find_spec("soundfile"))
        self.config.stt_unavailable = not (
            find_spec("resona_desktop_pet.backend.stt_backend")
            and find_spec("sherpa_onnx") and find_spec("sounddevice"))
        self.gpu_vendor = "Unknown"
        self.can_monitor_gpu = False
        self._voice_turn = 0
        self._stream_turn = None
        self._voice_pending = False
        self._conversation_generation = 0
        self._recording_pending = False
        self._last_llm_response = None
        self._trigger_cooldown_end = 0
        self._post_busy_cooldown_end = 0
        self._last_busy_state = False
        self._pending_triggers = []
        self._is_chain_executing = False
        self._chain_cancelled = False
        self._current_sequence = []
        self._current_sequence_idx = 0
        self._current_chain_callback = None
        self._action_chain_playback_connected = False
        self._drop_tts_results = False
        self.current_weather = {}
        self.interaction_locked = False
        self._cleanup_started = False
        self._cleanup_finished = threading.Event()
        self._settings_dialog = None
        self.state = self._load_state()
        self.services = RuntimeServices(self.config, sovits_log_path)
        self.mcp_manager = self.services.tools
        self.llm_backend = LLMBackend(self.config, log_path=llm_log_file, mcp_manager=self.mcp_manager)
        
        self._current_watchdog_interval = 300000
        self.llm_backend.set_on_activity_callback(self.llm_activity.emit)
        
        self._loop = asyncio.new_event_loop()
        self._loop_thread = threading.Thread(target=self._run_loop, daemon=True)
        self._loop_thread.start()
        self.audio_player = AudioPlayer(self)
        self.audio_player.playback_finished.connect(self._on_audio_finished)
        self.main_window = MainWindow(self.config)
        self.main_window.controller = self
        self._pending_audio_reply = None
        self._reply_voice_text = ""
        self._laugh_hold_id = 0
        self.audio_player.playback_started.connect(self._on_audio_started)
        self.audio_player.playback_failed.connect(self._on_audio_failed)
        self._music = self.live2d_lipsync = None
        self.main_window.character.renderer_changed.connect(self._sync_renderer)
        self._sync_renderer()
        self.timer_scheduler = TimerScheduler(self)

        self.tray_icon = TrayIcon(self.main_window)
        self.tray_icon.add_menu_action("Replay Last Response", self._replay_last_response)
        self.tray_icon.show()

        self.debug_panel = None
        if self.config.debug_panel:
            try:
                from resona_desktop_pet.ui.debug_panel import DebugPanel
                self.debug_panel = DebugPanel(self.config.pack_manager, self.config)
                self.debug_panel.request_manual_response.connect(self.handle_manual_debug_response)
                QTimer.singleShot(1000, lambda: self._add_debug_to_tray())
            except Exception as e:
                log(f"[Main] Failed to initialize DebugPanel: {e}")

        self.main_window.stats["total_clicks"] = self.state.get("total_clicks", 0)
        self.behavior_monitor = None
        self._sync_behavior_monitor(startup=True)
        self._mocker_process = None
        if self.config.debug_trigger:
            import subprocess
            mocker_script = self.project_root / "tools" / "sensor_mocker.py"
            log(f"[Debug] debugtrigger is ENABLED. Starting sensor mocker: {mocker_script}")
            self._mocker_process = subprocess.Popen([sys.executable, str(mocker_script)], cwd=str(self.project_root))
        self.main_window.pack_changed.connect(self._handle_pack_change)
        self.main_window._pack_change_handler_connected = True
        log("[PackSwitch] pack_changed signal connected")
        self.settings_updated.connect(self._on_settings_saved, Qt.QueuedConnection)
        self.main_window.request_query.connect(self._handle_user_query)
        self.external_query_signal.connect(self._handle_external_query)
        self.main_window.replay_requested.connect(self._replay_last_response)
        self.main_window.settings_requested.connect(self._show_settings)
        self.llm_response_ready.connect(self._handle_llm_response)
        self.tts_ready.connect(self._handle_tts_ready)
        self.tts_pcm.connect(self._handle_tts_pcm)
        self.stt_result_ready.connect(self._handle_stt_result)
        self.stt_capture_ready.connect(self._on_capture_ready)
        self.request_stt_start.connect(self._handle_stt_request)
        self.request_global_show.connect(self.main_window.manual_show)
        self._trigger_check_timer = QTimer()
        self._trigger_check_timer.timeout.connect(self._check_pending_triggers)
        self._trigger_check_timer.start(1000)
        self._busy_watchdog = QTimer()
        self._busy_watchdog.setSingleShot(True)
        self._busy_watchdog.timeout.connect(self._force_unlock)
        self.llm_activity.connect(self._reset_busy_watchdog_from_activity)
        self._pack_switch_pending = False
        self._last_question_time = time.time()
        self._idle_trigger_count = 0
        self._idle_trigger_timer = QTimer()
        self._idle_trigger_timer.timeout.connect(self._check_idle_trigger)
        if self.config.idle_trigger_enabled:
            self._idle_trigger_timer.start(1000)
        QTimer.singleShot(2000, self._check_startup_events)
        QTimer.singleShot(1000, self._init_hotkeys)
        QTimer.singleShot(0, self.main_window.manual_show)
        QTimer.singleShot(0, lambda: self._submit(self._start_services()))
    @property
    def is_busy(self) -> bool:
        return self._is_chain_executing or self.main_window.is_busy or self.interaction_locked
    @property
    def singing_triggers_suppressed(self) -> bool:
        character = self.main_window.character
        music = character.local_music
        if music.trigger_suppressed or music.pending:
            return True
        canvas = character._live2d
        singing = (canvas.snapshot.get("singing") or {}) if canvas is not None else {}
        return bool(singing.get("active", False))

    def _sync_singing_trigger_guard(self):
        if self.singing_triggers_suppressed:
            self._pending_triggers.clear()
            self._last_question_time = time.time()
            if self._is_chain_executing:
                self._cancel_action_chain()

    def _submit(self, job):
        future = asyncio.run_coroutine_threadsafe(job, self._loop)
        def report(done):
            if not done.cancelled() and done.exception():
                error = done.exception()
                logging.error("Background service failed", exc_info=(type(error), error, error.__traceback__))
        future.add_done_callback(report)
        return future

    async def _start_services(self):
        if self.config.behavior_enabled or (self.config.sovits_enabled and self.config.sovits_device == "cuda"):
            await asyncio.to_thread(self._detect_gpu)
        await self.services.configure()

    def _detect_gpu(self):
        try:
            import subprocess
            log("[Main] GPU detection starting (using pnputil)...")
            output = ""
            try:
                result = subprocess.run(
                    ['pnputil', '/enum-devices', '/class', 'Display'],
                    creationflags=subprocess.CREATE_NO_WINDOW if sys.platform == 'win32' else 0,
                    stderr=subprocess.STDOUT,
                    stdout=subprocess.PIPE,
                    timeout=2
                )
                raw_out = result.stdout
                try:
                    output = raw_out.decode("utf-8")
                except UnicodeDecodeError:
                    output = raw_out.decode("gbk", errors="ignore")
            except subprocess.TimeoutExpired:
                log("[Main] GPU detection timed out on pnputil.")
            except Exception as ps_e:
                if not output.strip():
                    log(f"[Main] GPU detection failed (pnputil): {ps_e}")

            output_up = output.upper()
            has_nvidia = "NVIDIA" in output_up
            has_amd = "AMD" in output_up or "RADEON" in output_up

            if has_nvidia:
                self.gpu_vendor = "NVIDIA"
                self.can_monitor_gpu = True
                log("[Main] NVIDIA GPU detected. GPU monitoring enabled.")
                if has_amd:
                    log("[Main] Hybrid GPU system (NVIDIA + AMD) detected. Monitoring NVIDIA dGPU.")
            elif has_amd:
                self.gpu_vendor = "AMD"
                self.can_monitor_gpu = False
                log("[Main] AMD GPU detected (No NVIDIA dGPU). Disabling GPU monitoring to prevent crashes.")
                if self.config.sovits_device == "cuda":
                    log("[Main] AMD GPU detected but SoVITS device is 'cuda'. Forcing to 'cpu' for compatibility.")
                    self.config.set("SoVITS", "device", "cpu")
            else:
                log("[Main] No known discrete GPU detected (Intel or Unknown). GPU monitoring disabled.")
                self.can_monitor_gpu = False
        except Exception as e:
            log(f"[Main] GPU detection skipped or failed: {e}")

    def _sync_renderer(self):
        character = self.main_window.character
        self.mcp_manager.remove_local_tools("live2d.local")
        if character.local_music is not self._music:
            self._music = character.local_music
            self._music.changed.connect(self._sync_singing_trigger_guard)
        if not character.live2d_enabled:
            if self.live2d_lipsync is not None:
                self.live2d_lipsync.timer.stop()
                self.audio_player.ensure_player().setAudioBufferOutput(None)
                self.live2d_lipsync.deleteLater()
                self.live2d_lipsync = None
            return
        from resona_desktop_pet.live2d.tools import install_live2d_tools
        install_live2d_tools(self.mcp_manager, character)
        if self.live2d_lipsync is None:
            from resona_desktop_pet.live2d.audio import AudioLipSync
            self.live2d_lipsync = AudioLipSync(self.audio_player.ensure_player(), self)
            self.live2d_lipsync.level.connect(character.set_live2d_audio)
            self.audio_player.stream_pcm.connect(self.live2d_lipsync.feed_stream)

    def _init_hotkeys(self):
        try:
            import keyboard
            g_hotkey = self.config.global_show_hotkey
            log(f"[Main] Registering global show hotkey: {g_hotkey}")
            keyboard.add_hotkey(g_hotkey, lambda: self.request_global_show.emit())
        except Exception as e:
            log(f"[Main] Failed to register global show hotkey: {e}")

        self.services.configure_input(self.request_stt_start.emit)

    def _add_debug_to_tray(self):
        try:
            from resona_desktop_pet.ui.tray_icon import TrayIcon
            if hasattr(self, 'tray_icon'):
                self.tray_icon.add_menu_action("Dev Control Panel", self.debug_panel.show)
        except Exception as e:
            log(f"[Main] Tray integration for debug panel failed: {e}")

    def handle_manual_debug_response(self, data):
        response = data["response"]
        setattr(response, 'tts_lang', data.get("tts_lang", "ja"))

        log(f"[DebugPanel] Manual response received: {response.emotion} | {loggable(response.text_display)}")

        self.main_window.start_thinking()

        generation = self._conversation_generation
        QTimer.singleShot(1500, lambda: self.llm_response_ready.emit(generation, response))

    def _force_unlock(self):
        if self.is_busy:
            log("[Watchdog] BUSY state timeout! Force unlocking to prevent freeze.")
            self._cancel_action_chain()

    def _reset_busy_watchdog_from_activity(self):
        if self._busy_watchdog.isActive():
            self._busy_watchdog.start(self._current_watchdog_interval)
    def _mark_tts_activity(self):
        self._tts_activity_at = time.time()

    def _handle_external_query(self, text: str):
        # ExternalAPI clients are not the person at the desktop: no tools, no memory writes.
        self._handle_user_query(text, source="external_ws")

    def _handle_user_query(self, text: str, source: str = "desktop"):
        print(f"[Main] _handle_user_query called with: '{loggable(text)}' (thread: {threading.current_thread().name})")
        log(f"[Main] _handle_user_query called with: '{loggable(text)}' (thread: {threading.current_thread().name})")
        if not text.strip(): return

        if self.is_busy:
            log(f"[Main] Program is busy, ignoring user query: {loggable(text)}")
            return
            
        self._voice_turn += 1
        self._voice_pending = False
        self._drop_tts_results = False
        log(f"[Main] User query received: {loggable(text)}")
        if self._try_chat_trigger(text, source):
            return
        if self.config.llm_mode == "cloud" and not self.config.get_llm_config()["api_key"].strip():
            self.main_window.show_behavior_response_with_timeout("请先在设置的 LLM 页填写 API Key，或配置本地模型。", "<E:smile>")
            return
        self._last_question_time = time.time()
        self._idle_trigger_count = 0
        self._current_watchdog_interval = 300000
        self._busy_watchdog.start(self._current_watchdog_interval)
        self.main_window.start_thinking()
        self._submit(self._query_llm(text, source, self._conversation_generation,
                                     self.config.pack_manager.active_pack_id))

    async def _query_llm(self, text, source, generation, pack_id):
        if generation != self._conversation_generation:
            return
        try:
            self.services.warm_voice()
            response = await self.llm_backend.query(text, pack_id=pack_id, source=source)
            if generation == self._conversation_generation:
                self.llm_response_ready.emit(generation, response)
        except Exception as e:
            log(f"[Main] LLM query failed: {type(e).__name__}: {loggable(e)}")
            from resona_desktop_pet.backend.llm_backend import LLMResponse
            if generation == self._conversation_generation:
                self.llm_response_ready.emit(generation, LLMResponse(error=str(e)))

    def _handle_llm_response(self, generation, response):
        if generation != self._conversation_generation:
            return
        self._last_llm_response = response
        log(f"[Main] LLM response returned. Error={loggable(response.error) if response.error else None}")
        
        self._current_watchdog_interval = (self.config.sovits_timeout + 15) * 1000
        if self._busy_watchdog.isActive():
            self._busy_watchdog.start(self._current_watchdog_interval)

        if response.error:
            self._show_error_response("llm_generic_error", response.error)
            return
        self._current_text = response.text_display
        self._current_emotion = response.emotion
        self.main_window.prepare_response(response.emotion)
        tts_lang_for_trigger = getattr(response, 'tts_lang', None)
        self._trigger_voice_response(
            response.text_display,
            response.emotion,
            None,
            tts_text=response.text_tts,
            tts_lang=tts_lang_for_trigger,
            skip_tts=getattr(response, "skip_tts", False),
        )
    def _handle_tts_pcm(self, item):
        turn, shown, rate, data = item
        if (turn != self._voice_turn or self._drop_tts_results or self._pack_switch_pending
                or self._cleanup_started or not self.config.sovits_enabled):
            return
        if self._stream_turn != turn:
            if shown and (self.is_busy or self.main_window.io.edit.toPlainText().strip()):
                # Discard the entire late utterance, not just its first packet.
                self._voice_turn += 1
                self._voice_pending = False
                return
            self._stream_turn = turn
            self.main_window.set_speaking(True)
            self._pending_audio_reply = None if shown else (self._current_text, self._current_emotion)
        self._mark_tts_activity()
        self._reset_busy_watchdog_from_activity()
        self.audio_player.push_pcm(rate, data)

    def _handle_tts_ready(self, item):
        turn, result, shown = item
        if turn != self._voice_turn:
            return
        self._voice_pending = False
        log(f"[Main] TTS synthesized ready. Success={not result.error}")
        if self._drop_tts_results or self._pack_switch_pending:
            log("[Main] Dropping TTS result due to pack switch.")
            return
        self._mark_tts_activity()
        if getattr(result, "streamed", False) is True and self._stream_turn == turn:
            # A transport error after playback began must never replay the prefix.
            self.audio_player.finish_pcm()
            return
        if result.error or not self.config.sovits_enabled:
            log("[TTS] Voice unavailable, keeping the text reply.")
            self.main_window.set_speaking(False)
            if not shown:
                self.main_window.show_behavior_response_with_timeout(self._current_text, self._current_emotion)
            self._busy_watchdog.stop()
            return
        if result.audio_path:
            # During a cold start the user may already be writing the next message.
            # Never clear that draft or replay the text animation and action.
            if shown and (self.is_busy or self.main_window.io.edit.toPlainText().strip()):
                return
            self.main_window.set_speaking(True)
            self._mark_tts_activity()
            self._pending_audio_reply = None if shown else (self._current_text, self._current_emotion)
            self.audio_player.play(result.audio_path)
        else:
            self.main_window.set_speaking(False)
            self.main_window.show_response(self._current_text, self._current_emotion)
            self.main_window.text_display_timer.start(2000)

    def _on_audio_started(self):
        reply, self._pending_audio_reply = self._pending_audio_reply, None
        if reply is not None:
            self.main_window.show_response(*reply)
            self._start_laugh_hold(reply[1])

    def _start_laugh_hold(self, emotion):
        """Keep laugh only for the leading laugh of the voice, then smile (see live2d/laugh_hold.py)."""
        self._laugh_hold_id += 1
        if (emotion or "").split("|")[0].strip() != "<E:laugh>" or not self.main_window.character.live2d_enabled:
            return
        if not live2d_settings(self.config)[1].get("laugh_hold"):
            return
        try:
            levels = laugh_hold.file_levels(self.audio_player.source)
        except Exception as e:
            log(f"[Live2D] Laugh hold could not read the voice: {e}")
            levels = []
        seconds = laugh_hold.hold_seconds(self._reply_voice_text, levels)
        log(f"[Live2D] Laugh for {seconds:.2f}s, then smile.")
        hold_id, hold_ms = self._laugh_hold_id, int(seconds * 1000)
        QTimer.singleShot(hold_ms, lambda: self._end_laugh_hold(hold_id, emotion, hold_ms))

    def _end_laugh_hold(self, hold_id, emotion, hold_ms):
        """Switch once the voice itself has played hold_ms: it starts 0.3-0.7 s after PlayingState."""
        if hold_id != self._laugh_hold_id or self.main_window.character.current_emotion != emotion:
            return
        position = self.audio_player.voice_position_ms()
        if position is not None and hold_ms - position > 10:
            QTimer.singleShot(hold_ms - position, lambda: self._end_laugh_hold(hold_id, emotion, hold_ms))
            return
        self.main_window.set_emotion("<E:smile>")

    def _on_audio_failed(self, message):
        self._pending_audio_reply = None
        if self._is_chain_executing:
            self._cancel_action_chain()
            return
        if self._stream_turn == self._voice_turn:
            self._stream_turn = None
            self._voice_turn += 1
            self._voice_pending = False
            self._busy_watchdog.stop()
            self.main_window.set_speaking(False)
            self.main_window.show_behavior_response_with_timeout(self._current_text, self._current_emotion)
            return
        self._show_error_response("sovits_timeout_error", message)

    def _on_audio_finished(self):
        try:
            self._stream_turn = None
            log("[Main] Audio playback finished.")
            self._mark_tts_activity()
            self.main_window.set_speaking(False)
            if self.main_window.is_displaying_text or self.main_window.is_processing:
                self.main_window.on_audio_complete()
            else:
                self.main_window.character.local_music.start_pending()
            self._busy_watchdog.stop()
        except OverflowError as e:
            log(f"[Main] OverflowError in _on_audio_finished: {e}")
            self._is_chain_executing = False

    def _start_web_server(self):
        try:
            if not self.config.html_enabled:
                return
            if not hasattr(self, '_loop'):
                return

            from resona_desktop_pet.web_server import WebServerThread
            from resona_desktop_pet.web_server.handlers import WebHandlers
            self.web_server_thread = WebServerThread(
                WebHandlers(self),
                self._loop,
                self.config.html_host,
                self.config.html_port,
                self.config.html_static_dir
            )
            self.web_server_thread.start()
            log(f"[Main] Web server started on {self.config.html_host}:{self.config.html_port}")
        except Exception as e:
            log(f"[Main] Failed to start web server: {e}")

    def _start_external_ws_server(self):
        try:
            if not self.config.external_ws_enabled or not hasattr(self, '_loop'):
                return
            from resona_desktop_pet.web_server import ExternalWSServerThread
            self.external_ws_thread = ExternalWSServerThread(
                self,
                self._loop,
                self.config.external_ws_host,
                self.config.external_ws_port
            )
            self.external_ws_thread.start()
            log(f"[Main] External WebSocket server started on {self.config.external_ws_host}:{self.config.external_ws_port}")
        except Exception as e:
            log(f"[Main] Failed to start external WS server: {e}")

    def _trigger_voice_response(self, text, emotion, voice_file=None, is_behavior=False, tts_text=None, tts_lang=None, skip_tts=False):
        if is_behavior and self.config.disable_actions:
            return
        if is_behavior:
            text = self.config.personalize(text)
        self._voice_turn += 1
        self._voice_pending = False
        self._drop_tts_results = False
        self._reply_voice_text = tts_text or text or ""
        self._laugh_hold_id += 1  # a new reply cancels a pending laugh -> smile switch
        v_path = None
        if voice_file:
            voice_path = Path(voice_file)
            if voice_path.is_absolute():
                v_path = voice_path
                pack_audio_path = None
            else:
                pack_audio_path = self.config.pack_manager.get_path("audio", "event_dir")
                v_path = (pack_audio_path / voice_file) if pack_audio_path else voice_path
            
            if not v_path.exists() and pack_audio_path and pack_audio_path.exists():
                search_name = Path(voice_file).name
                log(f"[Main] Direct path not found: {v_path}. Searching for '{search_name}' in {pack_audio_path}...")
                matches = list(pack_audio_path.rglob(search_name))
                if matches:
                    v_path = matches[0]
                    log(f"[Main] Found match via recursive search: {v_path}")
        
        if v_path and v_path.exists():
            log(f"[Main] Playing pre-recorded: {v_path}")
            self.main_window.set_speaking(True)
            self._pending_audio_reply = (text, emotion)
            self._mark_tts_activity()
            self.audio_player.play(str(v_path))
        elif self.config.sovits_enabled and not is_behavior and not skip_tts:
            self._voice_pending = True
            # Showing a reply consumes a queued track if speech is not active.
            # For an introduction, start the track only after audio completion.
            show_early = not self.services.voice_ready and not self.main_window.character.local_music.pending
            if show_early:
                self._busy_watchdog.stop()
                self.main_window.show_behavior_response_with_timeout(text, emotion)
            else:
                self.main_window.set_speaking(True)
            self._mark_tts_activity()
            # Laugh timing on opted-in models uses a complete waveform.
            stream = (self.config.voice_streaming and self.audio_player.can_stream()
                      and not ((emotion or "").startswith("<E:laugh>")
                               and live2d_settings(self.config)[1].get("laugh_hold")))
            self._submit(self._generate_tts(tts_text or text, emotion, tts_lang, self._voice_turn,
                                           show_early, stream=stream))
        else:
            log("[Main] No audio source available, showing text response with timeout.")
            self.main_window.set_speaking(False)
            self.main_window.show_behavior_response_with_timeout(text, emotion)
    async def _generate_tts(self, text, emotion, language, turn, shown, *, stream=False):
        self._mark_tts_activity()

        if not language and self.config.use_pack_settings:
            language = self.config.pack_manager.get_info("tts_language", "ja")

        def deliver(rate, data):
            if turn == self._voice_turn and not self._cleanup_started:
                self.tts_pcm.emit((turn, shown, rate, data))

        result = await self.services.synthesize(text, emotion, language=language,
                                                current=lambda: turn == self._voice_turn,
                                                on_pcm=deliver if stream else None)
        self.tts_ready.emit((turn, result, shown))

    def _handle_pack_change(self, pack_id: str):
        log(f"[PackSwitch] Start: requested={pack_id} current_active={self.config.pack_manager.active_pack_id} project_root={self.project_root}")
        self._conversation_generation += 1
        self._last_llm_response = self._pending_audio_reply = None
        self._current_text = self._current_emotion = self._reply_voice_text = ""
        self._laugh_hold_id += 1
        if self._recording_pending:
            self._recording_pending = False
            self._loop.call_soon_threadsafe(self.services.cancel_recording)
            self.main_window.set_listening(False)
        self._pack_switch_pending = True
        self._cancel_action_chain()
        self.main_window.hide()
        if hasattr(self, "timer_scheduler"):
            self.timer_scheduler.reset()
        
        self.config.pack_manager.set_active_pack(pack_id)
        self.config.pack_manager.load_plugins(self.config.plugins_enabled)
        
        if hasattr(self, 'llm_backend'):
            log(f"[PackSwitch] Clearing conversation history for new pack: {pack_id}")
            self.llm_backend.clear_history()

        pdata = self.config.pack_manager.pack_data
        character = pdata.get("character", {})
        new_name = character.get("name", "Unknown")
        outfits = character.get("outfits", [])
        target_outfit = next((o for o in outfits if o.get("is_default")), None)
        if not target_outfit and outfits:
            target_outfit = outfits[0]
        new_outfit = target_outfit.get("id", "default") if target_outfit else "default"
        raw_prompt_rel = pdata.get("logic", {}).get("prompts", [{}])[0].get("path", "")
        log(f"[PackSwitch] Pack data: active_pack_id={self.config.pack_manager.active_pack_id} name={new_name} default_outfit={new_outfit} prompt_rel={raw_prompt_rel}")
        
        self.config.set("General", "active_pack", pack_id)
        self.config.set("General", "CharacterName", new_name)
        self.config.set("General", "default_outfit", new_outfit)
        self.config.set("Prompt", "file_path", Path(raw_prompt_rel).name)
        
        self.config.save()
        self.config.load()
        self._sync_behavior_monitor()
        self._submit(self.services.configure())
        try:
            self._pack_switch_pending = False
            self._drop_tts_results = False
            if hasattr(self, "timer_scheduler"):
                self.timer_scheduler.refresh_config()
            print(f"[PackSwitch] Finalize config: active_pack={self.config.get('General','active_pack','')} default_outfit={self.config.default_outfit}")
            self.main_window.refresh_from_config()
            
            if hasattr(self, 'tray_icon'):
                self.tray_icon.hide()
                self.tray_icon.show()
                
            self.main_window.manual_show()
            print("[PackSwitch] Pack switch UI refresh complete.")
        except Exception as e:
            print(f"[PackSwitch] ERROR during UI finalize: {e}")
            traceback.print_exc()
    def _show_error_response(self, error_type, details=""):
        self._pending_audio_reply = None
        self.main_window.character.cancel_reply()
        self.main_window.set_speaking(False)
        error_config_path = self.config.pack_manager.get_path("logic", "error_config")
        text, emotion, audio = f"Error: {details}", "<E:sad>", None
        if error_config_path and error_config_path.exists():
            try:
                with open(error_config_path, "r", encoding="utf-8") as f:
                    cfg = json.load(f).get(error_type, {})
                    text = cfg.get("text", text)
                    emotion = cfg.get("emotion", emotion)
                    if cfg.get("audio"):
                        aud_dir = self.config.pack_manager.get_path("audio", "error_dir")
                        if aud_dir: audio = str(aud_dir / cfg["audio"])
            except: pass
        if self.config.disable_actions:
            self.main_window.show_behavior_response_with_timeout(self.config.personalize(text), emotion)
        else:
            self._trigger_voice_response(text, emotion, audio, is_behavior=True)
        self._is_chain_executing = False
    def _replay_last_response(self):
        if not self._last_llm_response or self.is_busy or self._voice_pending:
            return
        log("[Main] Replaying last response...")
        self.main_window.start_thinking()
        self._handle_llm_response(self._conversation_generation, self._last_llm_response)
    def _handle_stt_request(self):
        if not self.config.stt_enabled or (self.is_busy and not self._recording_pending):
            return
        if not self._recording_pending:
            self._recording_pending = True
            self._voice_turn += 1
            self._voice_pending = False
            self.main_window.set_input_locked(True)
            self.main_window.is_processing = True
            self.main_window.text_display_timer.stop()
            self.main_window.io.show_status("正在准备听写…")
        generation = self._conversation_generation
        self._submit(self.services.toggle_recording(
            lambda result: self.stt_result_ready.emit(generation, result),
            lambda: self.stt_capture_ready.emit(generation)))

    def _on_capture_ready(self, generation):
        if generation == self._conversation_generation and self._recording_pending and self.config.stt_enabled:
            self.main_window.set_listening(True, username=self.config.username)

    def _handle_stt_result(self, generation, result):
        if generation != self._conversation_generation:
            return
        self._recording_pending = False
        self.main_window.is_processing = False
        if self._cleanup_started:
            return
        if not self.config.stt_enabled:
            self.main_window.finish_processing()
            self.main_window.set_listening(False)
            return
        if result.error:
            log(f"[STT] Error: {result.error}")
        log(f"[STT] Result: '{loggable(result.text)}'")
        self.main_window.set_listening(False)
        self.main_window.set_input_locked(False)
        if result.text:
            self._handle_user_query(result.text)
        else:
            self.main_window.io.show_status("听写暂不可用" if result.error else "未检测到语音")
            QTimer.singleShot(2000, self.main_window.finish_processing)
    def _handle_fullscreen_status(self, hidden):
        if self.config.behavior_enabled:
            self.main_window.set_fullscreen_hidden(hidden)
    def _check_startup_events(self):
        enabled = self.config.weather_enabled
        log(f"[Main] Startup events check. Weather enabled: {enabled}")
        if enabled:
            asyncio.run_coroutine_threadsafe(self._check_weather(), self._loop)
    async def _check_weather(self):
        import aiohttp
        log("[Weather] Starting weather service (Geo-locating via IP)...")
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get("http://ip-api.com/json/") as r:
                    data = await r.json()
                    city = data.get("city")
                    if not city:
                        log(f"[Weather] Location failed: {data.get('message', 'Unknown error')}")
                        return
                log(f"[Weather] Located city: {city}. Fetching weather data...")
                url = f"http://api.weatherapi.com/v1/current.json?key={self.config.weather_api_key}&q={city}&lang=zh"
                async with session.get(url) as r:
                    if r.status == 200:
                        d = await r.json()
                        self.current_weather = {
                            "condition": d["current"]["condition"]["text"],
                            "temp": d["current"]["temp_c"]
                        }
                        log(f"[Weather] SUCCESS: {self.current_weather['condition']}, {self.current_weather['temp']}°C")
                    else:
                        log(f"[Weather] API error: Status {r.status}")
        except Exception as e:
            log(f"[Weather] Service error: {e}")
    def _run_loop(self):
        asyncio.set_event_loop(self._loop)
        try:
            self._loop.run_forever()
        finally:
            pending = asyncio.all_tasks(self._loop)
            for task in pending:
                task.cancel()
            if pending:
                self._loop.run_until_complete(asyncio.gather(*pending, return_exceptions=True))
            self._loop.run_until_complete(self._loop.shutdown_asyncgens())
            self._loop.close()
    def _cleanup_temp_dir(self):
        # TEMP also holds persistent timer queues and verification artifacts.
        # Only expire audio produced by this app, leaving current playback alone.
        temp_dir = self.project_root / "TEMP"
        cutoff = time.time() - 86400
        for pattern in ("output_*.wav", "web_audio_*.wav"):
            for path in temp_dir.glob(pattern):
                try:
                    if path.is_file() and not path.is_symlink() and path.stat().st_mtime < cutoff:
                        path.unlink()
                except OSError:
                    pass

    def _open_control_panel(self):
        if self._cleanup_started:
            return
        if not self.main_window.isVisible() or self.main_window.isMinimized():
            self.main_window.manual_show()
            self.main_window.showNormal()
        self._show_settings()

    def _show_settings(self):
        from resona_desktop_pet.ui.settings_dialog import SettingsDialog
        if self._settings_dialog:
            self._settings_dialog.showNormal()
            self._settings_dialog.raise_()
            self._settings_dialog.activateWindow()
            return
        self._settings_dialog = SettingsDialog(self.config, parent=self.main_window)
        self._settings_dialog.setModal(False)
        self._settings_dialog.setWindowModality(Qt.NonModal)
        self._settings_dialog.setAttribute(Qt.WA_DeleteOnClose, True)
        self._settings_dialog.accepted.connect(self._on_settings_saved)
        self._settings_dialog.finished.connect(lambda _: setattr(self, "_settings_dialog", None))
        self._settings_dialog.show()
        self._settings_dialog.raise_()
        self._settings_dialog.activateWindow()

    def _sync_behavior_monitor(self, startup=False):
        """Qt owns a single monitor. A rapid re-enable waits for thread exit."""
        from importlib.util import find_spec
        monitor = self.behavior_monitor
        if not self.config.behavior_enabled:
            # A newly enabled monitor has a fresh rule history. The Qt-side
            # debounce and queued events must have the same lifetime.
            self._pending_triggers.clear()
            self._trigger_cooldown_end = self._post_busy_cooldown_end = 0
            self._last_busy_state = False
            if monitor and monitor.running:
                self.main_window.file_dropped.disconnect(monitor.on_file_dropped)
                monitor.trigger_matched.disconnect(self._handle_behavior_trigger)
                monitor.fullscreen_status_changed.disconnect(self._handle_fullscreen_status)
                monitor.stop()
                if self._is_chain_executing:
                    self._cancel_action_chain()
                self.main_window.set_fullscreen_hidden(False)
            return
        if monitor:
            if monitor.running:
                monitor.load_triggers()
            return
        if self._cleanup_started or not find_spec("resona_desktop_pet.behavior_monitor"):
            return
        from resona_desktop_pet.behavior_monitor import BehaviorMonitor
        self.behavior_monitor = monitor = BehaviorMonitor(self.config, self)
        monitor.fullscreen_status_changed.connect(self._handle_fullscreen_status)
        monitor.trigger_matched.connect(self._handle_behavior_trigger)
        self.main_window.file_dropped.connect(monitor.on_file_dropped)
        monitor.finished.connect(self._behavior_finished)
        monitor.start()
        if not startup and self.gpu_vendor == "Unknown":
            self._submit(asyncio.to_thread(self._detect_gpu))

    def _behavior_finished(self):
        monitor = self.sender()
        if monitor is self.behavior_monitor:
            self.behavior_monitor = None
            monitor.deleteLater()
            if not self._cleanup_started and not monitor.running and self.config.behavior_enabled:
                self._sync_behavior_monitor()

    def _on_settings_saved(self):
        log("[Main] Config updated via settings dialog.")
        os.environ.pop("RESONA_SETSUNA_FORM_FOR_SESSION", None)
        self.config.load()
        set_content_logging(self.config.log_conversation)
        self._sync_behavior_monitor()
        if not self.config.sovits_enabled and (self._voice_pending or self.audio_player.streaming):
            self._voice_turn += 1
            if self.audio_player.streaming:
                self.audio_player.stop()
                self._stream_turn = None
                self._pending_audio_reply = None
            self._voice_pending = False
            self._busy_watchdog.stop()
            if self.main_window.is_speaking:
                self.main_window.set_speaking(False)
                self.main_window.show_behavior_response_with_timeout(self._current_text, self._current_emotion)
        self.services.configure_input(self.request_stt_start.emit)
        self._submit(self.services.configure())
        if self.config.idle_trigger_enabled:
            self._idle_trigger_timer.start(1000)
        else:
            self._idle_trigger_timer.stop()
        if hasattr(self, "timer_scheduler"):
            self.timer_scheduler.refresh_config()
        if self.main_window:
            self.main_window.refresh_from_config()
    def force_exit(self):
        self.cleanup()
        if not self._cleanup_finished.wait(15):
            log("[Cleanup] Controller shutdown timed out; forcing exit")
            os._exit(1)
        QMetaObject.invokeMethod(QApplication.instance(), "quit", Qt.ConnectionType.QueuedConnection)

    def cleanup(self):
        if self._cleanup_started:
            return
        self._cleanup_started = True

        def _cleanup_task():
            try:
                if self._mocker_process:
                    self._mocker_process.terminate()
                if self.behavior_monitor:
                    self.behavior_monitor.stop()
                    self.behavior_monitor.wait(2000)
                    if self.behavior_monitor.isRunning():
                        self.behavior_monitor.terminate()
                if self.llm_backend:
                    self.llm_backend.save_last_session()
            except Exception:
                logging.exception("Controller cleanup failed")
            finally:
                # Registered services clean up independently; one failure must
                # not prevent closing MCP transports or the background loop.
                try:
                    try:
                        asyncio.run_coroutine_threadsafe(self.services.close(), self._loop).result(timeout=10)
                    except Exception:
                        logging.exception("Service shutdown failed")
                    cleanup_manager.cleanup()
                finally:
                    if self._loop.is_running():
                        self._loop.call_soon_threadsafe(self._loop.stop)
                    self._loop_thread.join(timeout=5)
                    if self._loop_thread.is_alive():
                        logging.error("Background loop did not finish shutting down")
                    else:
                        self._cleanup_finished.set()

        threading.Thread(target=_cleanup_task, daemon=True, name="Desktop cleanup").start()
    @property
    def state_path(self) -> Path:
        pack_dir = self.config.pack_manager.packs_dir / self.config.pack_manager.active_pack_id
        return pack_dir / "state.json"
    def _load_state(self) -> dict:
        if self.state_path.exists():
            try:
                with open(self.state_path, "r", encoding="utf-8") as f:
                    return json.load(f)
            except: pass
        return {}
    def _save_state(self):
        try:
            with open(self.state_path, "w", encoding="utf-8") as f:
                json.dump(self.state, f, indent=4, ensure_ascii=False)
        except: pass
def is_admin():
    try: return ctypes.windll.shell32.IsUserAnAdmin()
    except: return False
def run_as_admin():
    import subprocess
    # runpy temporarily sets argv[0] to main.py. Re-enter the bootstrap so a
    # pythonw child retains dependency setup and a real diagnostic output log.
    bootstrap = project_root / "run_live2d.py"
    entry = (bootstrap if bootstrap.is_file() and (os.environ.get("RESONA_SETSUNA_FORM_FOR_SESSION") or "--setsuna-fullbody-v110" in sys.argv or "--setsuna-chibi" in sys.argv)
             else Path(__file__).resolve())
    args = [str(entry), *sys.argv[1:]]
    if "--log-file" not in args:
        args.extend(["--log-file", str(log_file)])
    parameters = subprocess.list2cmdline(args)
    log("[Startup] Requesting administrator permission through bootstrap.")
    try:
        result = ctypes.windll.shell32.ShellExecuteW(None, "runas", sys.executable, parameters, str(project_root), 1)
        if result > 32:
            log("[Startup] Administrator launch accepted.")
            return True
        error = f"Windows return code: {result}"
    except Exception as exc:
        error = str(exc)
    log(f"[Startup] Administrator launch cancelled or failed: {error}")
    ctypes.windll.user32.MessageBoxW(None,
        "启动未完成：管理员权限请求被取消或启动失败。\n"
        "当前感知规则要求管理员权限；请重新打开并允许权限请求。\n"
        "详情见 logs/live2d_launch.log。",
        "雪菜桌宠 · 启动未完成", 0x10)
    return False


def main():
    import argparse
    parser = argparse.ArgumentParser(add_help=False)
    parser.add_argument("--control-panel", action="store_true")
    parser.add_argument("--log-file", type=str, default=None)
    args, unknown = parser.parse_known_args()

    global log_file, sovits_log_file, llm_log_file
    if args.log_file:
        log_file = Path(args.log_file)
        ts_part = log_file.stem.replace("app_", "")
        sovits_log_file = log_dir / f"sovits_{ts_part}.log"
        llm_log_file = log_dir / f"llm_{ts_part}.log"
        
    from resona_desktop_pet.panel_instance import PanelInstance
    from PySide6.QtGui import QIcon
    # A pythonw shortcut does not pass through run.bat's portable FFmpeg setup.
    import shutil
    ffmpeg = project_root / "ffmpeg" / "bin"
    if (ffmpeg / "ffmpeg.exe").is_file() and not shutil.which("ffmpeg"):
        os.environ["PATH"] = str(ffmpeg) + os.pathsep + os.environ.get("PATH", "")
    app = QApplication(sys.argv)
    app.setQuitOnLastWindowClosed(False)
    app.setWindowIcon(QIcon(str(project_root / "icon.ico")))
    instance = PanelInstance(project_root, app)
    if instance.notify():
        return

    prune_session_logs(log_dir)
    if not isinstance(sys.stdout, TeeLogger):
        sys.stdout = TeeLogger(log_file, sys.stdout)
        sys.stderr = sys.stdout
    logging.basicConfig(level=logging.INFO, format='%(asctime)s [%(levelname)s] %(name)s: %(message)s', handlers=[logging.StreamHandler(sys.stdout)], force=True)

    if not (project_root / "config.cfg").exists():
        shutil.copyfile(project_root / "config.example.cfg", project_root / "config.cfg")
    config = ConfigManager(str(project_root / "config.cfg"))
    needs_admin = False
    trigger_path = config.pack_manager.get_path("logic", "triggers")
    if config.behavior_enabled and trigger_path and trigger_path.exists():
        try:
            with open(trigger_path, "r", encoding="utf-8") as f:
                triggers = json.load(f)
                def check_sensitive(node):
                    if isinstance(node, dict):
                        if node.get('type') in ['cpu_temp', 'gpu_temp', 'url_match']: return True
                        for c in node.get('conditions', []):
                            if check_sensitive(c): return True
                    return False
                for rule in triggers:
                    if check_sensitive(rule): needs_admin = True; break
        except: pass
    if needs_admin and sys.platform == 'win32' and not is_admin():
        accepted = run_as_admin()
        sys.exit(0 if accepted else 1)
    try:
        if not instance.listen():
            return
    except RuntimeError as exc:
        from PySide6.QtWidgets import QMessageBox
        QMessageBox.warning(None, "雪菜桌宠 · 启动失败", str(exc))
        sys.exit(1)
    controller = ApplicationController(sovits_log_path=sovits_log_file)
    instance.requested.connect(controller._open_control_panel)
    if args.control_panel:
        QTimer.singleShot(0, controller._open_control_panel)
    app.aboutToQuit.connect(controller.cleanup)
    exit_code = app.exec()
    controller.cleanup()
    if not controller._cleanup_finished.wait(15):
        os._exit(1)
    instance.close()
    sys.exit(exit_code)
if __name__ == "__main__":
    main()
