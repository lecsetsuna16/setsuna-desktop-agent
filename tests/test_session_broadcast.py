import asyncio
from types import SimpleNamespace
import unittest

from resona_desktop_pet.web_server.session_manager import SessionManager


class SessionBroadcastTests(unittest.IsolatedAsyncioTestCase):
    async def test_timer_audio_uses_separate_handles_and_no_local_path(self):
        from pathlib import Path
        manager = SessionManager()
        events = []
        async def collect(event):
            events.append(event)
        for i in range(2):
            session = manager.create_session("pack", 2)
            session.websocket = SimpleNamespace(send_json=collect)
        path = str(Path("TEMP/timer.wav").absolute())
        message = {"type": "timer_event", "task": {"audio_path": path}}
        await manager.broadcast_to_pack("pack", message)
        self.assertNotIn("audio_path", repr(events))
        self.assertEqual(len(set(e["task"]["audio_url"] for e in events)), 2)
        self.assertEqual(message["task"]["audio_path"], path)

    async def test_expiry_during_send_does_not_abort_broadcast(self):
        for targeted in (False, True):
            with self.subTest(targeted=targeted):
                manager = SessionManager()
                first = manager.create_session('pack', 2)
                expired = manager.create_session('pack', 2)
                last = manager.create_session('pack', 2)
                expired.last_active = 0
                entered, release = asyncio.Event(), asyncio.Event()
                delivered = []

                async def first_send(message):
                    entered.set()
                    await release.wait()
                    delivered.append(('first', message))

                async def last_send(message):
                    delivered.append(('last', message))

                first.websocket = SimpleNamespace(send_json=first_send)
                last.websocket = SimpleNamespace(send_json=last_send)
                message = {'type': 'test'}
                operation = (manager.broadcast_to_pack('pack', message) if targeted
                             else manager.broadcast_all(message))
                task = asyncio.create_task(operation)
                await asyncio.wait_for(entered.wait(), 1)
                manager.cleanup_inactive(1)
                release.set()
                await asyncio.wait_for(task, 1)
                self.assertEqual(delivered, [('first', message), ('last', message)])
