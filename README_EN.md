# Setsuna Desktop Pet · v110

[中文](README.md) · [Windows base package](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261222/setsuna-core.zip) · [Release files and SHA-256 checksums](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/tag/v110.20261222)

On Windows 10 or 11 x64, extract the base package to a writable directory. Run `install.cmd`, then `run.bat`. Right-click the pet to configure a model. Keep credentials in the local config.cfg and personal instructions in packs/setsuna/prompts/SOUL.local.txt.

No Python installation is required beforehand. The first online setup reuses an existing environment or creates one from standard x64 CPython 3.10–3.14. If none is available, setup downloads [Astral’s standalone CPython 3.12.16](https://github.com/astral-sh/python-build-standalone/releases/tag/20261215) (21.4 MiB plus dependencies), checks SHA-256 and keeps it in `.setsuna-python` inside the pet folder. This leaves system Python, PATH and file associations unchanged. Setup requires Windows curl.exe and tar.exe. If interrupted, rerun the installer. Offline mode and normal startup never fetch Python.

Run `install.cmd --check-python` from Command Prompt to inspect the selected interpreter and load key components without installing anything. A nonzero exit means setup or repair is needed. Existing working environments are reused. For a fresh install with several Python versions, the installer prefers 3.12. To choose a specific interpreter for creation, run `set "SETSUNA_PYTHON=C:\Python312\python.exe"` with the actual path, then `install.cmd` in the same window. An unusable `venv` is preserved while a new `.setsuna-venv` is created if available. Recreate the desktop shortcut with `install.cmd --shortcut` after switching environments. GPT-SoVITS and RVC use separate runtimes.

The base includes static artwork, text chat and a [public Setsuna roleplay card](packs/setsuna/prompts/SOUL.txt). Use the matching add-ons below. See the [RVC setup guide in Chinese](docs/RVC.md) for the optional cover extension. Put matching setsuna add-on ZIPs in downloads and run `install.cmd` again. Choose [full-body v110](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261222/setsuna-fullbody_v110.zip) or [chibi](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219/setsuna-chibi.zip) for Live2D. Only one appearance is active at a time. 3D is pending.

## Full-body gesture update

The revised full-body v110 model has a flatter standing pose, visible heels and more natural ankles. Tiptoe waves, hops and the previous gesture timing are preserved. The chibi model is unchanged. The experimental seated reaction is not included or registered.

Already using v110.20261219.5, .6 or .7 with the official full-body model? Exit the pet and its tray process. Back up any customized scripts, extract the entire [standing update](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261222/setsuna-v110-update.zip) next to run.bat, replace the matching stock scripts and run update-v110.cmd. The patch checks the model before replacing it. Restart the pet when finished.

## Repairing add-ons

Rerun the corresponding setup preset to restore missing files from a matching ZIP or the pinned release. Back up your changes if a file conflict is reported. The installer will not silently overwrite local edits.

## Setup and personal preferences

Close the pet, run `一键配置.cmd` and select a number, or launch one script from `功能包配置`. The installer checks local archives before fetching missing packs from the pinned releases for each add-on. Review permission prompts before enabling sensitive features. Preset 06 installs engine resources only. Supply a compatible Python environment and FFmpeg separately.

In General, edit Your Name and save. The custom name takes precedence even with Use Pack Settings checked. Under Thinking Text, enter one waiting message per line. Clearing either field and saving restores its default. Pre-recorded speech stays unchanged.

## Upgrading

For versions before v110.20261219.5, extract the new base into a fresh directory. Get fresh tools and web ZIPs from [the security release](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/tag/v110.20261219.5), and re-download behavior from the updated v110.20261219 assets. Get the revised full-body package from this release. The other six add-ons and GPT-SoVITS engine files are unchanged. Do not copy old code, local access keys or previous add-on directories.

File tools can only work in user_files. Overwrites and shell commands require local approval. The web page and external sockets bind to loopback even with older configuration files. After enabling Web and restarting, open `http://127.0.0.1:8000/` and enter the code from `.setsuna-access/web.key`. The QQ bridge reads qq.key automatically. For a trusted external client, use external.key as a Bearer token in the Authorization handshake header. Keep all three private. To rotate keys, quit the app, move the key files to a private backup and restart. Keep your old installation until you verify the new one. Copy your local settings and memories only if needed.

All appearances and channels share a persona per character. Copy SOUL.txt to SOUL.local.txt in the same folder and edit the copy. It takes precedence on the next turn. Keep only character and dialogue guidance. The app supplies response formatting and the rules for available tools. Switching appearance no longer changes the persona. The LLM settings page shows the active file.

Personal cards are excluded from distribution. During chat the configured model service receives the active card and relevant context. Do not include credentials in cards or share your config.cfg. Updating only SOUL.txt on an old installation will omit the new runtime rules.

For speech, install [voice](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/download/v110.20261219/setsuna-voice.zip). Use a compatible GPT-SoVITS v2 installation or extract the four gpt-sovits ZIPs from the [v110.20261218 engine release](https://github.com/lecsetsuna16/setsuna-desktop-agent/releases/tag/v110.20261218) next to run.bat and merge their GPT-SoVITS folders. Supply the compatible Python environment with dependencies at GPT-SoVITS/runtime/python.exe and add FFmpeg to PATH. The inference source is also in vendor/GPT-SoVITS. Speech defaults to complete utterances with optional streaming. Services start on demand.

See the [module guide](docs/MODULES.md), [license](LICENSE), [notices](docs/LEGAL_EN.md) and [GPT-SoVITS license](vendor/GPT-SoVITS/LICENSE). Third-party assets and SDKs retain their respective terms.
