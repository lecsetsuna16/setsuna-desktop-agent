"""Expose tool definitions without spawning the corresponding stdio processes."""
import asyncio
import hashlib
import json
import logging
import time
from types import SimpleNamespace

from .mcp_manager import MCPManager

log = logging.getLogger(__name__)


class ToolServices(MCPManager):
    """The catalog survives idle eviction. Each live server has its own transport owner."""

    def __init__(self, config):
        super().__init__(config, auto_cleanup=False)
        self._servers = {}
        self._clients = {}
        self._locks = {}
        self._unknown = set()
        self._last_used = {}
        self._busy = {}
        self._closed = False
        self._read_catalog()

    def _read_catalog(self):
        if not self.enabled:
            return
        try:
            manifest = json.loads((self.server_dir / "catalog.json").read_text(encoding="utf8"))
            if not isinstance(manifest, dict):
                manifest = {}
        except (OSError, ValueError):
            manifest = {}
        for spec in self._scan_server_specs():
            name = spec.name
            if name in self._servers:
                log.warning("Ignoring duplicate MCP server %s", name)
                continue
            self._servers[name] = spec
            self._locks[name] = asyncio.Lock()
            self._busy[name] = 0
            self._unknown.add(name)
            # Only use declarations for unchanged scripts. Unknown servers are
            # discovered on the first desktop query, never on a Web or QQ turn.
            for file, item in manifest.items():
                if file not in (name + ".py", name + ".json", name + ".js"):
                    continue
                path = self.server_dir / file
                if path.parent != self.server_dir or not path.is_file():
                    continue
                try:
                    payload = path.read_bytes().replace(b"\r\n", b"\n")
                    if hashlib.sha256(payload).hexdigest() != item["sha256"]:
                        continue
                    self._describe(spec, item["tools"])
                    self._unknown.discard(name)
                    break
                except (KeyError, ValueError, TypeError, OSError, AttributeError):
                    log.warning("Invalid MCP catalog entry for %s", file)

    def _describe(self, spec, definitions):
        tools = [SimpleNamespace(name=t["function"]["name"],
                                 description=t["function"].get("description", ""),
                                 inputSchema=t["function"]["parameters"]) for t in definitions]
        self._remove_server(spec.name)
        self._register_server_tools(spec, None, tools)
        self._sessions.pop(spec.name, None)

    async def _connect(self, server):
        async with self._locks[server]:
            if self._closed or not self.enabled:
                raise RuntimeError("MCP disabled")
            client = self._clients.get(server)
            if client and server in client._sessions:
                return client
            if client:
                await client.stop()
            spec = self._servers[server]
            client = MCPManager(self.config, specs=[spec], auto_cleanup=False)
            self._clients[server] = client
            try:
                await client.start()
                if server not in client._sessions or not self.enabled or self._closed:
                    raise RuntimeError(f"MCP server unavailable: {server}")
                if server in self._unknown:
                    self._describe(spec, client.get_tools(public_only=False))
                    self._unknown.remove(server)
                self._last_used[server] = time.monotonic()
                return client
            except BaseException:
                self._clients.pop(server, None)
                await client.stop()
                raise

    async def _discover(self, names):
        async def load(name):
            try:
                await self._connect(name)
            except Exception:
                log.exception("MCP startup failed: %s", name)
        await asyncio.gather(*(load(name) for name in sorted(names)))

    async def prepare_tools(self):
        if self.enabled and self._unknown:
            await self._discover(self._unknown.copy())

    async def start(self):
        if self.enabled:
            await self._discover(self._servers)

    async def call_tool(self, name, arguments):
        if not self.enabled or self._closed:
            raise RuntimeError("MCP disabled")
        if name in self._local_tools:
            return await super().call_tool(name, arguments)
        if name not in self._tool_index:
            await self.prepare_tools()
        entry = self._tool_index.get(name)
        if not entry:
            raise RuntimeError(f"MCP tool not found: {name}")
        server = entry["server"]
        self._busy[server] += 1
        try:
            client = await self._connect(server)
            if "pack_id" in arguments:
                schema = next((t["function"]["parameters"] for t in client.get_tools(public_only=False)
                               if t["function"]["name"] == name), {})
                if "pack_id" not in schema.get("properties", {}):
                    arguments = {key: val for key, val in arguments.items() if key != "pack_id"}
            return await client.call_tool(name, arguments)
        finally:
            self._last_used[server] = time.monotonic()
            self._busy[server] -= 1

    async def expire(self, idle_seconds):
        async def release(name):
            if self._locks[name].locked() or self._busy[name]:
                return
            async with self._locks[name]:
                if time.monotonic() - self._last_used.get(name, 0) >= idle_seconds:
                    client = self._clients.pop(name, None)
                    if client:
                        await client.stop()
        await asyncio.gather(*(release(name) for name in list(self._clients)))

    async def set_enabled(self, enabled):
        if self.enabled == enabled or self._closed:
            return
        self.enabled = enabled
        if enabled:
            if not self._servers:
                self._read_catalog()
        else:
            await self.expire(0)

    async def stop(self):
        self._closed = True
        await asyncio.gather(*(c.stop() for c in list(self._clients.values())))
        self._clients.clear()
