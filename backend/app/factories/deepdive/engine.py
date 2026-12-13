"""Exact mpmath computations for the Riemann Hypothesis interactive visualizer."""

from __future__ import annotations

import math
from typing import Any

import mpmath

# First 30 imaginary parts gamma_k of non-trivial zeros rho_k = 1/2 + i * gamma_k
KNOWN_RIEMANN_ZEROS = [
    14.134725142,
    21.022039639,
    25.010857580,
    30.424876126,
    32.935061588,
    37.586178159,
    40.918719012,
    43.327073281,
    48.005150881,
    49.773832478,
    52.970321478,
    56.446247697,
    59.347044003,
    60.831778525,
    65.112544048,
    67.079810529,
    69.546401711,
    72.067157674,
    75.704690699,
    77.144840069,
    79.337375020,
    82.910380854,
    84.735492981,
    87.425274613,
    88.809111208,
    92.491899271,
    94.651344041,
    95.870634228,
    98.831194218,
    101.317851006,
]

_MOBIUS_1_TO_10 = {1: 1, 2: -1, 3: -1, 4: 0, 5: -1, 6: 1, 7: -1, 8: 0, 9: 0, 10: 1}


def analyze_riemann_zeta(
    t_min: float = 0.0,
    t_max: float = 50.0,
    sigma: float = 0.5,
    samples: int = 180,
) -> dict[str, Any]:
    """Compute exact |zeta(sigma + i*t)| and Riemann-Siegel Z(t) along a vertical critical-strip slice."""
    t_lo = max(0.0, min(95.0, float(t_min)))
    t_hi = max(t_lo + 5.0, min(105.0, float(t_max)))
    sig = max(0.1, min(0.9, float(sigma)))
    n_pts = max(60, min(280, int(samples)))

    mpmath.mp.dps = 15
    points: list[dict[str, float]] = []
    min_mag = float("inf")
    min_t = t_lo

    step = (t_hi - t_lo) / (n_pts - 1)
    is_critical = abs(sig - 0.5) < 0.015

    for idx in range(n_pts):
        t = t_lo + idx * step
        z_val = mpmath.zeta(mpmath.mpc(sig, t))
        mag = float(abs(z_val))
        re_v = float(mpmath.re(z_val))
        im_v = float(mpmath.im(z_val))
        siegel_z = float(mpmath.siegelz(t)) if is_critical else mag
        if t >= 10.0 and mag < min_mag:
            min_mag = mag
            min_t = t
        points.append(
            {
                "t": round(t, 4),
                "mag": round(mag, 5),
                "re": round(re_v, 5),
                "im": round(im_v, 5),
                "siegel_z": round(siegel_z, 5),
            }
        )

    zeros_in_window = [round(g, 4) for g in KNOWN_RIEMANN_ZEROS if t_lo <= g <= t_hi]
    first_zero_mag = (
        float(abs(mpmath.zeta(mpmath.mpc(sig, zeros_in_window[0]))))
        if zeros_in_window
        else (0.0 if min_mag == float("inf") else min_mag)
    )

    return {
        "t_min": round(t_lo, 2),
        "t_max": round(t_hi, 2),
        "sigma": round(sig, 3),
        "on_critical_line": is_critical,
        "zeros_in_window": zeros_in_window,
        "zero_count": len(zeros_in_window),
        "min_magnitude": round(0.0 if min_mag == float("inf") else min_mag, 5),
        "min_magnitude_t": round(min_t, 4),
        "first_zero_magnitude": round(first_zero_mag, 5),
        "points": points,
    }


def _sieve_primes(limit: int) -> list[int]:
    if limit < 2:
        return []
    is_prime = [True] * (limit + 1)
    is_prime[0] = is_prime[1] = False
    for p in range(2, int(math.isqrt(limit)) + 1):
        if is_prime[p]:
            for mult in range(p * p, limit + 1, p):
                is_prime[mult] = False
    return [i for i, flag in enumerate(is_prime) if flag]


def _riemann_r_smooth(x: float) -> float:
    """Riemann's smooth prime-counting R(x) = sum_{n>=1} mu(n)/n * Li(x^(1/n))."""
    total = 0.0
    for n, mu in _MOBIUS_1_TO_10.items():
        if mu == 0:
            continue
        root_x = x ** (1.0 / n)
        if root_x <= 1.05:
            break
        total += (mu / n) * float(mpmath.re(mpmath.li(root_x)))
    return total


def analyze_prime_staircase(x_max: int = 100, num_zeros: int = 10) -> dict[str, Any]:
    """Compare exact prime staircase pi(x) against x/ln(x), Li(x), and Riemann's zero-wave sum."""
    limit = max(20, min(240, int(x_max)))
    k_zeros = max(0, min(len(KNOWN_RIEMANN_ZEROS), int(num_zeros)))

    mpmath.mp.dps = 15
    primes = _sieve_primes(limit)
    prime_set = set(primes)
    zeros_used = KNOWN_RIEMANN_ZEROS[:k_zeros]

    # Sample integers from 2..limit (or stride 2 above 140 to stay crisp & lightweight)
    step = 1 if limit <= 150 else 2
    xs = list(range(2, limit + 1, step))
    if xs[-1] != limit:
        xs.append(limit)

    series: list[dict[str, float]] = []
    pi_running = 0
    cursor = 0
    max_li_err = 0.0
    max_wave_err = 0.0

    for x in xs:
        while cursor <= x:
            if cursor in prime_set:
                pi_running += 1
            cursor += 1

        ln_x = math.log(x)
        x_over_lnx = x / ln_x
        li_x = float(mpmath.re(mpmath.li(x)))
        r_smooth = _riemann_r_smooth(float(x))

        # Fast leading-order Riemann zero interference wave over J(x)
        wave_correction = 0.0
        if k_zeros > 0 and x >= 3:
            sqrt_x = math.sqrt(x)
            for gamma in zeros_used:
                amp = (2.0 * sqrt_x) / (ln_x * math.hypot(0.5, gamma))
                phase = gamma * ln_x - math.atan2(gamma, 0.5)
                wave_correction -= amp * math.cos(phase)

        riemann_wave = max(0.0, r_smooth + wave_correction)
        max_li_err = max(max_li_err, abs(li_x - pi_running))
        max_wave_err = max(max_wave_err, abs(riemann_wave - pi_running))

        series.append(
            {
                "x": float(x),
                "pi_x": float(pi_running),
                "x_over_lnx": round(x_over_lnx, 3),
                "li_x": round(li_x, 3),
                "riemann_wave": round(riemann_wave, 3),
            }
        )

    final_pi = len(primes)
    return {
        "x_max": limit,
        "num_zeros": k_zeros,
        "prime_count": final_pi,
        "primes": primes[:50],
        "max_li_error": round(max_li_err, 3),
        "max_wave_error": round(max_wave_err, 3),
        "rh_bound_at_max": round(math.sqrt(limit) * math.log(limit), 3),
        "series": series,
    }
