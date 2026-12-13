"""Exact 1D Schrödinger, barrier tunneling, Bloch sphere, and 2-qubit statevector physics."""

from __future__ import annotations

import cmath
import math
import random
from typing import Any, Optional

# Electron mass * (nm)^2 scaling constant: h^2 / (8 m_e) in eV * nm^2
_BOX_CONST_EV_NM2 = 0.37603
_TUNNEL_K_CONST = 5.12317  # sqrt(2 m_e) / hbar in nm^-1 * eV^-0.5


def compute_well_wavefunction(
    n: int = 1,
    width_nm: float = 1.0,
    mix_n2: Optional[int] = None,
    phase_rad: float = 0.0,
    num_points: int = 121,
) -> dict[str, Any]:
    """Compute normalized 1D infinite square well psi(x), |psi(x)|^2, energy levels, and moments."""
    n_clean = max(1, min(8, int(n)))
    width = max(0.3, min(4.0, float(width_nm)))
    second_n = int(mix_n2) if mix_n2 and 1 <= int(mix_n2) <= 8 and int(mix_n2) != n_clean else None

    e1 = _BOX_CONST_EV_NM2 / (width * width)
    en = round(n_clean * n_clean * e1, 4)
    norm_factor = math.sqrt(2.0 / width)
    inv_sqrt2 = 1.0 / math.sqrt(2.0)

    points = []
    dx = width / (num_points - 1)
    prob_sum = 0.0
    mean_x = 0.0
    mean_x2 = 0.0

    for i in range(num_points):
        x = i * dx
        psi1 = norm_factor * math.sin(n_clean * math.pi * x / width)
        if second_n is not None:
            psi2 = norm_factor * math.sin(second_n * math.pi * x / width)
            c_amp = inv_sqrt2 * (psi1 + cmath.exp(1j * phase_rad) * psi2)
            psi_real = c_amp.real
            psi_imag = c_amp.imag
            prob = (c_amp.conjugate() * c_amp).real
        else:
            psi_real = psi1
            psi_imag = 0.0
            prob = psi1 * psi1

        weight = 0.5 * dx if (i == 0 or i == num_points - 1) else dx
        prob_sum += prob * weight
        mean_x += x * prob * weight
        mean_x2 += (x * x) * prob * weight

        points.append(
            {
                "x": round(x, 4),
                "psi_real": round(psi_real, 4),
                "psi_imag": round(psi_imag, 4),
                "prob": round(prob, 4),
            }
        )

    variance = max(0.0, mean_x2 - mean_x * mean_x)
    delta_x = round(math.sqrt(variance), 4)
    nodes = max(0, n_clean - 1) if second_n is None else None
    energy_ladder = [{"n": k, "energy_ev": round(k * k * e1, 4)} for k in range(1, 7)]

    return {
        "n": n_clean,
        "mix_n2": second_n,
        "phase_rad": round(phase_rad, 3),
        "width_nm": round(width, 3),
        "energy_ev": en,
        "energy_levels": energy_ladder,
        "nodes": nodes,
        "integral_check": round(prob_sum, 4),
        "mean_x_nm": round(mean_x, 4),
        "delta_x_nm": delta_x,
        "points": points,
    }


