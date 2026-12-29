"""Source distillation pipeline, URL extractor, SRS card minter, and cross-studio routers."""

from __future__ import annotations

import ipaddress
import json
import re
import socket
import uuid
from datetime import datetime, timezone
from html.parser import HTMLParser
from typing import Any
from urllib.parse import urljoin, urlparse

import requests
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.ai_engine import AiUnavailableError, _extract_json_block, generate_text
from app.core.models import CodexNote, SrsCard
from app.factories.deepdive.models import DeepDiveDossier
from app.factories.deepdive.service import create_target_dossier, seed_deepdive_data
from app.factories.distiller.models import DistillerBrief

MAX_SOURCE_CHARS = 14000
MAX_URL_BYTES = 2 * 1024 * 1024

_URL_FETCH_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8",
}

DISTILL_LENS_PROMPTS: dict[str, dict[str, str]] = {
    "study_guide": {
        "label": "Study Guide",
        "system_hint": (
            "Optimize for deep intuition and durable retention: crisp plain-English synthesis, core causal claims, "
            "key vocabulary glossary definitions, and high-yield flashcards."
        ),
        "question_stem": "What underlying mechanism or invariant explains the core idea in",
    },
    "research_paper": {
        "label": "Research Paper",
        "system_hint": (
            "Distill like a senior peer reviewer: highlight central hypothesis, experimental/analytical methodology, "
            "key quantitative claims, limitations/confounders, and technical glossary terms."
        ),
        "question_stem": "What methodology, control, or assumption limits the central result in",
    },
    "exam_prep": {
        "label": "Exam Prep",
        "system_hint": (
            "Optimize for high-yield test performance: spotlight testable rules, boundary cases, common misconceptions/traps, "
            "formulas to manipulate, and crisp active-recall flashcards."
        ),
        "question_stem": "What boundary condition or common exam trap flips the outcome in",
    },
    "executive_brief": {
        "label": "Executive Brief",
        "system_hint": (
            "Distill for fast strategic decision-making: bottom-line thesis first, 3-5 evidence-backed takeaways, "
            "concrete trade-offs/risks, and clear operational implications."
        ),
        "question_stem": "What decisive trade-off or bottleneck governs action in",
    },
}

