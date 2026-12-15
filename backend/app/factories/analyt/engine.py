"""Deterministic computational engines for Analytical Chemistry (analyt):
1. SpecLab: 2D NMR + HRMS Unknown Structure Detective + Monoisotopic Mass/Isotope Calculator
   (Option B MolLab boundary: guarded lightweight 2D RDKit SVG reveal via orgo.chemistry._render_dark_svg).
2. ChromLab: Van Deemter H(u) = A + B/u + C*u & Purnell Resolution Rs + Dual-Peak Chromatogram.
3. CVCalibLab: Cyclic Voltammetry Duck Curve (59/n mV, Nicholson psi, Randles-Sevcik) & OLS LOD/Grubbs Test.
"""

from __future__ import annotations

import math
from typing import Any

# Monoisotopic masses (IUPAC / NIST)
_MASSES: dict[str, float] = {
    "C": 12.000000,
    "H": 1.007825,
    "N": 14.003074,
    "O": 15.994915,
    "Cl35": 34.968853,
    "Br79": 78.918337,
}


def _safe_dark_svg(smiles: str) -> str | None:
    """Render lightweight 2D dark-theme SVG via orgo RDKit helper when available."""
    try:
        from rdkit import Chem
        from app.factories.orgo.chemistry import _render_dark_svg

        mol = Chem.MolFromSmiles(smiles)
        if mol is None:
            return None
        return _render_dark_svg(mol, width=320, height=195)
    except Exception:
        return None


