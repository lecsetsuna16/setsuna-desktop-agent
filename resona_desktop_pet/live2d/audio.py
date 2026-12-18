"""Drive the mouth from the SAME decoded buffers that QMediaPlayer plays.

Two things are derived from each buffer:
- level: mouth opening. Relative to the loudest syllable of the current line (decaying over
  ~1.5 s), with the quiet gaps between syllables pushed down so the mouth actually closes
  between them, instead of staying half open through a whole sentence.
- shape [open, front], each in [-1, 1]: where the voice sits in the vowel space, from two
  spectral centroids that track the first formant (200-1000 Hz: jaw opening, a/o high,
  i/u low) and the second formant (1000-3600 Hz: tongue front/back, i/e front, o/u back).
  Both are z-scores against the speaker's own running statistics (Lobanov normalization), so
  a different voice does not shift every sound towards one vowel. Defaults come from
  Setsuna's 44 pack voice lines and adapt slowly to the voice actually playing. Scales come
  from synthesized Japanese reference vowels (evidence/口型分析 in the 表现优化 workspace):
  a open 2.3, o 1.6, i -0.2; i front 1.6, e 1.1, u -0.5, o -1.8.
  The renderer maps these to mouth width / height / roundness; no hard vowel classification.
"""
from array import array
from collections import deque
import math
from PySide6.QtCore import QObject, Signal, Slot, Qt, QTimer, QElapsedTimer
from PySide6.QtMultimedia import QAudioBuffer, QAudioBufferOutput, QAudioFormat, QMediaPlayer

try:
    import numpy as np
except ImportError:  # fall back to plain level-only lip sync
    np = None

# Setsuna: mean/std of log low-band and high-band centroids over voiced frames.
SPEAKER_DEFAULT = ((6.053, 7.507), (.268, .289))
OPEN_SCALE, FRONT_SCALE = 2.0, 1.6  # z of the most open (a) / most front (i) reference vowel
GATE_RMS = .008
TYPICAL_PEAK_RMS = .38  # median loudest 20 ms RMS of Setsuna's pack voice lines
SUBCHUNK_S = .02  # Qt delivers ~60 ms buffers; analyse and emit them in 20 ms steps
DISCONTINUITY_S = .150
MAX_LOOKAHEAD_S = 1.0
MAX_QUEUE_STEPS = 100


def pcm_level(data, sample_format):
    """Legacy volume-only level (kept for tools/verify_live2d.py)."""
    if not data:
        return 0.0
    code, divisor, offset = {"float": ("f", 1.0, 0), "int16": ("h", 32768.0, 0),
                             "int32": ("i", 2147483648.0, 0), "uint8": ("B", 128.0, 128)}[sample_format]
    samples = array(code)
    usable = len(data) - len(data) % samples.itemsize
    if not usable:
        return 0.0
    samples.frombytes(data[:usable])
    rms = math.sqrt(sum(((x - offset) / divisor) ** 2 for x in samples) / len(samples))
    if not math.isfinite(rms) or rms < GATE_RMS:
        return 0.0
    return min(1.0, (rms * 4.0) ** .75)


def decode(data, sample_format, channels):
    """PCM bytes -> float samples in [-1, 1], shape (frames, channels). Non-finite values
    (possible in float PCM) become 0 so they cannot poison the loudness reference."""
    dtype, scale, offset = {"float": ("<f4", 1.0, 0.0), "int16": ("<i2", 32768.0, 0.0),
                            "int32": ("<i4", 2147483648.0, 0.0), "uint8": ("u1", 128.0, 128.0)}[sample_format]
    x = np.frombuffer(data, dtype=dtype)
    x = (x.astype(np.float64) - offset) / scale
    x = np.nan_to_num(x, nan=0.0, posinf=0.0, neginf=0.0)
    channels = max(1, int(channels))
    usable = len(x) - len(x) % channels
    return x[:usable].reshape(-1, channels)