_FACTORY_KEYWORD_HINTS: list[tuple[str, tuple[str, ...]]] = [
    ("orgo", ("nucleophile", "electrophile", "sn1", "sn2", "alkene", "carbonyl", "stereochem", "chiral", "ario", "enantiomer")),
    ("genchem", ("enthalpy", "gibbs", "molarity", "buffer", "titration", "vsepr", "stoichiometr", "henderson", "le chatelier")),
    ("biochem", ("enzyme", "michaelis", "lineweaver", "allosteric", "glycolysis", "krebs", "codon", "amino acid", "atp synthase")),
    ("pchem", ("partition function", "eyring", "huckel", "marcus", "franck-condon", "clausius", "fugacity", "lever rule", "morse")),
    ("inorg", ("crystal field", "ligand field", "jahn-teller", "character table", "point group", "18-electron", "organometallic", "suzuki")),
    ("analyt", ("hplc", "uhplc", "van deemter", "cyclic voltammetry", "randles-sevcik", "grubbs", "hrms", "hmbc", "hsqc", "chromatograph")),
    ("molbio", ("crispr", "pcr", "sds-page", "western blot", "lac operon", "plasmid", "primer", "cas9", "transfection", "virolog")),
    ("cellbio", ("mitochondria", "organelle", "mitosis", "meiosis", "golgi", "endoplasmic reticulum", "cytoskeleton", "apoptosis")),
    ("physiology", ("cardiac output", "glomerular", "nephron", "alveolar", "sarcomere", "homeostasis", "frank-starling", "baroreceptor")),
    ("neuro", ("hodgkin-huxley", "action potential", "nernst", "synapse", "neurotransmitter", "hippocampus", "long-term potentiation", "axon")),
    ("culinary", ("maillard", "caramelization", "emulsion", "gluten", "sous vide", "gelatinization", "fermentation", "smoke point")),
    ("quantum", ("wavefunction", "schrodinger", "qubit", "entanglement", "bloch sphere", "tunneling", "hilbert", "superposition", "bell state")),
    ("em", ("maxwell", "coulomb", "gauss law", "faraday", "inductance", "capacitance", "impedance", "snell", "diffraction")),
    ("relativity", ("lorentz", "minkowski", "time dilation", "length contraction", "spacetime", "schwarzschild", "geodesic", "four-vector")),
    ("physics", ("newton", "momentum", "kinetic energy", "torque", "angular momentum", "harmonic oscillator", "carnot", "doppler")),
    ("astro", ("kepler", "hertzsprung", "redshift", "hubble", "exoplanet", "supernova", "accretion disk", "parallax", "main sequence")),
    ("earthlife", ("plate tectonics", "subduction", "stratigraphy", "radiometric", "biogeochem", "carbon cycle", "albedo", "paleoclimate")),
    ("ml", ("gradient descent", "optimizer", "adamw", "backprop", "overfitting", "regularization", "pr-auc", "xgboost", "bias-variance")),
    ("llm", ("transformer", "self-attention", "softmax", "tokenization", "kv cache", "quantization", "rope", "lora", "logits")),
    ("agents", ("rag", "bm25", "reciprocal rank", "tool call", "prompt injection", "circuit breaker", "eval suite", "agentic")),
    ("cyber", ("tls", "jwt", "owasp", "cipher", "rsa", "hash", "soc", "xss", "sql injection", "mitre")),
    ("networking", ("tcp", "udp", "bgp", "dns", "congestion window", "syn-ack", "routing table", "mtu", "packet loss")),
    ("systems", ("virtual memory", "page table", "mutex", "deadlock", "context switch", "inode", "scheduler", "cache line")),
    ("comporg", ("pipeline hazard", "alu", "branch predictor", "register file", "isa", "risc-v", "logic gate", "flip-flop")),
    ("distsys", ("raft", "paxos", "cap theorem", "vector clock", "consistent hashing", "sharding", "two-phase commit", "tail latency")),
    ("infotheory", ("shannon entropy", "kl divergence", "mutual information", "huffman", "channel capacity", "nyquist", "hamming")),
    ("algorithms", ("big-o", "binary search", "dynamic programming", "dijkstra", "topological sort", "trie", "amortized")),
    ("linalg", ("eigenvalue", "eigenvector", "singular value", "svd", "orthogonality", "null space", "determinant", "rank")),
    ("probstats", ("bayes", "posterior", "p-value", "confidence interval", "variance", "poisson", "gaussian", "central limit")),
    ("algebra", ("polynomial", "quadratic", "logarithm", "exponent", "factorization", "asymptote", "linear function")),
    ("calculus", ("derivative", "integral", "riemann", "zeta", "limit", "taylor series", "fundamental theorem", "l'hopital")),
    ("diffeq", ("differential equation", "laplace transform", "eigenmode", "phase portrait", "runge-kutta", "eigenfunction", "boundary value")),
    ("gamedesign", ("core loop", "mda framework", "player agency", "onboarding curve", "risk-reward", "economy sink", "playtest")),
    ("gameeng", ("quadtree", "broadphase", "aabb", "entity component", "ecs", "fixed timestep", "frame budget", "shader")),
    ("matfluid", ("navier-stokes", "reynolds number", "bernoulli", "stress-strain", "young modulus", "viscosity", "vorticity", "yield strength")),
    ("quantfin", ("black-scholes", "delta hedging", "markowitz", "sharpe ratio", "duration", "convexity", "discounted cash flow", "implied volatility")),
    ("finlit", ("roic", "free cash flow", "moat", "form 4", "capital allocation", "margin of safety", "compounding", "balance sheet")),
    ("economics", ("elasticity", "nash equilibrium", "prisoner dilemma", "marginal cost", "deadweight loss", "comparative advantage", "opportunity cost")),
    ("systhink", ("feedback loop", "reinforcing loop", "balancing loop", "leverage point", "stock and flow", "second-order", "system archetype")),
    ("socpub", ("epidemiology", "case-control", "randomized controlled", "kaplan-meier", "social determinants", "prevalence", "odds ratio", "confounder")),
    ("cogpsych", ("working memory", "ebbinghaus", "spaced repetition", "heuristic", "cognitive bias", "dual process", "attentional blink")),
    ("logic", ("contrapositive", "modus ponens", "simpson paradox", "collider bias", "causal dag", "truth table", "soundness")),
    ("rhetoric", ("thesis", "warrant", "steelman", "ethos", "pathos", "logos", "counterargument", "anaphora", "diction")),
    ("philosophy", ("epistemology", "utilitarian", "deontology", "veil of ignorance", "qualia", "falsification", "phenomenology", "kant")),
    ("religion", ("scripture", "liturgy", "theravada", "mahayana", "monotheism", "hermeneutics", "pilgrimage", "soteriology")),
    ("geopolitics", ("chokepoint", "maritime", "deterrence", "balance of power", "straits", "sanctions", "alliance", "sovereignty")),
    ("lawhist", ("precedent", "stare decisis", "constitution", "jurisprudence", "tort", "due process", "magna carta", "treaty")),
    ("lingart", ("phoneme", "morpheme", "syntax tree", "pragmatics", "chiaroscuro", "perspective", "iconography", "typography")),
    ("music", ("harmonic series", "overtone", "equal temperament", "just intonation", "counterpoint", "cadence", "polyrhythm", "timbre")),
]


