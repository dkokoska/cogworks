"""Advanced Physical Organic Chemistry, Pericyclics & Stereoelectronic Engine for `orgo` (`physorg-lab`)."""

from __future__ import annotations

import math
from typing import Any

_HAMMETT_REACTIONS: dict[str, dict[str, Any]] = {
    "benzoic_pka": {
        "id": "benzoic_pka",
        "label": "Benzoic Acid Ionization (ArCO2H -> ArCO2-)",
        "rho": 1.00,
        "sigma_scale": "sigma",
        "charge_sign": "Negative carboxylate buildup at alpha-carbonyl",
        "intuition": "Reference Hammett scale (rho = +1.00 by definition): EWG stabilizes the benzoate anion via induction/resonance.",
    },
    "sn1_cumyl": {
        "id": "sn1_cumyl",
        "label": "Cumyl Chloride Solvolysis (SN1 Carbocation, sigma+)",
        "rho": -4.54,
        "sigma_scale": "sigma_plus",
        "charge_sign": "Strong POSITIVE benzylic carbocation in rate-determining step",
        "intuition": "Because positive charge builds adjacent to the ring, strong pi-donors like p-OMe/p-NMe2 donate by direct resonance (sigma+ = -0.78/-1.70), accelerating SN1 dramatically!",
    },
    "ester_hydrolysis": {
        "id": "ester_hydrolysis",
        "label": "Ethyl Benzoate Basic Hydrolysis (B_AC2, OH-)",
        "rho": 2.23,
        "sigma_scale": "sigma",
        "charge_sign": "Negative tetrahedral alkoxide intermediate formed on RDS addition",
        "intuition": "Positive rho (+2.23) proves nucleophilic OH- attack adds negative charge into the carbonyl center.",
    },
    "e2_arylethyl": {
        "id": "e2_arylethyl",
        "label": "2-Arylethyl Bromide E2 Elimination (EtO-)",
        "rho": 2.15,
        "sigma_scale": "sigma",
        "charge_sign": "Carbanion-like negative charge buildup at beta-benzylic C",
        "intuition": "Large positive rho (+2.15) proves an E1cb-like E2 transition state where C-H deprotonation leads C-Br cleavage.",
    },
    "phenol_pka": {
        "id": "phenol_pka",
        "label": "Phenol Deprotonation (ArOH -> ArO-, sigma-)",
        "rho": 2.23,
        "sigma_scale": "sigma_minus",
        "charge_sign": "Phenoxide lone pair delocalizes directly onto para pi-acceptors (NO2, CN)",
        "intuition": "Because O- can push negative charge directly into p-NO2 via Quinonoid resonance, p-NO2 uses sigma- (+1.27) rather than regular sigma (+0.78)!",
    },
}

_SUBSTITUENTS: list[dict[str, Any]] = [
    {"id": "p-NMe2", "label": "p-NMe2 (Strong EDG)", "sigma": -0.83, "sigma_plus": -1.70, "sigma_minus": -0.12},
    {"id": "p-OMe", "label": "p-OMe (Resonance EDG)", "sigma": -0.27, "sigma_plus": -0.78, "sigma_minus": -0.26},
    {"id": "p-Me", "label": "p-Me (Weak EDG)", "sigma": -0.17, "sigma_plus": -0.31, "sigma_minus": -0.17},
    {"id": "H", "label": "H (Reference)", "sigma": 0.00, "sigma_plus": 0.00, "sigma_minus": 0.00},
    {"id": "p-Cl", "label": "p-Cl (Halogen Inductive)", "sigma": 0.23, "sigma_plus": 0.11, "sigma_minus": 0.19},
    {"id": "m-Cl", "label": "m-Cl (Meta Inductive)", "sigma": 0.37, "sigma_plus": 0.40, "sigma_minus": 0.37},
    {"id": "p-CF3", "label": "p-CF3 (Pure EWG)", "sigma": 0.54, "sigma_plus": 0.61, "sigma_minus": 0.65},
    {"id": "p-NO2", "label": "p-NO2 (Strong pi-EWG)", "sigma": 0.78, "sigma_plus": 0.79, "sigma_minus": 1.27},
]
_SUB_BY_ID = {s["id"]: s for s in _SUBSTITUENTS}

