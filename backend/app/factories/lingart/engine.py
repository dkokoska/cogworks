"""Deterministic engines for Acoustic Phonetics (IPA / Grimm's Law), Phrase Syntax Trees & Architectural Statics/Perspective."""

from __future__ import annotations

import colorsys
import math
from typing import Any

_CARDINAL_VOWELS: list[dict[str, Any]] = [
    {"ipa": "/i/", "name": "Close Front Unrounded ('beet')", "f1": 280.0, "f2": 2250.0, "rounded": False, "height": "High", "backness": "Front"},
    {"ipa": "/e/", "name": "Close-Mid Front Unrounded ('bait')", "f1": 400.0, "f2": 2100.0, "rounded": False, "height": "Mid-High", "backness": "Front"},
    {"ipa": "/ɛ/", "name": "Open-Mid Front Unrounded ('bet')", "f1": 560.0, "f2": 1850.0, "rounded": False, "height": "Mid-Low", "backness": "Front"},
    {"ipa": "/æ/", "name": "Near-Open Front Unrounded ('bat')", "f1": 740.0, "f2": 1680.0, "rounded": False, "height": "Low", "backness": "Front"},
    {"ipa": "/ə/", "name": "Mid Central Schwa ('about')", "f1": 500.0, "f2": 1480.0, "rounded": False, "height": "Mid", "backness": "Central"},
    {"ipa": "/ɑ/", "name": "Open Back Unrounded ('father')", "f1": 760.0, "f2": 1100.0, "rounded": False, "height": "Low", "backness": "Back"},
    {"ipa": "/ɔ/", "name": "Open-Mid Back Rounded ('caught')", "f1": 580.0, "f2": 920.0, "rounded": True, "height": "Mid-Low", "backness": "Back"},
    {"ipa": "/o/", "name": "Close-Mid Back Rounded ('boat')", "f1": 420.0, "f2": 840.0, "rounded": True, "height": "Mid-High", "backness": "Back"},
    {"ipa": "/u/", "name": "Close Back Rounded ('boot')", "f1": 310.0, "f2": 880.0, "rounded": True, "height": "High", "backness": "Back"},
]

_GRIMM_COGNATES: dict[str, dict[str, str]] = {
    "pater": {"id": "pater", "pie": "*ph₂tḗr", "latin_greek": "Latin pater / Greek patḗr", "english": "English father (f) | German Vater", "rule": "PIE voiceless stop *p → Germanic voiceless fricative *f"},
    "tres": {"id": "tres", "pie": "*tréyes", "latin_greek": "Latin trēs / Greek treîs", "english": "English three (θ / th)", "rule": "PIE voiceless stop *t → Germanic dental fricative *θ"},
    "centum": {"id": "centum", "pie": "*ḱm̥tóm", "latin_greek": "Latin centum / Greek hekatón", "english": "English hundred (h)", "rule": "PIE velar stop *k → Germanic glottal/velar *h"},
    "ped": {"id": "ped", "pie": "*pṓds", "latin_greek": "Latin pēs (pedis) / Greek poús", "english": "English foot (f, t)", "rule": "Both steps cleanly in ONE word: *p → f AND *d → t!"},
    "duo": {"id": "duo", "pie": "*dwóh₁", "latin_greek": "Latin duo / Greek dúo", "english": "English two (t) | German zwei", "rule": "PIE voiced stop *d → Germanic voiceless stop *t (then High German t → ts)"},
    "genu": {"id": "genu", "pie": "*ǵénu", "latin_greek": "Latin genū / Greek gónu", "english": "English knee (k silent, from Proto-Germanic *knewą)", "rule": "PIE voiced velar *g → Germanic voiceless *k"},
}


