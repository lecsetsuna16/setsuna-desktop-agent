"""Qt playback. QtMultimedia stays optional on static text installs."""
from PySide6.QtCore import QObject, Signal, QTimer
import time


class AudioPlayer(QObject):
    playback_finished = Signal()
    playback_started = Signal()
    playback_failed = Signal(str)
    stream_pcm = Signal(bytes, int)
    def __init__(self, parent=None):
        super().__init__(parent)
        self._player = None
        self._sink = self._device = None
        self._pcm = bytearray()
        self._pump = QTimer(self)
        self._pump.setInterval(12)
        self._pump.timeout.connect(self._write_pcm)

    @staticmethod
    def _format(rate):
        from PySide6.QtMultimedia import QAudioFormat
        fmt = QAudioFormat()
        fmt.setSampleRate(rate)
        fmt.setChannelCount(1)
        fmt.setSampleFormat(QAudioFormat.SampleFormat.Int16)
        return fmt

    @classmethod
    def can_stream(cls):
        try:
            from PySide6.QtMultimedia import QMediaDevices
            device = QMediaDevices.defaultAudioOutput()
            return not device.isNull() and device.isFormatSupported(cls._format(32000))
        except ImportError:
            return False

    @property
    def streaming(self):
        return self._sink is not None

    def push_pcm(self, rate, data):
        """Qt thread only. Buffer enough to smooth packet boundaries, not a whole reply."""
        if self._sink is None:
            from PySide6.QtMultimedia import QAudioSink
            self.stop()
            self.source = None
            self._rate = rate
            self._eof = self._started = False
            self._sink = QAudioSink(self._format(rate), self)
            self._sink.setBufferSize(rate * 2 // 8)
            self._last_write = time.monotonic()
            self._pump.start()
        if self._rate != rate or len(self._pcm) + len(data) > rate * 2 * 180:
            self._stream_error("语音格式变化或缓存超限")
            return
        self._pcm.extend(data)

    def finish_pcm(self):
        if self._sink is not None:
            self._eof = True
            self._write_pcm()

    def _write_pcm(self):
        sink = self._sink
        if sink is None:
            return
        if self._device is None:
            # 240 ms jitter buffer, or the entire utterance if shorter.
            if not self._eof and len(self._pcm) < self._rate * 2 * .24:
                return
            self._device = sink.start()
            self._last_write = time.monotonic()
        # PySide exposes distinct QAudio/QtAudio enum types on some releases.
        if self._device is None or sink.error().name not in ("NoError", "UnderrunError"):
            self._stream_error("音频设备不可用")
            return
        if self._pcm:
            limit = min(sink.bytesFree(), len(self._pcm)) & ~1
            if limit > 0:
                buf = bytes(self._pcm[:limit])
                n = self._device.write(buf)
                if n < 0:
                    self._stream_error("音频设备写入失败")
                    return
                if n:
                    del self._pcm[:n]
                    self._last_write = time.monotonic()
                    if not self._started:
                        self._started = True
                        self.playback_started.emit()
                    self.stream_pcm.emit(buf[:n], self._rate)
                    return
        elif self._eof and sink.state().name == "IdleState":
            self._close_pcm()
            self.playback_finished.emit()
            return
        if (self._pcm or self._eof) and time.monotonic() - self._last_write > 5:
            self._stream_error("音频设备未响应")

    def _close_pcm(self):
        self._pump.stop()
        self._pcm.clear()
        sink, self._sink, self._device = self._sink, None, None
        if sink is not None:
            sink.reset()
            sink.deleteLater()
            self.stream_pcm.emit(b"", 0)

    def _stream_error(self, message):
        self._close_pcm()
        self.playback_failed.emit(message)

    def ensure_player(self):
        if self._player is not None:
            return self._player
        from PySide6.QtMultimedia import QMediaPlayer, QAudioOutput
        self._player = QMediaPlayer(self)
        self._audio_output = QAudioOutput()
        self._audio_output.setVolume(1.0)
        self._player.setAudioOutput(self._audio_output)
        self._player.mediaStatusChanged.connect(self._on_status_changed)
        self._player.playbackStateChanged.connect(self._on_playback_state)
        self._player.errorOccurred.connect(lambda error, message: self.playback_failed.emit(message))
        return self._player

    def _on_playback_state(self, state):
        from PySide6.QtMultimedia import QMediaPlayer
        if state == QMediaPlayer.PlaybackState.PlayingState:
            self.playback_started.emit()

    def play(self, file_path: str):
        self._close_pcm()
        from PySide6.QtCore import QUrl
        try:
            self.ensure_player()
        except ImportError:
            self.playback_failed.emit("请安装语音依赖 PySide6-Addons")
            return
        self.source = file_path
        self._player.setSource(QUrl.fromLocalFile(file_path))
        self._player.play()
    def voice_position_ms(self):
        """How much of the clip has played, in ms; None when nothing plays."""
        if self._sink is not None:
            return self._sink.processedUSecs() // 1000
        if self._player is None:
            return None
        from PySide6.QtMultimedia import QMediaPlayer
        if self._player.playbackState() != QMediaPlayer.PlaybackState.PlayingState:
            return None
        return self._player.position()
    def stop(self):
        self._close_pcm()
        if self._player is not None:
            self._player.stop()
    def _on_status_changed(self, status):
        from PySide6.QtMultimedia import QMediaPlayer
        if status == QMediaPlayer.MediaStatus.EndOfMedia:
            self.playback_finished.emit()
