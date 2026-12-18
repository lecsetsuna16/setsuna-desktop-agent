"""Adapted from MakotoPet-RVC-Patch bridge.py (MIT, see LICENSE-MakotoPet.txt).
https://github.com/WheelchairCoder-Logan/MakotoPet-RVC-Patch/tree/752873880d39fac68eb267eff4e6bc21c5722fa7
Only repair isolated octave drops. Sustained notes and rests are protected.
"""
import math
import numpy as np


def _running_median(a, k):
    """滑动窗口中位数（纯 numpy，不依赖 scipy）"""
    a = np.asarray(a, dtype=np.float64)
    n = len(a)
    if n == 0:
        return a
    k = int(k)
    if k <= 1:
        return a.copy()
    if k % 2 == 0:
        k += 1
    if k > n:
        k = n if n % 2 == 1 else n - 1
        if k <= 1:
            return a.copy()
    pad = k // 2
    ap = np.pad(a, (pad, pad), mode="edge")
    w = np.lib.stride_tricks.sliding_window_view(ap, k)
    return np.median(w, axis=1)[:n]

def _voiced_runs(mask):
    """把 bool 数组切成连续 True 段，返回 [(start, end), ...]"""
    runs = []
    i = 0
    n = len(mask)
    while i < n:
        if mask[i]:
            j = i
            while j < n and mask[j]:
                j += 1
            runs.append((i, j))
            i = j
        else:
            i += 1
    return runs


def _protect_sustained(mask, voiced, min_run, max_share):
    """成段保护：剔除成段的异常帧，只保留零散毛刺。
    按连续长度和总占比区分真实旋律与八度错误，返回仍允许修正的 mask。
    """
    m = np.asarray(mask, dtype=bool)
    if not m.any():
        return m
    nv = int(np.count_nonzero(voiced)) or 1
    try:
        if float(np.count_nonzero(m)) / float(nv) > float(max_share):
            return np.zeros_like(m)
    except Exception:
        pass
    min_run = int(min_run or 0)
    if min_run <= 0:
        return m
    out = np.zeros_like(m)
    n = len(m)
    i = 0
    while i < n:
        if m[i]:
            j = i
            while j < n and m[j]:
                j += 1
            if (j - i) < min_run:
                out[i:j] = True
            i = j
        else:
            i += 1
    return out


def octave_continuity(f, lo_th=9.0, hi_th=15.0, radius=15):
    """局部八度连续性修正：与局部中位数相差约一个八度的帧按八度拉回。
    [lo,hi] 半音区间对应一个八度错误；小于 lo 交给平滑，大于 hi 不动。
    默认只做上修，下修可能误伤短促的真实高音。
    """
    o = np.asarray(f, dtype=np.float64).copy().reshape(-1)
    o[~np.isfinite(o)] = 0.0
    o[o <= 0.0] = 0.0
    v = o > 0
    if int(v.sum()) < 8:
        return o, 0
    n = 0
    w = 2 * int(radius) + 1
    for (a, b) in _voiced_runs(v):
        if b - a < 5:
            continue
        s = np.log2(np.maximum(o[a:b], 1e-6)) * 12.0
        med = _running_median(s, w)
        d = s - med
        dn = (d < -float(lo_th)) & (d > -float(hi_th))
        # 成段的高音视为真实旋律，不砍
        _ones = np.ones(b - a, dtype=bool)
        dn2 = _protect_sustained(dn, _ones, 12, 0.15)
        if dn2.any():
            s[dn2] += 12.0
            n += int(dn2.sum())
        o[a:b] = np.exp2(s / 12.0)
    return o, n

def make_fade(n, kind="cosine"):
    if kind == "cosine":
        return np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    return np.linspace(0.0, 1.0, n)


def blend_overlap(tail, head, n, kind="cosine"):
    n = min(int(n), len(tail), len(head))
    if n <= 1:
        return np.asarray(head, dtype=np.int16)
    fade_in  = make_fade(n, kind)
    fade_out = 1.0 - fade_in
    mixed = (np.asarray(tail[-n:], dtype=np.float32) * fade_out +
             np.asarray(head[:n], dtype=np.float32) * fade_in)
    return mixed.astype(np.int16)

def comfort_zone(lo, hi, margin=0.18):
    """由模型音域 [lo, hi] 推出"舒适区" [c_lo, c_hi]。

    两端各让出 COMFORT_MARGIN × 对数跨度：训练样本在音域两端最稀疏，
    落点应避开边缘。
    """
    lo = float(max(lo, 1e-6))
    hi = float(max(hi, lo * 1.01))
    span = math.log2(hi / lo)
    m = float(min(max(margin, 0.0), 0.45))
    c_lo = lo * (2.0 ** (span * m))
    c_hi = hi * (2.0 ** (-span * m))
    if not (c_lo < c_hi):
        c_lo, c_hi = lo, hi
    return c_lo, c_hi


