#!/usr/bin/env python3
"""
The Patent Ledger — EP 23 (Nasmyth & Bourdon Steam Hammer, 1839-1842)
French (fr-FR) narration synthesizer + millisecond-synced procedural Foley engine + -14 LUFS master.

Uses free edge-tts (fr-FR-HenriNeural) when network access is available,
generates exact per-shot timings (timings.json) and SRT subtitles (ep23_pilot_fr.srt),
and synthesizes all Foley (hammer clang, sub-bass boom after silence dip, egg crack tick,
pressurized steam hiss, paper-slide transitions, low forge drone) purely in numpy/scipy.
"""
from __future__ import annotations

import asyncio
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
DURATION_SEC = 60.0
TOTAL_SAMPLES = int(SR * DURATION_SEC)

ROOT = Path(__file__).resolve().parents[2]
AUDIO_DIR = ROOT / "public" / "audio" / "ep23"
SUB_DIR = ROOT / "public" / "subtitles"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)
SUB_DIR.mkdir(parents=True, exist_ok=True)

SHOTS = [
    {
        "id": "shot01",
        "start": 0.0,
        "end": 5.0,
        "text": "Comment façonner un arbre de navire de plusieurs tonnes, quand aucun forgeron ne peut le soulever ?",
    },
    {
        "id": "shot02",
        "start": 5.0,
        "end": 10.0,
        "text": "Novembre 1839. Près de Manchester, James Nasmyth esquisse une machine verticale dans son carnet.",
    },
    {
        "id": "shot03",
        "start": 10.0,
        "end": 15.0,
        "text": "Au Creusot, le Français François Bourdon bâtit déjà le premier modèle fonctionnel en 1840.",
    },
    {
        "id": "shot04",
        "start": 15.0,
        "end": 20.0,
        "text": "Les anciens marteaux à bascule frappaient de biais : plus le bloc était haut, plus le coup déviait.",
    },
    {
        "id": "shot05",
        "start": 20.0,
        "end": 25.0,
        "text": "La réponse est simple : dresser le cylindre à vapeur directement à la verticale de l'enclume.",
    },
    {
        "id": "shot06",
        "start": 25.0,
        "end": 30.0,
        "text": "Le tiroir automatique de Robert Wilson dose alors la vapeur avec une précision inédite.",
    },
    {
        "id": "shot07",
        "start": 30.0,
        "end": 35.0,
        "text": "La masse tombe bien droit, et l'acier brûlant s'écrase comme de l'argile chaude.",
    },
    {
        "id": "shot08",
        "start": 35.0,
        "end": 40.0,
        "text": "À l'intérieur du bloc, les fibres métalliques s'alignent et chassent les vides fragiles.",
    },
    {
        "id": "shot09",
        "start": 40.0,
        "end": 45.0,
        "text": "Un coussin de vapeur freine la chute : il fêle un œuf sans briser le verre.",
    },
    {
        "id": "shot10",
        "start": 45.0,
        "end": 50.0,
        "text": "Entre 1843 et 1856, Bridgewater livre environ 493 marteaux-pilons dans le monde.",
    },
    {
        "id": "shot11",
        "start": 50.0,
        "end": 55.0,
        "text": "Du coup oblique au coup vertical guidé, la forge entre dans l'industrie lourde.",
    },
    {
        "id": "shot12",
        "start": 55.0,
        "end": 60.0,
        "text": "Un seul cylindre inversé, et la force brute obéit enfin à la main humaine.",
    },
]


def bandpass(sig: np.ndarray, low: float, high: float, order: int = 3) -> np.ndarray:
    sos = butter(order, [low / (SR / 2), high / (SR / 2)], btype="band", output="sos")
    return sosfilt(sos, sig)


def lowpass(sig: np.ndarray, cutoff: float, order: int = 3) -> np.ndarray:
    sos = butter(order, cutoff / (SR / 2), btype="low", output="sos")
    return sosfilt(sos, sig)


