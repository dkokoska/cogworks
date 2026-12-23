"""Video Studio engine: YouTube URL parsing/oEmbed, Gemini video study, narrated explainers, and Omni clips."""

from __future__ import annotations

import base64
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.parse
import wave
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

import requests
from PIL import Image, ImageDraw, ImageFont
from sqlalchemy.orm import Session

from app import database
from app.core.ai_engine import AiUnavailableError, generate_text, get_ai_config
from app.core.models import StudioVideo


def _get_factory_spec(factory_id: str):
    from app.core.registry import FACTORIES_BY_ID

    return FACTORIES_BY_ID.get(factory_id)

TTS_MODEL = "gemini-3.8-flash-tts"
TTS_VOICES = ["Kore", "Puck", "Charon", "Fenrir", "Aoede", "Leda"]
OMNI_MODEL = "gemini-omni-1.2-flash"
ALLOWED_OMNI_RESOLUTIONS = {"360p", "720p", "1080p"}
ALLOWED_OMNI_ASPECT_RATIOS = {"16:9", "9:16"}
SLIDE_LEAD_IN_SEC = 0.25
SLIDE_TAIL_PAUSE_SEC = 0.65

_YOUTUBE_ID_RE = re.compile(r"^[A-Za-z0-9_-]{11}$")
_WIN_CREATION_FLAGS = getattr(subprocess, "CREATE_NO_WINDOW", 0) if sys.platform == "win32" else 0


def _sanitize_error(err: Any, api_key: str = "") -> str:
    """Strip secrets, API keys, and noisy URL params from error strings."""
    text = str(err or "").strip()
    if api_key and len(api_key) >= 6:
        text = text.replace(api_key, "[REDACTED_KEY]")
    text = re.sub(r"AIza[0-9A-Za-z_-]{20,}", "[REDACTED_KEY]", text)
    text = re.sub(r"AQ\.[0-9A-Za-z_-]{10,}", "[REDACTED_KEY]", text)
    text = re.sub(r"([?&](?:key|api_key|apiKey|token)=)[^&\s]+", r"\1[REDACTED]", text)
    if len(text) > 400:
        text = text[:397] + "..."
    return text or "Unexpected video processing error"


def get_media_root() -> Path:
    """Return local media cache directory, creating subdirectories on demand."""
    custom = os.environ.get("COGWORKS_MEDIA_DIR", "").strip()
    root = Path(custom) if custom else (database.BACKEND_DIR / "media")
    for sub in ("videos", "audio", "thumbnails"):
        (root / sub).mkdir(parents=True, exist_ok=True)
    return root.resolve()


def resolve_media_file(rel_path: str) -> Optional[Path]:
    """Resolve a stored relative media path safely inside the media root."""
    cleaned = (rel_path or "").strip()
    if not cleaned:
        return None
    root = get_media_root()
    candidate = (root / cleaned).resolve()
    if not candidate.is_relative_to(root):
        return None
    return candidate if candidate.is_file() else None


def delete_video_files(video: StudioVideo) -> None:
    """Remove local video, thumbnail, and slide audio assets owned by a StudioVideo."""
    rels: list[str] = []
    if video.media_rel_path:
        rels.append(video.media_rel_path)
    if video.thumbnail_rel_path:
        rels.append(video.thumbnail_rel_path)
    try:
        storyboard = json.loads(video.storyboard_json or "{}")
        if isinstance(storyboard, dict):
            for slide in storyboard.get("slides") or []:
                if isinstance(slide, dict) and slide.get("audio_rel_path"):
                    rels.append(str(slide["audio_rel_path"]))
    except Exception:
        pass

    root = get_media_root()
    for rel in rels:
        candidate = (root / rel).resolve()
        if candidate.is_relative_to(root) and candidate.is_file():
            try:
                candidate.unlink()
            except OSError:
                pass


def resolve_ffmpeg_exe() -> Optional[str]:
    """Locate ffmpeg from system PATH or bundled imageio-ffmpeg."""
    system_ffmpeg = shutil.which("ffmpeg")
    if system_ffmpeg:
        return system_ffmpeg
    try:
        import imageio_ffmpeg  # type: ignore

        exe = imageio_ffmpeg.get_ffmpeg_exe()
        return str(exe) if exe else None
    except Exception:
        return None


def parse_timestamp_to_seconds(raw: Any) -> int:
    """Parse timestamps like '145', '145s', '4m12s', '1h2m30s', or '04:12' into seconds."""
    if raw is None:
        return 0
    if isinstance(raw, (int, float)):
        return max(0, int(raw))
    text = str(raw).strip().lower()
    if not text:
        return 0
    if ":" in text:
        parts = text.split(":")
        try:
            nums = [int(float(p)) for p in parts]
        except ValueError:
            nums = []
        if len(nums) == 2:
            return max(0, nums[0] * 60 + nums[1])
        if len(nums) == 3:
            return max(0, nums[0] * 3600 + nums[1] * 60 + nums[2])
    if text.isdigit():
        return max(0, int(text))
    hms = re.match(r"^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$", text)
    if hms and any(hms.groups()):
        h = int(hms.group(1) or 0)
        m = int(hms.group(2) or 0)
        s = int(hms.group(3) or 0)
        return max(0, h * 3600 + m * 60 + s)
    return 0


def format_timestamp_mmss(total_seconds: int) -> str:
    """Format integer seconds into MM:SS or H:MM:SS for chapters and bookmarks."""
    secs = max(0, int(total_seconds))
    hrs, rem = divmod(secs, 3600)
    mins, s = divmod(rem, 60)
    if hrs > 0:
        return f"{hrs}:{mins:02d}:{s:02d}"
    return f"{mins:02d}:{s:02d}"


