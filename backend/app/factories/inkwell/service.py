"""Inkwell grading, AI usage odds, stylometrics, dual-judge calibration, insights & Credenza import."""

from __future__ import annotations

import io
import json
import math
import re
import sqlite3
import xml.etree.ElementTree as ET
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.ai_engine import (
    _call_gemini_generate,
    _call_ollama_chat,
    _extract_json_block,
    generate_multimodal_multi_text,
    generate_multimodal_text,
    generate_text,
    get_ai_config,
)
from app.factories.inkwell.models import InkwellAssignment, InkwellRubric, InkwellSubmission

MAX_DOCX_XML_BYTES = 10 * 1024 * 1024

RUBRIC_TYPES = {
    "Expository",
    "Argumentative",
    "Narrative",
    "Literary Analysis",
    "Research",
    "Persuasive",
    "Journalism",
    "Custom",
}

MIME_BY_EXT = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".jfif": "image/jpeg",
    ".webp": "image/webp",
    ".bmp": "image/bmp",
    ".gif": "image/gif",
    ".tif": "image/tiff",
    ".tiff": "image/tiff",
    ".pdf": "application/pdf",
}

UNSUPPORTED_HEIC_EXTS = {".heic", ".heif"}

_AI_PHRASE_MARKERS = [
    "delve",
    "tapestry",
    "testament to",
    "multifaceted",
    "pivotal role",
    "crucial role",
    "in conclusion, it is evident",
    "it is worth noting",
    "it is important to note",
    "furthermore,",
    "moreover,",
    "underscores the",
    "fosters a sense",
    "a myriad of",
    "intricate web",
    "ever-evolving",
    "landscape of",
    "navigating the",
    "serves as a reminder",
    "profound impact",
]

_EXPECTED_GRADE_CEILING = {
    "Elementary (K-5)": 6.5,
    "Middle School": 9.5,
    "Middle School (6-8)": 9.5,
    "High School": 12.5,
    "AP / Honors": 14.0,
    "AP / IB Honors": 14.0,
    "College / University": 16.0,
    "College Admissions": 15.0,
}

_ERROR_CATEGORY_META: list[tuple[str, str, str, tuple[str, ...]]] = [
    (
        "Spelling & Mechanics",
        "#38bdf8",
        "Review commonly confused words, capitalization, and punctuation conventions with quick editing warm-ups.",
        ("spell", "typo", "capitaliz", "punctuation", "comma", "apostrophe", "quotation", "period", "semicolon", "hyphen", "format", "citation format"),
    ),
    (
        "Grammar & Usage",
        "#f59e0b",
        "Conduct mini-lessons on verb tense consistency, subject-verb agreement, pronoun clarity, and eliminating fragments/run-ons.",
        ("grammar", "tense", "verb", "agreement", "pronoun", "fragment", "run-on", "comma splice", "usage", "plural", "possessive"),
    ),
    (
        "Sentence Fluency",
        "#06b6d4",
        "Practice sentence combining and varied sentence openings so paragraphs flow naturally rather than sounding choppy or repetitive.",
        ("fluency", "syntax", "sentence structure", "choppy", "awkward", "flow", "pacing", "wordy", "concise", "rambling", "phrasing", "varied"),
    ),
    (
        "Transitions & Organization",
        "#a855f7",
        "Model clear topic sentences and logical transition phrases linking each body paragraph back to the thesis.",
        ("transition", "cohesion", "organization", "paragraph", "thesis", "topic sentence", "conclusion", "intro", "structure", "order"),
    ),
    (
        "Evidence & Citations",
        "#10b981",
        "Coach students to anchor claims with concrete examples, parenthetical citations, and analytical commentary explaining why evidence matters.",
        ("evidence", "citation", "quote", "support", "analysis", "depth", "detail", "source", "claim", "specific"),
    ),
    (
        "Word Choice & Clarity",
        "#f43f5e",
        "Replace vague generalizations with precise nouns and strong action verbs to sharpen meaning and tone.",
        ("word choice", "vocab", "clarity", "vague", "precise", "diction", "tone", "repetit", "passive", "stronger verb", "word"),
    ),
]


def _slugify(raw: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "_", (raw or "").strip().lower()).strip("_")
    return slug[:48] or "custom_rubric"


def _str_list(val: Any, limit: int = 5) -> list[str]:
    if not isinstance(val, list):
        return []
    return [str(x).strip() for x in val if str(x or "").strip()][:limit]


def _letter_from_score(score: float) -> str:
    if score >= 97:
        return "A+"
    if score >= 93:
        return "A"
    if score >= 90:
        return "A-"
    if score >= 87:
        return "B+"
    if score >= 83:
        return "B"
    if score >= 80:
        return "B-"
    if score >= 77:
        return "C+"
    if score >= 73:
        return "C"
    if score >= 70:
        return "C-"
    if score >= 67:
        return "D+"
    if score >= 60:
        return "D"
    return "F"


def _risk_level_from_ai_score(score: float) -> str:
    if score >= 75:
        return "High"
    if score >= 50:
        return "Elevated"
    if score >= 25:
        return "Moderate"
    return "Low"


def _count_syllables(word: str) -> int:
    clean = re.sub(r"[^a-z]", "", (word or "").lower())
    if not clean:
        return 0
    if len(clean) <= 3:
        return 1
    clean = re.sub(r"(?:[^laeiouy]es|ed|[^laeiouy]e)$", "", clean)
    clean = re.sub(r"^y", "", clean)
    groups = re.findall(r"[aeiouy]{1,2}", clean)
    return max(1, len(groups))


def _closest_level_label(score: float, max_pts: float, levels: list[dict[str, Any]]) -> str:
    if levels:
        best = min(levels, key=lambda lv: abs(float(lv.get("points", 0)) - score))
        return str(best.get("label") or "")
    pct = (score / max(1.0, max_pts)) * 100.0
    return "Strong" if pct >= 90 else "Effective" if pct >= 80 else "Developing" if pct >= 65 else "Emerging"


def _normalize_criteria(criteria_in: list[dict[str, Any]], scoring_mode: str) -> tuple[list[dict[str, Any]], float]:
    mode = "percentage" if scoring_mode == "percentage" else "points"
    cleaned: list[dict[str, Any]] = []
    for c in criteria_in:
        cname = str(c.get("name") or "").strip()
        if not cname:
            continue
        levels: list[dict[str, Any]] = []
        for lv in c.get("levels") or []:
            if not isinstance(lv, dict):
                continue
            lbl = str(lv.get("label") or "").strip()
            if not lbl:
                continue
            try:
                pts = float(lv.get("points", 0))
            except (TypeError, ValueError):
                pts = 0.0
            levels.append({
                "label": lbl,
                "points": round(pts, 2),
                "description": str(lv.get("description") or "").strip(),
            })
        levels.sort(key=lambda x: x["points"])

        if mode == "points":
            max_pts = float(c.get("max_points") or 0.0)
            if max_pts <= 0 and levels:
                max_pts = max(lv["points"] for lv in levels)
            if max_pts <= 0:
                max_pts = float(c.get("weight") or 20.0)
            cleaned.append({
                "name": cname,
                "max_points": round(max_pts, 2),
                "weight": 0.0,
                "description": str(c.get("description") or "").strip(),
                "levels": levels,
            })
        else:
            w = max(1.0, float(c.get("weight") or c.get("max_points") or 20.0))
            cleaned.append({
                "name": cname,
                "max_points": 100.0,
                "weight": w,
                "description": str(c.get("description") or "").strip(),
                "levels": levels,
            })

    if not cleaned:
        raise ValueError("Provide at least one named criterion.")

    if mode == "points":
        total_points = round(sum(c["max_points"] for c in cleaned), 2) or 100.0
        for c in cleaned:
            c["weight"] = round((c["max_points"] / total_points) * 100.0, 1)
        return cleaned, total_points

    total_w = sum(c["weight"] for c in cleaned)
    running = 0.0
    for idx, c in enumerate(cleaned):
        if idx < len(cleaned) - 1:
            norm = round((c["weight"] / total_w) * 100.0, 1)
            c["weight"] = norm
            running += norm
        else:
            c["weight"] = round(max(1.0, 100.0 - running), 1)
    return cleaned, 100.0


def compute_stylometrics(essay_text: str, grade_level: str = "Middle School (6-8)") -> dict[str, Any]:
    """Compute objective readability, sentence burstiness, vocabulary diversity, and LLM marker hits."""
    words = re.findall(r"[A-Za-z'’-]+", essay_text or "")
    word_count = len(words)
    total_words = max(1, word_count)
    raw_sentences = [s.strip() for s in re.split(r"[.!?]+", essay_text or "") if re.search(r"[A-Za-z]", s)]
    sent_lengths = [len(re.findall(r"[A-Za-z'’-]+", s)) for s in raw_sentences if re.findall(r"[A-Za-z'’-]+", s)]

    num_sentences = max(1, len(sent_lengths))
    avg_len = round(sum(sent_lengths) / num_sentences, 1) if sent_lengths else 0.0
    if len(sent_lengths) >= 2:
        mean_l = sum(sent_lengths) / len(sent_lengths)
        variance = sum((x - mean_l) ** 2 for x in sent_lengths) / len(sent_lengths)
        std_len = round(math.sqrt(variance), 1)
    else:
        std_len = 0.0

    if len(sent_lengths) < 4:
        burstiness = "Too Short"
    elif std_len < 4.5:
        burstiness = "Low (Uniform)"
    elif std_len < 8.5:
        burstiness = "Moderate"
    else:
        burstiness = "Natural Variation"

    syllables = sum(_count_syllables(w) for w in words) if words else 1
    fk_grade = 0.39 * (total_words / num_sentences) + 11.8 * (syllables / total_words) - 15.59
    fk_grade = round(max(1.0, min(18.0, fk_grade)), 1)

    vocab_diversity = round(len({w.lower() for w in words}) / total_words, 3)

    lower_text = (essay_text or "").lower()
    hits: list[str] = []
    for phrase in _AI_PHRASE_MARKERS:
        if " " in phrase or "," in phrase:
            if phrase in lower_text:
                hits.append(phrase.rstrip(","))
        elif re.search(rf"\b{re.escape(phrase)}\b", lower_text):
            hits.append(phrase)

    ceiling = _EXPECTED_GRADE_CEILING.get(grade_level, 12.5)
    mismatch_note = ""
    if total_words >= 40 and fk_grade >= ceiling + 1.5:
        mismatch_note = (
            f"Reading level (Grade {fk_grade}) is noticeably above typical {grade_level} writing "
            f"(typical ceiling ~Grade {ceiling})."
        )

    return {
        "word_count": word_count,
        "reading_grade_level": fk_grade,
        "avg_sentence_length": avg_len,
        "sentence_length_std": std_len,
        "burstiness_label": burstiness,
        "ai_phrase_hits": hits[:10],
        "ai_phrase_count": len(hits),
        "vocab_diversity": vocab_diversity,
        "grade_mismatch_note": mismatch_note,
    }


