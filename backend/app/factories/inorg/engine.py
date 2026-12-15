"""Interactive calculation engines for Inorganic, Symmetry & Organometallic Chemistry (inorg)."""

from __future__ import annotations

import math
from typing import Any


SYMMETRY_MOLECULES: dict[str, dict[str, Any]] = {
    "h2o": {
        "name": "Water (H₂O)",
        "formula": "H2O",
        "point_group": "C2v",
        "order_h": 4,
        "elements": ["E", "C2(z)", "sigma_v(xz)", "sigma_v'(yz)"],
        "has_inversion": False,
        "is_polar": True,
        "is_chiral": False,
        "mutual_exclusion": False,
        "ir_active_modes": "3 (2 A1 + 1 B2) — ALL 3 stretches & bend are IR active",
        "raman_active_modes": "3 (2 A1 + 1 B2) — ALL 3 overlap in both IR and Raman",
        "flow_path": ["Non-linear", "Principal C2 axis", "No perp C2s", "2 sigma_v planes -> C2v"],
        "character_table": {
            "classes": ["E", "C2", "sigma_v(xz)", "sigma_v'(yz)"],
            "rows": [
                {"irrep": "A1", "values": [1, 1, 1, 1], "linear": "z", "quadratic": "x^2, y^2, z^2"},
                {"irrep": "A2", "values": [1, 1, -1, -1], "linear": "Rz", "quadratic": "xy"},
                {"irrep": "B1", "values": [1, -1, 1, -1], "linear": "x, Ry", "quadratic": "xz"},
                {"irrep": "B2", "values": [1, -1, -1, 1], "linear": "y, Rx", "quadratic": "yz"},
            ],
        },
        "note": "No inversion center -> Mutual Exclusion does NOT apply; symmetric + antisymmetric stretches appear in both IR and Raman.",
    },
    "nh3": {
        "name": "Ammonia (NH₃)",
        "formula": "NH3",
        "point_group": "C3v",
        "order_h": 6,
        "elements": ["E", "2 C3(z)", "3 sigma_v"],
        "has_inversion": False,
        "is_polar": True,
        "is_chiral": False,
        "mutual_exclusion": False,
        "ir_active_modes": "4 (2 A1 + 2 E) — all 6 vibrations grouped into 4 bands",
        "raman_active_modes": "4 (2 A1 + 2 E) — complete IR/Raman overlap",
        "flow_path": ["Pyramidal C3", "No perp C2s", "3 vertical sigma_v planes -> C3v"],
        "character_table": {
            "classes": ["E", "2 C3", "3 sigma_v"],
            "rows": [
                {"irrep": "A1", "values": [1, 1, 1], "linear": "z", "quadratic": "x^2+y^2, z^2"},
                {"irrep": "A2", "values": [1, 1, -1], "linear": "Rz", "quadratic": "-"},
                {"irrep": "E", "values": [2, -1, 0], "linear": "(x, y), (Rx, Ry)", "quadratic": "(x^2-y^2, xy), (xz, yz)"},
            ],
        },
        "note": "Polar C3v pyramid keeps z along C3, allowing a permanent 1.47 D dipole moment along the unique symmetry axis.",
    },
    "bf3": {
        "name": "Boron Trifluoride (BF₃)",
        "formula": "BF3",
        "point_group": "D3h",
        "order_h": 12,
        "elements": ["E", "2 C3", "3 C2'", "sigma_h", "2 S3", "3 sigma_v"],
        "has_inversion": False,
        "is_polar": False,
        "is_chiral": False,
        "mutual_exclusion": False,
        "ir_active_modes": "3 (A2'' out-of-plane + 2 E' in-plane)",
        "raman_active_modes": "3 (A1' symmetric stretch + 2 E' in-plane)",
        "flow_path": ["Trigonal planar C3", "3 perp C2 axes -> D3", "sigma_h horizontal plane -> D3h"],
        "character_table": {
            "classes": ["E", "2 C3", "3 C2", "sigma_h", "2 S3", "3 sigma_v"],
            "rows": [
                {"irrep": "A1'", "values": [1, 1, 1, 1, 1, 1], "linear": "-", "quadratic": "x^2+y^2, z^2"},
                {"irrep": "A2''", "values": [1, 1, -1, -1, -1, 1], "linear": "z", "quadratic": "-"},
                {"irrep": "E'", "values": [2, -1, 0, 2, -1, 0], "linear": "(x, y)", "quadratic": "(x^2-y^2, xy)"},
                {"irrep": "E''", "values": [2, -1, 0, -2, 1, 0], "linear": "(Rx, Ry)", "quadratic": "(xz, yz)"},
            ],
        },
        "note": "Note D3h lacks an inversion center i! Thus E' modes appear in BOTH IR and Raman, whereas symmetric stretch A1' is strictly Raman-only.",
    },
    "xef4": {
        "name": "Xenon Tetrafluoride (XeF₄)",
        "formula": "XeF4",
        "point_group": "D4h",
        "order_h": 16,
        "elements": ["E", "2 C4", "C2", "2 C2'", "2 C2''", "i", "2 S4", "sigma_h", "2 sigma_v", "2 sigma_d"],
        "has_inversion": True,
        "is_polar": False,
        "is_chiral": False,
        "mutual_exclusion": True,
        "ir_active_modes": "3 ungerade modes (A2u + 2 Eu)",
        "raman_active_modes": "3 gerade modes (A1g + B1g + B2g) — ZERO IR overlap!",
        "flow_path": ["Square planar C4", "4 perp C2s -> D4", "sigma_h + inversion i -> D4h"],
        "character_table": {
            "classes": ["E", "2 C4", "C2", "2 C2'", "2 C2''", "i", "2 S4", "sigma_h"],
            "rows": [
                {"irrep": "A1g", "values": [1, 1, 1, 1, 1, 1, 1, 1], "linear": "-", "quadratic": "x^2+y^2, z^2"},
                {"irrep": "B1g", "values": [1, -1, 1, 1, -1, 1, -1, 1], "linear": "-", "quadratic": "x^2-y^2"},
                {"irrep": "B2g", "values": [1, -1, 1, -1, 1, 1, -1, 1], "linear": "-", "quadratic": "xy"},
                {"irrep": "A2u", "values": [1, 1, 1, -1, -1, -1, -1, -1], "linear": "z", "quadratic": "-"},
                {"irrep": "Eu", "values": [2, 0, -2, 0, 0, -2, 0, -2], "linear": "(x, y)", "quadratic": "-"},
            ],
        },
        "note": "Square-planar D4h has inversion center i -> strict Rule of Mutual Exclusion separates IR (u) and Raman (g) bands completely.",
    },
    "ch4": {
        "name": "Methane (CH₄)",
        "formula": "CH4",
        "point_group": "Td",
        "order_h": 24,
        "elements": ["E", "8 C3", "3 C2", "6 S4", "6 sigma_d"],
        "has_inversion": False,
        "is_polar": False,
        "is_chiral": False,
        "mutual_exclusion": False,
        "ir_active_modes": "2 triply degenerate T2 bands",
        "raman_active_modes": "4 bands (A1 + E + 2 T2) — T2 overlaps!",
        "flow_path": ["Cubic group (4 C3 axes)", "No inversion i", "6 sigma_d planes -> Td"],
        "character_table": {
            "classes": ["E", "8 C3", "3 C2", "6 S4", "6 sigma_d"],
            "rows": [
                {"irrep": "A1", "values": [1, 1, 1, 1, 1], "linear": "-", "quadratic": "x^2+y^2+z^2"},
                {"irrep": "E", "values": [2, -1, 2, 0, 0], "linear": "-", "quadratic": "(2z^2-x^2-y^2, x^2-y^2)"},
                {"irrep": "T1", "values": [3, 0, -1, 1, -1], "linear": "(Rx, Ry, Rz)", "quadratic": "-"},
                {"irrep": "T2", "values": [3, 0, -1, -1, 1], "linear": "(x, y, z)", "quadratic": "(xy, xz, yz)"},
            ],
        },
        "note": "High cubic symmetry Td lacks i! Notice how T2 carries BOTH (x,y,z) and (xy,xz,yz) -> intense overlap, AND non-centrosymmetric tetrahedral metal ions show bright d-d bands!",
    },
    "sf6": {
        "name": "Sulfur Hexafluoride (SF₆)",
        "formula": "SF6",
        "point_group": "Oh",
        "order_h": 48,
        "elements": ["E", "8 C3", "6 C2", "6 C4", "3 C2(=C4^2)", "i", "6 S4", "8 S6", "3 sigma_h", "6 sigma_d"],
        "has_inversion": True,
        "is_polar": False,
        "is_chiral": False,
        "mutual_exclusion": True,
        "ir_active_modes": "2 T1u modes ONLY",
        "raman_active_modes": "3 gerade modes (A1g + Eg + T2g) — zero IR overlap!",
        "flow_path": ["Cubic group (4 C3 + 3 C4)", "Inversion center i -> Oh"],
        "character_table": {
            "classes": ["E", "8 C3", "6 C2", "6 C4", "3 C2", "i", "6 S4", "8 S6", "3 sigma_h", "6 sigma_d"],
            "rows": [
                {"irrep": "A1g", "values": [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], "linear": "-", "quadratic": "x^2+y^2+z^2"},
                {"irrep": "Eg", "values": [2, -1, 0, 0, 2, 2, 0, -1, 2, 0], "linear": "-", "quadratic": "(2z^2-x^2-y^2, x^2-y^2)"},
                {"irrep": "T2g", "values": [3, 0, 1, -1, -1, 3, -1, 0, -1, 1], "linear": "-", "quadratic": "(xz, yz, xy)"},
                {"irrep": "T1u", "values": [3, 0, -1, 1, -1, -3, -1, 0, 1, 1], "linear": "(x, y, z)", "quadratic": "-"},
            ],
        },
        "note": "Canonical octahedral Oh (order h = 48): crystal-field orbitals span T2g (dxy, dxz, dyz) and Eg (dz2, dx2-y2) — both gerade, hence Laporte-forbidden!",
    },
    "trans_n2f2": {
        "name": "trans-Difluorodiazene (trans-N₂F₂)",
        "formula": "N2F2",
        "point_group": "C2h",
        "order_h": 4,
        "elements": ["E", "C2(z)", "i", "sigma_h(xy)"],
        "has_inversion": True,
        "is_polar": False,
        "is_chiral": False,
        "mutual_exclusion": True,
        "ir_active_modes": "3 ungerade modes (1 Au + 2 Bu)",
        "raman_active_modes": "3 gerade Ag modes — strictly separate from IR!",
        "flow_path": ["Planar C2 perpendicular to molecular plane", "No perp C2s", "Horizontal plane sigma_h + i -> C2h"],
        "character_table": {
            "classes": ["E", "C2", "i", "sigma_h"],
            "rows": [
                {"irrep": "Ag", "values": [1, 1, 1, 1], "linear": "Rz", "quadratic": "x^2, y^2, z^2, xy"},
                {"irrep": "Bg", "values": [1, -1, 1, -1], "linear": "Rx, Ry", "quadratic": "xz, yz"},
                {"irrep": "Au", "values": [1, 1, -1, -1], "linear": "z", "quadratic": "-"},
                {"irrep": "Bu", "values": [1, -1, -1, 1], "linear": "x, y", "quadratic": "-"},
            ],
        },
        "note": "Classic qual comparison: trans-N2F2 (C2h) obeys Mutual Exclusion cleanly whereas cis-N2F2 (C2v) shows identical frequencies in IR and Raman!",
    },
    "benzene": {
        "name": "Benzene (C₆H₆)",
        "formula": "C6H6",
        "point_group": "D6h",
        "order_h": 24,
        "elements": ["E", "2 C6", "2 C3", "C2", "3 C2'", "3 C2''", "i", "2 S3", "2 S6", "sigma_h", "3 sigma_d", "3 sigma_v"],
        "has_inversion": True,
        "is_polar": False,
        "is_chiral": False,
        "mutual_exclusion": True,
        "ir_active_modes": "4 ungerade modes (A2u + 3 E1u)",
        "raman_active_modes": "7 gerade modes (2 A1g + 1 E1g + 4 E2g)",
        "flow_path": ["Hexagonal C6", "6 perp C2 axes -> D6", "sigma_h + i -> D6h"],
        "character_table": {
            "classes": ["E", "2 C6", "2 C3", "C2", "i", "sigma_h"],
            "rows": [
                {"irrep": "A1g", "values": [1, 1, 1, 1, 1, 1], "linear": "-", "quadratic": "x^2+y^2, z^2"},
                {"irrep": "A2u", "values": [1, 1, 1, 1, -1, -1], "linear": "z", "quadratic": "-"},
                {"irrep": "E1u", "values": [2, 1, -1, -2, -2, 2], "linear": "(x, y)", "quadratic": "-"},
                {"irrep": "E2g", "values": [2, -1, -1, 2, 2, 2], "linear": "-", "quadratic": "(x^2-y^2, xy)"},
            ],
        },
        "note": "Order h = 24 with pure rotational subgroup D6 (sigma = 12 for Stat Mech entropy!): only 4 out of 30 normal modes are IR active.",
    },
}


