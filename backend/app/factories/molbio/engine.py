"""Deterministic electrophoresis, restriction/qPCR, pedigree/linkage & microbe/operon engines for molbio."""

from __future__ import annotations

import math
from typing import Any

from app.factories.molbio.data import (
    ANTIMICROBIAL_AGENTS,
    DNA_DIGEST_PRESETS,
    GEL_PROTEIN_PRESETS,
    MICROBE_ORGANISMS,
    PEDIGREE_CASES,
)

_PROT_MAP = {p["id"]: p for p in GEL_PROTEIN_PRESETS}
_DNA_MAP = {d["id"]: d for d in DNA_DIGEST_PRESETS}
_PED_MAP = {p["id"]: p for p in PEDIGREE_CASES}
_ORG_MAP = {o["id"]: o for o in MICROBE_ORGANISMS}
_DRUG_MAP = {a["id"]: a for a in ANTIMICROBIAL_AGENTS}


def _protein_migration_pct(kda: float) -> float:
    """Log-linear migration % from top (250 kDa -> 8%) to bottom (2 kDa -> 94%)."""
    k = max(1.5, min(280.0, float(kda)))
    lo = math.log10(2.0)
    hi = math.log10(260.0)
    frac = (hi - math.log10(k)) / (hi - lo)
    return round(8.0 + max(0.0, min(1.0, frac)) * 86.0, 1)


def _dna_migration_pct(kb: float) -> float:
    """Log-linear migration % on 10 kb -> 0.4 kb agarose ladder."""
    size = max(0.3, min(12.0, float(kb)))
    lo = math.log10(0.35)
    hi = math.log10(11.0)
    frac = (hi - math.log10(size)) / (hi - lo)
    return round(8.0 + max(0.0, min(1.0, frac)) * 86.0, 1)


