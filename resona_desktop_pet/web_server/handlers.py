"""Optional Web and QQ session adapter. Desktop-only tools never run on this route."""
import asyncio
import json
import logging
from pathlib import Path
import random

from .session_manager import ClientSession, session_manager, trusted_web_source

log = logging.getLogger(__name__).info


class WebHandlers:
    def __init__(self, desktop):
        self.config = desktop.config
        self.project_root = desktop.project_root
        self.services = desktop.services
        self.llm_backend = desktop.llm_backend
        self.settings_updated = desktop.settings_updated

    async def _idle(self, session, origin):
        if not session.owns(origin):
            return
        try:
            from .server import resolve_idle_image
            image = resolve_idle_image(self, session.pack_id, session.outfit or self.config.default_outfit)
        except Exception:
            image = None
        await session.send_json({"type": "status", "state": "idle", "image_url": image}, origin)

    async def handle_web_query(self, text: str, session: ClientSession, origin=None):
        if not text.strip():
            return
        origin = origin or session.origin
        async with session.turn_lock:
            if not session.owns(origin):
                return
            session.touch()
            if not session.pack_id or session.pack_id == "default":
                session.select_pack(self.config.pack_manager.active_pack_id)
                origin = session.origin
            try:
                await self._reply(text, session, origin)
            except Exception as exc:
                await session.send_json({"type": "error", "message": str(exc)}, origin)
            finally:
                await self._idle(session, origin)

    async def _reply(self, text, session, origin):
        current_pack_id = session.pack_id
        current_outfit = session.outfit or self.config.default_outfit
        pm = self.config.pack_manager

        thinking_texts = []
        if self.config.thinking_text_enabled:
            thinking_path = pm.get_path("logic", "thinking", pack_id=current_pack_id)
            if not thinking_path or not thinking_path.exists():
                pack_root = pm.packs_dir / current_pack_id
                fallback_path = pack_root / "logic" / "thinking.json"
                if fallback_path.exists():
                    thinking_path = fallback_path
            if thinking_path and thinking_path.exists():
                try:
                    with open(thinking_path, "r", encoding="utf-8") as f:
                        thinking_texts = json.load(f)
                except: pass

        def get_random_think_text():
            entry = random.choice(thinking_texts) if thinking_texts else "Thinking..."
            if isinstance(entry, dict):
                val = entry.get("text", "Thinking...")
                return str(val) if val is not None else "Thinking..."
            return str(entry)

        rel_path = pm.resolve_sprite_path(current_pack_id, current_outfit, "<E:thinking>")
        if not await session.send_json({
            "type": "status", "state": "thinking", "text": get_random_think_text(),
            "image_url": f"/packs/{rel_path}" if rel_path else None,
        }, origin):
            return

        async def rotate_thinking_text():
            if self.config.thinking_text_switch and thinking_texts:
                await asyncio.sleep(self.config.thinking_text_time)
                while await session.send_json({
                    "type": "status", "state": "thinking", "text": get_random_think_text(),
                }, origin):
                    await asyncio.sleep(self.config.thinking_text_switch_time)

        rotation = asyncio.create_task(rotate_thinking_text())
        try:
            source = trusted_web_source(session.client_type)
            response = await self.llm_backend.query(
                text, history=origin[1], pack_id=current_pack_id, source=source)
        finally:
            rotation.cancel()
            await asyncio.gather(rotation, return_exceptions=True)

        if not session.owns(origin):
            return
        if response.error:
            await session.send_json({"type": "error", "message": response.error}, origin)
            return
        audio_path, duration = None, 0.0
        if self.config.sovits_enabled and response.text_tts:
            result = await self.services.synthesize(
                response.text_tts, response.emotion, pack_id=current_pack_id,
                current=lambda: session.owns(origin))
            if result.audio_path:
                audio_path = f"/temp/{Path(result.audio_path).name}"
                duration = result.duration
        rel_path = (pm.resolve_sprite_path(current_pack_id, current_outfit, response.emotion)
                    if response.emotion else None)
        await session.send_json({
            "type": "speak", "text": response.text_display, "emotion": response.emotion,
            "audio_url": audio_path, "duration": duration,
            "image_url": f"/packs/{rel_path}" if rel_path else None,
        }, origin)

    async def handle_web_settings_update(self, settings: dict, session: ClientSession):
        session.touch()
        updated = False

        if "stt_silence_threshold" in settings:
            try:
                val = float(settings["stt_silence_threshold"])
                self.config.set("STT", "silence_threshold", val)
                updated = True
            except: pass

        if "stt_max_duration" in settings:
            try:
                val = float(settings["stt_max_duration"])
                self.config.set("STT", "max_duration", val)
                updated = True
            except: pass

        if updated:
            self.config.save()
            self.settings_updated.emit()

            await session_manager.broadcast_all({
                "type": "config_updated",
                "config": {
                    "stt_max_duration": self.config.stt_max_duration,
                    "stt_silence_threshold": self.config.stt_silence_threshold
                }
            })

    async def handle_web_pack_switch(self, pack_id: str, session: ClientSession, socket=None):
        if socket is not None and session.websocket is not socket:
            return
        session.touch()

        log(f"[Web] Session {session.session_id} switching to pack {pack_id}")

        try:
            session.select_pack(pack_id)
            origin = session.origin

            from resona_desktop_pet.web_server.server import get_initial_pack_state

            pack_state = get_initial_pack_state(self, pack_id=pack_id, outfit_id=None)


            await session.send_json({
                "type": "handshake_ack",
                "session_id": session.session_id,
                "config": {
                    "stt_max_duration": self.config.stt_max_duration,
                    "stt_silence_threshold": self.config.stt_silence_threshold,
                    "sovits_enabled": self.config.sovits_enabled,
                    "text_read_speed": self.config.text_read_speed,
                    "base_display_time": self.config.base_display_time,
                    **pack_state
                }
            }, origin)
            await self._idle(session, origin)

        except Exception as e:
            log(f"[Web] Pack switch failed: {e}")
            await session.send_json({"type": "error", "message": f"Pack switch failed: {str(e)}"}, origin)

    async def handle_web_start_recording(self, session: ClientSession, origin=None):
        origin = origin or session.origin
        if not session.owns(origin):
            return
        if not self.config.stt_enabled:
            await session.send_json({"type": "error", "message": "请先安装并开启 STT"}, origin)
            return
        session.touch()

        current_pack_id = session.pack_id
        if not current_pack_id or current_pack_id == "default":
            current_pack_id = self.config.pack_manager.active_pack_id

        pm = self.config.pack_manager
        listening_texts = []
        if self.config.listening_text_enabled:
            listening_path = pm.get_path("logic", "listening", pack_id=current_pack_id)
            if not listening_path or not listening_path.exists():
                pack_root = pm.packs_dir / current_pack_id
                fallback_paths = [
                    pack_root / "logic" / "recording.json",
                    pack_root / "logic" / "listening.json"
                ]
                for candidate in fallback_paths:
                    if candidate.exists():
                        listening_path = candidate
                        break
            if listening_path and listening_path.exists():
                try:
                    with open(listening_path, "r", encoding="utf-8") as f:
                        listening_texts = json.load(f)
                except: pass

        listen_text_entry = random.choice(listening_texts) if listening_texts else "Listening..."
        if isinstance(listen_text_entry, dict):
            val = listen_text_entry.get("text", "Listening...")
            listen_text = str(val) if val is not None else "Listening..."
        else:
            listen_text = str(listen_text_entry)

        listen_img_url = None
        rel_path = pm.resolve_sprite_path(current_pack_id, session.outfit or self.config.default_outfit, "<E:thinking>")
        if rel_path:
            listen_img_url = f"/packs/{rel_path}"

        await session.send_json({
            "type": "status",
            "state": "listening",
            "text": listen_text,
            "image_url": listen_img_url
        }, origin)

    async def handle_web_audio(self, file_path: str, session: ClientSession, origin=None):
        origin = origin or session.origin
        forwarded = False
        try:
            if not session.owns(origin):
                return
            if not self.config.stt_enabled:
                await session.send_json({"type": "error", "message": "请先安装并开启 STT"}, origin)
                return
            session.touch()
            if not await session.send_json({"type": "status", "state": "busy",
                                            "text": "Processing audio..."}, origin):
                return
            try:
                result = await asyncio.wait_for(self.services.recognize_file(file_path),
                                                timeout=float(self.config.stt_max_duration) + 15.0)
            except asyncio.TimeoutError:
                await session.send_json({"type": "error", "message": "STT timeout"}, origin)
                return
            finally:
                # Recognition owns this converted upload only until it returns.
                Path(file_path).unlink(missing_ok=True)
            if result.error or not (result.text or "").strip():
                await session.send_json({"type": "error", "message": result.error or "未检测到语音"}, origin)
                return
            if await session.send_json({"type": "transcription", "text": result.text}, origin):
                forwarded = True
                await self.handle_web_query(result.text, session, origin)
        except Exception as exc:
            await session.send_json({"type": "error", "message": str(exc)}, origin)
        finally:
            Path(file_path).unlink(missing_ok=True)
            if not forwarded:
                await self._idle(session, origin)
