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
                     "例如赞同可用 smile 配 nod。最终 emotion 与所选表情一致。"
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
    portrait = ("立绘可用 worry+comfort 安慰、smile+share_joy 同喜。手部待机与侧看自动发生。"
                "雪菜自己明显担忧时可用 worry+none、强度 0.78 以上，让她在安静下来后自行搓手；点名试演可选 worry_rub。"
                "worry_rub 按模型原生时长播完。") if "worry_rub" in motions else ""
    if "tiptoe_wave" in motions and "hug" in motions:
        portrait += "全身版欢迎回来可用 smile+tiptoe_wave，听到好消息可用 smile+happy_hop。"
    elif "tiptoe_wave" in motions:
        portrait += "Q版欢迎回来用 smile+tiptoe_wave（踮脚招两下），被夸用 shy+shy_peek（捧脸偷看），听到好消息用 smile+happy_hop（雀跃小跳）。三段按原生节奏播放。"
    if "cheek_cup" in motions:
        portrait += "Q版可用 cheek_cup 双手捧脸。三种合手动作共用胸前合手姿势。"
    if "hug" in motions:
        portrait += "用户主动要抱抱时可用 hug。表情按本轮回复选择，例如开心用 smile，心疼用 worry，害羞用 shy。拥抱按模型原生时长播完。"
    if "light_wave" in motions:
        portrait += "全身版支持抬脚招手 light_wave、回眸 turn 和微风 breeze。三种挥手会随机选一只手，整段不换手。"
    if "solo_line" in sing_commands and "thanks" not in sing_commands:
        sing_description = ("雪菜的原生持麦动作。start 举麦，约 2.4秒进入循环。stop 放下麦克风。"
                            "solo_line 为约 8 秒的单手持麦动作。动作不包含歌曲音频，不叠加其他动作。"
                            "仅在用户要求持麦表演时使用，手动测试默认 16 秒。")
    elif "solo_line" in sing_commands:
        sing_description = "播放雪菜原生唱歌动作。start：完整唱歌姿势（拿起麦克风约2.4秒、持麦循环、放下约2.6秒）；stop：停止并放下麦克风；solo_line：单手持麦独唱一句，约8秒后自动结束；thanks：持麦致意，约9秒，拿起麦克风鞠躬道谢后放下。仅用户明确要唱歌姿势/动作或手动测试时start；想听歌/让你唱歌应使用setsuna_local_music选歌播放，会自动联动唱歌动作，整首歌自然播完且没有下一首时自动谢幕，不必再调用thanks。对方想听你随口唱一句时可用solo_line，唱完被夸、被鼓掌或要向大家道谢时可用thanks。这些都只是动作，自带节奏口型但不提供歌曲音频，不声称已播放歌曲。聊天中先排队，语音实际开始才执行；start到本轮回复/语音结束再退场，最多300秒；solo_line和thanks按原生时长播完。手动测试循环默认16秒。正在唱歌或致意时重复调用和其他perform会被拒绝，不排队。本轮调用后直接输出最终JSON，不再perform；stop返回stopping表示退场尚未完成。"
    else:
        sing_description = "播放雪菜原生唱歌动作（拿起麦克风约0.6秒、持麦循环、放下约0.6秒）。仅用户明确要唱歌姿势/动作或手动测试时start；想听歌/让你唱歌应使用setsuna_local_music选歌播放，自动联动此动作。停止动作时stop。仅动作，自带节奏口型但不提供歌曲音频，不声称已播放歌曲。聊天中start先排队，语音实际开始才执行，到本轮回复/语音结束再退场，最多300秒；手动测试循环默认16秒；正在唱歌时重复start和其他perform会被拒绝，不排队。本轮调用start或stop后直接输出最终JSON，不再perform；stop返回stopping表示退场尚未完成。"
    return [
        {"type": "function", "function": {
            "name": "setsuna_local_music",
            "description": "雪菜本地歌曲播放与唱歌联动。用户明确要求翻唱或制作某首歌时，直接用cover，query填原曲歌名，匹配系统音乐文件夹里的本地原曲；running表示后台制作中，完成后若空闲自动播放，勿声称已经唱完或重复提交。cover_status查询翻唱进度，cover_cancel取消制作。普通听歌先list（可query歌名）取真实路径，再play，点名曲目找不到且希望雪菜唱时可用cover。曲库为程序目录内的「雪菜歌」，按实际文件动态扫描，可随安装位置移动；只能播放此目录内的音频，不去旧目录或其他文件夹找歌。实际开始播放才进入唱歌动作，暂停/停止/结束退场；不需要另外setsuna_sing。聊天内play返回queued_after_reply表示已安排在本轮开场白语音后播放，并非已开播，不要重复调用。status可查询实际进度或错误。next/previous切换下一首/上一首；set_mode设置sequence顺序播放、list_loop列表循环、single_loop单曲循环、shuffle随机播放。list支持query筛选和offset翻页，使用返回的路径，不臆造曲目；空曲库应提示用户放入成品歌曲。QQ音乐/网易云/浏览器等外部应用使用原exec_shell或control_playback，本工具不控制它们，也不为它们触发唱歌。",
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
            "description": "雪菜的身体表达接口：普通聊天也应主动配合情绪调用，不必等待用户要求动作。问候/欢迎/赞同用 smile+nod，温柔否认用 worry或smile+shake，被夸用 shy+nod或blink，疑惑用 thinking+none+up。新增动作：tilt歪头（可爱、好奇）、look_away害羞别过脸、wink眨单眼（俏皮）、sigh叹气（无奈、放松）、hands_fold双手交叠腰前（乖巧、认真听）、hands_clasp双手合在胸前（开心、期待、拜托）、hands_pray双手合拢举高（祈祷、恳求）；支持 wave 的模型可用它打招呼、道别；立绘使用角色右手慢挥一次，Q版按 look=left/right 选画面左/右手；look=left/right决定歪头、别过脸和眨哪只眼的方向，手势保持时长取hold_ms（至少约2.6秒）。每次回复通常最多一次，强度建议0.65到0.85；用户要求安静不动时不调用。聊天中返回queued_for_playback表示已选定待播放动作，不是已执行；有语音时随播放执行一次，纯文字时随回复显示执行一次。非聊天started表示动作已开始。" + face_hint + "angry/cry固定正面，不能强行转头，配合none或手势/叹气。唱歌请用setsuna_sing。摸头、戳脸和拍肩互动已停用。" + portrait,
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


def live2d_prompt_path(config, pack_id=None):
    target, settings = live2d_settings(config, pack_id)
    if (getattr(config, "active_renderer", "live2d") != "live2d"
            or not settings.get("enabled") or not settings.get("prompt")):
        return None
    root = (config.pack_manager.packs_dir / target).resolve()
    path = (root / settings["prompt"]).resolve()
    if not path.is_relative_to(root) or not path.is_file():
        return None
    return path