def evaluate_symmetry(molecule_id: str = "h2o") -> dict[str, Any]:
    key = molecule_id if molecule_id in SYMMETRY_MOLECULES else "h2o"
    spec = SYMMETRY_MOLECULES[key]
    return {
        "molecule_id": key,
        "molecule_name": spec["name"],
        "formula": spec["formula"],
        "point_group": spec["point_group"],
        "order_h": spec["order_h"],
        "elements": spec["elements"],
        "has_inversion": spec["has_inversion"],
        "is_polar": spec["is_polar"],
        "is_chiral": spec["is_chiral"],
        "mutual_exclusion": spec["mutual_exclusion"],
        "ir_active_modes": spec["ir_active_modes"],
        "raman_active_modes": spec["raman_active_modes"],
        "flow_path": spec["flow_path"],
        "character_table": spec["character_table"],
        "intuition": spec["note"],
    }


SPECTROCHEMICAL_LIGANDS: dict[str, dict[str, Any]] = {
    "i": {"label": "I⁻ (Iodide · weak π-donor)", "delta_o_cm1": 7500.0, "class": "Weak π-Donor"},
    "br": {"label": "Br⁻ (Bromide · weak π-donor)", "delta_o_cm1": 8200.0, "class": "Weak π-Donor"},
    "cl": {"label": "Cl⁻ (Chloride · weak π-donor)", "delta_o_cm1": 8800.0, "class": "Weak π-Donor"},
    "f": {"label": "F⁻ (Fluoride · π-donor)", "delta_o_cm1": 10200.0, "class": "Weak/Mod π-Donor"},
    "h2o": {"label": "H₂O (Aqua · moderate)", "delta_o_cm1": 11500.0, "class": "Weak σ/π-Donor"},
    "nh3": {"label": "NH₃ (Ammine · pure σ-donor)", "delta_o_cm1": 16500.0, "class": "Pure σ-Donor"},
    "en": {"label": "en (Ethylenediamine · chelate)", "delta_o_cm1": 19500.0, "class": "Strong σ-Donor"},
    "cn": {"label": "CN⁻ / CO (Cyanide · strong π-acceptor)", "delta_o_cm1": 28500.0, "class": "Strong π-Acceptor"},
}


