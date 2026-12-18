# Setsuna Desktop Pet · v110

[中文](README.md) · [Windows base package](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218.1/setsuna-core.zip) · [Release files and SHA-256 checksums](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/tag/v110.20261218.1)

On Windows 10 or 11 with 64-bit Python 3.10–3.12, extract the base package to a writable directory. Run `install.cmd`, then `run.bat`. Right-click the pet to configure a model. Keep credentials in the local config.cfg and personal instructions in packs/setsuna/prompts/SOUL.local.txt.

The base includes static artwork, text chat and a [public Setsuna roleplay card](packs/setsuna/prompts/SOUL.txt). Use the original v110.20261218 add-ons. See the [RVC setup guide in Chinese](docs/RVC.md) for the optional cover extension. Put matching setsuna add-on ZIPs in downloads and run `install.cmd` again. Choose [full-body v110](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218/setsuna-fullbody_v110.zip) or [chibi](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218/setsuna-chibi.zip) for Live2D. Only one appearance is active at a time. 3D is pending.

For speech, install [voice](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261218/setsuna-voice.zip). Use a compatible GPT-SoVITS v2 installation or extract the four gpt-sovits ZIPs from the release next to run.bat and merge their GPT-SoVITS folders. Supply the compatible Python environment with dependencies at GPT-SoVITS/runtime/python.exe and add FFmpeg to PATH. The inference source is also in vendor/GPT-SoVITS. Speech defaults to complete utterances with optional streaming. Services start on demand.

See the [module guide](docs/MODULES.md), [license](LICENSE), [notices](docs/LEGAL_EN.md) and [GPT-SoVITS license](vendor/GPT-SoVITS/LICENSE). Third-party assets and SDKs retain their respective terms.
