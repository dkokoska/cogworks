"""Deterministic 2x2 matrix geometry and dot/projection math helpers for Visual Linear Algebra."""

from __future__ import annotations

import math
from typing import Any


def analyze_matrix_2x2(a: float, b: float, c: float, d: float) -> dict[str, Any]:
    """Compute determinant, trace, rank, singular status, and real eigenvalues of [[a, b], [c, d]]."""
    det = round(a * d - b * c, 4)
    trace = round(a + d, 4)
    disc = trace * trace - 4.0 * det
    real_eigenvalues: list[float] = []
    if disc >= 0:
        sq = math.sqrt(disc)
        real_eigenvalues = [round((trace + sq) / 2.0, 4), round((trace - sq) / 2.0, 4)]

    singular = abs(det) < 1e-4
    col1_zero = abs(a) < 1e-5 and abs(c) < 1e-5
    col2_zero = abs(b) < 1e-5 and abs(d) < 1e-5
    if not singular:
        rank = 2
    elif col1_zero and col2_zero:
        rank = 0
    else:
        rank = 1

    orientation = "zero-area collapse" if singular else ("orientation-flipped (mirror)" if det < 0 else "orientation-preserved")

    return {
        "matrix": [[round(a, 4), round(b, 4)], [round(c, 4), round(d, 4)]],
        "i_hat": [round(a, 4), round(c, 4)],
        "j_hat": [round(b, 4), round(d, 4)],
        "det": det,
        "trace": trace,
        "rank": rank,
        "is_singular": singular,
        "orientation": orientation,
        "has_real_eigenvalues": disc >= 0,
        "real_eigenvalues": real_eigenvalues,
    }


def analyze_dot_projection(ax: float, ay: float, bx: float, by: float) -> dict[str, Any]:
    """Compute dot product, norms, cosine similarity, angle degrees, and projection of a onto b."""
    dot = round(ax * bx + ay * by, 4)
    norm_a = math.hypot(ax, ay)
    norm_b = math.hypot(bx, by)
    denom = norm_a * norm_b
    if denom < 1e-6:
        cos_sim = 0.0
        angle_deg = 90.0
    else:
        cos_sim = max(-1.0, min(1.0, dot / denom))
        angle_deg = math.degrees(math.acos(cos_sim))

    b_sq = bx * bx + by * by
    scale = dot / b_sq if b_sq > 1e-6 else 0.0
    proj = [round(scale * bx, 4), round(scale * by, 4)]

    return {
        "a": [round(ax, 4), round(ay, 4)],
        "b": [round(bx, 4), round(by, 4)],
        "dot": dot,
        "norm_a": round(norm_a, 4),
        "norm_b": round(norm_b, 4),
        "cosine_similarity": round(cos_sim, 4),
        "angle_deg": round(angle_deg, 2),
        "proj_a_on_b": proj,
        "orthogonal": abs(dot) < 1e-3 and denom >= 1e-6,
    }
