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
from app.factories.biochem.data import BIOCHEM_PRESET_MOLECULES, get_full_biochem_curriculum  # noqa: E402
from app.factories.biochem.engine import analyze_bio_molecule  # noqa: E402
from app.factories.cissp.data import CISSP_QUESTION_BANK, CISSP_SRS_CARDS, get_full_cissp_curriculum  # noqa: E402
from app.factories.culinary.data import CULINARY_FLAVOR_PRESETS, CULINARY_SRS_CARDS, get_full_culinary_curriculum  # noqa: E402
from app.factories.culinary.engine import analyze_flavor_molecule  # noqa: E402
from app.factories.decision.data import STARTER_DECISION_CASE  # noqa: E402
from app.factories.decision.playbook import build_decision_playbook_html  # noqa: E402
from app.factories.deepdive.data import BUILTIN_DEEPDIVE_DOSSIERS, RIEMANN_DOSSIER_SEED  # noqa: E402
from app.factories.deepdive.engine import analyze_prime_staircase, analyze_riemann_zeta  # noqa: E402
from app.factories.deepdive.playbook import build_deepdive_playbook_html  # noqa: E402
from app.factories.distiller.playbook import build_distiller_playbook_html  # noqa: E402
from app.factories.feynman.data import AUDIENCE_PERSONAS, CONCEPT_PROMPTS, STARTER_FEYNMAN_SESSION  # noqa: E402
from app.factories.feynman.playbook import build_feynman_playbook_html  # noqa: E402
from app.factories.inkwell.data import DEFAULT_INKWELL_RUBRICS, INKWELL_SRS_CARDS, get_full_inkwell_curriculum  # noqa: E402
from app.factories.mathlab.data import MATHLAB_PRESETS  # noqa: E402
from app.factories.mathlab.engine import plot_and_analyze_formula  # noqa: E402
from app.factories.mathlab.playbook import build_mathlab_playbook_html  # noqa: E402
from app.factories.orgo.chemistry import analyze_smiles  # noqa: E402
from app.factories.orgo.data import (  # noqa: E402
    ORGO_PRESET_MOLECULES,
    ORGO_SPECTROSCOPY_MYSTERIES,
    ORGO_SRS_CARDS,
    get_full_orgo_curriculum,
)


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

    # Privacy guardrail: only built-in curricula & SRS cards are embedded, never personal/student submissions
    all_srs_cards: list[dict] = []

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
        "biochem": {
            "curriculum": get_full_biochem_curriculum(),
            "molecules_by_smiles": biochem_molecules,
        },
        "culinary": {
            "curriculum": get_full_culinary_curriculum(),
            "molecules_by_smiles": culinary_molecules,
        },
        "inkwell": {
            "curriculum": get_full_inkwell_curriculum(),
            "builtin_rubrics": DEFAULT_INKWELL_RUBRICS,
        },
        "cissp": {
            "curriculum": get_full_cissp_curriculum(),
            "question_bank": CISSP_QUESTION_BANK,
        },
        "deepdive": {
            "riemann_dossier": RIEMANN_DOSSIER_SEED,
            "builtin_dossiers": BUILTIN_DEEPDIVE_DOSSIERS,
            "default_zeta": analyze_riemann_zeta(t_min=0.0, t_max=50.0, sigma=0.5, samples=160),
            "default_primes": analyze_prime_staircase(x_max=100, num_zeros=10),
        },
        "distiller": {"title": "Source Distiller Studio"},
        "decision": {"starter_case": STARTER_DECISION_CASE},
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
        "scoop": {"title": "Scoop Publishing Studio"},
    }

    # Seed SRS lists for pre-populated custom entries first to keep deterministic ordering cleanly
    preseeded_srs = {
        "orgo": ORGO_SRS_CARDS,
        "culinary": CULINARY_SRS_CARDS,
        "inkwell": INKWELL_SRS_CARDS,
        "cissp": CISSP_SRS_CARDS,
    }
    seen_srs_fids: set[str] = set()
    for spec in REGISTERED_FACTORIES:
        fid = spec.id
        if fid in preseeded_srs:
            all_srs_cards.extend(dict(c, factory_id=fid) for c in preseeded_srs[fid])
            seen_srs_fids.add(fid)

        try:
            mod = importlib.import_module(f"app.factories.{fid}.data")
        except Exception as exc:
            if fid not in payload:
                print(f"Warning: skipping offline seed for '{fid}': {exc}")
                payload[fid] = {"title": spec.name}
            continue

        entry: dict = payload.get(fid, {})
        if "curriculum" not in entry:
            curr_fn = getattr(mod, f"get_full_{fid}_curriculum", None)
            if callable(curr_fn):
                entry["curriculum"] = curr_fn()
        if hasattr(mod, "MCAT_QUESTION_BANK") and "question_bank" not in entry:
            entry["question_bank"] = getattr(mod, "MCAT_QUESTION_BANK")
        if hasattr(mod, "LSAT_QUESTIONS") and "questions" not in entry:
            entry["questions"] = getattr(mod, "LSAT_QUESTIONS")

        if fid not in seen_srs_fids:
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
            if srs_list:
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

    glossaries_out: dict[str, list[dict[str, str]]] = {}
    for fid, f_data in payload.items():
        if not isinstance(f_data, dict) or not isinstance(f_data.get("curriculum"), dict):
            continue
        curr = f_data["curriculum"]
        atlas = curr.get("atlas") if isinstance(curr.get("atlas"), dict) else {}
        glossary = curr.get("glossary") or atlas.get("glossary") or []
        cards = f_data.get("srs_cards") if isinstance(f_data.get("srs_cards"), list) else []
        entries: list[dict[str, str]] = []
        for item in glossary:
            if not isinstance(item, dict):
                continue
            term = str(item.get("term") or "").strip()
            explanation = str(item.get("intuition") or item.get("definition") or item.get("explanation") or "").strip()
            if not term or len(term) < 3 or not explanation:
                continue
            t_low = term.lower()
            card_hit = next(
                (
                    c for c in cards
                    if isinstance(c, dict)
                    and (t_low in str(c.get("topic") or "").lower() or str(c.get("topic") or "").lower() in t_low)
                    and str(c.get("formula_or_smiles") or "").strip()
                ),
                None,
            )
            entry_obj: dict[str, str] = {
                "term": term,
                "category": str(item.get("category") or item.get("domain") or fid),
                "explanation": explanation,
            }
            if card_hit:
                entry_obj["rule"] = str(card_hit.get("formula_or_smiles") or "")
            entries.append(entry_obj)
        if entries:
            glossaries_out[fid] = entries

    glossaries_path = ROOT_DIR / "frontend" / "src" / "core" / "embeddedGlossaries.json"
    glossaries_path.write_text(json.dumps(glossaries_out, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {glossaries_path} ({glossaries_path.stat().st_size // 1024} KB, {len(glossaries_out)} studios)")

    exports_dir = ROOT_DIR / "exports"
    exports_dir.mkdir(parents=True, exist_ok=True)
    playbooks = {
        "deepdive-playbook.html": build_deepdive_playbook_html(),
        "distiller-playbook.html": build_distiller_playbook_html(),
        "decision-playbook.html": build_decision_playbook_html(),
        "mathlab-playbook.html": build_mathlab_playbook_html(),
        "feynman-playbook.html": build_feynman_playbook_html(),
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