def _heuristic_ai_check(essay_text: str, stylo: dict[str, Any]) -> dict[str, Any]:
    """Build deterministic AI Usage Odds assessment with flagged excerpts and oral verification prompts."""
    raw_sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", (essay_text or "").strip()) if len(s.strip()) > 12]
    hits = list(stylo.get("ai_phrase_hits") or [])
    std_len = float(stylo.get("sentence_length_std") or 0.0)
    mismatch = str(stylo.get("grade_mismatch_note") or "")
    burstiness_label = str(stylo.get("burstiness_label") or "")

    score = 10.0
    signals: list[str] = []

    if hits:
        score += min(52.0, len(hits) * 16.0)
        signals.append(f"Detected {len(hits)} characteristic AI phrasing tell(s): {', '.join(hits[:4])}.")
    if burstiness_label == "Low (Uniform)":
        score += 24.0
        signals.append(f"Uniform sentence length cadence (std dev {std_len} words).")
    elif burstiness_label == "Natural Variation":
        signals.append(f"Natural human sentence length variance (std dev {std_len} words).")
    else:
        signals.append(f"Sentence cadence classified as {burstiness_label} (std dev {std_len} words).")

    if mismatch:
        score += 18.0
        signals.append(mismatch)

    score = round(min(98.0, score), 1)
    risk_level = _risk_level_from_ai_score(score)

    flagged_excerpts: list[str] = []
    if hits:
        for sent in raw_sentences:
            low = sent.lower()
            if any(h.lower() in low for h in hits):
                flagged_excerpts.append(sent[:220])
                if len(flagged_excerpts) >= 3:
                    break

    if risk_level == "High":
        summary = "Multiple high-confidence LLM phrasing markers paired with uniform cadence or elevated register."
    elif risk_level == "Elevated":
        summary = "Noticeable synthetic style indicators detected; quick verbal authorship confirmation recommended."
    elif risk_level == "Moderate":
        summary = "Mixed formal markers present; inspect draft revision history or ask 1 clarification question."
    else:
        summary = "Consistent with authentic student prose and natural syntactic variation."

    return {
        "risk_level": risk_level,
        "score": score,
        "summary": summary,
        "signals": signals[:5],
        "flagged_excerpts": flagged_excerpts,
        "verification_questions": [
            "Which specific detail or quote did you decide to anchor paragraph 2 with, and why?",
            "How did your main thesis evolve between your rough outline and this draft?",
            "In your own words, what is the single strongest counter-pressure you addressed?",
        ],
        "stylometrics": stylo,
    }


def _merge_llm_ai_check(raw_ai: Any, essay_text: str, stylo: dict[str, Any]) -> dict[str, Any]:
    """Merge optional LLM ai_check output with deterministic stylometric guardrails."""
    fallback = _heuristic_ai_check(essay_text, stylo)
    if not isinstance(raw_ai, dict) or "score" not in raw_ai:
        return fallback
    try:
        llm_score = round(max(0.0, min(100.0, float(raw_ai.get("score") or 0.0))), 1)
    except (TypeError, ValueError):
        llm_score = fallback["score"]

    # Ensure obvious heavy cliché density is never masked to 0 and risk tier always matches score
    combined_score = round(max(llm_score, fallback["score"] * 0.85) if stylo["ai_phrase_count"] >= 2 else llm_score, 1)
    risk_level = _risk_level_from_ai_score(combined_score)
    return {
        "risk_level": risk_level,
        "score": combined_score,
        "summary": str(raw_ai.get("summary") or fallback["summary"]).strip(),
        "signals": _str_list(raw_ai.get("signals"), 5) or fallback["signals"],
        "flagged_excerpts": _str_list(raw_ai.get("flagged_excerpts"), 4) or fallback["flagged_excerpts"],
        "verification_questions": _str_list(raw_ai.get("verification_questions"), 4) or fallback["verification_questions"],
        "stylometrics": stylo,
    }


def run_ai_usage_check(
    db: Session,
    essay_text: str,
    grade_level: str = "Middle School (6-8)",
    submission_id: Optional[int] = None,
) -> dict[str, Any]:
    """Compute or re-evaluate AI Usage Odds for an essay text and optionally persist on submission."""
    clean = (essay_text or "").strip()
    if len(clean) < 15:
        raise ValueError("Provide at least 15 characters to run AI Usage Odds.")

    stylo = compute_stylometrics(clean, grade_level)
    result = _heuristic_ai_check(clean, stylo)

    try:
        system_prompt = (
            "You are an objective writing authorship analyst. Evaluate likelihood of AI generation fairly against target grade level. "
            'Return ONLY valid JSON: {"score": 0-100 number, "risk_level": "Low"|"Moderate"|"Elevated"|"High", '
            '"summary": str, "signals": [str], "flagged_excerpts": [str], "verification_questions": [str]}.'
        )
        user_prompt = (
            f"Target Grade Level: {grade_level}\n"
            f"Objective Stylometrics: {json.dumps(stylo)}\n\n"
            f"Essay:\n{clean[:6000]}"
        )
        raw, _ = generate_text(db, system_prompt, user_prompt, temperature=0.15)
        parsed = _extract_json_block(raw)
        if parsed:
            result = _merge_llm_ai_check(parsed, clean, stylo)
    except Exception:
        pass

    if submission_id is not None:
        sub = db.get(InkwellSubmission, submission_id)
        if sub:
            sub.ai_risk_level = result["risk_level"]
            sub.ai_risk_score = float(result["score"])
            sub.ai_check_json = json.dumps(result)
            db.commit()

    return result


def _normalize_period_match(label: str, value: str) -> str:
    low = label.lower().rstrip(".")
    val = re.sub(r"\s+", " ", (value or "").strip())
    if not val:
        return ""
    if low in {"per", "pd", "period"}:
        return f"Period {val}"
    if low in {"hr", "hour"}:
        return f"Hour {val}"
    if low == "block":
        return f"Block {val}"
    if low == "mod":
        return f"Mod {val}"
    if low == "section":
        return f"Section {val}"
    return f"{label.title()} {val}"


def _detect_essay_header_meta(text: str) -> dict[str, str]:
    """Scan top essay lines for Student Name and normalized Class Period / Block / Hour."""
    lines = [ln.strip() for ln in (text or "").splitlines() if ln.strip()][:8]
    if not lines:
        return {"detected_student": "", "detected_class_period": ""}

    header_block = "\n".join(lines[:6])
    detected_student = ""
    detected_period = ""

    for ln in lines[:5]:
        m_name = re.match(r"^(?:student(?:\s+name)?|name)\s*[:\-]\s*(.+)$", ln, flags=re.IGNORECASE)
        if m_name:
            cand = m_name.group(1).strip()
            cand = re.split(
                r"\s{2,}|\s+(?:period|per\.?|pd\.?|hour|hr\.?|block|class|date|grade)\s*[:#\-]?",
                cand,
                maxsplit=1,
                flags=re.IGNORECASE,
            )[0].strip(" ,;-|")
            if 2 <= len(cand) <= 60:
                detected_student = cand
                break

    m_per = re.search(
        r"(?:^|[\s,;|(\-])(Period|Per\.?|Pd\.?|Hour|Hr\.?|Block|Mod|Section)(?:\s*[:#\-]\s*|\s+)(\d{1,2}(?:st|nd|rd|th)?|[A-H])\b",
        header_block,
        flags=re.IGNORECASE,
    )
    if m_per:
        detected_period = _normalize_period_match(m_per.group(1), m_per.group(2))
    else:
        m_cls = re.search(r"^(?:class(?:\s*period)?)\s*[:\-]\s*([^\n,|;]{1,40})", header_block, flags=re.IGNORECASE | re.MULTILINE)
        if m_cls:
            detected_period = m_cls.group(1).strip()

    if not detected_student and len(lines) >= 2:
        first = lines[0]
        words = first.split()
        has_header_ctx = bool(detected_period) or any(
            re.search(r"\b(?:mr\.?|mrs\.?|ms\.?|dr\.?|teacher|ela|english|history|period|block|hour|\d{4})\b", ln, flags=re.IGNORECASE)
            for ln in lines[1:4]
        )
        if (
            has_header_ctx
            and 2 <= len(words) <= 4
            and len(first) <= 45
            and not re.search(r"[:.!?0-9]", first)
            and all(re.match(r"^[A-Z][a-zA-Z'’-]+$", w) for w in words)
        ):
            detected_student = first

    return {"detected_student": detected_student, "detected_class_period": detected_period}


