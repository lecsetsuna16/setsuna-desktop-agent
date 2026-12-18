# 雪菜桌宠 · 按需安装

Windows 10/11，64 位 Python 3.10–3.12。解压 setsuna-core.zip 到可写的新文件夹，运行 install.cmd，然后双击 run.bat。未配置 API 时可显示和拖动。右键 Settings → LLM 设置模型与密钥。若使用本地兼容端点，编辑 config.cfg 中的 llm_mode 和 Model_Local。

需要扩展时请退出桌宠，把v110.20261218 的功能 ZIP 原样放在基础目录的 downloads 文件夹，再运行 install.cmd。它核对内置 SHA-256、拒绝覆盖不同内容的本地文件、安装所选依赖。首次加装动态外观、说话、听写会自动选用，其他能力在 Settings → 功能包和对应设置页开启。多个外观同时安装时优先全身，其次 Q 版，始终只显示一个。缺失模型回退默认立绘。语音、听写、行为感知和 MCP 开关保存后生效。Web 和外部接口需重启。

| 功能包 ID | 内容及依赖 |
|---|---|
| outfits | 第 2、3 套静态服装。在立绘模式右键 Change Outfit |
| fullbody_v110 / chibi | 分别为全身、Q 版。各自带渲染器，任选一份即可。含口型、表情动作、播放器和无声演唱动作。曲库为空 |
| voice | GPT-SoVITS 对白音色及参考语音。另需兼容的 v2 引擎、预训练资源及 FFmpeg。放到 GPT-SoVITS/api_v2.py 或其下一层，引擎自带 runtime/python.exe。FFmpeg 加入 PATH 或放到 ffmpeg/bin。无 CUDA 时选 CPU |
| stt | SenseVoice INT8 模型、词表和麦克风依赖。快捷键见 STT 页 |
| behavior | 感知规则及事件、错误语音。在中控面板勾选“Trigger 事件触发”。剪贴板和 UI 自动化默认关闭。部分规则可能触发管理员权限请求 |
| tools | MCP 子进程与 Skills。开启后可用文件、命令、联网等工具，请保留命令确认。MCP 开关也控制内置长期记忆写入和 Live2D 工具 |
| web | Web 页面、WebSocket、QQ 桥。默认仅回环，服务需手动开启。QQ 另需外部客户端 |
| ocr | 腾讯 OCR SDK，服务凭证另填。模型截图和百度 OCR 不用此包 |
| cover | 现有翻唱扩展代码，依赖一种 Live2D 外观。另需外部 RVC、歌声音色、UVR 和自备且有权使用的音频。缺少外部资源不能生成歌声。此包没有歌曲和外部模型。路径由 SETSUNA_RVC_ROOT、SETSUNA_UVR_MODEL 和 SETSUNA_COVER_SCRATCH 指定 |

运行 install.cmd --list 查看可用包。例如 install.cmd chibi stt。完整陪伴组合 install.cmd --rp 默认使用 fullbody_v110、voice、stt、behavior、tools 五个 ZIP。选择 Q 版可执行 install.cmd --rp chibi，只需把全身包换成 Q 版。该组合开启感知、空闲对话、定时、听写、语音、MCP 和技能。不会启用截图、剪贴板、联网服务端或打开第三方账户。可加其他包 ID。退出桌宠后运行 install.cmd --basic 可切回立绘和文字模式，文件、密钥和记忆保留。用 --offline 复用已装好的 Python 依赖。

可用 install.cmd --base-url https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218 chibi 从当前 Release 按需下载。

## 表情和动作

静态立绘有 11 个对话表情，全身 v110 原生支持 14 个，Q 版支持 15 个。右键进入 Live2D 功能测试可以查看当前模型的可选表情。全身版收到旧的 laugh 大笑指令时显示 smile_closed（闭眼笑），Q 版保留原生张嘴大笑。更换外观后重新打开测试面板即可看到新列表。

模型回复 JSON 中的 emotion 字段可直接切换表情。动态外观启用桌面 MCP 后，模型还可以调用 setsuna_perform 组合表情、动作和视线。动作会随文字或语音回复播放。工具存在不保证模型每轮都会调用。

公开版 SOUL.txt 提供小木曾雪菜的对话风格、情绪反应和示例，不预设你们的关系。自定义时请复制为同目录下的 SOUL.local.txt 再编辑。桌宠生成请求时，将 {{SETSUNA_EXPRESSION_RULES}} 替换为当前可用的表情及动作说明。网页、QQ 和空闲对话不会收到桌面动作工具。

## 桌面快捷方式与中控面板