_UNKNOWNS: dict[str, dict[str, Any]] = {
    "ethyl_benzoate": {
        "id": "ethyl_benzoate",
        "code": "Unknown #1",
        "name": "Ethyl benzoate",
        "formula": "C9H10O2",
        "smiles": "CCOC(=O)c1ccccc1",
        "exact_mass": 150.068080,
        "nominal_m": 150,
        "ihd": 5.0,
        "nitrogen_rule": "Even nominal M+ (150) -> 0 (or even) Nitrogens",
        "isotope_bars": [
            {"mz": 150.07, "label": "M+", "intensity": 100.0},
            {"mz": 151.07, "label": "M+1 (13C)", "intensity": 9.9},
            {"mz": 152.07, "label": "M+2", "intensity": 0.9},
        ],
        "ir_bands": ["1718 cm^-1 (strong, conjugated ester C=O)", "1274 & 1108 cm^-1 (C-O stretches)", "3060 & 1602 cm^-1 (aryl C-H / C=C)", "710 cm^-1 (monosubstituted ring)"],
        "h1_nmr": [
            "8.05 ppm (d, 2H, ortho Ar-H)",
            "7.55 ppm (t, 1H, para Ar-H)",
            "7.44 ppm (t, 2H, meta Ar-H)",
            "4.38 ppm (q, J = 7.1 Hz, 2H, -OCH2-)",
            "1.39 ppm (t, J = 7.1 Hz, 3H, -CH3)",
        ],
        "c13_nmr": ["166.7 ppm (C_q, ester C=O)", "132.8 / 130.5 (C_q ipso) / 129.6 / 128.3 ppm (Ar)", "60.9 ppm (CH2, -OCH2-)", "14.3 ppm (CH3)"],
        "twod_clues": [
            "COSY: 4.38 ppm (q) <-> 1.39 ppm (t) confirms isolated ethyl spin system.",
            "HSQC: 4.38 ppm attaches directly to 60.9 ppm (CH2 down in DEPT-135).",
            "HMBC: 4.38 ppm (-OCH2-) and 8.05 ppm (ortho Ar-H) BOTH correlate to 166.7 ppm C=O -> Ar-C(=O)-OCH2CH3!",
        ],
        "key_diagnostic": "HMBC from BOTH -OCH2- (4.38 ppm) and ortho Ar-H (8.05 ppm) into C=O (166.7 ppm) cleanly rules out benzyl acetate or methyl p-toluate.",
        "candidates": [
            {"id": "ethyl_benzoate", "label": "Ethyl benzoate (Ar-CO2-Et)"},
            {"id": "benzyl_acetate", "label": "Benzyl acetate (Ar-CH2-OAc)"},
            {"id": "methyl_phenylacetate", "label": "Methyl phenylacetate (Ar-CH2-CO2Me)"},
            {"id": "4_methylacetophenone", "label": "4-Methylacetophenone"},
        ],
    },
    "4_bromoacetophenone": {
        "id": "4_bromoacetophenone",
        "code": "Unknown #2",
        "name": "4-Bromoacetophenone",
        "formula": "C8H7BrO",
        "smiles": "CC(=O)c1ccc(Br)cc1",
        "exact_mass": 197.968027,
        "nominal_m": 198,
        "ihd": 5.0,
        "nitrogen_rule": "Even nominal M+ (198) -> 0 Nitrogens",
        "isotope_bars": [
            {"mz": 197.97, "label": "M+ (79Br)", "intensity": 100.0},
            {"mz": 198.97, "label": "M+1", "intensity": 8.8},
            {"mz": 199.97, "label": "M+2 (81Br)", "intensity": 97.9},
        ],
        "ir_bands": ["1685 cm^-1 (strong conjugated aryl ketone C=O)", "1585 cm^-1 (aryl C=C)", "822 cm^-1 (1,4-disubstituted C-H oop)"],
        "h1_nmr": [
            "7.82 ppm (d, J = 8.6 Hz, 2H, ortho to C=O)",
            "7.61 ppm (d, J = 8.6 Hz, 2H, ortho to Br)",
            "2.58 ppm (s, 3H, CO-CH3)",
        ],
        "c13_nmr": ["197.0 ppm (C_q, ketone C=O)", "135.9 (C_q-CO) / 131.8 / 129.8 / 128.3 (C_q-Br) ppm", "26.6 ppm (CH3)"],
        "twod_clues": [
            "HRMS M : M+2 = 100 : 98 (~1:1) proves 1 Bromine immediately!",
            "1H pair of clean 2H doublets (J = 8.6 Hz) proves para-substituted benzene ring.",
            "HMBC: 2.58 ppm methyl correlates to C=O (197.0 ppm) AND ipso C-1 (135.9 ppm).",
        ],
        "key_diagnostic": "Symmetrical 1:1 M : M+2 pair (198/200) plus 197 ppm ketone carbonyl + two roofed 2H para doublets uniquely identifies 4-bromoacetophenone.",
        "candidates": [
            {"id": "4_bromoacetophenone", "label": "4-Bromoacetophenone"},
            {"id": "2_bromoacetophenone", "label": "2-Bromoacetophenone (ortho isomer)"},
            {"id": "4_chloroacetophenone", "label": "4-Chloroacetophenone"},
            {"id": "4_bromobenzaldehyde", "label": "4-Bromobenzaldehyde"},
        ],
    },
    "4_chloroaniline": {
        "id": "4_chloroaniline",
        "code": "Unknown #3",
        "name": "4-Chloroaniline",
        "formula": "C6H6ClN",
        "smiles": "Nc1ccc(Cl)cc1",
        "exact_mass": 127.018877,
        "nominal_m": 127,
        "ihd": 4.0,
        "nitrogen_rule": "ODD nominal M+ (127) -> ODD number of Nitrogens (N = 1)!",
        "isotope_bars": [
            {"mz": 127.02, "label": "M+ (35Cl)", "intensity": 100.0},
            {"mz": 128.02, "label": "M+1", "intensity": 6.9},
            {"mz": 129.02, "label": "M+2 (37Cl)", "intensity": 32.0},
        ],
        "ir_bands": ["3472 & 3380 cm^-1 (doublet primary amine N-H stretches)", "1620 cm^-1 (NH2 bend)", "820 cm^-1 (para benzene oop)"],
        "h1_nmr": [
            "7.09 ppm (d, J = 8.7 Hz, 2H)",
            "6.60 ppm (d, J = 8.7 Hz, 2H)",
            "3.65 ppm (br s, 2H, exchanges with D2O)",
        ],
        "c13_nmr": ["145.0 ppm (C_q-NH2)", "129.1 ppm (CH)", "123.0 ppm (C_q-Cl)", "116.2 ppm (CH)"],
        "twod_clues": [
            "HRMS odd nominal mass 127 -> 1 Nitrogen; M : M+2 = 3:1 -> 1 Chlorine!",
            "Two D2O-exchangeable protons (3.65 ppm) match dual 3472/3380 cm^-1 primary amine N-H bands.",
            "HSQC maps 7.09 ppm -> 129.1 ppm and 6.60 ppm -> 116.2 ppm, while 145.0 & 123.0 ppm remain quaternary.",
        ],
        "key_diagnostic": "Odd nominal mass (127) + 3:1 M+2 ratio + two N-H IR bands + para AB doublet cleanly pins down 4-chloroaniline.",
        "candidates": [
            {"id": "4_chloroaniline", "label": "4-Chloroaniline"},
            {"id": "3_chloroaniline", "label": "3-Chloroaniline"},
            {"id": "4_chlorobenzylamine", "label": "4-Chlorobenzylamine"},
            {"id": "N_methyl_4_chloroaniline", "label": "N-Methyl-4-chloroaniline"},
        ],
    },
    "methyl_4_methoxybenzoate": {
        "id": "methyl_4_methoxybenzoate",
        "code": "Unknown #4",
        "name": "Methyl 4-methoxybenzoate",
        "formula": "C9H10O3",
        "smiles": "COc1ccc(C(=O)OC)cc1",
        "exact_mass": 166.062994,
        "nominal_m": 166,
        "ihd": 5.0,
        "nitrogen_rule": "Even nominal M+ (166) -> 0 Nitrogens",
        "isotope_bars": [
            {"mz": 166.06, "label": "M+", "intensity": 100.0},
            {"mz": 167.07, "label": "M+1", "intensity": 10.0},
            {"mz": 168.07, "label": "M+2", "intensity": 1.1},
        ],
        "ir_bands": ["1716 cm^-1 (conjugated ester C=O)", "1255 & 1168 cm^-1 (aryl-O & ester C-O)", "Zero broad O-H band above 3200 cm^-1"],
        "h1_nmr": [
            "7.99 ppm (d, J = 8.9 Hz, 2H, ortho to C=O)",
            "6.92 ppm (d, J = 8.9 Hz, 2H, ortho to OMe)",
            "3.89 ppm (s, 3H, ester CO2CH3)",
            "3.86 ppm (s, 3H, aryl Ar-OCH3)",
        ],
        "c13_nmr": ["166.9 (C=O)", "163.4 (C_q-OMe)", "131.6 (CH)", "122.7 (C_q-CO)", "113.6 (CH)", "55.4 (Ar-OCH3)", "51.9 (CO2CH3)"],
        "twod_clues": [
            "HSQC separates 3.89->51.9 ppm vs 3.86->55.4 ppm even though the 1H singlets sit 0.03 ppm apart!",
            "HMBC proves 3.89 ppm couples ONLY to 166.9 ppm (C=O), whereas 3.86 ppm couples ONLY to 163.4 ppm (aryl C-4).",
            "NOESY shows strong dipolar contact between 3.86 ppm (Ar-OCH3) and 6.92 ppm Ar-H.",
        ],
        "key_diagnostic": "HMBC unambiguously ties each closely spaced OCH3 singlet to either ester C=O (166.9 ppm) or aryl C-4 (163.4 ppm).",
        "candidates": [
            {"id": "methyl_4_methoxybenzoate", "label": "Methyl 4-methoxybenzoate"},
            {"id": "ethyl_4_hydroxybenzoate", "label": "Ethyl 4-hydroxybenzoate"},
            {"id": "4_methoxyacetophenone", "label": "4-Methoxyacetophenone"},
            {"id": "1_4_dimethoxybenzene", "label": "1,4-Dimethoxybenzene"},
        ],
    },
    "3_methyl_2_butanone": {
        "id": "3_methyl_2_butanone",
        "code": "Unknown #5",
        "name": "3-Methyl-2-butanone",
        "formula": "C5H10O",
        "smiles": "CC(C)C(C)=O",
        "exact_mass": 86.073165,
        "nominal_m": 86,
        "ihd": 1.0,
        "nitrogen_rule": "Even nominal M+ (86) -> 0 Nitrogens",
        "isotope_bars": [
            {"mz": 86.07, "label": "M+", "intensity": 100.0},
            {"mz": 87.08, "label": "M+1", "intensity": 5.5},
            {"mz": 88.08, "label": "M+2", "intensity": 0.3},
        ],
        "ir_bands": ["1715 cm^-1 (aliphatic ketone C=O)", "Zero aldehyde C-H Fermi doublet near 2720/2820 cm^-1"],
        "h1_nmr": [
            "2.59 ppm (septet, J = 7.0 Hz, 1H, -CH(CH3)2)",
            "2.14 ppm (s, 3H, CO-CH3)",
            "1.10 ppm (d, J = 7.0 Hz, 6H, -(CH3)2)",
        ],
        "c13_nmr": ["212.4 ppm (C=O ketone)", "41.5 ppm (CH)", "27.4 ppm (CH3-CO)", "18.1 ppm (2x CH3)"],
        "twod_clues": [
            "IHD = 1 + C=O at 212.4 ppm with NO aldehydic H (>9 ppm) means simple acyclic ketone.",
            "COSY cleanly links the 1H septet (2.59 ppm) to the 6H doublet (1.10 ppm): classic isopropyl group!",
            "HMBC links both 2.14 ppm (CH3) and 2.59 ppm (CH) into 212.4 ppm C=O.",
        ],
        "key_diagnostic": "1H septet (1H) + doublet (6H) isopropyl motif plus isolated 3H singlet (2.14 ppm) linking to 212 ppm C=O is textbook 3-methyl-2-butanone.",
        "candidates": [
            {"id": "3_methyl_2_butanone", "label": "3-Methyl-2-butanone"},
            {"id": "3_pentanone", "label": "3-Pentanone (Et-CO-Et)"},
            {"id": "isovaleraldehyde", "label": "3-Methylbutanal (aldehyde)"},
            {"id": "2_pentanone", "label": "2-Pentanone (Pr-CO-Me)"},
        ],
    },
    "benzonitrile": {
        "id": "benzonitrile",
        "code": "Unknown #6",
        "name": "Benzonitrile",
        "formula": "C7H5N",
        "smiles": "N#Cc1ccccc1",
        "exact_mass": 103.042199,
        "nominal_m": 103,
        "ihd": 6.0,
        "nitrogen_rule": "ODD nominal M+ (103) -> 1 Nitrogen",
        "isotope_bars": [
            {"mz": 103.04, "label": "M+", "intensity": 100.0},
            {"mz": 104.05, "label": "M+1", "intensity": 8.0},
            {"mz": 105.05, "label": "M+2", "intensity": 0.3},
        ],
        "ir_bands": ["2228 cm^-1 (sharp, intense conjugated C#N nitrile stretch!)", "Zero N-H or C=O bands", "758 & 688 cm^-1 (monosubstituted ring)"],
        "h1_nmr": [
            "7.66 ppm (d, 2H, ortho Ar-H)",
            "7.60 ppm (t, 1H, para Ar-H)",
            "7.48 ppm (t, 2H, meta Ar-H)",
        ],
        "c13_nmr": ["132.8 / 132.2 / 129.1 ppm (Ar CH)", "118.8 ppm (C_q, C#N nitrile carbon)", "112.4 ppm (C_q, ipso C-CN)"],
        "twod_clues": [
            "IHD = 6 and odd M+ 103 strongly imply benzene (IHD 4) + triple bond (IHD 2) containing 1 N.",
            "Sharp 2228 cm^-1 IR peak confirms sp-hybridized C#N nitrile directly.",
            "DEPT-135 hides both 118.8 ppm (nitrile C) and 112.4 ppm (ipso C); 2-3J HMBC bridges ortho 7.66 ppm into 118.8 ppm C#N.",
        ],
        "key_diagnostic": "Sharp 2228 cm^-1 IR triple-bond stretch + IHD = 6 + odd nominal mass 103 + 118.8 ppm quaternary 13C uniquely pinpoint benzonitrile.",
        "candidates": [
            {"id": "benzonitrile", "label": "Benzonitrile (Ph-CN)"},
            {"id": "phenyl_isocyanide", "label": "Phenyl isocyanide (Ph-NC, 2125 cm^-1 & 156 ppm)"},
            {"id": "pyridine_acetylene", "label": "4-Ethynylpyridine (alkyne C-H ~3.1 ppm)"},
            {"id": "benzamide", "label": "Benzamide"},
        ],
    },
}


