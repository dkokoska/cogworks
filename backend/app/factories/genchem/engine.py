"""Deterministic General & Physical Chemistry simulation engine (VSEPR, Phases, Equilibrium, Titration)."""

from __future__ import annotations

import math
from typing import Any

_VSEPR_MOLECULES: dict[str, dict[str, Any]] = {
    "h2o": {
        "id": "h2o",
        "formula": "H₂O",
        "name": "Water",
        "central": "O",
        "outer": "H",
        "bonding_pairs": 2,
        "lone_pairs": 2,
        "hybridization": "sp³",
        "electron_geometry": "Tetrahedral",
        "molecular_geometry": "Bent",
        "bond_angle": "104.5°",
        "polar": True,
        "dipole_note": "Two lone pairs compress the H–O–H angle to 104.5° so both O–H bond dipoles add strongly toward Oxygen.",
        "nodes": [
            {"label": "H", "angle_deg": 142.25, "dist": 68, "type": "atom", "charge": "δ+"},
            {"label": "H", "angle_deg": 37.75, "dist": 68, "type": "atom", "charge": "δ+"},
            {"label": "••", "angle_deg": -125, "dist": 46, "type": "lone_pair", "charge": "δ−"},
            {"label": "••", "angle_deg": -55, "dist": 46, "type": "lone_pair", "charge": "δ−"},
        ],
    },
    "co2": {
        "id": "co2",
        "formula": "CO₂",
        "name": "Carbon Dioxide",
        "central": "C",
        "outer": "O",
        "bonding_pairs": 2,
        "lone_pairs": 0,
        "hybridization": "sp",
        "electron_geometry": "Linear",
        "molecular_geometry": "Linear",
        "bond_angle": "180°",
        "polar": False,
        "dipole_note": "Even though each C=O bond is polar, exact 180° symmetry cancels both pulls cleanly to μ = 0.",
        "nodes": [
            {"label": "O", "angle_deg": 180, "dist": 76, "type": "double_atom", "charge": "δ−"},
            {"label": "O", "angle_deg": 0, "dist": 76, "type": "double_atom", "charge": "δ−"},
        ],
    },
    "nh3": {
        "id": "nh3",
        "formula": "NH₃",
        "name": "Ammonia",
        "central": "N",
        "outer": "H",
        "bonding_pairs": 3,
        "lone_pairs": 1,
        "hybridization": "sp³",
        "electron_geometry": "Tetrahedral",
        "molecular_geometry": "Trigonal Pyramidal",
        "bond_angle": "107°",
        "polar": True,
        "dipole_note": "Nitrogen's lone pair pushes all three N–H bonds downward like a tripod, summing to a clear upward dipole.",
        "nodes": [
            {"label": "••", "angle_deg": -90, "dist": 46, "type": "lone_pair", "charge": "δ−"},
            {"label": "H", "angle_deg": 148, "dist": 68, "type": "atom", "charge": "δ+"},
            {"label": "H", "angle_deg": 90, "dist": 62, "type": "atom", "charge": "δ+"},
            {"label": "H", "angle_deg": 32, "dist": 68, "type": "atom", "charge": "δ+"},
        ],
    },
    "ch4": {
        "id": "ch4",
        "formula": "CH₄",
        "name": "Methane",
        "central": "C",
        "outer": "H",
        "bonding_pairs": 4,
        "lone_pairs": 0,
        "hybridization": "sp³",
        "electron_geometry": "Tetrahedral",
        "molecular_geometry": "Tetrahedral",
        "bond_angle": "109.5°",
        "polar": False,
        "dipole_note": "Four identical hydrogens arranged symmetrically at 109.5° cancel completely (and C–H electronegativity difference is tiny).",
        "nodes": [
            {"label": "H", "angle_deg": -90, "dist": 70, "type": "atom", "charge": ""},
            {"label": "H", "angle_deg": 152, "dist": 70, "type": "atom", "charge": ""},
            {"label": "H", "angle_deg": 90, "dist": 60, "type": "atom", "charge": ""},
            {"label": "H", "angle_deg": 28, "dist": 70, "type": "atom", "charge": ""},
        ],
    },
    "bf3": {
        "id": "bf3",
        "formula": "BF₃",
        "name": "Boron Trifluoride",
        "central": "B",
        "outer": "F",
        "bonding_pairs": 3,
        "lone_pairs": 0,
        "hybridization": "sp²",
        "electron_geometry": "Trigonal Planar",
        "molecular_geometry": "Trigonal Planar",
        "bond_angle": "120°",
        "polar": False,
        "dipole_note": "Three identical B–F pulls spaced symmetrically at 120° in a flat plane sum to zero net polarity.",
        "nodes": [
            {"label": "F", "angle_deg": -90, "dist": 72, "type": "atom", "charge": "δ−"},
            {"label": "F", "angle_deg": 150, "dist": 72, "type": "atom", "charge": "δ−"},
            {"label": "F", "angle_deg": 30, "dist": 72, "type": "atom", "charge": "δ−"},
        ],
    },
    "so2": {
        "id": "so2",
        "formula": "SO₂",
        "name": "Sulfur Dioxide",
        "central": "S",
        "outer": "O",
        "bonding_pairs": 2,
        "lone_pairs": 1,
        "hybridization": "sp²",
        "electron_geometry": "Trigonal Planar",
        "molecular_geometry": "Bent",
        "bond_angle": "119°",
        "polar": True,
        "dipole_note": "One lone pair on Sulfur breaks linear symmetry (~119°), leaving a permanent molecular dipole.",
        "nodes": [
            {"label": "••", "angle_deg": -90, "dist": 46, "type": "lone_pair", "charge": ""},
            {"label": "O", "angle_deg": 148, "dist": 72, "type": "double_atom", "charge": "δ−"},
            {"label": "O", "angle_deg": 32, "dist": 72, "type": "double_atom", "charge": "δ−"},
        ],
    },
    "xef4": {
        "id": "xef4",
        "formula": "XeF₄",
        "name": "Xenon Tetrafluoride",
        "central": "Xe",
        "outer": "F",
        "bonding_pairs": 4,
        "lone_pairs": 2,
        "hybridization": "sp³d²",
        "electron_geometry": "Octahedral",
        "molecular_geometry": "Square Planar",
        "bond_angle": "90°",
        "polar": False,
        "dipole_note": "Two lone pairs sit 180° opposite above and below the ring while four Xe–F bonds cancel symmetrically in-plane.",
        "nodes": [
            {"label": "••", "angle_deg": -90, "dist": 48, "type": "lone_pair", "charge": ""},
            {"label": "••", "angle_deg": 90, "dist": 48, "type": "lone_pair", "charge": ""},
            {"label": "F", "angle_deg": -155, "dist": 74, "type": "atom", "charge": "δ−"},
            {"label": "F", "angle_deg": -25, "dist": 74, "type": "atom", "charge": "δ−"},
            {"label": "F", "angle_deg": 155, "dist": 74, "type": "atom", "charge": "δ−"},
            {"label": "F", "angle_deg": 25, "dist": 74, "type": "atom", "charge": "δ−"},
        ],
    },
    "sf6": {
        "id": "sf6",
        "formula": "SF₆",
        "name": "Sulfur Hexafluoride",
        "central": "S",
        "outer": "F",
        "bonding_pairs": 6,
        "lone_pairs": 0,
        "hybridization": "sp³d²",
        "electron_geometry": "Octahedral",
        "molecular_geometry": "Octahedral",
        "bond_angle": "90° / 180°",
        "polar": False,
        "dipole_note": "Six identical F atoms arranged along +X/−X, +Y/−Y, +Z/−Z axes cancel completely—zero net dipole.",
        "nodes": [
            {"label": "F", "angle_deg": -90, "dist": 74, "type": "atom", "charge": "δ−"},
            {"label": "F", "angle_deg": 90, "dist": 74, "type": "atom", "charge": "δ−"},
            {"label": "F", "angle_deg": -155, "dist": 68, "type": "atom", "charge": "δ−"},
            {"label": "F", "angle_deg": -25, "dist": 68, "type": "atom", "charge": "δ−"},
            {"label": "F", "angle_deg": 155, "dist": 68, "type": "atom", "charge": "δ−"},
            {"label": "F", "angle_deg": 25, "dist": 68, "type": "atom", "charge": "δ−"},
        ],
    },
}


