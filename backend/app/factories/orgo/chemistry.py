"""RDKit structure analysis, functional group detection, and SN2/SN1/E2/E1 simulator."""

from __future__ import annotations

from typing import Any

try:
    from rdkit import Chem
    from rdkit.Chem import Crippen, Descriptors, Lipinski, rdMolDescriptors
    from rdkit.Chem.Draw import rdMolDraw2D

    RDKIT_AVAILABLE = True
except Exception:
    Chem = None  # type: ignore
    RDKIT_AVAILABLE = False

_FUNCTIONAL_GROUP_SMARTS: list[tuple[str, str, str]] = [
    ("Carboxylic Acid", "[CX3](=O)[OX2H1]", "pKa ~4–5; 1712 cm⁻¹ C=O + broad 2500–3300 cm⁻¹ O–H"),
    ("Ester", "[#6][CX3](=O)[OX2H0][#6]", "1735–1750 cm⁻¹ C=O; reacts with 2 equiv RMgBr"),
    ("Amide", "[CX3](=O)[NX3]", "Low carbonyl reactivity due to N lone-pair resonance (~1660 cm⁻¹)"),
    ("Aldehyde", "[CX3H1](=O)[#6,H]", "~9.5–10 ppm ¹H NMR singlet; reacts faster than ketones"),
    ("Ketone", "[#6][CX3](=O)[#6]", "1715 cm⁻¹ C=O; α-protons pKa ~19 form enolates"),
    ("Phenol", "[OX2H][c]", "pKa ~10; strong ortho/para EAS activator"),
    ("Alcohol", "[OX2H][CX4]", "Broad ~3340 cm⁻¹ IR stretch; poor leaving group unless protonated/tosylated"),
    ("Ether", "[OD2]([#6;!$(C=O)])[#6;!$(C=O)]", "Unreactive solvent backbone (THF, Et2O); cleaves only in hot HI/HBr"),
    ("Alkyl Halide", "[CX4][F,Cl,Br,I]", "Good leaving groups (I⁻ > Br⁻ > Cl⁻ >> F⁻) for SN2/SN1/E2/E1"),
    ("Alkene", "[CX3]=[CX3]", "Nucleophilic π bond; regio- & stereoselective additions"),
    ("Alkyne", "[CX2]#[CX2]", "Terminal ≡C–H pKa ~25; reduces cis (Lindlar) or trans (Na/NH3)"),
    ("Aromatic Ring", "c1ccccc1", "Hückel 4n+2 (6 π e⁻); 6.5–8.5 ppm ¹H NMR ring current"),
    ("Amine", "[NX3;H2,H1,H0;!$(NC=O)]", "Basic/nucleophilic lone pair; conjugate acid pKa ~10.6"),
    ("Nitrile", "[CX2]#[NX1]", "~2250 cm⁻¹ IR triple-bond stretch; meta EAS director"),
    ("Nitro", "[NX3+](=O)[O-]", "Ultra-strong meta deactivator; shuts down Friedel-Crafts"),
    ("Trifluoromethyl", "[CX4](F)(F)F", "Pure σ-inductive pull + meta EAS director"),
]

_COMPILED_PATTERNS: list[tuple[str, Any, str]] = []
if RDKIT_AVAILABLE:
    for _name, _smarts, _note in _FUNCTIONAL_GROUP_SMARTS:
        _pat = Chem.MolFromSmarts(_smarts)
        if _pat is not None:
            _COMPILED_PATTERNS.append((_name, _pat, _note))


def _compute_ihd(mol: Any) -> float:
    """Compute Index of Hydrogen Deficiency / Degrees of Unsaturation: (2C + 2 + N - H - X) / 2."""
    c_count = 0
    n_count = 0
    h_count = 0
    x_count = 0
    mol_with_h = Chem.AddHs(mol)
    for atom in mol_with_h.GetAtoms():
        sym = atom.GetSymbol()
        if sym == "C":
            c_count += 1
        elif sym == "N":
            n_count += 1
        elif sym == "H":
            h_count += 1
        elif sym in {"F", "Cl", "Br", "I"}:
            x_count += 1
    return round((2 * c_count + 2 + n_count - h_count - x_count) / 2.0, 1)


