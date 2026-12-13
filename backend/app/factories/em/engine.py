"""Deterministic physics engines for Electromagnetism, Circuits & Optics:
1. 2D Electrostatic Field & Gauss Flux Engine
2. Circuit (Ohm/Kirchhoff/RC/RLC) & Faraday Generator EMF Lab
3. Ray & Wave Optics Bench (Snell's Law / TIR, Thin Lens, Thin-Film Interference)
"""

from __future__ import annotations

import math
from typing import Any

K_COULOMB_UC = 8.99e3  # scaled so uC charges at meter distances stay crisp
EPS0 = 8.854e-12


def analyze_electric_field(
    preset: str = "dipole",
    q1_uc: float = 4.0,
    q2_uc: float = -4.0,
    separation_m: float = 4.0,
    test_x: float = 0.0,
    test_y: float = 1.5,
) -> dict[str, Any]:
    """Evaluate 2D electrostatic vector field (8x5 grid), potential & test force, and Gauss flux."""
    sep = max(1.5, min(8.0, float(separation_m)))
    if preset == "dipole":
        q1, q2 = abs(q1_uc) or 4.0, -(abs(q2_uc) or 4.0)
    elif preset == "like_repel":
        q1, q2 = abs(q1_uc) or 4.0, abs(q2_uc) or 4.0
    else:
        q1, q2 = float(q1_uc), float(q2_uc)

    charges = [
        {"id": "q1", "x": round(-sep / 2.0, 2), "y": 0.0, "q_uc": round(q1, 2)},
        {"id": "q2", "x": round(sep / 2.0, 2), "y": 0.0, "q_uc": round(q2, 2)},
    ]

    def field_at(px: float, py: float) -> tuple[float, float, float]:
        ex_tot = 0.0
        ey_tot = 0.0
        v_tot = 0.0
        for ch in charges:
            dx = px - ch["x"]
            dy = py - ch["y"]
            r2 = dx * dx + dy * dy + 0.18
            r = math.sqrt(r2)
            emag = (K_COULOMB_UC * ch["q_uc"]) / r2
            ex_tot += emag * (dx / r)
            ey_tot += emag * (dy / r)
            v_tot += (K_COULOMB_UC * ch["q_uc"]) / r
        return ex_tot, ey_tot, v_tot

    grid: list[dict[str, Any]] = []
    for ix in range(8):
        gx = -4.2 + ix * 1.2
        for iy in range(5):
            gy = -2.4 + iy * 1.2
            ex, ey, pot = field_at(gx, gy)
            mag = math.hypot(ex, ey)
            scale = min(1.0, mag / 3500.0)
            ux = (ex / mag) * scale if mag > 1e-6 else 0.0
            uy = (ey / mag) * scale if mag > 1e-6 else 0.0
            grid.append({
                "x": round(gx, 2),
                "y": round(gy, 2),
                "ux": round(ux, 3),
                "uy": round(uy, 3),
                "mag": round(mag, 1),
                "potential": round(pot, 1),
            })

    tx = max(-4.5, min(4.5, float(test_x)))
    ty = max(-3.0, min(3.0, float(test_y)))
    tex, tey, tv = field_at(tx, ty)
    q_enc_c = (q1 + q2) * 1e-6
    gauss_flux = q_enc_c / EPS0

    return {
        "preset": preset,
        "charges": charges,
        "grid": grid,
        "test_probe": {
            "x": round(tx, 2),
            "y": round(ty, 2),
            "ex": round(tex, 1),
            "ey": round(tey, 1),
            "e_mag": round(math.hypot(tex, tey), 1),
            "potential_v": round(tv, 1),
        },
        "net_charge_uc": round(q1 + q2, 2),
        "gauss_flux_nm2_c": round(gauss_flux, 0),
        "intuition": (
            f"Gauss Flux Phi_E = {(q1 + q2):.1f} uC / eps0 = {gauss_flux:,.0f} N*m^2/C. "
            + ("Dipole net charge = 0 so closed Gauss flux cancels cleanly while field arcs from +q1 into -q2!" if abs(q1 + q2) < 1e-4 else "Unbalanced charges yield net outward or inward Gaussian flux across any enclosing sphere.")
        ),
    }