def analyze_vsepr(molecule_id: str) -> dict[str, Any]:
    return _VSEPR_MOLECULES.get(molecule_id, _VSEPR_MOLECULES["h2o"])


def simulate_phase(substance: str = "water", temp_c: float = 25.0, pressure_atm: float = 1.0) -> dict[str, Any]:
    sub = "co2" if substance == "co2" else "water"
    p = max(0.005, min(260.0, float(pressure_atm)))
    t_k = max(50.0, float(temp_c) + 273.15)
    molar_vol_l = round((0.08206 * t_k) / p, 3)

    if sub == "water":
        tp_t, tp_p = 0.01, 0.006
        crit_t, crit_p = 374.0, 218.0
        # Boiling curve approximation T_boil(P) in C for water
        t_boil = 100.0 + 28.5 * math.log(max(0.006, p))
        t_melt = max(-22.0, -0.0075 * (p - 1.0))
        if temp_c >= crit_t and p >= crit_p:
            phase = "Supercritical Fluid"
            note = "Above 374°C & 218 atm, liquid and steam blur into a single dense supercritical solvent."
        elif p < tp_p:
            phase = "Solid (Ice)" if temp_c < (0.01 + 12.0 * math.log(p / tp_p)) else "Gas (Water Vapor)"
            note = "Below water's triple point (0.006 atm), ice sublimes straight to vapor without liquid!"
        elif temp_c < t_melt:
            phase = "Solid (Ice)"
            note = "Notice water's melting line tilts slightly LEFT: higher pressure actually favors denser liquid!"
        elif temp_c < t_boil:
            phase = "Liquid"
            note = f"Boiling point at {p:.2f} atm is ~{t_boil:.1f}°C—water remains cleanly liquid here."
        else:
            phase = "Gas (Steam)"
            note = f"Ambient {p:.2f} atm sits below vapor pressure at {temp_c:.1f}°C, so steam escapes freely."
    else:
        tp_t, tp_p = -56.6, 5.11
        crit_t, crit_p = 31.1, 72.8
        t_sub = -78.5 + 11.2 * math.log(max(0.01, p))
        t_boil = tp_t + 33.0 * math.log(max(5.11, p) / 5.11)
        t_melt = tp_t + 0.02 * (p - 5.11)
        if temp_c >= crit_t and p >= crit_p:
            phase = "Supercritical Fluid"
            note = "Supercritical CO₂: gas-like diffusion + liquid-like dissolving power used to decaffeinate coffee!"
        elif p < tp_p:
            phase = "Solid (Dry Ice)" if temp_c < t_sub else "Gas (CO₂)"
            note = f"At {p:.2f} atm (< 5.11 atm triple point), liquid CO₂ cannot exist—dry ice sublimes straight to gas near {t_sub:.1f}°C."
        elif temp_c < t_melt:
            phase = "Solid (Dry Ice)"
            note = "Under > 5.11 atm pressure, heating solid CO₂ crosses cleanly into a liquid phase."
        elif temp_c < t_boil:
            phase = "Liquid CO₂"
            note = "Pressurized liquid CO₂ (inside industrial cylinders & fire extinguishers)."
        else:
            phase = "Gas (CO₂)"
            note = "Gaseous CO₂ expanding freely."

    return {
        "substance": sub,
        "temp_c": round(float(temp_c), 1),
        "temp_k": round(t_k, 1),
        "pressure_atm": round(p, 3),
        "phase": phase,
        "triple_point": {"temp_c": tp_t, "pressure_atm": tp_p},
        "critical_point": {"temp_c": crit_t, "pressure_atm": crit_p},
        "ideal_molar_volume_l": molar_vol_l,
        "takeaway": note,
    }


