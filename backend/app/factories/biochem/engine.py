"""Deterministic Biochemistry simulation engine (Michaelis–Menten, DNA→Protein Mutation, RDKit Drug/BBB)."""

from __future__ import annotations

import math
from typing import Any

from app.factories.biochem.data import BIOCHEM_PRESET_MOLECULES
from app.factories.orgo.chemistry import analyze_smiles

_CODON_TABLE: dict[str, tuple[str, str]] = {
    "UUU": ("Phe", "F"), "UUC": ("Phe", "F"), "UUA": ("Leu", "L"), "UUG": ("Leu", "L"),
    "CUU": ("Leu", "L"), "CUC": ("Leu", "L"), "CUA": ("Leu", "L"), "CUG": ("Leu", "L"),
    "AUU": ("Ile", "I"), "AUC": ("Ile", "I"), "AUA": ("Ile", "I"), "AUG": ("Met", "M"),
    "GUU": ("Val", "V"), "GUC": ("Val", "V"), "GUA": ("Val", "V"), "GUG": ("Val", "V"),
    "UCU": ("Ser", "S"), "UCC": ("Ser", "S"), "UCA": ("Ser", "S"), "UCG": ("Ser", "S"),
    "CCU": ("Pro", "P"), "CCC": ("Pro", "P"), "CCA": ("Pro", "P"), "CCG": ("Pro", "P"),
    "ACU": ("Thr", "T"), "ACC": ("Thr", "T"), "ACA": ("Thr", "T"), "ACG": ("Thr", "T"),
    "GCU": ("Ala", "A"), "GCC": ("Ala", "A"), "GCA": ("Ala", "A"), "GCG": ("Ala", "A"),
    "UAU": ("Tyr", "Y"), "UAC": ("Tyr", "Y"), "UAA": ("STOP", "*"), "UAG": ("STOP", "*"),
    "CAU": ("His", "H"), "CAC": ("His", "H"), "CAA": ("Gln", "Q"), "CAG": ("Gln", "Q"),
    "AAU": ("Asn", "N"), "AAC": ("Asn", "N"), "AAA": ("Lys", "K"), "AAG": ("Lys", "K"),
    "GAU": ("Asp", "D"), "GAC": ("Asp", "D"), "GAA": ("Glu", "E"), "GAG": ("Glu", "E"),
    "UGU": ("Cys", "C"), "UGC": ("Cys", "C"), "UGA": ("STOP", "*"), "UGG": ("Trp", "W"),
    "CGU": ("Arg", "R"), "CGC": ("Arg", "R"), "CGA": ("Arg", "R"), "CGG": ("Arg", "R"),
    "AGU": ("Ser", "S"), "AGC": ("Ser", "S"), "AGA": ("Arg", "R"), "AGG": ("Arg", "R"),
    "GGU": ("Gly", "G"), "GGC": ("Gly", "G"), "GGA": ("Gly", "G"), "GGG": ("Gly", "G"),
}

# Wild-type Hemoglobin beta-chain start segment (positions 1..7: Met-Val-His-Leu-Thr-Pro-Glu-Glu-Lys)
WILD_TYPE_DNA = "ATGGTGCATCTGACTCCTGAGGAGAAG"

MUTATION_PRESETS: dict[str, dict[str, str]] = {
    "wild_type": {
        "name": "Wild-Type Hemoglobin β (Normal)",
        "dna": WILD_TYPE_DNA,
        "note": "Codon 7 is GAG → negatively charged Glutamate keeps red blood cells supple.",
    },
    "silent": {
        "name": "Silent Wobble Mutation (GAG → GAA)",
        "dna": "ATGGTGCATCTGACTCCTGAAGAGAAG",
        "note": "Position 21 flipped G → A, yet both GAG and GAA code for Glutamate (Glu)—zero protein impact!",
    },
    "sickle_missense": {
        "name": "Sickle-Cell Missense (GAG → GTG)",
        "dna": "ATGGTGCATCTGACTCCTGTGGAGAAG",
        "note": "Single A → T swap changes hydrophilic Glutamate (E) to hydrophobic Valine (V), sparking HbS fiber clumping!",
    },
    "nonsense": {
        "name": "Premature Nonsense Stop (GAG → TAG)",
        "dna": "ATGGTGCATCTGACTCCTTAGGAGAAG",
        "note": "G → T turns Glu into a UAG STOP codon mid-protein, truncating hemoglobin prematurely!",
    },
    "frameshift": {
        "name": "1-Base Frameshift Deletion",
        "dna": "ATGGTGCATCTGACTCCTGAGAGAAG",
        "note": "Deleting a single 'G' shifts every downstream 3-letter codon out of phase into scrambled amino acids!",
    },
}


