"""Show the laugh face only while the voice laughs, then talk with smile.

A <E:laugh> reply is one SoVITS clip with the laugh inside it (「あはは……もう、…」).
The big laugh mouth does not read as a talking mouth, so the pet holds laugh until the
pause after the leading laugh and then switches to smile for the rest of the reply.
Turned on per Live2D model with "laugh_hold": true in the pack's character.live2d settings.
"""
import re

LAUGH_PREFIX = re.compile(
    r"^[\s「『（(]*(?:(?:[あア]?[はハ]{2,}|[あア][はハ]+|[ふフ]{2,}|[えエ][へヘ]{2,}|哈{2,})[っッ]?[…・、。，！？!?ー〜～\s]*)+")
STEP_S = 0.02        # analyser step, as in live2d/audio.py
VOICED = 0.05        # level above this counts as voice
MIN_VOICE_S = 0.15   # voice needed before a pause can end the laugh
BLIP_GAP_S = 0.3     # less voice than that, then this much silence: a blip, not the laugh
GAP_S = 0.12         # shortest pause that can end the laugh (a real clip paused 0.14 s before speaking)
AFTER_GAP_S = 0.1    # switch once the mouth has closed in that pause
MIN_S = 0.8          # shortest hold, from audio start
MAX_LAUGH_S = 1.2    # longest hold, from the laugh's first sound (SoVITS clips can open with ~2 s of silence)
NO_LAUGH_S = 1.0     # hold when the reply text does not start with a laugh, or the voice cannot be read
READ_S = 4.0         # how much of the voice to analyse


def starts_with_laugh(text):
    return bool(LAUGH_PREFIX.match(text or ""))


def hold_seconds(text, levels):
    """Seconds from audio start to keep the laugh face. levels: voice level per 20 ms step.

    The laugh ends at the longest pause that starts within MAX_LAUGH_S of its first sound:
    the pause after a laugh (usually 「……」) is longer than the gaps between its syllables,
    which can be longer than GAP_S (0.24 s seen in a real clip).
    """
    if not starts_with_laugh(text):
        return NO_LAUGH_S
    onset = gap = None          # first step of the laugh, first step of the current pause
    voice = before = 0          # voiced steps so far, and before the current pause
    best = None                 # (length, start) of the longest qualifying pause
    for i, level in enumerate(levels):
        if onset is not None and gap is None and (i - onset) * STEP_S >= MAX_LAUGH_S - 1e-9:
            break
        if level > VOICED:
            if gap is not None:
                best = _longer_pause(best, gap, i, before)
                gap = None
            onset = i if onset is None else onset
            voice += 1
        elif onset is not None:
            if gap is None:
                gap, before = i, voice
            if voice * STEP_S < MIN_VOICE_S - 1e-9 and (i + 1 - gap) * STEP_S >= BLIP_GAP_S - 1e-9:
                onset, voice, gap = None, 0, None
    if gap is not None:
        best = _longer_pause(best, gap, len(levels), before)
    if best:
        return max(MIN_S, best[1] * STEP_S + AFTER_GAP_S)
    return NO_LAUGH_S if onset is None else max(MIN_S, onset * STEP_S + MAX_LAUGH_S)


def _longer_pause(best, start, stop, voice_before):
    """Keep the longer of best and the pause start..stop, if that pause can end the laugh."""
    length = stop - start
    if voice_before * STEP_S < MIN_VOICE_S - 1e-9 or length * STEP_S < GAP_S - 1e-9:
        return best
    return best if best and best[0] >= length else (length, start)


def file_levels(path, seconds=READ_S):
    """Voice levels of the first seconds of an audio file, as the lip sync measures them."""
    import soundfile as sf
    from .audio import MouthAnalyzer, SUBCHUNK_S
    rate = sf.info(path).samplerate
    data, rate = sf.read(path, frames=int(rate * seconds), dtype="float64", always_2d=True)
    analyzer, step = MouthAnalyzer(), int(rate * SUBCHUNK_S)
    return [analyzer.feed(data[i:i + step], rate)[0] for i in range(0, len(data) - step + 1, step)]