def _wavelength_to_colors(nm: float) -> tuple[str, str, str]:
    """Return (absorbed_color, observed_complement_color, hex_color)."""
    if nm < 380:
        return "UV (< 380 nm)", "Colorless / Pale", "#cbd5e1"
    if nm < 435:
        return "Violet", "Yellow-Green", "#bef264"
    if nm < 480:
        return "Blue", "Yellow-Orange", "#fbbf24"
    if nm < 500:
        return "Blue-Green", "Red-Orange", "#fb923c"
    if nm < 560:
        return "Green", "Purple-Magenta", "#e879f9"
    if nm < 595:
        return "Yellow-Orange", "Deep Blue-Indigo", "#60a5fa"
    if nm <= 750:
        return "Red", "Cyan-Green", "#2dd4bf"
    return "Near-IR (> 750 nm)", "Pale / Colorless", "#cbd5e1"


def evaluate_cft_lft(
    d_electrons: int = 6,
    geometry: str = "octahedral",
    ligand_id: str = "cn",
    pairing_p_cm1: float = 18000.0,
) -> dict[str, Any]:
    d_n = min(10, max(1, int(d_electrons)))
    geom = geometry if geometry in {"octahedral", "tetrahedral", "square_planar"} else "octahedral"
    lig_key = ligand_id if ligand_id in SPECTROCHEMICAL_LIGANDS else "cn"
    lig = SPECTROCHEMICAL_LIGANDS[lig_key]
    delta_o = lig["delta_o_cm1"]
    p_cm1 = min(28000.0, max(10000.0, float(pairing_p_cm1)))

    if geom == "tetrahedral":
        delta_cm1 = round(delta_o * (4.0 / 9.0), 1)
        # Tetrahedral is essentially always high spin: 2 e orbitals (-0.6), 3 t2 orbitals (+0.4)
        spin_state = "High-Spin (Delta_t << P)" if d_n in {3, 4, 5, 6} else "Unique Ground Configuration"
        e_cap, t2_cap = 4, 6
        if d_n <= 2:
            n_e, n_t2 = d_n, 0
        elif d_n <= 5:
            n_e, n_t2 = 2, d_n - 2
        elif d_n <= 7:
            n_e, n_t2 = 2 + (d_n - 5), 3
        else:
            n_e, n_t2 = e_cap, d_n - e_cap
        # unpaired in e (2 orbitals) and t2 (3 orbitals)
        u_e = n_e if n_e <= 2 else 4 - n_e
        u_t2 = n_t2 if n_t2 <= 3 else 6 - n_t2
        unpaired = u_e + u_t2
        cfse_delta = round(-0.6 * n_e + 0.4 * n_t2, 2)
        jahn_teller = "Weak (degenerate t2)" if n_t2 in {1, 2, 4, 5} or n_e in {1, 3} else "None"
        levels = [
            {"name": "t2 (dxy, dxz, dyz)", "rel_energy": 0.4, "orbitals": 3, "electrons": n_t2},
            {"name": "e (dz2, dx2-y2)", "rel_energy": -0.6, "orbitals": 2, "electrons": n_e},
        ]
        note = "Tetrahedral splitting Delta_t = 4/9 Delta_o makes pairing unfavorable (High-Spin); lack of inversion i gives strong Laporte-allowed colors."
    elif geom == "square_planar":
        delta_cm1 = round(delta_o * 1.35, 1)
        # Ordering: [xz, yz] (2 orbs, -0.51) < [z2] (1 orb, -0.43) < [xy] (1 orb, +0.23) < [x2-y2] (1 orb, +1.23)
        # Always strongly favors pairing lower 4 orbitals before occupying high dx2-y2!
        n_xz_yz = min(4, d_n)
        rem = max(0, d_n - 4)
        n_z2 = min(2, rem)
        rem = max(0, rem - 2)
        n_xy = min(2, rem)
        rem = max(0, rem - 2)
        n_x2y2 = min(2, rem)
        u_xzyz = n_xz_yz if n_xz_yz <= 2 else 4 - n_xz_yz
        u_z2 = 1 if n_z2 == 1 else 0
        u_xy = 1 if n_xy == 1 else 0
        u_x2y2 = 1 if n_x2y2 == 1 else 0
        unpaired = u_xzyz + u_z2 + u_xy + u_x2y2
        cfse_delta = round(-0.51 * n_xz_yz - 0.43 * n_z2 + 0.23 * n_xy + 1.23 * n_x2y2, 2)
        spin_state = "Low-Spin Diamagnetic d8 Sweet Spot" if d_n == 8 else ("Low-Spin Square Planar" if unpaired <= 1 else "Paramagnetic")
        jahn_teller = "Intrinsic D4h Tetragonal Stabilization"
        levels = [
            {"name": "dx2-y2", "rel_energy": 1.23, "orbitals": 1, "electrons": n_x2y2},
            {"name": "dxy", "rel_energy": 0.23, "orbitals": 1, "electrons": n_xy},
            {"name": "dz2", "rel_energy": -0.43, "orbitals": 1, "electrons": n_z2},
            {"name": "dxz, dyz", "rel_energy": -0.51, "orbitals": 2, "electrons": n_xz_yz},
        ]
        note = "Square planar geometry creates a huge dx2-y2 gap—ideal for closed-shell diamagnetic d8 metals (Pt2+, Pd2+, Rh+, Ir+, Ni(CN)4^2-)."
    else:
        # Octahedral
        delta_cm1 = delta_o
        is_low_spin = (d_n in {4, 5, 6, 7}) and (delta_o > p_cm1)
        if d_n in {4, 5, 6, 7}:
            spin_state = "Low-Spin (Delta_o > P)" if is_low_spin else "High-Spin (Delta_o < P)"
        else:
            spin_state = "Unique Ground Configuration"

        if d_n <= 3:
            n_t2g, n_eg = d_n, 0
        elif d_n in {4, 5, 6, 7} and not is_low_spin:
            # Fill t2g (3), then eg (up to 2), then pair t2g
            if d_n <= 5:
                n_t2g, n_eg = 3, d_n - 3
            else:
                n_t2g, n_eg = 3 + (d_n - 5), 2
        elif d_n <= 6:
            # Low spin up to d6
            n_t2g, n_eg = d_n, 0
        else:
            # d7 LS or d8-d10
            n_t2g, n_eg = 6, d_n - 6

        u_t2g = n_t2g if n_t2g <= 3 else 6 - n_t2g
        u_eg = n_eg if n_eg <= 2 else 4 - n_eg
        unpaired = u_t2g + u_eg
        cfse_delta = round(-0.4 * n_t2g + 0.6 * n_eg, 2)
        if n_eg in {1, 3}:
            jahn_teller = "Strong (uneven antibonding eg)"
        elif n_t2g in {1, 2, 4, 5}:
            jahn_teller = "Weak (uneven t2g)"
        else:
            jahn_teller = "None"
        levels = [
            {"name": "eg (dz2, dx2-y2)", "rel_energy": 0.6, "orbitals": 2, "electrons": n_eg},
            {"name": "t2g (dxy, dxz, dyz)", "rel_energy": -0.4, "orbitals": 3, "electrons": n_t2g},
        ]
        note = (
            f"Octahedral d{d_n} with {lig['label']} gives Delta_o = {delta_o:.0f} cm^-1 vs P = {p_cm1:.0f} cm^-1 -> {spin_state}."
        )

    mu_eff = round(math.sqrt(unpaired * (unpaired + 2)), 2)
    cfse_kj = round(cfse_delta * delta_cm1 * 0.01196, 1)  # 1 cm^-1 = 0.01196 kJ/mol
    lambda_nm = round(1e7 / max(100.0, delta_cm1), 0)
    abs_color, obs_color, obs_hex = _wavelength_to_colors(lambda_nm)

    return {
        "d_electrons": d_n,
        "geometry": geom,
        "ligand_id": lig_key,
        "ligand_label": lig["label"],
        "ligand_class": lig["class"],
        "delta_cm1": delta_cm1,
        "pairing_p_cm1": round(p_cm1, 0),
        "spin_state": spin_state,
        "cfse_delta": cfse_delta,
        "cfse_kj_mol": cfse_kj,
        "unpaired_electrons": unpaired,
        "mu_eff_bm": mu_eff,
        "jahn_teller": jahn_teller,
        "lambda_abs_nm": lambda_nm,
        "absorbed_color": abs_color,
        "observed_color": obs_color,
        "observed_hex": obs_hex,
        "levels": levels,
        "intuition": note,
    }


