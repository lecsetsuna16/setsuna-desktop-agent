"""Local browser pairing and separate credentials for non-browser clients."""
from collections import deque
from pathlib import Path
import hmac
import os
import re
import secrets
import time

from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse

MAX_AUDIO = 8 * 1024 * 1024
PAIR_PAGE = """<!doctype html><html lang="zh"><meta charset="utf-8">
<title>连接雪菜桌宠</title><style>body{font:17px/1.7 system-ui;max-width:30em;margin:12vh auto;
padding:1.5em}input,button{font:inherit;padding:.5em}input{width:70%}</style>
<h2>连接雪菜桌宠</h2><p>请从桌宠安装目录打开 <b>.setsuna-access/web.key</b>，
复制其中的配对码。只在本机桌宠页面输入，切勿分享。</p>
<form method="post" action="/pair"><input type="password" required autocomplete="off"
aria-label="配对码" name="code" maxlength="64"> <button>连接</button></form></html>"""


def local_key(root, role, *, create=False):
    if role not in ("web", "qq", "external"):
        raise ValueError("Unknown client")
    folder = Path(root).resolve() / ".setsuna-access"
    file = folder / (role + ".key")
    if file.resolve() != file or folder.resolve() != folder:
        raise ValueError("Use a local key directory")
    if create:
        folder.mkdir(mode=0o700, exist_ok=True)
        try:
            fd = os.open(file, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        except FileExistsError:
            pass
        else:
            with os.fdopen(fd, "w", encoding="ascii") as handle:
                handle.write(secrets.token_urlsafe(32))
    if not file.is_file() or file.stat().st_nlink != 1 or file.stat().st_size > 64:
        raise ValueError("Invalid key file")
    value = file.read_text(encoding="ascii").strip()
    if not re.fullmatch(r"[a-zA-Z0-9_-]{43}", value):
        raise ValueError("Check local pairing key")
    return value


def bearer(headers, key):
    auth = headers.get_all("Authorization") if hasattr(headers, "get_all") else headers.getlist("authorization")
    return bool(key and "origin" not in headers and len(auth) == 1 and auth[0].isascii()
                and hmac.compare_digest(auth[0], "Bearer " + key))


class Window:
    def __init__(self, count, seconds=60):
        self.events = deque(maxlen=count)
        self.seconds = seconds

    def take(self):
        now = time.monotonic()
        while self.events and self.events[0] <= now - self.seconds:
            self.events.popleft()
        if len(self.events) >= self.events.maxlen:
            return False
        self.events.append(now)
        return True


class WebAccess:
    def __init__(self):
        self.sessions = {}
        self.login = Window(12)
        self.upload = Window(20)
        self.connections = Window(60)
        self.web = self.qq = None

    def start(self, root, enabled):
        self.sessions.clear()
        self.qq = local_key(root, "qq", create=True)
        self.web = local_key(root, "web", create=True) if enabled else None

    @staticmethod
    def same_site(headers, port, *, required):
        hosts = headers.getlist("host")
        origins = headers.getlist("origin")
        allowed = {f"localhost:{port}", f"127.0.0.1:{port}"}
        if port == 80:
            allowed.update(("localhost", "127.0.0.1"))
        if len(hosts) != 1 or hosts[0] not in allowed:
            return False
        return origins == ["http://" + hosts[0]] or (not required and not origins)

    def browser(self, connection, port):
        sid = connection.cookies.get(f"setsuna_{port}")
        if self.web and sid and self.sessions.get(sid, 0) > time.monotonic():
            return sid
        return None

    async def http(self, request, call_next, port):
        path = request.url.path
        post = request.method == "POST"
        if not self.same_site(request.headers, port, required=post):
            return JSONResponse({"error": "Invalid host or origin"}, 403)
        if not self.web:
            return JSONResponse({"error": "Web page disabled"}, 404)
        if post:
            if path not in ("/pair", "/upload_audio"):
                return JSONResponse({"error": "Unknown action"}, 404)
            sizes = request.headers.getlist("content-length")
            if ("transfer-encoding" in request.headers or len(sizes) != 1
                    or not re.fullmatch("[0-9]{1,10}", sizes[0])):
                return JSONResponse({"error": "Content length required"}, 411)
            if int(sizes[0]) > (1024 if path == "/pair" else MAX_AUDIO + 65536):
                return JSONResponse({"error": "Request too large"}, 413)
        if path == "/pair" and post:
            if not self.login.take():
                return JSONResponse({"error": "请稍后再试"}, 429)
            if request.headers.get("content-type", "").split(";")[0] != "application/x-www-form-urlencoded":
                return JSONResponse({"error": "Invalid form"}, 415)
            code = (await request.form()).get("code", "").strip()
            if not code.isascii() or not hmac.compare_digest(self.web, code):
                return HTMLResponse(PAIR_PAGE + "<p>配对码不正确，请重试。</p>", 403)
            sid = secrets.token_urlsafe(32)
            if len(self.sessions) >= 64:
                del self.sessions[next(iter(self.sessions))]
            self.sessions[sid] = time.monotonic() + 43200
            response = RedirectResponse("/", status_code=303)
            response.set_cookie(f"setsuna_{port}", sid, httponly=True, samesite="strict", max_age=43200)
            return response
        owner = self.browser(request, port)
        if not owner:
            if path == "/" and request.method == "GET":
                return HTMLResponse(PAIR_PAGE)
            return JSONResponse({"error": "Pair this browser first"}, 401)
        request.state.owner = owner
        if post and not self.upload.take():
            return JSONResponse({"error": "Too many uploads"}, 429)
        return await call_next(request)
