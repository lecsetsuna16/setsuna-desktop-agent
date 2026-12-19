"""Small, versioned command contract. No raw Cubism parameter writes from tools."""
import json
import math
from ..renderers import FORMS, preferred_form, selection, model_location

EXPRESSIONS = ("neutral", "smile", "serious", "angry", "sad", "thinking",
               "surprised", "dislike", "smirk", "embarrassed", "shy", "worry", "smile_closed", "cry", "laugh")
BASE_MOTIONS = ("none", "nod", "shake", "blink", "tilt", "look_away", "wink", "sigh",
           "hands_fold", "hands_clasp", "hands_pray", "wave", "cheek_cup")
COMPANION_MOTIONS = ("comfort", "share_joy", "rest_gaze", "weight_shift", "finger_rub", "worry_rub", "hug")
CHIBI_GROUPS = {"TiptoeWave": "tiptoe_wave", "ShyPeek": "shy_peek", "HappyHop": "happy_hop"}
FULLBODY_GROUPS = {"LightWave": "light_wave", "Turn": "turn", "Breeze": "breeze"}
MOTIONS = BASE_MOTIONS + COMPANION_MOTIONS + tuple(CHIBI_GROUPS.values()) + tuple(FULLBODY_GROUPS.values())
LOOKS = ("center", "left", "right", "up", "down")
SING_COMMANDS = ("start", "stop")
SING_PIECES = ("solo_line", "thanks")


def native_expressions(names):
    """Keep the shared UI order, offering only names understood by both sides."""
    result = tuple(name for name in EXPRESSIONS if name in names)
    if not result:
        raise ValueError("Live2D model has no supported expressions")
    return result


def model_expressions(model_path):
    # The panel and the tool schema can be built before WebEngine is ready.
    path = model_path.parent / "emotion-contract.json"
    contract = json.loads(path.read_text(encoding="utf-8-sig"))
    return native_expressions([entry["name"] for entry in contract["expressions"]])


def resolve_expression(name, choices):
    """Translate known legacy tags at the renderer boundary, never mask typos."""
    if name in choices or name not in EXPRESSIONS:
        return name
    if name == "laugh" and "smile_closed" in choices:
        return "smile_closed"
    if name in ("laugh", "smile_closed") and "smile" in choices:
        return "smile"
    return "neutral" if "neutral" in choices else choices[0]


SPRITE_EXPRESSIONS = ("smile", "serious", "angry", "sad", "thinking", "surprised",
                      "dislike", "smirk", "embarrassed", "shy", "worry")


def expression_instructions(expressions, perform=None):
    """Generate the same expression rules for the public and local Setsuna cards."""
    tags = " ".join(f"<E:{name}>" for name in expressions)
    lines = [f"本轮 emotion 只选以下 {len(expressions)} 项之一。{tags}",
             "用最终 JSON 的 emotion 直接表达情绪，不需要为切换表情单独调用工具。"]
    if "laugh" in expressions:
        lines.append("特别开心、被逗笑时用 <E:laugh> 张嘴大笑，朗读可用笑声开头，稍停再说正文。")
    elif "smile_closed" in expressions:
        lines.append("被逗笑或开怀大笑时用 <E:smile_closed> 开心笑眼。")
    if perform:
        motions = perform["parameters"]["properties"]["motion"]["enum"]
        lines.append("可按语境调用一次 setsuna_perform，动作仅限 " + "、".join(motions) + "。"
                     "普通对话不必每句配动作，避免连续重复同一手势。合手、祈祷留给明确请求或确有需要的场景。"
                     "最终 emotion 与所选表情一致。"
                     "queued_for_playback 表示已安排随回复播放，勿重复调用。")
    else:
        lines.append("本轮无需调用身体动作工具，直接回复。")
    return "\n".join(lines)