def compute_barrier_tunneling(
    energy_ev: float = 2.0,
    barrier_ev: float = 4.0,
    width_nm: float = 0.30,
    num_points: int = 120,
) -> dict[str, Any]:
    """Exact 1D rectangular potential barrier transmission T, reflection R, kappa, and envelope."""
    e_val = max(0.2, min(15.0, float(energy_ev)))
    v0 = max(0.5, min(15.0, float(barrier_ev)))
    width = max(0.05, min(1.5, float(width_nm)))

    if abs(e_val - v0) < 1e-4:
        k1 = _TUNNEL_K_CONST * math.sqrt(e_val)
        transmission = 1.0 / (1.0 + 0.25 * (k1 * width) ** 2)
        kappa = 0.0
        regime = "threshold"
    elif e_val < v0:
        kappa = _TUNNEL_K_CONST * math.sqrt(v0 - e_val)
        arg = min(50.0, kappa * width)
        denom = 1.0 + (v0 * v0 / (4.0 * e_val * (v0 - e_val))) * (math.sinh(arg) ** 2)
        transmission = 1.0 / denom
        regime = "sub_barrier_tunneling"
    else:
        kappa = _TUNNEL_K_CONST * math.sqrt(e_val - v0)
        denom = 1.0 + (v0 * v0 / (4.0 * e_val * (e_val - v0))) * (math.sin(kappa * width) ** 2)
        transmission = 1.0 / denom
        regime = "above_barrier_resonance"

    reflection = max(0.0, 1.0 - transmission)
    k_out = _TUNNEL_K_CONST * math.sqrt(e_val)

    # Sample envelope over [-0.8, width + 0.8]
    x_min = -0.7
    x_max = width + 0.7
    step = (x_max - x_min) / (num_points - 1)
    envelope = []
    amp_out = math.sqrt(max(0.002, transmission))
    ref_amp = math.sqrt(reflection)

    for i in range(num_points):
        x = x_min + i * step
        if x < 0:
            val = math.cos(k_out * x) + 0.45 * ref_amp * math.cos(-k_out * x + 0.4)
        elif x <= width:
            if e_val < v0:
                val = math.exp(-min(20.0, kappa * x))
            else:
                val = math.cos(kappa * x)
        else:
            val = amp_out * math.cos(k_out * (x - width))
        envelope.append({"x": round(x, 4), "psi": round(val, 4)})

    return {
        "energy_ev": round(e_val, 3),
        "barrier_ev": round(v0, 3),
        "width_nm": round(width, 3),
        "regime": regime,
        "kappa_nm_inv": round(kappa, 3),
        "transmission": round(transmission, 6),
        "transmission_pct": round(transmission * 100.0, 3),
        "reflection": round(reflection, 6),
        "reflection_pct": round(reflection * 100.0, 3),
        "envelope": envelope,
    }


def _single_gate_matrix(name: str) -> tuple[tuple[complex, complex], tuple[complex, complex]]:
    g = name.strip().upper()
    s2 = 1.0 / math.sqrt(2.0)
    if g == "I":
        return ((1 + 0j, 0j), (0j, 1 + 0j))
    if g == "X":
        return ((0j, 1 + 0j), (1 + 0j, 0j))
    if g == "Y":
        return ((0j, -1j), (1j, 0j))
    if g == "Z":
        return ((1 + 0j, 0j), (0j, -1 + 0j))
    if g == "H":
        return ((s2 + 0j, s2 + 0j), (s2 + 0j, -s2 + 0j))
    if g == "S":
        return ((1 + 0j, 0j), (0j, 1j))
    if g == "T":
        return ((1 + 0j, 0j), (0j, cmath.exp(1j * math.pi / 4.0)))
    if g == "RX90":
        return ((s2 + 0j, -1j * s2), (-1j * s2, s2 + 0j))
    if g == "RY90":
        return ((s2 + 0j, -s2 + 0j), (s2 + 0j, s2 + 0j))
    raise ValueError(f"Unsupported single-qubit gate '{name}'")


def _format_complex(c: complex) -> str:
    re_val = 0.0 if abs(c.real) < 1e-4 else c.real
    im_val = 0.0 if abs(c.imag) < 1e-4 else c.imag
    if abs(im_val) < 1e-4:
        return f"{re_val:.3f}"
    sign = "+" if im_val >= 0 else "-"
    return f"{re_val:.3f}{sign}{abs(im_val):.3f}i"


def simulate_single_qubit(gates: list[str], shots: int = 100) -> dict[str, Any]:
    """Evolve |0> through single-qubit gates and return Bloch coords, amplitudes, and shot histogram."""
    alpha: complex = 1.0 + 0j
    beta: complex = 0.0 + 0j

    clean_gates = [str(g).strip().upper() for g in gates if str(g).strip()]
    for g in clean_gates:
        (u00, u01), (u10, u11) = _single_gate_matrix(g)
        alpha, beta = u00 * alpha + u01 * beta, u10 * alpha + u11 * beta

    p0 = max(0.0, min(1.0, (alpha.conjugate() * alpha).real))
    p1 = max(0.0, min(1.0, (beta.conjugate() * beta).real))

    # Bloch coordinates: x = 2 Re(a* b), y = 2 Im(a* b), z = |a|^2 - |b|^2
    ab_star = alpha.conjugate() * beta
    bx = round(2.0 * ab_star.real, 4)
    by = round(2.0 * ab_star.imag, 4)
    bz = round(p0 - p1, 4)

    theta_deg = round(math.degrees(math.acos(max(-1.0, min(1.0, bz)))), 1)
    phi_deg = round(math.degrees(math.atan2(by, bx)), 1) if (abs(bx) > 1e-4 or abs(by) > 1e-4) else 0.0

    # Deterministic seed per gate sequence for reproducible illustrative counts
    rng = random.Random("|".join(clean_gates) or "INIT")
    c0 = sum(1 for _ in range(max(1, min(1000, shots))) if rng.random() < p0)
    c1 = max(1, min(1000, shots)) - c0

    return {
        "gates": clean_gates,
        "alpha": {"real": round(alpha.real, 4), "imag": round(alpha.imag, 4), "text": _format_complex(alpha)},
        "beta": {"real": round(beta.real, 4), "imag": round(beta.imag, 4), "text": _format_complex(beta)},
        "ket_display": f"({ _format_complex(alpha) })|0⟩ + ({ _format_complex(beta) })|1⟩",
        "bloch": {"x": bx, "y": by, "z": bz, "theta_deg": theta_deg, "phi_deg": phi_deg},
        "probabilities": {"0": round(p0, 4), "1": round(p1, 4)},
        "counts": {"0": c0, "1": c1},
    }