def extract_text_from_upload(filename: str, content: bytes) -> str:
    """Extract clean UTF-8 text from .txt, .md, or .docx uploads safely."""
    ext = Path(filename or "essay.txt").suffix.lower()
    if ext in {".txt", ".md", ".csv", ""}:
        return content.decode("utf-8", errors="replace").strip()
    if ext == ".docx":
        try:
            with zipfile.ZipFile(io.BytesIO(content)) as zf:
                if "word/document.xml" not in zf.namelist():
                    raise ValueError("Invalid DOCX archive: missing word/document.xml")
                info = zf.getinfo("word/document.xml")
                if info.file_size > MAX_DOCX_XML_BYTES:
                    raise ValueError("DOCX document.xml exceeds 10 MB safety cap.")
                raw_xml = zf.read("word/document.xml")
            root = ET.fromstring(raw_xml)
            paragraphs = []
            ns = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
            for p in root.iter(f"{ns}p"):
                texts = [t.text or "" for t in p.iter(f"{ns}t")]
                line = "".join(texts).strip()
                if line:
                    paragraphs.append(line)
            return "\n\n".join(paragraphs).strip()
        except ValueError:
            raise
        except Exception as exc:
            raise ValueError(f"Could not parse DOCX file: {exc}") from exc
    raise ValueError(f"Unsupported text upload type '{ext}'.")


def _extract_docx_structured_text(content: bytes) -> str:
    """Extract DOCX paragraphs and tables preserving row/column boundaries for rubric parsing."""
    with zipfile.ZipFile(io.BytesIO(content)) as zf:
        if "word/document.xml" not in zf.namelist():
            raise ValueError("Invalid DOCX archive: missing word/document.xml")
        info = zf.getinfo("word/document.xml")
        if info.file_size > MAX_DOCX_XML_BYTES:
            raise ValueError("DOCX document.xml exceeds 10 MB safety cap.")
        root = ET.fromstring(zf.read("word/document.xml"))

    body = next((el for el in root if el.tag.split("}", 1)[-1] == "body"), None)
    if body is None:
        return extract_text_from_upload("rubric.docx", content)

    blocks: list[str] = []
    for child in body:
        tag = child.tag.split("}", 1)[-1]
        if tag == "p":
            parts = [sub.text or "" for sub in child.iter() if sub.tag.split("}", 1)[-1] == "t"]
            line = "".join(parts).strip()
            if line:
                blocks.append(line)
        elif tag == "tbl":
            row_lines: list[str] = []
            for tr in child:
                if tr.tag.split("}", 1)[-1] != "tr":
                    continue
                cells = []
                for tc in tr:
                    if tc.tag.split("}", 1)[-1] != "tc":
                        continue
                    cell_txt = " ".join(
                        "".join(t.text or "" for t in p.iter() if t.tag.split("}", 1)[-1] == "t").strip()
                        for p in tc
                        if p.tag.split("}", 1)[-1] == "p"
                    ).strip()
                    cells.append(cell_txt)
                if any(cells):
                    row_lines.append(" | ".join(cells))
            if row_lines:
                blocks.append("\n".join(row_lines))
    return "\n\n".join(blocks).strip() or extract_text_from_upload("rubric.docx", content)


def extract_essay_from_upload(db: Session, filename: str, content: bytes) -> dict[str, Any]:
    """Extract essay text + header metadata from .txt/.md/.docx or PDF/image OCR."""
    lower = (filename or "essay.txt").lower().strip()
    if lower.endswith((".txt", ".md", ".docx")):
        text = extract_text_from_upload(filename, content)
        meta = _detect_essay_header_meta(text)
        return {
            "filename": filename,
            "text": text,
            "word_count": len(text.split()),
            "detected_title": "",
            "detected_student": meta["detected_student"],
            "detected_class_period": meta["detected_class_period"],
            "source_type": "document",
        }

    ext = Path(lower).suffix
    if ext in UNSUPPORTED_HEIC_EXTS:
        raise ValueError("HEIC/HEIF photos are not supported directly—export or save as JPG or PNG first.")
    mime_type = MIME_BY_EXT.get(ext)
    if not mime_type:
        raise ValueError("Unsupported file type. Upload .docx, .txt, .md, .pdf, or an image (.png, .jpg, .webp, .jfif, .bmp, .gif, .tiff).")

    raw, _ = generate_multimodal_text(
        db,
        "You transcribe student essays verbatim for a teacher. Preserve paragraphs with blank lines and return ONLY valid JSON: "
        '{"text": str, "detected_student": str, "detected_class_period": str, "detected_title": str}.',
        "Transcribe the attached essay verbatim including MLA/header student name and class period if visible.",
        mime_type,
        content,
        temperature=0.05,
    )
    parsed = _extract_json_block(raw) or {"text": raw}
    text = str(parsed.get("text") or "").strip()
    if not text:
        raise ValueError("Could not read essay text from uploaded file.")
    fallback = _detect_essay_header_meta(text)
    return {
        "filename": filename,
        "text": text,
        "word_count": len(text.split()),
        "detected_title": str(parsed.get("detected_title") or "").strip(),
        "detected_student": str(parsed.get("detected_student") or "").strip() or fallback["detected_student"],
        "detected_class_period": str(parsed.get("detected_class_period") or "").strip() or fallback["detected_class_period"],
        "source_type": "pdf" if ext == ".pdf" else "image",
    }


def extract_essay_from_uploads(db: Session, files: list[tuple[str, bytes]]) -> dict[str, Any]:
    """Extract and combine multiple ordered files/images into a single essay draft."""
    if not files:
        raise ValueError("Please upload at least one file.")
    if len(files) > 12:
        raise ValueError("Maximum 12 pages/files per single essay upload.")

    if len(files) == 1:
        filename, content = files[0]
        single = extract_essay_from_upload(db, filename, content)
        return {
            **single,
            "filenames": [single["filename"]],
            "page_count": 1,
            "pages": [
                {
                    "index": 1,
                    "filename": single["filename"],
                    "word_count": single["word_count"],
                    "source_type": single.get("source_type", "document"),
                }
            ],
        }

    doc_exts = {".txt", ".md", ".docx"}
    validated: list[tuple[str, str, bytes]] = []
    for raw_name, content in files:
        filename = (raw_name or "page.png").strip()
        ext = Path(filename.lower()).suffix
        if ext in UNSUPPORTED_HEIC_EXTS:
            raise ValueError("HEIC/HEIF photos are not supported directly—export or save as JPG or PNG first.")
        if ext not in doc_exts and ext not in MIME_BY_EXT:
            raise ValueError(
                f"Unsupported file type '{filename}'. Upload .docx, .txt, .md, .pdf, or images (.png, .jpg, .webp, .jfif, .bmp, .gif, .tiff)."
            )
        validated.append((filename, ext, content))

    all_multimodal = all(ext in MIME_BY_EXT for _, ext, _ in validated)
    if all_multimodal:
        attachments = [(name, MIME_BY_EXT[ext], content) for name, ext, content in validated]
        raw, _ = generate_multimodal_multi_text(
            db,
            "You transcribe multi-page student essays verbatim for a teacher. "
            "Transcribe ALL attached pages in exact order (Page 1 to final page), seamlessly stitching any sentence or paragraph "
            "continued across a page break, preserving paragraph breaks with blank lines. "
            "Return ONLY valid JSON: "
            '{"text": str, "detected_student": str, "detected_class_period": str, "detected_title": str}.',
            f"Transcribe these {len(attachments)} essay pages in exact order as one unified essay, capturing MLA/header student name, period, and title if visible on Page 1.",
            attachments,
            temperature=0.05,
        )
        parsed = _extract_json_block(raw) or {"text": raw}
        text = str(parsed.get("text") or "").strip()
        if not text:
            raise ValueError("Could not read essay text from uploaded pages.")
        fallback = _detect_essay_header_meta(text)
        all_images = all(MIME_BY_EXT[ext].startswith("image/") for _, ext, _ in validated)
        pages_meta = [
            {
                "index": idx,
                "filename": name,
                "word_count": 0,
                "source_type": "pdf" if ext == ".pdf" else "image",
            }
            for idx, (name, ext, _) in enumerate(validated, start=1)
        ]
        return {
            "filename": f"{validated[0][0]} (+{len(validated) - 1} more)",
            "filenames": [name for name, _, _ in validated],
            "page_count": len(validated),
            "text": text,
            "word_count": len(text.split()),
            "detected_title": str(parsed.get("detected_title") or "").strip(),
            "detected_student": str(parsed.get("detected_student") or "").strip() or fallback["detected_student"],
            "detected_class_period": str(parsed.get("detected_class_period") or "").strip() or fallback["detected_class_period"],
            "source_type": "multi_image" if all_images else "multi_file",
            "pages": pages_meta,
        }

    # Document or mixed files: extract each file in order and stitch cleanly
    texts: list[str] = []
    pages_meta = []
    det_title = ""
    det_student = ""
    det_period = ""
    for idx, (name, _ext, content) in enumerate(validated, start=1):
        res = extract_essay_from_upload(db, name, content)
        chunk = str(res.get("text") or "").strip()
        if chunk:
            texts.append(chunk)
        if not det_title and res.get("detected_title"):
            det_title = str(res["detected_title"])
        if not det_student and res.get("detected_student"):
            det_student = str(res["detected_student"])
        if not det_period and res.get("detected_class_period"):
            det_period = str(res["detected_class_period"])
        pages_meta.append(
            {
                "index": idx,
                "filename": name,
                "word_count": res.get("word_count", 0),
                "source_type": res.get("source_type", "document"),
            }
        )

    combined_text = "\n\n".join(texts).strip()
    if not combined_text:
        raise ValueError("Could not extract any text from uploaded files.")
    return {
        "filename": f"{validated[0][0]} (+{len(validated) - 1} more)",
        "filenames": [name for name, _, _ in validated],
        "page_count": len(validated),
        "text": combined_text,
        "word_count": len(combined_text.split()),
        "detected_title": det_title,
        "detected_student": det_student,
        "detected_class_period": det_period,
        "source_type": "multi_file",
        "pages": pages_meta,
    }


