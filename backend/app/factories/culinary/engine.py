"""Deterministic Kitchen & Flavor Chemistry simulator engine (Maillard, Emulsions, RDKit Flavors)."""

from __future__ import annotations

import math
from typing import Any

from app.factories.culinary.data import CULINARY_FLAVOR_PRESETS
from app.factories.orgo.chemistry import analyze_smiles


def simulate_maillard(
    temp_c: float = 175.0,
    moisture_pct: float = 18.0,
    ph: float = 6.2,
    minutes: float = 4.0,
) -> dict[str, Any]:
    t = max(80.0, min(250.0, float(temp_c)))
    m = max(0.0, min(95.0, float(moisture_pct)))
    ph_v = max(3.5, min(9.5, float(ph)))
    mins = max(0.5, min(20.0, float(minutes)))

    # Steam lock: wet food pins effective surface temp close to 100C unless pan energy dries it
    steam_penalty = max(0.05, 1.0 - (m / 85.0))
    effective_temp = 100.0 + max(0.0, t - 100.0) * steam_penalty

    # Maillard ramps strongly above ~135C and accelerates sharply at alkaline pH (>7)
    temp_drive = max(0.0, (effective_temp - 125.0) / 55.0)
    ph_boost = 0.65 + max(0.0, (ph_v - 5.0)) * 0.28
    time_factor = min(1.8, (mins / 4.0) ** 0.65)
    maillard_score = round(min(100.0, max(0.0, 62.0 * (temp_drive ** 1.15) * ph_boost * time_factor)), 1)

    # Caramelization takes off higher (~160C+)
    caramel_drive = max(0.0, (effective_temp - 152.0) / 52.0)
    caramel_score = round(min(100.0, max(0.0, 75.0 * (caramel_drive ** 1.25) * time_factor)), 1)

    char_risk = round(min(100.0, max(0.0, ((effective_temp - 188.0) * 1.9 + max(0.0, mins - 6.0) * 4.5))), 1)

    # Compute visual crust RGB preview (pale beige -> golden -> deep mahogany -> charred espresso)
    browning_level = min(1.0, (maillard_score * 0.75 + caramel_score * 0.35 + char_risk * 0.5) / 100.0)
    r_col = int(round(232 - browning_level * 185))
    g_col = int(round(205 - browning_level * 172))
    b_col = int(round(162 - browning_level * 145))
    crust_hex = f"#{max(20, r_col):02x}{max(15, g_col):02x}{max(12, b_col):02x}"

    if m >= 55.0:
        status = "Steam-Locked (~100°C Stall)"
        note = f"Surface moisture ({m:.0f}%) holds surface near {effective_temp:.0f}°C—pan heat boils water instead of browning!"
    elif char_risk >= 55.0:
        status = "Scorching / High Char Risk"
        note = "Effective surface heat is surging past 195°C—bitter pyrolysis will quickly overpower roasted pyrazines."
    elif maillard_score >= 55.0:
        status = "Rich Golden–Mahogany Maillard Zone"
        note = f"Dry surface ({m:.0f}% H₂O) + pH {ph_v:.1f} hits sweet spot ({effective_temp:.0f}°C): pyrazines & nutty furans surging!"
    else:
        status = "Warming / Gentle Browning"
        note = "Increase pan temp (>150°C), dry surface, or add a tiny pinch of baking soda to accelerate browning."

    compounds = [
        {"name": "Savory Pyrazines (Roasted)", "level": round(maillard_score * 0.95, 1)},
        {"name": "Caramel Furans & Maltol", "level": round((maillard_score * 0.4 + caramel_score * 0.6), 1)},
        {"name": "Bitter Char Polymers", "level": round(char_risk, 1)},
    ]

    return {
        "temp_c": round(t, 1),
        "moisture_pct": round(m, 1),
        "ph": round(ph_v, 1),
        "minutes": round(mins, 1),
        "effective_surface_c": round(effective_temp, 1),
        "maillard_score": maillard_score,
        "caramel_score": caramel_score,
        "char_risk": char_risk,
        "crust_hex": crust_hex,
        "status": status,
        "compounds": compounds,
        "takeaway": note,
    }