def simulate_two_qubit_circuit(ops: list[dict[str, Any]], shots: int = 200) -> dict[str, Any]:
    """Exact 4-amplitude statevector evolution for 2-qubit gates + reduced purity entanglement test."""
    # Basis order: 00 (0), 01 (1), 10 (2), 11 (3) where q0 is MSB, q1 is LSB
    state: list[complex] = [1.0 + 0j, 0j, 0j, 0j]

    for op in ops:
        gate = str(op.get("gate") or "").strip().upper()
        target = int(op.get("target", 0))
        control = int(op.get("control", 0))

        if gate == "CNOT":
            if control == target:
                raise ValueError("CNOT control and target qubits must differ.")
            if control == 0 and target == 1:
                state = [state[0], state[1], state[3], state[2]]
            else:
                state = [state[0], state[3], state[2], state[1]]
        elif gate == "CZ":
            state = [state[0], state[1], state[2], -state[3]]
        else:
            (u00, u01), (u10, u11) = _single_gate_matrix(gate)
            next_state = [0j, 0j, 0j, 0j]
            if target == 0:
                for q1 in (0, 1):
                    a0 = state[0 * 2 + q1]
                    a1 = state[1 * 2 + q1]
                    next_state[0 * 2 + q1] = u00 * a0 + u01 * a1
                    next_state[1 * 2 + q1] = u10 * a0 + u11 * a1
            else:
                for q0 in (0, 1):
                    a0 = state[q0 * 2 + 0]
                    a1 = state[q0 * 2 + 1]
                    next_state[q0 * 2 + 0] = u00 * a0 + u01 * a1
                    next_state[q0 * 2 + 1] = u10 * a0 + u11 * a1
            state = next_state

    labels = ["00", "01", "10", "11"]
    probs = [(s.conjugate() * s).real for s in state]

    # Reduced density matrix rho_A = Tr_B(|psi><psi|)
    rho00 = (state[0].conjugate() * state[0] + state[1].conjugate() * state[1]).real
    rho11 = (state[2].conjugate() * state[2] + state[3].conjugate() * state[3]).real
    rho01 = state[0] * state[2].conjugate() + state[1] * state[3].conjugate()
    purity = round(max(0.5, min(1.0, rho00 * rho00 + rho11 * rho11 + 2.0 * (rho01.conjugate() * rho01).real)), 4)
    entangled = purity < 0.99

    rng = random.Random(str(ops))
    total_shots = max(1, min(2000, shots))
    counts = {lbl: 0 for lbl in labels}
    for _ in range(total_shots):
        pick = rng.random()
        cum = 0.0
        for lbl, p in zip(labels, probs):
            cum += p
            if pick <= cum:
                counts[lbl] += 1
                break

    amplitudes = []
    for lbl, amp, p in zip(labels, state, probs):
        amplitudes.append(
            {
                "basis": lbl,
                "prob": round(p, 4),
                "pct": round(p * 100.0, 1),
                "real": round(amp.real, 4),
                "imag": round(amp.imag, 4),
                "text": _format_complex(amp),
                "phase_deg": round(math.degrees(cmath.phase(amp)), 1) if p > 1e-5 else 0.0,
                "shots": counts[lbl],
            }
        )

    return {
        "ops": ops,
        "amplitudes": amplitudes,
        "purity": purity,
        "entangled": entangled,
        "classification": "Maximally Entangled (Bell)" if purity <= 0.55 else "Partially Entangled" if entangled else "Separable Product State",
    }
