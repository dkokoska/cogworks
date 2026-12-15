"""Interactive calculation engines for Physical Chemistry (Stat Mech, Quantum MOs, Phase & Marcus Dynamics)."""

from __future__ import annotations

import math
from typing import Any

# Lightweight Option B 2D RDKit depiction helper (reuses existing CogWorks orgo dependency, guarded for Linux CI parity)
try:
    from rdkit import Chem
    from rdkit.Chem import Descriptors, rdMolDescriptors

    from app.factories.orgo.chemistry import _render_dark_svg

    _RDKIT_2D_READY = True
except Exception:
    _RDKIT_2D_READY = False

KB_J = 1.380649e-23
H_J = 6.62607015e-34
R_J = 8.314462618
NA_AVOGADRO = 6.02214076e23
HBAR_CGS = 1.054571817e-34
EV_TO_J = 1.602176634e-19


STATMECH_MOLECULES: dict[str, dict[str, Any]] = {
    "h2": {
        "name": "Hydrogen (H₂)",
        "mass_amu": 2.016,
        "linear": True,
        "sigma": 2,
        "theta_rot": [85.3],
        "theta_vib": [6332.0],
        "degeneracy": 1,
        "note": "Extremely light reduced mass gives huge Theta_rot (85.3 K) and Theta_vib (6332 K), delaying classical equipartition.",
    },
    "n2": {
        "name": "Nitrogen (N₂)",
        "mass_amu": 28.014,
        "linear": True,
        "sigma": 2,
        "theta_rot": [2.88],
        "theta_vib": [3374.0],
        "degeneracy": 1,
        "note": "Classic air diatomic: fully rotational by 50 K, yet triple bond keeps vibration frozen at 298 K (Cv ~ 2.50 R).",
    },
    "co2": {
        "name": "Carbon Dioxide (CO₂)",
        "mass_amu": 44.01,
        "linear": True,
        "sigma": 2,
        "theta_rot": [0.561],
        "theta_vib": [954.0, 954.0, 1920.0, 3380.0],
        "degeneracy": 1,
        "note": "Linear triatomic with TWO degenerate bending modes at 954 K that already activate noticeably around 300–500 K.",
    },
    "h2o": {
        "name": "Water Vapor (H₂O)",
        "mass_amu": 18.015,
        "linear": False,
        "sigma": 2,
        "theta_rot": [39.4, 20.9, 13.4],
        "theta_vib": [2294.0, 5261.0, 5403.0],
        "degeneracy": 1,
        "note": "Nonlinear asymmetric top (3/2 R rotational equipartition), with asymmetric bend at 2294 K & OH stretches > 5200 K.",
    },
    "ch4": {
        "name": "Methane (CH₄)",
        "mass_amu": 16.043,
        "linear": False,
        "sigma": 12,
        "theta_rot": [7.54, 7.54, 7.54],
        "theta_vib": [1870.0, 1870.0, 1870.0, 2180.0, 2180.0, 4170.0, 4340.0, 4340.0, 4340.0],
        "degeneracy": 1,
        "note": "Td spherical top with sigma = 12 indistinguishable orientations and 9 vibrational normal modes climbing past 6 R at 2000 K.",
    },
}


def _vib_q_and_cv(theta_list: list[float], temp_k: float) -> tuple[float, float, float]:
    """Return (q_vib, u_vib_over_RT, cv_vib_over_R)."""
    q_vib = 1.0
    u_rt = 0.0
    cv_r = 0.0
    for theta in theta_list:
        x = theta / max(1.0, temp_k)
        if x > 80.0:
            continue
        ex = math.exp(x)
        emx = math.exp(-x)
        q_vib *= 1.0 / (1.0 - emx)
        u_rt += x / (ex - 1.0)
        cv_r += (x * x * ex) / ((ex - 1.0) ** 2)
    return q_vib, u_rt, cv_r


