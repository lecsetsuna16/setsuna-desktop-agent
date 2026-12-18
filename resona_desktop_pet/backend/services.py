"""Own heavy desktop services on one asyncio loop. Qt only schedules operations."""
import asyncio
import logging
import time
from pathlib import Path
from types import SimpleNamespace

from .tool_services import ToolServices

log = logging.getLogger(__name__)


async def blocking(fn, *args, **kwargs):
    # A cancelled to_thread await does not stop the native call. Keep the
    # corresponding resource locked until the worker actually returns.
    task = asyncio.create_task(asyncio.to_thread(fn, *args, **kwargs))
    try:
        return await asyncio.shield(task)
    except asyncio.CancelledError:
        await task
        raise


class RuntimeServices:
    def __init__(self, config, speech_log=None):
        self.config = config
        self.root = Path(config.config_path).parent
        self.speech_log = speech_log
        self.tools = ToolServices(config)
        self._speech_lock = asyncio.Lock()
        self._warming = self._warming_key = None
        self._restore_desktop_voice = False
        self._listen_lock = asyncio.Lock()
        self._speech_last = self._listen_last = 0.
        self._voice_key = self._listen_key = None
        self.manager = self.tts = self.stt = None
        self._reaper = None
        self._closed = False
        self._capture = False
        self._mic_enabled = False
        self._hotkey = None
        self._background = set()

    def _spawn(self, coroutine):
        task = asyncio.create_task(coroutine)
        self._background.add(task)
        def done(future):
            self._background.discard(future)
            if not future.cancelled() and future.exception():
                error = future.exception()
                log.error("Service task failed", exc_info=(type(error), error, error.__traceback__))
        task.add_done_callback(done)
        return task

    def configure_input(self, callback):
        """Called on Qt's thread. Register just this hotkey, never a model."""
        new_key = self.config.stt_hotkey if self.config.stt_enabled else None
        if self._hotkey == new_key:
            return
        if self.stt:
            self.stt.unregister_hotkey()
        self._hotkey = None
        if new_key:
            if self.stt is None:
                from .stt_backend import STTBackend
                self.stt = STTBackend(self.config)
            if self.stt.register_hotkey(callback):
                self._hotkey = new_key

    def _speech_key(self, pack_id=None):
        c = self.config
        pm = c.pack_manager
        pack = pack_id or pm.active_pack_id
        return (pm.id_map.get(pack, pack), c.sovits_api_port, c.sovits_device, c.sovits_model_version)

    @property
    def voice_ready(self):
        proc = getattr(self.manager, "process", None)
        return (self.tts is not None and self._voice_key == self._speech_key()
                and proc is not None and proc.poll() is None)

    async def _release_voice(self):
        manager, self.manager = self.manager, None
        self.tts = self._voice_key = None
        if manager:
            await blocking(manager.stop)

    async def _voice(self, key):
        if (key == self._voice_key and self.tts and self.manager.process is not None
                and self.manager.process.poll() is None):
            return True
        await self._release_voice()
        if self._closed or not self.config.sovits_enabled:
            return False
        from .sovits_manager import SoVITSManager
        from .tts_backend import TTSBackend
        pack, port, device, version = key
        self.manager = SoVITSManager(self.root, port, device, version)
        self._voice_key = key
        try:
            ok = await blocking(self.manager.start, timeout=150, pack_id=pack)
        except BaseException:
            await self._release_voice()
            raise
        if not ok or self._closed or not self.config.sovits_enabled or key != self._speech_key(pack):
            await self._release_voice()
            return False
        self.tts = TTSBackend(self.config, sovits_log_path=self.speech_log)
        return True

    def warm_voice(self):
        """Schedule on the service loop. Never block the LLM or queue duplicate loads."""
        if self._closed or not self.config.sovits_enabled or self.voice_ready:
            return
        key = self._speech_key()
        if self._warming is None or self._warming.done() or self._warming_key != key:
            self._warming_key = key
            self._warming = self._spawn(self._prime_voice(key))

    async def synthesize(self, text, emotion, language=None, pack_id=None, *, current=None, on_pcm=None):
        """One engine and one active model. Desktop, Web and timers share this gate."""
        key = self._speech_key(pack_id)
        async with self._speech_lock:
            try:
                if not self._closed and self.config.sovits_enabled and (current is None or current()):
                    if await self._voice(key) and (current is None or current()):
                        options = {}
                        if on_pcm is not None and self.config.voice_streaming:
                            options["on_pcm"] = on_pcm
                        return await self.tts.synthesize(text, emotion, language=language, pack_id=key[0], **options)
            except Exception:
                log.exception("Speech unavailable, keeping the text response")
                await self._release_voice()
            finally:
                self._speech_last = time.monotonic()
                # Coalesce a burst of remote turns into one return to the
                # desktop. Remember the switch even if the remote load failed.
                self._restore_desktop_voice = (self.config.voice_resident and
                                               self.config.sovits_enabled and not self.voice_ready)
        return SimpleNamespace(error="Speech unavailable", audio_path=None, duration=0.)

    async def _listen(self):
        if self._closed or not self.config.stt_enabled:
            return False
        if self.stt is None:
            from .stt_backend import STTBackend
            self.stt = STTBackend(self.config)
        key = self.config.stt_model_dir, self.config.stt_language
        if self._listen_key != key:
            if not self.stt.unload():
                return False
            self._listen_key = None
            if not await blocking(lambda: asyncio.run(self.stt.load_model())):
                return False
            self._listen_key = key
        return self.config.stt_enabled and not self._closed

    async def recognize_file(self, path):
        async with self._listen_lock:
            try:
                if await self._listen():
                    return await blocking(self.stt.recognize_file, path)
            except Exception:
                log.exception("File recognition failed")
            finally:
                self._listen_last = time.monotonic()
        return SimpleNamespace(text="", error="听写模型不可用")

    def cancel_recording(self):
        self._mic_enabled = False
        if self.stt:
            self.stt.stop_recording()

    async def toggle_recording(self, complete, on_ready=None):
        if self._capture:
            self.cancel_recording()
            return
        self._capture = self._mic_enabled = True
        result = SimpleNamespace(text="", error="听写模型不可用")
        try:
            async with self._listen_lock:
                if await self._listen() and self._mic_enabled:
                    loop = asyncio.get_running_loop()
                    finished = loop.create_future()
                    def deliver(value):
                        if not finished.done():
                            finished.set_result(value)
                    if on_ready:
                        on_ready()
                    await self.stt.start_recording(lambda value: loop.call_soon_threadsafe(deliver, value))
                    result = await finished
        except Exception:
            log.exception("Microphone recording failed")
        finally:
            self._listen_last = time.monotonic()
            self._capture = self._mic_enabled = False
            if not self._closed:
                complete(result)

    async def _prime_voice(self, key):
        async with self._speech_lock:
            if self._closed or not self.config.sovits_enabled or key != self._speech_key():
                return
            try:
                self._restore_desktop_voice = False
                await self._voice(key)
            finally:
                self._speech_last = time.monotonic()

    async def _prime_listening(self):
        async with self._listen_lock:
            try:
                await self._listen()
            finally:
                self._listen_last = time.monotonic()

    async def configure(self):
        if self._closed:
            return
        if not self._reaper:
            self._reaper = asyncio.create_task(self._reap(), name="Idle services")
        await self.tools.set_enabled(self.config.mcp_enabled)
        if self.manager and (not self.config.sovits_enabled or
                             (self._voice_key and self._voice_key != self._speech_key())):
            self._warming_key = None
            self.manager.abort()
        if not self.config.stt_enabled and self.stt:
            self._mic_enabled = False
            self.stt.stop_recording()
        self._restore_desktop_voice = False
        await self.expire()
        if self.config.voice_resident:
            self.warm_voice()
        if self.config.services_resident and not self._closed:
            if self.config.stt_enabled:
                self._spawn(self._prime_listening())
            if self.tools.enabled:
                self._spawn(self.tools.start())

    async def expire(self):
        c = self.config
        idle = float("inf") if c.services_resident else c.service_idle_seconds
        if (self._restore_desktop_voice and not self._closed and c.voice_resident
                and c.sovits_enabled and not self._speech_lock.locked()):
            await self._prime_voice(self._speech_key())
        if self.manager and not self._speech_lock.locked():
            if (not c.sovits_enabled or self._voice_key != self._speech_key()
                    or (not c.voice_resident and time.monotonic() - self._speech_last >= idle)):
                async with self._speech_lock:
                    await self._release_voice()
        if self.stt and not self._listen_lock.locked() and not self._capture:
            if (not c.stt_enabled or self._listen_key != (c.stt_model_dir, c.stt_language)
                    or time.monotonic() - self._listen_last >= idle):
                async with self._listen_lock:
                    if self.stt.unload():
                        self._listen_key = None
        await self.tools.expire(idle if self.tools.enabled else 0)

    async def _reap(self):
        while not self._closed:
            await asyncio.sleep(min(5, self.config.service_idle_seconds))
            try:
                await self.expire()
            except Exception:
                log.exception("Idle release failed")

    async def close(self):
        self._closed = True
        if self.manager:
            self.manager.abort()
        if self.stt:
            self.stt.stop_recording()
        if self._reaper:
            self._reaper.cancel()
            await asyncio.gather(self._reaper, return_exceptions=True)
        await self.tools.stop()
        # Do not wait for a long synthesis HTTP request on application exit.
        if self.manager:
            await asyncio.to_thread(self.manager.stop)
        if self.stt:
            self.stt.cleanup()
        if self._background:
            await asyncio.gather(*list(self._background), return_exceptions=True)