def _binomial_probs(n: int, p: float) -> list[float]:
    probs: list[float] = []
    for k in range(n + 1):
        probs.append(math.comb(n, k) * (p**k) * ((1.0 - p) ** (n - k)))
    return probs


def _convolve_mass_shifts(dist_a: dict[int, float], dist_b: dict[int, float]) -> dict[int, float]:
    out: dict[int, float] = {}
    for da, pa in dist_a.items():
        for db, pb in dist_b.items():
            out[da + db] = out.get(da + db, 0.0) + pa * pb
    return out


def _compute_hrms_formula(c: int, h: int, n: int, o: int, cl: int, br: int) -> dict[str, Any]:
    c = max(0, min(40, int(c)))
    h = max(0, min(80, int(h)))
    n = max(0, min(10, int(n)))
    o = max(0, min(20, int(o)))
    cl = max(0, min(6, int(cl)))
    br = max(0, min(6, int(br)))

    if c == 0 and h == 0 and n == 0 and o == 0 and cl == 0 and br == 0:
        c, h = 6, 6

    parts = []
    for sym, cnt in (("C", c), ("H", h), ("Br", br), ("Cl", cl), ("N", n), ("O", o)):
        if cnt > 0:
            parts.append(sym if cnt == 1 else f"{sym}{cnt}")
    formula = "".join(parts)

    monoisotopic_mass = (
        c * _MASSES["C"]
        + h * _MASSES["H"]
        + n * _MASSES["N"]
        + o * _MASSES["O"]
        + cl * _MASSES["Cl35"]
        + br * _MASSES["Br79"]
    )
    nominal_mass = c * 12 + h * 1 + n * 14 + o * 16 + cl * 35 + br * 79
    ihd = round(c + 1.0 - (h + cl + br - n) / 2.0, 2)
    even_n = (n % 2) == 0

    # Isotope pattern (13C ~ 1.07% at +1, 37Cl ~ 24.22% at +2, 81Br ~ 49.31% at +2)
    dist: dict[int, float] = {0: 1.0}
    if c > 0:
        c_probs = _binomial_probs(min(c, 30), 0.0107)
        dist = _convolve_mass_shifts(dist, {k: p for k, p in enumerate(c_probs) if k <= 3})
    if cl > 0:
        cl_probs = _binomial_probs(cl, 0.2422)
        dist = _convolve_mass_shifts(dist, {2 * k: p for k, p in enumerate(cl_probs)})
    if br > 0:
        br_probs = _binomial_probs(br, 0.4931)
        dist = _convolve_mass_shifts(dist, {2 * k: p for k, p in enumerate(br_probs)})

    max_p = max(dist.values()) if dist else 1.0
    isotope_bars = []
    for delta in sorted(dist):
        rel = round((dist[delta] / max_p) * 100.0, 1)
        if rel >= 0.4 or delta == 0:
            label = "M+" if delta == 0 else f"M+{delta}"
            isotope_bars.append({"mz": round(monoisotopic_mass + delta, 4), "label": label, "intensity": rel})

    m_rel = next((b["intensity"] for b in isotope_bars if b["label"] == "M+"), 0.0)
    m2_rel = next((b["intensity"] for b in isotope_bars if b["label"] == "M+2"), 0.0)
    m4_rel = next((b["intensity"] for b in isotope_bars if b["label"] == "M+4"), 0.0)

    return {
        "formula": formula,
        "monoisotopic_mass": round(monoisotopic_mass, 6),
        "esi_mh_plus": round(monoisotopic_mass + 1.007276, 6),
        "nominal_mass": nominal_mass,
        "ihd": ihd,
        "nitrogen_rule": (
            f"Nominal M+ = {nominal_mass} ({'EVEN' if even_n else 'ODD'}) consistent with {n} Nitrogen(s)."
        ),
        "isotope_summary": f"M : M+2 : M+4 = {m_rel:.1f}% : {m2_rel:.1f}% : {m4_rel:.1f}%",
        "isotope_bars": isotope_bars[:8],
    }