def evaluate_gel_blot(
    mode: str = "protein",
    protein_preset: str = "igg_antibody",
    gel_condition: str = "sds_reducing",
    blot_type: str = "coomassie",
    dna_preset: str = "circular_plasmid_6kb",
    enzymes: list[str] | None = None,
    pcr_cycles: int = 10,
    delta_delta_ct: float = -3.0,
) -> dict[str, Any]:
    """Simulate SDS-PAGE / Native gels, Western vs Coomassie, or Restriction digests + RT-qPCR."""
    m = (mode or "protein").lower()
    if m == "dna":
        dmeta = _DNA_MAP.get(dna_preset) or DNA_DIGEST_PRESETS[0]
        chosen = [e for e in (enzymes if enzymes is not None else ["EcoRI"]) if e in dmeta["cuts"]]
        cut_positions = sorted({pos for enz in chosen for pos in dmeta["cuts"].get(enz, [])})
        total = float(dmeta["total_kb"])

        fragments_kb: list[float] = []
        if not cut_positions:
            fragments_kb = [round(total, 2)]
        elif dmeta["topology"] == "circular":
            for i in range(len(cut_positions)):
                nxt = cut_positions[(i + 1) % len(cut_positions)]
                cur = cut_positions[i]
                frag = (nxt - cur) if nxt > cur else (total - cur + nxt)
                fragments_kb.append(round(frag, 2))
        else:
            pts = [0.0, *cut_positions, total]
            for i in range(len(pts) - 1):
                fragments_kb.append(round(pts[i + 1] - pts[i], 2))

        fragments_kb.sort(reverse=True)
        bands = [
            {"label": f"{sz} kb fragment", "size": sz, "unit": "kb", "intensity": 0.9, "migration_pct": _dna_migration_pct(sz)}
            for sz in fragments_kb
        ]
        ladder_kb = [10.0, 6.0, 4.0, 3.0, 2.0, 1.5, 1.0, 0.5]
        ladder = [{"size": kb, "label": f"{kb} kb", "migration_pct": _dna_migration_pct(kb)} for kb in ladder_kb]

        cyc = max(1, min(35, int(pcr_cycles)))
        ddct = max(-8.0, min(8.0, float(delta_delta_ct)))
        pcr_copies = int(2**cyc)
        qpcr_fold = round(2.0 ** (-ddct), 3)

        takeaway = (
            f"{dmeta['topology'].title()} {total} kb DNA with {len(cut_positions)} cut(s) "
            f"({', '.join(chosen) if chosen else 'Uncut'}) produces {len(fragments_kb)} band(s): "
            f"{', '.join(str(x) + ' kb' for x in fragments_kb)}. "
            f"RT-qPCR ΔΔCt = {ddct:+.1f} -> {qpcr_fold}× expression vs control."
        )
        return {
            "mode": "dna",
            "title": dmeta["label"],
            "topology": dmeta["topology"],
            "total_kb": total,
            "enzymes": chosen,
            "cut_count": len(cut_positions),
            "bands": bands,
            "ladder": ladder,
            "pcr_cycles": cyc,
            "pcr_copies": pcr_copies,
            "delta_delta_ct": ddct,
            "qpcr_fold_change": qpcr_fold,
            "clinical_takeaway": takeaway,
        }

    # Protein SDS-PAGE & Blot mode
    pmeta = _PROT_MAP.get(protein_preset) or GEL_PROTEIN_PRESETS[0]
    cond = (gel_condition or "sds_reducing").lower()
    if cond == "native":
        raw_bands = pmeta["native_bands"]
        cond_label = "Native PAGE (conformation, charge & all bonds intact)"
    elif cond == "sds_nonreducing":
        raw_bands = pmeta["sds_nonreducing_bands"]
        cond_label = "Non-Reducing SDS-PAGE (non-covalent broken; S−S intact)"
    else:
        raw_bands = pmeta["sds_reducing_bands"]
        cond_label = "Reducing SDS-PAGE + β-ME/DTT (non-covalent & S−S cleaved)"

    blot = (blot_type or "coomassie").lower()
    bands = []
    for b in raw_bands:
        if blot == "western" and not b.get("is_target", True):
            continue
        bands.append(
            {
                "label": b["label"],
                "size": b["kda"],
                "unit": "kDa",
                "intensity": b["intensity"],
                "migration_pct": _protein_migration_pct(b["kda"]),
                "is_target": bool(b.get("is_target", True)),
            }
        )

    ladder_kda = [250, 150, 100, 75, 50, 35, 25, 15, 5, 2.5]
    ladder = [{"size": k, "label": f"{k} kDa", "migration_pct": _protein_migration_pct(k)} for k in ladder_kda]
    blot_desc = (
        f"Western Blot ({pmeta['western_target']})"
        if blot == "western"
        else "Coomassie Total-Protein Stain (shows every subunit present)"
    )

    return {
        "mode": "protein",
        "title": pmeta["label"],
        "condition": cond,
        "condition_label": cond_label,
        "blot_type": blot,
        "blot_label": blot_desc,
        "bands": bands,
        "ladder": ladder,
        "clinical_takeaway": f"{cond_label} -> {len(bands)} visible band(s). {pmeta['note']}",
    }


def evaluate_pedigree_linkage(
    mode: str = "pedigree",
    case_id: str = "hemophilia_xlr",
    guessed_pattern: str = "",
    parental_count: int = 830,
    recom_ab: int = 120,
    recom_bc: int = 50,
    recom_ac: int = 70,
) -> dict[str, Any]:
    """Return 3-gen pedigree proof & mode check, OR 3-point linkage mapping (cM)."""
    if (mode or "pedigree").lower() == "linkage":
        par = max(100, int(parental_count))
        ab = max(0, int(recom_ab))
        bc = max(0, int(recom_bc))
        ac = max(0, int(recom_ac))
        total = max(1, par + ab + bc + ac)

        rf_ab = round((ab / total) * 100.0, 2)
        rf_bc = round((bc / total) * 100.0, 2)
        rf_ac = round((ac / total) * 100.0, 2)

        pairs = [("A–B", rf_ab, ("A", "B", "C")), ("B–C", rf_bc, ("B", "C", "A")), ("A–C", rf_ac, ("A", "C", "B"))]
        outer_pair, max_cm, (_, _, mid) = max(pairs, key=lambda x: x[1])
        order_str = f"{outer_pair[0]} — {mid} — {outer_pair[-1]}"
        independent = max_cm >= 50.0

        # Build normalized coordinates along chromosome bar 0..100%
        d_left_mid = rf_ac if outer_pair == "A–B" else (rf_ab if outer_pair == "B–C" else rf_ab)
        span = max(1.0, d_left_mid + (rf_bc if outer_pair == "A–B" else (rf_ac if outer_pair == "B–C" else rf_bc)))
        mid_pos_pct = round((d_left_mid / span) * 80.0 + 10.0, 1)

        return {
            "mode": "linkage",
            "total_progeny": total,
            "rf_ab_pct": rf_ab,
            "rf_bc_pct": rf_bc,
            "rf_ac_pct": rf_ac,
            "max_cm": max_cm,
            "gene_order": order_str,
            "middle_gene": mid,
            "outer_genes": [outer_pair[0], outer_pair[-1]],
            "mid_pos_pct": mid_pos_pct,
            "independent_assortment": independent,
            "takeaway": (
                f"Gene Order: {order_str} (total span ≈ {max_cm} cM). "
                + ("Since distance >= 50 cM, outer alleles assort ~50% independently!" if independent else "Tightly linked on the same chromatid.")
            ),
        }

    pcase = _PED_MAP.get(case_id) or PEDIGREE_CASES[0]
    guess = (guessed_pattern or "").strip().lower()
    checked = bool(guess)
    is_correct = guess == pcase["correct_pattern"] if checked else None

    return {
        "mode": "pedigree",
        "case": pcase,
        "checked": checked,
        "is_correct": is_correct,
        "correct_pattern": pcase["correct_pattern"],
        "pattern_label": pcase["pattern_label"],
        "rule_outs": pcase["rule_outs"],
        "recurrence_risk": pcase["recurrence_risk"],
    }


