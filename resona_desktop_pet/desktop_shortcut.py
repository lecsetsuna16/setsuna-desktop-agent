"""Windows shortcut for this installation. No shell window or forced renderer."""
from pathlib import Path
import subprocess
import sys


def create_shortcut(root, desktop=None):
    import pythoncom
    from win32com.shell import shell, shellcon

    root = Path(root).resolve()
    if desktop is None:
        desktop = Path(shell.SHGetFolderPath(0, shellcon.CSIDL_DESKTOPDIRECTORY, 0, 0))
    # A broken runtime/ may coexist with the actual venv selected by install.cmd.
    from python_env import SLOTS
    candidates = [root / rel for rel in SLOTS.values()]
    active = Path(sys.executable).absolute()
    selected = [active] if active in candidates else candidates
    python = next((p.with_name("pythonw.exe") for p in selected if p.with_name("pythonw.exe").is_file()), None)
    script = root / "main.py"
    if not python or not script.is_file():
        raise FileNotFoundError("请先在桌宠目录运行 install.cmd，完成安装后再创建快捷方式。")
    flags = ["-s"] if python.parent == root / ".setsuna-python" else []
    args = subprocess.list2cmdline([*flags, "-B", "-X", "utf8", str(script), "--control-panel"])
    # Never overwrite another installation's or an unrelated user's shortcut.
    number = 1
    while True:
        suffix = "" if number == 1 else f" ({number})"
        path = Path(desktop) / f"雪菜桌宠{suffix}.lnk"
        link = pythoncom.CoCreateInstance(shell.CLSID_ShellLink, None,
                                          pythoncom.CLSCTX_INPROC_SERVER, shell.IID_IShellLink)
        file = link.QueryInterface(pythoncom.IID_IPersistFile)
        if not path.exists():
            break
        if path.is_file() and not path.is_symlink():
            file.Load(str(path))
            if link.GetArguments() == args and Path(link.GetWorkingDirectory()) == root:
                break
        number += 1
    link.SetPath(str(python))
    link.SetWorkingDirectory(str(root))
    link.SetArguments(args)
    link.SetDescription("启动雪菜桌宠，或唤回中控面板")
    link.SetIconLocation(str(root / "icon.ico"), 0)
    file.Save(str(path), True)
    return path