_ACIDS: dict[str, dict[str, Any]] = {
    "hcl": {"name": "Hydrochloric Acid (HCl)", "strong": True, "pka": -7.0},
    "acetic": {"name": "Acetic Acid (CH₃COOH)", "strong": False, "pka": 4.76},
    "formic": {"name": "Formic Acid (HCOOH)", "strong": False, "pka": 3.75},
    "carbonic": {"name": "Carbonic Acid (H₂CO₃)", "strong": False, "pka": 6.35},
}


def _calc_titration_ph(acid_id: str, base_ml: float) -> float:
    """Compute realistic analytical pH for 25.0 mL of 0.10 M acid titrated with 0.10 M NaOH."""
    va = 25.0
    ca = 0.10
    cb = 0.10
    vb = max(0.0, min(50.0, float(base_ml)))
    total_v = va + vb
    na = va * ca
    nb = vb * cb
    acid = _ACIDS.get(acid_id, _ACIDS["acetic"])

    if acid["strong"]:
        diff = (na - nb) / total_v
        if diff > 1e-6:
            return max(0.7, -math.log10(diff))
        if diff < -1e-6:
            return min(13.3, 14.0 + math.log10(-diff))
        return 7.00

    pka = float(acid["pka"])
    ka = 10.0 ** (-pka)
    kb = 1e-14 / ka

    if vb <= 1e-6:
        h = (-ka + math.sqrt(ka * ka + 4.0 * ka * ca)) / 2.0
        return -math.log10(max(1e-12, h))
    if nb < na - 1e-5:
        # Buffer / weak-acid excess
        return pka + math.log10(max(1e-4, nb / (na - nb)))
    if abs(nb - na) <= 1e-5:
        c_conj = na / total_v
        oh = (-kb + math.sqrt(kb * kb + 4.0 * kb * c_conj)) / 2.0
        return 14.0 + math.log10(max(1e-12, oh))
    excess_oh = (nb - na) / total_v
    return min(13.3, 14.0 + math.log10(max(1e-12, excess_oh)))