def simulate_phonetics_shift(
    f1_hz: float = 300.0,
    f2_hz: float = 2250.0,
    rounded: bool = False,
    cognate_id: str = "pater",
) -> dict[str, Any]:
    """Map acoustic formants F1/F2 onto the IPA Vowel Trapezoid & trace Grimm's Law PIE→English shifts."""
    f1 = max(220.0, min(850.0, float(f1_hz)))
    f2 = max(700.0, min(2500.0, float(f2_hz)))

    # Normalize acoustic space so F1 (range ~550) and F2 (range ~1550) weight equally
    def _dist(v: dict[str, Any]) -> float:
        df1 = (f1 - v["f1"]) / 500.0
        df2 = (f2 - v["f2"]) / 1500.0
        round_pen = 0.08 if bool(rounded) != bool(v["rounded"]) else 0.0
        return math.sqrt(df1**2 + df2**2) + round_pen

    nearest = min(_CARDINAL_VOWELS, key=_dist)
    cognate = _GRIMM_COGNATES.get(cognate_id, _GRIMM_COGNATES["pater"])

    height = "High (Close)" if f1 < 380 else ("Mid" if f1 < 610 else "Low (Open)")
    backness = "Front" if f2 > 1750 else ("Central" if f2 > 1250 else "Back")

    insight = (
        f"Formants (F1={f1:.0f} Hz, F2={f2:.0f} Hz, Rounded={'Yes' if rounded else 'No'}) → {height}, {backness} vowel near {nearest['ipa']} ({nearest['name']}). "
        f"Lowering tongue jaw raises F1; pulling tongue backward lowers F2! | {cognate['rule']}."
    )

    return {
        "f1_hz": f1,
        "f2_hz": f2,
        "rounded": bool(rounded),
        "nearest_ipa": nearest["ipa"],
        "nearest_name": nearest["name"],
        "height": height,
        "backness": backness,
        "vowel_chart": _CARDINAL_VOWELS,
        "cognate": cognate,
        "all_cognates": list(_GRIMM_COGNATES.values()),
        "insight": insight,
    }