def highpass(sig: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    sos = butter(order, cutoff / (SR / 2), btype="high", output="sos")
    return sosfilt(sos, sig)


def add_at(buf: np.ndarray, sample_pos: int, clip: np.ndarray, gain: float = 1.0) -> None:
    if sample_pos >= len(buf) or sample_pos + len(clip) <= 0:
        return
    src_start = max(0, -sample_pos)
    dst_start = max(0, sample_pos)
    length = min(len(clip) - src_start, len(buf) - dst_start)
    if length > 0:
        buf[dst_start : dst_start + length] += clip[src_start : src_start + length] * gain


def synth_drone(rng: np.random.Generator) -> np.ndarray:
    """Warm, calm low industrial forge drone + gentle room tone (no harsh buzz)."""
    t = np.arange(TOTAL_SAMPLES) / SR
    sub = 0.22 * np.sin(2 * np.pi * 55.0 * t) + 0.14 * np.sin(2 * np.pi * 82.41 * t)
    fifth = 0.08 * np.sin(2 * np.pi * 110.0 * t + 0.4) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.09 * t))
    air = lowpass(rng.normal(0, 0.25, TOTAL_SAMPLES), 190.0)
    # Slow breathing envelope
    mod = 0.80 + 0.20 * np.sin(2 * np.pi * 0.06 * t)
    drone = (sub + fifth + air * 0.55) * mod
    # Fade in / out
    fi = int(SR * 1.2)
    fo = int(SR * 2.2)
    drone[:fi] *= np.linspace(0, 1, fi)
    drone[-fo:] *= np.linspace(1, 0, fo)
    return drone * 0.18


def synth_paper_slide(rng: np.random.Generator, dur: float = 0.36) -> np.ndarray:
    """Soft archival parchment page-slide transition whoosh."""
    n = int(SR * dur)
    t = np.linspace(0, 1, n)
    noise = rng.normal(0, 1.0, n)
    shaped = bandpass(noise, 900.0, 4200.0, order=3)
    env = np.sin(np.pi * t) ** 1.8
    return shaped * env * 0.16


def synth_steam_hiss(rng: np.random.Generator, dur: float = 1.2, intensity: float = 1.0) -> np.ndarray:
    """Pressurized cylinder steam release hiss."""
    n = int(SR * dur)
    t = np.linspace(0, 1, n)
    noise = rng.normal(0, 1.0, n)
    hiss = bandpass(noise, 1800.0, 7500.0, order=3)
    env = np.minimum(1.0, t / 0.08) * np.exp(-3.1 * t)
    return hiss * env * 0.16 * intensity


def synth_hammer_impact(rng: np.random.Generator) -> np.ndarray:
    """Massive steam hammer impact: deep sub-bass boom + iron anvil clang + harmonic ring."""
    dur = 2.4
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Sub boom pitch drop
    freq = 92.0 * np.exp(-4.5 * t) + 34.0
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.sin(phase) * np.exp(-3.2 * t) * 0.95
    # Metallic anvil partials (inharmonic ring)
    ring = (
        0.35 * np.sin(2 * np.pi * 418.0 * t) * np.exp(-3.8 * t)
        + 0.25 * np.sin(2 * np.pi * 892.0 * t) * np.exp(-5.1 * t)
        + 0.18 * np.sin(2 * np.pi * 1475.0 * t) * np.exp(-6.5 * t)
        + 0.12 * np.sin(2 * np.pi * 2310.0 * t) * np.exp(-9.0 * t)
    )
    # Initial sharp steel transient
    crack = highpass(rng.normal(0, 1.0, n), 1200.0) * np.exp(-55.0 * t) * 0.70
    # Soft tanh saturation for punch without harsh clipping
    hit = np.tanh((sub + ring + crack) * 1.35) * 0.85
    return hit


def synth_egg_tick(rng: np.random.Generator) -> np.ndarray:
    """Delicate crisp eggshell tap (no shattering)."""
    dur = 0.14
    n = int(SR * dur)
    t = np.arange(n) / SR
    sig = (
        0.65 * np.sin(2 * np.pi * 1850.0 * t) * np.exp(-62.0 * t)
        + 0.45 * np.sin(2 * np.pi * 3420.0 * t) * np.exp(-95.0 * t)
        + 0.35 * bandpass(rng.normal(0, 1.0, n), 2400.0, 6800.0) * np.exp(-120.0 * t)
    )
    return sig * 0.55


def synth_valve_click(rng: np.random.Generator) -> np.ndarray:
    dur = 0.08
    n = int(SR * dur)
    t = np.arange(n) / SR
    sig = 0.55 * np.sin(2 * np.pi * 620.0 * t) * np.exp(-75.0 * t)
    sig += 0.35 * bandpass(rng.normal(0, 1.0, n), 900.0, 3200.0) * np.exp(-110.0 * t)
    return sig * 0.30