def evaluate_spec_elucidation(
    mode: str = "unknown",
    unknown_id: str = "4_bromoacetophenone",
    guess_id: str = "",
    reveal: bool = False,
    c: int = 8,
    h: int = 7,
    n: int = 0,
    o: int = 1,
    cl: int = 0,
    br: int = 1,
) -> dict[str, Any]:
    """Evaluate 2D NMR / HRMS unknown elucidation OR standalone HRMS formula/isotope simulation."""
    hrms = _compute_hrms_formula(c=c, h=h, n=n, o=o, cl=cl, br=br)
    u = _UNKNOWNS.get(unknown_id, _UNKNOWNS["4_bromoacetophenone"])

    solved = bool(guess_id and guess_id == u["id"])
    show_answer = bool(solved or reveal)
    verdict = "unsolved"
    feedback = "Inspect HRMS isotope bars, IR bands, 1H/13C shifts & 2D HMBC/COSY/HSQC clues, then select your structure."
    if guess_id:
        if solved:
            verdict = "correct"
            feedback = f"Confirmed: {u['name']} ({u['formula']}). {u['key_diagnostic']}"
        else:
            verdict = "incorrect"
            wrong = next((cand["label"] for cand in u["candidates"] if cand["id"] == guess_id), guess_id)
            feedback = f"Not {wrong} — check IHD ({u['ihd']}), M+2 halogen signature, and HMBC/IR clues carefully!"

    structure_svg = _safe_dark_svg(u["smiles"]) if show_answer else None

    return {
        "mode": mode if mode in {"unknown", "hrms"} else "unknown",
        "unknowns": [{"id": v["id"], "code": v["code"], "formula": v["formula"]} for v in _UNKNOWNS.values()],
        "unknown": {
            "id": u["id"],
            "code": u["code"],
            "formula": u["formula"],
            "exact_mass": u["exact_mass"],
            "nominal_m": u["nominal_m"],
            "ihd": u["ihd"],
            "nitrogen_rule": u["nitrogen_rule"],
            "isotope_bars": u["isotope_bars"],
            "ir_bands": u["ir_bands"],
            "h1_nmr": u["h1_nmr"],
            "c13_nmr": u["c13_nmr"],
            "twod_clues": u["twod_clues"],
            "candidates": u["candidates"],
        },
        "verdict": verdict,
        "feedback": feedback,
        "revealed_name": u["name"] if show_answer else None,
        "revealed_smiles": u["smiles"] if show_answer else None,
        "structure_svg": structure_svg,
        "hrms_calc": hrms,
    }