def _render_dark_svg(mol: Any, highlight_atoms: list[int] | None = None, width: int = 340, height: int = 230) -> str:
    """Render a crisp transparent dark-mode 2D SVG depiction using RDKit."""
    drawer = rdMolDraw2D.MolDraw2DSVG(width, height)
    opts = drawer.drawOptions()
    opts.clearBackground = False
    opts.addStereoAnnotation = True
    opts.bondLineWidth = 2.0
    opts.baseFontSize = 0.52
    opts.padding = 0.14
    opts.setHighlightColour((0.06, 0.72, 0.50, 0.35))
    # Bright dark-mode palette
    palette = {
        0: (0.88, 0.91, 0.96),
        6: (0.88, 0.91, 0.96),
        7: (0.38, 0.65, 0.98),
        8: (0.97, 0.44, 0.44),
        9: (0.35, 0.88, 0.68),
        16: (0.96, 0.76, 0.25),
        17: (0.29, 0.87, 0.50),
        35: (0.95, 0.55, 0.28),
        53: (0.75, 0.52, 0.99),
    }
    opts.setAtomPalette(palette)
    rdMolDraw2D.PrepareAndDrawMolecule(
        drawer,
        mol,
        highlightAtoms=highlight_atoms or [],
    )
    drawer.FinishDrawing()
    svg = drawer.GetDrawingText()
    # Ensure responsive SVG scaling
    svg = svg.replace("<?xml version='1.0' encoding='iso-8859-1'?>\n", "")
    return svg


def analyze_smiles(smiles: str, width: int = 340, height: int = 230) -> dict[str, Any]:
    """Analyze a SMILES string using RDKit and return properties, stereocenters, functional groups, and SVG."""
    clean = (smiles or "").strip()
    if not clean:
        raise ValueError("Please enter a SMILES string.")
    if not RDKIT_AVAILABLE:
        raise RuntimeError("RDKit is not available in this Python environment.")

    mol = Chem.MolFromSmiles(clean)
    if mol is None:
        raise ValueError(f"Could not parse SMILES '{clean}'. Try e.g. 'CC(=O)Oc1ccccc1C(=O)O' or 'CC[C@H](O)C'.")

    canonical = Chem.MolToSmiles(mol, isomericSmiles=True)
    formula = rdMolDescriptors.CalcMolFormula(mol)
    mw = round(float(Descriptors.MolWt(mol)), 2)
    ihd = _compute_ihd(mol)
    clogp = round(float(Crippen.MolLogP(mol)), 2)
    tpsa = round(float(rdMolDescriptors.CalcTPSA(mol)), 1)
    hbd = int(Lipinski.NumHDonors(mol))
    hba = int(Lipinski.NumHAcceptors(mol))
    rotatable_bonds = int(Lipinski.NumRotatableBonds(mol))
    ring_count = int(rdMolDescriptors.CalcNumRings(mol))
    aromatic_rings = int(rdMolDescriptors.CalcNumAromaticRings(mol))
    heavy_atoms = int(mol.GetNumHeavyAtoms())

    Chem.AssignStereochemistry(mol, cleanIt=True, force=True)
    chiral_raw = Chem.FindMolChiralCenters(mol, includeUnassigned=True)
    chiral_centers = [
        {
            "atom_index": int(idx),
            "symbol": mol.GetAtomWithIdx(int(idx)).GetSymbol(),
            "label": str(label),
        }
        for idx, label in chiral_raw
    ]
    chiral_indices = [c["atom_index"] for c in chiral_centers]

    ez_bonds = []
    for bond in mol.GetBonds():
        if bond.GetBondType() == Chem.BondType.DOUBLE:
            stereo = str(bond.GetStereo())
            if "STEREOE" in stereo or "STEREOZ" in stereo:
                ez_bonds.append(
                    {
                        "begin_atom": int(bond.GetBeginAtomIdx()),
                        "end_atom": int(bond.GetEndAtomIdx()),
                        "config": "E" if "STEREOE" in stereo else "Z",
                    }
                )

    functional_groups = []
    for name, pat, note in _COMPILED_PATTERNS:
        matches = mol.GetSubstructMatches(pat)
        if matches:
            functional_groups.append(
                {
                    "name": name,
                    "count": len(matches),
                    "note": note,
                }
            )

    svg = _render_dark_svg(mol, highlight_atoms=chiral_indices, width=width, height=height)

    return {
        "input_smiles": clean,
        "canonical_smiles": canonical,
        "formula": formula,
        "mw": mw,
        "ihd": ihd,
        "clogp": clogp,
        "tpsa": tpsa,
        "hbd": hbd,
        "hba": hba,
        "rotatable_bonds": rotatable_bonds,
        "ring_count": ring_count,
        "aromatic_rings": aromatic_rings,
        "heavy_atoms": heavy_atoms,
        "chiral_centers": chiral_centers,
        "ez_bonds": ez_bonds,
        "functional_groups": functional_groups,
        "svg": svg,
    }


