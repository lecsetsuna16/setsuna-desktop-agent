"""Session state is independent of the optional FastAPI service."""
from .session_manager import ClientSession, SessionManager, session_manager


def __getattr__(name):
    if name in ("WebServerThread", "ExternalWSServerThread"):
        from . import server
        return getattr(server, name)
    raise AttributeError(name)
