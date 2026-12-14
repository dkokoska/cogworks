"""AI Managing Editor, headline writer, and Gemini artwork generation for Scoop."""

from __future__ import annotations

import base64
import json
import re
import sys
from typing import Any

import requests
from sqlalchemy.orm import Session

from app.core.ai_engine import AiUnavailableError, generate_text, get_ai_config
from app.factories.scoop.constants import (
    ALLOWED_SLOTS,
    IMAGE_MODEL,
    _count_words,
    extract_starter_pull_quote,
)
from app.factories.scoop.media import (
    safe_delete_scoop_image_file,
    save_issue_logo_bytes,
    save_story_image_bytes,
)
from app.factories.scoop.models import ScoopIssue, ScoopStory


def _get_service_attr(name: str, default: Any) -> Any:
    """Resolve patched helpers via app.factories.scoop.service if tests mock service.<attr>."""
    svc = sys.modules.get("app.factories.scoop.service")
    if svc is not None and hasattr(svc, name):
        return getattr(svc, name)
    return default


def _sanitize_error(err: Any, api_key: str = "") -> str:
    msg = str(err or "").strip()
    if api_key and len(api_key) >= 6:
        msg = msg.replace(api_key, "[REDACTED_KEY]")
    msg = re.sub(r"AIza[0-9A-Za-z_-]{20,}", "[REDACTED_KEY]", msg)
    msg = re.sub(r"AQ\.[0-9A-Za-z_-]{10,}", "[REDACTED_KEY]", msg)
    return msg[:360] or "Unexpected editorial service error"


def _extract_json_dict(raw: str) -> dict[str, Any]:
    cleaned = (raw or "").strip()
    fence = re.match(r"^```(?:json)?\s*(.*?)\s*```$", cleaned, re.DOTALL | re.IGNORECASE)
    if fence:
        cleaned = fence.group(1).strip()
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start >= 0 and end > start:
        cleaned = cleaned[start : end + 1]
    parsed = json.loads(cleaned)
    if not isinstance(parsed, dict):
        raise ValueError("Expected JSON object")
    return parsed


def polish_story_with_ai(
    db: Session,
    story: ScoopStory,
    mode: str = "headline_pack",
) -> tuple[dict[str, str], str]:
    """Use AI Managing Editor to sharpen headlines/pull-quote or copy-edit prose."""
    clean_mode = "copy_edit" if mode == "copy_edit" else "headline_pack"
    system_prompt = (
        "You are a seasoned newspaper and magazine Managing Editor. "
        "Return ONLY valid JSON with crisp, publication-grade journalism copy."
    )
    if clean_mode == "headline_pack":
        user_prompt = (
            f"Current Kicker: {story.kicker}\n"
            f"Current Headline: {story.headline}\n"
            f"Current Subhead: {story.subhead}\n"
            f"Author Byline: {story.byline}\n"
            f"Story Body:\n{story.body[:4500]}\n\n"
            "Return JSON ONLY:\n"
            "{\n"
            '  "kicker": "1-3 word uppercase section label",\n'
            '  "headline": "Sharp, accurate editorial headline (6-13 words)",\n'
            '  "subhead": "1-sentence dek explaining why this matters",\n'
            '  "pull_quote": "Memorable verbatim-style pull quote from the piece (12-26 words)",\n'
            '  "editor_note": "One sentence explaining the editorial improvement"\n'
            "}"
        )
    else:
        user_prompt = (
            f"Current Headline: {story.headline}\n"
            f"Author Byline: {story.byline}\n"
            f"Original Story:\n{story.body[:5500]}\n\n"
            "Lightly copy-edit for clarity, rhythm, and grammar WITHOUT changing the author's voice or facts.\n"
            "Return JSON ONLY:\n"
            "{\n"
            '  "kicker": "1-3 word uppercase section label",\n'
            '  "headline": "Sharp headline",\n'
            '  "subhead": "1-sentence dek",\n'
            '  "pull_quote": "Memorable pull quote",\n'
            '  "body": "Polished multi-paragraph story preserving paragraphs with \\n\\n",\n'
            '  "editor_note": "Summary of copy edits made"\n'
            "}"
        )

    gen_fn = _get_service_attr("generate_text", generate_text)
    try:
        raw, model_used = gen_fn(db, system_prompt, user_prompt, temperature=0.3)
        parsed = _extract_json_dict(raw)
        suggestion = {
            "kicker": str(parsed.get("kicker") or story.kicker).strip().upper()[:80],
            "headline": str(parsed.get("headline") or story.headline).strip()[:240],
            "subhead": str(parsed.get("subhead") or story.subhead).strip()[:320],
            "pull_quote": str(parsed.get("pull_quote") or story.pull_quote or extract_starter_pull_quote(story.body)).strip()[:320],
            "editor_note": str(parsed.get("editor_note") or "Polished for publication.").strip()[:280],
        }
        if clean_mode == "copy_edit" and str(parsed.get("body") or "").strip():
            suggestion["body"] = str(parsed["body"]).strip()
        return suggestion, model_used
    except AiUnavailableError:
        raise
    except Exception:
        fallback = {
            "kicker": (story.kicker or "FEATURE").upper()[:80],
            "headline": story.headline,
            "subhead": story.subhead or extract_starter_pull_quote(story.body)[:180],
            "pull_quote": story.pull_quote or extract_starter_pull_quote(story.body),
            "editor_note": "Kept existing headline and extracted a clean pull quote.",
        }
        if clean_mode == "copy_edit":
            fallback["body"] = story.body
        return fallback, "local-fallback"