class MouthAnalyzer:
    """Stateful per-line analysis. Call reset() when a new line starts playing."""

    def __init__(self):
        # Speaker statistics persist across lines; they adapt slowly (~15 s of speech).
        self.last_peak = TYPICAL_PEAK_RMS
        self.mean = list(SPEAKER_DEFAULT[0])
        self.var = [s * s for s in SPEAKER_DEFAULT[1]]
        self.reset()

    def reset(self):
        # Start each line from (a little below) the previous line's loudness, so the first
        # syllables are not all treated as the loudest yet and pinned fully open.
        peak = getattr(self, "peak", None)
        if peak is not None and math.isfinite(peak) and .05 < peak < 2:
            self.last_peak = peak
        self.peak = .8 * self.last_peak
        self.window = None
        self.rate = None
        self.shape = [0.0, 0.0]

    def feed(self, samples, rate):
        """samples: float numpy array, (frames,) or (frames, channels). Returns (level, [open, front])."""
        x = np.nan_to_num(np.asarray(samples, dtype=np.float64), nan=0.0, posinf=0.0, neginf=0.0)
        if x.ndim == 1:
            x = x[:, None]
        if rate != self.rate:
            self.rate, self.window = rate, np.zeros(int(rate * .032))
        n = len(x)
        if n == 0:
            return 0.0, self.shape
        # Loudness from the energy of all channels (a downmix would cancel opposite-phase
        # stereo); the spectrum uses the strongest channel.
        energy = np.mean(x ** 2, axis=0)
        rms = float(np.sqrt(energy.mean()))
        if not math.isfinite(rms):
            return 0.0, self.shape
        # Loudest recent syllable as reference; decays with a 1.5 s time constant.
        self.peak = max(rms, self.peak * math.exp(-(n / rate) / 1.5), 1e-3)
        mono = x[:, int(np.argmax(energy))]
        w = self.window
        if n >= len(w):
            w[:] = mono[-len(w):]
        else:
            w[:-n] = w[n:]
            w[-n:] = mono
        if rms < GATE_RMS:
            return 0.0, self.shape
        relative = rms / self.peak
        level = min(1.0, max(0.0, (relative - .18) / .72)) ** 1.15 * .92
        if level > .15:
            self.shape = self._shape(w, rate)
        return level, self.shape

    def _shape(self, window, rate):
        spectrum = np.abs(np.fft.rfft(window * np.hanning(len(window)))) ** 2
        freqs = np.fft.rfftfreq(len(window), 1 / rate)
        low = (freqs >= 200) & (freqs < 1000)
        high = (freqs >= 1000) & (freqs < min(3600, rate / 2))
        if spectrum[low].sum() <= 0 or spectrum[high].sum() <= 0:
            return self.shape
        logs = (math.log((spectrum[low] * freqs[low]).sum() / spectrum[low].sum()),
                math.log((spectrum[high] * freqs[high]).sum() / spectrum[high].sum()))
        z = []
        for k, value in enumerate(logs):
            self.mean[k] += (value - self.mean[k]) * .002
            self.var[k] += ((value - self.mean[k]) ** 2 - self.var[k]) * .002
            z.append((value - self.mean[k]) / max(math.sqrt(self.var[k]), 1e-3))
        return [round(max(-1.0, min(1.0, z[0] / OPEN_SCALE)), 3), round(max(-1.0, min(1.0, z[1] / FRONT_SCALE)), 3)]


FORMATS = {QAudioFormat.SampleFormat.Float: "float", QAudioFormat.SampleFormat.Int16: "int16",
           QAudioFormat.SampleFormat.Int32: "int32", QAudioFormat.SampleFormat.UInt8: "uint8"}