def _loads_json(raw: str, default: Any) -> Any:
    try:
        return json.loads(raw) if raw else default
    except Exception:
        return default


def _normalize_lens(lens: str) -> str:
    clean = (lens or "").strip().lower()
    return clean if clean in DISTILL_LENS_PROMPTS else "study_guide"


def _infer_factory_id(text: str, explicit_id: str) -> str:
    from app.core.registry import FACTORIES_BY_ID

    cleaned = (explicit_id or "").strip().lower()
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


_TAILSCALE_CGNAT = ipaddress.ip_network("100.64.0.0/10")
_REDIRECT_STATUSES = {301, 302, 303, 307, 308}
_MAX_REDIRECTS = 5


def _assert_safe_public_url(raw_url: str) -> urlparse:
    cleaned = (raw_url or "").strip()
    parsed = urlparse(cleaned)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc or not parsed.hostname:
        raise ValueError("Please enter a valid http:// or https:// URL.")

    hostname = parsed.hostname.strip().lower().rstrip(".")
    if (
        hostname in {"localhost", "127.0.0.1", "0.0.0.0", "::1", "metadata.google.internal"}
        or hostname.endswith((".local", ".internal", ".localhost"))
    ):
        raise ValueError("Localhost and private network URLs are blocked for safety.")

    try:
        ip_literal = ipaddress.ip_address(hostname)
        infos: list[tuple[Any, ...]] = [(None, None, None, None, (str(ip_literal), 0))]
    except ValueError:
        try:
            infos = socket.getaddrinfo(hostname, parsed.port or (443 if parsed.scheme == "https" else 80), type=socket.SOCK_STREAM)
        except socket.gaierror as exc:
            raise ValueError(f"Could not resolve hostname '{hostname}'.") from exc

    if not infos:
        raise ValueError(f"Could not resolve hostname '{hostname}'.")

    for info in infos:
        addr_raw = info[4][0]
        addr_clean = addr_raw.split("%")[0]
        try:
            ip_obj = ipaddress.ip_address(addr_clean)
        except ValueError:
            continue
        if ip_obj.version == 6 and ip_obj.ipv4_mapped is not None:
            ip_obj = ip_obj.ipv4_mapped
        if (
            not ip_obj.is_global
            or (ip_obj.version == 4 and ip_obj in _TAILSCALE_CGNAT)
            or ip_obj.is_private
            or ip_obj.is_loopback
            or ip_obj.is_link_local
            or ip_obj.is_multicast
            or ip_obj.is_reserved
            or ip_obj.is_unspecified
        ):
            raise ValueError("Localhost and private network URLs are blocked for safety.")

    return parsed