def draft_editors_letter(db: Session, issue: ScoopIssue) -> tuple[str, str]:
    """Generate a cohesive Editor's Letter introducing every story in the current edition."""
    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    if not ordered:
        raise ValueError("Add at least one story before drafting an Editor's Letter.")

    lineup = "\n".join(
        f"- [{s.slot.upper()}] {s.headline} by {s.byline}: {s.subhead or s.body[:140]}"
        for s in ordered[:10]
    )
    prompt = (
        f"Publication Masthead: {issue.masthead}\n"
        f"Format: {issue.format_style.title()} ({issue.issue_label})\n"
        f"Stories in this issue:\n{lineup}\n\n"
        "Write a warm, engaging 2-paragraph Editor's Letter (100-150 words total) welcoming readers to this edition and weaving together the stories naturally. "
        "Return plain prose paragraphs only."
    )
    gen_fn = _get_service_attr("generate_text", generate_text)
    letter, model_used = gen_fn(
        db,
        "You are the Editor-in-Chief writing a crisp welcome note for readers.",
        prompt,
        temperature=0.4,
    )
    return letter.strip(), model_used


def draft_story_from_headline(
    db: Session,
    issue: ScoopIssue,
    headline: str,
    target_words: int = 300,
    slot: str = "feature",
    kicker: str = "",
    subhead: str = "",
    angle_notes: str = "",
) -> tuple[dict[str, Any], str]:
    """Generate a full publication-ready story draft in Scoop based on a headline and target word length."""
    clean_headline = headline.strip()[:240]
    if not clean_headline:
        raise ValueError("Enter a headline before asking AI to write the story.")
    clamped_words = max(60, min(1800, int(target_words or 300)))
    clean_slot = slot if slot in ALLOWED_SLOTS else "feature"

    system_prompt = (
        "You are an experienced feature journalist writing clean, vivid, publication-ready copy for a local print "
        "newspaper, magazine, or newsletter. Write concrete, readable multi-paragraph journalism and return ONLY valid JSON."
    )
    user_prompt = (
        f"Publication Masthead: {issue.masthead} ({issue.format_style.title()} format)\n"
        f"Story Slot: {clean_slot.upper()}\n"
        f"Headline: {clean_headline}\n"
        + (f"Existing Kicker: {kicker.strip()}\n" if kicker.strip() else "")
        + (f"Existing Subhead: {subhead.strip()}\n" if subhead.strip() else "")
        + (f"Angle / Notes: {angle_notes.strip()}\n" if angle_notes.strip() else "")
        + f"Target Body Length: ~{clamped_words} words (stay reasonably close to this word count; separate paragraphs with \\n\\n).\n\n"
        "Return JSON ONLY:\n"
        "{\n"
        '  "kicker": "1-3 word uppercase section label",\n'
        '  "subhead": "1 crisp deck sentence",\n'
        '  "dateline": "Optional short uppercase location/desk tag",\n'
        '  "pull_quote": "1 compelling pull quote line from the article",\n'
        '  "body": "Multi-paragraph article text separated by \\n\\n"\n'
        "}"
    )

    gen_fn = _get_service_attr("generate_text", generate_text)
    raw, model_used = gen_fn(db, system_prompt, user_prompt, temperature=0.55)
    try:
        parsed = _extract_json_dict(raw)
        body = str(parsed.get("body") or "").strip()
        if not body:
            body = raw.strip()
        draft = {
            "kicker": str(parsed.get("kicker") or kicker or "DISPATCH").strip().upper()[:80],
            "subhead": str(parsed.get("subhead") or subhead).strip()[:320],
            "dateline": str(parsed.get("dateline") or "").strip().upper()[:120],
            "pull_quote": str(parsed.get("pull_quote") or extract_starter_pull_quote(body)).strip()[:320],
            "body": body,
            "word_count": _count_words(body),
        }
    except Exception:
        body = (raw or "").strip()
        draft = {
            "kicker": (kicker or "DISPATCH").strip().upper()[:80],
            "subhead": subhead.strip()[:320],
            "dateline": "",
            "pull_quote": extract_starter_pull_quote(body),
            "body": body,
            "word_count": _count_words(body),
        }
    return draft, model_used


