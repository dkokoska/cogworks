"""Deterministic pure-Python cryptography simulation engines for zkcrypto."""

from __future__ import annotations

import math
from typing import Any

_EC_P = 97
_EC_A = 1
_EC_B = 4
_EC_ORDER = 89
_EC_GEN = (0, 2)

_SHAMIR_P = 257

_PRISM_EDGES = [
    (0, 1),
    (1, 2),
    (2, 0),
    (3, 4),
    (4, 5),
    (5, 3),
    (0, 3),
    (1, 4),
    (2, 5),
]
_PERMS = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
]


def _lcg_next(state: int) -> int:
    return (1664525 * (state & 0xFFFFFFFF) + 1013904223) & 0xFFFFFFFF


def _round_half_up(x: float) -> int:
    return int(math.floor(x + 0.5))


def _mod_inv(x: int, p: int) -> int:
    return pow(x % p, p - 2, p)


def _ec_add(p1: tuple[int, int] | None, p2: tuple[int, int] | None) -> tuple[int, int] | None:
    if p1 is None:
        return p2
    if p2 is None:
        return p1
    x1, y1 = p1
    x2, y2 = p2
    if x1 == x2 and (y1 + y2) % _EC_P == 0:
        return None
    if x1 == x2 and y1 == y2:
        lam = ((3 * x1 * x1 + _EC_A) * _mod_inv(2 * y1, _EC_P)) % _EC_P
    else:
        lam = ((y2 - y1) * _mod_inv(x2 - x1, _EC_P)) % _EC_P
    x3 = (lam * lam - x1 - x2) % _EC_P
    y3 = (lam * (x1 - x3) - y1) % _EC_P
    return (x3, y3)


def _ec_mul(k: int, pt: tuple[int, int]) -> tuple[int, int] | None:
    res: tuple[int, int] | None = None
    addend: tuple[int, int] | None = pt
    n = max(0, int(k))
    while n > 0:
        if n & 1:
            res = _ec_add(res, addend)
        addend = _ec_add(addend, addend)
        n >>= 1
    return res


def evaluate_ecc_ecdh(
    alice_secret: int = 17,
    bob_secret: int = 41,
    eve_guess: int = 12,
) -> dict[str, Any]:
    da = max(1, min(_EC_ORDER - 1, int(alice_secret)))
    db = max(1, min(_EC_ORDER - 1, int(bob_secret)))
    eg = max(1, min(_EC_ORDER - 1, int(eve_guess)))

    curve_points = [
        {"x": x, "y": y}
        for x in range(_EC_P)
        for y in range(_EC_P)
        if (y * y - (x * x * x + _EC_A * x + _EC_B)) % _EC_P == 0
    ]

    alice_pub = _ec_mul(da, _EC_GEN) or _EC_GEN
    bob_pub = _ec_mul(db, _EC_GEN) or _EC_GEN
    shared_a = _ec_mul(da, bob_pub) or _EC_GEN
    shared_b = _ec_mul(db, alice_pub) or _EC_GEN
    eve_pub = _ec_mul(eg, _EC_GEN) or _EC_GEN
    eve_cracked = eve_pub == alice_pub
    shared_match = shared_a == shared_b

    hop_trace: list[dict[str, int]] = []
    cur: tuple[int, int] | None = None
    steps = min(12, da)
    for k in range(1, steps + 1):
        cur = _ec_add(cur, _EC_GEN)
        if cur is not None:
            hop_trace.append({"k": k, "x": cur[0], "y": cur[1]})

    return {
        "prime_p": _EC_P,
        "curve_order": _EC_ORDER,
        "generator": {"x": _EC_GEN[0], "y": _EC_GEN[1]},
        "alice_secret": da,
        "bob_secret": db,
        "eve_guess": eg,
        "alice_pub": {"x": alice_pub[0], "y": alice_pub[1]},
        "bob_pub": {"x": bob_pub[0], "y": bob_pub[1]},
        "eve_pub": {"x": eve_pub[0], "y": eve_pub[1]},
        "shared_secret": {"x": shared_a[0], "y": shared_a[1]},
        "shared_match": shared_match,
        "eve_cracked": eve_cracked,
        "hop_trace": hop_trace,
        "curve_points": curve_points,
        "summary": (
            f"ECDH mod {_EC_P} (|E|={_EC_ORDER}): Alice A=({alice_pub[0]},{alice_pub[1]}), "
            f"Bob B=({bob_pub[0]},{bob_pub[1]}), shared S=({shared_a[0]},{shared_a[1]})"
            + (" · EVE CRACKED!" if eve_cracked else " · Eve blocked.")
        ),
    }


def _eval_lagrange_mod(points: list[tuple[int, int]], x_eval: int, p: int) -> int:
    total = 0
    for i, (xi, yi) in enumerate(points):
        num = 1
        den = 1
        for j, (xj, _) in enumerate(points):
            if i == j:
                continue
            num = (num * (x_eval - xj)) % p
            den = (den * (xi - xj)) % p
        lag = (yi * num * _mod_inv(den, p)) % p
        total = (total + lag) % p
    return total