class _CleanHtmlTextParser(HTMLParser):
    """Lightweight stdlib HTML-to-text extractor skipping chrome/scripts/styles."""

    _SKIP_TAGS = {"script", "style", "noscript", "svg", "nav", "footer", "aside", "iframe"}
    _BLOCK_TAGS = {"p", "div", "section", "article", "li", "h1", "h2", "h3", "h4", "h5", "br", "tr"}

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self._skip_depth = 0
        self._in_title = False
        self.title_parts: list[str] = []
        self.body_parts: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        low = tag.lower()
        if low in self._SKIP_TAGS:
            self._skip_depth += 1
            return
        if low == "title" and self._skip_depth == 0:
            self._in_title = True
        if low in self._BLOCK_TAGS and self._skip_depth == 0:
            self.body_parts.append("\n")

    def handle_endtag(self, tag: str) -> None:
        low = tag.lower()
        if low in self._SKIP_TAGS:
            self._skip_depth = max(0, self._skip_depth - 1)
            return
        if low == "title":
            self._in_title = False
        if low in self._BLOCK_TAGS and self._skip_depth == 0:
            self.body_parts.append("\n")

    def handle_data(self, data: str) -> None:
        if not data:
            return
        if self._in_title:
            self.title_parts.append(data)
        elif self._skip_depth == 0:
            self.body_parts.append(data)


def _decode_response_bytes(raw_bytes: bytes, content_type: str) -> str:
    match = re.search(r"charset=([^\s;\"']+)", content_type or "", re.IGNORECASE)
    encoding = match.group(1).strip() if match else "utf-8"
    try:
        return raw_bytes.decode(encoding, errors="replace")
    except LookupError:
        return raw_bytes.decode("utf-8", errors="replace")


def extract_text_from_url(url: str) -> dict[str, Any]:
    """Fetch a public web article/page safely and extract clean UTF-8 readable text."""
    parsed = _assert_safe_public_url(url)
    clean_url = parsed.geturl()

    resp = None
    try:
        for hop in range(_MAX_REDIRECTS + 1):
            resp = requests.get(
                clean_url,
                timeout=15,
                stream=True,
                allow_redirects=False,
                headers=_URL_FETCH_HEADERS,
            )
            if resp.status_code in _REDIRECT_STATUSES:
                loc = (resp.headers.get("Location") or "").strip()
                resp.close()
                if not loc:
                    raise ValueError("Redirect response missing Location header.")
                if hop == _MAX_REDIRECTS:
                    raise ValueError(f"Too many redirects (>{_MAX_REDIRECTS}).")
                next_url = urljoin(clean_url, loc)
                parsed = _assert_safe_public_url(next_url)
                clean_url = parsed.geturl()
                continue
            break
    except requests.RequestException as exc:
        raise ValueError(f"Could not fetch URL: {exc}") from exc

    assert resp is not None
    if resp.status_code >= 400:
        resp.close()
        raise ValueError(f"Remote page returned HTTP {resp.status_code}.")

    content_type = (resp.headers.get("Content-Type") or "text/html").lower()
    if not any(t in content_type for t in ("text/html", "application/xhtml", "text/plain", "text/markdown")):
        raise ValueError(f"Unsupported URL content type '{content_type.split(';')[0]}'. Paste text or upload PDF instead.")

    chunks: list[bytes] = []
    total = 0
    for chunk in resp.iter_content(chunk_size=16384):
        if not chunk:
            continue
        total += len(chunk)
        if total > MAX_URL_BYTES:
            chunks.append(chunk[: max(0, MAX_URL_BYTES - (total - len(chunk)))])
            break
        chunks.append(chunk)
    raw_text = _decode_response_bytes(b"".join(chunks), content_type)

    page_title = ""
    if "plain" in content_type or "markdown" in content_type:
        extracted = raw_text
    else:
        parser = _CleanHtmlTextParser()
        parser.feed(raw_text)
        parser.close()
        page_title = re.sub(r"\s+", " ", "".join(parser.title_parts)).strip()[:180]
        extracted = "".join(parser.body_parts)

    lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in extracted.splitlines()]
    normalized = re.sub(r"\n{3,}", "\n\n", "\n".join(ln for ln in lines if ln)).strip()
    if not normalized:
        raise ValueError("Could not extract readable text from that URL.")

    truncated = len(normalized) > MAX_SOURCE_CHARS
    final_text = normalized[:MAX_SOURCE_CHARS]
    host_label = parsed.hostname or "Web Page"
    return {
        "url": clean_url,
        "title": page_title or host_label,
        "source_label": host_label[:180],
        "text": final_text,
        "word_count": len(final_text.split()),
        "char_count": len(final_text),
        "truncated": truncated,
    }