def extract_rubric_from_upload(db: Session, filename: str, content: bytes) -> dict[str, Any]:
    """Extract structured rubric criteria and point scales from .docx, .txt, .md, .pdf, or images."""
    lower = (filename or "rubric.txt").lower().strip()
    ext = Path(lower).suffix
    prompt = (
        "Extract the complete grading rubric cleanly. Return ONLY valid JSON: "
        '{"name": str, "rubric_type": "Expository"|"Argumentative"|"Narrative"|"Literary Analysis"|"Research"|"Custom", '
        '"scoring_mode": "points"|"percentage", "grade_level": str, "description": str, '
        '"criteria": [{"name": str, "max_points": number, "weight": number, "description": str, "levels": [{"label": str, "points": number, "description": str}]}]}.'
    )
    if ext in {".docx", ".txt", ".md"}:
        doc_text = _extract_docx_structured_text(content) if ext == ".docx" else extract_text_from_upload(filename, content)
        try:
            raw, _ = generate_text(db, prompt, f"Rubric Content:\n{doc_text[:20000]}", temperature=0.1)
            parsed = _extract_json_block(raw)
        except Exception:
            parsed = None
        if not parsed:
            # Simple heuristic table fallback if offline
            lines = [ln.strip() for ln in doc_text.splitlines() if ln.strip()]
            criteria = []
            for ln in lines:
                m = re.match(r"^([A-Za-z &/]{3,40})(?:\s*[:|\-]\s*|\s+)(\d{1,3})\s*(?:pts?|points)?", ln, re.IGNORECASE)
                if m:
                    criteria.append({"name": m.group(1).strip().upper(), "max_points": float(m.group(2)), "description": ln})
            if not criteria:
                criteria = [
                    {"name": "IDEAS & CLAIM", "max_points": 40, "description": "Thesis focus and support"},
                    {"name": "ORGANIZATION", "max_points": 30, "description": "Structure and transitions"},
                    {"name": "STYLE & CONVENTIONS", "max_points": 30, "description": "Diction, fluency, and mechanics"},
                ]
            cleaned, total_pts = _normalize_criteria(criteria, "points")
            return {
                "name": Path(filename).stem.replace("_", " ").title(),
                "rubric_type": "Custom",
                "scoring_mode": "points",
                "total_points": total_pts,
                "grade_level": "Middle School (6-8)",
                "description": "Extracted from uploaded document.",
                "criteria": cleaned,
            }
    elif ext in MIME_BY_EXT:
        raw, _ = generate_multimodal_text(db, prompt, "Extract all criteria, max points, and level descriptors.", MIME_BY_EXT[ext], content)
        parsed = _extract_json_block(raw)
    else:
        raise ValueError("Unsupported rubric file type. Upload .docx, .txt, .md, .pdf, or image.")

    if not parsed or not isinstance(parsed.get("criteria"), list):
        raise ValueError("Could not detect rubric criteria in the uploaded file.")
    scoring_mode = "percentage" if str(parsed.get("scoring_mode") or "").lower() == "percentage" else "points"
    rubric_type = str(parsed.get("rubric_type") or "Custom").strip()
    if rubric_type not in RUBRIC_TYPES:
        rubric_type = "Custom"
    cleaned, total_pts = _normalize_criteria(parsed["criteria"], scoring_mode)
    return {
        "name": str(parsed.get("name") or Path(filename).stem).strip(),
        "rubric_type": rubric_type,
        "scoring_mode": scoring_mode,
        "total_points": total_pts,
        "grade_level": str(parsed.get("grade_level") or "Middle School (6-8)").strip(),
        "description": str(parsed.get("description") or "").strip(),
        "criteria": cleaned,
    }


def serialize_rubric(r: InkwellRubric) -> dict[str, Any]:
    return {
        "id": r.id,
        "name": r.name,
        "rubric_type": r.rubric_type,
        "scoring_mode": r.scoring_mode,
        "total_points": r.total_points,
        "grade_level": r.grade_level,
        "description": r.description,
        "criteria": json.loads(r.criteria_json or "[]"),
        "is_builtin": bool(r.is_builtin),
        "created_at": r.created_at.isoformat() if r.created_at else "",
    }


def _heuristic_essay_grade(rubric: InkwellRubric, essay_text: str, stylo: dict[str, Any]) -> dict[str, Any]:
    criteria = json.loads(rubric.criteria_json or "[]")
    words = stylo["word_count"]
    sent_std = stylo["sentence_length_std"]
    vocab = stylo["vocab_diversity"]
    paragraphs = [p for p in essay_text.split("\n") if len(p.strip()) > 20]
    has_concession = any(w in essay_text.lower() for w in ("although", "however", "despite", "while ", "admittedly"))
    has_evidence = any(w in essay_text.lower() for w in ("because", "for example", "evidence", "when ", "data", '"'))

    criteria_scores = []
    for c in criteria:
        cname = str(c.get("name", "Criterion"))
        max_pts = float(c.get("max_points") or 20.0)
        upper = cname.upper()
        ratio = 0.78
        fb = "Solid baseline performance; expand concrete examples."
        if any(tok in upper for tok in ("IDEA", "CLAIM", "THESIS", "EVIDENCE", "READING")):
            ratio = 0.88 if (words >= 120 and has_evidence and has_concession) else 0.78 if words >= 70 else 0.62
            fb = "Clear claim paired with causal reasoning." if ratio >= 0.85 else "Tighten causal warrants linking concrete details directly to thesis."
        elif any(tok in upper for tok in ("ORG", "FLOW", "COHER")):
            ratio = 0.88 if len(paragraphs) >= 3 else 0.74
            fb = "Logical multi-paragraph arc." if len(paragraphs) >= 3 else "Break body points into distinct unified paragraphs."
        elif "FLUEN" in upper:
            ratio = 0.90 if sent_std >= 5.0 else 0.74
            fb = f"Sentence length std dev = {sent_std} words ({stylo['burstiness_label']})."
        elif "WORD" in upper or "STYLE" in upper:
            ratio = 0.88 if vocab >= 0.55 else 0.76
            fb = f"Lexical variety index {vocab}; favor strong active verbs."
        elif "FORMAT" in upper:
            ratio = 0.85 if words >= 100 else 0.65
            fb = f"Draft length is {words} words; verify citations and layout manually."
        else:
            ratio = 0.86 if words >= 60 else 0.70
            fb = "Clean mechanics overall; verify consistent verb tense."

        pts = round(max_pts * ratio, 1)
        criteria_scores.append({
            "name": cname,
            "weight": float(c.get("weight") or 0.0),
            "max_points": max_pts,
            "score": pts,
            "level_label": _closest_level_label(pts, max_pts, c.get("levels") or []),
            "feedback": fb,
        })

    earned = round(sum(x["score"] for x in criteria_scores), 1)
    max_total = round(sum(x["max_points"] for x in criteria_scores) or 100.0, 1)
    overall = round((earned / max_total) * 100.0, 1)
    first_sentence = re.split(r"[.!?]", essay_text.strip())[0][:110] if essay_text.strip() else "Opening claim"

    return {
        "overall_score": overall,
        "earned_points": earned,
        "max_points": max_total,
        "letter_grade": _letter_from_score(overall),
        "summary": f"Evaluated {words} words across {len(criteria_scores)} rubric traits ({overall}% · {_letter_from_score(overall)}).",
        "criteria_scores": criteria_scores,
        "strengths": [
            f"Vocabulary diversity ({vocab}) supports clear topic control." if vocab >= 0.5 else "Focused central subject.",
            "Concessive framing strengthens credibility." if has_concession else "Direct declarative phrasing.",
        ],
        "improvements": [
            "Anchor every paragraph claim with a concrete quote or empirical detail followed by a 2-sentence warrant.",
            "Vary opening clause lengths so key claims land emphatically.",
        ],
        "line_edits": [
            {
                "original": first_sentence,
                "suggestion": f"{first_sentence} — sharpened with explicit causal stakes ('because...').",
                "reason": "Transitions & thesis clarity",
            }
        ],
        "sample_rewrite": "Although competing constraints complicate rollout, targeted interventions alter outcomes immediately because they reduce peak vulnerability before systems overload.",
        "ai_check": _heuristic_ai_check(essay_text, stylo),
        "model_used": "offline-inkwell-rubric",
    }