def evaluate_shamir_sharing(
    secret: int = 42,
    threshold: int = 3,
    total_shares: int = 5,
    active_indices: list[int] | None = None,
    seed: int = 1337,
) -> dict[str, Any]:
    s_val = max(0, min(250, int(secret)))
    k = max(2, min(5, int(threshold)))
    n = max(k, min(7, int(total_shares)))

    rng = (int(seed) & 0xFFFFFFFF) or 1
    coeffs = [s_val]
    for _ in range(k - 1):
        rng = _lcg_next(rng)
        coeffs.append((rng % 256) + 1)

    def eval_poly(x: int) -> int:
        acc = 0
        xp = 1
        for c in coeffs:
            acc = (acc + c * xp) % _SHAMIR_P
            xp = (xp * x) % _SHAMIR_P
        return acc

    if active_indices is None:
        cleaned_active = list(range(1, k + 1))
    else:
        seen: set[int] = set()
        cleaned_active = []
        for idx in active_indices:
            ii = int(idx)
            if 1 <= ii <= n and ii not in seen:
                seen.add(ii)
                cleaned_active.append(ii)

    active_set = set(cleaned_active)
    shares = [
        {"x": x, "y": eval_poly(x), "active": x in active_set}
        for x in range(1, n + 1)
    ]

    active_pairs = [(sh["x"], sh["y"]) for sh in shares if sh["active"]]
    curve_xs = list(range(0, n + 1))
    true_curve = [{"x": x, "y": eval_poly(x)} for x in curve_xs]

    rival_curves: list[dict[str, Any]] = []
    if len(active_pairs) >= k:
        recovered = _eval_lagrange_mod(active_pairs[:k], 0, _SHAMIR_P)
        exact = True
        missing = 0
        entropy = 0.0
    else:
        recovered = None
        exact = False
        missing = k - len(active_pairs)
        entropy = 8.01
        for idx_offset, offset in enumerate([50, 120, 190]):
            rival_secret = (s_val + offset) % _SHAMIR_P
            anchor = [(0, rival_secret)] + active_pairs
            extra_x = 10 + idx_offset * 7
            while len(anchor) < k:
                anchor.append((extra_x, (rival_secret * 3 + extra_x * 19 + idx_offset * 11) % _SHAMIR_P))
                extra_x += 1
            pts = [{"x": x, "y": _eval_lagrange_mod(anchor, x, _SHAMIR_P)} for x in curve_xs]
            rival_curves.append({"secret": rival_secret, "points": pts})

    return {
        "prime_p": _SHAMIR_P,
        "secret": s_val,
        "threshold": k,
        "total_shares": n,
        "active_indices": cleaned_active,
        "recovered_secret": recovered,
        "is_exact_recovery": exact,
        "missing_shares": missing,
        "entropy_remaining_bits": entropy,
        "shares": shares,
        "true_curve": true_curve,
        "rival_curves": rival_curves,
        "summary": (
            f"Shamir ({len(active_pairs)}/{k} of {n}): Exact Lagrange recovery f(0)={recovered}."
            if exact
            else f"Shamir ({len(active_pairs)}/{k} of {n}): Need {missing} more share(s); 0 bits leaked ({entropy} bits entropy across 257 intercepts)."
        ),
    }


def evaluate_zkp_protocol(
    honest_prover: bool = True,
    rounds: int = 20,
    seed: int = 42,
) -> dict[str, Any]:
    r_count = max(1, min(40, int(rounds)))
    coloring = [0, 1, 2, 1, 2, 0] if honest_prover else [0, 1, 2, 1, 2, 2]
    rng = (int(seed) & 0xFFFFFFFF) or 1

    caught_round: int | None = None
    round_log: list[dict[str, Any]] = []
    last_edge_idx = 0
    last_perm = _PERMS[0]

    for r in range(1, r_count + 1):
        rng = _lcg_next(rng)
        perm_idx = rng % 6
        rng = _lcg_next(rng)
        edge_idx = rng % 9
        perm = _PERMS[perm_idx]
        u, v = _PRISM_EDGES[edge_idx]
        cu = perm[coloring[u]]
        cv = perm[coloring[v]]
        valid = cu != cv
        if not valid and caught_round is None:
            caught_round = r
        last_edge_idx = edge_idx
        last_perm = perm
        if len(round_log) < 12:
            round_log.append(
                {
                    "round": r,
                    "u": u,
                    "v": v,
                    "color_u": cu,
                    "color_v": cv,
                    "valid": valid,
                }
            )

    accepted = caught_round is None
    escape_prob = round(((8.0 / 9.0) ** r_count) * 100.0, 2)
    catch_prob = round(100.0 - escape_prob, 2)
    soundness_curve = [
        {"round": r, "escape_pct": round(((8.0 / 9.0) ** r) * 100.0, 2)}
        for r in range(1, 41)
    ]

    display_colors = [last_perm[c] for c in coloring]
    u_ch, v_ch = _PRISM_EDGES[last_edge_idx]

    return {
        "honest_prover": bool(honest_prover),
        "rounds": r_count,
        "accepted": accepted,
        "caught_round": caught_round,
        "escape_prob_pct": escape_prob,
        "catch_prob_pct": catch_prob,
        "leakage_bits": 0.0,
        "node_colors": display_colors,
        "challenge_edge": {"u": u_ch, "v": v_ch, "valid": display_colors[u_ch] != display_colors[v_ch]},
        "round_log": round_log,
        "soundness_curve": soundness_curve,
        "summary": (
            f"ZKP 3-Coloring ({r_count} rounds): "
            + (
                f"ACCEPTED (escape p={escape_prob}%, 0 bits leaked)."
                if accepted
                else f"CHEATER CAUGHT at Round {caught_round} (conflicting edge {u_ch}-{v_ch})."
            )
        ),
    }


