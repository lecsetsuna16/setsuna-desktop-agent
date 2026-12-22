# 雪菜桌宠 · v110

[下载基础包](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261222/setsuna-core.zip) · [全部下载与校验值](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/tag/v110.20261222) · [功能清单](docs/MODULES.md) · [English](README_EN.md)

Windows 桌面助手。基础包提供一套静态立绘和文字对话。动态外观、语音、听写、感知与工具都可以独立安装。后台服务默认按需启动，空闲五分钟后释放。

## 安装和修复

本版支持重跑单项脚本补齐缺失文件。安装失败可重试，已安装的完整功能包会复用。若提示本地文件冲突，请先备份，再对照原文件处理，安装器不会自动覆盖用户改动。详见[安装与排错](docs/MODULES.md#安装失败或误删文件)。

## 一键配置与个性化

先退出桌宠，双击 **一键配置.cmd** 输入编号，或直接双击 **功能包配置** 文件夹里的单项脚本。安装器先找已有功能和 downloads 中的 ZIP，再从项目 Release 下载缺少的包并校验 SHA-256。涉及感知、听写、工具或网页服务时会先说明权限。

右键桌宠 → 中控面板 → 常规。修改 **你的称呼 · Your Name** 后保存，保留 Use Pack Settings 勾选即可。**思考提示** 可以一行写一句，启用自动轮换后保存。两项分别清空再保存即可恢复默认。

[查看 16 个配置入口和使用前提](docs/MODULES.md#一键配置) · [称呼和思考提示](docs/MODULES.md#称呼和思考提示)

## 人格卡与模型

立绘、全身和 Q 版共用一张人格卡。程序根据当前外观和可用功能添加表情、播放器、工具及朗读规则。中控面板 → 对话模型 · LLM → 人格卡 可以查看当前文件并打开所在目录。

**从 v110.20261219.5 之前的版本升级**，请先看[升级步骤](docs/MODULES.md#从旧版升级)。新版 SOUL.txt 需要配合新版基础包使用。请使用新基础包，重新获取全身、tools、web 和 behavior。不要把旧脚本、服务目录和配对密钥复制过来。

## 全身 v110 动作更新

全身 v110 已修订默认站姿，调整了鞋面、低跟和脚踝，保留左右挥手、踮脚、小跳与原有合手节奏。Q 版不变。“震惊瘫坐”动作不随包发布，也没有调用入口。

已装 v110.20261219.5、.6 或 .7 及官方全身模型的用户，请退出桌宠和托盘，将[站姿更新包](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261222/setsuna-v110-update.zip)完整解压到 run.bat 旁，替换同名官方脚本，再双击 update-v110.cmd。无需重装语音。自定义文件请先备份。[详细说明](docs/MODULES.md#全身动作更新)

## 权限变化

文件工具只访问桌宠目录下的 `user_files`。覆盖现有文档和执行命令都需要本机确认。Web 仅限本机，开启后重启，在 `http://127.0.0.1:8000/` 输入 `.setsuna-access/web.key` 内的配对码。QQ 桥和外部接口各用独立密钥。请勿分享整个安装目录。[使用说明与密钥重置](docs/MODULES.md#本机配对和文件权限)

## 第一次运行

1. 准备 Windows 10/11 x64 和网络连接，无需预装 Python。把 [setsuna-core.zip](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261222/setsuna-core.zip) 解压到可写的新目录。GitHub 自动生成的 Source code 是开发源码，安装请用基础包。
2. 双击 `一键配置.cmd`，首次运行会检查环境。没有可用 Python 时，会自动下载独立版 3.12 到桌宠目录。看到菜单后输入 `01` 回车，等安装完成再双击 `run.bat`。未设置模型时可以先查看和拖动桌宠。
3. 右键打开中控面板，选择模型，填写自己的服务配置。运行 `install.cmd --shortcut` 可创建桌面快捷方式。

也可直接双击 `功能包配置\01 安装基础依赖.cmd` 跳过菜单。已有可用的桌宠环境可以继续使用。在安装目录打开命令提示符，运行 `install.cmd --check-python` 可查看实际启动版本并检查关键组件。遇到多个 Python 或旧环境失效，参见[环境诊断](docs/MODULES.md#python-环境诊断)。

## 按需加装

本版基础包内置 10 个功能包的校验清单。退出桌宠，把所需功能 ZIP 原样放入基础目录的 `downloads`，再运行 `install.cmd`。安装程序按基础包内的清单校验 SHA-256。也可在安装目录的命令提示符中直接下载，例如只加装全身版。

~~~bat
install.cmd --base-url https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261222 fullbody_v110
~~~

| 用途 | 下载 | 说明 |
| --- | --- | --- |
| 动态外观 | [全身 v110](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261222/setsuna-fullbody_v110.zip) 或 [Q 版](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219/setsuna-chibi.zip) | 同时只激活一种外观，3D 待开发 |
| 其他立绘 | [outfits](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219/setsuna-outfits.zip) | 另两套静态服装 |
| 语音交互 | [voice](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219/setsuna-voice.zip) · [stt](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219/setsuna-stt.zip) | 朗读另需下方引擎，听写自带 SenseVoice INT8 |
| 事件和工具 | [behavior](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219/setsuna-behavior.zip) · [tools](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219.5/setsuna-tools.zip) | Trigger 可在中控面板关闭。请按需启用文件、网络和命令工具 |
| 扩展 | [web](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219.5/setsuna-web.zip) · [ocr](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219/setsuna-ocr.zip) · [cover](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219/setsuna-cover.zip) | 外部服务需自行配置。翻唱仅含扩展代码，详见 [RVC 配置指南](docs/RVC.md) |

`install.cmd --list` 查看功能包。备齐全身、voice、stt、behavior、tools 后运行 `install.cmd --rp` 可启用完整陪伴组合。选择 Q 版可换用 `install.cmd --rp chibi`。运行 `install.cmd --basic` 可回到静态文字模式，保留配置和已下载的文件。

## GPT-SoVITS 对白语音

1. 将 [setsuna-voice.zip](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219/setsuna-voice.zip) 原样放入 downloads，执行 `install.cmd voice`。该包提供雪菜的 GPT 和 SoVITS 权重、参考语音及桌宠端接口。
2. 如果已有兼容的 [GPT-SoVITS](https://github.com/RVC-Boss/GPT-SoVITS) v2 完整环境，可直接使用。自行组装时，使用 v110.20261218 发布的 [引擎代码](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218/gpt-sovits-engine.zip)、[HuBERT](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218/gpt-sovits-hubert.zip)、[RoBERTa](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218/gpt-sovits-roberta.zip) 和 [文本处理模型](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218/gpt-sovits-text.zip)。分别解压到 run.bat 所在目录，合并同名 GPT-SoVITS 文件夹，避免再套一层 ZIP 名称。四份包不经 install.cmd 安装。
3. 请另备兼容 v2 的 Python 运行环境与依赖，检查 GPT-SoVITS/api_v2.py 和 GPT-SoVITS/runtime/python.exe 均存在。将 FFmpeg 加入 PATH 或放在 ffmpeg/bin。没有适用的 CUDA 环境时可选择 CPU。仓库 vendor/GPT-SoVITS 是同一套推理源码，未附训练数据、Python 运行环境或显卡驱动。
4. 打开中控面板 → 功能包 → 启用朗读。默认合成整句后再播放，也可选择流式朗读。仅装外观或仅使用文字时，无需下载这些文件。

## 配置与开发

小木曾雪菜的公开角色卡在 [SOUL.txt](packs/setsuna/prompts/SOUL.txt)。只需写人物和对白示例，技术规则由程序提供。自定义时将它复制到同目录的 `SOUL.local.txt` 再编辑。API 密钥写入本机 `config.cfg`。本机卡不会打进基础包。正常对话时，模型服务会收到当前人格卡和相关上下文。请勿上传个人配置、聊天记录或自定义提示词。详见[人格卡与功能规则](docs/MODULES.md#人格卡和功能规则)。

[后台策略](docs/SERVICES.md) · [Live2D 接入](Live2D接入说明.md) · [工具说明](docs/TOOLS_GUIDE.md) · [角色包指南](docs/CUSTOM_PACK_GUIDE_FOR_BEGINNERS.md)

项目代码采用 [CC BY-NC-SA 4.0](LICENSE)。第三方代码、SDK 和资源各自适用原许可，详见[声明](docs/LEGAL.md)和 [GPT-SoVITS 许可](vendor/GPT-SoVITS/LICENSE)。