def simulate_enzyme_kinetics(
    vmax: float = 100.0,
    km: float = 20.0,
    inhibitor_type: str = "none",
    inhibitor_conc: float = 30.0,
    ki: float = 15.0,
) -> dict[str, Any]:
    v_max = max(20.0, min(250.0, float(vmax)))
    k_m = max(5.0, min(100.0, float(km)))
    i_conc = max(0.0, min(150.0, float(inhibitor_conc)))
    k_i = max(1.0, min(100.0, float(ki)))
    itype = inhibitor_type if inhibitor_type in {"none", "competitive", "noncompetitive", "uncompetitive"} else "none"

    alpha = 1.0 + (i_conc / k_i) if itype in {"competitive", "noncompetitive"} else 1.0
    alpha_prime = 1.0 + (i_conc / k_i) if itype in {"noncompetitive", "uncompetitive"} else 1.0

    vmax_app = round(v_max / alpha_prime, 2)
    km_app = round(k_m * alpha / alpha_prime, 2)

    s_max = max(120.0, k_m * 8.0)
    curve: list[dict[str, float]] = []
    for step in range(25):
        s = round((s_max * step) / 24.0, 2)
        v_base = (v_max * s) / (k_m + s) if s > 0 else 0.0
        v_inh = (v_max * s) / (k_m * alpha + s * alpha_prime) if s > 0 else 0.0
        curve.append({"s": s, "v_baseline": round(v_base, 2), "v_inhibited": round(v_inh, 2)})

    if itype == "none" or i_conc <= 0.01:
        note = "Uninhibited baseline: half-max velocity (Vmax/2) occurs strictly at [S] = Km."
    elif itype == "competitive":
        note = f"Competitive blocker raises apparent Km from {k_m:.1f} → {km_app:.1f}, while high [S] still converges back to Vmax = {v_max:.0f}."
    elif itype == "noncompetitive":
        note = f"Allosteric non-competitive inhibitor cuts Vmax_app from {v_max:.0f} → {vmax_app:.1f} while leaving Km unchanged at {km_app:.1f}."
    else:
        note = f"Uncompetitive blocker locks ES complex: BOTH Vmax_app ({vmax_app:.1f}) and Km_app ({km_app:.1f}) drop proportionally."

    return {
        "vmax": v_max,
        "km": k_m,
        "inhibitor_type": itype,
        "inhibitor_conc": i_conc,
        "ki": k_i,
        "vmax_app": vmax_app,
        "km_app": km_app,
        "curve": curve,
        "takeaway": note,
    }


def _translate_dna(clean_dna: str) -> tuple[str, list[dict[str, str]]]:
    mrna = clean_dna.replace("T", "U")
    residues: list[dict[str, str]] = []
    for idx in range(0, len(mrna) - 2, 3):
        codon = mrna[idx : idx + 3]
        aa3, aa1 = _CODON_TABLE.get(codon, ("Xaa", "?"))
        residues.append({"codon": codon, "dna_codon": clean_dna[idx : idx + 3], "aa3": aa3, "aa1": aa1})
        if aa3 == "STOP":
            break
    return mrna, residues