def _rot_q_and_cv(spec: dict[str, Any], temp_k: float) -> tuple[float, float, float]:
    """Return (q_rot, u_rot_over_RT, cv_rot_over_R) including discrete quantum sum at very low T."""
    t = max(1.0, temp_k)
    sigma = float(spec["sigma"])
    if spec["linear"]:
        tr = float(spec["theta_rot"][0])
        if t < 6.0 * tr:
            # Explicit quantum rotational partition sum for light molecules like H2 at low T
            z = 0.0
            e1 = 0.0
            e2 = 0.0
            for j in range(0, 40):
                weight = 2 * j + 1
                eps = (j * (j + 1) * tr) / t
                if eps > 60.0:
                    break
                term = weight * math.exp(-eps)
                z += term
                e1 += term * eps
                e2 += term * eps * eps
            q_rot = max(1.0, z / sigma)
            avg_e = e1 / z
            avg_e2 = e2 / z
            cv_rot = max(0.0, avg_e2 - avg_e * avg_e)
            return q_rot, avg_e, cv_rot
        q_rot = max(1.0, t / (sigma * tr))
        return q_rot, 1.0, 1.0
    tr_a, tr_b, tr_c = spec["theta_rot"]
    q_rot = max(1.0, (math.sqrt(math.pi) / sigma) * math.sqrt((t**3) / (tr_a * tr_b * tr_c)))
    return q_rot, 1.5, 1.5


def evaluate_statmech_partition(
    molecule_id: str = "n2",
    temp_k: float = 300.0,
    pressure_atm: float = 1.0,
    activation_dh_kj: float = 65.0,
    activation_ds_j: float = -45.0,
) -> dict[str, Any]:
    key = molecule_id if molecule_id in STATMECH_MOLECULES else "n2"
    spec = STATMECH_MOLECULES[key]
    t = min(3000.0, max(50.0, float(temp_k)))
    p_pa = max(0.05, float(pressure_atm)) * 101325.0

    mass_kg = (spec["mass_amu"] / 1000.0) / NA_AVOGADRO
    lambda_th = H_J / math.sqrt(2.0 * math.pi * mass_kg * KB_J * t)
    vol_per_mol_m3 = R_J * t / p_pa
    n_vol = KB_J * t / p_pa  # V/N in m^3 per molecule
    q_trans_density = 1.0 / (lambda_th**3)
    q_trans_molar_factor = n_vol / (lambda_th**3)

    q_rot, u_rot_rt, cv_rot_r = _rot_q_and_cv(spec, t)
    q_vib, u_vib_rt, cv_vib_r = _vib_q_and_cv(spec["theta_vib"], t)

    cv_trans_r = 1.5
    cv_total_r = cv_trans_r + cv_rot_r + cv_vib_r
    classical_limit_r = (3.5 if spec["linear"] else 3.0) + (
        len(spec["theta_vib"]) - (0.0 if not spec["linear"] else 0.0)
    )
    # Better exact formula: classical CV/R = 3/2 + dof_rot/2 + n_vib
    classical_limit_r = 1.5 + (1.0 if spec["linear"] else 1.5) + len(spec["theta_vib"])

    # Standard molar entropy using Sackur-Tetrode + rotational + vibrational contributions
    s_trans = R_J * (math.log(max(1.0, q_trans_molar_factor)) + 2.5)
    s_rot = R_J * (math.log(max(1.0, q_rot)) + u_rot_rt)
    s_vib = R_J * (math.log(max(1.0, q_vib)) + u_vib_rt)
    s_total_j = s_trans + s_rot + s_vib

    # Lowest vibrational mode Boltzmann population across v = 0..5
    lowest_theta = min(spec["theta_vib"])
    vib_populations: list[dict[str, Any]] = []
    weights = [math.exp(-v * lowest_theta / t) for v in range(6)]
    w_sum = sum(weights) or 1.0
    for v, w in enumerate(weights):
        vib_populations.append(
            {
                "v": v,
                "energy_kj": round(v * R_J * lowest_theta / 1000.0, 2),
                "pct": round((w / w_sum) * 100.0, 2),
            }
        )

    # Heat capacity curve across 50 K .. 2500 K
    cv_curve: list[dict[str, float]] = []
    for tk in range(50, 2550, 100):
        _, _, cr = _rot_q_and_cv(spec, float(tk))
        _, _, cvv = _vib_q_and_cv(spec["theta_vib"], float(tk))
        cv_curve.append(
            {
                "temp_k": float(tk),
                "cv_over_r": round(1.5 + cr + cvv, 3),
                "cv_no_vib": round(1.5 + cr, 3),
            }
        )

    # Eyring TST calculation
    dg_act_j = float(activation_dh_kj) * 1000.0 - t * float(activation_ds_j)
    k_prefactor = (KB_J * t) / H_J
    exponent = max(-100.0, min(40.0, -dg_act_j / (R_J * t)))
    k_eyring = k_prefactor * math.exp(exponent)
    eyring_curve: list[dict[str, float]] = []
    for tk in range(200, 900, 70):
        dgt = float(activation_dh_kj) * 1000.0 - tk * float(activation_ds_j)
        exp_t = max(-100.0, min(40.0, -dgt / (R_J * tk)))
        kt = ((KB_J * tk) / H_J) * math.exp(exp_t)
        eyring_curve.append(
            {
                "inv_t_1000": round(1000.0 / tk, 3),
                "temp_k": float(tk),
                "ln_k_over_t": round(math.log(max(1e-45, kt / tk)), 3),
            }
        )

    return {
        "molecule_id": key,
        "molecule_name": spec["name"],
        "temp_k": round(t, 1),
        "pressure_atm": round(p_pa / 101325.0, 2),
        "q_trans_density_sci": f"{q_trans_density:.2e} m^-3",
        "q_rot": round(q_rot, 2),
        "q_vib": round(q_vib, 4),
        "cv_trans_r": round(cv_trans_r, 3),
        "cv_rot_r": round(cv_rot_r, 3),
        "cv_vib_r": round(cv_vib_r, 3),
        "cv_total_r": round(cv_total_r, 3),
        "classical_limit_r": round(classical_limit_r, 1),
        "entropy_j_mol_k": round(s_total_j, 2),
        "molar_volume_l": round(vol_per_mol_m3 * 1000.0, 2),
        "lowest_theta_vib": lowest_theta,
        "vib_populations": vib_populations,
        "cv_curve": cv_curve,
        "activation_dh_kj": round(float(activation_dh_kj), 1),
        "activation_ds_j": round(float(activation_ds_j), 1),
        "activation_dg_kj": round(dg_act_j / 1000.0, 2),
        "eyring_prefactor_sci": f"{k_prefactor:.2e} s^-1",
        "k_eyring_sci": f"{k_eyring:.2e} s^-1",
        "eyring_curve": eyring_curve,
        "intuition": spec["note"],
    }