ORGANOMET_PRESETS: dict[str, dict[str, Any]] = {
    "wilkinson": {
        "name": "Wilkinson's Catalyst: RhCl(PPh₃)₃",
        "metal_group": 9,
        "oxidation_state": 1,
        "l_ligands": 3,
        "x_ligands": 1,
        "cp_ligands": 0,
        "nu_co_cm1": None,
        "note": "Square-planar 16e- Rh(I) d8 complex: phosphine dissociation & H2 oxidative addition turn it into a powerhouse homogeneous hydrogenation catalyst.",
    },
    "ferrocene": {
        "name": "Ferrocene: Fe(η⁵-C₅H₅)₂",
        "metal_group": 8,
        "oxidation_state": 2,
        "l_ligands": 0,
        "x_ligands": 0,
        "cp_ligands": 2,
        "nu_co_cm1": None,
        "note": "Sandwich icon of modern organometallic chemistry: Fe(II) d6 + two 6e- aromatic Cp- rings = closed-shell 18e- stability (undergoes electrophilic substitution faster than benzene!).",
    },
    "cr_co6": {
        "name": "Chromium Hexacarbonyl: Cr(CO)₆",
        "metal_group": 6,
        "oxidation_state": 0,
        "l_ligands": 6,
        "x_ligands": 0,
        "cp_ligands": 0,
        "nu_co_cm1": 2000,
        "note": "Octahedral 18e- Cr(0) d6 with six CO pi-acceptors; backbonding red-shifts nu(CO) from free 2143 cm^-1 down to 2000 cm^-1.",
    },
    "fe_co5": {
        "name": "Iron Pentacarbonyl: Fe(CO)₅",
        "metal_group": 8,
        "oxidation_state": 0,
        "l_ligands": 5,
        "x_ligands": 0,
        "cp_ligands": 0,
        "nu_co_cm1": 2020,
        "note": "Trigonal bipyramidal 18e- Fe(0) d8 showing Berry pseudorotation averaging axial and equatorial carbonyls on NMR timescale.",
    },
    "vaska": {
        "name": "Vaska's Complex: trans-IrCl(CO)(PPh₃)₂",
        "metal_group": 9,
        "oxidation_state": 1,
        "l_ligands": 3,
        "x_ligands": 1,
        "cp_ligands": 0,
        "nu_co_cm1": 1967,
        "note": "16e- Ir(I) reversible O2/H2/MeI oxidative-addition probe: oxidizing Ir(I) -> Ir(III) reduces backbonding, jumping nu(CO) up from 1967 to >2030 cm^-1!",
    },
    "pd_pph3_4": {
        "name": "Tetrakis(triphenylphosphine)palladium(0): Pd(PPh₃)₄",
        "metal_group": 10,
        "oxidation_state": 0,
        "l_ligands": 4,
        "x_ligands": 0,
        "cp_ligands": 0,
        "nu_co_cm1": None,
        "note": "Sterically crowded 18e- Pd(0) d10 precatalyst: sheds two bulky PPh3 ligands in solution to form reactive 14e- Pd(PPh3)2 for cross-coupling.",
    },
    "ticl4": {
        "name": "Titanium Tetrachloride: TiCl₄ (d⁰ Ziegler-Natta)",
        "metal_group": 4,
        "oxidation_state": 4,
        "l_ligands": 0,
        "x_ligands": 4,
        "cp_ligands": 0,
        "nu_co_cm1": None,
        "note": "Early high-valent d0 Ti(IV) with only 8 valence electrons—an aggressive Lewis acid used in Ziegler-Natta alkene polymerization.",
    },
}


