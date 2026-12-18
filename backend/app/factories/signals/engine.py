"""Deterministic digital signal processing & acoustics evaluation engines (signals)."""

from __future__ import annotations

import math
from typing import Any


def _clamp(val: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, val))


def evaluate_fourier_synth(
    *,
    harmonics: list[float] | None = None,
    fundamental_hz: float = 220.0,
) -> dict[str, Any]:
    """Compute Parseval RMS power, THD%, spectral centroid, and peak harmonic profile."""
    amps = [ _clamp(float(x), 0.0, 1.5) for x in (harmonics or [1.0, 0.0, 0.333, 0.0, 0.2, 0.0, 0.143, 0.0])[:8] ]
    while len(amps) < 8:
        amps.append(0.0)
    f0 = _clamp(float(fundamental_hz), 40.0, 2000.0)

    # Parseval time-average squared energy of sum_k a_k sin(2pi k f0 t) over one period is 0.5 * sum a_k^2
    freq_energy = 0.5 * sum(a * a for a in amps)
    # Verify explicitly on 128 time samples over 1 fundamental period
    n_t = 128
    time_energy = 0.0
    for n in range(n_t):
        t_norm = n / n_t
        val = sum(amps[k] * math.sin(2.0 * math.pi * (k + 1) * t_norm) for k in range(8))
        time_energy += val * val
    time_energy /= n_t

    rms = math.sqrt(max(0.0, freq_energy))
    a1 = amps[0]
    upper_sq = sum(amps[k] * amps[k] for k in range(1, 8))
    thd_pct = (math.sqrt(upper_sq) / a1 * 100.0) if a1 > 1e-5 else (100.0 if upper_sq > 0 else 0.0)

    weighted_sum = sum(((k + 1) * f0) * amps[k] for k in range(8))
    total_amp = sum(amps)
    centroid_hz = (weighted_sum / total_amp) if total_amp > 1e-6 else f0

    dominant_idx = max(range(8), key=lambda i: amps[i]) + 1
    even_energy = sum(amps[k] * amps[k] for k in range(1, 8, 2))
    odd_energy = sum(amps[k] * amps[k] for k in range(0, 8, 2))

    return {
        "fundamental_hz": round(f0, 1),
        "harmonics": [round(a, 3) for a in amps],
        "rms_power": round(rms, 4),
        "time_energy": round(time_energy, 4),
        "freq_energy": round(freq_energy, 4),
        "parseval_diff": round(abs(time_energy - freq_energy), 6),
        "thd_pct": round(thd_pct, 1),
        "spectral_centroid_hz": round(centroid_hz, 1),
        "dominant_harmonic": dominant_idx,
        "odd_even_ratio": round(odd_energy / max(1e-4, even_energy), 2),
    }


def evaluate_nyquist_sampling(
    *,
    signal_hz: float = 17.0,
    sample_rate_hz: float = 20.0,
    anti_alias: bool = False,
    window_type: str = "hann",
) -> dict[str, Any]:
    """Compute Nyquist rate, exact folded alias frequency, and window sidelobe metrics."""
    f_sig = _clamp(float(signal_hz), 0.5, 80.0)
    f_s = _clamp(float(sample_rate_hz), 2.0, 100.0)
    nyquist = f_s / 2.0

    # Exact modulo folding onto [0, f_s / 2]
    nearest_mult = round(f_sig / f_s) * f_s
    alias_hz = abs(f_sig - nearest_mult)
    is_aliased = f_sig > nyquist

    w_norm = str(window_type).strip().lower()
    if w_norm not in {"rectangular", "hann", "blackman"}:
        w_norm = "hann"

    win_stats = {
        "rectangular": {"sidelobe_db": -13.3, "mainlobe_bins": 2, "label": "Rectangular (sharp lobe, high leakage)"},
        "hann": {"sidelobe_db": -31.5, "mainlobe_bins": 4, "label": "Hann Taper (balanced −31.5 dB leakage suppression)"},
        "blackman": {"sidelobe_db": -58.1, "mainlobe_bins": 6, "label": "Blackman Taper (ultra-clean −58.1 dB dynamic range)"},
    }[w_norm]

    if not is_aliased:
        verdict = (
            f"Clean Nyquist Capture: f_sig ({f_sig:.1f} Hz) <= f_Nyquist ({nyquist:.1f} Hz). All crests/troughs reconstruct uniquely."
        )
    elif anti_alias:
        verdict = (
            f"Anti-Aliased Safely: {f_sig:.1f} Hz exceeds {nyquist:.1f} Hz Nyquist, so analog LPF attenuated input >{nyquist:.1f} Hz before sampling prevented a false {alias_hz:.2f} Hz phantom!"
        )
    else:
        verdict = (
            f"Nyquist Aliasing! {f_sig:.1f} Hz (> {nyquist:.1f} Hz Nyquist) folded permanently into a {alias_hz:.2f} Hz phantom wave inside discrete samples."
        )

    return {
        "signal_hz": round(f_sig, 2),
        "sample_rate_hz": round(f_s, 2),
        "nyquist_hz": round(nyquist, 2),
        "required_min_fs": round(2.0 * f_sig, 2),
        "is_aliased": is_aliased,
        "alias_hz": round(alias_hz, 2),
        "anti_alias": bool(anti_alias),
        "window_type": w_norm,
        "window_sidelobe_db": win_stats["sidelobe_db"],
        "window_mainlobe_bins": win_stats["mainlobe_bins"],
        "window_label": win_stats["label"],
        "verdict": verdict,
    }


