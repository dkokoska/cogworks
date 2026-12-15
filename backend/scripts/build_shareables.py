"""Generate offline embeddedData.json (public curriculum + RDKit SVGs) and printable playbooks for CogWorks."""

from __future__ import annotations

import importlib
import json
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
ROOT_DIR = BACKEND_DIR.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.core.registry import REGISTERED_FACTORIES, SUITE_META  # noqa: E402
from app.factories.agents.data import AGENTS_SRS_CARDS, get_full_agents_curriculum  # noqa: E402
from app.factories.agents.playbook import render_agents_playbook_html  # noqa: E402
from app.factories.astro.data import ASTRO_SRS_CARDS, get_full_astro_curriculum  # noqa: E402
from app.factories.astro.playbook import render_astro_playbook_html  # noqa: E402
from app.factories.algebra.data import ALGEBRA_SRS_CARDS, get_full_algebra_curriculum  # noqa: E402
from app.factories.algebra.playbook import render_algebra_playbook_html  # noqa: E402
from app.factories.algorithms.data import ALGORITHMS_SRS_CARDS, get_full_algorithms_curriculum  # noqa: E402
from app.factories.algorithms.playbook import render_algorithms_playbook_html  # noqa: E402
from app.factories.biochem.data import BIOCHEM_PRESET_MOLECULES, BIOCHEM_SRS_CARDS, get_full_biochem_curriculum  # noqa: E402
from app.factories.biochem.engine import analyze_bio_molecule  # noqa: E402
from app.factories.biochem.playbook import render_biochem_playbook_html  # noqa: E402
from app.factories.calculus.data import CALCULUS_SRS_CARDS, get_full_calculus_curriculum  # noqa: E402
from app.factories.calculus.playbook import render_calculus_playbook_html  # noqa: E402
from app.factories.cellbio.data import CELLBIO_SRS_CARDS, get_full_cellbio_curriculum  # noqa: E402
from app.factories.cellbio.playbook import render_cellbio_playbook_html  # noqa: E402
from app.factories.culinary.data import CULINARY_FLAVOR_PRESETS, CULINARY_SRS_CARDS, get_full_culinary_curriculum  # noqa: E402
from app.factories.culinary.engine import analyze_flavor_molecule  # noqa: E402
from app.factories.culinary.playbook import render_culinary_playbook_html  # noqa: E402
from app.factories.cissp.data import CISSP_QUESTION_BANK, CISSP_SRS_CARDS, get_full_cissp_curriculum  # noqa: E402
from app.factories.cissp.playbook import render_cissp_playbook_html  # noqa: E402
from app.factories.cogpsych.data import COGPSYCH_SRS_CARDS, get_full_cogpsych_curriculum  # noqa: E402
from app.factories.cogpsych.playbook import render_cogpsych_playbook_html  # noqa: E402
from app.factories.economics.data import ECONOMICS_SRS_CARDS, get_full_economics_curriculum  # noqa: E402
from app.factories.economics.playbook import render_economics_playbook_html  # noqa: E402
from app.factories.logic.data import LOGIC_SRS_CARDS, get_full_logic_curriculum  # noqa: E402
from app.factories.logic.playbook import render_logic_playbook_html  # noqa: E402
from app.factories.rhetoric.data import RHETORIC_SRS_CARDS, get_full_rhetoric_curriculum  # noqa: E402
from app.factories.rhetoric.playbook import render_rhetoric_playbook_html  # noqa: E402
from app.factories.gamedesign.data import GAMEDESIGN_SRS_CARDS, get_full_gamedesign_curriculum  # noqa: E402
from app.factories.gamedesign.playbook import render_gamedesign_playbook_html  # noqa: E402
from app.factories.gameeng.data import GAMEENG_SRS_CARDS, get_full_gameeng_curriculum  # noqa: E402
from app.factories.gameeng.playbook import render_gameeng_playbook_html  # noqa: E402
from app.factories.cyber.data import CYBER_SRS_CARDS, get_full_cyber_curriculum  # noqa: E402
from app.factories.cyber.playbook import render_cyber_playbook_html  # noqa: E402
from app.factories.decision.data import STARTER_DECISION_CASE  # noqa: E402
from app.factories.decision.playbook import build_decision_playbook_html  # noqa: E402
from app.factories.deepdive.data import BUILTIN_DEEPDIVE_DOSSIERS, RIEMANN_DOSSIER_SEED  # noqa: E402
from app.factories.deepdive.engine import analyze_prime_staircase, analyze_riemann_zeta  # noqa: E402
from app.factories.deepdive.playbook import build_deepdive_playbook_html  # noqa: E402
from app.factories.distiller.playbook import build_distiller_playbook_html  # noqa: E402
from app.factories.feynman.data import AUDIENCE_PERSONAS, CONCEPT_PROMPTS, STARTER_FEYNMAN_SESSION  # noqa: E402
from app.factories.feynman.playbook import build_feynman_playbook_html  # noqa: E402
from app.factories.mathlab.data import MATHLAB_PRESETS  # noqa: E402
from app.factories.mathlab.engine import plot_and_analyze_formula  # noqa: E402
from app.factories.mathlab.playbook import build_mathlab_playbook_html  # noqa: E402
from app.factories.genchem.data import GENCHEM_SRS_CARDS, get_full_genchem_curriculum  # noqa: E402
from app.factories.genchem.playbook import render_genchem_playbook_html  # noqa: E402
from app.factories.geopolitics.data import GEOPOLITICS_SRS_CARDS, get_full_geopolitics_curriculum  # noqa: E402
from app.factories.geopolitics.playbook import render_geopolitics_playbook_html  # noqa: E402
from app.factories.inkwell.data import (  # noqa: E402
    DEFAULT_INKWELL_RUBRICS,
    INKWELL_SRS_CARDS,
    get_full_inkwell_curriculum,
)
from app.factories.inkwell.playbook import render_inkwell_playbook_html  # noqa: E402
from app.factories.linalg.data import LINALG_SRS_CARDS, get_full_linalg_curriculum  # noqa: E402
from app.factories.linalg.playbook import render_linalg_playbook_html  # noqa: E402
from app.factories.llm.data import LLM_SRS_CARDS, get_full_llm_curriculum  # noqa: E402
from app.factories.llm.playbook import render_llm_playbook_html  # noqa: E402
from app.factories.ml.data import ML_SRS_CARDS, get_full_ml_curriculum  # noqa: E402
from app.factories.ml.playbook import render_ml_playbook_html  # noqa: E402
from app.factories.music.data import MUSIC_SRS_CARDS, get_full_music_curriculum  # noqa: E402
from app.factories.music.playbook import render_music_playbook_html  # noqa: E402
from app.factories.networking.data import NETWORKING_SRS_CARDS, get_full_networking_curriculum  # noqa: E402
from app.factories.networking.playbook import render_networking_playbook_html  # noqa: E402
from app.factories.orgo.chemistry import analyze_smiles  # noqa: E402
from app.factories.orgo.data import (  # noqa: E402
    ORGO_PRESET_MOLECULES,
    ORGO_SPECTROSCOPY_MYSTERIES,
    ORGO_SRS_CARDS,
    get_full_orgo_curriculum,
)
from app.factories.orgo.playbook import render_orgo_playbook_html  # noqa: E402
from app.factories.physics.data import PHYSICS_SRS_CARDS, get_full_physics_curriculum  # noqa: E402
from app.factories.physics.playbook import render_physics_playbook_html  # noqa: E402
from app.factories.probstats.data import PROBSTATS_SRS_CARDS, get_full_probstats_curriculum  # noqa: E402
from app.factories.probstats.playbook import render_probstats_playbook_html  # noqa: E402
from app.factories.quantum.data import QUANTUM_SRS_CARDS, get_full_quantum_curriculum  # noqa: E402
from app.factories.quantum.playbook import render_quantum_playbook_html  # noqa: E402
from app.factories.religion.data import RELIGION_SRS_CARDS, get_full_religion_curriculum  # noqa: E402
from app.factories.religion.playbook import render_religion_playbook_html  # noqa: E402
from app.factories.systems.data import SYSTEMS_SRS_CARDS, get_full_systems_curriculum  # noqa: E402
from app.factories.systems.playbook import render_systems_playbook_html  # noqa: E402


