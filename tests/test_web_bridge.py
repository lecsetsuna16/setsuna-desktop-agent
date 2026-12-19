from pathlib import Path
from types import SimpleNamespace
import unittest
import tempfile
from unittest.mock import patch, AsyncMock
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect
from websockets.datastructures import Headers
from resona_desktop_pet.config import ConfigManager
from resona_desktop_pet.web_server import server
from resona_desktop_pet.web_server.access import WebAccess, Window, local_key, MAX_AUDIO
from resona_desktop_pet.cleanup_manager import cleanup_manager

ROOT = Path(__file__).resolve().parents[1]
URL = "http://127.0.0.1:8000"
WS = "ws://127.0.0.1:8000/ws"
ORIGIN = {"origin": URL}


class WebBridgeTests(unittest.TestCase):
    def setUp(self):
        self.config = ConfigManager(str(ROOT / 'config.example.cfg'))
        self.config.pack_manager.set_active_pack('setsuna')
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        (self.root / "packs").mkdir()
        self.controller = SimpleNamespace(config=self.config, project_root=self.root)
        self.access = WebAccess()
        self.access.start(self.root, True)
        for target, name, value in ((server, "access", self.access),
                                    (server, "controller_ref", self.controller),
                                    (server.session_manager, "sessions", {})):
            p = patch.object(target, name, value)
            p.start()
            self.addCleanup(p.stop)
        context = TestClient(server.app, base_url=URL)
        self.client = context.__enter__()
        self.addCleanup(context.__exit__, None, None, None)
        self.qq = {"authorization": "Bearer " + self.access.qq}

    def pair(self, client):
        response = client.post("/pair", headers=ORIGIN.copy(), data={"code": self.access.web},
                               follow_redirects=False)
        self.assertEqual(response.status_code, 303)
        self.assertIn("httponly", response.headers["set-cookie"].lower())
        self.assertNotIn(self.access.web, response.headers["set-cookie"])

    def test_qq_handshake_ping_and_reconnect_with_web_page_enabled(self):
        self.assertEqual(self.client.get('/').status_code, 200)
        with self.client.websocket_connect(WS, headers=self.qq) as ws:
            ws.send_json({'client_type': 'qq', 'pack_id': 'setsuna'})
            ack = ws.receive_json()
            self.assertEqual(ack['type'], 'handshake_ack')
            sid = ack['session_id']
            ws.send_json({'type': 'ping'})
            self.assertEqual(ws.receive_json()['type'], 'pong')
        with self.client.websocket_connect(WS, headers=self.qq) as ws:
            ws.send_json({'client_type': 'qq', 'session_id': sid})
            self.assertEqual(ws.receive_json()['session_id'], sid)

    def test_disabled_page_does_not_disable_qq_websocket(self):
        self.config.set('HTML', 'webpage_enabled', False)
        self.access.start(self.root, False)
        self.assertEqual(self.client.get('/').status_code, 404)
        with self.client.websocket_connect(WS, headers=self.qq) as ws:
            ws.send_json({'client_type': 'qq'})
            self.assertTrue(ws.receive_json()['session_id'])

    def test_http_pairing_origin_and_limits(self):
        c = self.client
        self.assertEqual(c.get("/", headers={"host": "other.invalid"}).status_code, 403)
        self.assertEqual(c.get("/static/js/main.js").status_code, 401)
        self.assertEqual(c.post('/pair', data={"code": self.access.web}).status_code, 403)
        self.assertEqual(c.post('/pair', headers=ORIGIN.copy(), data={"code": "wrong"}).status_code, 403)
        self.pair(c)
        self.assertIn("main.js", c.get("/").text)
        self.assertEqual(c.get("/__static_info").status_code, 404)
        self.assertEqual(c.get("/temp/file.txt").status_code, 404)
        self.assertEqual(c.post("/upload_audio", headers={"origin": "null"}).status_code, 403)
        self.assertEqual(c.post("/upload_audio", headers={**ORIGIN, "content-length": str(MAX_AUDIO+65537)}).status_code, 413)
        self.access.upload = Window(1)
        self.assertEqual(c.post("/upload_audio", headers=ORIGIN.copy()).status_code, 422)
        self.assertEqual(c.post("/upload_audio", headers=ORIGIN.copy()).status_code, 429)

    def test_websocket_requires_credentials_and_origin(self):
        for headers in ({}, ORIGIN, {**self.qq, **ORIGIN}, {"authorization": "Bearer wrong"}):
            with self.assertRaises(WebSocketDisconnect), self.client.websocket_connect(WS,headers=headers):
                self.fail("unauthorized connection")
        self.pair(self.client)
        for headers in ({}, {"origin": "http://other.invalid"}):
            with self.assertRaises(WebSocketDisconnect), self.client.websocket_connect(WS,headers=headers):
                self.fail("invalid origin")
        with self.client.websocket_connect(WS, headers=ORIGIN.copy()) as ws:
            ws.send_json({"client_type":"qq_bridge"})
            sid = ws.receive_json()["session_id"]
            self.assertEqual(server.session_manager.get_session(sid).client_type,"web_app")

    def test_audio_is_private_even_between_paired_clients(self):
        with TestClient(server.app,base_url=URL) as other:
            self.pair(self.client)
            self.pair(other)
            with self.client.websocket_connect(WS,headers=ORIGIN.copy()) as ws:
                ws.send_json({})
                sid = ws.receive_json()["session_id"]
                sess = server.session_manager.get_session(sid)
                temp = self.root / "TEMP"
                temp.mkdir()
                wav = temp / "output.wav"
                wav.write_bytes(b"test")
                self.client.portal.call(sess.send_json, {"type":"speak","audio_path":str(wav)})
                msg = ws.receive_json()
                self.assertNotIn("audio_path", msg)
                link = msg["audio_url"]
                self.assertNotIn(str(temp),link)
                self.assertEqual(self.client.get(link).content,b"test")
                self.assertEqual(other.get(link).status_code,404)
                with other.websocket_connect(WS,headers=ORIGIN.copy()) as second:
                    second.send_json({"session_id":sid})
                    self.assertNotEqual(second.receive_json()["session_id"],sid)
                response = other.post("/upload_audio", headers=ORIGIN.copy(), data={"session_id":sid},
                                      files={"file":("test.wav",b"x","audio/wav")})
                self.assertEqual(response.status_code,404)
                sess.audio[link.split("/")[-1]] = (wav,0)
                self.assertEqual(self.client.get(link).status_code,404)

    def test_default_start_does_not_broadcast_udp(self):
        thread = server.WebServerThread(self.controller, None, '0.0.0.0', 8000, 'html')
        try:
            self.assertEqual(thread.host,'127.0.0.1')
            with patch.object(server.app, 'mount') as mount, patch.object(server.uvicorn, 'Server'), \
                 patch('socket.socket') as sock:
                thread.run()
                sock.assert_not_called()
                self.assertNotIn('/temp', [c.args[0] for c in mount.call_args_list])
        finally:
            cleanup_manager.unregister(thread.stop)


class ExternalTests(unittest.IsolatedAsyncioTestCase):
    async def test_separate_bearer_and_no_browser(self):
        with tempfile.TemporaryDirectory() as tmp:
            thread = server.ExternalWSServerThread(SimpleNamespace(), None,"0.0.0.0",12345)
            self.assertEqual(thread.host,"127.0.0.1")
            thread._key = local_key(tmp, "external", create=True)
            self.assertEqual(thread._key, local_key(tmp, "external"))
            qq = local_key(tmp,"qq",create=True)
            for token,origin,accepted in [("",None,False),(qq,None,False),
                                          (thread._key, URL, False),(thread._key,None,True)]:
                headers = Headers()
                if token:
                    headers["Authorization"] = "Bearer " + token
                if origin:
                    headers["Origin"] = origin
                ws = AsyncMock()
                ws.request = SimpleNamespace(headers=headers)
                ws.__aiter__.return_value = []
                await thread._handle_connection(ws)
                self.assertEqual(ws.close.await_count, 0 if accepted else 1)
