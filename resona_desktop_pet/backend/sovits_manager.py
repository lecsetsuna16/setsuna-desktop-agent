import os
import locale
import sys
import subprocess
import time
import requests
import threading
import re
from pathlib import Path
from typing import Optional
import json
import socket
import psutil


def voice_weights(pack_dir, fallback_dir):
    """Prefer a complete explicit pair. Never guess between multiple speakers."""
    manifest = pack_dir / "pack.json"
    if manifest.is_file():
        data = json.loads(manifest.read_text(encoding="utf-8-sig"))
        pair = data.get("character", {}).get("sovits_model", {})
        keys = ("gpt_weights", "vits_weights")
        if not isinstance(pair, dict):
            raise ValueError("Invalid sovits_model declaration in pack.json")
        if any(key in pair for key in keys):
            if not all(isinstance(pair.get(k), str) and pair[k].strip() for k in keys):
                raise ValueError("Declare both gpt_weights and vits_weights in pack.json")
            files = tuple((pack_dir / pair[k]).resolve() for k in keys)
            for path, suffix in zip(files, (".ckpt", ".pth")):
                if not path.is_relative_to(pack_dir.resolve()) or path.suffix.lower() != suffix:
                    raise ValueError(f"Invalid voice weight in pack.json: {path.name}")
                if not path.is_file():
                    raise FileNotFoundError(f"Missing declared voice weight: {path.name}")
            return files
    for folder in (pack_dir / "models/sovits", fallback_dir):
        gpt, vits = list(folder.glob("*.ckpt")), list(folder.glob("*.pth"))
        if len(gpt) == len(vits) == 1:
            return gpt[0], vits[0]
        if gpt or vits:
            raise ValueError(f"Missing or ambiguous voice weights in {folder}")
    raise FileNotFoundError("No voice weights installed")


