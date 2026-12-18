"""One offline CPU job at a time. All Qt and playback calls stay on the GUI thread."""
import hashlib
import logging
import os
from pathlib import Path
import shutil
import tempfile
import wave

from PySide6.QtCore import (QCoreApplication, QLockFile, QObject, QProcess,
                            QProcessEnvironment, QTimer, Signal)
from ..live2d.playlist import EXTENSIONS
from .singing_voice import select_voice

WORKER = Path(__file__).with_name("worker.py").resolve()
RVC = Path(os.getenv("SETSUNA_RVC_ROOT", str(Path(__file__).resolve().parents[2] / "RVC")))
UVR = Path(os.getenv("SETSUNA_UVR_MODEL", str(
    Path(os.getenv("LOCALAPPDATA", "")) / "Programs/Ultimate Vocal Remover/models"
    / "MDX_Net_Models/UVR-MDX-NET-Inst_HQ_3.onnx")))
SCRATCH = Path(os.getenv("SETSUNA_COVER_SCRATCH", str(Path(tempfile.gettempdir()) / "ResonaCover")))


def interpreter():
    return RVC / "runtime/python.exe"


def find_song(query, folder):
    """Chat can select songs by title, never supply arbitrary paths or URLs."""
    title = query.strip().casefold()
    if not title or any(c in title for c in r'\/:*?"<>|'):
        raise ValueError("请提供本地原曲歌名")
    matches = []
    folder = folder.resolve()
    if folder.is_dir():
        matches = [p for p in folder.iterdir() if p.suffix.lower() in EXTENSIONS
                   and title in p.name.casefold() and p.is_file() and p.resolve().parent == folder]
    exact = [p for p in matches if title in (p.name.casefold(), p.stem.casefold(),
                                             p.stem.rsplit(" - ", 1)[-1].casefold())]
    matches = exact or matches
    if not matches:
        raise ValueError("系统音乐目录里找不到原曲。可右键桌宠 → 雪菜翻唱，选择本地歌曲")
    if len(matches) > 1:
        raise ValueError("请指定具体原曲：" + "、".join(sorted(p.name for p in matches)[:8]))
    return matches[0]


def output_path(source, library):
    stamp = hashlib.sha256()
    model, index, rate = select_voice(RVC)
    stamp.update(str(rate).encode())
    inputs = [source, WORKER, WORKER.with_name("makoto.py"), UVR, RVC / "assets/weights" / model]
    if index:
        inputs.append(RVC / index)
    for p in inputs:
        st = p.stat()
        stamp.update(f"{p.resolve()}:{st.st_size}:{st.st_mtime_ns}\n".encode())
    return library / f"{source.stem[:95]}（雪菜翻唱·{stamp.hexdigest()[:10]}）.wav"


def check_mix(path):
    if path.is_symlink() or path.resolve().parent != path.parent.resolve():
        raise ValueError("无效的成品路径")
    with wave.open(str(path), "rb") as f:
        if (f.getnchannels(), f.getframerate(), f.getsampwidth()) != (2, 44100, 2) or (
                f.getnframes() < 3 * 44100 or path.stat().st_size < f.getnframes() * 4 + 44):
            raise ValueError("成品音频不完整")