安装完成后，在安装目录运行一次 install.cmd --shortcut，创建“雪菜桌宠”桌面快捷方式。双击会按上次保存的外观启动并打开中控面板。运行中再次双击会唤回同一窗口，保留还没保存的编辑。右键桌宠或托盘也能打开“中控面板 · Settings”。继续使用 run.bat 可以直接启动桌宠。

- “功能包”页可切换外观、按需加载、仅语音常驻或全部常驻，启用已安装的朗读、听写、行为感知、桌面工具、提醒等功能。
- 点击“切换模型”选择服务商或本地端点。保存后下一次对话使用新配置，取消保留原设置。无密钥的本地端点使用占位值 local。
- Web、外部接口和全局唤回热键修改后需重启。部分行为规则仍可能触发系统权限提示。移动安装目录后请在新位置重新创建快捷方式。

## 看屏幕

右键桌宠选择“看屏幕”。开启后，桌面提问会把鼠标所在显示器的截图随消息发给支持识图的模型，最长边 1920 像素。发送前请确认屏幕上没有敏感信息。菜单开关仅在本次运行生效。Web、QQ 和空闲对话不附截图。

使用 DeepSeek 时，deepseek-flash 和 deepseek-v4-flash-vision-exp 默认支持识图。模型区块中手写的 vision = false 优先。手动路由会按本次选中的模型判断，首轮拒收图片时会尝试一次纯文字请求。无需安装腾讯 OCR 包。

## 如何关闭 Trigger

右键桌宠 → 中控面板 → 功能包 → 取消勾选「Trigger 事件触发」→ 保存。也可以在「感知」页关闭同一开关。保存后停止行为监视、清空等待中的事件，并中止当前事件动作链。重新勾选并保存后恢复，不必重启。

- 总开关对应 config.cfg 的 [Behavior] enabled。它控制应用、天气、窗口标题、全屏、剪贴板、拖入文件、空闲感知和桌面聊天关键词等事件。关闭后，普通对话及指令仍可用。独立的天气查询、OCR 和截图开关不会随之改变。
- 想让雪菜完全不主动说话，请同时取消「空闲主动对话」和「定时提醒」。关闭提醒会暂停轮询，已安排的任务仍保留。
- 测试方法　安装 behavior 包并开启 Trigger 后，在桌面输入框发送“我有重要的话对你说”，或通过桌面听写提交这句话。命中时直接播放本地剧情，跳过这轮云端对话，避免重复回答。关闭后按普通对话处理。Web、QQ、外部消息和模型回复不会用作聊天关键词输入。
- 匹配规则位于 packs/setsuna/logic/triggers.json。keyword_match 按关键词子串匹配，英文忽略大小写。上述规则也可由剪贴板、标题或网址触发，四种来源共享 60 秒冷却。若复制该句先触发了剪贴板规则，请等冷却后手动输入。演唱中不触发，冷却或未命中时继续普通对话。

## 后台服务

右键桌宠 → 中控面板 → 功能包，在「语音、听写和外部工具」选择后台模式。设置写入 [Services] mode。所有模式都尊重各功能开关，未启用语音时不会启动 GPT-SoVITS。

| 模式 | 朗读 | 听写和外部工具 |
|---|---|---|
| 按需加载 on_demand | 桌面对话请求与语音预热并行，空闲后释放 | 按需加载和释放 |
| 仅语音常驻 voice_resident | 显示窗口后预热并保留音色，占用相应内存与显存 | 按需加载和释放 |
| 全部常驻 resident | 显示窗口后预热 | 预热已启用的服务 |

新安装默认按需加载。服务是否常驻与朗读方式分别设置。

- **默认整句朗读**　GPT-SoVITS 先并行合成完整音频，完成后播放。开口稍晚，播放中无需等待下一块音频。新配置和未指定 [SoVITS] streaming 的旧配置均默认关闭流式朗读。
- **可选流式朗读**　中控面板 → 功能包 → 勾选「流式朗读（可选）」并保存，下一轮桌面对话使用原有自动分块模式 2。开口可能更快，长句中间可能停顿。取消勾选即可恢复整句朗读。已有配置显式设置 streaming = true 时保留其选择。网页、定时预合成、需要完整波形的笑声保持和预录事件仍采用音频文件。

