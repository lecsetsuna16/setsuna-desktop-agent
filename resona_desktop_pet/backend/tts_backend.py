import json
import os
import struct
import time
import asyncio
import aiohttp
import traceback
from datetime import datetime
from pathlib import Path
from typing import Optional, Callable
from dataclasses import dataclass
from ..config import ConfigManager
from ..logging_utils import loggable, write_diagnostic
@dataclass
class TTSResult:
    audio_path: Optional[str] = None
    error: Optional[str] = None
    duration: float = 0.0
    streamed: bool = False


async def read_pcm(content, deliver):
    """api_v2 sends an empty 44-byte WAV header followed by unframed PCM16."""
    header = await content.readexactly(44)
    fmt, channels, rate, _, align, bits = struct.unpack_from("<HHIIHH", header, 20)
    if (header[:4] != b"RIFF" or header[8:16] != b"WAVEfmt " or header[36:40] != b"data"
            or (fmt, channels, align, bits) != (1, 1, 2, 16) or not 8000 <= rate <= 96000):
        raise ValueError("Unsupported streaming WAV format")
    total = 0
    carry = b""
    async for chunk in content.iter_chunked(8192):
        block = carry + chunk
        usable = len(block) & ~1
        carry = block[usable:]
        if usable:
            deliver(rate, block[:usable])
            total += usable
    size = struct.unpack_from("<I", header, 40)[0]
    if carry or not total or size not in (0, 0xffffffff, total):
        raise ValueError("Incomplete streaming WAV data")
    return total / (2 * rate)


def log(message):
    timestamp = datetime.now().strftime("%H:%M:%S.%f")[:-3]
    print(f"[{timestamp}] {message}")