def validate_perform(arguments):
    if not isinstance(arguments, dict):
        raise ValueError("arguments must be an object")
    allowed = {"expression", "motion", "look", "intensity", "hold_ms", "pack_id"}
    extra = set(arguments) - allowed
    if extra:
        raise ValueError("Unknown arguments: " + ", ".join(sorted(extra)))
    result = {}
    for name, choices, default in (("expression", EXPRESSIONS, "neutral"),
                                    ("motion", MOTIONS, "none"),
                                    ("look", LOOKS, "center")):
        value = arguments.get(name, default)
        if value not in choices:
            raise ValueError(f"{name} must be one of {choices}")
        result[name] = value
    intensity = arguments.get("intensity", 0.6)
    if isinstance(intensity, bool) or not isinstance(intensity, (float, int)) or not math.isfinite(intensity) or not 0 <= intensity <= 1:
        raise ValueError("intensity must be a finite number in [0, 1]")
    duration = arguments.get("hold_ms", 1800)
    if isinstance(duration, bool) or not isinstance(duration, int) or not 300 <= duration <= 8000:
        raise ValueError("hold_ms must be an integer in [300, 8000]")
    result.update(intensity=float(intensity), hold_ms=duration)
    return result


def validate_sing(arguments):
    if not isinstance(arguments, dict) or set(arguments) - {"command", "duration_seconds", "pack_id"}:
        raise ValueError("Invalid singing arguments")
    command = arguments.get("command", "start")
    if command not in SING_COMMANDS + SING_PIECES:
        raise ValueError("command must be start, stop, solo_line, or thanks")
    duration = arguments.get("duration_seconds", 16)
    if isinstance(duration, bool) or not isinstance(duration, (int, float)) or not math.isfinite(duration) or not 1 <= duration <= 300:
        raise ValueError("duration_seconds must be finite and within 1..300")
    return {"command": command, "duration_seconds": float(duration)}


def _motion_groups(config):
    pack, settings = live2d_settings(config)
    if not pack or not settings.get("enabled"):
        return {}
    root = (config.pack_manager.packs_dir / pack).resolve()
    model = model_location(root, settings.get("model"))
    if model is not None and model.is_file():
        try:
            return json.loads(model.read_text(encoding="utf-8-sig")).get("FileReferences", {}).get("Motions", {})
        except (OSError, ValueError):
            return {}
    return {}


def available_motions(config):
    groups = _motion_groups(config)
    if groups.get("TiptoeWave") and groups.get("Hug"):
        return (tuple(m for m in BASE_MOTIONS if m != "cheek_cup") + COMPANION_MOTIONS
                + tuple(name for group, name in {**CHIBI_GROUPS, **FULLBODY_GROUPS}.items() if groups.get(group)))
    if groups.get("TiptoeWave"):
        return BASE_MOTIONS + tuple(name for group, name in CHIBI_GROUPS.items() if groups.get(group))
    if groups.get("WorryRub"):
        portrait = tuple(m for m in BASE_MOTIONS if m != "cheek_cup")
        return portrait + tuple(m for m in COMPANION_MOTIONS if m != "hug" or groups.get("Hug"))
    return BASE_MOTIONS


def available_sing_commands(config):
    groups = _motion_groups(config)
    return SING_COMMANDS + tuple(name for name, group in zip(SING_PIECES, ("SoloLine", "StageThanks"))
                                 if (groups.get(group) or [{}])[0].get("File"))