_CHROM_COLUMNS: dict[str, dict[str, Any]] = {
    "hplc_5um": {
        "id": "hplc_5um",
        "label": "5.0 um C18 HPLC (Classic)",
        "flow_unit": "mL/min",
        "a_um": 10.0,   # ~2 * dp
        "b_um_flow": 2.2,
        "c_um_per_flow": 5.8,
        "flow_min": 0.2,
        "flow_max": 3.0,
        "note": "Classic 4.6 x 150 mm analytical column. Notice steep C*u mass-transfer rise above ~0.6 mL/min.",
    },
    "uhplc_1_7um": {
        "id": "uhplc_1_7um",
        "label": "1.7 um BEH C18 UHPLC (Sub-2 um)",
        "flow_unit": "mL/min",
        "a_um": 3.4,
        "b_um_flow": 1.6,
        "c_um_per_flow": 0.68,  # ~ (1.7/5.0)^2 reduction!
        "flow_min": 0.15,
        "flow_max": 2.0,
        "note": "Sub-2 um particles cut C-term ~9x (C ~ dp^2), giving flat ultra-low plate height across fast flow.",
    },
    "gc_capillary": {
        "id": "gc_capillary",
        "label": "Capillary GC (He Carrier, WCOT)",
        "flow_unit": "mL/min",
        "a_um": 0.0,    # Open tubular -> zero eddy diffusion!
        "b_um_flow": 420.0,
        "c_um_per_flow": 85.0,
        "flow_min": 0.4,
        "flow_max": 6.0,
        "note": "Open-tubular WCOT GC eliminates packed-bed eddy paths (A = 0) completely!",
    },
}


