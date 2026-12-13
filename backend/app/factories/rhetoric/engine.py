"""Deterministic structural & stylometric helpers for Writing, Rhetoric & Argument Lab."""

from __future__ import annotations

import math
import re
from typing import Any


def evaluate_argument_structure(
    claim_present: bool = True,
    evidence_count: int = 2,
    warrant_present: bool = True,
    steelman_present: bool = True,
) -> dict[str, Any]:
    """Score Toulmin argument completeness (Claim, Grounding Evidence, Logical Warrant, Steelman Rebuttal)."""
    score = 0
    if claim_present:
        score += 25
    score += min(30, max(0, int(evidence_count)) * 15)
    if warrant_present:
        score += 25
    if steelman_present:
        score += 20
    strength = "Steelman-Resilient Case" if score >= 85 else "Unsupported Assertion" if score < 50 else "Developable Draft"
    return {
        "score": score,
        "strength": strength,
        "claim_present": bool(claim_present),
        "evidence_count": int(evidence_count),
        "warrant_present": bool(warrant_present),
        "steelman_present": bool(steelman_present),
    }


def analyze_prose_clarity(text: str = "") -> dict[str, Any]:
    """Measure filler word density and passive-voice/nominalization friction."""
    raw = text.strip()
    words = [w for w in re.findall(r"\b[\w']+\b", raw)]
    fillers = {"very", "really", "actually", "basically", "literally", "delve", "tapestry", "multifaceted", "paramount", "pivotal"}
    filler_hits = [w.lower() for w in words if w.lower() in fillers]
    total = max(1, len(words))
    density_pct = round((len(filler_hits) / total) * 100.0, 1)
    return {
        "word_count": len(words),
        "filler_count": len(filler_hits),
        "filler_density_pct": density_pct,
        "clean_score": max(0, min(100, round(100 - density_pct * 4.5))),
    }


def measure_sentence_rhythm(lengths: list[int] | None = None) -> dict[str, Any]:
    """Compute burstiness (standard deviation of sentence lengths) separating lively prose from flat cadence."""
    seq = [max(1, int(x)) for x in (lengths or [6, 24, 9, 17, 4, 28])]
    mean_len = sum(seq) / max(1, len(seq))
    var = sum((x - mean_len) ** 2 for x in seq) / max(1, len(seq))
    sd = math.sqrt(var)
    verdict = "Vibrant Human Cadence" if sd >= 5.5 else "Monotone Robotic Rhythm"
    return {
        "sentence_count": len(seq),
        "mean_words": round(mean_len, 1),
        "burstiness_sd": round(sd, 2),
        "verdict": verdict,
    }