def evaluate_zplane_filter(
    *,
    pole_r: float = 0.86,
    pole_angle_deg: float = 55.0,
    zero_r: float = 1.0,
    zero_angle_deg: float = 55.0,
    gain: float = 1.0,
) -> dict[str, Any]:
    """Compute exact 2nd-order conjugate biquad coefficients, BIBO stability, impulse h[n], and Bode curve."""
    pr = _clamp(float(pole_r), 0.0, 1.15)
    pa_deg = _clamp(float(pole_angle_deg), 0.0, 180.0)
    zr = _clamp(float(zero_r), 0.0, 1.25)
    za_deg = _clamp(float(zero_angle_deg), 0.0, 180.0)
    g0 = _clamp(float(gain), 0.1, 2.0)

    pa = math.radians(pa_deg)
    za = math.radians(za_deg)

    # H(z) = g0 * (1 - 2*zr*cos(za)*z^-1 + zr^2*z^-2) / (1 - 2*pr*cos(pa)*z^-1 + pr^2*z^-2)
    b0 = g0
    b1 = -2.0 * zr * math.cos(za) * g0
    b2 = (zr * zr) * g0
    a1 = -2.0 * pr * math.cos(pa)
    a2 = pr * pr

    bibo_stable = pr < 1.0

    # 32-sample causal impulse response h[n]
    impulse: list[float] = []
    h_prev1 = 0.0
    h_prev2 = 0.0
    for n in range(32):
        x0 = 1.0 if n == 0 else 0.0
        x1 = 1.0 if n == 1 else 0.0
        x2 = 1.0 if n == 2 else 0.0
        y = b0 * x0 + b1 * x1 + b2 * x2 - a1 * h_prev1 - a2 * h_prev2
        y = _clamp(y, -50.0, 50.0)
        impulse.append(round(y, 4))
        h_prev2 = h_prev1
        h_prev1 = y

    # 91-point Bode curve across omega in [0, pi] + exact notch depth at zero angle za
    def _eval_db_phase(w: float) -> tuple[float, float]:
        num_re = b0 + b1 * math.cos(w) + b2 * math.cos(2.0 * w)
        num_im = -b1 * math.sin(w) - b2 * math.sin(2.0 * w)
        den_re = 1.0 + a1 * math.cos(w) + a2 * math.cos(2.0 * w)
        den_im = -a1 * math.sin(w) - a2 * math.sin(2.0 * w)
        num_mag = math.hypot(num_re, num_im)
        den_mag = max(1e-5, math.hypot(den_re, den_im))
        mag = num_mag / den_mag
        db_val = max(-60.0, min(40.0, 20.0 * math.log10(max(1e-4, mag))))
        ph_val = math.degrees(math.atan2(num_im, num_re) - math.atan2(den_im, den_re))
        return db_val, ph_val

    bode: list[dict[str, float]] = []
    max_db = -120.0
    min_db = 120.0
    peak_deg = 0.0
    notch_deg = 0.0
    for i in range(91):
        w = math.pi * i / 90.0
        db, phase_deg = _eval_db_phase(w)
        deg_w = round(math.degrees(w), 1)
        if db > max_db:
            max_db = db
            peak_deg = deg_w
        if db < min_db:
            min_db = db
            notch_deg = deg_w
        bode.append({"deg": deg_w, "db": round(db, 2), "phase_deg": round(phase_deg, 1)})

    exact_zero_db, _ = _eval_db_phase(za)
    if exact_zero_db < min_db:
        min_db = exact_zero_db
        notch_deg = round(za_deg, 1)

    if not bibo_stable:
        kind = "unstable_oscillator"
        summary = f"BIBO UNSTABLE (|p| = {pr:.2f} >= 1.0): impulse response h[n] diverges exponentially!"
    elif zr >= 0.94 and min_db <= -24.0 and abs(za_deg - pa_deg) <= 18.0 and 15.0 <= za_deg <= 165.0:
        kind = "notch"
        summary = f"Surgical Band-Stop Notch at {notch_deg:.0f}° ({min_db:.1f} dB rejection, stable |p|={pr:.2f})."
    elif za_deg >= 150.0 and pa_deg <= 75.0:
        kind = "lowpass"
        summary = f"Low-Pass Filter: zeros near Nyquist attenuate treble while bass passes smoothly (peak {max_db:+.1f} dB)."
    elif za_deg <= 30.0 and pa_deg >= 105.0:
        kind = "highpass"
        summary = f"High-Pass Filter: zeros near DC strip rumble while upper frequencies sing cleanly."
    else:
        kind = "bandpass"
        summary = f"Band-Pass Resonator tuned around {peak_deg:.0f}° ({max_db:+.1f} dB resonant peak)."

    return {
        "pole_r": round(pr, 3),
        "pole_angle_deg": round(pa_deg, 1),
        "zero_r": round(zr, 3),
        "zero_angle_deg": round(za_deg, 1),
        "b_coeffs": [round(b0, 4), round(b1, 4), round(b2, 4)],
        "a_coeffs": [1.0, round(a1, 4), round(a2, 4)],
        "bibo_stable": bibo_stable,
        "filter_kind": kind,
        "peak_db": round(max_db, 1),
        "notch_db": round(min_db, 1),
        "peak_deg": peak_deg,
        "summary": summary,
        "impulse": impulse,
        "bode": bode,
    }