def _simulate_lwe_trials(noise_sigma: float, seed: int) -> float:
    q_quarter = 24  # |e| <= 24 out of q=97 decodes cleanly; |e| > 24 wraps bit
    if noise_sigma <= 0.05:
        return 0.0
    rng = (int(seed) & 0xFFFFFFFF) or 1
    failures = 0
    trials = 24
    for _ in range(trials):
        rng = _lcg_next(rng)
        u1 = (rng + 0.5) / 4294967296.0
        rng = _lcg_next(rng)
        u2 = (rng + 0.5) / 4294967296.0
        err = _round_half_up(noise_sigma * 7.5 * (u1 + u2 - 1.0))
        if abs(err) > q_quarter:
            failures += 1
    return round((failures / trials) * 100.0, 1)


def evaluate_lwe_lattice(
    basis_mode: str = "good",
    noise_sigma: float = 1.4,
    seed: int = 42,
) -> dict[str, Any]:
    mode = "bad" if basis_mode == "bad" else "good"
    sig = max(0.0, min(6.0, float(noise_sigma)))

    if mode == "good":
        b1 = (4, 1)
        b2 = (1, 4)
    else:
        b1 = (7, 13)
        b2 = (8, 17)

    det = abs(b1[0] * b2[1] - b2[0] * b1[1])
    norm1 = math.hypot(b1[0], b1[1])
    norm2 = math.hypot(b2[0], b2[1])
    hadamard = round(det / (norm1 * norm2), 4)

    tx = round(5.0 + 0.85 * sig, 3)
    ty = round(5.0 - 0.65 * sig, 3)
    raw_det = b1[0] * b2[1] - b2[0] * b1[1]
    c1 = (b2[1] * tx - b2[0] * ty) / raw_det
    c2 = (-b1[1] * tx + b1[0] * ty) / raw_det
    rc1 = _round_half_up(c1)
    rc2 = _round_half_up(c2)
    hx = b1[0] * rc1 + b2[0] * rc2
    hy = b1[1] * rc1 + b2[1] * rc2
    babai_recovered = (hx == 5 and hy == 5)

    lattice_points: list[dict[str, int]] = []
    for i in range(-4, 6):
        for j in range(-4, 6):
            px = 4 * i + 1 * j
            py = 1 * i + 4 * j
            if -6 <= px <= 16 and -6 <= py <= 16:
                lattice_points.append({"x": px, "y": py})

    dec_err_pct = _simulate_lwe_trials(sig, seed)
    if sig <= 0.05:
        regime = "insecure_linear_break"
    elif dec_err_pct > 0.0:
        regime = "decryption_wrap_failure"
    else:
        regime = "goldilocks_secure"

    noise_curve = [
        {"sigma": round(step * 0.5, 1), "error_pct": _simulate_lwe_trials(step * 0.5, seed)}
        for step in range(0, 13)
    ]

    return {
        "basis_mode": mode,
        "noise_sigma": round(sig, 2),
        "basis_vectors": [{"x": b1[0], "y": b1[1]}, {"x": b2[0], "y": b2[1]}],
        "hadamard_ratio": hadamard,
        "true_point": {"x": 5, "y": 5},
        "target_point": {"x": tx, "y": ty},
        "babai_point": {"x": hx, "y": hy},
        "babai_recovered": babai_recovered,
        "decryption_error_pct": dec_err_pct,
        "regime": regime,
        "lattice_points": lattice_points,
        "noise_curve": noise_curve,
        "summary": (
            f"LWE ({mode} basis, H={hadamard:.3f}, σ={sig:.2f}): "
            f"Babai -> ({hx},{hy}) {'OK' if babai_recovered else 'MISSED'}; "
            f"bit wrap err={dec_err_pct}% ({regime})."
        ),
    }