_PERICYCLIC_RULES: dict[str, dict[str, Any]] = {
    "electro_4e": {
        "id": "electro_4e",
        "label": "4pi Electrocyclization (1,3-Butadiene <-> Cyclobutene)",
        "pi_electrons": 4,
        "thermal": {
            "mode": "Conrotatory Allowed (Symmetry Allowed)",
            "frontier_mo": "Psi2 HOMO (1 internal node, terminal lobes anti-symmetric)",
            "stereochem": "trans,trans-1,4-dimethylbutadiene -> cis-3,4-dimethylcyclobutene; cis,trans -> trans",
            "allowed": True,
            "explanation": "4n pi thermal HOMO (Psi2) puts opposite signs on top lobes at C1 and C4—both termini rotate in the SAME direction (conrotatory) to overlap in phase.",
        },
        "photochemical": {
            "mode": "Disrotatory Allowed (Excited State)",
            "frontier_mo": "Psi3* LUMO becomes SOMO/HOMO* (2 nodes, symmetric ends)",
            "stereochem": "cis,trans-diene -> cis-3,4-cyclobutene; trans,trans -> trans",
            "allowed": True,
            "explanation": "h*nu promotes an electron into Psi3*, switching terminal lobe phases to IN-PHASE so opposite-direction disrotation overlaps constructively.",
        },
    },
    "electro_6e": {
        "id": "electro_6e",
        "label": "6pi Electrocyclization (1,3,5-Hexatriene <-> Cyclohexadiene)",
        "pi_electrons": 6,
        "thermal": {
            "mode": "Disrotatory Allowed (Symmetry Allowed)",
            "frontier_mo": "Psi3 HOMO (2 nodes, terminal lobes symmetric)",
            "stereochem": "(2E,4Z,6E)-octatriene -> cis-5,6-dimethyl-1,3-cyclohexadiene",
            "allowed": True,
            "explanation": "4n+2 pi thermal HOMO (Psi3) holds matching top-lobe signs at C1 and C6—inward disrotation overlaps constructively in an aromatic transition state!",
        },
        "photochemical": {
            "mode": "Conrotatory Allowed (Excited State)",
            "frontier_mo": "Psi4* excited HOMO* (3 nodes, anti-symmetric ends)",
            "stereochem": "Flips diastereoselectivity relative to thermal ring closure!",
            "allowed": True,
            "explanation": "Photoexcitation flips phase parity (odd number of nodes = 3), forcing conrotatory motion to avoid an antibonding node.",
        },
    },
    "electro_8e": {
        "id": "electro_8e",
        "label": "8pi Electrocyclization (Octatetraene Cascade)",
        "pi_electrons": 8,
        "thermal": {
            "mode": "Conrotatory Allowed (4n = 8pi Thermal)",
            "frontier_mo": "Psi4 HOMO (3 nodes, terminal lobes anti-symmetric)",
            "stereochem": "Follows 4n conrotatory parity identically to 4pi cyclobutene.",
            "allowed": True,
            "explanation": "Nicolaou endiandric acid cascade: first 8pi conrotatory ring closure sets up a subsequent 6pi disrotatory closure selectively!",
        },
        "photochemical": {
            "mode": "Disrotatory Allowed (Excited State)",
            "frontier_mo": "Psi5* excited state (4 nodes, terminal lobes symmetric)",
            "stereochem": "Disrotatory reversal under UV excitation.",
            "allowed": True,
            "explanation": "8pi + h*nu matches 4n excited state symmetry (disrotatory).",
        },
    },
    "cycloadd_4_2": {
        "id": "cycloadd_4_2",
        "label": "[4+2] Diels-Alder Cycloaddition (4n+2 Aromatic TS)",
        "pi_electrons": 6,
        "thermal": {
            "mode": "Supra-Supra [4s + 2s] Thermally Allowed (Endo Favored)",
            "frontier_mo": "Diene HOMO (Psi2, anti-symmetric) <-> Dienophile LUMO (pi*, anti-symmetric)",
            "stereochem": "100% syn-addition on both diene and dienophile; secondary orbital interactions favor ENDO kinetically.",
            "allowed": True,
            "explanation": "Both HOMO(diene) and LUMO(dienophile) share antisymmetric phase signs at ends, allowing simultaneous bonding without antarafacial strain.",
        },
        "photochemical": {
            "mode": "Supra-Supra Photochemically FORBIDDEN (Requires [4s+2a])",
            "frontier_mo": "Excited Diene Psi3* (symmetric) mismatches Alkene pi* (antisymmetric)",
            "stereochem": "Concerted supra-supra thermal path fails symmetry conservation.",
            "allowed": False,
            "explanation": "Under UV h*nu, 6-electron [4s+2s] hits an orbital symmetry barrier and decays or pursues stepwise radical/diradical paths.",
        },
    },
    "cycloadd_2_2": {
        "id": "cycloadd_2_2",
        "label": "[2+2] Alkene Cycloaddition (4pi Cyclobutane Synthesis)",
        "pi_electrons": 4,
        "thermal": {
            "mode": "Supra-Supra [2s + 2s] Thermally FORBIDDEN",
            "frontier_mo": "Alkene HOMO (Psi1, symmetric) vs Alkene LUMO (pi*, anti-symmetric)",
            "stereochem": "Only strained ketenes [2s + 2a] or stepwise zwitterions succeed thermally.",
            "allowed": False,
            "explanation": "One terminus matches (+/+) while the other clashes (+/-), leaving a bonding-antibonding correlation wall ~180+ kJ/mol high!",
        },
        "photochemical": {
            "mode": "Supra-Supra [2s + 2s] Photochemically ALLOWED",
            "frontier_mo": "Excited SOMO/LUMO (pi*, anti-symmetric) <-> Ground Alkene LUMO (pi*, anti-symmetric)",
            "stereochem": "Clean Paterno-Buchi oxetane & UV dimerization stereoretention.",
            "allowed": True,
            "explanation": "Promoting one pi electron into pi* creates matching antisymmetric signs across both termini—turning cyclobutane ring closure fast!",
        },
    },
}