class CoverJob(QObject):
    changed = Signal()
    ready = Signal(object)

    def __init__(self, parent, library):
        super().__init__(parent)
        self.library = library
        self.status = {"status": "idle", "ok": True}
        self.process = self.temp = self.lock = None
        self.timer = QTimer(self)
        self.timer.setSingleShot(True)
        self.timer.timeout.connect(lambda: self.cancel("翻唱超时"))
        QCoreApplication.instance().aboutToQuit.connect(self.shutdown)

    def start(self, source):
        if self.process is not None:
            raise ValueError("已有翻唱正在进行，请先查看进度或取消")
        source = Path(source).resolve(strict=True)
        if not source.is_file() or source.suffix.lower() not in EXTENSIONS:
            raise ValueError("请选择本地音频文件")
        self.library.mkdir(exist_ok=True, parents=True)
        if source.parent == self.library:
            raise ValueError("请选原曲，避免对雪菜成品重复转声")
        self.target = output_path(source, self.library)
        if self.target.exists():
            check_mix(self.target)
            self.status = dict(ok=True, status="cached", progress=100, path=str(self.target))
            self.ready.emit(self.target)
            self.changed.emit()
            return self.status.copy()

        python = interpreter()
        if not python.is_file():
            raise ValueError("未找到独立的 RVC 运行环境")
        SCRATCH.mkdir(exist_ok=True, parents=True)
        if shutil.disk_usage(SCRATCH).free < 2 * 1024**3:
            raise ValueError("翻唱临时盘剩余空间不足 2 GB")
        self.lock = QLockFile(str(SCRATCH / "render.lock"))
        self.lock.setStaleLockTime(0)
        if not self.lock.tryLock(0):
            self.lock = None
            raise ValueError("另一个桌宠实例正在翻唱")
        try:
            self.temp = tempfile.TemporaryDirectory(prefix="song-", dir=SCRATCH)
            proc = self.process = QProcess(self)
            env = QProcessEnvironment.systemEnvironment()
            for key in ("PYTHONHOME", "PYTHONPATH", "VIRTUAL_ENV"):
                env.remove(key)
            for key, value in dict(CUDA_VISIBLE_DEVICES="-1", PYTHONUTF8="1",
                                   PYTHONDONTWRITEBYTECODE="1", TEMP=self.temp.name,
                                   TMP=self.temp.name, NUMBA_CACHE_DIR=self.temp.name).items():
                env.insert(key, value)
            proc.setProcessEnvironment(env)
            proc.setWorkingDirectory(str(RVC))
            proc.setProcessChannelMode(QProcess.MergedChannels)
            proc.readyReadStandardOutput.connect(self._read)
            proc.finished.connect(self._finished)
            proc.errorOccurred.connect(self._process_error)
            self.cancel_reason = self.error = self.last_line = ""
            self.status = dict(ok=True, status="running", song=source.name,
                               progress=0, stage="准备 CPU 翻唱")
            self.timer.start(90 * 60 * 1000)
            proc.start(str(python), ["-u", str(WORKER), str(source), self.temp.name, str(UVR)])
        except Exception:
            self._release()
            raise
        self.changed.emit()
        return self.status.copy()

    def _read(self):
        while self.process and self.process.canReadLine():
            line = bytes(self.process.readLine()).decode("utf-8", "replace").strip()
            self.last_line = line[-300:]
            if line.startswith("PROGRESS ") and not self.cancel_reason:
                _, percent, stage = line.split(" ", 2)
                self.status.update(progress=int(percent), stage=stage)
                self.changed.emit()
            elif line.startswith("ERROR "):
                self.error = line[6:306]
            else:
                logging.debug("RVC: %s", self.last_line)

    def cancel(self, reason="已取消"):
        if self.process:
            self.cancel_reason = reason
            self.status.update(status="cancelling", stage=reason)
            self.process.kill()
            self.changed.emit()
        return self.status.copy()

    def shutdown(self):
        proc = self.process
        if proc:
            self.cancel()
            proc.waitForFinished(5000)

    def _process_error(self, error):
        if error == QProcess.FailedToStart:
            self.error = self.process.errorString()
            self._finished(-1, QProcess.CrashExit)

    def _finished(self, code, exit_status):
        self._read()
        try:
            if self.cancel_reason:
                self.status = dict(status="cancelled", ok=False, error=self.cancel_reason)
            elif code or exit_status != QProcess.NormalExit:
                raise RuntimeError(self.error or self.last_line or f"RVC 退出码 {code}")
            else:
                mix = Path(self.temp.name) / "mix.wav"
                check_mix(mix)
                # A completed hard link appears atomically, never replacing a user's file.
                try:
                    os.link(mix, self.target)
                except OSError:
                    if self.target.exists():
                        raise
                    with tempfile.NamedTemporaryFile(dir=self.library, suffix=".part", delete=False) as f:
                        partial = Path(f.name)
                    try:
                        shutil.copyfile(mix, partial)
                        partial.rename(self.target)  # Windows refuses an existing destination
                    finally:
                        partial.unlink(missing_ok=True)
                self.status = dict(ok=True, status="done", progress=100, path=str(self.target))
        except Exception as exc:
            self.status = dict(ok=False, status="error", error=str(exc))
            logging.exception("雪菜翻唱失败")
        finally:
            self._release()
        if self.status["ok"]:
            self.ready.emit(self.target)
        self.changed.emit()

    def _release(self):
        self.timer.stop()
        if self.process:
            self.process.deleteLater()
            self.process = None
        if self.temp:
            try:
                self.temp.cleanup()
            except OSError:
                logging.warning("未能清理翻唱临时目录 %s", self.temp.name)
            self.temp = None
        if self.lock:
            self.lock.unlock()
            self.lock = None

