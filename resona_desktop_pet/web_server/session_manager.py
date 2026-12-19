import uuid
import secrets
from pathlib import Path
import time
import asyncio
from typing import Dict, Optional
from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from fastapi import WebSocket
from ..backend.conversation import ConversationHistory

WEB_SOURCES = {"qq_bridge", "web_app"}


def trusted_web_source(client_type) -> str:
    """Web clients choose their own client_type: it may label the channel, never grant desktop rights."""
    return client_type if isinstance(client_type, str) and client_type in WEB_SOURCES else "web_client"


class ClientSession:
    def __init__(self, session_id: str, pack_id: str, history_max_rounds: int):
        self.session_id = session_id
        self.owner = None
        self.audio = {}
        self.pack_id = pack_id
        self.client_type = "unknown"
        self.outfit = None
        self.history = ConversationHistory(max_rounds=history_max_rounds)
        self.last_active = time.time()
        self.websocket: Optional["WebSocket"] = None
        self.settings = {}
        self.socket_loop = None
        self.turn_lock = asyncio.Lock()

    def select_pack(self, pack_id):
        if pack_id != self.pack_id:
            self.audio.clear()
            self.history = ConversationHistory(max_rounds=self.history.max_rounds)
            self.outfit = None
            self.pack_id = pack_id

    @property
    def origin(self):
        return self.websocket, self.history

    def owns(self, origin):
        socket, history = origin
        return socket is not None and socket is self.websocket and history is self.history

    async def send_json(self, message, origin=None):
        """Keep a turn on its original connection, including across a reconnect."""
        origin = origin or self.origin
        if not self.owns(origin):
            return False

        async def deliver(message):
            if not self.owns(origin):
                return False
            # Issue a short-lived per-connection handle. Never send local paths.
            body = message.get("task") if message.get("type") == "timer_event" else message
            if isinstance(body, dict) and "audio_path" in body:
                body = dict(body)
                local = body.pop("audio_path")
                body.pop("audio_url", None)
                if local:
                    ticket = secrets.token_urlsafe(24)
                    if len(self.audio) >= 16:
                        del self.audio[next(iter(self.audio))]
                    self.audio[ticket] = (Path(local).absolute(), time.monotonic() + 300)
                    body["audio_url"] = "/audio/" + ticket
                message = dict(message, task=body) if "task" in message else body
            await origin[0].send_json(message)
            return True

        try:
            loop = self.socket_loop
            if loop is None or loop is asyncio.get_running_loop():
                return await deliver(message)
            if not loop.is_running():
                return False
            pending = deliver(message)
            try:
                future = asyncio.run_coroutine_threadsafe(pending, loop)
            except RuntimeError:
                pending.close()
                return False
            return await asyncio.wrap_future(future)
        except Exception:
            # A peer can leave at any await. Never swallow task cancellation.
            return False

    def touch(self):
        self.last_active = time.time()

class SessionManager:
    def __init__(self):
        self.sessions: Dict[str, ClientSession] = {}

    def create_session(self, pack_id: str, max_rounds: int) -> ClientSession:
        sid = str(uuid.uuid4())
        session = ClientSession(sid, pack_id, max_rounds)
        self.sessions[sid] = session
        return session

    def get_session(self, sid: str) -> Optional[ClientSession]:
        return self.sessions.get(sid)
    
    def remove_session(self, sid: str):
        if sid in self.sessions:
            del self.sessions[sid]

    def cleanup_inactive(self, timeout: int):
        now = time.time()
        expired = [sid for sid, s in self.sessions.items()
                   if s.websocket is None and now - s.last_active > timeout]
        for sid in expired:
            del self.sessions[sid]

    async def broadcast_to_pack(self, pack_id: str, message: dict):
        for session in list(self.sessions.values()):
            if session.pack_id == pack_id and session.websocket:
                await session.send_json(message)

    async def broadcast_all(self, message: dict):
        for session in list(self.sessions.values()):
            if session.websocket:
                await session.send_json(message)


session_manager = SessionManager()
