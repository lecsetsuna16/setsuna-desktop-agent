"""Register semantic functions in the existing MCP dispatch without a subprocess."""
import asyncio
import json
from .protocol import EXPRESSIONS, available_motions, available_sing_commands, tool_definitions, validate_perform, validate_sing


def install_live2d_tools(manager, character):
    async def call(name, arguments):
        try:
            if not isinstance(arguments, dict):
                raise ValueError("arguments must be an object")
            pack = arguments.get("pack_id")
            config = character.parent().config
            active = config.pack_manager.active_pack_id
            aliases = config.pack_manager.id_map
            if pack and aliases.get(pack, pack) != active:
                raise ValueError("Tool target is not the active desktop character")
            if name == "setsuna_local_music":
                from .local_music import validate_music
                payload, kind = validate_music(arguments), "local_music"
            elif name == "setsuna_perform":
                payload = validate_perform(arguments)
                canvas = getattr(character, "_live2d", None)
                supported = (getattr(canvas, "snapshot", {}).get("capabilities") or {}).get("motions")
                if supported is not None and payload["motion"] not in supported:
                    raise ValueError("The active model does not support this motion")
                kind = "perform"
            elif name == "setsuna_sing":
                payload, kind = validate_sing(arguments), "sing"
                canvas = getattr(character, "_live2d", None)
                supported = (getattr(canvas, "snapshot", {}).get("capabilities") or {}).get("sing_commands")
                if supported is None:
                    supported = available_sing_commands(config)
                if payload["command"] not in supported:
                    raise ValueError("The active model does not support this singing command")
            else:
                if set(arguments) - {"pack_id"}:
                    raise ValueError("This tool does not accept arguments")
                payload, kind = {}, "status" if name == "setsuna_status" else "reset"
            future = character.request_live2d(kind, payload)
            result = await asyncio.wait_for(asyncio.wrap_future(future), timeout=8)
            return json.dumps(result, ensure_ascii=False, allow_nan=False)
        except Exception as exc:
            return json.dumps({"ok": False, "error": str(exc) or type(exc).__name__}, ensure_ascii=False)

    config = character.parent().config
    expressions = getattr(getattr(character, "_live2d", None), "expressions", EXPRESSIONS)
    for definition in tool_definitions(available_motions(config), available_sing_commands(config), expressions):
        name = definition["function"]["name"]
        if name == "setsuna_local_music" and hasattr(character, "local_music") and character.local_music.cover is None:
            function = definition["function"]
            function["description"] = "管理雪菜歌目录的音频。list 查询，status 查状态，set_mode 修改顺序。"
            props = function["parameters"]["properties"]
            props["query"]["description"] = "按歌名筛选本地曲目"
            props["command"]["enum"] = [cmd for cmd in props["command"]["enum"] if not cmd.startswith("cover")]
        async def handler(arguments, tool_name=name):
            return await call(tool_name, arguments)
        manager.register_local_tool(definition, handler)