def build_embedded_data() -> dict:
    orgo_curriculum = get_full_orgo_curriculum()
    molecules_by_smiles: dict[str, dict] = {}

    all_smiles: list[str] = [p["smiles"] for p in ORGO_PRESET_MOLECULES]
    for mystery in ORGO_SPECTROSCOPY_MYSTERIES:
        for cand in mystery["candidates"]:
            all_smiles.append(cand["smiles"])
    for card in ORGO_SRS_CARDS:
        if card.get("formula_or_smiles"):
            all_smiles.append(card["formula_or_smiles"])

    for smi in dict.fromkeys(all_smiles):
        try:
            molecules_by_smiles[smi] = analyze_smiles(smi)
        except Exception as exc:
            print(f"Warning: could not analyze SMILES '{smi}': {exc}")

    biochem_molecules: dict[str, dict] = {}
    for p in BIOCHEM_PRESET_MOLECULES:
        try:
            res = analyze_bio_molecule(p["smiles"])
            biochem_molecules[p["smiles"]] = res
            biochem_molecules[res["smiles"]] = res
        except Exception as exc:
            print(f"Warning: could not analyze biochem SMILES '{p['smiles']}': {exc}")

    culinary_molecules: dict[str, dict] = {}
    for p in CULINARY_FLAVOR_PRESETS:
        try:
            res = analyze_flavor_molecule(p["smiles"])
            culinary_molecules[p["smiles"]] = res
            culinary_molecules[res["smiles"]] = res
        except Exception as exc:
            print(f"Warning: could not analyze culinary SMILES '{p['smiles']}': {exc}")

    # Privacy guardrail: only built-in rubrics/curriculum + SRS cards are embedded, never personal/student submissions
    all_srs_cards = (
        [dict(c, factory_id="orgo") for c in ORGO_SRS_CARDS]
        + [dict(c, factory_id="genchem") for c in GENCHEM_SRS_CARDS]
        + [dict(c, factory_id="biochem") for c in BIOCHEM_SRS_CARDS]
        + [dict(c, factory_id="culinary") for c in CULINARY_SRS_CARDS]
        + [dict(c, factory_id="quantum") for c in QUANTUM_SRS_CARDS]
        + [dict(c, factory_id="cyber") for c in CYBER_SRS_CARDS]
        + [dict(c, factory_id="ml") for c in ML_SRS_CARDS]
        + [dict(c, factory_id="llm") for c in LLM_SRS_CARDS]
        + [dict(c, factory_id="agents") for c in AGENTS_SRS_CARDS]
        + [dict(c, factory_id="inkwell") for c in INKWELL_SRS_CARDS]
        + [dict(c, factory_id="cissp") for c in CISSP_SRS_CARDS]
        + [dict(c, factory_id="gamedesign") for c in GAMEDESIGN_SRS_CARDS]
        + [dict(c, factory_id="gameeng") for c in GAMEENG_SRS_CARDS]
        + [dict(c, factory_id="linalg") for c in LINALG_SRS_CARDS]
        + [dict(c, factory_id="probstats") for c in PROBSTATS_SRS_CARDS]
        + [dict(c, factory_id="networking") for c in NETWORKING_SRS_CARDS]
        + [dict(c, factory_id="physics") for c in PHYSICS_SRS_CARDS]
        + [dict(c, factory_id="algebra") for c in ALGEBRA_SRS_CARDS]
        + [dict(c, factory_id="calculus") for c in CALCULUS_SRS_CARDS]
        + [dict(c, factory_id="systems") for c in SYSTEMS_SRS_CARDS]
        + [dict(c, factory_id="cellbio") for c in CELLBIO_SRS_CARDS]
        + [dict(c, factory_id="algorithms") for c in ALGORITHMS_SRS_CARDS]
        + [dict(c, factory_id="economics") for c in ECONOMICS_SRS_CARDS]
        + [dict(c, factory_id="rhetoric") for c in RHETORIC_SRS_CARDS]
        + [dict(c, factory_id="cogpsych") for c in COGPSYCH_SRS_CARDS]
        + [dict(c, factory_id="logic") for c in LOGIC_SRS_CARDS]
        + [dict(c, factory_id="music") for c in MUSIC_SRS_CARDS]
        + [dict(c, factory_id="astro") for c in ASTRO_SRS_CARDS]
        + [dict(c, factory_id="geopolitics") for c in GEOPOLITICS_SRS_CARDS]
        + [dict(c, factory_id="religion") for c in RELIGION_SRS_CARDS]
    )

    payload: dict = {
        "suite": SUITE_META,
        "factories": [
            {
                "id": spec.id,
                "name": spec.name,
                "subtitle": spec.subtitle,
                "domain": spec.domain,
                "description": spec.description,
                "accent_color": spec.accent_color,
                "icon": spec.icon,
                "wing": spec.wing,
                "status": spec.status,
                "tags": spec.tags,
                "highlights": spec.highlights,
                "has_playbook": spec.has_playbook,
                "has_portable": spec.has_portable,
            }
            for spec in REGISTERED_FACTORIES
        ],
        "srs_cards": all_srs_cards,
        "orgo": {
            "curriculum": orgo_curriculum,
            "srs_cards": ORGO_SRS_CARDS,
            "molecules_by_smiles": molecules_by_smiles,
        },
        "genchem": {
            "curriculum": get_full_genchem_curriculum(),
        },
        "biochem": {
            "curriculum": get_full_biochem_curriculum(),
            "molecules_by_smiles": biochem_molecules,
        },
        "culinary": {
            "curriculum": get_full_culinary_curriculum(),
            "molecules_by_smiles": culinary_molecules,
        },
        "quantum": {
            "curriculum": get_full_quantum_curriculum(),
        },
        "cyber": {
            "curriculum": get_full_cyber_curriculum(),
        },
        "ml": {
            "curriculum": get_full_ml_curriculum(),
        },
        "llm": {
            "curriculum": get_full_llm_curriculum(),
        },
        "agents": {
            "curriculum": get_full_agents_curriculum(),
        },
        "inkwell": {
            "curriculum": get_full_inkwell_curriculum(),
            "builtin_rubrics": DEFAULT_INKWELL_RUBRICS,
        },
        "cissp": {
            "curriculum": get_full_cissp_curriculum(),
            "question_bank": CISSP_QUESTION_BANK,
        },
        "gamedesign": {
            "curriculum": get_full_gamedesign_curriculum(),
        },
        "gameeng": {
            "curriculum": get_full_gameeng_curriculum(),
        },
        "linalg": {
            "curriculum": get_full_linalg_curriculum(),
        },
        "probstats": {
            "curriculum": get_full_probstats_curriculum(),
        },
        "networking": {
            "curriculum": get_full_networking_curriculum(),
        },
        "physics": {
            "curriculum": get_full_physics_curriculum(),
        },
        "algebra": {
            "curriculum": get_full_algebra_curriculum(),
        },
        "calculus": {
            "curriculum": get_full_calculus_curriculum(),
        },
        "systems": {
            "curriculum": get_full_systems_curriculum(),
        },
        "cellbio": {
            "curriculum": get_full_cellbio_curriculum(),
        },
        "algorithms": {
            "curriculum": get_full_algorithms_curriculum(),
        },
        "economics": {
            "curriculum": get_full_economics_curriculum(),
        },
        "rhetoric": {
            "curriculum": get_full_rhetoric_curriculum(),
        },
        "cogpsych": {
            "curriculum": get_full_cogpsych_curriculum(),
        },
        "logic": {
            "curriculum": get_full_logic_curriculum(),
        },
        "music": {
            "curriculum": get_full_music_curriculum(),
        },
        "astro": {
            "curriculum": get_full_astro_curriculum(),
        },
        "geopolitics": {
            "curriculum": get_full_geopolitics_curriculum(),
        },
        "religion": {
            "curriculum": get_full_religion_curriculum(),
        },
        "deepdive": {
            "riemann_dossier": RIEMANN_DOSSIER_SEED,
            "builtin_dossiers": BUILTIN_DEEPDIVE_DOSSIERS,
            "default_zeta": analyze_riemann_zeta(t_min=0.0, t_max=50.0, sigma=0.5, samples=160),
            "default_primes": analyze_prime_staircase(x_max=100, num_zeros=10),
        },
        "distiller": {
            "title": "Source Distiller Studio",
        },
        "decision": {
            "starter_case": STARTER_DECISION_CASE,
        },
        "feynman": {
            "personas": AUDIENCE_PERSONAS,
            "concept_prompts": CONCEPT_PROMPTS,
            "starter_session": STARTER_FEYNMAN_SESSION,
        },
        "mathlab": {
            "presets": MATHLAB_PRESETS,
            "default_2d_plot": plot_and_analyze_formula("L(x, y) = 0.05 x^2 + 5 y^2", x_min=-8, x_max=8, y_min=-3, y_max=3),
            "default_1d_plot": plot_and_analyze_formula("f(x) = x^3 - 3x", x_min=-3, x_max=3, y_min=-6, y_max=6),
        },
        "scoop": {
            "title": "Scoop Publishing Studio",
        },
    }

    # Dynamically embed all remaining registered factories (philosophy, em, relativity, mcat,
    # physiology, neuro, diffeq, infotheory, comporg, earthlife, lawhist, lingart, quantfin,
    # matfluid, distsys, lsat, finlit, systhink, and any future factory additions).
    seen_srs_fids = {c.get("factory_id") for c in all_srs_cards}
    for spec in REGISTERED_FACTORIES:
        fid = spec.id
        if fid in payload:
            continue
        try:
            mod = importlib.import_module(f"app.factories.{fid}.data")
        except Exception as exc:
            print(f"Warning: skipping offline seed for '{fid}': {exc}")
            payload[fid] = {"title": spec.name}
            continue

        entry: dict = {}
        curr_fn = getattr(mod, f"get_full_{fid}_curriculum", None)
        if callable(curr_fn):
            curr = curr_fn()
            entry["curriculum"] = curr
        if hasattr(mod, "MCAT_QUESTION_BANK"):
            entry["question_bank"] = getattr(mod, "MCAT_QUESTION_BANK")
        if hasattr(mod, "LSAT_QUESTIONS"):
            entry["questions"] = getattr(mod, "LSAT_QUESTIONS")

        srs_list: list = []
        for attr in dir(mod):
            if attr.endswith("_SRS_CARDS"):
                val = getattr(mod, attr)
                if isinstance(val, list):
                    srs_list = val
                    break
        if not srs_list and isinstance(entry.get("curriculum"), dict):
            curr_srs = entry["curriculum"].get("srs_cards")
            if isinstance(curr_srs, list):
                srs_list = curr_srs

        if srs_list and fid not in seen_srs_fids:
            all_srs_cards.extend(dict(c, factory_id=fid) for c in srs_list)
            seen_srs_fids.add(fid)

        payload[fid] = entry

    return payload


