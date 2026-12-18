"""Run exclusively under the standalone RVC interpreter, with cwd = RVC root."""
import os
import sys
from pathlib import Path
from types import SimpleNamespace

# Enforce isolation before any CUDA-aware import (including fairseq).
os.environ.update(CUDA_VISIBLE_DEVICES="-1", OMP_NUM_THREADS="4",
                  MKL_NUM_THREADS="4", OPENBLAS_NUM_THREADS="1")
sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.append(os.getcwd())

import numpy as np
import soundfile as sf
import torch
from scipy.signal import resample_poly
from makoto import octave_continuity, blend_overlap
from singing_voice import select_voice

torch.set_num_threads(4)
torch.set_num_interop_threads(1)
if torch.cuda.is_available():
    raise RuntimeError("CPU isolation failed")

SR = 44100
MODEL, INDEX, INDEX_RATE = select_voice(Path.cwd())


def progress(percent, message):
    print(f"PROGRESS {percent} {message}", flush=True)


def converter(model=MODEL):
    from infer.modules.vc.modules import VC
    from infer.modules.vc.utils import load_hubert
    from infer.lib.rmvpe import RMVPE
    os.environ.update(weight_root="assets/weights", index_root="logs/setsuna_rvc",
                      rmvpe_root="assets/rmvpe")
    # Config() rewrites the user's WebUI training JSONs when running on CPU.
    config = SimpleNamespace(device="cpu", is_half=False, use_jit=False,
                             x_pad=1, x_query=5, x_center=25, x_max=30)
    vc = VC(config)
    vc.get_vc(model)
    if vc.tgt_sr != 48000 or vc.version != "v2" or not vc.if_f0:
        raise ValueError("需要 48k RVC v2 F0 模型")
    vc.hubert_model = load_hubert(config)
    pitch = RMVPE("assets/rmvpe/rmvpe.pt", is_half=False, device="cpu")
    raw = pitch.infer_from_audio

    def corrected(*args, **kwargs):
        f0, count = octave_continuity(raw(*args, **kwargs))
        vc.corrected += count
        return f0.astype(np.float32)

    vc.corrected = 0
    pitch.infer_from_audio = corrected
    vc.pipeline.model_rmvpe = pitch
    return vc


def convert(vc, x, shift, sid=1, rate=INDEX_RATE):
    # Call the in-memory 20240604 pipeline. It uses a different signature
    # from MakotoPet's vc_single. No global WebUI config, port or TTS changes.
    if rate and not Path(INDEX).is_file():
        raise FileNotFoundError(INDEX)
    return vc.pipeline.pipeline(vc.hubert_model, vc.net_g, sid, x, "", [0., 0., 0.],
                                shift, "rmvpe", INDEX, rate, 1, 3, 48000, 0,
                                .25, "v2", .33)



def separate(audio, weights):
    """UVR Inst HQ 3: predict stereo accompaniment with bounded CPU windows."""
    import onnxruntime as ort
    from infer.modules.uvr5.mdxnet import get_models
    options = ort.SessionOptions()
    options.intra_op_num_threads = 4
    options.inter_op_num_threads = 1
    session = ort.InferenceSession(str(weights), options, providers=["CPUExecutionProvider"])
    if session.get_providers() != ["CPUExecutionProvider"]:
        raise RuntimeError("UVR 未能锁定 CPU")
    transform = get_models(torch.device("cpu"), 3072, 8, 6144)
    # Discard unreliable borders. Crossfade adjacent predictions over 0.37 s.
    edge, overlap = 8192, 16384
    width = transform.chunk_size - 2 * edge
    padded = np.pad(audio, ((edge, transform.chunk_size), (0, 0)))
    result = np.empty_like(audio)
    fade = np.linspace(0, 1, overlap, dtype=np.float32)[:, None]
    for start in range(0, len(audio), width - overlap):
        progress(4 + int(35 * start / len(audio)), "分离人声和伴奏")
        part = torch.from_numpy(padded[start:start + transform.chunk_size].T.copy())
        spectrum = transform.stft(part).contiguous().numpy()
        pred = session.run(None, {session.get_inputs()[0].name: spectrum})[0]
        block = transform.istft(torch.from_numpy(pred))[0].numpy().T[edge:-edge] * 1.022
        dest = result[start:start + width]
        if start:
            block[:overlap] = dest[:overlap] * (1 - fade) + block[:overlap] * fade
        dest[:] = block[:len(dest)]
        if start + width >= len(audio):
            break
    return result