def _indicator_visual(indicator_id: str, ph: float) -> tuple[str, str]:
    if indicator_id == "phenolphthalein":
        if ph < 8.2:
            return "#e2e8f0", "Colorless (pH < 8.2)"
        if ph < 9.8:
            return "#f472b6", "Faint Pink Transition"
        return "#ec4899", "Vivid Magenta (Basic)"
    if indicator_id == "bromothymol":
        if ph < 6.0:
            return "#facc15", "Yellow (Acidic)"
        if ph <= 7.6:
            return "#10b981", "Emerald Green (Neutral Zone)"
        return "#3b82f6", "Cobalt Blue (Basic)"
    # Universal indicator
    if ph < 3.5:
        return "#ef4444", "Red (Strong Acid)"
    if ph < 5.5:
        return "#f97316", "Orange (Weak Acid / Buffer)"
    if ph < 6.6:
        return "#eab308", "Gold (Mildly Acidic)"
    if ph <= 7.6:
        return "#10b981", "Green (Neutral)"
    if ph < 9.5:
        return "#06b6d4", "Teal (Weak Base)"
    return "#8b5cf6", "Violet (Strong Base)"


def simulate_titration(acid_id: str = "acetic", base_ml: float = 12.5, indicator_id: str = "universal") -> dict[str, Any]:
    acid = _ACIDS.get(acid_id, _ACIDS["acetic"])
    vb = max(0.0, min(50.0, float(base_ml)))
    ph = round(_calc_titration_ph(acid_id, vb), 2)
    eq_ph = round(_calc_titration_ph(acid_id, 25.0), 2)
    hex_color, color_label = _indicator_visual(indicator_id, ph)

    sample_vols = [0, 2, 5, 8, 10, 12.5, 16, 20, 22, 23.5, 24.5, 25.0, 25.5, 26.5, 28, 32, 38, 45, 50]
    curve = [{"ml": v, "ph": round(_calc_titration_ph(acid_id, v), 2)} for v in sample_vols]

    if acid["strong"]:
        zone = "Equivalence Point (pH 7.00)" if abs(vb - 25.0) < 0.3 else ("Pre-Equivalence Excess Acid" if vb < 25.0 else "Post-Equivalence Excess OH⁻")
        note = f"Strong acid {acid['name']} drops sharply through pH 7.00 at 25.0 mL—zero weak-acid buffer cushion."
    else:
        if abs(vb - 12.5) <= 1.0:
            zone = f"Half-Equivalence Buffer Peak (pH ≈ pKa {acid['pka']})"
            note = f"At ~12.5 mL, [HA] ≈ [A⁻]: pH hovers near pKa = {acid['pka']}, resisting added OH⁻ maximally!"
        elif abs(vb - 25.0) <= 0.4:
            zone = f"Weak-Acid Equivalence Point (pH {eq_ph})"
            note = f"At 25.0 mL, conjugate base A⁻ hydrolyzes water slightly—landing equivalence above 7 at pH {eq_ph}."
        elif vb < 25.0:
            zone = "Buffer Region"
            note = "HA and A⁻ coexist in equilibrium, cushioning large swings in pH."
        else:
            zone = "Excess Strong Base (NaOH)"
            note = "All acid is consumed; excess free OH⁻ pins pH high."

    return {
        "acid_id": acid_id if acid_id in _ACIDS else "acetic",
        "acid_name": acid["name"],
        "pka": acid["pka"],
        "base_ml": round(vb, 1),
        "ph": ph,
        "equivalence_ml": 25.0,
        "equivalence_ph": eq_ph,
        "zone": zone,
        "indicator_id": indicator_id,
        "indicator_color": hex_color,
        "indicator_label": color_label,
        "curve": curve,
        "takeaway": note,
    }