HUCKEL_SYSTEMS: dict[str, dict[str, Any]] = {
    "ethene": {
        "name": "Ethene (CH₂=CH₂)",
        "n_atoms": 2,
        "n_electrons": 2,
        "cyclic": False,
        "smiles": "C=C",
        "isolated_bonds": 1,
        "note": "Reference isolated double bond: 2 electrons occupy alpha + beta -> E_pi = 2*alpha + 2*beta.",
    },
    "allyl_cation": {
        "name": "Allyl Cation ([CH₂=CH-CH₂]⁺)",
        "n_atoms": 3,
        "n_electrons": 2,
        "cyclic": False,
        "smiles": "[CH2+]C=C",
        "isolated_bonds": 1,
        "note": "3-orbital open chain with 2 pi electrons: non-bonding alpha LUMO drops reactivity vs primary carbocations (0.828 |beta| extra resonance).",
    },
    "butadiene": {
        "name": "1,3-Butadiene",
        "n_atoms": 4,
        "n_electrons": 4,
        "cyclic": False,
        "smiles": "C=CC=C",
        "isolated_bonds": 2,
        "note": "Open-chain 4-pi conjugation gains 0.472 |beta| delocalization energy with zero degenerate non-bonding traps.",
    },
    "cyclobutadiene": {
        "name": "Cyclobutadiene (Square)",
        "n_atoms": 4,
        "n_electrons": 4,
        "cyclic": True,
        "smiles": "C1=CC=C1",
        "isolated_bonds": 2,
        "note": "Antiaromatic 4n trap: Vertex-down Frost square puts TWO degenerate MOs at E = alpha. Hund's rule yields an unstable triplet diradical with ZERO delocalization stabilization vs 2 ethenes!",
    },
    "cyclopentadienyl_anion": {
        "name": "Cyclopentadienyl Anion (Cp⁻)",
        "n_atoms": 5,
        "n_electrons": 6,
        "cyclic": True,
        "smiles": "[cH-]1cccc1",
        "isolated_bonds": 2,
        "note": "Why cyclopentadiene has unusually acidic pKa ~ 16: deprotonation fills all 3 bonding MOs (6 pi e- = 4n+2 aromatic stability!).",
    },
    "benzene": {
        "name": "Benzene (C₆H₆)",
        "n_atoms": 6,
        "n_electrons": 6,
        "cyclic": True,
        "smiles": "c1ccccc1",
        "isolated_bonds": 3,
        "note": "Classic 4n+2 = 6 aromatic benchmark: vertex-down hexagon places all 6 electrons deep below alpha with 2.000 |beta| resonance stabilization & large 2.00 |beta| HOMO-LUMO gap.",
    },
    "hexatriene": {
        "name": "1,3,5-Hexatriene",
        "n_atoms": 6,
        "n_electrons": 6,
        "cyclic": False,
        "smiles": "C=CC=CC=C",
        "isolated_bonds": 3,
        "note": "Same 6 pi electrons as benzene, yet open chain delivers only 0.988 |beta| stabilization and narrower 0.890 |beta| HOMO-LUMO gap (UV-vis shift).",
    },
    "cyclooctatetraene": {
        "name": "Cyclooctatetraene (Planar 4n)",
        "n_atoms": 8,
        "n_electrons": 8,
        "cyclic": True,
        "smiles": "C1=CC=CC=CC=C1",
        "isolated_bonds": 4,
        "note": "Planar D8h puts two unpaired electrons at alpha (antiaromatic), forcing real COT to pucker into a non-planar tub shape.",
    },
}