def octave(x):
    """Choose once per song. Only octave shifts keep the untouched backing in key."""
    import parselmouth
    from makoto import comfort_zone
    f0 = parselmouth.Sound(x, 16000).to_pitch(time_step=.02, pitch_floor=75,
                                              pitch_ceiling=800).selected_array["frequency"]
    voiced = f0[f0 > 0]
    if len(voiced) < 30:
        raise ValueError("未识别到足够的歌声，请选择带主唱的歌曲")
    median, high = np.percentile(voiced, [50, 90])
    low, _ = comfort_zone(206, 529)
    print(f"F0 median={median:.1f} p90={high:.1f}", flush=True)
    return 12 if median < low and high * 2 <= 634 else 0


def sing(vc, x, shift):
    length = len(x) * 3
    output = np.zeros(length, np.int16)
    window, overlap = 16 * 16000, 16000
    for start in range(0, len(x), window - overlap):
        progress(47 + int(47 * start / len(x)), f"雪菜演唱 · {shift:+d} 半音")
        part = x[start:start + window]
        dest = output[start * 3:(start + len(part)) * 3]
        if np.max(np.abs(part)) >= .003:
            y = convert(vc, part, shift)
            if abs(len(y) - len(dest)) > 4800:
                raise RuntimeError("RVC 输出长度异常")
            if start:
                n = 3 * overlap
                y[:n] = blend_overlap(dest[:n], y[:n], n)
            dest[:min(len(dest), len(y))] = y[:len(dest)]
        if start + window >= len(x):
            break
    print(f"corrected_frames={vc.corrected}", flush=True)
    return output.astype(np.float32) / 32768


def rms(x):
    return float(np.sqrt(np.mean(np.square(x), dtype=np.float64)))


def render(source, work, weights):
    import subprocess
    progress(2, "读取歌曲")
    decoded = work / "source.wav"
    subprocess.run([str(Path.cwd() / "ffmpeg.exe"), "-nostdin", "-v", "error",
                    "-protocol_whitelist", "file,pipe", "-i", str(source), "-map", "0:a:0",
                    "-t", "721", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_f32le", str(decoded)],
                   check=True, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    if not 3 <= sf.info(decoded).duration <= 720:
        raise ValueError("请选择 3 秒到 12 分钟的歌曲")
    song = sf.read(decoded, dtype="float32")[0]
    backing = separate(song, weights)
    lead = (song - backing).mean(1)
    del song
    if not np.isfinite(lead).all() or rms(lead) < .0005:
        raise ValueError("未分离出有效人声")
    x = resample_poly(lead, 160, 441)
    shift = octave(x)
    progress(41, "加载雪菜 RVC · CPU")
    torch.manual_seed(7)
    vc = converter()
    voice = sing(vc, x, shift)
    del vc
    progress(96, "混音")
    vocal = resample_poly(voice, 147, 160)[:len(lead)]
    if not np.isfinite(vocal).all() or rms(vocal) < .0001:
        raise ValueError("RVC 未产生有效歌声")
    vocal *= min(5., 1.05 * rms(lead) / rms(vocal))
    # Avoid putting the original singer back in failed regions.
    backing += vocal[:, None]
    peak = float(np.max(np.abs(backing)))
    if not np.isfinite(peak) or peak < .001:
        raise ValueError("混音结果异常")
    backing *= min(1., .96 / peak)
    sf.write(work / "mix.wav", backing, SR, subtype="PCM_16")
    progress(99, "正在保存")


if __name__ == "__main__":
    try:
        with torch.no_grad():
            render(*map(Path, sys.argv[1:]))
    except Exception as exc:
        print("ERROR", str(exc)[:400], flush=True)
        raise