def grade_essay(db: Session, payload: dict[str, Any]) -> InkwellSubmission:
    """Grade an essay against a selected Inkwell rubric using AI + objective stylometrics + AI usage check."""
    rubric = db.get(InkwellRubric, payload.get("rubric_id") or "expository")
    if not rubric:
        raise ValueError(f"Unknown rubric '{payload.get('rubric_id')}'")

    essay_text = str(payload.get("essay_text") or "").strip()
    if len(essay_text) < 15:
        raise ValueError("Please enter at least 15 characters of essay text to grade.")

    assignment_id = payload.get("assignment_id")
    assignment_name = str(payload.get("assignment_name") or "").strip()
    class_period = str(payload.get("class_period") or "").strip()
    grade_level = str(payload.get("grade_level") or rubric.grade_level or "Middle School (6-8)").strip()
    prompt_text = str(payload.get("prompt_text") or "").strip()

    if assignment_id:
        asgn = db.get(InkwellAssignment, int(assignment_id))
        if asgn:
            assignment_name = assignment_name or asgn.name
            class_period = class_period or asgn.class_period
            grade_level = str(payload.get("grade_level") or asgn.grade_level or grade_level)
            prompt_text = prompt_text or asgn.prompt_text

    stylo = compute_stylometrics(essay_text, grade_level)
    criteria = json.loads(rubric.criteria_json or "[]")
    graded: Optional[dict[str, Any]] = None

    cfg = get_ai_config(db, include_secret=True)
    # Use LLM unless caller explicitly requests offline heuristic or AI isn't reachable
    try:
        criteria_spec = json.dumps(
            [{"name": c["name"], "max_points": c["max_points"], "description": c.get("description", "")} for c in criteria]
        )
        system_prompt = (
            f"You are an experienced {grade_level} writing instructor grading an essay carefully. Return ONLY valid JSON: "
            '{"summary": str, "criteria_scores": [{"name": str, "score": number, "feedback": str}], '
            '"strengths": [str], "improvements": [str], "line_edits": [{"original": str, "suggestion": str, "reason": str}], '
            '"sample_rewrite": str, "ai_check": {"score": 0-100, "risk_level": "Low"|"Moderate"|"Elevated"|"High", '
            '"summary": str, "signals": [str], "flagged_excerpts": [str], "verification_questions": [str]}}.'
        )
        user_prompt = (
            f"Rubric: {rubric.name} ({rubric.total_points} pts)\nCriteria JSON: {criteria_spec}\n"
            f"Local Stylometric Signals: {json.dumps(stylo)}\n"
            f"Prompt: {prompt_text or 'General Analytical Essay'}\nWord Count: {stylo['word_count']}\n\n"
            f"Essay:\n{essay_text[:12000]}"
        )
        if payload.get("force_local"):
            raw, model_used = _call_ollama_chat(cfg["ollama_url"], cfg["ollama_model"], system_prompt, user_prompt, temperature=0.2)
        else:
            raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.2)
        parsed = _extract_json_block(raw)
        if parsed and isinstance(parsed.get("criteria_scores"), list):
            by_name = {str(x.get("name", "")).upper(): x for x in parsed["criteria_scores"] if isinstance(x, dict)}
            mapped_scores = []
            for idx, c in enumerate(criteria):
                cname = str(c["name"])
                max_pts = float(c.get("max_points") or 20.0)
                match = by_name.get(cname.upper())
                if match is None and idx < len(parsed["criteria_scores"]) and isinstance(parsed["criteria_scores"][idx], dict):
                    match = parsed["criteria_scores"][idx]
                match = match or {}
                try:
                    raw_s = float(match.get("score", max_pts * 0.8))
                except (TypeError, ValueError):
                    raw_s = max_pts * 0.8
                if rubric.scoring_mode == "points" and raw_s > max_pts and max_pts < 100:
                    raw_s = (raw_s / 100.0) * max_pts
                pts = round(max(0.0, min(max_pts, raw_s)), 1)
                mapped_scores.append({
                    "name": cname,
                    "weight": float(c.get("weight") or 0.0),
                    "max_points": max_pts,
                    "score": pts,
                    "level_label": _closest_level_label(pts, max_pts, c.get("levels") or []),
                    "feedback": str(match.get("feedback") or "Evaluated against rubric.").strip(),
                })
            earned = round(sum(x["score"] for x in mapped_scores), 1)
            max_total = round(sum(x["max_points"] for x in mapped_scores) or 100.0, 1)
            overall = round((earned / max_total) * 100.0, 1)
            graded = {
                "overall_score": overall,
                "earned_points": earned,
                "max_points": max_total,
                "letter_grade": _letter_from_score(overall),
                "summary": str(parsed.get("summary") or f"Graded ({overall}%)."),
                "criteria_scores": mapped_scores,
                "strengths": _str_list(parsed.get("strengths"), 4),
                "improvements": _str_list(parsed.get("improvements"), 4),
                "line_edits": [le for le in (parsed.get("line_edits") or [])[:5] if isinstance(le, dict) and le.get("original") and le.get("suggestion")],
                "sample_rewrite": str(parsed.get("sample_rewrite") or ""),
                "ai_check": _merge_llm_ai_check(parsed.get("ai_check"), essay_text, stylo),
                "model_used": model_used,
            }
    except Exception:
        graded = None

    if graded is None:
        graded = _heuristic_essay_grade(rubric, essay_text, stylo)

    ai_check = graded["ai_check"]
    sub = InkwellSubmission(
        title=str(payload.get("title") or "Untitled Essay").strip(),
        student_name=str(payload.get("student_name") or "").strip(),
        class_period=class_period,
        assignment_id=int(assignment_id) if assignment_id else None,
        assignment_name=assignment_name,
        grade_level=grade_level,
        rubric_id=rubric.id,
        rubric_name=rubric.name,
        prompt_text=prompt_text,
        essay_text=essay_text,
        word_count=int(stylo["word_count"]),
        overall_score=graded["overall_score"],
        earned_points=graded["earned_points"],
        max_points=graded["max_points"],
        scoring_mode=rubric.scoring_mode,
        letter_grade=graded["letter_grade"],
        summary=graded["summary"],
        criteria_scores_json=json.dumps(graded["criteria_scores"]),
        strengths_json=json.dumps(graded["strengths"]),
        improvements_json=json.dumps(graded["improvements"]),
        line_edits_json=json.dumps(graded["line_edits"]),
        sample_rewrite=graded["sample_rewrite"],
        ai_risk_level=ai_check["risk_level"],
        ai_risk_score=float(ai_check["score"]),
        ai_check_json=json.dumps(ai_check),
        dual_judge_json="{}",
        canvas_student_id=str(payload.get("canvas_student_id") or "").strip(),
        parent_submission_id=payload.get("parent_submission_id"),
        model_used=graded["model_used"],
    )
    db.add(sub)
    db.commit()
    db.refresh(sub)
    return sub


def _parse_dual_judge_normalized(raw_json: str) -> Optional[dict[str, Any]]:
    try:
        parsed = json.loads(raw_json or "{}")
    except Exception:
        return None
    if not isinstance(parsed, dict) or not parsed:
        return None
    if "criteria_diffs" in parsed:
        return parsed
    # Backwards-compat normalization for earlier CogWorks simple diffs format
    if "diffs" in parsed and isinstance(parsed["diffs"], list):
        diffs_out = []
        for d in parsed["diffs"]:
            max_p = max(1.0, float(d.get("max_points", 20.0)))
            ls = float(d.get("judge_a_score", 0.0))
            cs = float(d.get("judge_b_score", 0.0))
            dp = round(float(d.get("diff_pct", abs(ls - cs) / max_p * 100.0)), 1)
            diffs_out.append({
                "name": d.get("name", ""),
                "max_points": max_p,
                "local_score": ls,
                "cloud_score": cs,
                "diff_pct": dp,
                "flagged": dp > 10.0,
                "local_feedback": "",
                "cloud_feedback": "",
            })
        flagged_cnt = sum(1 for x in diffs_out if x["flagged"])
        return {
            "local_model": parsed.get("judge_a", "local"),
            "cloud_model": parsed.get("judge_b", "comparator"),
            "local_overall_pct": 80.0,
            "cloud_overall_pct": 80.0,
            "overall_diff_pct": 0.0,
            "needs_review": flagged_cnt > 0,
            "flagged_count": flagged_cnt,
            "criteria_diffs": diffs_out,
            "generated_at": datetime.now(timezone.utc).isoformat(),
        }
    return None


def serialize_submission(s: InkwellSubmission, include_text: bool = True) -> dict[str, Any]:
    dj = _parse_dual_judge_normalized(s.dual_judge_json)
    out: dict[str, Any] = {
        "id": s.id,
        "title": s.title,
        "student_name": s.student_name,
        "class_period": s.class_period,
        "assignment_id": s.assignment_id,
        "assignment_name": s.assignment_name,
        "grade_level": s.grade_level,
        "rubric_id": s.rubric_id,
        "rubric_name": s.rubric_name,
        "word_count": s.word_count,
        "overall_score": s.overall_score,
        "earned_points": s.earned_points,
        "max_points": s.max_points,
        "scoring_mode": s.scoring_mode,
        "letter_grade": s.letter_grade,
        "summary": s.summary,
        "ai_risk_level": s.ai_risk_level,
        "ai_risk_score": s.ai_risk_score,
        "is_reviewed": bool(s.is_reviewed),
        "teacher_notes": s.teacher_notes,
        "canvas_student_id": s.canvas_student_id,
        "parent_submission_id": s.parent_submission_id,
        "dual_judge_flagged": bool(dj and dj.get("needs_review")),
        "model_used": s.model_used,
        "created_at": s.created_at.isoformat() if s.created_at else "",
    }
    if include_text:
        ai_obj = None
        try:
            raw_ai = json.loads(s.ai_check_json or "{}")
            if isinstance(raw_ai, dict) and raw_ai:
                ai_obj = raw_ai
        except Exception:
            ai_obj = None
        out.update({
            "prompt_text": s.prompt_text,
            "essay_text": s.essay_text,
            "criteria_scores": json.loads(s.criteria_scores_json or "[]"),
            "strengths": json.loads(s.strengths_json or "[]"),
            "improvements": json.loads(s.improvements_json or "[]"),
            "line_edits": json.loads(s.line_edits_json or "[]"),
            "sample_rewrite": s.sample_rewrite,
            "ai_check": ai_obj,
            "dual_judge": dj,
        })
    return out