def evaluate_chromatography(
    column_id: str = "hplc_5um",
    flow_rate: float = 1.0,
    length_mm: float = 150.0,
    alpha: float = 1.20,
    k2: float = 4.0,
) -> dict[str, Any]:
    """Compute Van Deemter plate height H(u), optimal velocity u_opt, Purnell R_s, and synthetic dual-peak chromatogram."""
    col = _CHROM_COLUMNS.get(column_id, _CHROM_COLUMNS["hplc_5um"])
    flow = max(col["flow_min"], min(col["flow_max"], float(flow_rate)))
    length_mm = max(50.0, min(30000.0, float(length_mm)))
    alpha = max(1.01, min(2.50, float(alpha)))
    k2 = max(0.2, min(20.0, float(k2)))

    a_um = float(col["a_um"])
    b = float(col["b_um_flow"])
    c = float(col["c_um_per_flow"])

    u_opt = math.sqrt(b / c)
    h_min_um = a_um + 2.0 * math.sqrt(b * c)

    b_term = b / flow
    c_term = c * flow
    h_curr_um = a_um + b_term + c_term
    plates_n = (length_mm * 1000.0) / h_curr_um
    plates_opt = (length_mm * 1000.0) / h_min_um

    # Purnell resolution equation
    rs = (math.sqrt(plates_n) / 4.0) * ((alpha - 1.0) / alpha) * (k2 / (1.0 + k2))
    baseline_resolved = rs >= 1.50

    if rs >= 1.50:
        status_label = f"Baseline Separated (R_s = {rs:.2f} >= 1.50)"
    elif rs >= 1.00:
        status_label = f"Partial Overlap (R_s = {rs:.2f} — tune alpha or approach u_opt)"
    else:
        status_label = f"Co-Eluting (R_s = {rs:.2f} < 1.0 — raise alpha or reduce C*u)"

    # Build Van Deemter curve samples (12 points across column flow range)
    vd_curve = []
    steps = 14
    for i in range(steps + 1):
        u_i = col["flow_min"] + (col["flow_max"] - col["flow_min"]) * (i / steps)
        bi = b / u_i
        ci = c * u_i
        vd_curve.append({
            "u": round(u_i, 3),
            "H": round(a_um + bi + ci, 2),
            "A": round(a_um, 2),
            "B_over_u": round(bi, 2),
            "C_u": round(ci, 2),
        })

    # Synthetic dual-peak Gaussian chromatogram around centered normalized retention time
    k1 = k2 / alpha
    t0 = 1.0
    t1 = t0 * (1.0 + k1)
    t2 = t0 * (1.0 + k2)
    # Use effective Rs = (t2 - t1) / (2 * (sigma1 + sigma2)) -> sigma proportional to peak spacing / (4*Rs)
    delta_t = max(0.05, t2 - t1)
    sigma = max(0.015, delta_t / (4.0 * max(0.25, rs)))
    t_start = max(0.8, min(t1, t2) - 4.5 * sigma)
    t_end = max(t1, t2) + 4.5 * sigma
    chrom_profile = []
    pts = 60
    for j in range(pts + 1):
        t = t_start + (t_end - t_start) * (j / pts)
        p1 = math.exp(-0.5 * ((t - t1) / sigma) ** 2)
        p2 = 0.85 * math.exp(-0.5 * ((t - t2) / sigma) ** 2)
        chrom_profile.append({"t": round(t, 3), "p1": round(p1, 4), "p2": round(p2, 4), "total": round(p1 + p2, 4)})

    return {
        "columns": [{"id": v["id"], "label": v["label"]} for v in _CHROM_COLUMNS.values()],
        "column_id": col["id"],
        "column_label": col["label"],
        "column_note": col["note"],
        "flow_unit": col["flow_unit"],
        "flow_min": col["flow_min"],
        "flow_max": col["flow_max"],
        "flow_rate": round(flow, 3),
        "length_mm": round(length_mm, 1),
        "alpha": round(alpha, 3),
        "k2": round(k2, 2),
        "k1": round(k1, 2),
        "u_opt": round(u_opt, 3),
        "h_min_um": round(h_min_um, 2),
        "h_curr_um": round(h_curr_um, 2),
        "a_um": round(a_um, 2),
        "b_term_um": round(b_term, 2),
        "c_term_um": round(c_term, 2),
        "plates_n": int(round(plates_n)),
        "plates_opt": int(round(plates_opt)),
        "resolution_rs": round(rs, 2),
        "baseline_resolved": baseline_resolved,
        "status_label": status_label,
        "van_deemter_curve": vd_curve,
        "chromatogram_profile": chrom_profile,
    }