CATALYTIC_CYCLES: dict[str, dict[str, Any]] = {
    "suzuki": {
        "name": "Suzuki-Miyaura Pd(0)/Pd(II) Biaryl Cross-Coupling",
        "summary": "Joins an aryl halide (Ar-X) and organoboronic acid (Ar'-B(OH)2) with mild base activation.",
        "steps": [
            {
                "step_num": 1,
                "title": "Precatalyst Dissociation -> Active Catalyst",
                "species": "Pd(0)L₂",
                "oxidation_state": "Pd(0), d10",
                "ve_count": "14 e⁻",
                "elementary_step": "Ligand Dissociation",
                "explanation": "Saturated 18e- Pd(PPh3)4 sheds two phosphines to uncover coordinatively unsaturated 14e- Pd(0)L2.",
                "qual_trap": "Too much excess free L stalls dissociation and slows oxidative addition!",
            },
            {
                "step_num": 2,
                "title": "Oxidative Addition of Ar-X",
                "species": "Ar–Pd(II)(X)L₂",
                "oxidation_state": "Pd(+2), d8",
                "ve_count": "16 e⁻",
                "elementary_step": "Oxidative Addition (+2 OS, +2 CN, +2 VE)",
                "explanation": "Nucleophilic Pd(0) inserts into Ar-I > Ar-Br >> Ar-Cl, converting to square-planar 16e- Pd(II).",
                "qual_trap": "Aryl chlorides resist OA unless electron-rich bulky phosphines (Buchwald SPhos/XPhos) speed oxidative addition.",
            },
            {
                "step_num": 3,
                "title": "Base-Activated Transmetallation",
                "species": "cis-Ar–Pd(II)(Ar')L₂",
                "oxidation_state": "Pd(+2), d8",
                "ve_count": "16 e⁻",
                "elementary_step": "Transmetallation (0 OS change)",
                "explanation": "Hydroxide/carbonate converts neutral Ar'-B(OH)2 into anionic nucleophilic [Ar'-B(OH)3]-, transferring Ar' onto Pd(II) without changing Pd(+2).",
                "qual_trap": "Omit base in a Suzuki flask and reaction stops cold—boronic acids require OH-/F- activation!",
            },
            {
                "step_num": 4,
                "title": "Reductive Elimination -> Biaryl Product",
                "species": "Ar–Ar' + Pd(0)L₂",
                "oxidation_state": "Pd(+2) -> Pd(0)",
                "ve_count": "16 e⁻ -> 14 e⁻",
                "elementary_step": "Reductive Elimination (-2 OS, -2 CN, -2 VE)",
                "explanation": "Cis-oriented aryl groups couple to forge the new C(sp2)-C(sp2) bond and regenerate active 14e- Pd(0)L2.",
                "qual_trap": "Bulky ligands ACCELERATE reductive elimination via steric relief while pushing away slow beta-H paths.",
            },
        ],
    },
    "wilkinson": {
        "name": "Wilkinson's Rh(I)/Rh(III) Alkene Hydrogenation",
        "summary": "Selective cis-hydrogenation of unhindered alkenes under 1 atm H2 at ambient T.",
        "steps": [
            {
                "step_num": 1,
                "title": "Phosphine Dissociation",
                "species": "RhCl(PPh₃)₂(solvent)",
                "oxidation_state": "Rh(+1), d8",
                "ve_count": "14 e⁻ (without solvent)",
                "elementary_step": "Ligand Dissociation",
                "explanation": "16e- RhCl(PPh3)3 loses one PPh3 ligand to make space for rapid H2 binding.",
                "qual_trap": "Even bulky trisubstituted alkenes struggle to coordinate sterically around two remaining PPh3s (chemoselective!).",
            },
            {
                "step_num": 2,
                "title": "H₂ Oxidative Addition",
                "species": "Rh(III)(H)₂Cl(PPh₃)₂",
                "oxidation_state": "Rh(+3), d6",
                "ve_count": "16 e⁻ -> 18 e⁻ with alkene",
                "elementary_step": "Oxidative Addition (+2 OS)",
                "explanation": "Homolytic cleavage of H2 forms two cis-hydrides on Rh(III).",
                "qual_trap": "H2 oxidative addition proceeds concertedly -> guarantees strictly SYN (cis) H addition!",
            },
            {
                "step_num": 3,
                "title": "Alkene Coordination + Migratory Insertion",
                "species": "Rh(III)(H)(alkyl)Cl(PPh₃)₂",
                "oxidation_state": "Rh(+3), d6",
                "ve_count": "16 e⁻",
                "elementary_step": "1,2-Migratory Insertion (0 OS change)",
                "explanation": "Coordinated alkene inserts cleanly into one Rh-H bond in syn fashion at the less sterically hindered carbon.",
                "qual_trap": "Reversible beta-hydride elimination can compete if H2 pressure is too low.",
            },
            {
                "step_num": 4,
                "title": "Reductive Elimination of Alkane",
                "species": "Alkane + Rh(I)Cl(PPh₃)₂",
                "oxidation_state": "Rh(+3) -> Rh(+1)",
                "ve_count": "16 e⁻ -> 14 e⁻",
                "elementary_step": "Reductive Elimination (-2 OS)",
                "explanation": "Second Rh-H couples to the alkyl ligand, releasing cis-hydrogenated alkane.",
                "qual_trap": "Rate-determining step for Wilkinson is often either migratory insertion or reductive elimination.",
            },
        ],
    },
    "grubbs": {
        "name": "Grubbs Ru-Carbene Olefin Metathesis ([2+2] Chauvin Mechanism)",
        "summary": "Swaps alkylidene =CR2 ends between two alkenes via a metallacyclobutane ring.",
        "steps": [
            {
                "step_num": 1,
                "title": "Phosphine Dissociation to 14e⁻ Active Carbene",
                "species": "LCl₂Ru=CHR (14 e⁻)",
                "oxidation_state": "Ru(+4) Fischer/Schrock view",
                "ve_count": "14 e⁻",
                "elementary_step": "PCy₃ Dissociation",
                "explanation": "16e- Grubbs II loses one tricyclohexylphosphine ligand to expose the trans site to olefin.",
                "qual_trap": "Hoveyda-Grubbs skips phosphine altogether using an orthoisopropoxy chelate trigger!",
            },
            {
                "step_num": 2,
                "title": "[2+2] Cycloaddition -> Metallacyclobutane",
                "species": "4-Membered Ru–C–C–C Ring",
                "oxidation_state": "Unchanged formal d-count",
                "ve_count": "16 e⁻",
                "elementary_step": "[2+2] Cycloaddition",
                "explanation": "Alkene aligns parallel to Ru=CHR and closes a puckered 4-membered metallacyclobutane intermediate.",
                "qual_trap": "Concerted thermal organic [2+2] is symmetry-forbidden, whereas d-orbitals on Ru make this concerted & fast!",
            },
            {
                "step_num": 3,
                "title": "Retro-[2+2] Release of Styrene / Ethylene",
                "species": "R'CH=CH₂ + Ru=CHR_new",
                "oxidation_state": "Same Ru",
                "ve_count": "14 e⁻",
                "elementary_step": "Retro-[2+2] Cleavage",
                "explanation": "Ring opens orthogonally to expel volatile CH2=CH2 gas and propagate the catalytic carbene.",
                "qual_trap": "Every step is reversible; ring-closing metathesis succeeds by entropic liberation of gaseous ethylene!",
            },
        ],
    },
    "monsanto": {
        "name": "Monsanto Rh(I)/Rh(III) Acetic Acid Synthesis",
        "summary": "Industrial carbonylation converting MeOH + CO into acetic acid (CH3COOH) with HI cocatalyst.",
        "steps": [
            {
                "step_num": 1,
                "title": "Oxidative Addition of CH₃I (from MeOH + HI)",
                "species": "[Rh(III)(CH₃)I₃(CO)₂]⁻",
                "oxidation_state": "Rh(+1) -> Rh(+3)",
                "ve_count": "16 e⁻ -> 18 e⁻",
                "elementary_step": "SN2-type Oxidative Addition",
                "explanation": "Electron-rich anionic [Rh(CO)2I2]- attacks CH3I in the rate-determining step!",
                "qual_trap": "Adding water/CO speeds rate ONLY via iodide cycle; CH3I concentration enters the RDS rate law.",
            },
            {
                "step_num": 2,
                "title": "1,1-Migratory Insertion of Methyl onto CO",
                "species": "[Rh(III)(COCH₃)I₃(CO)]⁻ + CO",
                "oxidation_state": "Rh(+3)",
                "ve_count": "16 e⁻ -> 18 e⁻",
                "elementary_step": "1,1-Migratory Insertion",
                "explanation": "CH3 migrates onto adjacent cis-CO forming an acyl complex; fresh CO fills the vacated spot.",
                "qual_trap": "The methyl moves to CO—NOT free CO inserting directly into Rh-C!",
            },
            {
                "step_num": 3,
                "title": "Reductive Elimination of Acetyl Iodide + Hydrolysis",
                "species": "CH₃C(=O)I -> CH₃COOH + HI",
                "oxidation_state": "Rh(+3) -> Rh(+1)",
                "ve_count": "18 e⁻ -> 16 e⁻",
                "elementary_step": "Reductive Elimination (-2 OS)",
                "explanation": "Acyl + I- couple and depart as CH3C(O)I, which hydrolyzes cleanly with H2O to acetic acid and regenerates HI.",
                "qual_trap": "Note Cativa (Ir/I) accelerates migratory insertion vs Rh's rate-limiting oxidative addition.",
            },
        ],
    },
}