def _call_gemini_image_api(
    db: Session,
    full_prompt: str,
    aspect_ratio: str = "16:9",
    mime_type: str = "image/jpeg",
    empty_msg: str = "Configure a Gemini API key in AI Settings to generate editorial artwork.",
) -> bytes:
    """Shared Gemini Nano Banana 2.1 image generation call returning raw decoded image bytes."""
    cfg_fn = _get_service_attr("get_ai_config", get_ai_config)
    req_mod = _get_service_attr("requests", requests)
    cfg = cfg_fn(db, include_secret=True)
    api_key = (cfg.get("gemini_api_key") or "").strip()
    if not api_key:
        raise AiUnavailableError(empty_msg)

    try:
        resp = req_mod.post(
            "https://generativelanguage.googleapis.com/v1beta/interactions",
            headers={
                "x-goog-api-key": api_key,
                "Content-Type": "application/json",
                "Api-Revision": "2026-05-20",
            },
            json={
                "model": IMAGE_MODEL,
                "input": [{"type": "text", "text": full_prompt}],
                "response_format": {
                    "type": "image",
                    "mime_type": mime_type,
                    "aspect_ratio": aspect_ratio,
                    "image_size": "1K",
                },
            },
            timeout=120,
        )
        resp.encoding = "utf-8"
    except Exception as exc:
        raise AiUnavailableError(f"Gemini image request failed: {_sanitize_error(exc, api_key)}") from exc

    if resp.status_code != 200:
        raise AiUnavailableError(
            f"Gemini image generation returned HTTP {resp.status_code}: {_sanitize_error(resp.text, api_key)}"
        )

    body = resp.json()
    b64 = ""
    out_img = body.get("output_image")
    if isinstance(out_img, dict) and out_img.get("data"):
        b64 = str(out_img["data"])
    if not b64:
        for step in body.get("steps") or []:
            if not isinstance(step, dict) or step.get("type") != "model_output":
                continue
            for part in step.get("content") or []:
                if isinstance(part, dict) and part.get("type") == "image" and part.get("data"):
                    b64 = str(part["data"])
    if not b64:
        raise AiUnavailableError("Gemini Nano Banana returned no image data.")

    return base64.b64decode(b64)


def generate_story_illustration(
    db: Session,
    story: ScoopStory,
    custom_prompt: str = "",
    style_hint: str = "",
) -> str:
    """Generate an on-demand editorial illustration with Gemini Nano Banana 2.1 and cache as JPEG."""
    issue_fmt = story.issue.format_style if story.issue else "newspaper"
    default_style = {
        "newspaper": "classic New Yorker & broadsheet editorial pen-and-ink woodcut print with subtle warm halftone shading",
        "magazine": "rich modern magazine editorial illustration, painterly depth, atmospheric composition",
        "newsletter": "crisp minimalist vector-inspired editorial spot illustration with clean geometric lighting",
    }.get(issue_fmt, "rich editorial print illustration")

    chosen_style = style_hint.strip() or default_style
    subject = (
        custom_prompt.strip()
        or f"Editorial illustration capturing the central theme of: '{story.headline}'. {story.subhead or story.body[:280]}"
    )
    full_prompt = (
        f"{subject}\n\n"
        f"Art direction: {chosen_style}. Strictly no text, no letters, no newspaper words, no watermarks inside the artwork."
    )

    raw_bytes = _call_gemini_image_api(db, full_prompt, aspect_ratio="16:9", mime_type="image/jpeg")
    old_rel = story.image_rel_path
    rel_path = save_story_image_bytes(story.id, raw_bytes)
    safe_delete_scoop_image_file(db, old_rel)
    return rel_path


def generate_issue_logo(
    db: Session,
    issue: ScoopIssue,
    custom_prompt: str = "",
) -> str:
    """Generate an editorial publication crest/emblem for a Scoop masthead."""
    subject = custom_prompt.strip() or f"minimalist publication emblem and editorial crest inspired by '{issue.masthead}'"
    full_prompt = (
        f"{subject}\n\n"
        "Clean timeless newspaper/magazine colophon seal or crest mark on an ivory background, crisp vector engraving feel. "
        "Strictly no text, no letters, no words, no numbers inside the emblem."
    )
    raw_bytes = _call_gemini_image_api(
        db,
        full_prompt,
        aspect_ratio="1:1",
        mime_type="image/png",
        empty_msg="Configure a Gemini API key in AI Settings to generate a publication logo.",
    )
    old_rel = getattr(issue, "logo_rel_path", "") or ""
    rel_path = save_issue_logo_bytes(issue.id, raw_bytes)
    safe_delete_scoop_image_file(db, old_rel)
    return rel_path