def synth_steam_throb(rng: np.random.Generator, start_sec: float, end_sec: float) -> np.ndarray:
    """Distant rhythmic foundry steam-engine chug."""
    n = int(SR * (end_sec - start_sec))
    t = np.arange(n) / SR
    lfo = (0.5 + 0.5 * np.sin(2 * np.pi * 1.1 * t)) ** 4
    noise = bandpass(rng.normal(0, 0.5, n), 90.0, 320.0)
    return noise * lfo * 0.16


def fmt_srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def ffprobe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def convert_to_wav48(src: Path, dst: Path, speed: float = 1.0) -> None:
    af = f"atempo={speed:.4f}," if abs(speed - 1.0) > 0.01 else ""
    af += "highpass=f=85,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-af", af, "-ar", str(SR), "-ac", "1", str(dst)],
        check=True,
    )


async def generate_tts_lines() -> bool:
    import edge_tts

    voice = "fr-FR-HenriNeural"
    for shot in SHOTS:
        mp3_path = AUDIO_DIR / f"{shot['id']}.mp3"
        try:
            comm = edge_tts.Communicate(shot["text"], voice=voice, rate="-2%", pitch="-2Hz")
            await comm.save(str(mp3_path))
        except Exception as exc:
            print(f"[TTS WARNING] edge-tts failed on {shot['id']}: {exc}", file=sys.stderr)
            return False
    return True