_SYNTAX_TREES: dict[str, dict[str, Any]] = {
    "telescope": {
        "sentence": "I saw the astronomer with the telescope",
        "principle": "Prepositional Phrase (PP) Attachment Ambiguity",
        "A": {
            "label": "Interpretation A · Instrument (VP-Attachment)",
            "meaning": "Using MY telescope as the viewing tool, I spotted the astronomer.",
            "brackets": "[S [NP I] [VP [V saw] [NP the astronomer] [PP with the telescope]]]",
            "nodes": [
                {"id": "S", "label": "S", "x": 260, "y": 24, "is_leaf": False, "highlight": False},
                {"id": "NP1", "label": "NP (I)", "x": 85, "y": 82, "is_leaf": True, "highlight": False},
                {"id": "VP", "label": "VP", "x": 310, "y": 82, "is_leaf": False, "highlight": True},
                {"id": "V", "label": "V (saw)", "x": 180, "y": 146, "is_leaf": True, "highlight": False},
                {"id": "NP2", "label": "NP (the astronomer)", "x": 300, "y": 146, "is_leaf": True, "highlight": False},
                {"id": "PP", "label": "PP (with the telescope)", "x": 445, "y": 146, "is_leaf": True, "highlight": True},
            ],
            "edges": [
                {"from": "S", "to": "NP1"},
                {"from": "S", "to": "VP"},
                {"from": "VP", "to": "V"},
                {"from": "VP", "to": "NP2"},
                {"from": "VP", "to": "PP"},
            ],
        },
        "B": {
            "label": "Interpretation B · Modifier (NP-Attachment)",
            "meaning": "I spotted that particular astronomer who was holding the telescope.",
            "brackets": "[S [NP I] [VP [V saw] [NP [Det the] [N' astronomer] [PP with the telescope]]]]",
            "nodes": [
                {"id": "S", "label": "S", "x": 260, "y": 24, "is_leaf": False, "highlight": False},
                {"id": "NP1", "label": "NP (I)", "x": 85, "y": 82, "is_leaf": True, "highlight": False},
                {"id": "VP", "label": "VP", "x": 320, "y": 82, "is_leaf": False, "highlight": False},
                {"id": "V", "label": "V (saw)", "x": 200, "y": 146, "is_leaf": True, "highlight": False},
                {"id": "NP2", "label": "NP", "x": 370, "y": 146, "is_leaf": False, "highlight": True},
                {"id": "N", "label": "the astronomer", "x": 295, "y": 202, "is_leaf": True, "highlight": False},
                {"id": "PP", "label": "PP (with the telescope)", "x": 445, "y": 202, "is_leaf": True, "highlight": True},
            ],
            "edges": [
                {"from": "S", "to": "NP1"},
                {"from": "S", "to": "VP"},
                {"from": "VP", "to": "V"},
                {"from": "VP", "to": "NP2"},
                {"from": "NP2", "to": "N"},
                {"from": "NP2", "to": "PP"},
            ],
        },
    },
    "old_men_women": {
        "sentence": "Old men and women arrived",
        "principle": "Scope of Adjectival Modification Across Coordination",
        "A": {
            "label": "Interpretation A · Wide Scope (Both Elderly)",
            "meaning": "Both the men AND the women who arrived are old.",
            "brackets": "[S [NP [Adj Old] [N [N men] and [N women]]] [VP arrived]]",
            "nodes": [
                {"id": "S", "label": "S", "x": 260, "y": 24, "is_leaf": False, "highlight": False},
                {"id": "NP", "label": "NP", "x": 195, "y": 82, "is_leaf": False, "highlight": True},
                {"id": "VP", "label": "VP (arrived)", "x": 420, "y": 82, "is_leaf": True, "highlight": False},
                {"id": "Adj", "label": "Adj (Old)", "x": 105, "y": 144, "is_leaf": True, "highlight": True},
                {"id": "Nconj", "label": "N'", "x": 265, "y": 144, "is_leaf": False, "highlight": True},
                {"id": "N1", "label": "men", "x": 205, "y": 202, "is_leaf": True, "highlight": False},
                {"id": "N2", "label": "and women", "x": 325, "y": 202, "is_leaf": True, "highlight": False},
            ],
            "edges": [
                {"from": "S", "to": "NP"},
                {"from": "S", "to": "VP"},
                {"from": "NP", "to": "Adj"},
                {"from": "NP", "to": "Nconj"},
                {"from": "Nconj", "to": "N1"},
                {"from": "Nconj", "to": "N2"},
            ],
        },
        "B": {
            "label": "Interpretation B · Narrow Scope (Only Men Old)",
            "meaning": "Old men arrived, alongside women of any age.",
            "brackets": "[S [NP [NP Old men] and [NP women]] [VP arrived]]",
            "nodes": [
                {"id": "S", "label": "S", "x": 260, "y": 24, "is_leaf": False, "highlight": False},
                {"id": "NP", "label": "NP", "x": 195, "y": 82, "is_leaf": False, "highlight": True},
                {"id": "VP", "label": "VP (arrived)", "x": 420, "y": 82, "is_leaf": True, "highlight": False},
                {"id": "NPleft", "label": "NP (Old men)", "x": 125, "y": 146, "is_leaf": True, "highlight": True},
                {"id": "Conj", "label": "and", "x": 215, "y": 146, "is_leaf": True, "highlight": False},
                {"id": "NPright", "label": "NP (women)", "x": 305, "y": 146, "is_leaf": True, "highlight": False},
            ],
            "edges": [
                {"from": "S", "to": "NP"},
                {"from": "S", "to": "VP"},
                {"from": "NP", "to": "NPleft"},
                {"from": "NP", "to": "Conj"},
                {"from": "NP", "to": "NPright"},
            ],
        },
    },
    "colorless_green": {
        "sentence": "Colorless green ideas sleep furiously",
        "principle": "Chomsky (1957): Autonomy of Syntax From Semantics",
        "A": {
            "label": "Tree A · Syntactically Grammatical (S → NP + VP)",
            "meaning": "Semantically nonsensical—yet every native English speaker parses it effortlessly because Adj–Adj–N + V–Adv follows valid Merge rules!",
            "brackets": "[S [NP [Adj Colorless] [Adj green] [N ideas]] [VP [V sleep] [Adv furiously]]]",
            "nodes": [
                {"id": "S", "label": "S (Grammatical!)", "x": 260, "y": 24, "is_leaf": False, "highlight": True},
                {"id": "NP", "label": "NP", "x": 145, "y": 82, "is_leaf": False, "highlight": False},
                {"id": "VP", "label": "VP", "x": 385, "y": 82, "is_leaf": False, "highlight": False},
                {"id": "A1", "label": "Colorless green", "x": 85, "y": 148, "is_leaf": True, "highlight": False},
                {"id": "N", "label": "ideas", "x": 205, "y": 148, "is_leaf": True, "highlight": False},
                {"id": "V", "label": "sleep", "x": 335, "y": 148, "is_leaf": True, "highlight": False},
                {"id": "Adv", "label": "furiously", "x": 445, "y": 148, "is_leaf": True, "highlight": False},
            ],
            "edges": [
                {"from": "S", "to": "NP"},
                {"from": "S", "to": "VP"},
                {"from": "NP", "to": "A1"},
                {"from": "NP", "to": "N"},
                {"from": "VP", "to": "V"},
                {"from": "VP", "to": "Adv"},
            ],
        },
        "B": {
            "label": "Tree B · Scrambled Ungrammatical ('Furiously sleep ideas green colorless')",
            "meaning": "Identical vocabulary & identical zero literal meaning—yet violates English phrase hierarchy cleanly!",
            "brackets": "* [? Furiously sleep ideas green colorless] (Parse Rejected!)",
            "nodes": [
                {"id": "S", "label": "Parse Fail (*)", "x": 260, "y": 24, "is_leaf": False, "highlight": True},
                {"id": "W1", "label": "Furiously (Adv)", "x": 75, "y": 115, "is_leaf": True, "highlight": True},
                {"id": "W2", "label": "sleep (V)", "x": 185, "y": 115, "is_leaf": True, "highlight": False},
                {"id": "W3", "label": "ideas (N)", "x": 295, "y": 115, "is_leaf": True, "highlight": False},
                {"id": "W4", "label": "green colorless", "x": 425, "y": 115, "is_leaf": True, "highlight": True},
            ],
            "edges": [
                {"from": "S", "to": "W1"},
                {"from": "S", "to": "W2"},
                {"from": "S", "to": "W3"},
                {"from": "S", "to": "W4"},
            ],
        },
    },
}


