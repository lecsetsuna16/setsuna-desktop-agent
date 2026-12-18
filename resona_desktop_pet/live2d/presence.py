"""Read-only user presence for the Live2D renderer: seconds since the last keyboard/mouse input.

Uses GetLastInputInfo, which only reads a system timestamp; it does not hook, register or
swallow any input. The renderer uses it to let the character get drowsy while the user is
away from the computer and to wake her as soon as the user is back.
"""
import ctypes
import sys
from PySide6.QtCore import QObject, QTimer


class _LastInputInfo(ctypes.Structure):
    _fields_ = [("cbSize", ctypes.c_uint), ("dwTime", ctypes.c_uint)]


def idle_seconds():
    """Seconds since the last user input, or None when unavailable (non-Windows or API failure)."""
    if sys.platform != "win32":
        return None
    info = _LastInputInfo()
    info.cbSize = ctypes.sizeof(info)
    if not ctypes.windll.user32.GetLastInputInfo(ctypes.byref(info)):
        return None
    # GetTickCount wraps every ~49.7 days; unsigned subtraction keeps the difference correct.
    return ((ctypes.windll.kernel32.GetTickCount() - info.dwTime) & 0xFFFFFFFF) / 1000.0


class PresenceController(QObject):
    def __init__(self, window, interval_ms=2000, reader=idle_seconds):
        super().__init__(window)
        self.window = window
        self.reader = reader
        self.timer = QTimer(self)
        self.timer.setInterval(interval_ms)
        self.timer.timeout.connect(self.poll)
        self.timer.start()

    def poll(self):
        canvas = getattr(self.window.character, "_live2d", None)
        seconds = self.reader()
        if canvas is None or seconds is None:
            return
        canvas.send("presence", {"idle_seconds": round(seconds, 1)})