def main() -> None:
    embedded_path = ROOT_DIR / "frontend" / "src" / "standalone" / "embeddedData.json"
    embedded_path.parent.mkdir(parents=True, exist_ok=True)
    payload = build_embedded_data()
    embedded_path.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(
        f"Wrote {embedded_path} ({embedded_path.stat().st_size // 1024} KB, "
        f"{len(payload['srs_cards'])} SRS cards, {len(payload['orgo']['molecules_by_smiles'])} RDKit molecules)"
    )

    exports_dir = ROOT_DIR / "exports"
    exports_dir.mkdir(parents=True, exist_ok=True)
    playbooks = {
        "orgo-playbook.html": render_orgo_playbook_html(),
        "genchem-playbook.html": render_genchem_playbook_html(),
        "biochem-playbook.html": render_biochem_playbook_html(),
        "culinary-playbook.html": render_culinary_playbook_html(),
        "quantum-playbook.html": render_quantum_playbook_html(),
        "cyber-playbook.html": render_cyber_playbook_html(),
        "ml-playbook.html": render_ml_playbook_html(),
        "llm-playbook.html": render_llm_playbook_html(),
        "agents-playbook.html": render_agents_playbook_html(),
        "inkwell-playbook.html": render_inkwell_playbook_html(),
        "cissp-playbook.html": render_cissp_playbook_html(),
        "gamedesign-playbook.html": render_gamedesign_playbook_html(),
        "gameeng-playbook.html": render_gameeng_playbook_html(),
        "linalg-playbook.html": render_linalg_playbook_html(),
        "probstats-playbook.html": render_probstats_playbook_html(),
        "networking-playbook.html": render_networking_playbook_html(),
        "physics-playbook.html": render_physics_playbook_html(),
        "algebra-playbook.html": render_algebra_playbook_html(),
        "calculus-playbook.html": render_calculus_playbook_html(),
        "systems-playbook.html": render_systems_playbook_html(),
        "cellbio-playbook.html": render_cellbio_playbook_html(),
        "algorithms-playbook.html": render_algorithms_playbook_html(),
        "economics-playbook.html": render_economics_playbook_html(),
        "rhetoric-playbook.html": render_rhetoric_playbook_html(),
        "cogpsych-playbook.html": render_cogpsych_playbook_html(),
        "logic-playbook.html": render_logic_playbook_html(),
        "deepdive-playbook.html": build_deepdive_playbook_html(),
        "distiller-playbook.html": build_distiller_playbook_html(),
        "decision-playbook.html": build_decision_playbook_html(),
        "mathlab-playbook.html": build_mathlab_playbook_html(),
        "feynman-playbook.html": build_feynman_playbook_html(),
        "music-playbook.html": render_music_playbook_html(),
        "astro-playbook.html": render_astro_playbook_html(),
        "geopolitics-playbook.html": render_geopolitics_playbook_html(),
        "religion-playbook.html": render_religion_playbook_html(),
    }
    for spec in REGISTERED_FACTORIES:
        fname = f"{spec.id}-playbook.html"
        if fname in playbooks or not callable(spec.render_playbook_fn):
            continue
        try:
            playbooks[fname] = spec.render_playbook_fn()
        except TypeError:
            pass
    for fname, content in playbooks.items():
        p = exports_dir / fname
        p.write_text(content, encoding="utf-8")
        print(f"Wrote {p} ({p.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