- 按需加载时先显示桌宠和文字输入。启用语音时，发送桌面消息会同步开始预热。若模型回复时语音还在加载，就先显示文字。有曲目在等待开场白时，先播放开场白，再启动曲目。开始下一轮对话后丢弃上一轮迟到的语音。端口被占用时保留文字，不会关闭占用端口的其他程序。
- 听写仅在首次使用录音快捷键或收到 Web 录音时载入模型。首次使用可能需要几秒。关闭听写只取消听写快捷键。
- 内置记忆和 Live2D 工具在进程内工作。随包发布的外部工具有预先登记的定义，只有被调用的服务器才会启动。新增或修改的自定义 MCP 服务会在首次桌面对话时执行工具发现。
- 处于按需模式的语音、听写和每个外部工具分别计算空闲时间，默认 300 秒。程序会在任务结束且空闲超时后释放模型或停止进程，检查间隔最长 5 秒。已排程的提醒可提前两分钟准备语音，准备失败仍可显示文字。切换角色会保留原角色的提醒，切回后按到期顺序逐条显示。
- 语音常驻时，网页临时使用另一角色后，下一次空闲检查会恢复桌面角色的音色。角色包指定的音色文件缺失时请补齐，程序会保留文字回复。关闭对应开关后仍会释放。空闲释放不会删除已安装的文件。

全身包为 v110。旧 fullbody_v104 配置或启动参数自动映射到 fullbody_v110。交付 ZIP 已包含运行所需的 Live2D 资源。Q 版保持独立。基础包默认使用立绘。

## 3D · 待开发

当前可用的外观为静态立绘、全身 Live2D、Q 版 Live2D。3D 选项已禁用，基础版和完整陪伴组合都不含 3D 模型或渲染器。

## 翻唱文件

安装和排错请看 [RVC 翻唱配置指南](RVC.md)，包含引擎目录、权重选择、UVR 模型路径和首次使用步骤。

每个新版本通常只在桌宠目录的“雪菜歌”里保留一份成品 WAV，这份文件同时用于缓存。原曲保持不变。人声与伴奏在内存中分离，解码和混音文件放在临时目录，正常结束或取消时会清理。强制结束进程或断电可能留下临时文件。

- 成品采用 44.1 kHz、16 位、双声道 PCM，每分钟约 10.1 MiB，4 分钟约 40.4 MiB。
- 相同输入和模型再次提交时会复用已有成品。移动或修改原曲、更换模型或更新处理脚本可能产生新版文件，旧版会保留。
- 删除曲库中的成品也会清掉对应缓存。下次再翻唱需要重新处理。

## 开发

修改自带 MCP 脚本后，用项目虚拟环境执行 python tools/index_mcp.py 更新工具清单，再重新打包。

源码目录用 build_release.ps1 生成 dist/setsuna。只构建基础包用 -CoreOnly，生成的精简目录没有扩展校验表。选部分包用 python tools/build_modules.py --only chibi voice。源码环境全部依赖见 requirements/full.txt。旧 setup.ps1 -Legacy 提供独立的引擎下载选项，下载地址可用性取决于外部服务。不要把开发目录、模型训练目录、配置、记忆、个人提示词和音频库整体发布。

预留的 3D 接口为 resona_desktop_pet/renderers.py 中的 register_3d(factory)。当前版本没有注册实现。旧配置指定 3d 时会回退到默认立绘。

## GPT-SoVITS 对白语音

1. 将 [setsuna-voice.zip](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218/setsuna-voice.zip) 原样放入 downloads，执行 `install.cmd voice`。该包提供雪菜的 GPT 和 SoVITS 权重、参考语音及桌宠端接口。
2. 如果已有兼容的 [GPT-SoVITS](https://github.com/RVC-Boss/GPT-SoVITS) v2 完整环境，可直接使用。自行组装时，从同一版下载 [引擎代码](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218/gpt-sovits-engine.zip)、[HuBERT](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218/gpt-sovits-hubert.zip)、[RoBERTa](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218/gpt-sovits-roberta.zip) 和 [文本处理模型](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218/gpt-sovits-text.zip)。分别解压到 run.bat 所在目录，合并同名 GPT-SoVITS 文件夹，避免再套一层 ZIP 名称。四份包不经 install.cmd 安装。
3. 请另备兼容 v2 的 Python 运行环境与依赖，检查 GPT-SoVITS/api_v2.py 和 GPT-SoVITS/runtime/python.exe 均存在。将 FFmpeg 加入 PATH 或放在 ffmpeg/bin。没有适用的 CUDA 环境时可选择 CPU。仓库 vendor/GPT-SoVITS 是同一套推理源码，未附训练数据、Python 运行环境或显卡驱动。
4. 打开中控面板 → 功能包 → 启用朗读。默认合成整句后再播放，也可选择流式朗读。仅装外观或仅使用文字时，无需下载这些文件。