def parse_youtube_url(raw: str) -> tuple[str, int]:
    """Extract canonical 11-char YouTube video ID and optional start time in seconds."""
    text = (raw or "").strip()
    if not text:
        raise ValueError("Please paste a YouTube URL or 11-character video ID.")
    if _YOUTUBE_ID_RE.match(text):
        return text, 0

    if not re.match(r"^https?://", text, re.IGNORECASE):
        if any(dom in text.lower() for dom in ("youtube.com", "youtu.be", "youtube-nocookie.com")):
            text = "https://" + text
        else:
            raise ValueError("Enter a valid YouTube URL (watch, youtu.be, shorts, embed) or 11-char video ID.")

    parsed = urllib.parse.urlparse(text)
    host = (parsed.netloc or "").lower().split(":")[0]
    if host.startswith("www."):
        host = host[4:]
    if host.startswith("m."):
        host = host[2:]

    qs = urllib.parse.parse_qs(parsed.query)
    frag_qs = urllib.parse.parse_qs(parsed.fragment) if "=" in (parsed.fragment or "") else {}
    start_raw = (qs.get("t") or qs.get("start") or frag_qs.get("t") or frag_qs.get("start") or [""])[0]
    start_sec = parse_timestamp_to_seconds(start_raw)

    vid = ""
    parts = [p for p in parsed.path.split("/") if p]
    if host == "youtu.be" and parts:
        vid = parts[0]
    elif host in {"youtube.com", "music.youtube.com", "youtube-nocookie.com"}:
        if parsed.path in {"/watch", "/watch/"} and qs.get("v"):
            vid = qs["v"][0]
        elif len(parts) >= 2 and parts[0] in {"shorts", "embed", "live", "v"}:
            vid = parts[1]
        elif qs.get("v"):
            vid = qs["v"][0]
    else:
        raise ValueError("URL must be from youtube.com or youtu.be.")

    vid = (vid or "").strip()
    if not _YOUTUBE_ID_RE.match(vid):
        raise ValueError("Could not extract a valid 11-character YouTube video ID from that link.")
    return vid, start_sec


def fetch_youtube_oembed(youtube_id: str) -> dict[str, str]:
    """Fetch video title, channel name, and thumbnail via YouTube's keyless oEmbed endpoint."""
    fallback_thumb = f"https://i.ytimg.com/vi/{youtube_id}/hqdefault.jpg"
    try:
        resp = requests.get(
            "https://www.youtube.com/oembed",
            params={"url": f"https://www.youtube.com/watch?v={youtube_id}", "format": "json"},
            timeout=8,
        )
        resp.encoding = "utf-8"
        if resp.status_code == 200:
            data = resp.json()
            return {
                "title": str(data.get("title") or f"YouTube Video ({youtube_id})").strip()[:230],
                "channel_name": str(data.get("author_name") or "").strip()[:150],
                "thumbnail_url": str(data.get("thumbnail_url") or fallback_thumb).strip(),
            }
    except Exception:
        pass
    return {
        "title": f"YouTube Video ({youtube_id})",
        "channel_name": "",
        "thumbnail_url": fallback_thumb,
    }


def _call_gemini_interactions(api_key: str, payload: dict[str, Any], timeout: int = 90) -> dict[str, Any]:
    """Execute a Gemini v1beta Interactions request using header-based auth only."""
    if not api_key:
        raise AiUnavailableError("Gemini API key is not configured in AI Settings.")
    url = "https://generativelanguage.googleapis.com/v1beta/interactions"
    try:
        resp = requests.post(
            url,
            headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
            json=payload,
            timeout=timeout,
        )
        resp.encoding = "utf-8"
    except Exception as exc:
        raise AiUnavailableError(f"Gemini request failed: {_sanitize_error(exc, api_key)}") from exc

    if resp.status_code != 200:
        raise AiUnavailableError(f"Gemini returned HTTP {resp.status_code}: {_sanitize_error(resp.text, api_key)}")
    return resp.json()


def _extract_interaction_text(body: dict[str, Any]) -> str:
    """Extract concatenated model text output from an Interactions API response."""
    if isinstance(body.get("output_text"), str) and body["output_text"].strip():
        return body["output_text"].strip()
    chunks: list[str] = []
    for step in body.get("steps") or []:
        if not isinstance(step, dict) or step.get("type") != "model_output":
            continue
        for part in step.get("content") or []:
            if isinstance(part, dict) and part.get("type") == "text" and part.get("text"):
                chunks.append(str(part["text"]))
    return "".join(chunks).strip()


def _extract_interaction_audio_b64(body: dict[str, Any]) -> str:
    """Extract the last generated base64 audio payload from an Interactions response."""
    out_audio = body.get("output_audio")
    if isinstance(out_audio, dict) and out_audio.get("data"):
        return str(out_audio["data"])
    last_b64 = ""
    for step in body.get("steps") or []:
        if not isinstance(step, dict) or step.get("type") != "model_output":
            continue
        for part in step.get("content") or []:
            if isinstance(part, dict) and part.get("type") == "audio" and part.get("data"):
                last_b64 = str(part["data"])
    return last_b64


def _extract_interaction_video(body: dict[str, Any]) -> dict[str, str]:
    """Extract generated video URI or inline base64 data from an Interactions response."""
    out_video = body.get("output_video")
    if isinstance(out_video, dict) and (out_video.get("uri") or out_video.get("data")):
        return {
            "uri": str(out_video.get("uri") or ""),
            "data": str(out_video.get("data") or ""),
            "mime_type": str(out_video.get("mime_type") or "video/mp4"),
        }
    found: dict[str, str] = {"uri": "", "data": "", "mime_type": "video/mp4"}
    for step in body.get("steps") or []:
        if not isinstance(step, dict) or step.get("type") != "model_output":
            continue
        for part in step.get("content") or []:
            if isinstance(part, dict) and part.get("type") == "video":
                found = {
                    "uri": str(part.get("uri") or ""),
                    "data": str(part.get("data") or ""),
                    "mime_type": str(part.get("mime_type") or "video/mp4"),
                }
    return found


