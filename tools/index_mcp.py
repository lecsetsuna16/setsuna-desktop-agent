"""Refresh bundled MCP declarations after changing one of our own tool scripts."""
import asyncio
import hashlib
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from resona_desktop_pet.backend.mcp_manager import MCPManager
from resona_desktop_pet.config import ConfigManager

BUNDLED = {"command_proxy", "filesystem_tools", "music_sense", "random_tools", "search_tools",
           "time_tools", "timer_inbox", "web_tools"}


async def main():
    config = ConfigManager(str(ROOT / "config.example.cfg"))
    config.set("MCP", "enabled", "true")
    manager = MCPManager(config)
    specs = [s for s in manager._scan_server_specs() if s.name.removesuffix(".mcp") in BUNDLED]
    assert len(specs) == len(BUNDLED)
    manager._scan_server_specs = lambda: specs
    result = {}
    try:
        await manager.start()
        for spec in specs:
            file = manager.server_dir / (spec.name + (".json" if spec.name == "time_tools.mcp" else ".py"))
            defs = [item["tool"] for item in manager._tools_cache_meta if item["server"] == spec.name]
            if not defs:
                raise RuntimeError(f"No tools from {spec.name}")
            payload = file.read_bytes().replace(b"\r\n", b"\n")
            result[file.name] = {"sha256": hashlib.sha256(payload).hexdigest(), "tools": defs}
            print(file.name, [t["function"]["name"] for t in defs])
    finally:
        await manager.stop()
    (manager.server_dir / "catalog.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    asyncio.run(main())