# Two-tailed Grubbs critical values at alpha = 0.05 (95% confidence)
_GRUBBS_CRIT_95: dict[int, float] = {
    3: 1.155,
    4: 1.481,
    5: 1.715,
    6: 1.887,
    7: 2.020,
    8: 2.126,
    9: 2.215,
    10: 2.290,
}


def evaluate_electrochem_calib(
    mode: str = "cv",
    n_electrons: int = 1,
    scan_rate_mv_s: float = 100.0,
    k0_cm_s: float = 0.05,
    conc_mm: float = 2.0,
    noise_sd: float = 0.12,
    inject_outlier: bool = False,
) -> dict[str, Any]:
    """Simulate Cyclic Voltammetry duck curves (59/n, Nicholson psi, Randles-Sevcik) & OLS LOD/Grubbs outlier checks."""
    mode = mode if mode in {"cv", "calib"} else "cv"
    n_e = max(1, min(3, int(n_electrons)))
    nu_mv = max(10.0, min(1000.0, float(scan_rate_mv_s)))
    nu_vs = nu_mv / 1000.0
    k0 = max(0.0002, min(0.5, float(k0_cm_s)))
    conc_mm = max(0.2, min(10.0, float(conc_mm)))

    # 1) CV Physics (3 mm glassy carbon electrode area = 0.0707 cm^2, D = 7.2e-6 cm^2/s)
    area_cm2 = 0.0707
    diff_d = 7.2e-6
    conc_mol_cm3 = conc_mm * 1e-6
    # Randles-Sevcik peak current in microamps (uA)
    ip_uA = 2.69e5 * (n_e**1.5) * area_cm2 * math.sqrt(diff_d) * conc_mol_cm3 * math.sqrt(nu_vs) * 1e6

    # Nicholson dimensionless parameter psi = k0 / sqrt(pi * D * n * F * nu / (R * T))
    # F/(RT) at 298 K = 38.92 V^-1
    psi = k0 / math.sqrt(math.pi * diff_d * n_e * 38.92 * nu_vs)
    delta_ep_nernst = 59.2 / n_e
    if psi >= 20.0:
        extra_overpotential = 0.0
        regime = "Nernstian Reversible"
    elif psi >= 0.1:
        extra_overpotential = round(26.0 / (psi**0.65), 1)
        regime = "Quasi-Reversible (k0 competes with nu)"
    else:
        extra_overpotential = round(min(220.0, 26.0 / (psi**0.65)), 1)
        regime = "Electrochemically Irreversible (sluggish k0)"

    delta_ep_mv = round(delta_ep_nernst + extra_overpotential, 1)
    e0_mv = 250.0  # e.g. Ferricyanide/Ferrocyanide vs Ag/AgCl
    e_pa = e0_mv + delta_ep_mv / 2.0
    e_pc = e0_mv - delta_ep_mv / 2.0

    # Smooth synthetic CV duck curve across forward (-100 -> +600 mV) & reverse (+600 -> -100 mV)
    cv_points: list[dict[str, float]] = []
    width_mv = max(32.0, delta_ep_mv * 0.72)
    # Forward scan
    for step in range(36):
        e_mv = -100.0 + 700.0 * (step / 35.0)
        # Asymmetric oxidation wave with diffusion tail
        d_ox = e_mv - e_pa
        tail = 0.42 if d_ox > 0 else 1.0
        i_ox = ip_uA * math.exp(-((d_ox / (width_mv * (1.7 if d_ox > 0 else 1.0))) ** 2)) * (tail if d_ox > width_mv else 1.0)
        # Small positive diffusion-tail floor after peak
        if d_ox > 0:
            i_ox = max(i_ox, ip_uA * 0.34 / math.sqrt(1.0 + d_ox / 90.0))
        c_dl = 0.03 * ip_uA
        cv_points.append({"e_mv": round(e_mv, 1), "i_ua": round(i_ox + c_dl, 2), "branch": 1})
    # Reverse scan
    for step in range(36):
        e_mv = 600.0 - 700.0 * (step / 35.0)
        d_red = e_pc - e_mv
        i_red = -ip_uA * math.exp(-((d_red / (width_mv * (1.7 if d_red > 0 else 1.0))) ** 2))
        if d_red > 0:
            i_red = min(i_red, -ip_uA * 0.34 / math.sqrt(1.0 + d_red / 90.0))
        # Decay residual positive anodic current before reduction wave begins
        if e_mv > e0_mv:
            i_red += ip_uA * 0.25 * max(0.0, (e_mv - e0_mv) / 350.0)
        c_dl = -0.03 * ip_uA
        cv_points.append({"e_mv": round(e_mv, 1), "i_ua": round(i_red + c_dl, 2), "branch": -1})

    # Randles-Sevcik scaling series
    rs_series = []
    for sr in (25, 50, 100, 225, 400):
        ip_sr = 2.69e5 * (n_e**1.5) * area_cm2 * math.sqrt(diff_d) * conc_mol_cm3 * math.sqrt(sr / 1000.0) * 1e6
        rs_series.append({"scan_rate": sr, "sqrt_nu": round(math.sqrt(sr / 1000.0), 3), "ip_ua": round(ip_sr, 2)})

    # 2) OLS Calibration + LOD/LOQ + Grubbs Outlier Check
    noise_sd = max(0.02, min(0.8, float(noise_sd)))
    xs = [0.5, 1.0, 2.0, 4.0, 6.0, 8.0]
    m_true = 1.40
    # Deterministic zero-mean small noise perturbations scaled by noise_sd
    perturb = [-0.6, 0.8, -0.5, 0.7, -0.9, 0.5]
    ys = [round(m_true * x + 0.08 + p * noise_sd, 4) for x, p in zip(xs, perturb)]
    n_pts = len(xs)
    x_bar = sum(xs) / n_pts
    y_bar = sum(ys) / n_pts
    sxx = sum((x - x_bar) ** 2 for x in xs)
    sxy = sum((x - x_bar) * (y - y_bar) for x, y in zip(xs, ys))
    slope = sxy / sxx
    intercept = y_bar - slope * x_bar
    residuals = [y - (slope * x + intercept) for x, y in zip(xs, ys)]
    s_yx = math.sqrt(sum(r**2 for r in residuals) / (n_pts - 2))
    sst = sum((y - y_bar) ** 2 for y in ys)
    r2 = 1.0 - (sum(r**2 for r in residuals) / sst)
    lod = (3.3 * s_yx) / slope
    loq = (10.0 * s_yx) / slope

    replicates = [10.12, 10.18, 10.09, 10.15, 10.14]
    if inject_outlier:
        replicates.append(10.85)
    rep_n = len(replicates)
    rep_mean = sum(replicates) / rep_n
    rep_sd = math.sqrt(sum((r - rep_mean) ** 2 for r in replicates) / (rep_n - 1))
    suspect_val = max(replicates, key=lambda v: abs(v - rep_mean))
    g_calc = abs(suspect_val - rep_mean) / rep_sd if rep_sd > 0 else 0.0
    g_crit = _GRUBBS_CRIT_95.get(rep_n, 1.887)
    outlier_rejected = g_calc > g_crit

    return {
        "mode": mode,
        "cv": {
            "n_electrons": n_e,
            "scan_rate_mv_s": round(nu_mv, 1),
            "k0_cm_s": round(k0, 4),
            "conc_mm": round(conc_mm, 2),
            "ip_ua": round(ip_uA, 2),
            "ip_ratio": 1.00,
            "delta_ep_nernst_mv": round(delta_ep_nernst, 1),
            "delta_ep_mv": delta_ep_mv,
            "e_pa_mv": round(e_pa, 1),
            "e_pc_mv": round(e_pc, 1),
            "psi": round(psi, 3),
            "regime": regime,
            "cv_points": cv_points,
            "randles_sevcik_series": rs_series,
        },
        "calibration": {
            "points": [{"conc": x, "signal": y, "fitted": round(slope * x + intercept, 3)} for x, y in zip(xs, ys)],
            "slope": round(slope, 4),
            "intercept": round(intercept, 4),
            "r_squared": round(r2, 5),
            "s_yx": round(s_yx, 4),
            "lod_mm": round(lod, 4),
            "loq_mm": round(loq, 4),
            "replicates": replicates,
            "rep_mean": round(rep_mean, 3),
            "rep_sd": round(rep_sd, 4),
            "suspect_value": suspect_val,
            "grubbs_g_calc": round(g_calc, 3),
            "grubbs_g_crit": g_crit,
            "outlier_rejected": outlier_rejected,
            "grubbs_verdict": (
                f"REJECT {suspect_val} (G_calc = {g_calc:.3f} > G_crit = {g_crit:.3f} at 95% confidence)"
                if outlier_rejected
                else f"RETAIN {suspect_val} (G_calc = {g_calc:.3f} <= G_crit = {g_crit:.3f} — normal precision)"
            ),
        },
    }
