"""Optional services live in their respective release archives."""
from .llm_backend import LLMBackend
from .mcp_manager import MCPManager

__all__ = ["LLMBackend", "MCPManager"]


def __getattr__(name):
    from importlib import import_module
    packages = {"SoVITSManager": "sovits_manager", "TTSBackend": "tts_backend", "STTBackend": "stt_backend"}
    if name in packages:
        return getattr(import_module("." + packages[name], __name__), name)
    raise AttributeError(name)