def serialize_brief(row: DistillerBrief) -> dict[str, Any]:
    return {
        "id": row.id,
        "title": row.title,
        "source_type": row.source_type,
        "source_label": row.source_label,
        "target_factory_id": row.target_factory_id,
        "lens": getattr(row, "lens", "study_guide") or "study_guide",
        "source_excerpt": row.source_excerpt,
        "summary": row.summary,
        "claims": _loads_json(row.claims_json, []),
        "formulas": _loads_json(row.formulas_json, []),
        "glossary": _loads_json(row.glossary_json, []),
        "questions": _loads_json(row.questions_json, []),
        "flashcards": _loads_json(row.flashcards_json, []),
        "minted_count": row.minted_count,
        "sent_to_codex": row.sent_to_codex,
        "sent_to_codex_chapter": getattr(row, "sent_to_codex_chapter", "") or "",
        "sent_to_deepdive_slug": row.sent_to_deepdive_slug,
        "sent_to_scoop_issue_id": int(getattr(row, "sent_to_scoop_issue_id", 0) or 0),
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
    lens: str = "study_guide",
) -> dict[str, Any]:
    """Distill text/OCR/URL material into structured study artifacts and draft SM-2 flashcards."""
    cleaned = (source_text or "").strip()[:MAX_SOURCE_CHARS]
    if not cleaned:
        raise ValueError("Source text cannot be empty.")

    clean_lens = _normalize_lens(lens)
    lens_cfg = DISTILL_LENS_PROMPTS[clean_lens]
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
        f"{lens_cfg['question_stem']} {clean_title}?",
        "How would the conclusion shift if the primary variable doubled or crossed its boundary?",
    ]

    hint_by_lens = {
        "study_guide": "Anchor on the cause -> effect relationship.",
        "research_paper": "Contrast hypothesis against experimental evidence or assumption.",
        "exam_prep": "Watch the defining condition or limiting regime.",
        "executive_brief": "Focus on the bottleneck and practical trade-off.",
    }[clean_lens]

    flashcards: list[dict[str, Any]] = []
    for idx, cl in enumerate(claims[:4], start=1):
        flashcards.append(
            {
                "topic": clean_title[:80],
                "front": f"[{clean_title}] What key mechanism or result does this highlight (#{idx})?",
                "back": cl,
                "hint": hint_by_lens,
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
        "You are CogWorks Source Distiller. Turn raw articles, textbooks, or lecture notes into crisp learning artifacts. "
        f"Distillation lens: {lens_cfg['label']}. {lens_cfg['system_hint']} "
        "Respond ONLY with valid JSON matching keys: title, summary, claims (list of 3-5 concise strings), "
        "formulas (list of {label, latex} using clean $...$-free LaTeX or plain expressions), "
        "glossary (list of {term, definition}), questions (list of 2-3 conceptual check questions), "
        "flashcards (list of 4-5 {topic, front, back, hint, formula_or_smiles}). Keep answers accurate and concrete."
    )
    user_prompt = (
        f"Title hint: {clean_title}\n"
        f"Target factory hint: {inferred_fid}\n"
        f"Distillation lens: {lens_cfg['label']}\n\n"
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
        lens=clean_lens,
        source_excerpt=cleaned[:600],
        summary=summary,
        claims_json=json.dumps(claims),
        formulas_json=json.dumps(formulas),
        glossary_json=json.dumps(glossary),
        questions_json=json.dumps(questions),
        flashcards_json=json.dumps(flashcards),
        minted_count=0,
        sent_to_codex=False,
        sent_to_codex_chapter="",
        sent_to_deepdive_slug="",
        sent_to_scoop_issue_id=0,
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


def update_brief(
    db: Session,
    brief_id: int,
    *,
    title: str | None = None,
    target_factory_id: str | None = None,
    summary: str | None = None,
    claims: list[str] | None = None,
    flashcards: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Update editable fields or draft flashcards on an existing DistillerBrief."""
    from app.core.registry import FACTORIES_BY_ID

    row = db.get(DistillerBrief, brief_id)
    if not row:
        raise ValueError(f"Distiller brief #{brief_id} not found")

    if title is not None and title.strip():
        row.title = title.strip()[:180]
    if target_factory_id is not None and target_factory_id.strip():
        clean_fid = target_factory_id.strip().lower()
        if clean_fid not in FACTORIES_BY_ID:
            raise ValueError(f"Unknown factory '{clean_fid}'")
        row.target_factory_id = clean_fid
    if summary is not None:
        row.summary = summary.strip()
    if claims is not None:
        cleaned_claims = [str(c).strip() for c in claims if str(c).strip()][:10]
        row.claims_json = json.dumps(cleaned_claims)
    if flashcards is not None:
        sanitized_cards: list[dict[str, Any]] = []
        for fc in flashcards[:20]:
            if not isinstance(fc, dict):
                continue
            front = str(fc.get("front") or "").strip()
            back = str(fc.get("back") or "").strip()
            if not front or not back:
                continue
            card_item: dict[str, Any] = {
                "topic": str(fc.get("topic") or row.title)[:100],
                "front": front,
                "back": back,
                "hint": str(fc.get("hint") or "").strip(),
                "formula_or_smiles": str(fc.get("formula_or_smiles") or "").strip()[:250],
                "minted": bool(fc.get("minted", False)),
            }
            if fc.get("minted_factory_id"):
                card_item["minted_factory_id"] = str(fc["minted_factory_id"]).strip()
            sanitized_cards.append(card_item)
        row.flashcards_json = json.dumps(sanitized_cards)

    db.commit()
    db.refresh(row)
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
    chapter_id: str = "",
) -> dict[str, Any]:
    """Save a formatted DistillerBrief as a persistent CodexNote inside a target Lore chapter."""
    from app.core.registry import FACTORIES_BY_ID

    row = db.get(DistillerBrief, brief_id)
    if not row:
        raise ValueError(f"Distiller brief #{brief_id} not found")

    target_fid = (factory_id or row.target_factory_id or "ml").strip()
    if target_fid not in FACTORIES_BY_ID:
        raise ValueError(f"Unknown factory '{target_fid}'")

    raw_chapter = (chapter_id or "").strip()
    if not raw_chapter or raw_chapter == "ch-0":
        clean_chapter_id = f"{target_fid}-ch-0"
    else:
        clean_chapter_id = raw_chapter[:110]

    claims = _loads_json(row.claims_json, [])
    formulas = _loads_json(row.formulas_json, [])
    glossary = _loads_json(row.glossary_json, [])
    lines = [row.summary, ""]
    if claims:
        lines.append("**Key Claims:**")
        lines.extend(f"- {c}" for c in claims[:5])
    if formulas:
        lines.append("")
        lines.append("**Equations:**")
        lines.extend(f"- **{f.get('label', 'Equation')}**: `${f.get('latex', '')}$`" for f in formulas[:4])
    if glossary:
        lines.append("")
        lines.append("**Glossary:**")
        lines.extend(f"- **{g.get('term', '')}**: {g.get('definition', '')}" for g in glossary[:5] if isinstance(g, dict))

    questions = _loads_json(row.questions_json, [])
    note = CodexNote(
        factory_id=target_fid,
        chapter_id=clean_chapter_id,
        source_type="material",
        lens=getattr(row, "lens", "study_guide") or "distilled",
        heading=f"Distilled: {row.title}"[:190],
        body="\n".join(lines).strip(),
        callout_kind="rule",
        callout_title="From Source Distiller Studio",
        callout_body=(questions[0] if questions else row.summary)[:400],
        model_used=row.model_used,
    )
    db.add(note)
    row.sent_to_codex = True
    row.sent_to_codex_chapter = clean_chapter_id
    row.target_factory_id = target_fid
    db.commit()
    db.refresh(row)
    db.refresh(note)
    return {
        "codex_note_id": note.id,
        "factory_id": target_fid,
        "chapter_id": clean_chapter_id,
        "brief": serialize_brief(row),
    }


def send_brief_to_deepdive(
    db: Session,
    brief_id: int,
    dossier_id: int | None = None,
    dossier_slug: str = "",
    create_new: bool = False,
    new_topic: str = "",
) -> dict[str, Any]:
    """Attach a DistillerBrief to an existing Deep Dive dossier or create a new dossier from it."""
    seed_deepdive_data(db)
    row = db.get(DistillerBrief, brief_id)
    if not row:
        raise ValueError(f"Distiller brief #{brief_id} not found")

    claims = _loads_json(row.claims_json, [])
    formulas = _loads_json(row.formulas_json, [])
    body_parts = [row.summary]
    if claims:
        body_parts.append("\n".join(f"- {c}" for c in claims[:5]))
    if formulas:
        body_parts.append("\n".join(f"- `{f.get('latex', '')}` ({f.get('label', 'Formula')})" for f in formulas[:4]))

    created_new = False
    if create_new:
        topic = (new_topic or row.title).strip()[:160]
        created = create_target_dossier(
            db,
            topic=topic,
            focus=f"Distilled from {row.source_label or 'Source Distiller'}",
            source_text="\n\n".join(body_parts),
        )
        dossier = db.get(DeepDiveDossier, created["id"])
        created_new = True
    else:
        target_slug = (dossier_slug or "riemann-hypothesis").strip()
        dossier = (
            db.get(DeepDiveDossier, dossier_id)
            if dossier_id is not None
            else db.scalar(select(DeepDiveDossier).where(DeepDiveDossier.slug == target_slug))
        )

    if not dossier:
        raise ValueError("Target Deep Dive dossier not found")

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
    return {
        "dossier_id": dossier.id,
        "dossier_slug": dossier.slug,
        "dossier_title": dossier.title,
        "created_new": created_new,
        "brief": serialize_brief(row),
    }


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


def send_brief_to_scoop(
    db: Session,
    brief_id: int,
    issue_id: int | None = None,
) -> dict[str, Any]:
    """Send a DistillerBrief into a Scoop Publishing Studio issue as a draft feature story."""
    from app.factories.scoop.constants import _count_words, extract_starter_pull_quote
    from app.factories.scoop.models import ScoopIssue, ScoopStory
    from app.factories.scoop.service import seed_scoop_starter_issue

    seed_scoop_starter_issue(db, force=False)
    row = db.get(DistillerBrief, brief_id)
    if not row:
        raise ValueError(f"Distiller brief #{brief_id} not found")

    issue = (
        db.get(ScoopIssue, issue_id)
        if issue_id is not None and issue_id > 0
        else db.scalar(select(ScoopIssue).order_by(ScoopIssue.updated_at.desc(), ScoopIssue.id.desc()))
    )
    if not issue:
        raise ValueError("Target Scoop issue not found")

    claims = _loads_json(row.claims_json, [])
    glossary = _loads_json(row.glossary_json, [])
    questions = _loads_json(row.questions_json, [])

    paragraphs = [row.summary.strip()]
    if claims:
        paragraphs.append("**Key Findings**\n\n" + "\n".join(f"- {c}" for c in claims))
    if glossary:
        paragraphs.append(
            "**Essential Terms**\n\n"
            + "\n".join(f"- **{g.get('term', '')}**: {g.get('definition', '')}" for g in glossary if isinstance(g, dict))
        )
    if questions:
        paragraphs.append("**Questions to Explore**\n\n" + "\n".join(f"- {q}" for q in questions))

    body = "\n\n".join(p for p in paragraphs if p).strip()
    max_pos = db.scalar(select(func.max(ScoopStory.position)).where(ScoopStory.issue_id == issue.id))
    next_pos = (int(max_pos) + 1) if max_pos is not None else 0

    pull_seed = claims[0] if claims else row.summary
    story = ScoopStory(
        issue_id=issue.id,
        source_kind="external",
        slot="feature",
        position=next_pos,
        kicker="RESEARCH BRIEF",
        headline=row.title[:240],
        subhead=row.summary[:280],
        byline=f"Source Distiller · {row.source_label or 'Notes'}"[:160],
        pull_quote=(extract_starter_pull_quote(body) or pull_seed)[:320],
        body=body,
        editorial_status="draft",
        word_count=_count_words(body),
    )
    db.add(story)
    issue.updated_at = datetime.now(timezone.utc)
    row.sent_to_scoop_issue_id = issue.id
    db.commit()
    db.refresh(story)
    db.refresh(row)
    return {
        "issue_id": issue.id,
        "issue_masthead": issue.masthead,
        "story_id": story.id,
        "headline": story.headline,
        "brief": serialize_brief(row),
    }


def get_distiller_summary_metrics(db: Session) -> dict[str, Any]:
    rows = db.scalars(select(DistillerBrief)).all()
    minted = sum(int(r.minted_count or 0) for r in rows)
    return {
        "briefs": len(rows),
        "minted_cards": minted,
    }


def export_distiller_snapshot(db: Session) -> dict[str, Any]:
    return {"briefs": list_briefs(db)}