def evaluate_organometallic(
    mode: str = "count",
    preset_id: str = "wilkinson",
    metal_group: int = 9,
    oxidation_state: int = 1,
    l_ligands: int = 3,
    x_ligands: int = 1,
    cp_ligands: int = 0,
    cycle_id: str = "suzuki",
    step_index: int = 0,
) -> dict[str, Any]:
    if mode == "cycle":
        ckey = cycle_id if cycle_id in CATALYTIC_CYCLES else "suzuki"
        cycle = CATALYTIC_CYCLES[ckey]
        steps = cycle["steps"]
        idx = max(0, min(len(steps) - 1, int(step_index)))
        return {
            "mode": "cycle",
            "cycle_id": ckey,
            "cycle_name": cycle["name"],
            "summary": cycle["summary"],
            "step_index": idx,
            "total_steps": len(steps),
            "steps": steps,
            "active_step": steps[idx],
        }

    # Mode = "count"
    if preset_id in ORGANOMET_PRESETS and preset_id != "custom":
        p = ORGANOMET_PRESETS[preset_id]
        g = int(p["metal_group"])
        ox = int(p["oxidation_state"])
        l_cnt = int(p["l_ligands"])
        x_cnt = int(p["x_ligands"])
        cp_cnt = int(p["cp_ligands"])
        label = p["name"]
        note = p["note"]
        nu_co = p["nu_co_cm1"]
    else:
        g = min(12, max(3, int(metal_group)))
        ox = min(7, max(-2, int(oxidation_state)))
        l_cnt = min(8, max(0, int(l_ligands)))
        x_cnt = min(8, max(0, int(x_ligands)))
        cp_cnt = min(3, max(0, int(cp_ligands)))
        label = f"Custom M(Group {g}, +{ox}) · L{l_cnt} · X{x_cnt} · Cp{cp_cnt}"
        nu_co = None
        note = "Ionic counting method: d^n = (Metal Group - Formal Ox State), then add 2e- per L, 2e- per X-, and 6e- per eta5-Cp-."

    d_count = max(0, g - ox)
    total_ve = d_count + 2 * l_cnt + 2 * x_cnt + 6 * cp_cnt
    if total_ve == 18:
        stability = "18e⁻ Closed-Shell Saturated (Classic Stability)"
    elif total_ve == 16:
        stability = "16e⁻ Square-Planar / Coordinatively Unsaturated (Catalytically Active)"
    elif total_ve == 14:
        stability = "14e⁻ Active Low-Coordinate Catalyst (e.g., Pd(0)L2)"
    elif total_ve > 18:
        stability = f"{total_ve}e⁻ Electron-Rich Overcrowded (antibonding e* populated!)"
    else:
        stability = f"{total_ve}e⁻ Electron-Deficient Lewis Acidic Center"

    co_shift = (
        f"Observed nu(CO) ~ {nu_co} cm^-1 (vs free CO = 2143 cm^-1 -> pi-backbonding red-shift!)"
        if nu_co
        else "More negative/lower oxidation state increases metal d_pi -> CO pi* backbonding and drops nu(CO) IR frequency."
    )

    return {
        "mode": "count",
        "preset_id": preset_id,
        "complex_name": label,
        "metal_group": g,
        "oxidation_state": ox,
        "d_count": d_count,
        "l_ligands": l_cnt,
        "x_ligands": x_cnt,
        "cp_ligands": cp_cnt,
        "total_ve": total_ve,
        "stability_class": stability,
        "co_ir_shift_note": co_shift,
        "intuition": note,
    }
