"""The GUI cache and isolated RVC process must select the same voice."""
import os
from pathlib import Path

SINGING = "setsuna_rvc_sing_e360_ft80.pth"
YASASHII = "setsuna_rvc_yasashii_ft80_plus25.pth"
LEGACY = "setsuna_rvc_e360_s60120.pth"
LEGACY_INDEX = "logs/setsuna_rvc/added_IVF3081_Flat_nprobe_1_setsuna_rvc_v2.index"


def select_voice(root):
    """Only select a voice when all of its required files are installed."""
    weights = Path(root) / "assets/weights"
    if os.getenv("SETSUNA_RVC_VOICE") == "yasashii":
        if not (weights / YASASHII).is_file():
            raise FileNotFoundError("找不到《優しい嘘》试唱权重：" + str(weights / YASASHII))
        return YASASHII, "", 0.0
    legacy = (weights / LEGACY).is_file() and (Path(root) / LEGACY_INDEX).is_file()
    if legacy and (os.getenv("SETSUNA_RVC_LEGACY") == "1" or not (weights / SINGING).is_file()):
        return LEGACY, LEGACY_INDEX, 0.35
    if (weights / SINGING).is_file():
        return SINGING, "", 0.0
    if (weights / YASASHII).is_file():
        return YASASHII, "", 0.0
    raise FileNotFoundError("未找到可用的雪菜歌声权重，请检查 " + str(weights))