def _extract_json_block(raw: str) -> dict[str, Any]:
    """Parse JSON from a raw model response, tolerating markdown code fences."""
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


def study_youtube_video(
    db: Session,
    video: StudioVideo,
    focus_prompt: str = "",
) -> dict[str, Any]:
    """Use Gemini multimodal Interactions API to analyze a public YouTube video."""
    cfg = get_ai_config(db, include_secret=True)
    api_key = (cfg.get("gemini_api_key") or "").strip()
    if not api_key:
        raise AiUnavailableError("Configure a Gemini API key in AI Settings to study YouTube videos directly.")

    model = (cfg.get("gemini_model") or "gemini-4-hydrogen").strip()
    spec = _get_factory_spec(video.factory_id)
    factory_name = spec.name if spec else video.factory_id
    context_label = video.context_title or factory_name or "General Study"

    focus_line = f"\nLearner focus request: {focus_prompt.strip()}" if focus_prompt.strip() else ""
    prompt = (
        f"You are an expert CogWorks educator analyzing a YouTube video for the studio '{factory_name}' "
        f"(context: '{context_label}', saved title: '{video.title}').{focus_line}\n"
        "Watch and synthesize this video into a structured study pack.\n"
        "Respond strictly with valid JSON matching this schema:\n"
        "{\n"
        '  "summary": "2-3 crisp sentences capturing the core thesis and mechanism.",\n'
        '  "outline": [\n'
        '    {"timestamp": "MM:SS", "seconds": 0, "title": "Segment title", "takeaway": "1 concise takeaway"}\n'
        "  ],\n"
        '  "key_concepts": ["4 to 8 short concept names"],\n'
        '  "codex_draft": {\n'
        '    "heading": "Clear Codex chapter section title",\n'
        '    "body": "Rich markdown explanation (2-3 paragraphs, use LaTeX $...$ if math applies)",\n'
        '    "callout_kind": "analogy",\n'
        '    "callout_title": "Key Intuition",\n'
        '    "callout_body": "1-2 sentences highlighting the main rule or analogy"\n'
        "  },\n"
        '  "flashcards": [\n'
        '    {"front": "Specific question", "back": "Concise answer", "hint": "Memory cue", "topic": "Short tag"}\n'
        "  ]\n"
        "}\n"
        "Include 4-8 outline items, 4-8 key concepts, and 3-5 flashcards. Callout kind must be analogy, rule, or myth."
    )

    body = _call_gemini_interactions(
        api_key,
        {
            "model": model,
            "input": [
                {"type": "text", "text": prompt},
                {"type": "video", "uri": f"https://www.youtube.com/watch?v={video.youtube_id}"},
            ],
        },
        timeout=120,
    )
    raw_text = _extract_interaction_text(body)
    if not raw_text:
        raise AiUnavailableError("Gemini returned an empty study response.")

    parsed = _extract_json_block(raw_text)
    outline: list[dict[str, Any]] = []
    for item in parsed.get("outline") or []:
        if not isinstance(item, dict):
            continue
        ts = str(item.get("timestamp") or "").strip()
        secs = int(item.get("seconds") or 0) if str(item.get("seconds", "")).isdigit() else 0
        if not secs and ts:
            secs = parse_timestamp_to_seconds(ts)
        if not ts:
            ts = format_timestamp_mmss(secs)
        outline.append(
            {
                "timestamp": ts,
                "seconds": max(0, secs),
                "title": str(item.get("title") or "Segment").strip()[:120],
                "takeaway": str(item.get("takeaway") or "").strip()[:300],
            }
        )

    raw_draft = parsed.get("codex_draft") if isinstance(parsed.get("codex_draft"), dict) else {}
    callout_kind = str(raw_draft.get("callout_kind") or "analogy").strip().lower()
    if callout_kind not in {"analogy", "rule", "myth"}:
        callout_kind = "analogy"

    flashcards: list[dict[str, str]] = []
    for fc in (parsed.get("flashcards") or [])[:6]:
        if not isinstance(fc, dict):
            continue
        front = str(fc.get("front") or "").strip()
        back = str(fc.get("back") or "").strip()
        if front and back:
            flashcards.append(
                {
                    "front": front[:500],
                    "back": back[:600],
                    "hint": str(fc.get("hint") or "").strip()[:240],
                    "topic": str(fc.get("topic") or video.title).strip()[:120],
                }
            )

    return {
        "summary": str(parsed.get("summary") or "").strip(),
        "outline": outline,
        "key_concepts": [str(c).strip() for c in (parsed.get("key_concepts") or []) if str(c).strip()][:10],
        "codex_draft": {
            "heading": str(raw_draft.get("heading") or f"Video Notes: {video.title}").strip()[:180],
            "body": str(raw_draft.get("body") or parsed.get("summary") or "").strip(),
            "callout_kind": callout_kind,
            "callout_title": str(raw_draft.get("callout_title") or "Video Takeaway").strip()[:140],
            "callout_body": str(raw_draft.get("callout_body") or "").strip()[:500],
        },
        "flashcards": flashcards,
        "model_used": f"gemini/{model}",
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


def build_youtube_chapters_text(slides: list[dict[str, Any]]) -> str:
    """Build YouTube-compatible '00:00 Title' chapter markers from slide start times."""
    lines: list[str] = []
    elapsed = 0
    for idx, slide in enumerate(slides):
        start_sec = int(slide.get("start_sec") if slide.get("start_sec") is not None else elapsed)
        title = str(slide.get("title") or f"Part {idx + 1}").strip()
        lines.append(f"{format_timestamp_mmss(start_sec)} {title}")
        dur = max(3, int(round(float(slide.get("duration_sec") or 12))))
        elapsed = start_sec + dur
    return "\n".join(lines)


def _recompute_storyboard_timings(storyboard: dict[str, Any], youtube_meta: dict[str, Any]) -> tuple[dict[str, Any], dict[str, Any], int]:
    """Normalize per-slide start offsets, total duration, and YouTube chapters text."""
    slides = storyboard.get("slides") or []
    elapsed = 0.0
    for idx, slide in enumerate(slides):
        if not isinstance(slide, dict):
            continue
        slide["id"] = str(slide.get("id") or f"slide-{idx + 1}")
        slide["start_sec"] = int(round(elapsed))
        dur = float(slide.get("duration_sec") or 0)
        if dur <= 0:
            words = len(str(slide.get("narration") or "").split())
            dur = max(6.0, round(words / 2.35, 1))
        slide["duration_sec"] = dur
        elapsed += dur

    total_sec = max(1, int(round(elapsed)))
    youtube_meta["chapters_text"] = build_youtube_chapters_text(slides)
    return storyboard, youtube_meta, total_sec


def _fallback_storyboard(
    title: str,
    factory_name: str,
    source_text: str,
    target_slides: int,
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    """Deterministic fallback storyboard when AI output is unavailable or malformed."""
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", source_text or "") if s.strip()]
    if not sentences:
        sentences = [f"Core principles and intuition behind {title} in {factory_name}."]

    count = max(3, min(8, target_slides))
    chunk_size = max(1, (len(sentences) + count - 1) // count)
    slides: list[dict[str, Any]] = []
    for idx in range(count):
        chunk = sentences[idx * chunk_size : (idx + 1) * chunk_size]
        if not chunk:
            chunk = [f"Key synthesis point {idx + 1} for {title}."]
        slide_title = title if idx == 0 else (chunk[0][:56].rstrip(".,;:") or f"Core Idea {idx + 1}")
        narration = " ".join(chunk)[:420]
        bullets = [s[:110] for s in chunk[:3]]
        slides.append(
            {
                "id": f"slide-{idx + 1}",
                "title": slide_title,
                "bullets": bullets,
                "equation": "",
                "callout": chunk[-1][:140] if len(chunk) > 1 else "",
                "visual_cue": f"Clean diagram illustrating {slide_title}",
                "narration": narration,
                "duration_sec": max(6.0, round(len(narration.split()) / 2.35, 1)),
            }
        )

    chapters = build_youtube_chapters_text(slides)
    yt_meta = {
        "title": f"{title} — Visual Explainer ({factory_name})"[:100],
        "description": (
            f"A concise visual breakdown of {title} from CogWorks ({factory_name}).\n\n"
            f"Chapters:\n{chapters}"
        ),
        "tags": [factory_name.lower(), title.lower(), "cogworks", "explainer", "education"],
        "category": "Education",
        "chapters_text": chapters,
    }
    return slides, yt_meta


def generate_explainer_storyboard(
    db: Session,
    factory_name: str,
    title: str,
    source_text: str,
    target_slides: int = 6,
    voice: str = "Kore",
    style: str = "clear, engaging university educator",
    resolution: str = "720p",
) -> tuple[dict[str, Any], dict[str, Any], int, str]:
    """Generate a slide-by-slide narrated explainer storyboard + YouTube Upload Kit."""
    clamped_slides = max(3, min(8, int(target_slides or 6)))
    clean_voice = voice if voice in TTS_VOICES else "Kore"
    clean_res = resolution if resolution in {"720p", "1080p"} else "720p"

    system_prompt = (
        "You design crisp, high-retention 16:9 educational explainer videos (3Blue1Brown / MIT style). "
        "Output ONLY valid JSON with no extra commentary."
    )
    user_prompt = (
        f"Studio: {factory_name}\n"
        f"Topic Title: {title}\n"
        f"Target Slide Count: {clamped_slides}\n"
        f"Source Material:\n{source_text[:6000]}\n\n"
        "Create a JSON object:\n"
        "{\n"
        '  "slides": [\n'
        "    {\n"
        '      "title": "Short punchy slide headline (3-7 words)",\n'
        '      "bullets": ["2 to 4 crisp bullet points under 14 words each"],\n'
        '      "equation": "Optional clean formula or expression, empty string if none",\n'
        '      "callout": "Optional 1-sentence key intuition or trap",\n'
        '      "visual_cue": "Visual diagram note",\n'
        '      "narration": "25-45 words written for natural spoken voiceover"\n'
        "    }\n"
        "  ],\n"
        '  "youtube_meta": {\n'
        '    "title": "Compelling YouTube title under 90 chars",\n'
        '    "description": "2 short paragraphs summarizing what the viewer learns",\n'
        '    "tags": ["6-10 relevant YouTube search tags"]\n'
        "  }\n"
        "}"
    )

    model_used = "local-fallback"
    slides: list[dict[str, Any]] = []
    yt_meta: dict[str, Any] = {}
    try:
        raw_text, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.35)
        parsed = _extract_json_block(raw_text)
        raw_slides = parsed.get("slides") or []
        for idx, s in enumerate(raw_slides[:8]):
            if not isinstance(s, dict):
                continue
            narration = str(s.get("narration") or "").strip()
            bullets = [str(b).strip() for b in (s.get("bullets") or []) if str(b).strip()][:4]
            if not bullets and narration:
                bullets = [narration[:100]]
            slides.append(
                {
                    "id": f"slide-{idx + 1}",
                    "title": str(s.get("title") or f"Step {idx + 1}").strip()[:110],
                    "bullets": bullets,
                    "equation": str(s.get("equation") or "").strip()[:180],
                    "callout": str(s.get("callout") or "").strip()[:220],
                    "visual_cue": str(s.get("visual_cue") or "").strip()[:160],
                    "narration": narration or f"Let's examine {s.get('title') or title}.",
                    "duration_sec": max(6.0, round(len((narration or "").split()) / 2.35, 1)),
                }
            )
        raw_yt = parsed.get("youtube_meta") if isinstance(parsed.get("youtube_meta"), dict) else {}
        yt_meta = {
            "title": str(raw_yt.get("title") or title).strip()[:100],
            "description": str(raw_yt.get("description") or f"Visual explainer of {title} ({factory_name}).").strip(),
            "tags": [str(t).strip() for t in (raw_yt.get("tags") or [factory_name.lower(), "cogworks"]) if str(t).strip()][:12],
            "category": "Education",
        }
    except Exception:
        slides = []

    if len(slides) < 2:
        slides, yt_meta = _fallback_storyboard(title, factory_name, source_text, clamped_slides)
        model_used = "local-fallback"

    storyboard = {
        "voice": clean_voice,
        "style": style.strip() or "clear, engaging university educator",
        "resolution": clean_res,
        "slides": slides,
    }
    storyboard, yt_meta, total_sec = _recompute_storyboard_timings(storyboard, yt_meta)
    return storyboard, yt_meta, total_sec, model_used


def synthesize_slide_tts_wav(
    api_key: str,
    text: str,
    voice: str = "Kore",
    style: str = "clear, warm university educator",
    model: str = TTS_MODEL,
) -> bytes:
    """Synthesize spoken WAV bytes for a single slide using Gemini 3.8 Flash TTS."""
    body = _call_gemini_interactions(
        api_key,
        {
            "model": model,
            "input": [
                {
                    "type": "user_input",
                    "content": [
                        {
                            "type": "text",
                            "text": text.strip() or "Next concept.",
                            "annotations": [
                                {
                                    "type": "speech_metadata",
                                    "style": style or "clear, warm university educator",
                                }
                            ],
                        }
                    ],
                }
            ],
            "response_format": {"type": "audio"},
            "generation_config": {"speech_config": [{"voice": voice or "Kore"}]},
        },
        timeout=90,
    )
    b64 = _extract_interaction_audio_b64(body)
    if not b64:
        raise AiUnavailableError("Gemini TTS returned no audio data.")
    return base64.b64decode(b64)


def _write_silent_wav(path: Path, duration_sec: float, sample_rate: int = 24000) -> None:
    """Write a valid PCM 16-bit mono WAV file for offline renders or quiet padding."""
    path.parent.mkdir(parents=True, exist_ok=True)
    n_frames = max(int(sample_rate * max(1.0, duration_sec)), sample_rate)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(b"\x00\x00" * n_frames)


def _wav_duration_seconds(path: Path) -> float:
    """Measure exact duration of a WAV file in seconds."""
    with wave.open(str(path), "rb") as wf:
        rate = wf.getframerate() or 24000
        frames = wf.getnframes()
        return max(0.05, round(frames / float(rate), 3))


def _hex_to_rgb(hex_color: str, fallback: tuple[int, int, int] = (99, 102, 241)) -> tuple[int, int, int]:
    cleaned = (hex_color or "").strip().lstrip("#")
    if len(cleaned) == 6:
        try:
            return (int(cleaned[0:2], 16), int(cleaned[2:4], 16), int(cleaned[4:6], 16))
        except ValueError:
            pass
    return fallback


def _load_font(size: int, bold: bool = False, mono: bool = False) -> ImageFont.ImageFont | ImageFont.FreeTypeFont:
    """Load clean cross-platform fonts (Windows Segoe/Consolas, Linux DejaVu) with safe fallback."""
    if mono:
        candidates = [
            "C:/Windows/Fonts/consolab.ttf" if bold else "C:/Windows/Fonts/consola.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf",
            "/usr/share/fonts/truetype/freefont/FreeMonoBold.ttf" if bold else "/usr/share/fonts/truetype/freefont/FreeMono.ttf",
        ]
    elif bold:
        candidates = [
            "C:/Windows/Fonts/segoeuib.ttf",
            "C:/Windows/Fonts/arialbd.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
            "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
            "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
        ]
    else:
        candidates = [
            "C:/Windows/Fonts/segoeui.ttf",
            "C:/Windows/Fonts/arial.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
            "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
            "/usr/share/fonts/truetype/freefont/FreeSans.ttf",
        ]
    for path_str in candidates:
        if Path(path_str).is_file():
            try:
                return ImageFont.truetype(path_str, size=size)
            except Exception:
                continue
    return ImageFont.load_default()


def _wrap_text(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.ImageFont | ImageFont.FreeTypeFont, max_width: int) -> list[str]:
    """Wrap paragraph text so each line fits within max_width pixels."""
    words = (text or "").split()
    if not words:
        return []
    lines: list[str] = []
    current = words[0]
    for w in words[1:]:
        candidate = f"{current} {w}"
        bbox = draw.textbbox((0, 0), candidate, font=font)
        if (bbox[2] - bbox[0]) <= max_width:
            current = candidate
        else:
            lines.append(current)
            current = w
    lines.append(current)
    return lines


def render_slide_png(
    slide: dict[str, Any],
    index: int,
    total: int,
    deck_title: str,
    factory_name: str,
    accent_hex: str,
    out_path: Path,
    width: int = 1280,
    height: int = 720,
) -> None:
    """Render a dark-themed 16:9 lecture slide PNG using Pillow."""
    scale = width / 1280.0
    accent = _hex_to_rgb(accent_hex)
    bg = (9, 13, 22)
    panel = (15, 23, 42)
    border = (30, 41, 59)
    white = (248, 250, 252)
    muted = (148, 163, 184)

    img = Image.new("RGB", (width, height), bg)
    draw = ImageDraw.Draw(img)

    pad = int(64 * scale)
    draw.rectangle([0, 0, width, int(8 * scale)], fill=accent)

    font_tag = _load_font(int(18 * scale), bold=True)
    font_title = _load_font(int(42 * scale), bold=True)
    font_eq = _load_font(int(26 * scale), bold=True, mono=True)
    font_bullet = _load_font(int(26 * scale), bold=False)
    font_callout = _load_font(int(20 * scale), bold=False)

    header_label = f"COGWORKS  ·  {factory_name.upper()}  ·  SLIDE {index + 1}/{total}"
    draw.text((pad, int(38 * scale)), header_label, fill=accent, font=font_tag)

    y = int(84 * scale)
    title_lines = _wrap_text(draw, str(slide.get("title") or deck_title), font_title, width - pad * 2)
    for line in title_lines[:2]:
        draw.text((pad, y), line, fill=white, font=font_title)
        y += int(52 * scale)

    y += int(16 * scale)
    equation = str(slide.get("equation") or "").strip().replace("$", "")
    if equation:
        eq_h = int(66 * scale)
        draw.rounded_rectangle(
            [pad, y, width - pad, y + eq_h],
            radius=int(14 * scale),
            fill=panel,
            outline=accent,
            width=max(2, int(2 * scale)),
        )
        draw.text((pad + int(24 * scale), y + int(17 * scale)), equation[:80], fill=(224, 242, 254), font=font_eq)
        y += eq_h + int(24 * scale)

    bullets = [str(b).strip() for b in (slide.get("bullets") or []) if str(b).strip()][:4]
    max_y = height - int(150 * scale)
    for bullet in bullets:
        if y >= max_y:
            break
        r = int(5 * scale)
        cx = pad + int(10 * scale)
        cy = y + int(16 * scale)
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=accent)
        wrapped = _wrap_text(draw, bullet, font_bullet, width - pad * 2 - int(36 * scale))
        for b_line in wrapped[:2]:
            draw.text((pad + int(30 * scale), y), b_line, fill=(226, 232, 240), font=font_bullet)
            y += int(36 * scale)
        y += int(14 * scale)

    callout = str(slide.get("callout") or "").strip()
    if callout:
        box_top = height - int(124 * scale)
        box_bottom = height - int(48 * scale)
        draw.rounded_rectangle(
            [pad, box_top, width - pad, box_bottom],
            radius=int(12 * scale),
            fill=panel,
            outline=border,
            width=max(1, int(2 * scale)),
        )
        c_lines = _wrap_text(draw, f"Key Insight: {callout}", font_callout, width - pad * 2 - int(36 * scale))
        cy = box_top + int(16 * scale)
        for c_line in c_lines[:2]:
            draw.text((pad + int(18 * scale), cy), c_line, fill=muted, font=font_callout)
            cy += int(24 * scale)

    # Bottom progress track
    bar_h = int(6 * scale)
    draw.rectangle([0, height - bar_h, width, height], fill=(15, 23, 42))
    prog_w = int(width * ((index + 1) / max(1, total)))
    draw.rectangle([0, height - bar_h, prog_w, height], fill=accent)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(str(out_path), format="PNG", optimize=True)


def narrate_explainer_slides(db: Session, video: StudioVideo) -> StudioVideo:
    """Synthesize Gemini 3.8 Flash TTS WAV audio for every slide in an explainer."""
    cfg = get_ai_config(db, include_secret=True)
    api_key = (cfg.get("gemini_api_key") or "").strip()
    if not api_key:
        raise AiUnavailableError("Configure a Gemini API key in AI Settings to synthesize Gemini 3.8 TTS narration.")

    storyboard = json.loads(video.storyboard_json or "{}")
    if not isinstance(storyboard, dict) or not storyboard.get("slides"):
        raise ValueError("Explainer has no slides to narrate.")

    yt_meta = json.loads(video.youtube_meta_json or "{}")
    if not isinstance(yt_meta, dict):
        yt_meta = {}

    voice = str(storyboard.get("voice") or "Kore")
    style = str(storyboard.get("style") or "clear, warm university educator")
    media_root = get_media_root()

    for idx, slide in enumerate(storyboard["slides"]):
        narration = str(slide.get("narration") or slide.get("title") or "Concept overview.").strip()
        wav_bytes = synthesize_slide_tts_wav(api_key, narration, voice=voice, style=style, model=TTS_MODEL)
        rel_audio = f"audio/vid_{video.id}_s{idx}.wav"
        audio_path = media_root / rel_audio
        audio_path.parent.mkdir(parents=True, exist_ok=True)
        audio_path.write_bytes(wav_bytes)
        slide["audio_rel_path"] = rel_audio
        slide["duration_sec"] = _wav_duration_seconds(audio_path)

    storyboard, yt_meta, total_sec = _recompute_storyboard_timings(storyboard, yt_meta)
    video.storyboard_json = json.dumps(storyboard)
    video.youtube_meta_json = json.dumps(yt_meta)
    video.duration_seconds = total_sec
    video.model_used = f"gemini/{TTS_MODEL}"
    video.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(video)
    return video


def run_explainer_render_job(video_id: int) -> None:
    """Render an explainer storyboard + audio tracks into a YouTube-ready 16:9 H.264 MP4."""
    with database.SessionLocal() as db:
        video = db.get(StudioVideo, video_id)
        if not video:
            return
        try:
            ffmpeg = resolve_ffmpeg_exe()
            if not ffmpeg:
                raise RuntimeError("ffmpeg binary not available. Install imageio-ffmpeg or add ffmpeg to PATH.")

            storyboard = json.loads(video.storyboard_json or "{}")
            slides = storyboard.get("slides") or []
            if not slides:
                raise ValueError("Storyboard has no slides to render.")

            yt_meta = json.loads(video.youtube_meta_json or "{}")
            if not isinstance(yt_meta, dict):
                yt_meta = {}

            cfg = get_ai_config(db, include_secret=True)
            api_key = (cfg.get("gemini_api_key") or "").strip()
            voice = str(storyboard.get("voice") or "Kore")
            style = str(storyboard.get("style") or "clear, warm university educator")
            resolution = str(storyboard.get("resolution") or "720p")
            width, height = (1920, 1080) if resolution == "1080p" else (1280, 720)

            spec = _get_factory_spec(video.factory_id)
            factory_name = spec.name if spec else (video.factory_id or "CogWorks")
            accent_hex = spec.accent_color if spec else "#6366f1"

            media_root = get_media_root()
            work_dir = media_root / "videos" / f"_tmp_explainer_{video.id}"
            work_dir.mkdir(parents=True, exist_ok=True)

            slide_inputs: list[tuple[Path, Path, float]] = []
            try:
                for idx, slide in enumerate(slides):
                    rel_audio = str(slide.get("audio_rel_path") or "").strip()
                    audio_path = resolve_media_file(rel_audio) if rel_audio else None
                    if not audio_path:
                        rel_audio = f"audio/vid_{video.id}_s{idx}.wav"
                        audio_path = media_root / rel_audio
                        narration = str(slide.get("narration") or slide.get("title") or "").strip()
                        wrote_tts = False
                        if api_key and narration:
                            try:
                                wav_bytes = synthesize_slide_tts_wav(api_key, narration, voice=voice, style=style)
                                audio_path.parent.mkdir(parents=True, exist_ok=True)
                                audio_path.write_bytes(wav_bytes)
                                wrote_tts = True
                            except Exception:
                                wrote_tts = False
                        if not wrote_tts:
                            dur = float(slide.get("duration_sec") or max(5.0, round(len(narration.split()) / 2.35, 1)))
                            _write_silent_wav(audio_path, dur)
                        slide["audio_rel_path"] = rel_audio

                    wav_dur = _wav_duration_seconds(audio_path)
                    seg_dur = round(wav_dur + SLIDE_LEAD_IN_SEC + SLIDE_TAIL_PAUSE_SEC, 3)
                    slide["duration_sec"] = seg_dur

                    slide_png = work_dir / f"slide_{idx:03d}.png"
                    render_slide_png(
                        slide=slide,
                        index=idx,
                        total=len(slides),
                        deck_title=video.title,
                        factory_name=factory_name,
                        accent_hex=accent_hex,
                        out_path=slide_png,
                        width=width,
                        height=height,
                    )
                    if idx == 0:
                        thumb_rel = f"thumbnails/vid_{video.id}.png"
                        thumb_path = media_root / thumb_rel
                        thumb_path.parent.mkdir(parents=True, exist_ok=True)
                        shutil.copy2(slide_png, thumb_path)
                        video.thumbnail_rel_path = thumb_rel

                    slide_inputs.append((slide_png, audio_path, seg_dur))

                out_rel = f"videos/explainer_{video.id}.mp4"
                out_mp4 = media_root / out_rel
                out_mp4.parent.mkdir(parents=True, exist_ok=True)

                ffmpeg_cmd: list[str] = [ffmpeg, "-y"]
                filter_parts: list[str] = []
                concat_refs: list[str] = []
                lead_ms = int(round(SLIDE_LEAD_IN_SEC * 1000))
                n_slides = len(slide_inputs)

                for i, (slide_png, audio_path, seg_dur) in enumerate(slide_inputs):
                    ffmpeg_cmd.extend(
                        [
                            "-loop",
                            "1",
                            "-framerate",
                            "30",
                            "-t",
                            f"{seg_dur:.3f}",
                            "-i",
                            str(slide_png),
                            "-i",
                            str(audio_path),
                        ]
                    )
                    filter_parts.append(f"[{2 * i}:v]scale={width}:{height},setsar=1,format=yuv420p[v{i}]")
                    filter_parts.append(
                        f"[{2 * i + 1}:a]aresample=44100,aformat=channel_layouts=stereo,"
                        f"adelay={lead_ms}:all=1,apad=whole_dur={seg_dur:.3f},"
                        f"atrim=0:{seg_dur:.3f},asetpts=PTS-STARTPTS[a{i}]"
                    )
                    concat_refs.append(f"[v{i}][a{i}]")

                filter_parts.append("".join(concat_refs) + f"concat=n={n_slides}:v=1:a=1[vout][araw]")
                filter_parts.append("[araw]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100[aout]")

                ffmpeg_cmd.extend(
                    [
                        "-filter_complex",
                        ";".join(filter_parts),
                        "-map",
                        "[vout]",
                        "-map",
                        "[aout]",
                        "-c:v",
                        "libx264",
                        "-preset",
                        "fast",
                        "-tune",
                        "stillimage",
                        "-pix_fmt",
                        "yuv420p",
                        "-r",
                        "30",
                        "-c:a",
                        "aac",
                        "-b:a",
                        "192k",
                        "-ar",
                        "44100",
                        "-ac",
                        "2",
                        "-movflags",
                        "+faststart",
                        str(out_mp4),
                    ]
                )
                res_encode = subprocess.run(
                    ffmpeg_cmd,
                    capture_output=True,
                    text=True,
                    creationflags=_WIN_CREATION_FLAGS,
                )
                if res_encode.returncode != 0 or not out_mp4.is_file():
                    raise RuntimeError(f"ffmpeg explainer encode failed: {(res_encode.stderr or '')[-400:]}")

                storyboard, yt_meta, total_sec = _recompute_storyboard_timings(storyboard, yt_meta)
                if yt_meta.get("chapters_text"):
                    desc = str(yt_meta.get("description") or "").split("\n\nChapters:\n")[0].strip()
                    yt_meta["description"] = f"{desc}\n\nChapters:\n{yt_meta['chapters_text']}".strip()

                video.storyboard_json = json.dumps(storyboard)
                video.youtube_meta_json = json.dumps(yt_meta)
                video.media_rel_path = out_rel
                video.duration_seconds = total_sec
                video.status = "ready"
                video.error_message = ""
                video.updated_at = datetime.now(timezone.utc)
                db.commit()
            finally:
                shutil.rmtree(work_dir, ignore_errors=True)
        except Exception as exc:
            video.status = "failed"
            video.error_message = _sanitize_error(exc)
            video.updated_at = datetime.now(timezone.utc)
            db.commit()


def run_omni_clip_job(
    video_id: int,
    prompt: str,
    duration_sec: int = 8,
    resolution: str = "720p",
    aspect_ratio: str = "16:9",
) -> None:
    """Generate a Gemini Omni 1.2 Flash visual clip and cache it locally as MP4."""
    with database.SessionLocal() as db:
        video = db.get(StudioVideo, video_id)
        if not video:
            return
        api_key = ""
        try:
            cfg = get_ai_config(db, include_secret=True)
            api_key = (cfg.get("gemini_api_key") or "").strip()
            if not api_key:
                raise AiUnavailableError("Gemini API key is not configured in AI Settings.")

            body = _call_gemini_interactions(
                api_key,
                {
                    "model": OMNI_MODEL,
                    "input": [{"type": "text", "text": prompt.strip()}],
                    "response_format": {
                        "type": "video",
                        "delivery": "uri",
                        "aspect_ratio": aspect_ratio,
                        "duration": f"{duration_sec}s",
                        "resolution": resolution,
                    },
                },
                timeout=600,
            )

            vid_part = _extract_interaction_video(body)
            media_root = get_media_root()
            out_rel = f"videos/omni_{video.id}.mp4"
            out_mp4 = media_root / out_rel
            out_mp4.parent.mkdir(parents=True, exist_ok=True)

            if vid_part.get("data"):
                out_mp4.write_bytes(base64.b64decode(vid_part["data"]))
            elif vid_part.get("uri"):
                uri = vid_part["uri"]
                file_match = re.search(r"files/([^/:?]+)", uri)
                if not file_match:
                    raise RuntimeError("Could not parse Gemini File ID from generated video URI.")
                file_id = file_match.group(1)

                # Poll Files API until ACTIVE (short timeout per request, no secrets in URLs)
                for _ in range(36):
                    st_resp = requests.get(
                        f"https://generativelanguage.googleapis.com/v1beta/files/{file_id}",
                        headers={"x-goog-api-key": api_key},
                        timeout=15,
                    )
                    if st_resp.status_code == 200:
                        state_obj = st_resp.json()
                        state_val = str(state_obj.get("state") or "").upper()
                        if state_val == "ACTIVE" or not state_val:
                            break
                        if state_val == "FAILED":
                            raise RuntimeError("Gemini video file processing failed.")
                    elif st_resp.status_code == 404:
                        break
                    time.sleep(5)

                dl_resp = requests.get(
                    f"https://generativelanguage.googleapis.com/v1beta/files/{file_id}:download?alt=media",
                    headers={"x-goog-api-key": api_key},
                    timeout=120,
                )
                if dl_resp.status_code != 200 or not dl_resp.content:
                    raise RuntimeError(f"Failed to download generated clip (HTTP {dl_resp.status_code}).")
                out_mp4.write_bytes(dl_resp.content)
            else:
                raise RuntimeError("Gemini Omni returned no video payload.")

            # Extract 1st frame thumbnail if ffmpeg is present
            ffmpeg = resolve_ffmpeg_exe()
            if ffmpeg and out_mp4.is_file():
                thumb_rel = f"thumbnails/vid_{video.id}.png"
                thumb_path = media_root / thumb_rel
                thumb_path.parent.mkdir(parents=True, exist_ok=True)
                res_thumb = subprocess.run(
                    [ffmpeg, "-y", "-i", str(out_mp4), "-frames:v", "1", "-q:v", "2", str(thumb_path)],
                    capture_output=True,
                    text=True,
                    creationflags=_WIN_CREATION_FLAGS,
                )
                if res_thumb.returncode == 0 and thumb_path.is_file():
                    video.thumbnail_rel_path = thumb_rel

            spec = _get_factory_spec(video.factory_id)
            factory_name = spec.name if spec else (video.factory_id or "CogWorks")
            yt_meta = {
                "title": video.title[:100],
                "description": f"{prompt.strip()}\n\nGenerated in CogWorks ({factory_name}) with {OMNI_MODEL}.",
                "tags": [factory_name.lower(), "cogworks", "visual intuition", "gemini omni"],
                "category": "Education",
            }

            video.media_rel_path = out_rel
            video.duration_seconds = duration_sec
            video.status = "ready"
            video.error_message = ""
            video.model_used = f"gemini/{OMNI_MODEL}"
            video.youtube_meta_json = json.dumps(yt_meta)
            video.updated_at = datetime.now(timezone.utc)
            db.commit()
        except Exception as exc:
            video.status = "failed"
            video.error_message = _sanitize_error(exc, api_key)
            video.updated_at = datetime.now(timezone.utc)
            db.commit()
