import atexit
import signal
import sys
import logging
import threading
import os
from typing import Callable, List

logger = logging.getLogger("Cleanup")

class CleanupManager:
    _instance = None
    _cleanup_callbacks: List[Callable] = []
    _is_cleaning_up = False

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = CleanupManager()
        return cls._instance

    def __init__(self):
        if CleanupManager._instance is not None:
            raise Exception("This class is a singleton!")
        signal.signal(signal.SIGINT, self._handle_signal)
        signal.signal(signal.SIGTERM, self._handle_signal)
        atexit.register(self.cleanup)

    def register(self, callback: Callable):
        if callback not in self._cleanup_callbacks:
            self._cleanup_callbacks.append(callback)

    def unregister(self, callback: Callable):
        if callback in self._cleanup_callbacks:
            self._cleanup_callbacks.remove(callback)

    def _handle_signal(self, signum, frame):
        logger.info(f"Received signal {signum}, cleaning up...")
        self.cleanup()
        sys.exit(0)

    def cleanup(self):
        if self._is_cleaning_up:
            return
        self._is_cleaning_up = True
        logger.info("Starting cleanup...")

        completed = threading.Event()
        def _force_exit_watchdog():
            if not completed.wait(15):
                logger.warning("Cleanup timeout (15s), forcing exit...")
                os._exit(1)

        watchdog = threading.Thread(target=_force_exit_watchdog, daemon=True)
        watchdog.start()

        try:
            for callback in reversed(self._cleanup_callbacks):
                try:
                    callback()
                except Exception as e:
                    logger.error(f"Error during cleanup callback: {e}")

            logger.info("Cleanup complete.")
        finally:
            completed.set()

cleanup_manager = CleanupManager.get_instance()
def register_cleanup(callback: Callable):
    cleanup_manager.register(callback)
