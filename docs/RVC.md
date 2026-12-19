# 雪菜翻唱 · Windows 配置指南

翻唱扩展用 UVR Inst HQ 3 分离本地音频，再用独立的 RVC 环境处理歌声。GPT-SoVITS 负责说话，它的音色文件不能放进 RVC 代替歌声权重。只想播放现有音频或使用持麦动作时，无需配置翻唱。

## 1. 先装桌宠扩展

退出桌宠。将 [cover](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219/setsuna-cover.zip) 和 [全身 v110](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219/setsuna-fullbody_v110.zip) 或 [Q 版](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219/setsuna-chibi.zip) 的 ZIP 放到基础目录的 downloads 文件夹。在 run.bat 所在目录打开命令提示符，二选一。

~~~bat
install.cmd fullbody_v110 cover
~~~

~~~bat
install.cmd chibi cover
~~~

已经装好并启用 Live2D 的用户只需运行 `install.cmd cover`。右键菜单不需要配置聊天模型或启用 MCP。

## 2. 准备独立环境和音色

**发布包只含桌宠端代码。** 请自行准备兼容 RVC WebUI 20240604 推理接口的 Windows 环境、UVR 分离模型，以及有权使用的雪菜歌声音色。没有相应权重时，安装 cover 只能得到入口。不要把其他模型改名冒充兼容权重。只加载可信来源的模型。

下面以默认路径为例。RVC 根目录就是能直接看到 runtime、assets 和 ffmpeg.exe 的那一层。保留整套环境，下列仅为核对用的关键文件。

~~~text
桌宠目录\
  run.bat
  RVC\
    runtime\python.exe
    ffmpeg.exe
    infer\modules\vc\modules.py
    infer\modules\vc\utils.py
    infer\modules\uvr5\mdxnet.py
    infer\lib\rmvpe.py
    assets\hubert\hubert_base.pt
    assets\rmvpe\rmvpe.pt
    assets\weights\setsuna_rvc_sing_e360_ft80.pth
~~~

- 默认歌声权重需要 **RVC v2、48 kHz、带 F0**。当前调用使用说话人编号 1。首选权重无需索引。桌宠会直接启动 RVC 自带的 Python，不用启动 WebUI。确保其中可用 torch、fairseq、numpy、scipy、soundfile、onnxruntime、parselmouth 等依赖。只给桌宠的 venv 安装依赖不会影响这个环境。
- 翻唱直接使用 RVC 根目录里的 ffmpeg.exe。即使桌宠朗读已经能用系统 FFmpeg，也要检查这个文件。
- UVR 默认读取 `%LOCALAPPDATA%\Programs\Ultimate Vocal Remover\models\MDX_Net_Models\UVR-MDX-NET-Inst_HQ_3.onnx`。只需要模型文件，无需启动 UVR 界面。其他 MDX 模型的输入参数可能不匹配。

### 已有其他兼容权重时

程序按固定文件名选择，不会自动扫描任意 pth 文件。以下路径都相对于 RVC 根目录。

| 选择 | 需要的文件 | 选择方式 |
| --- | --- | --- |
| 默认 | `assets\weights\setsuna_rvc_sing_e360_ft80.pth` | 优先使用，无需索引 |
| 旧版 | `assets\weights\setsuna_rvc_e360_s60120.pth` 和 `logs\setsuna_rvc\added_IVF3081_Flat_nprobe_1_setsuna_rvc_v2.index` | 两个文件齐全时，可设置 `SETSUNA_RVC_LEGACY=1`，或在默认权重缺失时自动选用 |
| 备用 | `assets\weights\setsuna_rvc_yasashii_ft80_plus25.pth` | 设置 `SETSUNA_RVC_VOICE=yasashii` 明确指定，或在前两种都不可用时自动选用 |

明确指定 yasashii 会优先于其他选项，缺文件时直接报错。通常不用设置这两个变量。

## 3. 改用已有安装路径

使用默认路径时跳过这一步。已有独立安装时，无需复制整套环境。完全退出桌宠和托盘进程，在桌宠目录用 **PowerShell** 运行以下命令。把示例路径换成实际路径，只保留需要改的变量。

~~~powershell
$env:SETSUNA_RVC_ROOT = 'D:\Audio\RVC'
$env:SETSUNA_UVR_MODEL = 'D:\Audio\UVR\UVR-MDX-NET-Inst_HQ_3.onnx'
$env:SETSUNA_COVER_SCRATCH = 'D:\Audio\CoverTemp'
.\run.bat
~~~

第一个变量指向目录，第二个指向具体 ONNX 文件，第三个指定可写临时目录，默认是 `%TEMP%\ResonaCover`。临时盘至少留 2 GiB 空间。这些变量只传给当前 PowerShell 和从它启动的进程。若希望以后从桌面快捷方式启动也生效，在 Windows 的“编辑账户的环境变量”中新增同名用户变量，值不加引号，重新登录后再启动。

## 4. 核对入口和结果

1. 在中控面板切到全身或 Q 版，右键桌宠 → 雪菜翻唱 → 选择原曲并翻唱。只选择自己有权进行分离和变声混音的本地音频。首次可用一小段自己演唱的录音，长度至少几秒。支持 WAV、FLAC、MP3、M4A、OGG、AAC、WMA。文件放在成品目录之外。
2. 当前版本使用 CPU，一次一个任务，可在进度窗口取消。任务超时为 90 分钟。处理过程中不要重复提交。
3. 成品在桌宠目录的“雪菜歌”下，格式为 44.1 kHz、16 位、双声道 WAV。原文件不变。再次提交相同输入会复用有效成品。临时文件在正常结束或取消后清理。

| 遇到的情况 | 先检查 |
| --- | --- |
| 没有“雪菜翻唱” | 是否已安装 cover、启用 Live2D 并重启桌宠。静态立绘下没有此入口 |
| 未找到独立的 RVC 运行环境 | RVC 根目录下能否直接打开 runtime\python.exe 所在位置，是否多套了一层文件夹 |
| 找不到歌声权重 | 按第 2 节逐字核对文件名、旧版索引和环境变量。朗读用的权重不可混用 |
| 找不到 ONNX 或 FFmpeg | 检查 SETSUNA_UVR_MODEL 指向文件，RVC 根目录里有 ffmpeg.exe。配置变更后完全退出再启动 |
| 缺 Python 模块或推理参数不匹配 | 检查 RVC 自带环境和对应版本的 infer 目录，避免混搭不同版本 |
| 聊天里找不到文件 | 聊天按歌名查找用户主目录下 Music 文件夹的第一层。其他位置请用右键手选 |