def tool_definitions(motions=MOTIONS, sing_commands=SING_COMMANDS, expressions=EXPRESSIONS):
    face_hint = "表情仅使用当前角色的枚举值。"
    if "laugh" in expressions:
        face_hint += "laugh 表示张嘴大笑。"
    elif "smile_closed" in expressions:
        face_hint += "开心大笑时请选 smile_closed（闭眼笑）。"
    labels = {
        "nod": "点头", "shake": "摇头", "blink": "眨眼", "tilt": "歪头", "look_away": "别过脸",
        "wink": "眨单眼", "sigh": "叹气", "hands_fold": "双手交叠", "hands_clasp": "双手合在胸前",
        "hands_pray": "祈祷", "wave": "挥手", "cheek_cup": "捧脸", "hug": "应请求拥抱",
        "comfort": "安慰", "share_joy": "同喜", "worry_rub": "担忧搓手", "tiptoe_wave": "踮脚招手",
        "shy_peek": "害羞偷看", "happy_hop": "雀跃", "light_wave": "轻挥手", "turn": "回眸", "breeze": "微风",
    }
    portrait = "、".join(f"{m} {labels[m]}" for m in motions if m in labels)
    timing = "2.4秒" if "solo_line" in sing_commands else "0.6秒"
    sing_description = f"无声持麦动作。start 约{timing}后进入循环，stop 放下麦克风。"
    if "solo_line" in sing_commands:
        sing_description += "solo_line 单手持麦约8秒。"
    if "thanks" in sing_commands:
        sing_description += "thanks 持麦致意约9秒。"
    return [
        {"type": "function", "function": {
            "name": "setsuna_local_music",
            "description": "管理雪菜歌目录的音频。list 查询，status 查状态，set_mode 修改顺序。"
                           "cover 使用原曲歌名，cover_status 查询进度，cover_cancel 取消。",
            "parameters": {"type": "object", "properties": {
                "command": {"type": "string", "enum": ["list", "play", "pause", "resume", "stop", "status", "next", "previous", "set_mode", "cover", "cover_status", "cover_cancel"]},
                "query": {"type": "string", "description": "cover时必填本地原曲歌名，list时可按歌名筛选"},
                "path": {"type": "string", "description": "play时填当前曲库list返回的路径；省略则播放当前/首曲"},
                "mode": {"type": "string", "enum": ["sequence", "list_loop", "single_loop", "shuffle"], "description": "set_mode必填"},
                "offset": {"type": "integer", "minimum": 0, "description": "list分页起点，默认0，每页80首"}
            }, "required": ["command"], "additionalProperties": False}}},
        {"type": "function", "function": {
            "name": "setsuna_sing",
            "description": sing_description,
            "parameters": {"type": "object", "properties": {
                "command": {"type": "string", "enum": list(sing_commands)},
                "duration_seconds": {"type": "number", "minimum": 1, "maximum": 300, "description": "仅start使用，循环时长默认16秒"}
            }, "required": ["command"], "additionalProperties": False}}},
        {"type": "function", "function": {
            "name": "setsuna_perform",
            "description": "按需表达一次动作。只切表情不调用。look 控制视线，强度建议 0.65 到 0.85。"
                           "生气或哭泣时保持正面。" + face_hint + portrait,
            "parameters": {"type": "object", "properties": {
                "expression": {"type": "string", "enum": list(expressions)},
                "motion": {"type": "string", "enum": list(motions)},
                "look": {"type": "string", "enum": list(LOOKS)},
                "intensity": {"type": "number", "minimum": 0, "maximum": 1},
                "hold_ms": {"type": "integer", "minimum": 300, "maximum": 8000, "description": "仅限制点头/摇头/视线动作，表情保持至本轮回复或语音结束，不必续调"},
            }, "required": ["expression", "motion", "look", "intensity", "hold_ms"], "additionalProperties": False}}},
        {"type": "function", "function": {"name": "setsuna_status",
            "description": "查询雪菜 Live2D 的真实渲染状态、可用动作和最近动作状态。未加载时会返回错误。",
            "parameters": {"type": "object", "properties": {}, "additionalProperties": False}}},
        {"type": "function", "function": {"name": "setsuna_reset",
            "description": "取消当前 Live2D 动作并平滑恢复中性待机；自动眨眼、呼吸和正在播放的语音口型继续工作。",
            "parameters": {"type": "object", "properties": {}, "additionalProperties": False}}},
    ]


def live2d_settings(config, pack_id=None):
    pm = config.pack_manager
    target = pack_id or pm.active_pack_id
    target = getattr(pm, "id_map", {}).get(target, target)
    data = pm.pack_data if target == pm.active_pack_id else pm._get_pack_data(target)
    settings = data.get("character", {}).get("live2d", {})
    form = selection(config)
    if not isinstance(settings, dict):
        return target, {}
    if target == "setsuna":
        if form == "live2d" or (form == "auto" and settings.get("enabled")
                                and settings.get("model") in (*FORMS.values(), "assets/live2d/v081l_b/setsuna_psd2live_v001.model3.json",
                                                              "assets/live2d/fullbody_v104/setsuna_psd2live_v001.model3.json")):
            form = preferred_form(pm.packs_dir / target)
    if form not in ("auto", "live2d", *FORMS):
        return target, {}
    if form != "auto":
        if form != "live2d" and target != "setsuna":
            return target, {}
        model = settings.get("model") if form == "live2d" else FORMS[form]
        settings = dict(settings, enabled=bool(model), model=model)
    return target, settings
