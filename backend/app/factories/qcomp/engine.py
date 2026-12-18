"""Pure deterministic quantum circuit, Grover search, stabilizer QEC & BB84 QKD simulators (qcomp)."""

from __future__ import annotations

import math
from typing import Any


def _lcg_rng(seed: int):
    state = [seed & 0xFFFFFFFF or 1]

    def _next() -> float:
        state[0] = (1664525 * state[0] + 1013904223) & 0xFFFFFFFF
        return (state[0] + 0.5) / 4294967296.0

    return _next


def evaluate_circuit_entanglement(
    mode: str = "bell_phi_plus",
    ry_theta_deg: float = 90.0,
    apply_cnot: bool = True,
    apply_z_flip: bool = False,
    apply_h2: bool = False,
) -> dict[str, Any]:
    """Simulate 2-qubit or 3-qubit circuits and compute entanglement entropy + CHSH score."""
    theta_deg = max(0.0, min(180.0, float(ry_theta_deg)))
    c = math.cos(math.radians(theta_deg) / 2.0)
    s = math.sin(math.radians(theta_deg) / 2.0)
    use_cnot = bool(apply_cnot)
    use_z = bool(apply_z_flip)
    use_h2 = bool(apply_h2)

    if mode == "ghz_3qubit":
        amps_3 = [c, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
        if use_cnot:
            amps_3 = [c, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, s]
        else:
            amps_3 = [c, 0.0, 0.0, 0.0, s, 0.0, 0.0, 0.0]
        if use_z:
            for idx in range(4, 8):
                amps_3[idx] = -amps_3[idx]
        if use_h2:
            inv = 1.0 / math.sqrt(2.0)
            out = [0.0] * 8
            for idx in range(8):
                b2 = idx & 1
                other = idx & 6
                if b2 == 0:
                    out[other | 0] += amps_3[idx] * inv
                    out[other | 1] += amps_3[idx] * inv
                else:
                    out[other | 0] += amps_3[idx] * inv
                    out[other | 1] -= amps_3[idx] * inv
            amps_3 = out
        p0 = sum(amps_3[i] ** 2 for i in range(4))
        p1 = sum(amps_3[i] ** 2 for i in range(4, 8))
        concurrence = 2.0 * abs(c * s) if use_cnot else 0.0
        ebits = 0.0
        for p in (p0 if use_cnot else 1.0, p1 if use_cnot else 0.0):
            if 1e-9 < p < 1.0 - 1e-9:
                ebits -= p * math.log2(p)
        chsh = 2.0 * math.sqrt(1.0 + concurrence * concurrence)
        basis = [{"label": f"|{i:03b}⟩", "amp": round(amps_3[i], 4), "prob": round(amps_3[i] ** 2, 4)} for i in range(8)]
        return {
            "mode": mode,
            "n_qubits": 3,
            "ry_theta_deg": round(theta_deg, 1),
            "apply_cnot": use_cnot,
            "apply_z_flip": use_z,
            "apply_h2": use_h2,
            "entanglement_ebits": round(ebits, 4),
            "concurrence": round(concurrence, 4),
            "chsh_score": round(chsh, 4),
            "violates_bell": chsh > 2.02,
            "basis_states": basis,
            "summary": f"GHZ 3-qubit circuit (θ={theta_deg:.0f}°): entropy S={ebits:.3f} ebits, CHSH={chsh:.3f}.",
        }

    # 2-qubit statevector: [|00>, |01>, |10>, |11>]
    amps = [c, 0.0, s, 0.0]
    if mode == "bell_psi_minus":
        amps = [0.0, c, 0.0, s]
    if use_cnot:
        amps = [amps[0], amps[1], amps[3], amps[2]]
    if use_z:
        amps[2] = -amps[2]
        amps[3] = -amps[3]
    if use_h2:
        inv = 1.0 / math.sqrt(2.0)
        amps = [
            (amps[0] + amps[1]) * inv,
            (amps[0] - amps[1]) * inv,
            (amps[2] + amps[3]) * inv,
            (amps[2] - amps[3]) * inv,
        ]

    concurrence = min(1.0, 2.0 * abs(amps[0] * amps[3] - amps[1] * amps[2]))
    disc = math.sqrt(max(0.0, 1.0 - concurrence * concurrence))
    lam1 = 0.5 * (1.0 + disc)
    lam2 = 0.5 * (1.0 - disc)
    ebits = 0.0
    for lam in (lam1, lam2):
        if lam > 1e-9:
            ebits -= lam * math.log2(lam)
    chsh = 2.0 * math.sqrt(1.0 + concurrence * concurrence)
    basis = [
        {"label": "|00⟩", "amp": round(amps[0], 4), "prob": round(amps[0] ** 2, 4)},
        {"label": "|01⟩", "amp": round(amps[1], 4), "prob": round(amps[1] ** 2, 4)},
        {"label": "|10⟩", "amp": round(amps[2], 4), "prob": round(amps[2] ** 2, 4)},
        {"label": "|11⟩", "amp": round(amps[3], 4), "prob": round(amps[3] ** 2, 4)},
    ]
    return {
        "mode": mode if mode in {"bell_phi_plus", "bell_psi_minus", "product_separable"} else "bell_phi_plus",
        "n_qubits": 2,
        "ry_theta_deg": round(theta_deg, 1),
        "apply_cnot": use_cnot,
        "apply_z_flip": use_z,
        "apply_h2": use_h2,
        "entanglement_ebits": round(ebits, 4),
        "concurrence": round(concurrence, 4),
        "chsh_score": round(chsh, 4),
        "violates_bell": chsh > 2.02,
        "basis_states": basis,
        "summary": (
            f"{mode} (θ={theta_deg:.0f}°, CNOT={'ON' if use_cnot else 'OFF'}): "
            f"S(ρ_A) = {ebits:.3f} ebits, CHSH S = {chsh:.3f} "
            f"({'Bell Violation > 2!' if chsh > 2.02 else 'Classical Separable Ceiling ≤ 2'})."
        ),
    }


def evaluate_grover_search(
    target_index: int = 11,
    iterations: int = 3,
    n_qubits: int = 4,
) -> dict[str, Any]:
    """Simulate exact Grover amplitude oracle + diffusion across N=2^n states."""
    nq = max(3, min(5, int(n_qubits)))
    n_states = 1 << nq
    t_idx = int(target_index) % n_states
    k_steps = max(0, min(10, int(iterations)))

    theta_g = math.asin(1.0 / math.sqrt(n_states))
    optimal_k = max(1, round((math.pi / (4.0 * theta_g)) - 0.5))

    def _run(k_lim: int) -> list[float]:
        amps = [1.0 / math.sqrt(n_states)] * n_states
        for _ in range(k_lim):
            amps[t_idx] = -amps[t_idx]
            mean = sum(amps) / n_states
            amps = [2.0 * mean - a for a in amps]
        return amps

    final_amps = _run(k_steps)
    target_prob_pct = (final_amps[t_idx] ** 2) * 100.0
    rotation_deg = math.degrees((2 * k_steps + 1) * theta_g)
    is_overrotated = k_steps > optimal_k

    prob_curve = []
    for k in range(0, 9):
        a_k = _run(k)
        prob_curve.append({"k": k, "prob_pct": round((a_k[t_idx] ** 2) * 100.0, 2)})

    display_n = min(16, n_states)
    amp_bars = [
        {
            "index": i,
            "state": f"|{i:0{nq}b}⟩",
            "amp": round(final_amps[i], 4),
            "prob_pct": round((final_amps[i] ** 2) * 100.0, 2),
            "is_target": i == t_idx,
        }
        for i in range(display_n)
    ]

    return {
        "n_qubits": nq,
        "n_states": n_states,
        "target_index": t_idx,
        "iterations": k_steps,
        "optimal_k": optimal_k,
        "target_prob_pct": round(target_prob_pct, 2),
        "rotation_deg": round(rotation_deg, 1),
        "is_overrotated": is_overrotated,
        "classical_avg_queries": n_states // 2,
        "amplitudes": amp_bars,
        "prob_curve": prob_curve,
        "summary": (
            f"N={n_states} Grover step k={k_steps} (optimal k*={optimal_k}): "
            f"Target |{t_idx:0{nq}b}⟩ prob = {target_prob_pct:.1f}% vs {n_states // 2} classical queries"
            f"{' (OVER-ROTATED past 90°!)' if is_overrotated else ''}."
        ),
    }


def evaluate_qec_syndrome(
    code_type: str = "bit_flip_3",
    error_qubit: int = 1,
    error_type: str = "X",
    physical_p: float = 0.04,
) -> dict[str, Any]:
    """Evaluate stabilizer syndromes, recovery, and logical break-even threshold."""
    code = code_type if code_type in {"bit_flip_3", "phase_flip_3", "shor_9"} else "bit_flip_3"
    q = int(error_qubit)
    err = error_type if error_type in {"none", "X", "Z", "Y"} else "X"
    p = max(0.001, min(0.35, float(physical_p)))

    if q < 0 or q > 2 or err == "none":
        s0, s1 = 0, 0
        detected = False
        recovered = True
        corrupted = False
        syndrome_label = "(0, 0) · No Fault"
    elif code == "bit_flip_3":
        has_x = err in ("X", "Y")
        has_z = err in ("Z", "Y")
        s0 = 1 if (has_x and q in (0, 1)) else 0
        s1 = 1 if (has_x and q in (1, 2)) else 0
        detected = has_x
        recovered = has_x and not has_z
        corrupted = has_z
        syndrome_label = f"({s0}, {s1}) · {'Caught X on q' + str(q) if recovered else 'PHASE Z BLINDSPOT!'}"
    elif code == "phase_flip_3":
        has_z = err in ("Z", "Y")
        has_x = err in ("X", "Y")
        s0 = 1 if (has_z and q in (0, 1)) else 0
        s1 = 1 if (has_z and q in (1, 2)) else 0
        detected = has_z
        recovered = has_z and not has_x
        corrupted = has_x
        syndrome_label = f"({s0}, {s1}) · {'Caught Z on q' + str(q) if recovered else 'BIT-FLIP X BLINDSPOT!'}"
    else:
        s0 = 1 if q in (0, 1) else 0
        s1 = 1 if q in (1, 2) else 0
        detected = True
        recovered = True
        corrupted = False
        syndrome_label = f"({s0}, {s1}) + Phase Block · Shor-9 Fixes {err} on q{q}"

    if code == "shor_9":
        p_block = (1.0 - p) ** 3 + 3.0 * p * ((1.0 - p) ** 2)
        logical_p = 1.0 - (p_block ** 3)
    else:
        logical_p = 3.0 * (p ** 2) - 2.0 * (p ** 3)

    below_threshold = logical_p < p
    threshold_curve = []
    for i in range(1, 13):
        tp = round(i * 0.02, 3)
        if code == "shor_9":
            pb = (1.0 - tp) ** 3 + 3.0 * tp * ((1.0 - tp) ** 2)
            lp = 1.0 - (pb ** 3)
        else:
            lp = 3.0 * (tp ** 2) - 2.0 * (tp ** 3)
        threshold_curve.append({"p": tp, "physical": tp, "logical": round(lp, 5)})

    return {
        "code_type": code,
        "error_qubit": q,
        "error_type": err,
        "physical_p": round(p, 4),
        "logical_p": round(logical_p, 5),
        "below_threshold": below_threshold,
        "s0": s0,
        "s1": s1,
        "syndrome_label": syndrome_label,
        "detected": detected,
        "recovered": recovered,
        "logical_corrupted": corrupted,
        "threshold_curve": threshold_curve,
        "summary": (
            f"{code} on {err}@(q{q}): {syndrome_label} · Logical P_L = {logical_p * 100:.2f}% "
            f"vs physical {p * 100:.2f}%."
        ),
    }


def evaluate_bb84_qkd(
    eve_rate: float = 0.0,
    channel_noise: float = 0.01,
    n_photons: int = 48,
    seed: int = 23,
) -> dict[str, Any]:
    """Simulate Alice -> (Eve intercept-resend) -> Bob photon basis sifting and QBER alarm."""
    eve = max(0.0, min(1.0, float(eve_rate)))
    noise = max(0.0, min(0.35, float(channel_noise)))
    n = max(24, min(96, int(n_photons)))
    rng = _lcg_rng(int(seed))

    sifted_count = 0
    error_count = 0
    sample_photons: list[dict[str, Any]] = []

    for i in range(n):
        alice_bit = 1 if rng() < 0.5 else 0
        alice_basis = "+" if rng() < 0.5 else "×"
        eve_hit = rng() < eve
        eve_basis = "+" if rng() < 0.5 else "×"
        bob_basis = "+" if rng() < 0.5 else "×"
        noise_flip = rng() < noise
        eve_scramble = rng() < 0.5

        transmitted_bit = alice_bit
        if eve_hit and eve_basis != alice_basis:
            transmitted_bit = 1 if eve_scramble else 0

        sifted = alice_basis == bob_basis
        bob_bit = transmitted_bit
        if not sifted:
            bob_bit = 1 if rng() < 0.5 else 0
        elif noise_flip:
            bob_bit = 1 - bob_bit

        match = alice_bit == bob_bit
        if sifted:
            sifted_count += 1
            if not match:
                error_count += 1

        if i < 20:
            sample_photons.append(
                {
                    "idx": i + 1,
                    "alice_bit": alice_bit,
                    "alice_basis": alice_basis,
                    "eve_intercepted": eve_hit,
                    "bob_basis": bob_basis,
                    "sifted": sifted,
                    "match": match,
                }
            )

    qber_pct = (error_count / max(1, sifted_count)) * 100.0
    eve_detected = qber_pct > 11.0
    return {
        "n_photons": n,
        "eve_rate": round(eve, 2),
        "channel_noise": round(noise, 2),
        "sifted_bits": sifted_count,
        "error_bits": error_count,
        "qber_pct": round(qber_pct, 2),
        "shor_preskill_bound_pct": 11.0,
        "eve_detected": eve_detected,
        "key_secure": not eve_detected,
        "sample_photons": sample_photons,
        "summary": (
            f"BB84 ({sifted_count}/{n} sifted bits): {error_count} errors -> QBER = {qber_pct:.1f}% "
            f"({'ABORT KEY — exceeds 11% Shor–Preskill bound!' if eve_detected else 'Channel Secure < 11%'}). "
        ),
    }