def analyze_circuit_and_faraday(
    mode: str = "circuit_rc",
    voltage_v: float = 12.0,
    r1_ohm: float = 10.0,
    r2_ohm: float = 20.0,
    topology: str = "series",
    capacitance_uf: float = 470.0,
    inductance_mh: float = 50.0,
    freq_hz: float = 60.0,
    b_tesla: float = 0.75,
    coil_turns: int = 80,
    rpm: float = 1500.0,
) -> dict[str, Any]:
    """Compute Series/Parallel RC & RLC resonance OR Faraday AC Flux/EMF waveform."""
    v = max(1.0, min(240.0, float(voltage_v)))
    if mode == "faraday":
        b = max(0.05, min(4.0, float(b_tesla)))
        n = max(1, min(500, int(coil_turns)))
        r = max(0.0, min(6000.0, float(rpm)))
        area = 0.02
        omega = (r * 2.0 * math.pi) / 60.0
        peak_flux = n * b * area
        peak_emf = peak_flux * omega
        freq_ac = r / 60.0
        waveform = []
        for i in range(25):
            phase = (2.0 * math.pi * i) / 24.0
            waveform.append({
                "deg": round((i / 24.0) * 360.0, 1),
                "flux_wb": round(peak_flux * math.cos(phase), 4),
                "emf_v": round(peak_emf * math.sin(phase), 2),
            })
        return {
            "mode": "faraday",
            "b_tesla": round(b, 2),
            "coil_turns": n,
            "rpm": round(r, 0),
            "freq_hz": round(freq_ac, 2),
            "peak_flux_wb": round(peak_flux, 4),
            "peak_emf_v": round(peak_emf, 2),
            "rms_emf_v": round(peak_emf / math.sqrt(2.0), 2),
            "waveform": waveform,
            "intuition": (
                f"Induced EMF peaks at {peak_emf:.1f} V (RMS {peak_emf / math.sqrt(2.0):.1f} V) at {freq_ac:.1f} Hz—not where magnetic flux Phi is largest, "
                "but where cos(theta) crosses ZERO with steepest slope dPhi/dt!"
            ),
        }

    r1 = max(1.0, min(200.0, float(r1_ohm)))
    r2 = max(1.0, min(200.0, float(r2_ohm)))
    cap_f = max(1.0, min(5000.0, float(capacitance_uf))) * 1e-6
    ind_h = max(1.0, min(500.0, float(inductance_mh))) * 1e-3
    f = max(1.0, min(500.0, float(freq_hz)))

    r_eq = (r1 * r2) / (r1 + r2) if topology == "parallel" else r1 + r2
    i_dc = v / r_eq
    tau_ms = (r_eq * cap_f) * 1000.0

    rc_curve = []
    for step in range(21):
        t_tau = step * 0.25
        vc = v * (1.0 - math.exp(-t_tau))
        rc_curve.append({"t_tau": round(t_tau, 2), "t_ms": round(t_tau * tau_ms, 2), "vc_v": round(vc, 2)})

    omega_ac = 2.0 * math.pi * f
    xl = omega_ac * ind_h
    xc = 1.0 / max(1e-9, omega_ac * cap_f)
    z_rlc = math.sqrt(r_eq * r_eq + (xl - xc) ** 2)
    f0_hz = 1.0 / (2.0 * math.pi * math.sqrt(ind_h * cap_f))

    return {
        "mode": "circuit_rc",
        "topology": "parallel" if topology == "parallel" else "series",
        "voltage_v": round(v, 1),
        "r_eq_ohm": round(r_eq, 2),
        "i_dc_a": round(i_dc, 3),
        "power_w": round(v * i_dc, 2),
        "tau_ms": round(tau_ms, 2),
        "rlc_resonant_hz": round(f0_hz, 2),
        "rlc_impedance_ohm": round(z_rlc, 2),
        "xl_ohm": round(xl, 2),
        "xc_ohm": round(xc, 2),
        "rc_curve": rc_curve,
        "intuition": (
            f"RC time constant tau = R_eq * C = {tau_ms:.1f} ms (63.2% charged in 1 tau). "
            f"Series RLC hits peak current resonance at f0 = {f0_hz:.1f} Hz where inductive X_L ({xl:.1f} Ω) cancels capacitive X_C ({xc:.1f} Ω)!"
        ),
    }


