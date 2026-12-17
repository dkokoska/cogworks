"""Persistence, zero-grade AI/heuristic clarity auditing, and revision loop for Feynman Teach-Back Studio."""

from __future__ import annotations

import json
import re
import uuid
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.ai_engine import AiUnavailableError, _extract_json_block, generate_text
from app.factories.feynman.data import AUDIENCE_PERSONAS, CONCEPT_PROMPTS, STARTER_FEYNMAN_SESSION
from app.factories.feynman.models import FeynmanSession

VALID_LORE_JUMPS: dict[str, tuple[str, str, str]] = {
    "ml": ("ML & Deep Learning · Optimizer & Loss Lab", "opt-lab", "Experiment live with gradient trajectories, backprop & bias-variance"),
    "llm": ("Transformers & LLMs · Attention & Sampling Lab", "attn-lab", "Inspect QK^T attention weights and token probability curves"),
    "agents": ("Agentic AI · Hybrid RAG & Evals Lab", "rag-lab", "Compare BM25, dense vectors, trace bugs & golden evals"),
    "quantum": ("Quantum Mechanics · Wave & Tunneling Lab", "tunnel-lab", "Watch wavefunctions tunnel through barriers and spin on the Bloch sphere"),
    "cyber": ("Cybersecurity · TLS, JWT & RSA Lab", "tls-lab", "Step through TLS 1.3 key exchange, tokens & OWASP defense"),
    "physics": ("Classical Physics · Kinematics & Thermo Lab", "heat-lab", "Test projectiles, standing waves, Fourier heat flow & Carnot bounds"),
    "calculus": ("Visual Calculus · Derivatives & Gradients", "calculus-lab", "See secant limits shrink to tangents and 2D gradient hills"),
    "linalg": ("Visual Linear Algebra · Warps & Eigenvectors", "eigen-lab", "Drag basis vectors to watch invariant eigen-lines & determinants"),
    "probstats": ("Probability & Monte Carlo · Bayes 1000-Grid", "bayes-lab", "Visualize base rates on 1,000 dots and Central Limit bell curves"),
    "networking": ("Networking · TCP AIMD & DNS Lab", "tcp-lab", "Trigger packet drops to see congestion window sawtooth recovery"),
    "systems": ("Systems & C++ · Cache Lines & Memory", "cache-lab", "Race AoS pointer hops against contiguous SoA cache blocks"),
    "algorithms": ("Algorithms · Big-O & DP Lab", "bigo-lab", "Compare exponential trees against memoized dynamic programming"),
    "orgo": ("Organic Chemistry · Mechanisms & Codex", "codex", "Trace curved arrows, stereochemical inversion & spectroscopy"),
    "genchem": ("General Chem · VSEPR & Equilibrium", "codex", "Inspect 3D lone-pair polarity, phase diagrams & titrations"),
    "biochem": ("Biochemistry · Enzyme Kinetics & Codons", "codex", "Compare inhibitor curves and DNA-to-protein mutations"),
    "cellbio": ("Cell Biology · Membranes & ATP Turbines", "codex", "Explore proton gradients, osmosis & Punnett crosses"),
    "economics": ("Economics & Game Theory · Incentives Lab", "game-lab", "Simulate equilibria, Tit-for-Tat & Goodhart traps"),
    "logic": ("Formal Logic & Causal DAGs", "causal-lab", "Toggle colliders, Simpson's paradox & truth tables"),
    "cogpsych": ("Cognitive Psych · Chunking & Bias Lab", "bias-lab", "Explore working-memory limits and SM-2 retention curves"),
    "rhetoric": ("Writing & Rhetoric · Argument Lab", "codex", "Sharpen warrants, clarity cuts & counterargument steelmans"),
    "music": ("Music & Acoustics · Harmonic & Rhythm Lab", "wave-lab", "Shape overtones, hear Just vs 12-TET beats & spin Euclidean grooves"),
    "astro": ("Astronomy & Astrophysics · Orbit & Black-Hole Lab", "orbit-lab", "Simulate Kepler sweeps, H-R stellar fates & horizon time dilation"),
    "geopolitics": ("Systems & Geopolitics · Chokepoint & Overstretch Lab", "trade-lab", "Toggle Suez/Malacca straits, frontier cost cliffs & deterrence signals"),
}