class AudioLipSync(QObject):
    """Emits mouth values on one monotonic media timeline.

    Buffers are tagged with the playback generation current when Qt emits them, then
    analysed in 20 ms steps on the GUI thread. Each step gets a due time from the buffer's
    media start time (anchored to the wall clock at the first buffer of a playback run), so
    steps from different buffers can never be reordered; one timer drains them in order and
    emits the newest due value. A state change, an error or a deleted player starts a new
    generation and drops everything still queued, including buffers still waiting in the
    queued connection.
    """
    # level, playing, mouth shape [open, front] (empty when unavailable)
    level = Signal(float, bool, list)
    _captured = Signal(bytes, str, int, int, float, int)  # data, kind, channels, rate, media start s, generation

    def __init__(self, player, parent=None):
        super().__init__(parent)
        self.player = player
        self._streaming = False
        self.analyzer = MouthAnalyzer() if np is not None else None
        self.generation = 0
        self.queue = deque()  # (due s, level, shape)
        self.clock = QElapsedTimer()
        self.clock.start()
        self.anchor = None
        self.last_due = 0.0
        self.expected_media = None
        self.next_due = 0.0
        self.timer = QTimer(self)
        self.timer.setInterval(10)
        self.timer.timeout.connect(self._drain)
        self.output = QAudioBufferOutput(self)
        player.setAudioBufferOutput(self.output)
        # Direct: tag the buffer with the generation at emission time (may run on Qt's audio
        # thread; it only copies bytes). The analysis itself is queued to the GUI thread.
        self.output.audioBufferReceived.connect(self._buffer, Qt.ConnectionType.DirectConnection)
        self._captured.connect(self._process, Qt.ConnectionType.QueuedConnection)
        player.playbackStateChanged.connect(self._state)
        player.errorOccurred.connect(self._error)
        # No player.destroyed connection: PySide can invoke it on an already destroyed
        # receiver (access violation). A deleted player is detected in _playing() instead.

    def _now(self):
        return self.clock.elapsed() / 1000.0

    def feed_stream(self, data, rate):
        """Use the same analyzer and timing queue for PCM accepted by QAudioSink."""
        if not rate or not self._streaming:
            self._new_generation()
            if self.analyzer is not None:
                self.analyzer.reset()
            self._streaming = bool(rate)
            self.level.emit(0.0, self._streaming, [])
        if rate:
            self._process(data, "int16", 1, rate, -1, self.generation)

    def _playing(self):
        if self._streaming:
            return True
        try:
            return self.player is not None and self.player.playbackState() == QMediaPlayer.PlaybackState.PlayingState
        except RuntimeError:  # the C++ player was deleted: drop everything still queued
            self.player = None
            self._new_generation()
            return False

    def _new_generation(self):
        self.generation += 1
        self.queue.clear()
        self.timer.stop()
        self.anchor = None
        self.last_due = 0.0
        self.expected_media = None
        self.next_due = 0.0

    @Slot(QMediaPlayer.PlaybackState)
    def _state(self, state):
        self._new_generation()
        if self.analyzer is not None:
            self.analyzer.reset()
        self.level.emit(0.0, state == QMediaPlayer.PlaybackState.PlayingState, [])

    def _error(self, *_):
        self._new_generation()
        self.level.emit(0.0, False, [])

    @Slot(QAudioBuffer)
    def _buffer(self, buffer):
        # Snapshot before even inspecting/copying the buffer: this direct callback may
        # overlap a GUI-thread stop/play while Qt releases the GIL to copy its data.
        generation = self.generation
        if not buffer.isValid() or not buffer.byteCount():
            return
        fmt = buffer.format()
        kind = FORMATS.get(fmt.sampleFormat())
        if kind is None:
            return
        data = bytes(buffer.constData())[:buffer.byteCount()]
        start = buffer.startTime()
        self._captured.emit(data, kind, fmt.channelCount(), fmt.sampleRate(),
                            start / 1e6 if start >= 0 else -1.0, generation)

    @Slot(bytes, str, int, int, float, int)
    def _process(self, data, kind, channels, rate, media_start, generation):
        if generation != self.generation or not self._playing():
            return
        if self.analyzer is None:
            self.level.emit(pcm_level(data, kind), True, [])
            return
        samples = decode(data, kind, channels)
        now, step = self._now(), max(1, int(rate * SUBCHUNK_S))
        if media_start >= 0:
            if (self.expected_media is not None and
                    abs(media_start - self.expected_media) > DISCONTINUITY_S + 1e-9):
                # Seek/discontinuity within PlayingState: discard the old segment,
                # but do not invalidate captured buffers belonging to this playback run.
                self.queue.clear()
                self.timer.stop()
                self.anchor = now - media_start
                self.last_due = 0.0
                self.next_due = now
                self.analyzer.reset()
            if self.anchor is None:
                self.anchor = now - media_start
            due = self.anchor + media_start
            self.expected_media = media_start + len(samples) / rate
        else:
            self.expected_media = None
            due = max(now, self.next_due)
        for k, begin in enumerate(range(0, len(samples), step)):
            level, shape = self.analyzer.feed(samples[begin:begin + step], rate)
            # Monotonic: never before the previous step, whatever order buffers arrive in.
            self.last_due = max(due + k * SUBCHUNK_S, self.last_due + 1e-4)
            self.queue.append((self.last_due, level, list(shape)))
            shift = max(0.0, self.last_due - (now + MAX_LOOKAHEAD_S))
            if shift:
                # Rebase the entire segment, not just its newest item, preserving order.
                self.queue = deque((t - shift, lv, sh) for t, lv, sh in self.queue)
                if self.anchor is not None:
                    self.anchor -= shift
                due -= shift
                self.last_due -= shift
                # Keep only the newest expired value so _drain can display it once.
                while len(self.queue) > 1 and self.queue[1][0] <= now:
                    self.queue.popleft()
            while len(self.queue) > MAX_QUEUE_STEPS:
                self.queue.popleft()
            self.next_due = self.last_due + min(step, len(samples) - begin) / rate
        self._drain()
        if self.queue and not self.timer.isActive():
            self.timer.start()

    def _drain(self):
        if not self._playing():
            self.queue.clear()
            self.timer.stop()
            return
        now, latest = self._now(), None
        while self.queue and self.queue[0][0] <= now:
            latest = self.queue.popleft()
        if latest is not None:
            self.level.emit(latest[1], True, latest[2])
        if not self.queue:
            self.timer.stop()