def override_submission_scores(db: Session, submission_id: int, criteria_scores: list[dict[str, Any]]) -> InkwellSubmission:
    sub = db.get(InkwellSubmission, submission_id)
    if not sub:
        raise ValueError(f"Submission {submission_id} not found")
    rubric = db.get(InkwellRubric, sub.rubric_id)
    levels_map: dict[str, list[dict[str, Any]]] = {}
    if rubric:
        for c in json.loads(rubric.criteria_json or "[]"):
            levels_map[str(c.get("name", "")).lower()] = c.get("levels") or []

    normalized = []
    for cs in criteria_scores:
        max_pts = max(1.0, float(cs.get("max_points", 20.0)))
        sc = round(max(0.0, min(max_pts, float(cs.get("score", 0.0)))), 1)
        lvls = levels_map.get(str(cs.get("name", "")).lower(), [])
        normalized.append({
            "name": cs.get("name", ""),
            "weight": float(cs.get("weight", 0.0)),
            "max_points": max_pts,
            "score": sc,
            "level_label": _closest_level_label(sc, max_pts, lvls) if lvls else str(cs.get("level_label", "")),
            "feedback": str(cs.get("feedback", "")),
        })

    earned = round(sum(c["score"] for c in normalized), 1)
    max_total = round(sum(c["max_points"] for c in normalized) or sub.max_points or 100.0, 1)
    overall = round((earned / max_total) * 100.0, 1)
    sub.criteria_scores_json = json.dumps(normalized)
    sub.earned_points = earned
    sub.max_points = max_total
    sub.overall_score = overall
    sub.letter_grade = _letter_from_score(overall)
    sub.is_reviewed = True
    db.commit()
    db.refresh(sub)
    return sub


def run_dual_judge_calibration(db: Session, submission_id: int) -> InkwellSubmission:
    """Compare Local LLM vs Cloud Gemini (or heuristic comparator) and flag >10% criterion divergence."""
    sub = db.get(InkwellSubmission, submission_id)
    if not sub:
        raise ValueError(f"Submission {submission_id} not found")
    rubric = db.get(InkwellRubric, sub.rubric_id)
    criteria = json.loads(rubric.criteria_json or "[]") if rubric else []
    primary_scores = json.loads(sub.criteria_scores_json or "[]")
    stylo = compute_stylometrics(sub.essay_text, sub.grade_level)
    cfg = get_ai_config(db, include_secret=True)

    primary_by_name = {str(c.get("name", "")).lower(): c for c in primary_scores}
    local_map: dict[str, dict[str, Any]] = {}
    cloud_map: dict[str, dict[str, Any]] = {}
    local_model = cfg["ollama_model"]
    cloud_model = "heuristic-baseline"

    is_primary_local = "ollama" in (sub.model_used or "").lower() or (sub.model_used or "").startswith("local:")
    if is_primary_local:
        local_map = primary_by_name
        local_model = sub.model_used
    elif (sub.model_used or "").startswith("gemini"):
        cloud_map = primary_by_name
        cloud_model = sub.model_used

    if not cloud_map and cfg.get("has_gemini_key"):
        try:
            criteria_spec = json.dumps([{"name": c["name"], "max_points": c["max_points"]} for c in criteria])
            raw, g_model = _call_gemini_generate(
                cfg["gemini_api_key"],
                cfg["gemini_model"],
                'Calibrate each criterion strictly in JSON: {"criteria_scores": [{"name": str, "score": number, "feedback": str}]}',
                f"Criteria: {criteria_spec}\nEssay:\n{sub.essay_text[:6000]}",
                temperature=0.15,
            )
            parsed = _extract_json_block(raw)
            if parsed and isinstance(parsed.get("criteria_scores"), list):
                cloud_model = g_model
                cloud_map = {str(x.get("name", "")).lower(): x for x in parsed["criteria_scores"] if isinstance(x, dict)}
        except Exception:
            pass

    if not local_map:
        try:
            criteria_spec = json.dumps([{"name": c["name"], "max_points": c["max_points"]} for c in criteria])
            raw, o_model = _call_ollama_chat(
                cfg["ollama_url"],
                cfg["ollama_model"],
                'Calibrate each criterion strictly in JSON: {"criteria_scores": [{"name": str, "score": number, "feedback": str}]}',
                f"Criteria: {criteria_spec}\nEssay:\n{sub.essay_text[:6000]}",
                temperature=0.15,
                timeout=35,
            )
            parsed = _extract_json_block(raw)
            if parsed and isinstance(parsed.get("criteria_scores"), list):
                local_model = o_model
                local_map = {str(x.get("name", "")).lower(): x for x in parsed["criteria_scores"] if isinstance(x, dict)}
        except Exception:
            pass

    if not local_map:
        local_map = primary_by_name
        local_model = sub.model_used or "primary-judge"
    if not cloud_map and rubric:
        heur = _heuristic_essay_grade(rubric, sub.essay_text, stylo)
        cloud_map = {str(x["name"]).lower(): x for x in heur["criteria_scores"]}

    criteria_diffs: list[dict[str, Any]] = []
    local_earned = 0.0
    cloud_earned = 0.0
    max_total = 0.0

    for c in criteria or primary_scores:
        cname = str(c["name"])
        key = cname.lower()
        max_pts = max(1.0, float(c.get("max_points", 20.0)))
        lc = local_map.get(key) or primary_by_name.get(key) or {"score": max_pts * 0.8, "feedback": ""}
        cc = cloud_map.get(key) or lc

        l_sc = round(max(0.0, min(max_pts, float(lc.get("score") or 0.0))), 1)
        c_sc = round(max(0.0, min(max_pts, float(cc.get("score") or 0.0))), 1)
        l_pct = (l_sc / max_pts) * 100.0
        c_pct = (c_sc / max_pts) * 100.0
        diff_pct = round(abs(l_pct - c_pct), 1)
        local_earned += l_sc
        cloud_earned += c_sc
        max_total += max_pts

        criteria_diffs.append({
            "name": cname,
            "max_points": max_pts,
            "local_score": l_sc,
            "cloud_score": c_sc,
            "diff_pct": diff_pct,
            "flagged": diff_pct > 10.0,
            "local_feedback": str(lc.get("feedback") or "").strip(),
            "cloud_feedback": str(cc.get("feedback") or "").strip(),
        })

    max_total = max_total or 100.0
    local_overall_pct = round((local_earned / max_total) * 100.0, 1)
    cloud_overall_pct = round((cloud_earned / max_total) * 100.0, 1)
    overall_diff_pct = round(abs(local_overall_pct - cloud_overall_pct), 1)
    flagged_count = sum(1 for d in criteria_diffs if d["flagged"])

    report = {
        "local_model": local_model,
        "cloud_model": cloud_model,
        "local_overall_pct": local_overall_pct,
        "cloud_overall_pct": cloud_overall_pct,
        "overall_diff_pct": overall_diff_pct,
        "needs_review": flagged_count > 0 or overall_diff_pct > 10.0,
        "flagged_count": flagged_count,
        "criteria_diffs": criteria_diffs,
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }
    sub.dual_judge_json = json.dumps(report)
    db.commit()
    db.refresh(sub)
    return sub


def _categorize_line_edit(reason: str, original: str = "", suggestion: str = "") -> str:
    hay = f"{reason} {original} {suggestion}".lower()
    for cat, _color, _sugg, keywords in _ERROR_CATEGORY_META:
        if any(kw in hay for kw in keywords):
            return cat
    return "Word Choice & Clarity"


def _query_scoped_submissions(
    db: Session,
    scope: str,
    assignment_id: Optional[int],
    class_period: Optional[str],
    student_name: Optional[str],
) -> tuple[list[InkwellSubmission], str, list[str], list[str]]:
    all_rows = db.scalars(select(InkwellSubmission).order_by(InkwellSubmission.created_at.asc(), InkwellSubmission.id.asc())).all()
    periods = sorted({(r.class_period or "").strip() for r in all_rows if (r.class_period or "").strip()})
    students = sorted({(r.student_name or "").strip() for r in all_rows if (r.student_name or "").strip()})

    clean_scope = scope if scope in {"assignment", "class", "student"} else "class"
    clean_period = (class_period or "").strip().lower()
    clean_student = (student_name or "").strip().lower()

    if clean_scope == "student":
        if not clean_student:
            return [], "No Student Selected", periods, students
        matched = [r for r in all_rows if (r.student_name or "").strip().lower() == clean_student]
        return matched, matched[0].student_name if matched else student_name or "", periods, students

    if clean_scope == "assignment" and assignment_id is not None:
        asgn = db.get(InkwellAssignment, assignment_id)
        label = asgn.name if asgn else f"Assignment #{assignment_id}"
        matched = [r for r in all_rows if r.assignment_id == assignment_id]
        if clean_period:
            matched = [r for r in matched if (r.class_period or "").strip().lower() == clean_period]
            label = f"{label} · {class_period}"
        return matched, label, periods, students

    if clean_period:
        matched = [r for r in all_rows if (r.class_period or "").strip().lower() == clean_period]
        return matched, class_period or "Class Period", periods, students
    return all_rows, "All Submissions & Periods", periods, students