_HAND_WAVE_WORDS = [
    ("basically", "'basically' often signals a skipped middle step between cause and effect.", "What is the exact physical or logical step happening right there?"),
    ("obviously", "'obviously' assumes the listener already sees the connection.", "If someone saw this for the first time, why wouldn't the opposite happen?"),
    ("simply", "'simply' can mask a non-trivial mechanism underneath.", "Walk through that 'simple' link one piece at a time."),
    ("just works", "'just works' treats the core mechanism as a black box.", "Open the hood: what moves, trades off, or triggers inside that box?"),
    ("somehow", "'somehow' leaves an open causal gap.", "What concrete force, rule, or equation carries A to B here?"),
    ("magic", "'magic' signals an unstated rule.", "Replace 'magic' with the invariant or conservation constraint that makes it work."),
    ("etc", "'etc.' trails off instead of naming boundaries.", "Which one extra case or edge condition actually matters most?"),
    ("sort of", "'sort of' blurs precision right where an edge case lives.", "Does it behave one way strictly, or only under specific conditions?"),
    ("kind of", "'kind of' hedges the mechanism.", "Pin down the exact mechanism instead of hedging—what changes?"),
    ("essentially", "'essentially' compresses two steps into one label.", "Unpack the hidden intermediate step between start and finish."),
    ("complex", "'complex' names difficulty instead of describing structure.", "What makes it grow or twist fast—branching choices, feedback loops, or noise?"),
    ("various", "'various' leaves mechanisms unnamed.", "Name the top 1–2 concrete drivers so the listener can picture them."),
]

_KID_JARGON_TERMS = [
    "eigenvalue", "eigenvalues", "eigenvector", "analytic continuation", "jacobian", "hamiltonian",
    "entropy", "isomorphism", "stochastic", "homeostasis", "hermitian", "orthogonality",
    "superposition", "differential", "posterior", "asymptotic", "backpropagation", "bayesian",
]


def _slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.strip().lower()).strip("-")
    return s[:80] or f"feynman-{uuid.uuid4().hex[:6]}"


def _loads_json(raw: str, default: Any) -> Any:
    try:
        return json.loads(raw) if raw else default
    except Exception:
        return default


def serialize_session(row: FeynmanSession) -> dict[str, Any]:
    return {
        "id": row.id,
        "slug": row.slug,
        "concept_title": row.concept_title,
        "source_factory_id": row.source_factory_id,
        "audience_persona": row.audience_persona,
        "user_explanation": row.user_explanation,
        "revision_count": row.revision_count,
        "audit": _loads_json(row.audit_json, {}),
        "history": _loads_json(row.history_json, []),
        "model_used": row.model_used,
        "minted_srs_count": int(getattr(row, "minted_srs_count", 0) or 0),
        "sent_to_codex_chapter": str(getattr(row, "sent_to_codex_chapter", "") or ""),
        "sent_to_inkwell_id": int(getattr(row, "sent_to_inkwell_id", 0) or 0),
        "is_builtin": row.is_builtin,
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }


