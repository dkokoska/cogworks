"""Source distillation pipeline, SRS card minter, Codex note bridge, and Deep Dive bridge."""

from __future__ import annotations

import json
import re
import uuid
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.ai_engine import AiUnavailableError, _extract_json_block, generate_text
from app.core.models import CodexNote, SrsCard
from app.factories.deepdive.models import DeepDiveDossier
from app.factories.deepdive.service import seed_deepdive_data
from app.factories.distiller.models import DistillerBrief

_FACTORY_KEYWORD_HINTS: list[tuple[str, tuple[str, ...]]] = [
    ("quantum", ("wavefunction", "schrodinger", "qubit", "entanglement", "eigenvalue", "tunneling", "hilbert")),
    ("orgo", ("nucleophile", "electrophile", "sn1", "sn2", "alkene", "carbonyl", "stereochem", "chiral")),
    ("biochem", ("enzyme", "michaelis", "protein", "codon", "atp", "dna", "rna", "inhibition")),
    ("genchem", ("enthalpy", "gibbs", "molarity", "ph", "buffer", "equilibrium", "vsepr", "titration")),
    ("ml", ("gradient", "optimizer", "adam", "backprop", "overfitting", "loss", "regularization", "neural")),
    ("llm", ("transformer", "attention", "softmax", "token", "kv cache", "quantization", "logits")),
    ("agents", ("rag", "retrieval", "eval", "tool call", "prompt injection", "agentic")),
    ("cyber", ("tls", "jwt", "owasp", "cipher", "rsa", "hash", "soc", "xss", "sql injection")),
    ("algorithms", ("big-o", "binary search", "dynamic programming", "graph", "hash map", "prime", "sieve")),
    ("economics", ("equilibrium", "elasticity", "nash", "prisoner", "inflation", "incentive", "opportunity cost")),
    ("rhetoric", ("thesis", "warrant", "steelman", "rhetoric", "revision", "argument")),
    ("cogpsych", ("working memory", "ebbinghaus", "spaced repetition", "heuristic", "cognitive bias", "chunking")),
    ("logic", ("contrapositive", "simpson", "collider", "confounder", "bayesian", "premise", "truth table")),
    ("calculus", ("derivative", "integral", "riemann", "zeta", "limit", "tangent", "logarithm")),
    ("physics", ("newton", "momentum", "kinetic", "entropy", "thermodynamics", "harmonic", "torque")),
]


def _loads_json(raw: str, default: Any) -> Any:
    try:
        return json.loads(raw) if raw else default
    except Exception:
        return default


def _infer_factory_id(text: str, explicit_id: str) -> str:
    from app.core.registry import FACTORIES_BY_ID

    cleaned = explicit_id.strip().lower()
    if cleaned and cleaned in FACTORIES_BY_ID:
        return cleaned
    low = text.lower()
    best_id = "ml"
    best_hits = 0
    for fid, words in _FACTORY_KEYWORD_HINTS:
        hits = sum(1 for w in words if w in low)
        if hits > best_hits:
            best_hits = hits
            best_id = fid
    return best_id


def _extract_formulas_regex(text: str) -> list[dict[str, str]]:
    found: list[dict[str, str]] = []
    seen: set[str] = set()
    for match in re.finditer(r"\$([^$\n]{3,140})\$", text):
        expr = match.group(1).strip()
        if expr and expr not in seen:
            seen.add(expr)
            found.append({"label": f"Extracted Equation {len(found) + 1}", "latex": expr})
    if not found:
        for line in text.splitlines():
            line_s = line.strip()
            if "=" in line_s and 5 <= len(line_s) <= 90 and any(ch.isalpha() for ch in line_s):
                if line_s not in seen:
                    seen.add(line_s)
                    found.append({"label": f"Extracted Relation {len(found) + 1}", "latex": line_s})
            if len(found) >= 4:
                break
    return found[:6]


def serialize_brief(row: DistillerBrief) -> dict[str, Any]:
    return {
        "id": row.id,
        "title": row.title,
        "source_type": row.source_type,
        "source_label": row.source_label,
        "target_factory_id": row.target_factory_id,
        "source_excerpt": row.source_excerpt,
        "summary": row.summary,
        "claims": _loads_json(row.claims_json, []),
        "formulas": _loads_json(row.formulas_json, []),
        "glossary": _loads_json(row.glossary_json, []),
        "questions": _loads_json(row.questions_json, []),
        "flashcards": _loads_json(row.flashcards_json, []),
        "minted_count": row.minted_count,
        "sent_to_codex": row.sent_to_codex,
        "sent_to_deepdive_slug": row.sent_to_deepdive_slug,
        "model_used": row.model_used,
        "created_at": row.created_at.isoformat() if row.created_at else None,
    }