def main() -> None:
    rng = np.random.default_rng(1839)
    narration_bus = np.zeros(TOTAL_SAMPLES, dtype=np.float64)
    sfx_bus = np.zeros(TOTAL_SAMPLES, dtype=np.float64)
    drone_bus = synth_drone(rng)

    tts_ok = asyncio.run(generate_tts_lines())
    timings = []
    srt_lines = []

    for idx, shot in enumerate(SHOTS):
        slot_dur = shot["end"] - shot["start"]
        pad_in = 0.22
        max_voice = slot_dur - 0.36
        mp3_path = AUDIO_DIR / f"{shot['id']}.mp3"
        wav_path = AUDIO_DIR / f"{shot['id']}.wav"

        if tts_ok and mp3_path.exists():
            raw_dur = ffprobe_duration(mp3_path)
            speed = 1.0
            if raw_dur > max_voice:
                speed = min(1.38, raw_dur / max_voice)
            convert_to_wav48(mp3_path, wav_path, speed=speed)
            sr_w, data = wavfile.read(str(wav_path))
            assert sr_w == SR
            clip = data.astype(np.float64) / 32768.0
            # Peak normalize voice gently
            pk = np.max(np.abs(clip))
            if pk > 1e-4:
                clip = clip / pk * 0.88
            voice_start = shot["start"] + pad_in
            voice_end = min(shot["end"] - 0.08, voice_start + len(clip) / SR)
            add_at(narration_bus, int(voice_start * SR), clip, gain=1.0)
        else:
            voice_start = shot["start"] + 0.25
            voice_end = shot["end"] - 0.25

        timings.append(
            {
                "id": shot["id"],
                "index": idx + 1,
                "shotStart": shot["start"],
                "shotEnd": shot["end"],
                "captionStart": round(voice_start, 3),
                "captionEnd": round(voice_end, 3),
                "text": shot["text"],
            }
        )
        srt_lines.append(
            f"{idx + 1}\n{fmt_srt_time(voice_start)} --> {fmt_srt_time(voice_end)}\n{shot['text']}\n"
        )

    # Save timings.json and SRT
    (AUDIO_DIR / "timings.json").write_text(
        json.dumps({"language": "fr-FR", "ttsGenerated": tts_ok, "durationSec": DURATION_SEC, "shots": timings}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    (SUB_DIR / "ep23_pilot_fr.srt").write_text("\n".join(srt_lines), encoding="utf-8")

    # ---- Millisecond-synced Foley SFX ----
    # Paper-slide transitions between distinct plates (shots 2, 3, 4, 5, 6, 8, 9, 10, 11, 12)
    for t_cut in [5.0, 10.0, 15.0, 20.0, 25.0, 35.0, 40.0, 45.0, 50.0, 55.0]:
        add_at(sfx_bus, int((t_cut - 0.14) * SR), synth_paper_slide(rng), gain=0.85)

    # Shot 02 & 03 distant steam foundry throb
    add_at(sfx_bus, int(5.2 * SR), synth_steam_throb(rng, 5.2, 14.8), gain=0.75)

    # Shot 05 vertical cylinder steam intake hiss
    add_at(sfx_bus, int(21.4 * SR), synth_steam_hiss(rng, 1.35, 0.9), gain=0.9)
    add_at(sfx_bus, int(23.2 * SR), synth_valve_click(rng), gain=0.8)

    # Shot 06 self-acting slide valve clicks & pulsed steam
    for t_v in [25.9, 26.9, 27.9, 28.9]:
        add_at(sfx_bus, int(t_v * SR), synth_valve_click(rng), gain=0.95)
        add_at(sfx_bus, int((t_v + 0.05) * SR), synth_steam_hiss(rng, 0.48, 0.65), gain=0.75)

    # Shot 07 DRAMATIC IMPACT at t = 32.10s (matches exact visual frame in scene!)
    impact_t = 32.10
    # Brief silence dip on drone & sfx right before impact (31.80 -> 32.08)
    dip_a = int(31.80 * SR)
    dip_b = int(32.08 * SR)
    drone_bus[dip_a:dip_b] *= np.linspace(1.0, 0.08, dip_b - dip_a)
    add_at(sfx_bus, int(impact_t * SR), synth_hammer_impact(rng), gain=0.95)
    add_at(sfx_bus, int((impact_t + 0.12) * SR), synth_steam_hiss(rng, 1.5, 1.0), gain=0.65)
    # Secondary gentle forge tap at 34.05s
    add_at(sfx_bus, int(34.05 * SR), synth_hammer_impact(rng), gain=0.45)

    # Shot 08 subtle deep metallic compression resonance
    add_at(sfx_bus, int(36.3 * SR), synth_steam_hiss(rng, 0.9, 0.35), gain=0.6)

    # Shot 09 egg precision steam cushion + delicate shell tick at t = 42.65s!
    add_at(sfx_bus, int(41.1 * SR), synth_steam_hiss(rng, 1.45, 0.7), gain=0.8)
    add_at(sfx_bus, int(42.65 * SR), synth_egg_tick(rng), gain=1.0)

    # Shot 10 distant steam yard throb
    add_at(sfx_bus, int(45.2 * SR), synth_steam_throb(rng, 45.2, 49.8), gain=0.8)
    add_at(sfx_bus, int(46.8 * SR), synth_steam_hiss(rng, 1.2, 0.45), gain=0.55)

    # Shot 12 final quiet fading steam wisp
    add_at(sfx_bus, int(55.8 * SR), synth_steam_hiss(rng, 2.2, 0.32), gain=0.55)

    # Dynamic ducking of drone under narration
    env_win = int(SR * 0.08)
    narr_abs = np.abs(narration_bus)
    kernel = np.ones(env_win) / env_win
    narr_env = np.convolve(narr_abs, kernel, mode="same")
    duck = np.clip(1.0 - narr_env * 2.2, 0.42, 1.0)
    drone_ducked = drone_bus * duck

    # Sum to stereo with tiny Haas warmth on drone
    mix_l = narration_bus * 1.0 + sfx_bus * 0.78 + drone_ducked * 0.85
    drone_r = np.roll(drone_ducked, int(SR * 0.012))
    mix_r = narration_bus * 1.0 + sfx_bus * 0.78 + drone_r * 0.85
    stereo = np.stack([mix_l, mix_r], axis=1)

    peak = np.max(np.abs(stereo))
    if peak > 0.95:
        stereo = stereo / peak * 0.92

    pre_wav = AUDIO_DIR / "pre_master.wav"
    wavfile.write(str(pre_wav), SR, np.int16(np.clip(stereo, -1.0, 1.0) * 32767))

    # FFmpeg -14 LUFS loudness normalization
    master_wav = AUDIO_DIR / "master_mix_14lufs.wav"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(pre_wav),
            "-af",
            "loudnorm=I=-14:TP=-1.5:LRA=11",
            "-ar",
            str(SR),
            "-ac",
            "2",
            str(master_wav),
        ],
        check=True,
    )
    print(f"[AUDIO OK] tts={tts_ok}, master={master_wav}, srt={SUB_DIR / 'ep23_pilot_fr.srt'}")


if __name__ == "__main__":
    main()