def analyze_optics_bench(
    mode: str = "snell",
    n1: float = 1.50,
    n2: float = 1.00,
    incident_deg: float = 35.0,
    focal_length_cm: float = 15.0,
    object_dist_cm: float = 25.0,
    film_thickness_nm: float = 110.0,
    film_n: float = 1.38,
) -> dict[str, Any]:
    """Simulate Snell's Law + Total Internal Reflection, Thin Lens ray optics, and Thin-Film Interference."""
    if mode == "lens":
        f_cm = float(focal_length_cm)
        if abs(f_cm) < 2.0:
            f_cm = 15.0
        do = max(4.0, min(80.0, float(object_dist_cm)))
        denom = (1.0 / f_cm) - (1.0 / do)
        if abs(denom) < 1e-4:
            di = 999.0
            mag = 99.0
        else:
            di = 1.0 / denom
            mag = -di / do
        is_real = di > 0 and di < 500
        return {
            "mode": "lens",
            "focal_length_cm": round(f_cm, 1),
            "object_dist_cm": round(do, 1),
            "image_dist_cm": round(di, 1),
            "magnification": round(mag, 2),
            "is_real": is_real,
            "is_inverted": mag < 0,
            "verdict": (
                "At focal point (parallel outgoing beam)"
                if abs(di) > 500
                else f"{'Real' if is_real else 'Virtual'}, {'Inverted' if mag < 0 else 'Upright'} image at d_i = {di:.1f} cm (m = {mag:.2f}x)"
            ),
            "intuition": "Place the object inside focal length f on a converging lens to flip from a real inverted camera image into a giant upright virtual magnifying glass!",
        }

    if mode == "thin_film":
        d_nm = max(40.0, min(600.0, float(film_thickness_nm)))
        nf = max(1.1, min(2.4, float(film_n)))
        bands = [
            ("Violet (420 nm)", 420.0),
            ("Blue (470 nm)", 470.0),
            ("Green (530 nm)", 530.0),
            ("Yellow (580 nm)", 580.0),
            ("Red (650 nm)", 650.0),
        ]
        # 2 * n * d = (m + 0.5)*lambda -> constructive with 1 phase flip (air->film, air<-glass with n_film < n_glass)
        spectrum = []
        for label, lam in bands:
            phase_cycles = (2.0 * nf * d_nm) / lam
            # With single pi flip at front boundary vs rear AR coating (nf=1.38 on glass n=1.5): zero net flip shift -> destructive at 2*nf*d = (m+0.5)*lam!
            # Constructive reflectance intensity ~ cos^2(pi * 2*n*d / lam)
            reflectance_pct = round((math.sin(math.pi * phase_cycles) ** 2) * 100.0, 1)
            spectrum.append({"band": label, "wavelength_nm": lam, "reflectance_pct": reflectance_pct})
        optimal_ar_nm = round(550.0 / (4.0 * nf), 1)
        return {
            "mode": "thin_film",
            "film_thickness_nm": round(d_nm, 1),
            "film_n": round(nf, 2),
            "optimal_quarter_wave_nm": optimal_ar_nm,
            "spectrum": spectrum,
            "intuition": f"Quarter-wave anti-reflective lens coatings choose thickness d = 550nm / (4*n) ~= {optimal_ar_nm} nm so front & back reflections arrive 180° out of phase and cancel green glare!",
        }

    # Default: Snell's Law & TIR
    idx1 = max(1.0, min(2.5, float(n1)))
    idx2 = max(1.0, min(2.5, float(n2)))
    inc = max(1.0, min(88.0, float(incident_deg)))
    sin_t2 = (idx1 / idx2) * math.sin(math.radians(inc))
    critical_deg = round(math.degrees(math.asin(idx2 / idx1)), 1) if idx1 > idx2 else None
    tir = sin_t2 >= 1.0
    refracted_deg = 90.0 if tir else round(math.degrees(math.asin(sin_t2)), 2)

    return {
        "mode": "snell",
        "n1": round(idx1, 2),
        "n2": round(idx2, 2),
        "incident_deg": round(inc, 1),
        "refracted_deg": refracted_deg,
        "critical_deg": critical_deg,
        "total_internal_reflection": tir,
        "intuition": (
            f"TOTAL INTERNAL REFLECTION trapped inside the dense medium (incident {inc:.1f}° > critical {critical_deg}°) — exactly how glass fiber-optic internet cables trap lasers across oceans!"
            if tir
            else f"Wave slows/speeds smoothly across boundary: theta_2 = {refracted_deg:.1f}° obeying n1*sin(theta_1) = n2*sin(theta_2)."
        ),
    }
