"""Acoustics, temperament, and Euclidean polyrhythm simulation helpers for CogWorks Music."""

from __future__ import annotations

import math
from typing import Any

JUST_RATIOS: list[dict[str, Any]] = [
    {"semitones": 0, "name": "Unison (P1)", "ratio_label": "1:1", "num": 1, "den": 1},
    {"semitones": 1, "name": "Minor 2nd (m2)", "ratio_label": "16:15", "num": 16, "den": 15},
    {"semitones": 2, "name": "Major 2nd (M2)", "ratio_label": "9:8", "num": 9, "den": 8},
    {"semitones": 3, "name": "Minor 3rd (m3)", "ratio_label": "6:5", "num": 6, "den": 5},
    {"semitones": 4, "name": "Major 3rd (M3)", "ratio_label": "5:4", "num": 5, "den": 4},
    {"semitones": 5, "name": "Perfect 4th (P4)", "ratio_label": "4:3", "num": 4, "den": 3},
    {"semitones": 6, "name": "Tritone (A4)", "ratio_label": "45:32", "num": 45, "den": 32},
    {"semitones": 7, "name": "Perfect 5th (P5)", "ratio_label": "3:2", "num": 3, "den": 2},
    {"semitones": 8, "name": "Minor 6th (m6)", "ratio_label": "8:5", "num": 8, "den": 5},
    {"semitones": 9, "name": "Major 6th (M6)", "ratio_label": "5:3", "num": 5, "den": 3},
    {"semitones": 10, "name": "Minor 7th (m7)", "ratio_label": "9:5", "num": 9, "den": 5},
    {"semitones": 11, "name": "Major 7th (M7)", "ratio_label": "15:8", "num": 15, "den": 8},
    {"semitones": 12, "name": "Octave (P8)", "ratio_label": "2:1", "num": 2, "den": 1},
]


def analyze_harmonics(f0_hz: float = 220.0, weights: list[float] | None = None) -> dict[str, Any]:
    """Compute harmonic frequencies, spectral centroid, brightness, and 128-point composite waveform."""
    f0 = max(55.0, min(880.0, float(f0_hz)))
    raw_w = list(weights) if weights else [1.0, 0.5, 0.33, 0.25, 0.2, 0.16, 0.14, 0.12]
    clean_w = [max(0.0, min(1.0, float(raw_w[i] if i < len(raw_w) else 0.0))) for i in range(8)]
    total_w = sum(clean_w) or 1.0

    partials = []
    centroid_num = 0.0
    for idx, w in enumerate(clean_w, start=1):
        freq = round(f0 * idx, 2)
        partials.append({"harmonic": idx, "freq_hz": freq, "weight": round(w, 3), "rel_db": round(20 * math.log10(max(1e-4, w)), 1)})
        centroid_num += freq * w

    centroid = centroid_num / total_w
    brightness_index = round(min(1.0, max(0.0, (centroid - f0) / max(1.0, f0 * 4.5))), 3)

    samples = []
    peak = 0.0
    for i in range(128):
        phase = (2.0 * math.pi * i) / 128.0
        val = sum(clean_w[k] * math.sin((k + 1) * phase) for k in range(8))
        samples.append(val)
        peak = max(peak, abs(val))
    scale = 1.0 / peak if peak > 1e-6 else 1.0
    norm_samples = [round(v * scale, 4) for v in samples]

    return {
        "f0_hz": round(f0, 2),
        "spectral_centroid_hz": round(centroid, 1),
        "brightness_index": brightness_index,
        "partials": partials,
        "waveform": norm_samples,
    }


def analyze_interval_temperament(semitones: int = 7, base_hz: float = 261.63) -> dict[str, Any]:
    """Compare Just Intonation simple-integer ratios against 12-Tone Equal Temperament."""
    semi = max(0, min(12, int(semitones)))
    f_base = max(65.0, min(1046.5, float(base_hz)))
    entry = JUST_RATIOS[semi]
    just_ratio = entry["num"] / entry["den"]
    et_ratio = 2.0 ** (semi / 12.0)

    f_just = f_base * just_ratio
    f_et = f_base * et_ratio
    cents_error = 1200.0 * math.log2(et_ratio / just_ratio)
    beat_hz = abs(f_et - f_just)

    return {
        "semitones": semi,
        "name": entry["name"],
        "just_ratio_label": entry["ratio_label"],
        "just_ratio": round(just_ratio, 5),
        "et_ratio": round(et_ratio, 5),
        "base_hz": round(f_base, 2),
        "just_hz": round(f_just, 2),
        "et_hz": round(f_et, 2),
        "cents_error": round(cents_error, 2),
        "beat_hz": round(beat_hz, 3),
        "consonance": "Pure Harmonic Lock" if abs(cents_error) < 3.0 else "Warm Beats (~13–16c)" if abs(cents_error) > 10.0 else "Moderate Tempered Drift",
    }


def _bjorklund(pulses: int, steps: int) -> list[int]:
    steps = max(2, min(16, int(steps)))
    pulses = max(1, min(steps, int(pulses)))
    pattern: list[int] = []
    counts: list[int] = []
    remainders: list[int] = [pulses]
    divisor = steps - pulses
    level = 0
    while True:
        counts.append(divisor // remainders[level])
        remainders.append(divisor % remainders[level])
        divisor = remainders[level]
        level += 1
        if remainders[level] <= 1:
            break
    counts.append(divisor)

    def _build(lvl: int) -> None:
        if lvl == -1:
            pattern.append(0)
        elif lvl == -2:
            pattern.append(1)
        else:
            for _ in range(counts[lvl]):
                _build(lvl - 1)
            if remainders[lvl] != 0:
                _build(lvl - 2)

    _build(level)
    if pattern and pattern[0] != 1 and 1 in pattern:
        idx = pattern.index(1)
        pattern = pattern[idx:] + pattern[:idx]
    return pattern[:steps]


def analyze_euclidean_rhythm(
    pulses_a: int = 3,
    steps_a: int = 8,
    pulses_b: int = 5,
    steps_b: int = 8,
) -> dict[str, Any]:
    """Generate two Bjorklund Euclidean rhythm layers and compute cycle LCM + shared downbeats."""
    pat_a = _bjorklund(pulses_a, steps_a)
    pat_b = _bjorklund(pulses_b, steps_b)
    sa = len(pat_a)
    sb = len(pat_b)
    lcm_len = math.lcm(sa, sb)
    shared = [t for t in range(lcm_len) if pat_a[t % sa] == 1 and pat_b[t % sb] == 1]

    return {
        "layer_a": {"pulses": sum(pat_a), "steps": sa, "pattern": pat_a},
        "layer_b": {"pulses": sum(pat_b), "steps": sb, "pattern": pat_b},
        "lcm_steps": lcm_len,
        "shared_accents": shared,
        "shared_count": len(shared),
    }