def simulate_equilibrium(
    reaction_id: str = "haber",
    temp_c: float = 400.0,
    pressure_atm: float = 150.0,
    add_reactant: bool = False,
) -> dict[str, Any]:
    rxn = "no2_dimer" if reaction_id == "no2_dimer" else "haber"
    t_k = max(220.0, float(temp_c) + 273.15)
    p = max(0.5, min(300.0, float(pressure_atm)))

    if rxn == "haber":
        # Exothermic N2 + 3H2 <-> 2NH3 (4 gas -> 2 gas)
        eq_title = "N₂(g) + 3H₂(g) ⇌ 2NH₃(g) (ΔH = −92 kJ/mol)"
        k_eq = 0.05 * math.exp(4200.0 * (1.0 / t_k - 1.0 / 673.15))
        p_factor = min(3.2, (p / 100.0) ** 0.35)
        react_boost = 0.14 if add_reactant else 0.0
        yield_pct = max(4.0, min(92.0, round(100.0 * (k_eq * p_factor) / (0.18 + k_eq * p_factor) + (react_boost * 45.0), 1)))
        q_val = round(k_eq * (0.45 if add_reactant else 1.0), 4)
        shift = "Forward → Making NH₃" if add_reactant or p > 120 or temp_c < 380 else ("Reverse ← Breaking NH₃" if temp_c > 520 else "Dynamic Equilibrium")
        note = "Cooling & high pressure drive N₂ + 3H₂ → 2NH₃ because the reaction is exothermic and shrinks 4 gas moles to 2."
    else:
        # Exothermic 2NO2 (brown) <-> N2O4 (colorless) (2 gas -> 1 gas)
        eq_title = "2NO₂(g, Brown) ⇌ N₂O₄(g, Colorless) (ΔH = −57 kJ/mol)"
        k_eq = 0.45 * math.exp(2800.0 * (1.0 / t_k - 1.0 / 298.15))
        p_factor = min(3.0, (p / 5.0) ** 0.25)
        yield_pct = max(5.0, min(95.0, round(100.0 * (k_eq * p_factor) / (0.45 + k_eq * p_factor) + (8.0 if add_reactant else 0.0), 1)))
        q_val = round(k_eq * (0.5 if add_reactant else 1.0), 4)
        shift = "Forward → Colorless N₂O₄" if add_reactant or temp_c < 15 or p > 10 else ("Reverse ← Deep Brown NO₂" if temp_c > 60 else "Balanced Mixture")
        note = "Chilling an NO₂ flask turns brown gas clear (more N₂O₄); warming drives endothermic breakdown back to brown NO₂!"

    return {
        "reaction_id": rxn,
        "equation": eq_title,
        "temp_c": round(float(temp_c), 1),
        "pressure_atm": round(p, 1),
        "k_eq": round(k_eq, 4),
        "q_val": q_val,
        "yield_pct": yield_pct,
        "shift": shift,
        "takeaway": note,
    }