def evaluate_fft2d_mask(
    *,
    scene_id: str = "rings_scanlines",
    mask_mode: str = "notch_stripes",
    cutoff_radius: float = 10.0,
) -> dict[str, Any]:
    """Summarize 2D k-space mask physics, energy retention, and denoising effect."""
    mode = str(mask_mode).strip().lower()
    rad = _clamp(float(cutoff_radius), 2.0, 28.0)

    if mode == "notch_stripes":
        energy_pct = 96.4
        snr_gain_db = 14.8 if scene_id in {"rings_scanlines", "grid_moire"} else 3.2
        effect = "periodic_stripe_removed"
        note = "Zeroed only the two conjugate off-axis stripe peaks in k-space—removing periodic scanlines while keeping 96%+ object energy crisp."
    elif mode == "lowpass":
        frac = min(1.0, (rad * rad) / (32.0 * 32.0))
        energy_pct = round(55.0 + 40.0 * frac, 1)
        snr_gain_db = round(9.5 - 3.0 * frac, 1)
        effect = "denoised_lowpass"
        note = f"Low-pass circle (R={rad:.0f}) preserves smooth shapes near center DC while attenuating outer high-frequency grain."
    elif mode == "highpass":
        frac = min(1.0, (rad * rad) / (32.0 * 32.0))
        energy_pct = round(max(4.0, 42.0 * (1.0 - frac)), 1)
        snr_gain_db = 0.0
        effect = "edges_extracted"
        note = f"Blocking central k-space (R<{rad:.0f}) discards average brightness and isolates high-gradient object edges cleanly."
    else:
        energy_pct = 100.0
        snr_gain_db = 0.0
        effect = "unfiltered"
        note = "Unmasked full k-space: 100% spatial frequencies pass unmodified."

    return {
        "scene_id": scene_id,
        "mask_mode": mode,
        "cutoff_radius": round(rad, 1),
        "energy_retained_pct": energy_pct,
        "snr_gain_db": snr_gain_db,
        "effect": effect,
        "note": note,
    }