def evaluate_physorg(
    mode: str = "hammett",
    reaction_id: str = "sn1_cumyl",
    substituent_id: str = "p-OMe",
    pericyclic_id: str = "electro_6e",
    condition: str = "thermal",
    temp_k: float = 298.15,
    ts_symmetry: str = "symmetric",
    dg_conf_kj: float = 7.0,
    ddg_ts_kj: float = 9.0,
) -> dict[str, Any]:
    """Evaluate Hammett LFER, Woodward-Hoffmann pericyclics, and Primary/Secondary KIE + Curtin-Hammett kinetics."""
    mode = mode if mode in {"hammett", "pericyclic", "kie_curtin"} else "hammett"

    # 1) Hammett LFER
    rxn = _HAMMETT_REACTIONS.get(reaction_id, _HAMMETT_REACTIONS["sn1_cumyl"])
    sub = _SUB_BY_ID.get(substituent_id, _SUB_BY_ID["p-OMe"])
    rho = float(rxn["rho"])
    scale_key = rxn["sigma_scale"]
    sigma_val = float(sub[scale_key])
    log_rate = round(rho * sigma_val, 3)
    rate_ratio = round(10.0 ** max(-6.0, min(6.0, log_rate)), 4)

    plot_points = []
    for s in _SUBSTITUENTS:
        sv = float(s[scale_key])
        y = round(rho * sv, 3)
        plot_points.append({"id": s["id"], "sigma": sv, "log_k": y, "rate_ratio": round(10.0 ** max(-6.0, min(6.0, y)), 4)})

    # 2) Woodward-Hoffmann Pericyclics
    peri = _PERICYCLIC_RULES.get(pericyclic_id, _PERICYCLIC_RULES["electro_6e"])
    cond = "photochemical" if condition == "photochemical" else "thermal"
    cond_data = peri[cond]
    huckel_class = "4n+2 (Aromatic TS thermally)" if (peri["pi_electrons"] % 4 == 2) else "4n (Mobius Conrotatory thermally)"

    # 3) Primary KIE + Curtin-Hammett
    t_k = max(150.0, min(600.0, float(temp_k)))
    # Approximate ZPE stretch frequency difference for C-H (~2950 cm^-1) -> C-D (~2160 cm^-1)
    # Scaled by TS symmetry factor (1.0 for symmetric collinear, 0.38 early/late asymmetric)
    sym_factor = 1.0 if ts_symmetry == "symmetric" else 0.42
    # hc*delta_nu / R in Kelvin = 1.4388 * (2950 - 2160) * 0.5 = ~568 K max effective barrier difference
    effective_delta_theta_k = 578.0 * sym_factor
    primary_kie = round(math.exp(effective_delta_theta_k / t_k), 2)
    secondary_sp3_to_sp2 = 1.19 if ts_symmetry != "early" else 1.05
    secondary_inverse = 0.84

    # Curtin-Hammett: [B]/[A] eq = exp(-dG_conf / RT), Product A/B ratio governed solely by ddG_TS
    rt_kj = 8.31446e-3 * t_k
    keq_conf = math.exp(-float(dg_conf_kj) / rt_kj)
    minor_conformer_pct = (keq_conf / (1.0 + keq_conf)) * 100.0
    # Product ratio from minor conformer vs major conformer using ddG_TS = G‡_major - G‡_minor
    prod_ratio = math.exp(float(ddg_ts_kj) / rt_kj)
    minor_path_product_pct = (prod_ratio / (1.0 + prod_ratio)) * 100.0

    return {
        "mode": mode,
        "hammett": {
            "reactions": [{"id": v["id"], "label": v["label"], "rho": v["rho"]} for v in _HAMMETT_REACTIONS.values()],
            "substituents": _SUBSTITUENTS,
            "reaction_id": rxn["id"],
            "reaction_label": rxn["label"],
            "rho": rho,
            "sigma_scale": scale_key,
            "substituent_id": sub["id"],
            "sigma_value": sigma_val,
            "log_kx_kh": log_rate,
            "kx_kh_ratio": rate_ratio,
            "charge_sign": rxn["charge_sign"],
            "intuition": rxn["intuition"],
            "plot_points": plot_points,
        },
        "pericyclic": {
            "reactions": [{"id": v["id"], "label": v["label"], "pi_electrons": v["pi_electrons"]} for v in _PERICYCLIC_RULES.values()],
            "reaction_id": peri["id"],
            "label": peri["label"],
            "pi_electrons": peri["pi_electrons"],
            "huckel_class": huckel_class,
            "condition": cond,
            "mode_result": cond_data["mode"],
            "frontier_mo": cond_data["frontier_mo"],
            "stereochem": cond_data["stereochem"],
            "allowed": cond_data["allowed"],
            "explanation": cond_data["explanation"],
        },
        "kie_curtin": {
            "temp_k": round(t_k, 1),
            "ts_symmetry": "symmetric" if ts_symmetry == "symmetric" else "asymmetric",
            "primary_kie": primary_kie,
            "secondary_alpha_normal": secondary_sp3_to_sp2,
            "secondary_alpha_inverse": secondary_inverse,
            "dg_conf_kj": round(float(dg_conf_kj), 2),
            "ddg_ts_kj": round(float(ddg_ts_kj), 2),
            "minor_conformer_pct": round(minor_conformer_pct, 2),
            "minor_path_product_pct": round(minor_path_product_pct, 1),
            "product_ratio": round(prod_ratio, 2),
            "kie_note": (
                f"kH/kD = {primary_kie} at {t_k:.0f} K: {'Maximal symmetric C-H cleavage at TS' if ts_symmetry == 'symmetric' else 'Early/late asymmetric TS retains partial zero-point energy difference'}."
            ),
            "curtin_note": (
                f"Even though the reactive conformer sits {dg_conf_kj:.1f} kJ/mol uphill (only {minor_conformer_pct:.1f}% populated!), "
                f"it yields {minor_path_product_pct:.1f}% of product whenever its TS barrier sits {ddg_ts_kj:.1f} kJ/mol lower!"
            ),
        },
    }
