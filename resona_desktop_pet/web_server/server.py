from fastapi import FastAPI, WebSocket, Request, UploadFile, File, Form
from contextlib import asynccontextmanager
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException
from resona_desktop_pet.logging_utils import loggable
from fastapi.responses import HTMLResponse, JSONResponse, FileResponse
from .access import MAX_AUDIO, WebAccess, Window, bearer, local_key
import uvicorn
import asyncio
import threading
import json
import os
import shutil
import uuid
import time
import websockets
from pathlib import Path
from typing import Optional
from .session_manager import session_manager
from resona_desktop_pet.utils.audio_utils import convert_to_wav

@asynccontextmanager
async def lifespan(app):
    async def prune_sessions():
        while True:
            await asyncio.sleep(30)
            if controller_ref:
                session_manager.cleanup_inactive(controller_ref.config.html_session_timeout)
    task = asyncio.create_task(prune_sessions())
    try:
        yield
    finally:
        task.cancel()
        await asyncio.gather(task, return_exceptions=True)

app = FastAPI(lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
access = WebAccess()


@app.middleware("http")
async def protect(request, call_next):
    if not controller_ref:
        return JSONResponse({"error": "Not ready"}, 503)
    response = await access.http(request, call_next, controller_ref.config.html_port)
    response.headers.update({"Cache-Control": "no-store", "X-Frame-Options": "DENY",
                             "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff",
                             "Cross-Origin-Resource-Policy": "same-origin"})
    return response


controller_ref = None
main_loop = None


class PackAssetFiles(StaticFiles):
    """Serve only packs/<pack>/assets/...: memory, prompts and logic hold personal data."""

    async def get_response(self, path, scope):
        parts = Path(path).parts
        if len(parts) < 3 or parts[1].casefold() != "assets":
            raise HTTPException(status_code=404)
        # Starlette resolves links but only keeps the target inside packs/, so a link under
        # assets/ could still reach memory/: check the resolved target against assets/ itself.
        root = Path(self.directory).resolve()
        if not (root / path).resolve().is_relative_to((root / parts[0] / parts[1]).resolve()):
            raise HTTPException(status_code=404)
        return await super().get_response(path, scope)


def resolve_static_path(controller, static_dir: str) -> Path:
    project_root = Path(controller.project_root)
    builtin_static = Path(__file__).resolve().parent / "static"
    builtin_static_alt = project_root / "resona_desktop_pet" / "web_server" / "static"
    default_static = project_root / static_dir
    if static_dir.strip().lower() == "html":
        candidate_paths = [
            builtin_static,
            builtin_static_alt,
            default_static
        ]
    else:
        candidate_paths = [
            default_static,
            builtin_static,
            builtin_static_alt
        ]
    for candidate in candidate_paths:
        if (candidate / "index.html").exists():
            return candidate
    return candidate_paths[0]

import random

def resolve_idle_image(controller, pack_id: str, outfit_id: str) -> Optional[str]:
    if not controller: return None
    
    pm = controller.config.pack_manager
    image_url = None
    
    try:
        pack_data = pm._get_pack_data(pack_id)
        outfits = pack_data.get("character", {}).get("outfits", [])
        
        target_outfit = next((o for o in outfits if o.get("id") == outfit_id), None)
        if not target_outfit:
             target_outfit = next((o for o in outfits if o.get("is_default")), None)
        
        if target_outfit:
            outfit_path = target_outfit.get("path")
            full_outfit_path = pm.packs_dir / pack_id / outfit_path
            sum_path = full_outfit_path / "sum.json"
            
            if sum_path.exists():
                with open(sum_path, "r", encoding="utf-8") as f:
                    sum_data = json.load(f)
                    
                    candidate_images = []
                    
                    for key in ["<E:smile>", "<E:normal>", "<E:default>"]:
                        if key in sum_data and sum_data[key]:
                            images = sum_data[key]
                            if not isinstance(images, list): images = [images]
                            
                            valid_images = []
                            for img_name in images:
                                for ext in [".png", ".jpg", ".jpeg"]:
                                    if (full_outfit_path / (img_name + ext)).exists():
                                        valid_images.append((img_name, ext))
                                        break
                            
                            if valid_images:
                                candidate_images = valid_images
                                break 
                    
                    if candidate_images:
                        def get_digit_sum(s):
                            return sum(int(c) for c in s if c.isdigit())
                        best_img = min(candidate_images, key=lambda x: (get_digit_sum(x[0]), len(x[0]), x[0]))
                        image_url = f"/packs/{pack_id}/{outfit_path}/{best_img[0]}{best_img[1]}"
    except Exception as e:
        print(f"Error resolving idle image: {e}")
        
    return image_url

def get_initial_pack_state(controller, pack_id: Optional[str] = None, outfit_id: Optional[str] = None):
    if not controller: return {}
    
    pm = controller.config.pack_manager
    active_pack = pack_id if pack_id else pm.active_pack_id
    default_outfit = outfit_id if outfit_id else controller.config.default_outfit
    
    image_url = resolve_idle_image(controller, active_pack, default_outfit)

    pack_data = pm._get_pack_data(active_pack) or {}
    pack_info = pack_data.get("pack_info", {})
    character_name = pack_data.get("character", {}).get("name") or "Unknown"
    
    all_packs = []
    try:
        for pack_dir in pm.packs_dir.iterdir():
            if pack_dir.is_dir() and (pack_dir / "pack.json").exists():
                try:
                    with open(pack_dir / "pack.json", "r", encoding="utf-8") as f:
                        pdata = json.load(f)
                        pinfo = pdata.get("pack_info", {})
                        all_packs.append({
                            "id": pack_dir.name,
                            "name": pinfo.get("name", pack_dir.name),
                            "description": pinfo.get("description", "")
                        })
                except: pass
    except: pass

    return {
        "active_pack": active_pack,
        "default_outfit": default_outfit,
        "character_name": character_name,
        "initial_image_url": image_url,
        "pack_metadata": {
            "name": pack_info.get("name", "Unknown"),
            "description": pack_info.get("description", "No description"),
            "author": pack_info.get("author", "Unknown"),
            "version": pack_info.get("version", "0.0.0")
        },
        "available_packs": all_packs
    }

def get_listening_state(controller):
    if not controller: return {}
    
    listening_texts = getattr(controller.config, "listening_texts", [])
    listen_text_entry = random.choice(listening_texts) if listening_texts else "Listening..."
    if isinstance(listen_text_entry, dict):
        listen_text = listen_text_entry.get("text", "Listening...")
    else:
        listen_text = str(listen_text_entry)
    
    
    return {
        "text": listen_text
    }

def set_controller(controller, loop):
    global controller_ref, main_loop
    controller_ref = controller
    main_loop = loop

def valid_pack(pm, name):
    return (isinstance(name, str) and name not in ("", ".", "..")
            and not any(ch in name for ch in "/\\:")
            and ((pm.packs_dir / name / "pack.json").is_file() or name == pm.active_pack_id))


@app.get("/audio/{ticket}")
async def session_audio(request: Request, ticket: str):
    root = (Path(controller_ref.project_root) / "TEMP").absolute()
    for session in list(session_manager.sessions.values()):
        if session.owner != request.state.owner or session.websocket is None:
            continue
        grant = session.audio.get(ticket)
        if grant and grant[1] > time.monotonic():
            path = grant[0]
            if (path.parent == root and path.suffix.lower() == ".wav" and path.resolve() == path
                    and path.is_file() and path.stat().st_nlink == 1):
                return FileResponse(path, media_type="audio/wav")
    return JSONResponse({"error": "Audio unavailable"}, 404)


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    if not controller_ref:
        return await websocket.close(code=1008)
    cfg = controller_ref.config
    port = cfg.html_port
    qq = bearer(websocket.headers, access.qq)
    owner = "qq" if qq else access.browser(websocket, port)
    if (not owner or not access.same_site(websocket.headers, port, required=not qq)
            or not access.connections.take()):
        return await websocket.close(code=1008)
    await websocket.accept()
    
    session = None
    try:
        init_data = await asyncio.wait_for(websocket.receive_json(), timeout=8)
        pack_id = init_data.get("pack_id", "default")
        sess_id = init_data.get("session_id")
        client_type = "qq_bridge" if qq else "web_app"

        if (pack_id == "default" or not pack_id) and controller_ref:
            pack_id = controller_ref.config.pack_manager.active_pack_id

        if not valid_pack(cfg.pack_manager, pack_id):
            return await websocket.close(code=1008)
        limit = max(1, cfg.html_max_connections)
        if sum(s.websocket is not None for s in session_manager.sessions.values()) >= limit:
            return await websocket.close(code=1013)
        session = session_manager.get_session(sess_id) if isinstance(sess_id, str) else None
        if not session or session.owner != owner:
            if len(session_manager.sessions) >= max(64, limit * 4):
                idle = [s for s in session_manager.sessions.values() if s.websocket is None]
                if not idle:
                    return await websocket.close(code=1013)
                session_manager.remove_session(min(idle, key=lambda s: s.last_active).session_id)
            session = session_manager.create_session(pack_id, 20)
            session.owner = owner
        session.audio.clear()
        rate = Window(60)
        
        session.select_pack(pack_id)
        session.socket_loop = asyncio.get_running_loop()
        session.websocket = websocket
        session.client_type = client_type
        session.touch()
        
        pack_state = get_initial_pack_state(controller_ref, pack_id=session.pack_id, outfit_id=session.outfit)
        
        await websocket.send_json({
            "type": "handshake_ack",
            "session_id": session.session_id,
            "config": {
                "stt_max_duration": controller_ref.config.stt_max_duration,
                "stt_silence_threshold": controller_ref.config.stt_silence_threshold,
                "sovits_enabled": controller_ref.config.sovits_enabled,
                "text_read_speed": controller_ref.config.text_read_speed,
                "base_display_time": controller_ref.config.base_display_time,
                **pack_state
            }
        })

        while True:
            msg = await websocket.receive_json()
            if session.websocket is not websocket:
                break
            if not rate.take() or (not qq and owner != access.browser(websocket, port)):
                return await websocket.close(code=1008)
            session.touch()
            msg_type = msg.get("type")

            if msg_type == "text_input":
                text = msg.get("text", "")
                if not isinstance(text, str) or len(text) > 8192:
                    return await websocket.close(code=1009)
                if text and controller_ref and main_loop:
                    asyncio.run_coroutine_threadsafe(
                        controller_ref.handle_web_query(text, session, session.origin),
                        main_loop
                    )

            elif msg_type == "start_recording":
                if controller_ref and main_loop:
                    asyncio.run_coroutine_threadsafe(
                        controller_ref.handle_web_start_recording(session, session.origin),
                        main_loop
                    )
            
            elif msg_type == "ping":
                await websocket.send_json({"type": "pong"})

            elif msg_type == "get_outfits":
                if controller_ref:
                    try:
                        pm = controller_ref.config.pack_manager
                        target_pack = session.pack_id
                        pack_data = pm._get_pack_data(target_pack)
                        outfits = pack_data.get("character", {}).get("outfits", [])
                        
                        outfit_list = []
                        for o in outfits:
                            outfit_list.append({
                                "id": o.get("id"),
                                "name": o.get("name", o.get("id")),
                                "is_default": o.get("is_default", False),
                                "path": o.get("path")
                            })
                        
                        await websocket.send_json({
                            "type": "outfits_list",
                            "pack_id": target_pack,
                            "outfits": outfit_list,
                            "current_outfit": session.outfit or controller_ref.config.default_outfit
                        })
                    except Exception as e:
                         await websocket.send_json({"type": "error", "message": "Failed to get outfits"})

            elif msg_type == "set_outfit":
                outfit_id = msg.get("outfit_id")
                if outfit_id:
                    session.outfit = outfit_id
                    if controller_ref:
                        image_url = resolve_idle_image(controller_ref, session.pack_id, outfit_id)
                        
                        await websocket.send_json({
                            "type": "outfit_changed",
                            "outfit_id": outfit_id,
                            "image_url": image_url
                        })


            elif msg_type == "settings_update":
                settings = msg.get("settings", {})
                if controller_ref and main_loop and settings:
                    if "active_pack" in settings:
                         pack_id = settings["active_pack"]
                         if not valid_pack(cfg.pack_manager, pack_id):
                             return await websocket.close(code=1008)
                         asyncio.run_coroutine_threadsafe(
                             controller_ref.handle_web_pack_switch(pack_id, session, websocket),
                             main_loop
                         )
                    else:
                        await websocket.send_json({"type": "error", "message": "Change settings on desktop"})

    except Exception as e:
        pass
    finally:
        if session and session.websocket is websocket:
            session.websocket = None
            session.audio.clear()

@app.post("/upload_audio")
async def upload_audio(
    request: Request,
    file: UploadFile = File(...), 
    session_id: str = Form(...)
):
    if not controller_ref:
        return JSONResponse({"error": "Backend not ready"}, status_code=503)
    session = session_manager.get_session(session_id)
    if not session or session.owner != request.state.owner:
        return JSONResponse({"error": "Invalid session"}, status_code=404)
    if not controller_ref.config.stt_enabled:
        return JSONResponse({"error": "请先安装并开启 STT"}, status_code=409)
    if not main_loop or not main_loop.is_running() or session.websocket is None:
        return JSONResponse({"error": "Audio session offline"}, status_code=503)

    if file.size is None or file.size > MAX_AUDIO:
        return JSONResponse({"error": "Audio too large"}, status_code=413)
    if (file.content_type or "").split(";")[0] not in ("audio/webm", "audio/wav", "audio/x-wav", "audio/ogg", "audio/mp4"):
        return JSONResponse({"error": "Unsupported audio"}, status_code=415)
    origin = session.origin
    upload_dir = Path(controller_ref.project_root) / controller_ref.config.html_upload_dir
    source = upload_dir / f"web_audio_{uuid.uuid4().hex}.wav"
    converted = source.with_name(f"{source.stem}_converted.wav")
    dispatched = False
    try:
        upload_dir.mkdir(parents=True, exist_ok=True)
        with source.open("xb") as buffer:
            remaining = MAX_AUDIO
            while block := file.file.read(65536):
                remaining -= len(block)
                if remaining < 0:
                    return JSONResponse({"error": "Audio too large"}, status_code=413)
                buffer.write(block)
        if not await asyncio.to_thread(convert_to_wav, source, converted):
            return JSONResponse({"error": "Audio conversion failed. Check ffmpeg."}, status_code=500)
        job = controller_ref.handle_web_audio(str(converted), session, origin)
        try:
            future = asyncio.run_coroutine_threadsafe(job, main_loop)
        except Exception:
            job.close()
            raise
        # The callback also covers cancellation before the coroutine starts.
        future.add_done_callback(lambda _: converted.unlink(missing_ok=True))
        dispatched = True
        return {"status": "processing"}
    except Exception as exc:
        return JSONResponse({"error": "Audio processing failed"}, status_code=500)
    finally:
        source.unlink(missing_ok=True)
        if not dispatched:
            converted.unlink(missing_ok=True)


@app.get("/")
async def get_index():
    if controller_ref and not controller_ref.config.html_webpage_enabled:
        return JSONResponse({"error": "Web page disabled"}, status_code=404)
    if controller_ref:
        static_path = resolve_static_path(controller_ref, controller_ref.config.html_static_dir)
        index_path = static_path / "index.html"
        has_marker = False
        size = None
        mtime = None
        try:
            size = index_path.stat().st_size
            mtime = index_path.stat().st_mtime
            with open(index_path, "r", encoding="utf-8") as f:
                has_marker = "__RES_WEB_VERSION" in f.read()
        except Exception:
            pass
        print(f"[Web] index.html marker={has_marker} size={size} mtime={mtime}")
        return FileResponse(index_path, headers={
            "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
            "Pragma": "no-cache",
            "Expires": "0"
        })
    return JSONResponse({"error": "Server not ready"}, status_code=503)

class WebServerThread(threading.Thread):
    def __init__(self, controller, loop, host, port, static_dir):
        super().__init__()
        self.controller = controller
        self.loop = loop
        self.host = "127.0.0.1"  # Never inherit public bindings from older config files.
        self.port = port
        self.static_dir = static_dir
        self.daemon = True
        self.stop_event = threading.Event()
        self.server = None
        from resona_desktop_pet.cleanup_manager import register_cleanup
        register_cleanup(self.stop)

    def stop(self):
        self.stop_event.set()
        if self.server is not None:
            self.server.should_exit = True
        if self.is_alive() and threading.current_thread() is not self:
            self.join(timeout=3)

    def run(self):
        set_controller(self.controller, self.loop)
        
        static_path = resolve_static_path(self.controller, self.static_dir)
        print(f"[Web] Static path: {static_path}")
        access.start(self.controller.project_root, self.controller.config.html_webpage_enabled)
        print(f"[Web] Local access http://127.0.0.1:{self.port}")

        packs_path = Path(self.controller.project_root) / "packs"
        app.mount("/packs", PackAssetFiles(directory=str(packs_path)), name="packs")
        
        if self.controller.config.html_webpage_enabled:
            app.mount("/static", StaticFiles(directory=str(static_path), html=True), name="static")

        config = uvicorn.Config(app, host=self.host, port=self.port, log_level="error", log_config=None, proxy_headers=False, ws_max_size=65536)
        self.server = uvicorn.Server(config)
        if not self.stop_event.is_set():
            self.server.run()
        self.stop_event.set()

class ExternalWSServerThread(threading.Thread):
    def __init__(self, controller, loop, host, port):
        super().__init__()
        self.controller = controller
        self.loop = loop
        self.host = "127.0.0.1"  # Never inherit public bindings from older config files.
        self.port = port
        self.daemon = True
        self._sockets = {} 
        self._pending = {}
        self._key = None
        self._connections = Window(60)

    def _format_ws_log(self, message: str) -> str:
        if not isinstance(message, str):
            message = str(message)
        if len(message) <= 800:
            return message
        head = message[:320]
        tail = message[-200:]
        return f"{head} ... ({len(message)} chars) ... {tail}"

    async def _handle_connection(self, websocket):
        if (not bearer(websocket.request.headers, self._key) or not self._connections.take()):
            await websocket.close(code=1008)
            return
        role = None
        rate = Window(60)
        try:
            async for message in websocket:
                if not rate.take():
                    await websocket.close(code=1008)
                    return
                try:
                    print(f"[ExternalWS] Message received: {loggable(self._format_ws_log(message))}")
                    data = json.loads(message)
                    if not isinstance(data, dict):
                        if self.controller.config.external_ws_return_status:
                            await websocket.send(json.dumps({"status": "error", "message": "Message must be a JSON object"}))
                        continue
                    
                    msg_type = data.get("type")
                    if msg_type == "mcp_register":
                        role = data.get("role")
                        prefixes = data.get("prefixes", [])
                        if role:
                            self._sockets[role] = {
                                "socket": websocket,
                                "prefixes": prefixes
                            }
                            print(f"[ExternalWS] Role registered: {role} (Prefixes: {prefixes})")
                        if self.controller.config.external_ws_return_status:
                            await websocket.send(json.dumps({"status": "ok", "message": f"Registered as {role}"}))
                        continue
                    if msg_type == "mcp_response":
                        req_id = data.get("id")
                        future = self._pending.pop(req_id, None)
                        if future and not future.done():
                            future.set_result(data)
                        continue
                    if msg_type == "mcp_request":
                        req_id = data.get("id") or f"mcp-{int(time.time() * 1000)}"
                        
                        target = data.get("target")
                        if not target:
                            method = data.get("method", "")
                            params = data.get("params", {})
                            action = data.get("action", "")
                            tool_name = params.get("name", "") or action or method
                            
                            for r, info in self._sockets.items():
                                if any(tool_name.startswith(p + "_") or p in tool_name for p in info.get("prefixes", [])):
                                    target = r
                                    break
                            
                            if not target:
                                if "minecraft" in tool_name: target = "minecraft_mod"
                                elif "sts" in tool_name: target = "sts_mod"

                        target_info = self._sockets.get(target)
                        target_socket = target_info["socket"] if target_info else None
                        
                        if not target_socket:
                            mod_roles = [r for r in self._sockets.keys() if r.endswith("_mod")]
                            if mod_roles:
                                target = mod_roles[0]
                                target_socket = self._sockets[target]["socket"]

                        if not target_socket:
                            print(f"[ExternalWS] MCP request failed: target '{target}' not connected")
                            await websocket.send(json.dumps({"type": "mcp_response", "id": req_id, "status": "error", "message": f"Target mod '{target}' not connected"}))
                            continue
                            
                        data["id"] = req_id
                        loop = asyncio.get_running_loop()
                        future = loop.create_future()
                        self._pending[req_id] = future
                        try:
                            await target_socket.send(json.dumps(data))
                        except Exception:
                            self._pending.pop(req_id, None)
                            if target in self._sockets:
                                del self._sockets[target]
                            print(f"[ExternalWS] MCP request failed: send to '{target}' failed")
                            await websocket.send(json.dumps({"type": "mcp_response", "id": req_id, "status": "error", "message": f"Send to '{target}' failed"}))
                            continue
                        try:
                            resp = await asyncio.wait_for(future, timeout=2.5)
                        except asyncio.TimeoutError:
                            resp = {"type": "mcp_response", "id": req_id, "status": "error", "message": "timeout"}
                        self._pending.pop(req_id, None)
                        await websocket.send(json.dumps(resp))
                        continue

                    if msg_type == "log":
                        level = data.get("level", "info")
                        message_text = data.get("message", "")
                        if message_text:
                            print(f"[ExternalWS:{level}] {loggable(message_text)}")
                        if self.controller.config.external_ws_return_status:
                            await websocket.send(json.dumps({"status": "ok", "message": "log received"}))
                        continue

                    if msg_type == "config_request":
                        cfg = self.controller.config.get_llm_config() if self.controller else {}
                        await websocket.send(json.dumps({
                            "type": "config_response",
                            "id": data.get("id"),
                            "max_tokens": cfg.get("max_tokens", 512),
                            "temperature": cfg.get("temperature", 0.7),
                            "top_p": cfg.get("top_p", 1.0)
                        }))
                        continue

                    if msg_type == "llm_request":
                        req_id = data.get("id") or f"llm-{int(time.time() * 1000)}"
                        try:
                            messages = data.get("messages") or []
                            temperature = data.get("temperature", 0.7)
                            top_p = data.get("top_p", 1.0)
                            max_tokens = data.get("max_tokens", 500)
                            result = await self.controller.llm_backend.query_raw(
                                messages=messages,
                                temperature=temperature,
                                top_p=top_p,
                                max_tokens=max_tokens
                            )
                            await websocket.send(json.dumps({
                                "type": "llm_response",
                                "id": req_id,
                                "status": "ok",
                                "raw_text": result.get("raw_text", ""),
                                "reasoning": result.get("reasoning", "")
                            }))
                        except Exception as e:
                            print(f"[ExternalWS] llm_request failed: {e}")
                            await websocket.send(json.dumps({"type": "llm_response", "id": req_id, "status": "error", "message": "Request failed"}))
                        continue

                    if msg_type == "task_finished":
                        report = data.get("report")
                        mode = data.get("mode")
                        if report:
                            print(f"[ExternalWS] Subagent result ({mode}): {loggable(report)}")
                        if self.controller.llm_backend:
                            self.controller.llm_backend.set_subagent_result(mode, report)
                        if self.controller.config.external_ws_return_status:
                            await websocket.send(json.dumps({"status": "ok", "message": "report stored"}))
                        continue

                    question = data.get("question")
                    if not question or not isinstance(question, str) or not question.strip():
                        if self.controller.config.external_ws_return_status:
                            await websocket.send(json.dumps({"status": "error", "message": "JSON must contain a non-empty 'question' string field"}))
                        continue

                    if self.controller.config.external_ws_ignore_if_busy and self.controller.is_busy:
                        print(f"[ExternalWS] Program is busy, ignoring question: {loggable(question)}")
                        if self.controller.config.external_ws_return_status:
                             await websocket.send(json.dumps({"status": "ignored", "message": "Program is busy"}))
                        continue
                        
                    print(f"[ExternalWS] Question received: {loggable(question)}")
                    self.controller.external_query_signal.emit(question)
                    
                    if self.controller.config.external_ws_return_status:
                        await websocket.send(json.dumps({"status": "ok", "message": "Question submitted"}))

                except json.JSONDecodeError:
                    if self.controller.config.external_ws_return_status:
                        await websocket.send(json.dumps({"status": "error", "message": "Invalid JSON format"}))
                    continue
        except Exception as e:
            print(f"[ExternalWS] Connection error: {e}")
        finally:
            if role and self._sockets.get(role, {}).get("socket") == websocket:
                del self._sockets[role]
                print(f"[ExternalWS] Role disconnected: {role}")

    async def _start_server(self):
        print(f"[ExternalWS] Listening on ws://{self.host}:{self.port}")
        self._key = local_key(self.controller.project_root, "external", create=True)
        async with websockets.serve(self._handle_connection, self.host, self.port,
                                    origins=[None], max_size=65536):
            await asyncio.Future() 

    def run(self):
        new_loop = asyncio.new_event_loop()
        asyncio.set_event_loop(new_loop)
        try:
            new_loop.run_until_complete(self._start_server())
        except Exception as e:
            print(f"[ExternalWS] Server failed: {e}")