def simulate_substitution_elimination(
    substrate: str,
    reagent: str,
    solvent: str,
    temperature: str = "room",
) -> dict[str, Any]:
    """Deterministic mechanistic decision simulator for SN2 / SN1 / E2 / E1 competition."""
    sub = substrate.strip().lower()
    reag = reagent.strip().lower()
    solv = solvent.strip().lower()
    temp = temperature.strip().lower()

    valid_subs = {"methyl", "primary", "secondary", "tertiary"}
    valid_reags = {"strong_nu_weak_base", "strong_nu_strong_base", "bulky_base", "weak_nu_weak_base"}
    valid_solvs = {"aprotic", "protic"}
    valid_temps = {"room", "warm"}

    if sub not in valid_subs:
        raise ValueError(f"Unsupported substrate '{substrate}'.")
    if reag not in valid_reags:
        raise ValueError(f"Unsupported reagent '{reagent}'.")
    if solv not in valid_solvs:
        raise ValueError(f"Unsupported solvent '{solvent}'.")
    if temp not in valid_temps:
        raise ValueError(f"Unsupported temperature '{temperature}'.")

    scores = {"SN2": 0, "SN1": 0, "E2": 0, "E1": 0}
    rules: list[str] = []

    # 1. Base / Nucleophile & Substrate Sterics
    if sub == "methyl":
        rules.append("Methyl substrate has zero β-carbons (E2/E1 impossible) and zero steric hindrance.")
        if reag == "weak_nu_weak_base":
            scores["SN2"] = 85
            scores["SN1"] = 15
            rules.append("Methyl carbocations are prohibitively unstable, so weak nucleophiles still nudge very slow SN2.")
        else:
            scores["SN2"] = 100
            rules.append("Unhindered methyl α-carbon undergoes rapid concerted backside SN2.")
    elif sub == "primary":
        rules.append("1° substrate exposes an open α-carbon for backside SN2 and destabilizes 1° carbocations.")
        if reag == "strong_nu_weak_base":
            scores["SN2"] = 96
            scores["E2"] = 4
            rules.append("Strong nucleophile / weak base (e.g. CN⁻, I⁻, RS⁻) strongly favors SN2.")
        elif reag == "strong_nu_strong_base":
            scores["SN2"] = 80 if temp == "room" else 62
            scores["E2"] = 20 if temp == "room" else 38
            rules.append("Small strong base/Nu (NaOEt, NaOH) gives major SN2 with minor E2 (more E2 when heated).")
        elif reag == "bulky_base":
            scores["E2"] = 90
            scores["SN2"] = 10
            rules.append("Sterically bulky base (KOtBu) struggles to reach Cα cleanly, pivoting decisively to E2.")
        else:
            scores["SN2"] = 75
            scores["SN1"] = 15
            scores["E1"] = 10
            rules.append("Weak nucleophile reacts sluggishly on 1° because a 1° carbocation cannot form readily.")
    elif sub == "secondary":
        rules.append("2° substrate sits directly on the competitive crossroads of SN2, E2, and SN1/E1.")
        if reag == "strong_nu_weak_base":
            if solv == "aprotic":
                scores["SN2"] = 92
                scores["E2"] = 8
                rules.append("Polar aprotic solvent (DMSO/DMF) leaves the strong nucleophile naked → clean SN2 inversion.")
            else:
                scores["SN2"] = 76
                scores["SN1"] = 14
                scores["E2"] = 10
                rules.append("Polar protic H-bonding partially cages the anion, slightly slowing SN2.")
        elif reag == "strong_nu_strong_base":
            scores["E2"] = 78 if temp == "room" else 88
            scores["SN2"] = 22 if temp == "room" else 12
            rules.append("On crowded 2° carbons, strong unhindered bases (NaOEt/NaOH) strip a β-H faster via E2 than SN2.")
        elif reag == "bulky_base":
            scores["E2"] = 98
            scores["SN2"] = 2
            rules.append("Bulky base + 2° substrate → exclusive E2 with Hofmann (less substituted) regioselectivity.")
        else:
            if solv == "protic":
                scores["SN1"] = 70 if temp == "room" else 42
                scores["E1"] = 20 if temp == "room" else 50
                scores["SN2"] = 10 if temp == "room" else 8
                rules.append("Weak nucleophile + polar protic solvent triggers slow ionization to a 2° carbocation (watch for 1,2-shifts!).")
            else:
                scores["SN2"] = 60
                scores["SN1"] = 25
                scores["E1"] = 15
                rules.append("Weak nucleophile in aprotic solvent stalls carbocation formation severely.")
    else:  # tertiary
        rules.append("3° substrate completely blocks 180° backside approach → SN2 = 0%.")
        if reag == "strong_nu_weak_base":
            if solv == "protic":
                scores["SN1"] = 62 if temp == "room" else 35
                scores["E1"] = 38 if temp == "room" else 65
                rules.append("Weakly basic anion waits on 3° carbocation ionization (SN1/E1 solvolysis); heat boosts E1.")
            else:
                scores["E2"] = 55
                scores["SN1"] = 30
                scores["E1"] = 15
                rules.append("SN2 is impossible on 3°; sluggish elimination or ionization dominates.")
        elif reag in {"strong_nu_strong_base", "bulky_base"}:
            scores["E2"] = 98
            scores["E1"] = 2
            rules.append(
                "3° + strong base guarantees concerted E2."
                + (" Small base (NaOEt) gives Zaitsev alkene." if reag == "strong_nu_strong_base" else " Bulky KOtBu gives Hofmann less-substituted alkene.")
            )
        else:
            if solv == "protic":
                scores["SN1"] = 68 if temp == "room" else 30
                scores["E1"] = 32 if temp == "room" else 70
                rules.append("Textbook 3° solvolysis: stable 3° carbocation forms readily; higher temperature flips equilibrium toward E1.")
            else:
                scores["SN1"] = 50
                scores["E1"] = 50
                rules.append("Without protic solvation, 3° ionization is very slow and yields mixed SN1/E1.")

    if temp == "warm" and (scores["E2"] + scores["E1"]) > 0:
        rules.append("Elevated temperature favors ΔG = ΔH − TΔS elimination pathways because 2 reactants split into 3 products (+ΔS).")

    major_pathway = max(scores.items(), key=lambda kv: kv[1])[0]

    stereochem_map = {
        "SN2": "100% Walden backside inversion at the reacting stereocenter.",
        "SN1": "Racemization (~50:50 R/S mix) via planar sp² carbocation intermediate.",
        "E2": "Stereospecific ANTI-periplanar (180° trans-diaxial) β-H elimination.",
        "E1": "Non-stereospecific via carbocation; gives predominantly (E)/trans Zaitsev alkene.",
    }
    rate_map = {
        "SN2": "Rate = k [Substrate][Nucleophile]",
        "SN1": "Rate = k [Substrate]",
        "E2": "Rate = k [Substrate][Base]",
        "E1": "Rate = k [Substrate]",
    }
    regio_note = (
        "Hofmann (less-substituted terminal alkene)"
        if major_pathway == "E2" and reag == "bulky_base"
        else "Zaitsev (more-substituted internal alkene)"
        if major_pathway in {"E2", "E1"}
        else "Substitution directly at α-carbon" + (" (watch for 1,2-hydride/methyl shifts)" if major_pathway == "SN1" and sub == "secondary" else "")
    )

    return {
        "inputs": {
            "substrate": sub,
            "reagent": reag,
            "solvent": solv,
            "temperature": temp,
        },
        "percentages": scores,
        "major_pathway": major_pathway,
        "rate_law": rate_map[major_pathway],
        "stereochemistry": stereochem_map[major_pathway],
        "regiochemistry": regio_note,
        "rules": rules,
    }