def simulate_syntax_tree(
    sentence_id: str = "telescope",
    interpretation: str = "A",
) -> dict[str, Any]:
    """Return hierarchical phrase-structure tree coordinates illustrating structural ambiguity."""
    sid = sentence_id if sentence_id in _SYNTAX_TREES else "telescope"
    interp = "B" if str(interpretation).upper() == "B" else "A"
    entry = _SYNTAX_TREES[sid]
    active = entry[interp]
    other = entry["B" if interp == "A" else "A"]

    return {
        "sentence_id": sid,
        "sentence": entry["sentence"],
        "principle": entry["principle"],
        "interpretation": interp,
        "label": active["label"],
        "meaning": active["meaning"],
        "contrast_meaning": other["meaning"],
        "brackets": active["brackets"],
        "nodes": active["nodes"],
        "edges": active["edges"],
        "insight": f"{entry['principle']}: '{entry['sentence']}' parses cleanly via tree {interp} → {active['meaning']}",
    }


def _hsl_to_hex(h_deg: float, s_pct: float, l_pct: float) -> str:
    h = (h_deg % 360.0) / 360.0
    s = max(0.0, min(1.0, s_pct / 100.0))
    l = max(0.0, min(1.0, l_pct / 100.0))
    r, g, b = colorsys.hls_to_rgb(h, l, s)
    return f"#{int(round(r * 255)):02x}{int(round(g * 255)):02x}{int(round(b * 255)):02x}"