class TTSBackend:
    def __init__(self, config: ConfigManager, sovits_log_path: Optional[Path] = None):
        self.config = config
        self.project_root = Path(config.config_path).parent
        self.emotions_cache = {}
        self.emotions_config = self._load_emotions_config()
        self.sovits_log_path = sovits_log_path
        self._temp_dir = self.project_root / "TEMP"
        self._temp_dir.mkdir(exist_ok=True)
        self.api_url = f"http://127.0.0.1:{config.sovits_api_port}"
        self.timeout = aiohttp.ClientTimeout(total=config.sovits_timeout)
    def _load_emotions_config(self, pack_id: Optional[str] = None) -> dict:
        target_pack = pack_id if pack_id else getattr(self.config.pack_manager, "active_pack_id", "")
        json_path = self.config.pack_manager.get_path("logic", "emotions", pack_id=target_pack)
        print(f"[TTS] Loading emotions config: pack={target_pack} path={json_path}")
        if json_path and json_path.exists():
            try:
                with open(json_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    log(f"[TTS] Loaded {len(data)} emotions from pack {target_pack}.")
                    self.emotions_cache[target_pack] = data
                    return data
            except Exception as e:
                log(f"[TTS] CRITICAL: Error loading pack emotions.json: {e}")
        else:
            log(f"[TTS] Emotions config missing: {json_path}")
        self.emotions_cache[target_pack] = {}
        return {}

    def reload_config(self):
        self.emotions_cache.clear()
        self.emotions_config = self._load_emotions_config()
        active_pack = getattr(self.config.pack_manager, "active_pack_id", "")
        log(f"[TTS] Emotions config reloaded. pack={active_pack} count={len(self.emotions_config)}")

    def _get_emotion_config(self, emotion: str, pack_id: Optional[str] = None) -> dict:
        target_pack = pack_id if pack_id else getattr(self.config.pack_manager, "active_pack_id", "")
        if target_pack not in self.emotions_cache:
            self._load_emotions_config(target_pack)
        
        config = self.emotions_cache.get(target_pack, {})
        target = emotion.split("|")[0] if "|" in emotion else emotion
        if target not in config:
            log(f"[TTS] Warning: Emotion {target} not defined in {target_pack}. Falling back.")
            target = "<E:smile>"
        return config.get(target, {})

    def _resolve_ref_audio_path(self, ref_wav: str, pack_id: Optional[str] = None) -> Path:
        pack_emotion_dir = self.config.pack_manager.get_path("audio", "emotion_dir", pack_id=pack_id)
        if pack_emotion_dir:
            path = pack_emotion_dir / ref_wav
            if path.exists():
                return path
        raise FileNotFoundError(f"Reference audio {ref_wav} not found.")
    def _log_sovits_params(self, payload: dict):
        log_file_path = self.sovits_log_path if self.sovits_log_path else self.project_root / "sovits_log.txt"
        models_info = "Unknown models"
        override_config = self.project_root / "models" / "sovits" / "tts_infer_override.yaml"
        if override_config.exists():
            try:
                import yaml
                with open(override_config, "r", encoding="utf-8") as f:
                    config_data = yaml.safe_load(f)
                    ver_key = self.config.sovits_model_version
                    section = config_data.get(ver_key, config_data.get("default", {}))
                    t2s = section.get("t2s_weights_path", "N/A")
                    vits = section.get("vits_weights_path", "N/A")
                    ver = section.get("version", ver_key)
                    models_info = f"GPT: {t2s}, SoVITS: {vits}, Version: {ver}"
            except: pass
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
        log_entry = f"""---
{timestamp} ---
Models: {models_info}
Parameters: {json.dumps({**payload, "text": loggable(payload.get("text", ""))}, ensure_ascii=False, indent=2)}
"""
        try:
            write_diagnostic(log_file_path, log_entry)
        except: pass
    async def load_model(self) -> bool:
        if not self.config.sovits_enabled: return False
        try:
            async with aiohttp.ClientSession(timeout=self.timeout) as session:
                async with session.get(self.api_url) as response:
                    return response.status in [200, 404, 405]
        except: return False
    async def synthesize(self, text: str, emotion: str = "<E:smile>", language: Optional[str] = None, pack_id: Optional[str] = None, *, on_pcm=None) -> TTSResult:
        if not self.config.sovits_enabled: return TTSResult(error="TTS is disabled")
        text = text.replace("\u30fb", " ")
        # Sanitize GBK-incompatible Unicode characters that SoVITS chokes on
        _GBK_REPLACEMENTS = {
            "\u301c": "\uff5e",  # 〜 WAVE DASH → ～ FULLWIDTH TILDE
            "\u2015": "\u30fc",  # ― HORIZONTAL BAR → ー KATAKANA-HIRAGANA PROLONGED SOUND MARK
            "\u2010": "-",       # ‐ HYPHEN → ASCII hyphen
            "\u2019": "'",       # ' RIGHT SINGLE QUOTATION → ASCII apostrophe
            "\u201c": "\u300c",  # " LEFT DOUBLE QUOTATION → 「
            "\u201d": "\u300d",  # " RIGHT DOUBLE QUOTATION → 」
        }
        for bad, good in _GBK_REPLACEMENTS.items():
            text = text.replace(bad, good)

        log(f"[TTS] Synthesizing: {loggable(text[:30])}... ({emotion}) pack={pack_id}")
        if not await self.load_model():
            log("[TTS] SoVITS API not available")
            return TTSResult(error="SoVITS API offline")
        try:
            emotion_config = self._get_emotion_config(emotion, pack_id=pack_id)
            if not emotion_config: return TTSResult(error="Emotion config missing")
            ref_wav_path = self._resolve_ref_audio_path(emotion_config["ref_wav"], pack_id=pack_id)
            ref_lang = language if language else self.config.tts_language
            prompt_lang = emotion_config.get("ref_lang", "ja")
            
            from .sovits_manager import voice_weights
            pm = self.config.pack_manager
            active = pack_id or pm.active_pack_id
            pack_dir = pm.packs_dir / pm.id_map.get(active, active)
            gpt, sovits = voice_weights(pack_dir, self.project_root / "models/sovits")
            gpt_path, sovits_path = gpt.absolute().as_posix(), sovits.absolute().as_posix()
            log(f"[TTS] Using reference audio: {ref_wav_path} with language: {ref_lang} (Prompt: {prompt_lang})")
            output_path = os.path.join(self._temp_dir, f"output_{datetime.now().strftime('%Y%m%d_%H%M%S_%f')}.wav")
            prompt_text = emotion_config.get("ref_text", "")
            prompt_text = prompt_text.replace("\u30fb", " ")
            
            payload = {
                "text": text, "text_lang": ref_lang,
                "ref_audio_path": str(ref_wav_path.absolute()),
                "prompt_text": prompt_text,
                "prompt_lang": prompt_lang,
                "top_k": int(self.config.sovits_top_k), "top_p": float(self.config.sovits_top_p),
                "temperature": float(self.config.sovits_temperature), "speed_factor": float(self.config.sovits_speed),
                "media_type": "wav", "streaming_mode": False,
                "parallel_infer": True, "split_bucket": True,
                "text_split_method": self.config.sovits_text_split_method,
                "fragment_interval": float(self.config.sovits_fragment_interval),
                "repetition_penalty": 1.35
            }
            
            if gpt_path and sovits_path:
                payload["gpt_method"] = "set_gpt_weights"
                payload["gpt_path"] = gpt_path
                payload["sovits_method"] = "set_sovits_weights"
                payload["sovits_path"] = sovits_path

            if on_pcm is not None:
                started = time.monotonic()
                delivered = False

                def deliver(rate, data):
                    nonlocal delivered
                    if not delivered:
                        log(f"[TTS] First PCM after {time.monotonic() - started:.3f}s at {rate}Hz")
                    delivered = True
                    on_pcm(rate, data)

                # v2 mode 2 uses semantic boundaries and returns PCM during
                # generation. Never retry after delivering any audio.
                stream = dict(payload, streaming_mode=2, parallel_infer=False, split_bucket=False)
                try:
                    async with aiohttp.ClientSession(timeout=self.timeout) as session:
                        async with session.post(f"{self.api_url}/tts", json=stream) as response:
                            response.raise_for_status()
                            duration = await read_pcm(response.content, deliver)
                    log(f"[TTS] Stream complete in {time.monotonic() - started:.3f}s, audio {duration:.2f}s")
                    return TTSResult(duration=duration, streamed=True)
                except (aiohttp.ClientError, asyncio.IncompleteReadError, ValueError, asyncio.TimeoutError) as exc:
                    if delivered:
                        log(f"[TTS] Stream interrupted after first PCM: {type(exc).__name__}")
                        return TTSResult(error="语音流中断", streamed=True)
                    if isinstance(exc, asyncio.TimeoutError):
                        return TTSResult(error="语音流超时")
                    log(f"[TTS] No usable stream ({type(exc).__name__}), retrying as a complete file")
            self._log_sovits_params(payload)
            log(f"[TTS] Sending request to {self.api_url}/tts")
            async with aiohttp.ClientSession(timeout=self.timeout) as session:
                async with session.post(f"{self.api_url}/tts", json=payload) as response:
                    log(f"[TTS] API response status: {response.status}")
                    if response.status == 200:
                        audio_data = await response.read()
                        log(f"[TTS] Received {len(audio_data)} bytes of audio data")
                        with open(output_path, "wb") as f: f.write(audio_data)
                        log(f"[TTS] Audio saved to: {output_path}")
                        if os.path.getsize(output_path) == 0: return TTSResult(error="Generated audio is empty")
                        import soundfile as sf
                        import subprocess
                        try:
                            info = sf.info(output_path)
                            data, sr = sf.read(output_path, dtype="float32")
                            duration = len(data) / sr
                            log(f"[TTS] Audio duration: {duration:.2f}s, sr={sr}Hz, subtype={info.subtype}")
                            TARGET_SR = 44100
                            if info.subtype != "PCM_16" or sr != TARGET_SR:
                                pcm_path = output_path.replace(".wav", "_pcm16.wav")
                                # 优先用项目本地 ffmpeg，找不到再用系统 PATH
                                ffmpeg_local = self.project_root / "ffmpeg" / "bin" / "ffmpeg.exe"
                                ffmpeg_cmd = str(ffmpeg_local) if ffmpeg_local.exists() else "ffmpeg"
                                result = await asyncio.to_thread(subprocess.run, [
                                    ffmpeg_cmd, "-y", "-i", output_path,
                                    "-ar", str(TARGET_SR),
                                    "-ac", "1",
                                    "-sample_fmt", "s16",
                                    pcm_path
                                ], stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                    creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0)
                                log(f"[TTS] FFmpeg resample exit={result.returncode}, {sr}Hz -> {TARGET_SR}Hz PCM_16 (cmd={ffmpeg_cmd})")
                                if result.returncode == 0:
                                    output_path = pcm_path
                                else:
                                    log(f"[TTS] FFmpeg failed: {result.stderr.decode('utf-8', errors='ignore')[-200:]}")
                            return TTSResult(audio_path=output_path, duration=duration)
                        except Exception as e:
                            log(f"[TTS] Failed to read audio duration: {e}")
                            return TTSResult(audio_path=output_path, duration=0.0)
                    else:
                        error_text = await response.text()
                        log(f"[TTS] API error: {response.status} - {loggable(error_text)}")
                        return TTSResult(error=f"API error {response.status}")
        except Exception as e:
            log(f"[TTS] Synthesis failed: {e}")
            traceback.print_exc()
            return TTSResult(error=str(e))
    async def synthesize_fallback(self, text: str, emotion: str = "<E:smile>") -> TTSResult:
        emotion_config = self._get_emotion_config(emotion)
        ref_wav_path = self.project_root / "gsv" / emotion_config["ref_wav"]
        if ref_wav_path.exists():
            return TTSResult(audio_path=str(ref_wav_path))
        return TTSResult(error="No fallback")
    def cleanup(self):
        # The application owns TEMP (including timers and files still being played).
        # Dropping a speech backend must never remove that directory.
        self.emotions_cache.clear()