def seed_feynman_data(db: Session, force: bool = False) -> None:
    """Seed the built-in Feynman Teach-Back starter session idempotently."""
    existing = db.scalar(select(FeynmanSession).where(FeynmanSession.slug == STARTER_FEYNMAN_SESSION["slug"]))
    if existing and not force:
        return
    if existing and force:
        db.delete(existing)
        db.commit()

    initial_hist = [
        {
            "revision": 1,
            "persona": STARTER_FEYNMAN_SESSION["audience_persona"],
            "explanation": STARTER_FEYNMAN_SESSION["user_explanation"],
            "clarity_summary": STARTER_FEYNMAN_SESSION["audit"]["clarity_summary"],
            "hand_waving_count": len(STARTER_FEYNMAN_SESSION["audit"]["hand_waving"]),
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    ]
    row = FeynmanSession(
        slug=STARTER_FEYNMAN_SESSION["slug"],
        concept_title=STARTER_FEYNMAN_SESSION["concept_title"],
        source_factory_id=STARTER_FEYNMAN_SESSION["source_factory_id"],
        audience_persona=STARTER_FEYNMAN_SESSION["audience_persona"],
        user_explanation=STARTER_FEYNMAN_SESSION["user_explanation"],
        revision_count=1,
        audit_json=json.dumps(STARTER_FEYNMAN_SESSION["audit"]),
        history_json=json.dumps(initial_hist),
        model_used=STARTER_FEYNMAN_SESSION["model_used"],
        is_builtin=True,
    )
    db.add(row)
    db.commit()


def list_sessions(db: Session) -> list[dict[str, Any]]:
    seed_feynman_data(db)
    rows = db.scalars(
        select(FeynmanSession).order_by(FeynmanSession.is_builtin.desc(), FeynmanSession.updated_at.desc(), FeynmanSession.id.desc())
    ).all()
    return [serialize_session(r) for r in rows]


def _resolve_lore_jump_entry(fid: str) -> tuple[str, str, str] | None:
    """Resolve title, default tab, and reason for any active Lore factory across the suite."""
    clean_fid = (fid or "").strip().lower()
    if not clean_fid:
        return None
    if clean_fid in VALID_LORE_JUMPS:
        return VALID_LORE_JUMPS[clean_fid]
    from app.core.registry import FACTORIES_BY_ID

    spec = FACTORIES_BY_ID.get(clean_fid)
    if spec and (spec.wing or "lore") == "lore" and spec.status == "active":
        return (
            f"{spec.name} · Codex & Play Labs",
            "codex",
            (spec.subtitle or spec.description or f"Explore {spec.name} intuition, Codex, and interactive labs")[:200],
        )
    return None


def _pick_lore_jumps(concept_title: str, explanation: str, source_factory_id: str) -> list[dict[str, str]]:
    from app.factories.distiller.service import _FACTORY_KEYWORD_HINTS

    picks: list[str] = []
    clean_source = (source_factory_id or "").strip().lower()
    if _resolve_lore_jump_entry(clean_source):
        picks.append(clean_source)

    text = f"{concept_title} {explanation}".lower()
    keyword_map: list[tuple[tuple[str, ...], str]] = [
        (("gradient", "loss", "optimizer", "neural", "backprop", "overfit"), "ml"),
        (("attention", "transformer", "token", "llm", "softmax", "kv"), "llm"),
        (("rag", "retrieval", "agent", "bm25", "eval"), "agents"),
        (("quantum", "tunnel", "qubit", "bloch", "wavefunction", "shor"), "quantum"),
        (("tls", "jwt", "rsa", "encrypt", "hash", "security", "owasp"), "cyber"),
        (("heat", "carnot", "wave", "harmonic", "projectile", "newton", "energy"), "physics"),
        (("derivative", "integral", "tangent", "secant", "limit", "riemann"), "calculus"),
        (("matrix", "eigen", "vector", "dot product", "svd", "basis"), "linalg"),
        (("bayes", "probability", "base rate", "monte carlo", "central limit"), "probstats"),
        (("tcp", "dns", "packet", "http", "cidr", "latency"), "networking"),
        (("cache", "stack", "heap", "pointer", "memory"), "systems"),
        (("big-o", "algorithm", "memoiz", "graph", "np", "3-color"), "algorithms"),
        (("sn2", "sn1", "stereochem", "carbocation", "nmr"), "orgo"),
        (("vsepr", "dipole", "titration", "le chatelier", "phase"), "genchem"),
        (("enzyme", "protein", "codon", "dna", "fold", "inhibitor"), "biochem"),
        (("mitochondria", "atp", "membrane", "osmosis", "cell"), "cellbio"),
        (("goodhart", "incentive", "nash", "opportunity cost", "market"), "economics"),
        (("logic", "collider", "causal", "simpson", "paradox", "truth table"), "logic"),
        (("memory", "chunk", "bias", "spacing", "forgetting"), "cogpsych"),
        (("harmonic", "overtone", "chord", "octave", "euclidean", "temperament", "decibel"), "music"),
        (("kepler", "orbit", "redshift", "schwarzschild", "supernova", "exoplanet", "hubble"), "astro"),
        (("chokepoint", "suez", "malacca", "overstretch", "thucydides", "deterrence", "alliance"), "geopolitics"),
    ]

    # Combine Feynman's tailored keyword hints with Distiller's full 49-studio Lore hints
    scored: list[tuple[int, str]] = []
    seen_candidates: set[str] = set()
    for fid, kws in _FACTORY_KEYWORD_HINTS:
        hits = sum(1 for kw in kws if kw in text)
        if hits > 0 and fid not in picks and _resolve_lore_jump_entry(fid):
            scored.append((hits, fid))
            seen_candidates.add(fid)
    for kws, fid in keyword_map:
        hits = sum(1 for kw in kws if kw in text)
        if hits > 0 and fid not in picks and fid not in seen_candidates and _resolve_lore_jump_entry(fid):
            scored.append((hits, fid))
            seen_candidates.add(fid)

    scored.sort(key=lambda item: (-item[0], item[1]))
    for _, fid in scored:
        if fid not in picks:
            picks.append(fid)
        if len(picks) >= 3:
            break

    # If exact phrase list didn't fire via Distiller scoring, retain sequential keyword scan fallback
    if len(picks) < 3:
        for kws, fid in keyword_map:
            if any(kw in text for kw in kws) and fid not in picks:
                picks.append(fid)
            if len(picks) >= 3:
                break

    for fallback in ("logic", "calculus", "ml"):
        if len(picks) >= 2:
            break
        if fallback not in picks:
            picks.append(fallback)
    out = []
    for fid in picks[:3]:
        entry = _resolve_lore_jump_entry(fid)
        if not entry:
            continue
        title, tab, reason = entry
        out.append({"factory_id": fid, "tab": tab, "title": title, "reason": reason})
    return out


def _extract_snippet(text: str, needle: str) -> str:
    idx = text.lower().find(needle)
    if idx < 0:
        return needle
    start = max(0, text.rfind(" ", 0, max(0, idx - 22)) + 1)
    end = text.find(" ", min(len(text), idx + len(needle) + 28))
    if end < 0:
        end = len(text)
    return text[start:end].strip(" ,.;:")


def _heuristic_audit(
    concept_title: str,
    explanation: str,
    audience_persona: str,
    source_factory_id: str,
) -> dict[str, Any]:
    persona_meta = next((p for p in AUDIENCE_PERSONAS if p["id"] == audience_persona), AUDIENCE_PERSONAS[0])
    low = explanation.lower()
    words = re.findall(r"[a-zA-Z0-9']+", explanation)
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", explanation.strip()) if s.strip()]

    what_landed: list[str] = []
    if any(w in low for w in ("imagine", "like ", "analogy", "picture", "think of", "for example", "suppose")):
        what_landed.append("You anchored the idea in a concrete mental picture or example before introducing abstractions.")
    if any(w in low for w in ("because", "so that", "causes", "therefore", "leads to", "when ", "if ")):
        what_landed.append("You traced explicit cause-and-effect rather than merely naming vocabulary terms.")
    if len(words) >= 45:
        what_landed.append(f"Solid explanatory walkthrough ({len(words)} words) giving the listener room to follow the sequence.")
    if not what_landed:
        what_landed.append(f"Clean, concise opening framing around '{concept_title}'.")

    hand_waving: list[dict[str, str]] = []
    for word, issue, probe in _HAND_WAVE_WORDS:
        if re.search(rf"\b{re.escape(word)}\b", low):
            hand_waving.append(
                {
                    "phrase": _extract_snippet(explanation, word),
                    "issue": issue,
                    "probe": probe,
                }
            )
        if len(hand_waving) >= 4:
            break

    if audience_persona == "curious_kid" and len(hand_waving) < 4:
        for jargon in _KID_JARGON_TERMS:
            if re.search(rf"\b{re.escape(jargon)}\b", low) and not any(
                marker in low for marker in ("which means", "meaning", "in plain", "like ")
            ):
                hand_waving.append(
                    {
                        "phrase": _extract_snippet(explanation, jargon),
                        "issue": f"Technical term '{jargon}' lands without an everyday translation for a 12-year-old.",
                        "probe": f"Wait—what is '{jargon}' doing if you explain it without the big word?",
                    }
                )
            if len(hand_waving) >= 4:
                break

    if not hand_waving and len(words) < 35:
        hand_waving.append(
            {
                "phrase": explanation.strip()[:80],
                "issue": "Brief summary—likely compresses the step-by-step causal mechanism into one leap.",
                "probe": "Walk through the middle step in slow motion: what happens first, second, and third?",
            }
        )

    hidden_assumptions: list[str] = []
    if audience_persona == "skeptical_engineer":
        hidden_assumptions = [
            "Assumes nominal operating scale—what happens if input size N or noise grows 100x?",
            "Does not yet specify the boundary condition where this rule stops holding.",
        ]
    elif audience_persona == "socratic_peer":
        hidden_assumptions = [
            "Treats one mechanism as universal without naming a counterexample or edge case.",
            "Leaves implicit how we know this cause is real rather than just a side effect.",
        ]
    elif audience_persona == "executive":
        hidden_assumptions = [
            "Assumes the trade-off cost is acceptable without stating what you give up to get it.",
            "Needs one concrete sentence on what decision changes once someone understands this.",
        ]
    else:
        hidden_assumptions = [
            "Assumes the listener already pictures why two competing forces balance instead of running away.",
            "Skips one concrete everyday example of what breaks if the key rule is turned off.",
        ]

    first_anchor = sentences[0][:90] if sentences else concept_title
    follow_up_questions = [
        f"[{persona_meta['label']}] If I break the main assumption in '{first_anchor}', what fails first?",
        "Which single everyday analogy makes the hardest middle step click without leaning on 'basically' or jargon?",
        "What is one crisp counterexample—when does this intuition STOP working?",
    ]

    lore_jumps = _pick_lore_jumps(concept_title, explanation, source_factory_id)
    summary_tone = (
        f"Audited for {persona_meta['label']}: {len(what_landed)} strength(s) spotted and "
        f"{len(hand_waving)} hand-waving/jargon spot(s) to tighten on your next pass."
    )
    return {
        "clarity_summary": summary_tone,
        "what_landed": what_landed,
        "hand_waving": hand_waving,
        "hidden_assumptions": hidden_assumptions,
        "follow_up_questions": follow_up_questions,
        "lore_jumps": lore_jumps,
        "next_challenge": "Refine 2–3 sentences targeting the first hand-waving flag above, then run Pass #2!",
    }


def _sanitize_lore_jumps(raw_jumps: Any, concept_title: str, explanation: str, source_factory_id: str) -> list[dict[str, str]]:
    cleaned: list[dict[str, str]] = []
    if isinstance(raw_jumps, list):
        for item in raw_jumps:
            if not isinstance(item, dict):
                continue
            fid = str(item.get("factory_id") or "").strip().lower()
            entry = _resolve_lore_jump_entry(fid)
            if entry:
                title, default_tab, default_reason = entry
                cleaned.append(
                    {
                        "factory_id": fid,
                        "tab": str(item.get("tab") or default_tab),
                        "title": str(item.get("title") or title)[:120],
                        "reason": str(item.get("reason") or default_reason)[:220],
                    }
                )
    return cleaned or _pick_lore_jumps(concept_title, explanation, source_factory_id)


def audit_teachback(
    db: Session,
    concept_title: str,
    explanation: str,
    audience_persona: str = "curious_kid",
    source_factory_id: str = "",
    session_id: int | None = None,
) -> dict[str, Any]:
    """Audit a learner's plain-language explanation with zero grades, spotting hand-waving & causal gaps."""
    clean_concept = concept_title.strip()[:180]
    clean_expl = explanation.strip()[:8000]
    if not clean_concept:
        raise ValueError("Please enter the concept you are teaching back.")
    if len(clean_expl) < 12:
        raise ValueError("Write at least a sentence or two (12+ characters) so the coach can audit your explanation.")

    persona_meta = next((p for p in AUDIENCE_PERSONAS if p["id"] == audience_persona), AUDIENCE_PERSONAS[0])
    persona_id = persona_meta["id"]

    audit = _heuristic_audit(clean_concept, clean_expl, persona_id, source_factory_id)
    model_used = "offline-feynman"

    system_prompt = (
        "You are CogWorks Feynman Teach-Back Coach. A learner is practicing explaining a concept clearly in their own words. "
        "STRICT RULE: Give ZERO grades, ZERO letter scores, ZERO numeric scores or percentages. Focus purely on clarity, mechanics, and curiosity. "
        f"Respond in the persona of a '{persona_meta['label']}' ({persona_meta['voice']}). "
        "Respond ONLY with valid JSON containing keys: "
        "clarity_summary (1-2 crisp sentences), what_landed (list of 2-3 specific strengths), "
        "hand_waving (list of {phrase, issue, probe} quoting short vague words/jargon leaps from their text), "
        "hidden_assumptions (list of 2 unstated assumptions), follow_up_questions (list of 3 curiosity-sparking questions), "
        "lore_jumps (list of {factory_id, tab, title, reason} from CogWorks Lore IDs like ml, llm, quantum, physics, calculus, linalg, probstats, orgo, biochem, cyber, algorithms, economics, logic), "
        "next_challenge (1 concrete micro-goal for Pass #2)."
    )
    user_prompt = (
        f"Concept Being Taught: {clean_concept}\n"
        f"Audience Persona: {persona_meta['label']}\n"
        f"Related Lore Factory: {source_factory_id or 'auto-detect'}\n\n"
        f"Learner Explanation:\n{clean_expl}"
    )

    try:
        raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.3)
        parsed = _extract_json_block(raw)
        if parsed and isinstance(parsed.get("what_landed"), list):
            if parsed.get("clarity_summary"):
                audit["clarity_summary"] = str(parsed["clarity_summary"]).strip()
            if parsed.get("what_landed"):
                audit["what_landed"] = [str(x).strip() for x in parsed["what_landed"] if str(x).strip()][:4]
            if isinstance(parsed.get("hand_waving"), list) and parsed["hand_waving"]:
                hw = []
                for item in parsed["hand_waving"]:
                    if isinstance(item, dict) and item.get("phrase"):
                        hw.append(
                            {
                                "phrase": str(item.get("phrase") or "")[:120],
                                "issue": str(item.get("issue") or "")[:220],
                                "probe": str(item.get("probe") or "")[:220],
                            }
                        )
                if hw:
                    audit["hand_waving"] = hw[:4]
            if isinstance(parsed.get("hidden_assumptions"), list) and parsed["hidden_assumptions"]:
                audit["hidden_assumptions"] = [str(x).strip() for x in parsed["hidden_assumptions"] if str(x).strip()][:3]
            if isinstance(parsed.get("follow_up_questions"), list) and parsed["follow_up_questions"]:
                audit["follow_up_questions"] = [str(x).strip() for x in parsed["follow_up_questions"] if str(x).strip()][:3]
            if parsed.get("lore_jumps"):
                audit["lore_jumps"] = _sanitize_lore_jumps(parsed["lore_jumps"], clean_concept, clean_expl, source_factory_id)
            if parsed.get("next_challenge"):
                audit["next_challenge"] = str(parsed["next_challenge"]).strip()
    except AiUnavailableError:
        pass

    existing_row = db.get(FeynmanSession, session_id) if session_id else None
    if existing_row and not existing_row.is_builtin:
        hist = _loads_json(existing_row.history_json, [])
        next_rev = int(existing_row.revision_count or 1) + 1
        hist.insert(
            0,
            {
                "revision": next_rev,
                "persona": persona_id,
                "explanation": clean_expl,
                "clarity_summary": audit["clarity_summary"],
                "hand_waving_count": len(audit["hand_waving"]),
                "created_at": datetime.now(timezone.utc).isoformat(),
            },
        )
        existing_row.concept_title = clean_concept
        existing_row.source_factory_id = source_factory_id.strip()[:48]
        existing_row.audience_persona = persona_id
        existing_row.user_explanation = clean_expl
        existing_row.revision_count = next_rev
        existing_row.audit_json = json.dumps(audit)
        existing_row.history_json = json.dumps(hist[:12])
        existing_row.model_used = model_used
        existing_row.updated_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(existing_row)
        return serialize_session(existing_row)

    base_slug = _slugify(clean_concept)
    slug = base_slug
    if db.scalar(select(FeynmanSession).where(FeynmanSession.slug == slug)):
        slug = f"{base_slug}-{uuid.uuid4().hex[:4]}"

    init_hist = [
        {
            "revision": 1,
            "persona": persona_id,
            "explanation": clean_expl,
            "clarity_summary": audit["clarity_summary"],
            "hand_waving_count": len(audit["hand_waving"]),
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    ]
    row = FeynmanSession(
        slug=slug,
        concept_title=clean_concept,
        source_factory_id=source_factory_id.strip()[:48],
        audience_persona=persona_id,
        user_explanation=clean_expl,
        revision_count=1,
        audit_json=json.dumps(audit),
        history_json=json.dumps(init_hist),
        model_used=model_used,
        is_builtin=False,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return serialize_session(row)


def delete_session(db: Session, session_id: int) -> None:
    row = db.get(FeynmanSession, session_id)
    if not row:
        raise ValueError(f"Feynman session #{session_id} not found")
    if row.is_builtin:
        raise ValueError("Built-in starter session cannot be deleted.")
    db.delete(row)
    db.commit()


def mint_feynman_srs_cards(
    db: Session,
    session_id: int,
    factory_id: str = "",
) -> dict[str, Any]:
    """Mint plain-language teach-back cards and follow-up probes into real SM-2 SrsCard rows."""
    from app.core.models import SrsCard
    from app.core.registry import FACTORIES_BY_ID

    row = db.get(FeynmanSession, session_id)
    if not row:
        raise ValueError(f"Feynman session #{session_id} not found")

    target_fid = (factory_id or row.source_factory_id or "ml").strip().lower()
    if target_fid not in FACTORIES_BY_ID:
        raise ValueError(f"Unknown factory '{target_fid}'")

    audit = _loads_json(row.audit_json, {})
    clarity_summary = str(audit.get("clarity_summary") or "").strip()
    what_landed = [str(x).strip() for x in (audit.get("what_landed") or []) if str(x).strip()]
    next_challenge = str(audit.get("next_challenge") or "").strip()

    cards_spec: list[tuple[str, str, str]] = [
        (
            f"Explain in plain words (no jargon): {row.concept_title}",
            row.user_explanation.strip()[:900],
            (clarity_summary or "Anchor in an everyday mental picture before abstractions.")[:240],
        )
    ]

    anchor_parts = [p for p in (clarity_summary, what_landed[0] if what_landed else "", next_challenge) if p]
    anchor_back = " ".join(anchor_parts).strip()[:700] or row.user_explanation.strip()[:700]

    follow_ups = [str(q).strip() for q in (audit.get("follow_up_questions") or []) if str(q).strip()]
    hand_waves = [
        str(hw.get("probe") or "").strip()
        for hw in (audit.get("hand_waving") or [])
        if isinstance(hw, dict) and str(hw.get("probe") or "").strip()
    ]
    probe_prompts = (follow_ups + hand_waves)[:2]
    for probe in probe_prompts:
        cards_spec.append(
            (
                probe[:400],
                anchor_back,
                f"Feynman Teach-Back ({row.concept_title})"[:240],
            )
        )

    minted_ids: list[str] = []
    for front, back, hint in cards_spec:
        card_id = f"feynman-{row.id}-{uuid.uuid4().hex[:6]}"
        db.add(
            SrsCard(
                id=card_id,
                factory_id=target_fid,
                unit_id=f"{target_fid}-feynman",
                topic=row.concept_title[:150],
                difficulty="core",
                card_type="feynman",
                front=front,
                back=back,
                hint=hint,
                formula_or_smiles="",
            )
        )
        minted_ids.append(card_id)

    row.minted_srs_count = int(getattr(row, "minted_srs_count", 0) or 0) + len(minted_ids)
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return {
        "ok": True,
        "minted_ids": minted_ids,
        "minted_now": len(minted_ids),
        "factory_id": target_fid,
        "session": serialize_session(row),
    }


def send_feynman_to_codex(
    db: Session,
    session_id: int,
    factory_id: str = "",
    chapter_id: str = "",
) -> dict[str, Any]:
    """Append a Feynman teach-back explanation as a personal Study Note on a Lore Codex chapter."""
    from app.core.models import CodexNote
    from app.core.registry import FACTORIES_BY_ID

    row = db.get(FeynmanSession, session_id)
    if not row:
        raise ValueError(f"Feynman session #{session_id} not found")

    target_fid = (factory_id or row.source_factory_id or "ml").strip().lower()
    if target_fid not in FACTORIES_BY_ID:
        raise ValueError(f"Unknown factory '{target_fid}'")

    raw_chapter = (chapter_id or "").strip()
    if not raw_chapter or raw_chapter == "ch-0":
        clean_chapter_id = f"{target_fid}-ch-0"
    else:
        clean_chapter_id = raw_chapter[:110]

    audit = _loads_json(row.audit_json, {})
    what_landed = [str(x).strip() for x in (audit.get("what_landed") or []) if str(x).strip()]
    assumptions = [str(x).strip() for x in (audit.get("hidden_assumptions") or []) if str(x).strip()]
    follow_ups = [str(x).strip() for x in (audit.get("follow_up_questions") or []) if str(x).strip()]

    lines = [row.user_explanation.strip(), ""]
    if what_landed:
        lines.append("**What Landed Clearly:**")
        lines.extend(f"- {item}" for item in what_landed[:4])
    if assumptions or follow_ups:
        lines.append("")
        lines.append("**Open Probes & Assumptions to Watch:**")
        lines.extend(f"- {item}" for item in (assumptions[:2] + follow_ups[:2]))

    note = CodexNote(
        factory_id=target_fid,
        chapter_id=clean_chapter_id,
        source_type="manual",
        lens="feynman",
        heading=f"Feynman Teach-Back: {row.concept_title}"[:190],
        body="\n".join(lines).strip(),
        callout_kind="intuition",
        callout_title="Plain-Language Anchor",
        callout_body=(str(audit.get("clarity_summary") or row.user_explanation))[:400],
        model_used=row.model_used,
    )
    db.add(note)
    row.sent_to_codex_chapter = clean_chapter_id
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    db.refresh(note)
    return {
        "ok": True,
        "codex_note_id": note.id,
        "factory_id": target_fid,
        "chapter_id": clean_chapter_id,
        "session": serialize_session(row),
    }


def send_feynman_to_inkwell(db: Session, session_id: int) -> dict[str, Any]:
    """Graduate a Feynman teach-back explanation into an Inkwell essay draft."""
    from app.factories.inkwell.models import InkwellRubric, InkwellSubmission
    from app.factories.inkwell.router import seed_inkwell_data

    row = db.get(FeynmanSession, session_id)
    if not row:
        raise ValueError(f"Feynman session #{session_id} not found")

    seed_inkwell_data(db)
    rubrics = db.scalars(select(InkwellRubric)).all()
    rubric = next(
        (r for r in rubrics if "expository" in r.id.lower() or "expository" in r.rubric_type.lower()),
        rubrics[0] if rubrics else None,
    )
    rubric_id = rubric.id if rubric else "expository"
    rubric_name = rubric.name if rubric else "Expository Clarity Rubric"
    grade_level = rubric.grade_level if rubric else "College / University"

    persona_meta = next((p for p in AUDIENCE_PERSONAS if p["id"] == row.audience_persona), AUDIENCE_PERSONAS[0])
    audit = _loads_json(row.audit_json, {})
    what_landed = [str(x).strip() for x in (audit.get("what_landed") or []) if str(x).strip()]
    assumptions = [str(x).strip() for x in (audit.get("hidden_assumptions") or []) if str(x).strip()]
    follow_ups = [str(x).strip() for x in (audit.get("follow_up_questions") or []) if str(x).strip()]

    parts = [f"# {row.concept_title}", "", row.user_explanation.strip()]
    if what_landed:
        parts.extend(["", "## Core Intuitive Anchors", *[f"- {item}" for item in what_landed[:4]]])
    if assumptions or follow_ups:
        parts.extend(
            [
                "",
                "## Open Questions to Deepen in Revision",
                *[f"- {item}" for item in (follow_ups[:3] + assumptions[:2])],
            ]
        )

    body = "\n".join(parts).strip()
    words = len(re.findall(r"\b[\w'-]+\b", body))
    sub = InkwellSubmission(
        title=row.concept_title[:240],
        student_name="Feynman Teach-Back Studio",
        assignment_name="Plain-Language Explainer Draft",
        grade_level=grade_level,
        rubric_id=rubric_id,
        rubric_name=rubric_name,
        prompt_text=f"Explain '{row.concept_title}' clearly in plain language for a {persona_meta['label']}."[:2000],
        essay_text=body,
        word_count=words,
        summary=(str(audit.get("clarity_summary") or ""))[:500],
        model_used=row.model_used,
    )
    db.add(sub)
    db.flush()
    row.sent_to_inkwell_id = sub.id
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    db.refresh(sub)
    return {
        "ok": True,
        "submission_id": sub.id,
        "title": sub.title,
        "rubric_name": rubric_name,
        "session": serialize_session(row),
    }


def get_feynman_summary_metrics(db: Session) -> dict[str, Any]:
    seed_feynman_data(db)
    rows = db.scalars(select(FeynmanSession)).all()
    total_passes = sum(int(r.revision_count or 1) for r in rows)
    return {
        "sessions": len(rows),
        "passes": total_passes,
        "personas": len(AUDIENCE_PERSONAS),
    }


def export_feynman_snapshot(db: Session) -> dict[str, Any]:
    return {"sessions": list_sessions(db)}
