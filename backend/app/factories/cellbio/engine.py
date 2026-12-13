"""Deterministic simulation helpers for Cell Biology & Genetics."""

from __future__ import annotations

from typing import Any


def simulate_osmosis(inside_solute_m: float = 0.3, outside_solute_m: float = 0.3) -> dict[str, Any]:
    """Compare intracellular vs extracellular tonicity and water flux direction."""
    cin = max(0.0, min(2.0, float(inside_solute_m)))
    cout = max(0.0, min(2.0, float(outside_solute_m)))
    diff = cout - cin
    if abs(diff) <= 0.04:
        tonicity = "Isotonic Equilibrium"
        water_net = "Balanced Two-Way Exchange"
        cell_state = "Normal Smooth Disc"
    elif diff > 0.04:
        tonicity = "Hypertonic Outside (Salty)"
        water_net = "Net Water Exits Cell (Outward)"
        cell_state = "Shrinking / Crenated"
    else:
        tonicity = "Hypotonic Outside (Pure Water)"
        water_net = "Net Water Rushes Into Cell (Inward)"
        cell_state = "Swelling / Lysis Risk"

    return {
        "inside_solute_m": round(cin, 2),
        "outside_solute_m": round(cout, 2),
        "tonicity": tonicity,
        "water_direction": water_net,
        "cell_state": cell_state,
    }


def analyze_punnett(parent1: str = "Aa", parent2: str = "Aa") -> dict[str, Any]:
    """Compute exact 2x2 Mendelian genotype & phenotype ratios from parent genotypes."""
    p1 = (parent1.strip() + "AA")[:2]
    p2 = (parent2.strip() + "AA")[:2]
    grid = []
    counts: dict[str, int] = {}
    for a1 in p1:
        row = []
        for a2 in p2:
            pair = "".join(sorted([a1, a2], key=lambda ch: (ch.lower(), ch.isupper() is False)))
            row.append(pair)
            counts[pair] = counts.get(pair, 0) + 1
        grid.append(row)

    dominant_pct = round(
        (sum(v for k, v in counts.items() if any(ch.isupper() for ch in k)) / 4.0) * 100.0, 1
    )
    return {
        "parent1": p1,
        "parent2": p2,
        "grid": grid,
        "genotype_counts": counts,
        "dominant_phenotype_pct": dominant_pct,
        "recessive_phenotype_pct": round(100.0 - dominant_pct, 1),
    }


def analyze_respiration_atp(oxygen_present: bool = True, glucose_moles: int = 1) -> dict[str, Any]:
    """Contrast aerobic cellular respiration (~32 ATP) vs anaerobic fermentation (2 ATP)."""
    moles = max(1, min(10, int(glucose_moles)))
    atp_per_glucose = 32 if oxygen_present else 2
    return {
        "oxygen_present": bool(oxygen_present),
        "pathway": "Aerobic (Glycolysis + Citric Acid + ETC)" if oxygen_present else "Anaerobic (Glycolysis + Fermentation)",
        "glucose_moles": moles,
        "atp_per_glucose": atp_per_glucose,
        "total_atp": moles * atp_per_glucose,
        "electron_acceptor": "Oxygen (O₂ -> H₂O)" if oxygen_present else "Pyruvate (-> Lactate / Ethanol)",
    }