def simulate_visual_architecture(
    mode: str = "arch",
    structure_type: str = "pointed_gothic",
    span_m: float = 16.0,
    rise_m: float = 8.0,
    load_kn_m: float = 40.0,
    horizon_y: float = 0.45,
    vanishing_x: float = 0.50,
    base_hue_deg: float = 195.0,
    harmony: str = "complementary",
) -> dict[str, Any]:
    """Compute masonry arch thrust vs lintel tensile bending, 1-point perspective & color harmony."""
    active_mode = "perspective" if mode == "perspective" else "arch"
    st = structure_type if structure_type in {"lintel", "semicircular_arch", "pointed_gothic", "catenary_dome"} else "pointed_gothic"
    span = max(3.0, min(45.0, float(span_m)))
    rise = max(2.0, min(28.0, float(rise_m)))
    w_kn = max(10.0, min(120.0, float(load_kn_m)))

    # Arch & Beam structural mechanics
    total_load_kn = round(w_kn * span, 1)
    vertical_reaction_kn = round(total_load_kn / 2.0, 1)
    midspan_moment_knm = round((w_kn * (span**2)) / 8.0, 1)

    if st == "lintel":
        horizontal_thrust_kn = 0.0
        # Bottom fiber bending tension grows quadratically with span (stone lintel cracks > ~6m!)
        tensile_stress_index = round(min(100.0, (midspan_moment_knm / 180.0) * 100.0), 1)
        compression_efficiency = round(max(10.0, 100.0 - tensile_stress_index), 1)
        buttress_needed = False
        verdict = (
            f"Stone Lintel TENSILE FRACTURE RISK! Midspan bending moment M = wL²/8 = {midspan_moment_knm:.0f} kN·m pulls bottom stone fibers apart past ~5 m span."
            if span > 5.5
            else f"Short lintel ({span:.0f} m) survives, though bottom bending moment still puts stone under tension."
        )
    else:
        eff_rise = (span / 2.0) if st == "semicircular_arch" else rise
        if st == "catenary_dome":
            horizontal_thrust_kn = round(((w_kn * (span**2)) / (8.0 * eff_rise)) * 0.85, 1)
            tensile_stress_index = 2.0
            compression_efficiency = 98.0
            buttress_needed = horizontal_thrust_kn > vertical_reaction_kn * 0.45
            verdict = f"Inverted Catenary carries load in almost 100% pure compression (H = {horizontal_thrust_kn:.0f} kN vs V = {vertical_reaction_kn:.0f} kN) with near-zero tensile cracks!"
        elif st == "pointed_gothic":
            # Pointed Gothic raises crown higher than span/2, slashing outward horizontal thrust H = wL²/(8h)!
            horizontal_thrust_kn = round((w_kn * (span**2)) / (8.0 * eff_rise), 1)
            tensile_stress_index = round(max(4.0, min(28.0, 18.0 - (eff_rise / span) * 12.0)), 1)
            compression_efficiency = round(100.0 - tensile_stress_index, 1)
            buttress_needed = horizontal_thrust_kn > vertical_reaction_kn * 0.55
            verdict = (
                f"Pointed Gothic Arch cuts outward lateral thrust H = {horizontal_thrust_kn:.0f} kN "
                f"by channeling weight steeply downward (Ratio H/V = {horizontal_thrust_kn/vertical_reaction_kn:.2f}), unlocking tall stained-glass walls!"
            )
        else:  # semicircular_arch
            horizontal_thrust_kn = round((w_kn * (span**2)) / (8.0 * eff_rise), 1)
            tensile_stress_index = 12.0
            compression_efficiency = 88.0
            buttress_needed = True
            verdict = f"Roman Semicircular Arch eliminates beam tension cleanly yet pushes outward laterally (H = {horizontal_thrust_kn:.0f} kN), requiring thick stone piers."

    # Generate 21 curve points normalized inside [0..1] width, [0..eff_rise] height
    curve_pts: list[dict[str, float]] = []
    draw_rise = 0.25 if st == "lintel" else (span / 2.0 if st == "semicircular_arch" else rise)
    for i in range(21):
        u = -1.0 + 2.0 * (i / 20.0)  # -1 .. +1
        if st == "lintel":
            y_val = draw_rise
        elif st == "semicircular_arch":
            y_val = draw_rise * math.sqrt(max(0.0, 1.0 - u**2))
        elif st == "pointed_gothic":
            y_val = draw_rise * (1.0 - abs(u) ** 1.45)
        else:  # catenary inverted cosh
            a_cat = 1.6
            y_val = draw_rise * (1.0 - (math.cosh(a_cat * u) - 1.0) / (math.cosh(a_cat) - 1.0))
        curve_pts.append({"u": round(u, 3), "x_norm": round((u + 1.0) / 2.0, 3), "y_norm": round(y_val / max(1.0, span), 3)})

    # Perspective & Color Harmony
    hy = max(0.18, min(0.82, float(horizon_y)))
    vx = max(0.15, min(0.85, float(vanishing_x)))
    hue = float(base_hue_deg) % 360.0
    harm = harmony if harmony in {"complementary", "triadic", "analogous", "split_comp"} else "complementary"
    if harm == "complementary":
        hues = [hue, (hue + 180) % 360, (hue + 15) % 360, (hue + 195) % 360]
    elif harm == "triadic":
        hues = [hue, (hue + 120) % 360, (hue + 240) % 360, hue]
    elif harm == "analogous":
        hues = [(hue - 30) % 360, hue, (hue + 30) % 360, (hue + 60) % 360]
    else:
        hues = [hue, (hue + 150) % 360, (hue + 210) % 360, (hue + 180) % 360]

    palette = [
        {"role": "Primary", "hue": round(hues[0], 1), "hex": _hsl_to_hex(hues[0], 72, 54)},
        {"role": "Harmony 1", "hue": round(hues[1], 1), "hex": _hsl_to_hex(hues[1], 72, 54)},
        {"role": "Harmony 2", "hue": round(hues[2], 1), "hex": _hsl_to_hex(hues[2], 68, 46)},
        {"role": "Accent", "hue": round(hues[3], 1), "hex": _hsl_to_hex(hues[3], 78, 60)},
    ]

    if active_mode == "arch":
        insight = verdict
    else:
        insight = (
            f"Brunelleschi 1-Point Perspective: Vanishing Point at ({vx*100:.0f}%, {hy*100:.0f}%), Golden Ratio φ = 1.618 breaks frame at 38.2% & 61.8%, paired with {harm} palette."
        )

    return {
        "mode": active_mode,
        "structure_type": st,
        "span_m": span,
        "rise_m": round(draw_rise, 2),
        "load_kn_m": w_kn,
        "total_load_kn": total_load_kn,
        "vertical_reaction_kn": vertical_reaction_kn,
        "horizontal_thrust_kn": horizontal_thrust_kn,
        "midspan_moment_knm": midspan_moment_knm,
        "tensile_stress_index": tensile_stress_index,
        "compression_efficiency": compression_efficiency,
        "buttress_needed": buttress_needed,
        "curve_pts": curve_pts,
        "horizon_y": hy,
        "vanishing_x": vx,
        "golden_ratio": 1.618034,
        "harmony": harm,
        "palette": palette,
        "insight": insight,
    }
