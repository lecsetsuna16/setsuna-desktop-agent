# Live2D 外观

先安装 [基础包](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218.2/setsuna-core.zip)，退出桌宠，将 [全身 v110](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218/setsuna-fullbody_v110.zip) 或 [Q 版](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218/setsuna-chibi.zip) 放入 downloads 文件夹。执行 `install.cmd fullbody_v110` 或 `install.cmd chibi`。每份 ZIP 含对应模型和渲染资源。

右键 → 中控面板 → 功能包，可在立绘和已安装的动态外观间切换。全身 v110 兼容旧 laugh 指令，显示闭眼笑。Q 版保留原生大笑。在右键菜单打开 Live2D 功能测试可核对当前外观的表情和动作。

模型数据分别位于 packs/setsuna/assets/live2d 下的 fullbody_v110 与 setsuna_chibi_v004c。旧 fullbody_v104 选项会自动映射到 v110。3D 待开发，仅保留 register_3d 接口。

详见[功能包和语音设置](docs/MODULES.md)。