def simulate_emulsion(
    oil_pct: float = 70.0,
    emulsifier_level: float = 70.0,
    shear_energy: float = 80.0,
) -> dict[str, Any]:
    oil = max(10.0, min(90.0, float(oil_pct)))
    emul = max(0.0, min(100.0, float(emulsifier_level)))
    shear = max(5.0, min(100.0, float(shear_energy)))

    # Droplet radius (um): high shear + adequate emulsifier shrinks droplets tiny
    droplet_um = round(max(1.2, min(48.0, (42.0 * (105.0 - shear) / 100.0) * (1.25 - 0.85 * (emul / 100.0)))), 1)
    stability_raw = (emul * 0.62 + shear * 0.42) - max(0.0, oil - 76.0) * 2.2 - (22.0 if emul < 15 else 0.0)
    stability = round(max(5.0, min(99.0, stability_raw)), 1)
    viscosity = round(min(98.0, max(8.0, (oil * 0.72) + (100.0 - droplet_um * 1.4) * 0.35)), 1)

    if stability >= 68.0 and droplet_um <= 14.0:
        state = "Silky & Stable Emulsion"
        rescue = "Micro-droplets coated tightly by lecithin—thick, glossy texture that resists weeping."
    elif stability >= 40.0:
        state = "Borderline / Coarse Emulsion"
        rescue = "Add more vigorous whisk shear or extra egg-yolk/mustard emulsifier to shrink droplet diameter."
    else:
        state = "Broken / Phase-Separated"
        rescue = "Droplets coalesced cleanly! Rescue by starting with 1 tsp warm water in a clean bowl and slowly whisking the broken sauce in."

    # Generate 18 deterministic SVG droplet points inside [20..260] x [20..120]
    droplets: list[dict[str, float]] = []
    for i in range(18):
        angle = i * 2.39996  # golden angle
        dist = 18 + (i % 5) * 18
        cx = round(140 + math.cos(angle) * dist * 1.4, 1)
        cy = round(70 + math.sin(angle) * dist * 0.6, 1)
        r = round(max(2.5, min(20.0, droplet_um * (0.38 if state != "Broken / Phase-Separated" else 0.55) * (0.85 + 0.3 * (i % 3)))), 1)
        droplets.append({"cx": cx, "cy": cy, "r": r})

    return {
        "oil_pct": round(oil, 1),
        "emulsifier_level": round(emul, 1),
        "shear_energy": round(shear, 1),
        "droplet_um": droplet_um,
        "stability_pct": stability,
        "viscosity_score": viscosity,
        "state": state,
        "droplets": droplets,
        "takeaway": rescue,
    }


def analyze_flavor_molecule(smiles: str) -> dict[str, Any]:
    base = analyze_smiles(smiles)
    clogp = float(base["clogp"])
    mw = float(base["mw"])
    canon = base.get("canonical_smiles") or ""
    matched = next((p for p in CULINARY_FLAVOR_PRESETS if p["smiles"] == canon or p["smiles"] == smiles.strip()), None)

    solubility = "Oil / Fat-Loving (Bloom in Butter or Olive Oil)" if clogp >= 1.5 else "Water-Friendly (Dissolves Cleanly in Broth/Acid)"
    volatility = "Highly Volatile Aroma (Top-Note Scent)" if mw <= 185.0 else "Anchored / Slow-Release Lingering Flavor"

    return {
        **base,
        "smiles": canon,
        "preset_name": matched["name"] if matched else "Custom Flavor Molecule",
        "receptor": matched["receptor"] if matched else "Olfactory / Gustatory Target",
        "pairings": matched["pairings"] if matched else "Pair according to fat vs water solubility.",
        "culinary_note": matched["note"] if matched else f"{solubility} · {volatility}.",
        "solubility_profile": solubility,
        "volatility_profile": volatility,
    }