def _optional_2d_svg(smiles: str) -> tuple[str, str, float | None]:
    if not _RDKIT_2D_READY or not smiles:
        return "", "", None
    try:
        mol = Chem.MolFromSmiles(smiles)
        if mol is None:
            return "", "", None
        svg = _render_dark_svg(mol, width=260, height=175)
        formula = rdMolDescriptors.CalcMolFormula(mol)
        exact_mass = round(float(Descriptors.ExactMolWt(mol)), 4)
        return svg, formula, exact_mass
    except Exception:
        return "", "", None


def evaluate_quantum_mo(
    mode: str = "huckel",
    system_id: str = "benzene",
    de_ev: float = 4.5,
    alpha_a: float = 1.9,
    r_eq_a: float = 1.13,
    delta_r_a: float = 0.16,
) -> dict[str, Any]:
    if mode == "morse":
        de = min(10.0, max(1.0, float(de_ev)))
        alpha = min(3.5, max(0.8, float(alpha_a)))
        req = min(2.5, max(0.7, float(r_eq_a)))
        dr = min(0.5, max(-0.25, float(delta_r_a)))

        # Reduced mass representative of CO (~6.86 amu) for crisp bound spectrum
        mu_kg = (6.86 / 1000.0) / NA_AVOGADRO
        alpha_m = alpha * 1e10
        de_j = de * EV_TO_J
        k_eff = 2.0 * de_j * (alpha_m**2)
        omega_e_j = HBAR_CGS * math.sqrt(k_eff / mu_kg)
        omega_e_ev = omega_e_j / EV_TO_J
        xe = omega_e_ev / (4.0 * de)

        # Bound vibrational levels v = 0..8
        levels: list[dict[str, float]] = []
        for v in range(0, 12):
            ev = omega_e_ev * (v + 0.5) - omega_e_ev * xe * ((v + 0.5) ** 2)
            if ev >= de * 0.99:
                break
            if levels and ev <= levels[-1]["energy_ev"]:
                break
            # Turning points from V(r) = ev -> e^(-a(r-r_e)) = 1 +/- sqrt(ev/de)
            ratio = math.sqrt(ev / de)
            r_right = req - math.log(max(0.02, 1.0 - ratio)) / alpha
            r_left = req - math.log(1.0 + ratio) / alpha
            levels.append(
                {
                    "v": v,
                    "energy_ev": round(ev, 4),
                    "r_left": round(r_left, 3),
                    "r_right": round(r_right, 3),
                }
            )

        # Potential curve from 0.6*req to req + 2.2 A
        r_min = max(0.45, req - 0.55)
        r_max = req + 2.1
        steps = 44
        potential_curve: list[dict[str, float]] = []
        r_ex_eq = req + dr
        for i in range(steps + 1):
            r = r_min + (r_max - r_min) * (i / steps)
            vm = de * ((1.0 - math.exp(-alpha * (r - req))) ** 2)
            vh = 0.5 * (2.0 * de * (alpha**2)) * ((r - req) ** 2)
            v_ex = 0.85 * de * ((1.0 - math.exp(-alpha * (r - r_ex_eq))) ** 2) + 2.4
            potential_curve.append(
                {
                    "r": round(r, 3),
                    "v_morse": round(min(de * 1.4, vm), 3),
                    "v_harm": round(min(de * 1.6, vh), 3),
                    "v_excited": round(min(de * 1.8, v_ex), 3),
                }
            )

        # Estimate vertical Franck-Condon peak v' in excited curve at r = r_eq
        vertical_energy_in_ex = 0.85 * de * ((1.0 - math.exp(-alpha * (req - r_ex_eq))) ** 2)
        fc_peak_v = max(0, min(9, round(vertical_energy_in_ex / max(0.05, omega_e_ev * 0.85))))

        return {
            "mode": "morse",
            "de_ev": round(de, 2),
            "alpha_a": round(alpha, 2),
            "r_eq_a": round(req, 3),
            "delta_r_a": round(dr, 3),
            "omega_e_ev": round(omega_e_ev, 4),
            "anharmonicity_xe": round(xe, 4),
            "zpe_ev": round(levels[0]["energy_ev"] if levels else 0.0, 4),
            "d0_ev": round(de - (levels[0]["energy_ev"] if levels else 0.0), 4),
            "bound_levels": levels,
            "potential_curve": potential_curve,
            "fc_vertical_peak_v": fc_peak_v,
            "intuition": (
                f"With De = {de:.1f} eV and anharmonicity x_e = {xe:.4f}, {len(levels)} bound vibrational states fit below dissociation. "
                f"Excited-state bond shift Delta r_e = {dr:+.2f} A pushes vertical Franck-Condon absorption onto v' ~ {fc_peak_v}."
            ),
        }

    # Mode = "huckel"
    key = system_id if system_id in HUCKEL_SYSTEMS else "benzene"
    spec = HUCKEL_SYSTEMS[key]
    n = spec["n_atoms"]
    n_elec = spec["n_electrons"]
    cyclic = spec["cyclic"]

    # Eigenvalues in beta units (c_k where E = alpha + c_k * beta; higher +c_k = MORE negative / lower energy!)
    raw_levels: list[dict[str, Any]] = []
    if cyclic:
        for k in range(n):
            angle = (2.0 * math.pi * k) / n
            coeff = round(2.0 * math.cos(angle), 4)
            # Frost circle standard orientation: vertex down at bottom (-y in energy = +coeff)
            # We store normalized Frost circle coords with x = sin(angle), y = cos(angle)
            raw_levels.append(
                {
                    "k": k,
                    "beta_coeff": coeff,
                    "label": f"psi_{k + 1}",
                    "frost_x": round(math.sin(angle), 4),
                    "frost_y": round(-math.cos(angle), 4),  # lower energy = smaller y in SVG/chart or signed -coeff
                }
            )
    else:
        for k in range(1, n + 1):
            coeff = round(2.0 * math.cos((k * math.pi) / (n + 1)), 4)
            raw_levels.append(
                {
                    "k": k - 1,
                    "beta_coeff": coeff,
                    "label": f"psi_{k}",
                    "frost_x": 0.0,
                    "frost_y": round(-coeff / 2.0, 4),
                }
            )

    # Sort lowest energy first (highest positive coeff of beta since beta < 0)
    sorted_levels = sorted(raw_levels, key=lambda lv: (-lv["beta_coeff"], lv["k"]))
    # Group degenerate orbitals (within 1e-3) and fill electrons using Hund's rule
    orbitals: list[dict[str, Any]] = []
    idx = 0
    remaining = n_elec
    while idx < len(sorted_levels):
        c0 = sorted_levels[idx]["beta_coeff"]
        group = [sorted_levels[idx]]
        j = idx + 1
        while j < len(sorted_levels) and abs(sorted_levels[j]["beta_coeff"] - c0) < 1e-3:
            group.append(sorted_levels[j])
            j += 1
        # Assign electrons across degenerate group (1 each first, then pair up)
        counts = [0] * len(group)
        for pass_num in (0, 1):
            for g_i in range(len(group)):
                if remaining > 0 and counts[g_i] == pass_num:
                    counts[g_i] += 1
                    remaining -= 1
        for g_item, occ in zip(group, counts):
            role = "bonding" if c0 > 1e-3 else ("non-bonding" if abs(c0) <= 1e-3 else "antibonding")
            orbitals.append(
                {
                    "label": g_item["label"],
                    "beta_coeff": c0,
                    "electrons": occ,
                    "role": role,
                    "frost_x": g_item["frost_x"],
                    "frost_y": g_item["frost_y"],
                }
            )
        idx = j

    total_beta = sum(o["electrons"] * o["beta_coeff"] for o in orbitals)
    isolated_beta = 2.0 * spec["isolated_bonds"]
    deloc_beta = round(total_beta - isolated_beta, 3)

    unpaired = sum(1 for o in orbitals if o["electrons"] == 1)
    occupied_coeffs = [o["beta_coeff"] for o in orbitals if o["electrons"] > 0]
    unoccupied_coeffs = [o["beta_coeff"] for o in orbitals if o["electrons"] < 2]
    homo_coeff = min(occupied_coeffs) if occupied_coeffs else 0.0
    lumo_coeff = max(unoccupied_coeffs) if unoccupied_coeffs else 0.0
    if unpaired > 0:
        homo_lumo_gap = 0.0
    else:
        homo_lumo_gap = round(homo_coeff - lumo_coeff, 3)

    if cyclic:
        if (n_elec - 2) % 4 == 0 and unpaired == 0:
            aromaticity = f"Aromatic (4n+2 = {n_elec} pi e-)"
        elif n_elec % 4 == 0:
            aromaticity = f"Antiaromatic (4n = {n_elec} pi e-)"
        else:
            aromaticity = "Non-Aromatic Radical/Ion"
    else:
        aromaticity = "Open-Chain Conjugated Polyene"

    svg_2d, formula, exact_mass = _optional_2d_svg(spec["smiles"])

    return {
        "mode": "huckel",
        "system_id": key,
        "system_name": spec["name"],
        "n_atoms": n,
        "n_electrons": n_elec,
        "cyclic": cyclic,
        "smiles": spec["smiles"],
        "formula": formula,
        "exact_mass": exact_mass,
        "svg_2d": svg_2d,
        "aromaticity": aromaticity,
        "total_pi_energy_beta": round(total_beta, 3),
        "delocalization_beta": deloc_beta,
        "homo_lumo_gap_beta": homo_lumo_gap,
        "unpaired_electrons": unpaired,
        "orbitals": orbitals,
        "intuition": spec["note"],
    }