def distill_source(
    db: Session,
    title: str,
    source_text: str,
    target_factory_id: str = "",
    source_label: str = "",
    source_type: str = "text",
) -> dict[str, Any]:
    """Distill text/OCR material into structured study artifacts and draft SM-2 flashcards."""
    cleaned = (source_text or "").strip()[:14000]
    if not cleaned:
        raise ValueError("Source text cannot be empty.")

    inferred_fid = _infer_factory_id(f"{title} {cleaned}", target_factory_id)
    clean_title = (title or "").strip()[:180] or (cleaned.splitlines()[0][:80] if cleaned.splitlines() else "Distilled Source Brief")

    # Deterministic baseline
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", cleaned) if len(s.strip()) >= 15]
    summary = " ".join(sentences[:2]) or cleaned[:320]
    claims = sentences[:5] or [cleaned[:220]]
    formulas = _extract_formulas_regex(cleaned)

    glossary: list[dict[str, str]] = []
    for m in re.finditer(r"\*\*([^*\n]{2,40})\*\*|\b([A-Z][a-zA-Z-]{3,}(?:\s+[A-Z][a-zA-Z-]{3,})?)\b", cleaned):
        term = (m.group(1) or m.group(2) or "").strip()
        if term and term.lower() not in {g["term"].lower() for g in glossary} and len(term) >= 4:
            glossary.append({"term": term, "definition": f"Key concept highlighted in '{clean_title}'."})
        if len(glossary) >= 5:
            break

    questions = [
        f"What invariant or trade-off drives the main claim in {clean_title}?",
        "How would the conclusion shift if the primary variable doubled or crossed its boundary?",
    ]

    flashcards: list[dict[str, Any]] = []
    for idx, cl in enumerate(claims[:4], start=1):
        flashcards.append(
            {
                "topic": clean_title[:80],
                "front": f"[{clean_title}] What key mechanism or result does this highlight (#{idx})?",
                "back": cl,
                "hint": "Anchor on the cause -> effect relationship.",
                "formula_or_smiles": formulas[idx - 1]["latex"] if idx - 1 < len(formulas) else "",
                "minted": False,
            }
        )
    if formulas:
        flashcards.append(
            {
                "topic": formulas[0]["label"],
                "front": f"State or interpret the formula `{formulas[0]['latex']}` from {clean_title}.",
                "back": summary,
                "hint": "Identify each symbol's physical or mathematical role.",
                "formula_or_smiles": formulas[0]["latex"],
                "minted": False,
            }
        )

    model_used = "offline-distiller"
    system_prompt = (
        "You are CogWorks Source Distiller. Turn raw articles, textbooks, or lecture notes into crisp family-friendly learning artifacts. "
        "Respond ONLY with valid JSON matching keys: title, summary, claims (list of 3-5 concise strings), "
        "formulas (list of {label, latex} using clean $...$-free LaTeX or plain expressions), "
        "glossary (list of {term, definition}), questions (list of 2-3 conceptual check questions), "
        "flashcards (list of 4-5 {topic, front, back, hint, formula_or_smiles}). Keep answers accurate and concrete."
    )
    user_prompt = (
        f"Title hint: {clean_title}\n"
        f"Target factory hint: {inferred_fid}\n\n"
        f"Source material:\n{cleaned[:9000]}"
    )

    try:
        raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.25)
        parsed = _extract_json_block(raw)
        if parsed and (parsed.get("summary") or parsed.get("claims")):
            if parsed.get("title"):
                clean_title = str(parsed["title"]).strip()[:180]
            if parsed.get("summary"):
                summary = str(parsed["summary"]).strip()
            if isinstance(parsed.get("claims"), list) and parsed["claims"]:
                claims = [str(c).strip() for c in parsed["claims"][:6] if str(c).strip()]
            if isinstance(parsed.get("formulas"), list) and parsed["formulas"]:
                formulas = [
                    {"label": str(f.get("label") or "Formula")[:80], "latex": str(f.get("latex") or "").strip()}
                    for f in parsed["formulas"][:6]
                    if isinstance(f, dict) and str(f.get("latex") or "").strip()
                ]
            if isinstance(parsed.get("glossary"), list) and parsed["glossary"]:
                glossary = [
                    {"term": str(g.get("term") or "")[:80], "definition": str(g.get("definition") or "").strip()}
                    for g in parsed["glossary"][:6]
                    if isinstance(g, dict) and str(g.get("term") or "").strip()
                ]
            if isinstance(parsed.get("questions"), list) and parsed["questions"]:
                questions = [str(q).strip() for q in parsed["questions"][:4] if str(q).strip()]
            if isinstance(parsed.get("flashcards"), list) and parsed["flashcards"]:
                fc_list: list[dict[str, Any]] = []
                for fc in parsed["flashcards"][:6]:
                    if isinstance(fc, dict) and fc.get("front") and fc.get("back"):
                        fc_list.append(
                            {
                                "topic": str(fc.get("topic") or clean_title)[:100],
                                "front": str(fc["front"]).strip(),
                                "back": str(fc["back"]).strip(),
                                "hint": str(fc.get("hint") or "").strip(),
                                "formula_or_smiles": str(fc.get("formula_or_smiles") or "").strip(),
                                "minted": False,
                            }
                        )
                if fc_list:
                    flashcards = fc_list
    except AiUnavailableError:
        pass

    row = DistillerBrief(
        title=clean_title,
        source_type=(source_type or "text")[:32],
        source_label=(source_label or "Pasted Notes")[:180],
        target_factory_id=inferred_fid,
        source_excerpt=cleaned[:600],
        summary=summary,
        claims_json=json.dumps(claims),
        formulas_json=json.dumps(formulas),
        glossary_json=json.dumps(glossary),
        questions_json=json.dumps(questions),
        flashcards_json=json.dumps(flashcards),
        minted_count=0,
        sent_to_codex=False,
        sent_to_deepdive_slug="",
        model_used=model_used,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return serialize_brief(row)


def list_briefs(db: Session) -> list[dict[str, Any]]:
    rows = db.scalars(select(DistillerBrief).order_by(DistillerBrief.created_at.desc(), DistillerBrief.id.desc())).all()
    return [serialize_brief(r) for r in rows]


def get_brief(db: Session, brief_id: int) -> dict[str, Any]:
    row = db.get(DistillerBrief, brief_id)
    if not row:
        raise ValueError(f"Distiller brief #{brief_id} not found")
    return serialize_brief(row)


def delete_brief(db: Session, brief_id: int) -> None:
    row = db.get(DistillerBrief, brief_id)
    if not row:
        raise ValueError(f"Distiller brief #{brief_id} not found")
    db.delete(row)
    db.commit()


def mint_cards_to_srs(
    db: Session,
    brief_id: int,
    factory_id: str = "",
    card_indices: list[int] | None = None,
) -> dict[str, Any]:
    """Mint selected draft flashcards from a DistillerBrief into real SM-2 SrsCard rows."""
    from app.core.registry import FACTORIES_BY_ID

    row = db.get(DistillerBrief, brief_id)
    if not row:
        raise ValueError(f"Distiller brief #{brief_id} not found")

    target_fid = (factory_id or row.target_factory_id or "ml").strip()
    if target_fid not in FACTORIES_BY_ID:
        raise ValueError(f"Unknown factory '{target_fid}'")

    cards = _loads_json(row.flashcards_json, [])
    selected_idx = set(card_indices) if card_indices is not None and len(card_indices) > 0 else set(range(len(cards)))

    minted_ids: list[str] = []
    for idx, card in enumerate(cards):
        if idx not in selected_idx or card.get("minted"):
            continue
        card_id = f"distill-{row.id}-{uuid.uuid4().hex[:6]}"
        srs_row = SrsCard(
            id=card_id,
            factory_id=target_fid,
            unit_id=f"{target_fid}-distilled",
            topic=str(card.get("topic") or row.title)[:150],
            difficulty="core",
            card_type="distilled",
            front=str(card.get("front") or "").strip(),
            back=str(card.get("back") or "").strip(),
            hint=str(card.get("hint") or "").strip(),
            formula_or_smiles=str(card.get("formula_or_smiles") or "")[:250],
        )
        db.add(srs_row)
        card["minted"] = True
        card["minted_factory_id"] = target_fid
        minted_ids.append(card_id)

    row.flashcards_json = json.dumps(cards)
    row.target_factory_id = target_fid
    row.minted_count = int(row.minted_count or 0) + len(minted_ids)
    db.commit()
    db.refresh(row)
    return {"minted_ids": minted_ids, "minted_now": len(minted_ids), "brief": serialize_brief(row)}


def send_brief_to_codex(
    db: Session,
    brief_id: int,
    factory_id: str = "",
    chapter_id: str = "ch-0",
) -> dict[str, Any]:
    """Save a formatted DistillerBrief as a persistent CodexNote inside a target Lore factory."""
    from app.core.registry import FACTORIES_BY_ID

    row = db.get(DistillerBrief, brief_id)
    if not row:
        raise ValueError(f"Distiller brief #{brief_id} not found")

    target_fid = (factory_id or row.target_factory_id or "ml").strip()
    if target_fid not in FACTORIES_BY_ID:
        raise ValueError(f"Unknown factory '{target_fid}'")

    claims = _loads_json(row.claims_json, [])
    formulas = _loads_json(row.formulas_json, [])
    lines = [row.summary, ""]
    if claims:
        lines.append("**Key Claims:**")
        lines.extend(f"- {c}" for c in claims[:5])
    if formulas:
        lines.append("")
        lines.append("**Equations:**")
        lines.extend(f"- **{f.get('label', 'Equation')}**: `${f.get('latex', '')}$`" for f in formulas[:4])

    note = CodexNote(
        factory_id=target_fid,
        chapter_id=(chapter_id or "ch-0").strip()[:110],
        source_type="material",
        lens="distilled",
        heading=f"Distilled: {row.title}"[:190],
        body="\n".join(lines).strip(),
        callout_kind="rule",
        callout_title="From Source Distiller Studio",
        callout_body=(row.questions_json and (_loads_json(row.questions_json, [""])[0] or row.summary))[:400],
        model_used=row.model_used,
    )
    db.add(note)
    row.sent_to_codex = True
    row.target_factory_id = target_fid
    db.commit()
    db.refresh(row)
    db.refresh(note)
    return {"codex_note_id": note.id, "factory_id": target_fid, "brief": serialize_brief(row)}


def send_brief_to_deepdive(
    db: Session,
    brief_id: int,
    dossier_id: int | None = None,
    dossier_slug: str = "riemann-hypothesis",
) -> dict[str, Any]:
    """Attach a structured DistillerBrief directly into a Target Deep Dive dossier's update feed."""
    seed_deepdive_data(db)
    row = db.get(DistillerBrief, brief_id)
    if not row:
        raise ValueError(f"Distiller brief #{brief_id} not found")

    dossier = (
        db.get(DeepDiveDossier, dossier_id)
        if dossier_id is not None
        else db.scalar(select(DeepDiveDossier).where(DeepDiveDossier.slug == dossier_slug))
    )
    if not dossier:
        raise ValueError("Target Deep Dive dossier not found")

    claims = _loads_json(row.claims_json, [])
    formulas = _loads_json(row.formulas_json, [])
    body_parts = [row.summary]
    if claims:
        body_parts.append("\n".join(f"- {c}" for c in claims[:5]))
    if formulas:
        body_parts.append("\n".join(f"- `{f.get('latex', '')}` ({f.get('label', 'Formula')})" for f in formulas[:4]))

    notes = _loads_json(dossier.notes_json, [])
    notes.insert(
        0,
        {
            "id": uuid.uuid4().hex[:8],
            "heading": f"Distiller Drop: {row.title}"[:180],
            "source_label": row.source_label or "Source Distiller",
            "body": "\n\n".join(body_parts),
            "takeaway": claims[0][:220] if claims else row.summary[:220],
            "model_used": row.model_used,
            "created_at": datetime.now(timezone.utc).isoformat(),
        },
    )
    dossier.notes_json = json.dumps(notes)
    dossier.updated_at = datetime.now(timezone.utc)
    row.sent_to_deepdive_slug = dossier.slug
    db.commit()
    db.refresh(row)
    return {"dossier_slug": dossier.slug, "brief": serialize_brief(row)}


def send_brief_to_decision(db: Session, brief_id: int) -> dict[str, Any]:
    """Send a DistillerBrief straight into Decision & Argument Forge as an article/claim audit case."""
    from app.factories.decision.service import forge_decision_case

    row = db.get(DistillerBrief, brief_id)
    if not row:
        raise ValueError(f"Distiller brief #{brief_id} not found")

    claims = _loads_json(row.claims_json, [])
    questions = _loads_json(row.questions_json, [])
    ctx_lines = [row.summary]
    if claims:
        ctx_lines.append("Key Claims:\n" + "\n".join(f"- {c}" for c in claims[:5]))
    if questions:
        ctx_lines.append("Open Questions:\n" + "\n".join(f"- {q}" for q in questions[:3]))

    created = forge_decision_case(
        db,
        title=f"Audit: {row.title}"[:180],
        case_type="article",
        context_text="\n\n".join(ctx_lines).strip(),
        proposed_action=claims[0][:240] if claims else row.title,
    )
    return {"case_id": created["id"], "case_slug": created["slug"], "brief": serialize_brief(row)}


def get_distiller_summary_metrics(db: Session) -> dict[str, Any]:
    rows = db.scalars(select(DistillerBrief)).all()
    minted = sum(int(r.minted_count or 0) for r in rows)
    return {
        "briefs": len(rows),
        "minted_cards": minted,
    }


def export_distiller_snapshot(db: Session) -> dict[str, Any]:
    return {"briefs": list_briefs(db)}