def get_class_insights(
    db: Session,
    scope: str = "class",
    assignment_id: Optional[int] = None,
    class_period: Optional[str] = None,
    student_name: Optional[str] = None,
) -> dict[str, Any]:
    """Full scoped cohort insights with 10-bucket distribution, 6-category error taxonomy & dual-judge bias."""
    subs, scope_label, periods, students = _query_scoped_submissions(db, scope, assignment_id, class_period, student_name)
    n = len(subs)
    if n == 0:
        return {
            "scope": scope,
            "scope_label": scope_label,
            "rubric_name": "",
            "scoring_mode": "points",
            "max_points": 100.0,
            "submission_count": 0,
            "avg_score": None,
            "avg_earned_points": None,
            "bottom25_avg": None,
            "top25_avg": None,
            "ai_flagged_count": 0,
            "weakest_criterion": "",
            "weakest_criterion_pct": None,
            "criteria_averages": [],
            "grade_distribution": {"A": 0, "B": 0, "C": 0, "D/F": 0},
            "distribution": [{"label": f"{b*10}-{b*10+10}%", "min_pct": b * 10.0, "max_pct": (b + 1) * 10.0, "count": 0, "zone": "middle"} for b in range(10)],
            "rubric_breakdown": [],
            "error_breakdown": [],
            "timeline": [],
            "dual_judge_rollup": None,
            "available_periods": periods,
            "available_students": students,
        }

    scores = sorted(float(s.overall_score) for s in subs)
    k = max(1, math.ceil(n * 0.25))
    bottom25_avg = round(sum(scores[:k]) / k, 1)
    top25_avg = round(sum(scores[-k:]) / k, 1)
    bottom_cut = scores[:k][-1]
    top_cut = scores[-k:][0]

    avg_score = round(sum(scores) / n, 1)
    avg_earned = round(sum(float(s.earned_points or 0.0) for s in subs) / n, 1)
    max_pts = float(subs[0].max_points or 100.0)
    rubric_names = {s.rubric_name for s in subs if s.rubric_name}
    rubric_name = next(iter(rubric_names)) if len(rubric_names) == 1 else f"{len(rubric_names)} Rubrics"
    ai_flagged = sum(1 for s in subs if s.ai_risk_level in {"Elevated", "High"})

    grade_dist = {"A": 0, "B": 0, "C": 0, "D/F": 0}
    buckets = [0] * 10
    for sc in scores:
        buckets[min(9, max(0, int(sc // 10)))] += 1
        if sc >= 90:
            grade_dist["A"] += 1
        elif sc >= 80:
            grade_dist["B"] += 1
        elif sc >= 70:
            grade_dist["C"] += 1
        else:
            grade_dist["D/F"] += 1

    distribution = []
    for b in range(10):
        low = b * 10.0
        mid = low + 5.0
        zone = "middle"
        if n >= 2:
            if mid <= bottom_cut:
                zone = "bottom25"
            elif mid >= top_cut:
                zone = "top25"
        distribution.append({"label": f"{b*10}-{b*10+10}%", "min_pct": low, "max_pct": low + 10.0, "count": buckets[b], "zone": zone})

    crit_acc: dict[str, dict[str, Any]] = {}
    err_acc: dict[str, list[dict[str, str]]] = {}
    dj_records: list[dict[str, Any]] = []
    timeline = []

    for s in subs:
        dj = _parse_dual_judge_normalized(s.dual_judge_json)
        if dj:
            dj_records.append(dj)
        timeline.append({
            "id": s.id,
            "date": s.created_at.isoformat() if s.created_at else "",
            "title": s.title,
            "assignment_name": s.assignment_name,
            "overall_score": float(s.overall_score),
            "letter_grade": s.letter_grade,
        })
        for cs in json.loads(s.criteria_scores_json or "[]"):
            if not isinstance(cs, dict) or not cs.get("name"):
                continue
            cname = str(cs["name"])
            bkt = crit_acc.setdefault(cname, {"scores": [], "max_points": [], "feedbacks": []})
            bkt["scores"].append(float(cs.get("score") or 0.0))
            bkt["max_points"].append(float(cs.get("max_points") or 100.0))
            if cs.get("feedback") and len(bkt["feedbacks"]) < 2:
                bkt["feedbacks"].append(str(cs["feedback"]))

        who = (s.student_name or "").strip() or s.title
        for ed in json.loads(s.line_edits_json or "[]"):
            if not isinstance(ed, dict) or not ed.get("original") or not ed.get("suggestion"):
                continue
            cat = _categorize_line_edit(str(ed.get("reason", "")), str(ed["original"]), str(ed["suggestion"]))
            err_acc.setdefault(cat, []).append({
                "original": str(ed["original"]),
                "suggestion": str(ed["suggestion"]),
                "reason": str(ed.get("reason", "")),
                "student_name": who,
            })

    rubric_breakdown = []
    for cname, data in crit_acc.items():
        cnt = len(data["scores"])
        ac = round(sum(data["scores"]) / cnt, 1)
        am = round(sum(data["max_points"]) / cnt, 1)
        ap = round((ac / am) * 100.0, 1) if am > 0 else 0.0
        rubric_breakdown.append({
            "name": cname,
            "avg_score": ac,
            "max_points": am,
            "avg_pct": ap,
            "submission_count": cnt,
            "top_feedback": data["feedbacks"][0] if data["feedbacks"] else "",
        })
    rubric_breakdown.sort(key=lambda x: x["avg_pct"])
    weakest = rubric_breakdown[0] if rubric_breakdown else None

    total_edits = max(1, sum(len(v) for v in err_acc.values()))
    meta_lookup = {cat: (col, sugg) for cat, col, sugg, _ in _ERROR_CATEGORY_META}
    error_breakdown = sorted(
        [
            {
                "category": cat,
                "count": len(items),
                "pct": round((len(items) / total_edits) * 100.0, 1),
                "color": meta_lookup.get(cat, ("#6366f1", ""))[0],
                "suggestion": meta_lookup.get(cat, ("#6366f1", "Review recurring pattern with learners."))[1],
                "examples": items[:3],
            }
            for cat, items in err_acc.items()
        ],
        key=lambda x: x["count"],
        reverse=True,
    )

    dual_judge_rollup = None
    if dj_records:
        dc = len(dj_records)
        dflag = sum(1 for d in dj_records if d.get("needs_review"))
        lvals = [float(d.get("local_overall_pct") or 0.0) for d in dj_records]
        cvals = [float(d.get("cloud_overall_pct") or 0.0) for d in dj_records]
        crit_dj: dict[str, dict[str, Any]] = {}
        for d in dj_records:
            for cd in d.get("criteria_diffs") or []:
                mp = max(1.0, float(cd.get("max_points") or 100.0))
                lp = (float(cd.get("local_score") or 0.0) / mp) * 100.0
                cp = (float(cd.get("cloud_score") or 0.0) / mp) * 100.0
                ent = crit_dj.setdefault(str(cd["name"]), {"l": [], "c": [], "abs": [], "flag": 0})
                ent["l"].append(lp)
                ent["c"].append(cp)
                ent["abs"].append(float(cd.get("diff_pct") or abs(lp - cp)))
                if cd.get("flagged"):
                    ent["flag"] += 1
        dual_judge_rollup = {
            "calibrated_count": dc,
            "total_submissions": n,
            "flagged_count": dflag,
            "agreement_rate_pct": round(((dc - dflag) / dc) * 100.0, 1),
            "avg_local_pct": round(sum(lvals) / dc, 1),
            "avg_cloud_pct": round(sum(cvals) / dc, 1),
            "avg_signed_bias_pct": round(sum(l - c for l, c in zip(lvals, cvals)) / dc, 1),
            "avg_abs_diff_pct": round(sum(float(d.get("overall_diff_pct") or 0.0) for d in dj_records) / dc, 1),
            "criteria_bias": sorted(
                [
                    {
                        "name": k,
                        "calibrated_count": len(v["l"]),
                        "avg_local_pct": round(sum(v["l"]) / len(v["l"]), 1),
                        "avg_cloud_pct": round(sum(v["c"]) / len(v["c"]), 1),
                        "avg_signed_bias_pct": round((sum(v["l"]) - sum(v["c"])) / len(v["l"]), 1),
                        "avg_abs_diff_pct": round(sum(v["abs"]) / len(v["abs"]), 1),
                        "flagged_count": v["flag"],
                    }
                    for k, v in crit_dj.items()
                ],
                key=lambda x: x["avg_abs_diff_pct"],
                reverse=True,
            ),
        }

    return {
        "scope": scope,
        "scope_label": scope_label,
        "rubric_name": rubric_name,
        "scoring_mode": subs[0].scoring_mode or "points",
        "max_points": max_pts,
        "submission_count": n,
        "avg_score": avg_score,
        "avg_earned_points": avg_earned,
        "bottom25_avg": bottom25_avg,
        "top25_avg": top25_avg,
        "ai_flagged_count": ai_flagged,
        "weakest_criterion": weakest["name"] if weakest else "",
        "weakest_criterion_pct": weakest["avg_pct"] if weakest else None,
        "criteria_averages": [{"name": r["name"], "avg_pct": r["avg_pct"]} for r in rubric_breakdown],
        "grade_distribution": grade_dist,
        "distribution": distribution,
        "rubric_breakdown": rubric_breakdown,
        "error_breakdown": error_breakdown,
        "timeline": timeline,
        "dual_judge_rollup": dual_judge_rollup,
        "available_periods": periods,
        "available_students": students,
    }


def generate_lesson_plan(
    db: Session,
    scope: str = "class",
    assignment_id: Optional[int] = None,
    class_period: Optional[str] = None,
    student_name: Optional[str] = None,
    focus_criterion: str = "",
    grade_level: str = "Middle School (6-8)",
) -> dict[str, Any]:
    """Generate structured Focus On vs Spend Less Time On mini-lesson coaching plan."""
    insights = get_class_insights(db, scope=scope, assignment_id=assignment_id, class_period=class_period, student_name=student_name)
    rb = insights.get("rubric_breakdown") or []
    weakest = focus_criterion or (rb[0]["name"] if rb else "IDEAS & WARRANTS")
    strongest = rb[-1]["name"] if len(rb) > 1 else "CONVENTIONS"
    scope_lbl = insights["scope_label"] if insights["submission_count"] > 0 else f"{grade_level} Practice"

    try:
        raw, model_used = generate_text(
            db,
            "You are an instructional writing coach. Return ONLY valid JSON: "
            '{"focus_on": [{"topic": str, "summary": str, "bullets": [str]}], "spend_less_time_on": [{"topic": str, "summary": str, "bullets": [str]}]}.',
            f"Scope: {scope_lbl}\nClass Avg: {insights.get('avg_score')}%\n"
            f"Rubric Breakdown: {json.dumps(rb)}\nTop Error Categories: {json.dumps(insights.get('error_breakdown')[:4])}\n"
            f"Primary Priority: {weakest}",
            temperature=0.25,
        )
        parsed = _extract_json_block(raw)
        if parsed and isinstance(parsed.get("focus_on"), list):
            focus_on = parsed["focus_on"][:3]
            spend_less = (parsed.get("spend_less_time_on") or [])[:2]
            md_lines = [f"### Teaching Focus — {scope_lbl}"]
            for f in focus_on:
                md_lines.append(f"- **{f.get('topic')}**: {f.get('summary')}")
            return {
                "scope_label": scope_lbl,
                "focus_criterion": weakest,
                "focus_on": focus_on,
                "spend_less_time_on": spend_less,
                "plan_markdown": "\n".join(md_lines),
                "model_used": model_used,
                "generated_at": datetime.now(timezone.utc).isoformat(),
            }
    except Exception:
        pass

    focus_on = [
        {
            "topic": weakest,
            "summary": f"Dedicate a 20-minute guided revision workshop to {weakest} ({grade_level}), modeling explicit claim-to-evidence warrants before independent draft surgery.",
            "bullets": [
                "Warm-up (10m): Project an anonymous sample missing this trait and diagnose gaps as a class.",
                "Surgery (15m): Co-rewrite one body paragraph live, tightening topic claims and transitions.",
                "Exit Ticket (15m): Learners revise 1 paragraph from their own draft targeting this trait.",
            ],
        }
    ]
    if insights.get("error_breakdown"):
        top_err = insights["error_breakdown"][0]
        focus_on.append({
            "topic": top_err["category"],
            "summary": top_err["suggestion"],
            "bullets": [f"{top_err['count']} line edits ({top_err['pct']}%) flagged across recent drafts."],
        })

    spend_less = [
        {
            "topic": strongest,
            "summary": f"Cohort already scores strongly on {strongest}; shift mini-lesson minutes into deeper analytical revision instead of extra drills here.",
            "bullets": ["Keep quick spot-check expectations on final rubrics without full-class lecture review."],
        }
    ]
    return {
        "scope_label": scope_lbl,
        "focus_criterion": weakest,
        "focus_on": focus_on,
        "spend_less_time_on": spend_less,
        "plan_markdown": f"### Focus on {weakest}\n{focus_on[0]['summary']}",
        "model_used": "offline-template",
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


def probe_credenza_inkwell(credenza_db_path: str = r"c:\stockpicker\backend\stockpicker.db") -> dict[str, Any]:
    path = Path(credenza_db_path)
    if not path.is_file():
        return {"available": False, "rubrics": 0, "assignments": 0, "submissions": 0}
    try:
        conn = sqlite3.connect(f"file:{path.as_posix()}?mode=ro", uri=True)
        rubrics = int(conn.execute("SELECT COUNT(*) FROM essay_rubrics").fetchone()[0])
        assignments = int(conn.execute("SELECT COUNT(*) FROM essay_assignments").fetchone()[0])
        submissions = int(conn.execute("SELECT COUNT(*) FROM essay_submissions").fetchone()[0])
        conn.close()
        return {"available": True, "rubrics": rubrics, "assignments": assignments, "submissions": submissions}
    except Exception:
        return {"available": False, "rubrics": 0, "assignments": 0, "submissions": 0}


def import_from_credenza(db: Session, credenza_db_path: str = r"c:\stockpicker\backend\stockpicker.db") -> dict[str, int]:
    """Non-destructive read-only import of Rubrics, Assignments, and Submissions (including AI Usage Odds & Dual-Judge) from Credenza."""
    path = Path(credenza_db_path)
    if not path.is_file():
        raise FileNotFoundError(f"Credenza database not found at {credenza_db_path}")

    conn = sqlite3.connect(f"file:{path.as_posix()}?mode=ro", uri=True)
    conn.row_factory = sqlite3.Row
    try:
        rubrics_imported = 0
        assignments_imported = 0
        submissions_imported = 0

        for row in conn.execute("SELECT * FROM essay_rubrics").fetchall():
            rid = str(row["id"])
            if not db.get(InkwellRubric, rid):
                db.add(
                    InkwellRubric(
                        id=rid,
                        name=str(row["name"]),
                        rubric_type=str(row["rubric_type"] or "Custom"),
                        scoring_mode=str(row["scoring_mode"] or "points"),
                        total_points=float(row["total_points"] or 100.0),
                        grade_level=str(row["grade_level"] or "Middle School (6-8)"),
                        description=str(row["description"] or ""),
                        criteria_json=str(row["criteria_json"] or "[]"),
                        is_builtin=bool(row["is_builtin"]),
                    )
                )
                rubrics_imported += 1
        db.commit()

        existing_asgns = {a.name: a for a in db.scalars(select(InkwellAssignment)).all()}
        asgn_id_map: dict[int, int] = {}
        for row in conn.execute("SELECT * FROM essay_assignments").fetchall():
            old_id = int(row["id"])
            name = str(row["name"])
            if name in existing_asgns:
                asgn_id_map[old_id] = existing_asgns[name].id
            else:
                new_a = InkwellAssignment(
                    name=name,
                    rubric_id=str(row["rubric_id"] if db.get(InkwellRubric, str(row["rubric_id"])) else "expository"),
                    grade_level=str(row["grade_level"] or "Middle School (6-8)"),
                    class_period=str(row["class_period"] or ""),
                    due_date=str(row["due_date"] or ""),
                    prompt_text=str(row["prompt_text"] or ""),
                    is_archived=bool(row["is_archived"]) if "is_archived" in row.keys() else False,
                )
                db.add(new_a)
                db.flush()
                asgn_id_map[old_id] = new_a.id
                existing_asgns[name] = new_a
                assignments_imported += 1
        db.commit()

        existing_by_sig = {
            (s.title, s.student_name, s.word_count): s
            for s in db.scalars(select(InkwellSubmission)).all()
        }
        for row in conn.execute("SELECT * FROM essay_submissions").fetchall():
            keys = set(row.keys())
            sig = (str(row["title"]), str(row["student_name"] or ""), int(row["word_count"] or 0))
            old_aid = row["assignment_id"] if "assignment_id" in keys else None
            mapped_aid = asgn_id_map.get(int(old_aid)) if old_aid else None
            cid = str(row["canvas_student_id"] or "") if "canvas_student_id" in keys else ""
            pid = row["parent_submission_id"] if "parent_submission_id" in keys else None

            if sig in existing_by_sig:
                existing = existing_by_sig[sig]
                # Backfill any missing metadata cleanly on already-imported records
                if not existing.canvas_student_id and cid:
                    existing.canvas_student_id = cid
                if existing.assignment_id is None and mapped_aid is not None:
                    existing.assignment_id = mapped_aid
                if (existing.dual_judge_json in ("", "{}")) and "dual_judge_json" in keys and row["dual_judge_json"]:
                    existing.dual_judge_json = str(row["dual_judge_json"])
                if (existing.ai_check_json in ("", "{}")) and "ai_check_json" in keys and row["ai_check_json"]:
                    existing.ai_check_json = str(row["ai_check_json"])
                continue

            sub = InkwellSubmission(
                title=str(row["title"] or "Imported Essay"),
                student_name=str(row["student_name"] or ""),
                class_period=str(row["class_period"] or "") if "class_period" in keys else "",
                assignment_id=mapped_aid,
                assignment_name=str(row["assignment_name"] or "") if "assignment_name" in keys else "",
                grade_level=str(row["grade_level"] or "Middle School (6-8)"),
                rubric_id=str(row["rubric_id"] or "expository"),
                rubric_name=str(row["rubric_name"] or ""),
                prompt_text=str(row["prompt_text"] or ""),
                essay_text=str(row["essay_text"] or ""),
                word_count=int(row["word_count"] or 0),
                overall_score=float(row["overall_score"] or 0.0),
                earned_points=float(row["earned_points"] or 0.0),
                max_points=float(row["max_points"] or 100.0),
                scoring_mode=str(row["scoring_mode"] or "points"),
                letter_grade=str(row["letter_grade"] or "C"),
                summary=str(row["summary"] or ""),
                criteria_scores_json=str(row["criteria_scores_json"] or "[]"),
                strengths_json=str(row["strengths_json"] or "[]"),
                improvements_json=str(row["improvements_json"] or "[]"),
                line_edits_json=str(row["line_edits_json"] or "[]"),
                sample_rewrite=str(row["sample_rewrite"] or ""),
                ai_risk_level=str(row["ai_risk_level"] or "Low") if "ai_risk_level" in keys else "Low",
                ai_risk_score=float(row["ai_risk_score"] or 0.0) if "ai_risk_score" in keys and row["ai_risk_score"] is not None else 0.0,
                ai_check_json=str(row["ai_check_json"] or "{}") if "ai_check_json" in keys else "{}",
                dual_judge_json=str(row["dual_judge_json"] or "{}") if "dual_judge_json" in keys else "{}",
                teacher_notes=str(row["teacher_notes"] or "") if "teacher_notes" in keys else "",
                is_reviewed=bool(row["is_reviewed"]) if "is_reviewed" in keys else False,
                canvas_student_id=cid,
                parent_submission_id=pid,
                model_used=str(row["model_used"] or "credenza-import"),
            )
            db.add(sub)
            existing_by_sig[sig] = sub
            submissions_imported += 1
        db.commit()
        return {
            "rubrics_imported": rubrics_imported,
            "assignments_imported": assignments_imported,
            "submissions_imported": submissions_imported,
        }
    finally:
        conn.close()