def evaluate_phase_dynamics(
    mode: str = "phase",
    system_id: str = "eutectic_sn_pb",
    x_b: float = 0.65,
    temp_k: float = 490.0,
    dg0_ev: float = -0.8,
    lambda_ev: float = 1.0,
    temp_et_k: float = 298.0,
) -> dict[str, Any]:
    if mode == "marcus":
        dg0 = min(1.0, max(-2.5, float(dg0_ev)))
        lam = min(2.5, max(0.3, float(lambda_ev)))
        tk = min(600.0, max(150.0, float(temp_et_k)))

        dg_act = ((lam + dg0) ** 2) / (4.0 * lam)
        # Transition coordinate q* at crossing G_R(q) = G_P(q) -> q* = (lambda + dg0)/(2*lambda)
        q_star = (lam + dg0) / (2.0 * lam)
        kb_ev = 8.617333e-5
        rel_log10_k = round(-dg_act / (kb_ev * tk * math.log(10.0)), 2)

        if abs(-dg0 - lam) < 0.08:
            regime = "Activationless Peak (-Delta G0 ~ lambda)"
        elif -dg0 > lam:
            regime = "Marcus Inverted Region (-Delta G0 > lambda)"
        else:
            regime = "Marcus Normal Region (-Delta G0 < lambda)"

        parabolas: list[dict[str, float]] = []
        for i in range(41):
            q = -0.4 + 1.8 * (i / 40.0)
            gr = lam * (q * q)
            gp = lam * ((q - 1.0) ** 2) + dg0
            parabolas.append({"q": round(q, 3), "g_react": round(gr, 3), "g_prod": round(gp, 3)})

        marcus_rate_curve: list[dict[str, float]] = []
        for i in range(31):
            neg_dg = -0.2 + 2.6 * (i / 30.0)
            dg_val = -neg_dg
            barrier = ((lam + dg_val) ** 2) / (4.0 * lam)
            log_rate = max(-18.0, -barrier / (kb_ev * tk * math.log(10.0)))
            marcus_rate_curve.append({"neg_dg0": round(neg_dg, 3), "log10_k_rel": round(log_rate, 2)})

        return {
            "mode": "marcus",
            "dg0_ev": round(dg0, 3),
            "lambda_ev": round(lam, 3),
            "temp_et_k": round(tk, 1),
            "dg_act_ev": round(dg_act, 4),
            "q_star": round(q_star, 3),
            "rel_log10_k": rel_log10_k,
            "regime": regime,
            "parabolas": parabolas,
            "marcus_rate_curve": marcus_rate_curve,
            "intuition": (
                f"With reorganization energy lambda = {lam:.2f} eV and -Delta G0 = {-dg0:+.2f} eV, "
                f"Delta G_ddagger = {dg_act:.3f} eV ({regime})."
            ),
        }

    # Mode = "phase"
    xb = min(0.99, max(0.01, float(x_b)))
    sys_key = system_id if system_id in {"ideal_raoult", "pos_azeotrope_etoh_h2o", "eutectic_sn_pb"} else "eutectic_sn_pb"

    if sys_key == "ideal_raoult":
        # Ideal Benzene-Toluene boiling lens (353 K to 384 K)
        t_cur = min(410.0, max(340.0, float(temp_k)))
        t_a, t_b = 353.0, 384.0
        # Phase curves x = 0..1
        curves = []
        for i in range(21):
            x = i / 20.0
            t_bubble = t_a + (t_b - t_a) * x
            t_dew = 1.0 / (x / t_b + (1.0 - x) / t_a) if 0 < x < 1 else t_bubble
            # Exaggerate slight lens width so ideal distillation plates read clearly
            t_dew_lens = t_bubble + 9.0 * x * (1.0 - x)
            curves.append({"x": round(x, 2), "upper": round(t_dew_lens, 1), "lower": round(t_bubble, 1)})

        t_low = t_a + (t_b - t_a) * xb
        t_high = t_low + 9.0 * xb * (1.0 - xb)
        if t_cur < t_low:
            region = "Single Liquid Phase"
            x_left, x_right, frac_left, frac_right = xb, xb, 100.0, 0.0
            left_label, right_label = "Liquid", "None"
        elif t_cur > t_high:
            region = "Single Vapor Phase"
            x_left, x_right, frac_left, frac_right = xb, xb, 0.0, 100.0
            left_label, right_label = "None", "Vapor"
        else:
            region = "Two-Phase Liquid + Vapor Lens"
            # Invert linear bubble line for x_liq and estimate x_vap on upper curve
            x_left = max(0.0, min(1.0, (t_cur - t_a) / (t_b - t_a)))
            # Numerically bracket upper curve crossing >= xb
            x_right = xb
            for probe in [k / 200.0 for k in range(int(xb * 200), 201)]:
                tu = t_a + (t_b - t_a) * probe + 9.0 * probe * (1.0 - probe)
                if tu >= t_cur:
                    x_right = probe
                    break
            span = max(0.01, x_right - x_left)
            frac_left = round(max(0.0, min(100.0, ((x_right - xb) / span) * 100.0)), 1)
            frac_right = round(100.0 - frac_left, 1)
            left_label, right_label = "Liquid", "Vapor"

        return {
            "mode": "phase",
            "system_id": sys_key,
            "system_name": "Ideal Liquid-Vapor Lens (Benzene / Toluene)",
            "t_min": 340.0,
            "t_max": 400.0,
            "x_b": round(xb, 2),
            "temp_k": round(t_cur, 1),
            "region": region,
            "tie_line_left": round(x_left, 3),
            "tie_line_right": round(x_right, 3),
            "frac_left_pct": frac_left,
            "frac_right_pct": frac_right,
            "left_phase": left_label,
            "right_phase": right_label,
            "curves": curves,
            "intuition": "Ideal Raoult mixtures separate cleanly via repeated tie-line theoretical plates from x_liq to enriched x_vap.",
        }

    if sys_key == "pos_azeotrope_etoh_h2o":
        t_cur = min(385.0, max(340.0, float(temp_k)))
        x_az, t_az = 0.89, 351.2
        t_w, t_e = 373.2, 351.5

        def _bubble(x: float) -> float:
            if x <= x_az:
                s = (x_az - x) / x_az
                return t_az + (t_w - t_az) * (s**1.4)
            s = (x - x_az) / (1.0 - x_az)
            return t_az + (t_e - t_az) * (s**1.3)

        def _dew(x: float) -> float:
            return _bubble(x) + 11.0 * abs(x - x_az) * (1.0 - abs(x - x_az)) * 0.55

        curves = [{"x": round(i / 20.0, 2), "upper": round(_dew(i / 20.0), 1), "lower": round(_bubble(i / 20.0), 1)} for i in range(21)]
        tb = _bubble(xb)
        td = _dew(xb)
        if t_cur < tb:
            region, x_left, x_right, frac_left, frac_right = "Single Liquid", xb, xb, 100.0, 0.0
            left_label, right_label = "Liquid", "None"
        elif t_cur > td:
            region, x_left, x_right, frac_left, frac_right = "Single Vapor", xb, xb, 0.0, 100.0
            left_label, right_label = "None", "Vapor"
        else:
            region = "Two-Phase Liquid + Vapor (Azeotropic Barrier at x = 0.89)"
            x_left = max(0.0, min(0.99, xb - 0.12))
            x_right = min(x_az if xb < x_az else 1.0, xb + 0.12)
            span = max(0.01, x_right - x_left)
            frac_left = round(max(0.0, min(100.0, ((x_right - xb) / span) * 100.0)), 1)
            frac_right = round(100.0 - frac_left, 1)
            left_label, right_label = "Liquid", "Vapor"

        return {
            "mode": "phase",
            "system_id": sys_key,
            "system_name": "Minimum-Boiling Azeotrope (Water / Ethanol)",
            "t_min": 340.0,
            "t_max": 385.0,
            "x_b": round(xb, 2),
            "temp_k": round(t_cur, 1),
            "region": region,
            "tie_line_left": round(x_left, 3),
            "tie_line_right": round(x_right, 3),
            "frac_left_pct": frac_left,
            "frac_right_pct": frac_right,
            "left_phase": left_label,
            "right_phase": right_label,
            "curves": curves,
            "intuition": "At x_EtOH = 0.89 (95.6 wt%), liquid and vapor touch at 351.2 K so fractional distillation cannot cross the azeotrope.",
        }

    # Binary Eutectic Sn-Pb alloy: T_Sn = 505 K, T_Pb = 600 K, Eutectic at x_Pb = 0.26, T_eut = 456 K
    t_cur = min(630.0, max(410.0, float(temp_k)))
    t_sn, t_pb, x_eut, t_eut = 505.0, 600.0, 0.26, 456.0

    def _liquidus(x: float) -> float:
        if x <= x_eut:
            return t_sn - ((t_sn - t_eut) / x_eut) * x
        return t_eut + ((t_pb - t_eut) / (1.0 - x_eut)) * (x - x_eut)

    curves = [{"x": round(i / 20.0, 2), "upper": round(_liquidus(i / 20.0), 1), "lower": t_eut} for i in range(21)]
    t_liq = _liquidus(xb)
    if t_cur >= t_liq:
        region = "Single Homogeneous Liquid Alloy"
        x_left, x_right, frac_left, frac_right = xb, xb, 100.0, 0.0
        left_label, right_label = "Liquid", "None"
    elif t_cur < t_eut:
        region = "Solid alpha (Sn-rich) + Solid beta (Pb-rich)"
        x_left, x_right = 0.0, 1.0
        frac_left = round((1.0 - xb) * 100.0, 1)
        frac_right = round(100.0 - frac_left, 1)
        left_label, right_label = "Solid alpha", "Solid beta"
    elif xb < x_eut:
        region = "Two-Phase: Solid alpha + Liquid"
        x_left = 0.02
        x_right = min(x_eut, max(xb + 0.01, x_eut * ((t_sn - t_cur) / (t_sn - t_eut))))
        span = max(0.01, x_right - x_left)
        frac_left = round(max(0.0, min(100.0, ((x_right - xb) / span) * 100.0)), 1)
        frac_right = round(100.0 - frac_left, 1)
        left_label, right_label = "Solid alpha", "Liquid"
    else:
        region = "Two-Phase: Liquid + Solid beta"
        x_left = max(x_eut, x_eut + (1.0 - x_eut) * ((t_cur - t_eut) / (t_pb - t_eut)))
        x_right = 0.98
        span = max(0.01, x_right - x_left)
        frac_left = round(max(0.0, min(100.0, ((x_right - xb) / span) * 100.0)), 1)
        frac_right = round(100.0 - frac_left, 1)
        left_label, right_label = "Liquid", "Solid beta"

    return {
        "mode": "phase",
        "system_id": sys_key,
        "system_name": "Binary Eutectic Solder (Sn / Pb)",
        "t_min": 410.0,
        "t_max": 620.0,
        "x_b": round(xb, 2),
        "temp_k": round(t_cur, 1),
        "region": region,
        "tie_line_left": round(x_left, 3),
        "tie_line_right": round(x_right, 3),
        "frac_left_pct": frac_left,
        "frac_right_pct": frac_right,
        "left_phase": left_label,
        "right_phase": right_label,
        "curves": curves,
        "intuition": f"Eutectic composition (x_Pb = 0.26) melts sharply at 456 K (183 C), lower than pure Sn (505 K) or pure Pb (600 K).",
    }