def evaluate_microbe_drug(
    mode: str = "pathogen",
    organism_id: str = "e_coli",
    drug_id: str = "vancomycin",
    glucose_high: bool = True,
    lactose_present: bool = True,
    mutant_mode: str = "wild_type",
) -> dict[str, Any]:
    """Evaluate Antimicrobial/Antiviral Target Match OR E. coli Lac Operon switching."""
    if (mode or "pathogen").lower() == "operon":
        mut = (mutant_mode or "wild_type").lower()
        camp_high = not glucose_high
        cap_bound = camp_high

        if mut == "laci_null":
            repressor_bound = False
            mut_note = "lacI− mutation: zero functional repressor made (trans defect)."
        elif mut == "operator_constitutive":
            repressor_bound = False
            mut_note = "O^c operator mutation: repressor cannot physically dock (cis constitutive)."
        elif mut == "laci_superrepressor":
            repressor_bound = True
            mut_note = "lacI^S super-repressor: cannot bind allolactose -> stays permanently locked on Operator!"
        else:
            repressor_bound = not lactose_present
            mut_note = "Wild-type: Allolactose removes LacI repressor when lactose is present."

        if repressor_bound:
            tx_level = "OFF (Blocked)"
            tx_score = 2
            explanation = f"Repressor is locked on the Operator -> RNA Polymerase blocked ({mut_note})"
        elif cap_bound:
            tx_level = "MAXIMAL (100%)"
            tx_score = 100
            explanation = f"Low Glucose -> HIGH cAMP -> CAP activator binds + Operator clear -> strong lacZ/Y/A transcription! ({mut_note})"
        else:
            tx_level = "Low Basal (~15%)"
            tx_score = 15
            explanation = f"Operator is clear, BUT High Glucose keeps cAMP LOW -> NO CAP-cAMP recruitment of RNA Polymerase! ({mut_note})"

        return {
            "mode": "operon",
            "glucose_high": glucose_high,
            "lactose_present": lactose_present,
            "mutant_mode": mut,
            "camp_level": "HIGH" if camp_high else "LOW",
            "cap_bound": cap_bound,
            "repressor_bound": repressor_bound,
            "transcription_level": tx_level,
            "transcription_pct": tx_score,
            "explanation": explanation,
        }

    # Pathogen & Antimicrobial Target mode
    org = _ORG_MAP.get(organism_id) or MICROBE_ORGANISMS[0]
    drug = _DRUG_MAP.get(drug_id) or ANTIMICROBIAL_AGENTS[0]

    oid = org["id"]
    did = drug["id"]
    is_virus = oid in {"hiv_retrovirus", "influenza_neg_rna", "coronavirus_pos_rna"}
    antibiotic_ids = {"penicillin", "vancomycin", "tetracycline", "azithromycin", "ciprofloxacin", "rifampin"}

    blocked_step_idx = -1
    if is_virus and did in antibiotic_ids:
        efficacy = "Ineffective (Wrong Kingdom)"
        verdict = f"{drug['name']} hits bacterial {drug['target']}. Viruses carry ZERO peptidoglycan, 70S ribosomes, or bacterial polymerases!"
        mcat_trap = "Never prescribe antibacterials for viral replication steps—viruses hijack host 80S ribosomes and need viral-enzyme inhibitors."
    elif oid == "e_coli" and did == "vancomycin":
        efficacy = "Intrinsic Resistance"
        verdict = "Vancomycin (1,450 Da glycopeptide) CANNOT cross Gram-negative E. coli outer LPS porin channels to reach periplasmic peptidoglycan!"
        mcat_trap = "Classic MCAT/USMLE question: Vancomycin works potently on Gram+ MRSA/C. diff yet bounces off Gram− outer membranes."
    elif oid == "e_coli" and did == "penicillin":
        efficacy = "Weak / Porin-Limited"
        verdict = "Narrow natural Penicillin G penetrates Gram− outer porins poorly compared to broad-spectrum aminopenicillins (Ampicillin) or fluoroquinolones."
        mcat_trap = "Narrow Penicillin G targets Gram+ cleanly; Gram− coverage requires adding polar amino groups or fluoroquinolones."
    elif oid == "mycobacterium" and did in {"penicillin", "vancomycin"}:
        efficacy = "Intrinsic Resistance"
        verdict = "Mycobacterium tuberculosis hides behind a waxy hydrophobic Mycolic-acid coat impervious to standard β-lactams and glycopeptides; treat with Rifampin/Isoniazid."
        mcat_trap = "Acid-fast mycobacteria use mycolic-acid armor—Rifampin (bacterial RNA Pol) & Isoniazid block TB."
    elif not is_virus and did in {"azt_nrti", "ritonavir", "oseltamivir"}:
        efficacy = "Ineffective (Wrong Kingdom)"
        verdict = f"{drug['name']} targets viral {drug['target']}, which does not exist in bacteria."
        mcat_trap = "Viral enzyme blockers (RT, Protease, Neuraminidase) leave bacterial division untouched."
    elif oid == "hiv_retrovirus" and did in {"azt_nrti", "ritonavir"}:
        efficacy = "Effective (Targeted Viral Block)"
        blocked_step_idx = 1 if did == "azt_nrti" else 3
        verdict = f"{drug['name']} directly blocks HIV {drug['target']}, halting proviral replication or virion maturation!"
        mcat_trap = "High error rate of HIV Reverse Transcriptase necessitates multi-drug HAART combinations."
    elif oid == "influenza_neg_rna" and did == "oseltamivir":
        efficacy = "Effective (Blocks Viral Release)"
        blocked_step_idx = 3
        verdict = "Oseltamivir inhibits Influenza Neuraminidase, preventing virions from cleaving sialic acid and leaving them clumped on the host cell!"
        mcat_trap = "Neuraminidase handles EXIT (release); Hemagglutinin (HA) handles ENTRY."
    elif is_virus:
        efficacy = "Mismatched Viral Enzyme"
        verdict = f"{drug['name']} ({drug['target']}) is specific to a different Baltimore viral enzyme than {org['name']} uses."
        mcat_trap = "Match exact viral class: HIV -> RT/Integrase/Protease; Influenza -> NA; Coronaviruses -> 3CLpro/RdRp."
    else:
        efficacy = "Effective (Bactericidal / Bacteriostatic)"
        if did in {"penicillin", "vancomycin"}:
            blocked_step_idx = 1
        elif did in {"tetracycline", "azithromycin", "rifampin"}:
            blocked_step_idx = 2
        else:
            blocked_step_idx = 3
        verdict = f"{drug['name']} inhibits {drug['target']} inside {org['name']}, sparing host human eukaryotic machinery!"
        mcat_trap = "Remember 'Buy AT 30, CCEL at 50' (bacteria = 30S+50S vs human cytosolic = 40S+60S)."

    return {
        "mode": "pathogen",
        "organism": org,
        "drug": drug,
        "efficacy": efficacy,
        "blocked_step_idx": blocked_step_idx,
        "verdict": verdict,
        "mcat_trap": mcat_trap,
    }