def translate_dna_mutation(dna_seq: str = WILD_TYPE_DNA, preset_id: str | None = None) -> dict[str, Any]:
    preset_info = MUTATION_PRESETS.get(preset_id or "")
    raw_seq = preset_info["dna"] if preset_info else dna_seq
    clean = "".join(c for c in (raw_seq or WILD_TYPE_DNA).upper() if c in {"A", "T", "C", "G"})
    if len(clean) < 3:
        clean = WILD_TYPE_DNA

    _, wt_res = _translate_dna(WILD_TYPE_DNA)
    mrna, cur_res = _translate_dna(clean)

    wt_aa1 = "".join(r["aa1"] for r in wt_res)
    cur_aa1 = "".join(r["aa1"] for r in cur_res)

    changed_indices = [
        i for i in range(max(len(wt_res), len(cur_res)))
        if i >= len(wt_res) or i >= len(cur_res) or wt_res[i]["aa3"] != cur_res[i]["aa3"]
    ]
    for i, r in enumerate(cur_res):
        r["changed"] = "true" if i in changed_indices else "false"

    if clean == WILD_TYPE_DNA:
        classification = "Wild-Type (Unchanged)"
        note = MUTATION_PRESETS["wild_type"]["note"]
    elif len(clean) != len(WILD_TYPE_DNA) and abs(len(clean) - len(WILD_TYPE_DNA)) % 3 != 0:
        classification = "Frameshift Mutation"
        note = f"Length changed ({len(clean)} vs {len(WILD_TYPE_DNA)} nt, not divisible by 3), shifting {len(changed_indices)} codons downstream!"
    elif any(r["aa3"] == "STOP" for r in cur_res) and len(cur_res) < len(wt_res):
        classification = "Nonsense Mutation (Premature STOP)"
        note = "Translation terminated early at a premature STOP codon, truncating the folded chain."
    elif not changed_indices:
        classification = "Silent (Synonymous) Mutation"
        note = "DNA sequence changed, yet codon degeneracy preserved every amino acid identically!"
    else:
        classification = "Missense Mutation"
        first_idx = changed_indices[0]
        from_aa = wt_res[first_idx]["aa3"] if first_idx < len(wt_res) else "—"
        to_aa = cur_res[first_idx]["aa3"] if first_idx < len(cur_res) else "—"
        note = preset_info["note"] if preset_info else f"Codon #{first_idx + 1} switched {from_aa} → {to_aa}, altering local surface chemistry."

    return {
        "dna": clean,
        "mrna": mrna,
        "wild_type_dna": WILD_TYPE_DNA,
        "wild_type_protein": wt_aa1,
        "protein": cur_aa1,
        "residues": cur_res,
        "classification": classification,
        "changed_count": len(changed_indices),
        "takeaway": note,
        "presets": [{"id": k, "name": v["name"], "dna": v["dna"]} for k, v in MUTATION_PRESETS.items()],
    }


def analyze_bio_molecule(smiles: str) -> dict[str, Any]:
    base = analyze_smiles(smiles)
    mw = float(base["mw"])
    clogp = float(base["clogp"])
    tpsa = float(base["tpsa"])
    hbd = int(base["hbd"])
    hba = int(base["hba"])

    lipinski_checks = [
        {"rule": "MW ≤ 500 Da", "value": f"{mw} Da", "pass": mw <= 500.0},
        {"rule": "cLogP ≤ 5.0", "value": f"{clogp}", "pass": clogp <= 5.0},
        {"rule": "H-Bond Donors ≤ 5", "value": str(hbd), "pass": hbd <= 5},
        {"rule": "H-Bond Acceptors ≤ 10", "value": str(hba), "pass": hba <= 10},
    ]
    violations = sum(1 for c in lipinski_checks if not c["pass"])
    oral_pass = violations <= 1

    bbb_pass = tpsa <= 90.0 and mw <= 450.0 and -0.5 <= clogp <= 5.0 and hbd <= 3
    bbb_note = (
        "Likely crosses the blood–brain barrier passively (compact, low TPSA ≤ 90 Å², low HBD)."
        if bbb_pass
        else "Blocked/limited from passive BBB crossing (polar surface area or H-bond shell too large without an active ferry)."
    )

    canon = base.get("canonical_smiles") or ""
    matched = next((p for p in BIOCHEM_PRESET_MOLECULES if p["smiles"] == canon or p["smiles"] == smiles.strip()), None)

    return {
        **base,
        "smiles": canon,
        "preset_name": matched["name"] if matched else "Custom Molecule",
        "drug_class": matched["class"] if matched else "Custom Structure",
        "bio_note": matched["note"] if matched else "Evaluated live via RDKit physicochemical + CNS BBB rules.",
        "lipinski_checks": lipinski_checks,
        "lipinski_violations": violations,
        "oral_druglike": oral_pass,
        "bbb_permeable": bbb_pass,
        "bbb_note": bbb_note,
    }