class SoVITSManager:
    def __init__(self, project_root: Path, port: int = 9880, device: str = "cuda", model_version: str = "v2"):
        self.project_root = project_root
        self.port = port
        self.device = device
        self.model_version = model_version
        self.process: Optional[subprocess.Popen] = None
        self.api_url = f"http://127.0.0.1:{port}"
        self._h_job = None
        self._abort = threading.Event()
        self._process_lock = threading.Lock()
        gpt_sovits_root = project_root / "GPT-SoVITS"
        direct = gpt_sovits_root / "api_v2.py"
        api_files = [direct] if direct.is_file() else sorted(gpt_sovits_root.glob("*/api_v2.py"))
        if api_files:
            self.api_script = api_files[-1]
            self.gpt_sovits_dir = self.api_script.parent
        else:
            self.gpt_sovits_dir = gpt_sovits_root
            self.api_script = self.gpt_sovits_dir / "api_v2.py"
        try: self.rel_api_script = os.path.relpath(self.api_script, self.gpt_sovits_dir)
        except: self.rel_api_script = str(self.api_script)
        self.config_file = self.gpt_sovits_dir / "configs" / "tts_infer.yaml"
        
    def owns_listener(self):
        proc = self.process
        if proc is None or proc.poll() is not None:
            return False
        try:
            owner = psutil.Process(proc.pid)
            for child in [owner, *owner.children(recursive=True)]:
                connections = getattr(child, "net_connections", None) or child.connections
                if any(c.status == psutil.CONN_LISTEN and c.laddr.port == self.port
                       for c in connections(kind="tcp")):
                    return True
        except psutil.Error:
            return False
        return False

    def is_running(self):
        if not self.owns_listener():
            return False
        try:
            return requests.get(f"{self.api_url}/", timeout=1).status_code in (200, 404, 405)
        except requests.RequestException:
            return False

    def abort(self):
        self._abort.set()

    def start(self, timeout=60, kill_existing=False, *, pack_id=None):
        # A port number never conveys process ownership, even on older configs.
        if self._abort.is_set():
            return False
        if self.is_running():
            return True
        if self.process is not None:
            self.stop()
        with socket.socket() as probe:
            try:
                if hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
                    probe.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
                probe.bind(("127.0.0.1", self.port))
            except OSError:
                print(f"[SoVITS] Port {self.port} in use. Leaving its owner untouched.")
                return False
        if sys.platform == "win32":
            try:
                runtime_dir = self.gpt_sovits_dir / "runtime"
                sp_dir = runtime_dir / "Lib" / "site-packages"
                if not sp_dir.exists(): sp_dir = runtime_dir / "lib" / "site-packages"
                if sp_dir.exists():
                    pth_path = sp_dir / "resona_dist_fix.pth"
                    fix_code = "import os; p = os.path.join(sitedir, 'torch', 'lib'); os.add_dll_directory(p) if os.path.exists(p) else None\n"
                    if not pth_path.exists():
                        with open(pth_path, "x", encoding="utf-8") as f: f.write(fix_code)
            except: pass

        if not self.api_script.exists():
            print(f"[SoVITS] Error: API script not found at {self.api_script}")
            return False
        if not self.config_file.exists():
            print(f"[SoVITS] Error: Config file not found at {self.config_file}")
            return False
        actual_config_file = self.config_file
        if not pack_id:
            import configparser
            cfg = configparser.ConfigParser(interpolation=None)
            cfg.read(self.project_root / "config.cfg", encoding="utf-8")
            pack_id = cfg.get("General", "active_pack", fallback="Resona_Default")
        if Path(pack_id).name != pack_id or pack_id in (".", ".."):
            return False
        pack_dir = self.project_root / "packs" / pack_id
        if not pack_dir.is_dir():
            return False
        try:
            override_path = self.project_root / "TEMP" / f"tts_infer_override_{pack_id}.yaml"
            override_path.parent.mkdir(parents=True, exist_ok=True)
            with open(self.config_file, "r", encoding="utf-8") as f: content = f.read()
            if self.device == "cuda":
                content = content.replace("device: cpu", "device: cuda")
                content = content.replace("is_half: false", "is_half: true")
            else:
                content = content.replace("device: cuda", "device: cpu")
                content = content.replace("is_half: true", "is_half: false")
            bert_abs = (self.gpt_sovits_dir / "GPT_SoVITS" / "pretrained_models" / "chinese-roberta-wwm-ext-large").absolute().as_posix()
            hubert_abs = (self.gpt_sovits_dir / "GPT_SoVITS" / "pretrained_models" / "chinese-hubert-base").absolute().as_posix()
            content = re.sub(r'bert_base_path:.*', f'bert_base_path: {bert_abs}', content)
            content = re.sub(r'cnhuhbert_base_path:.*', f'cnhuhbert_base_path: {hubert_abs}', content)
            content = re.sub(r'cnhubert_base_path:.*', f'cnhubert_base_path: {hubert_abs}', content)
            ckpt_file, pth_file = voice_weights(pack_dir, self.project_root / "models/sovits")
            abs_ckpt = ckpt_file.absolute().as_posix()
            abs_pth = pth_file.absolute().as_posix()
            content = re.sub(r't2s_weights_path:.*', f't2s_weights_path: "{abs_ckpt}"', content)
            content = re.sub(r'vits_weights_path:.*', f'vits_weights_path: "{abs_pth}"', content)
            content = re.sub(r'version:.*', f'version: {self.model_version}', content)
            with open(override_path, "w", encoding="utf-8") as f: f.write(content)
            actual_config_file = override_path
            print(f"[SoVITS] Applied {self.device.upper()} config override: {actual_config_file}")
        except Exception as e:
            print(f"[SoVITS] Failed to apply config override: {e}")
            return False
        python_exec = sys.executable
        embedded_python = self.gpt_sovits_dir / "runtime" / "python.exe"
        if sys.platform == "win32" and embedded_python.exists(): python_exec = str(embedded_python)
        
        cmd = [python_exec, self.rel_api_script, "-a", "127.0.0.1", "-p", str(self.port), "-c", str(Path(actual_config_file).absolute())]
        print(f"[SoVITS] Starting process with command: {' '.join(cmd)}")
        try:
            preferred_encoding = locale.getpreferredencoding(False)
            if sys.platform == "win32":
                startupinfo = subprocess.STARTUPINFO()
                startupinfo.dwFlags |= subprocess.STARTF_USESHOWWINDOW
                startupinfo.wShowWindow = subprocess.SW_HIDE
                self.process = subprocess.Popen(
                    cmd,
                    cwd=str(self.gpt_sovits_dir),
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    startupinfo=startupinfo,
                    creationflags=subprocess.CREATE_NO_WINDOW,
                    text=True,
                    bufsize=1,
                    encoding=preferred_encoding,
                    errors='replace'
                )
            else:
                self.process = subprocess.Popen(
                    cmd,
                    cwd=str(self.gpt_sovits_dir),
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    start_new_session=True,
                    text=True,
                    bufsize=1,
                    encoding=preferred_encoding,
                    errors='replace'
                )
            if self._abort.is_set():
                self.stop()
                return False
            if sys.platform == "win32":
                try:
                    import win32job
                    h_job = win32job.CreateJobObject(None, "")
                    info = win32job.QueryInformationJobObject(h_job, win32job.JobObjectExtendedLimitInformation)
                    info['BasicLimitInformation']['LimitFlags'] |= win32job.JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
                    win32job.SetInformationJobObject(h_job, win32job.JobObjectExtendedLimitInformation, info)
                    win32job.AssignProcessToJobObject(h_job, self.process._handle)
                    self._h_job = h_job
                except Exception: pass
            def stream_output(pipe, prefix):
                try:
                    for line in iter(pipe.readline, ''):
                        if line: print(f"{prefix} {line.strip()}")
                except Exception: pass
            threading.Thread(target=stream_output, args=(self.process.stdout, "[SoVITS]"), daemon=True).start()
            threading.Thread(target=stream_output, args=(self.process.stderr, "[SoVITS Error]"), daemon=True).start()
            
            print(f"[SoVITS] Process started (PID: {self.process.pid}). Waiting for API to be ready...")
            start_time = time.time()
            while not self._abort.is_set() and time.time() - start_time < timeout:
                if self.is_running():
                    print(f"[SoVITS] API is ready after {time.time() - start_time:.2f}s")
                    return True
                if self.process.poll() is not None:
                    exit_code = self.process.poll()
                    print(f"[SoVITS] Error: Process exited unexpectedly with code {exit_code}")
                    return False
                self._abort.wait(0.5)
            
            print(f"[SoVITS] Error: Startup timed out after {timeout}s")
            self.stop()
            return False
        except Exception as e:
            print(f"[SoVITS] Exception during startup: {e}")
            return False
    
    def stop(self):
        """Reap the actual Popen handle, never a cached PID or an HTTP listener."""
        with self._process_lock:
            proc = self.process
            if proc is None:
                return
            if proc.poll() is None:
                proc.terminate()
                try:
                    proc.wait(timeout=3)
                except subprocess.TimeoutExpired:
                    proc.kill()
                    proc.wait(timeout=3)
            self.process = None
            if self._h_job is not None:
                self._h_job.Close()
                self._h_job = None

    def restart(self, timeout: int = 60) -> bool:
        self.stop()
        return self.start(timeout)
    
    def health_check(self) -> dict:
        result = {"running": False, "responsive": False, "error": None}
        if self.process and self.process.poll() is None: result["running"] = True
        if self.is_running(): result["responsive"] = True
        elif result["running"]: result["error"] = "Process running but not responsive"
        else: result["error"] = "Process not running"
        return result
    
    def __del__(self):
        self.stop()
