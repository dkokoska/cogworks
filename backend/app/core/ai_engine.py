"""Shared AI engine routing between local Ollama (Gemma 4) and Gemini."""

from __future__ import annotations

import base64
import io
import ipaddress
import json
import os
import re
from typing import Any, Iterator, Optional
from urllib.parse import urlparse

import requests
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.models import AppSetting

DEFAULT_AI_SETTINGS = {
    "provider_mode": "hybrid",  # ollama | hybrid | gemini
    "ollama_url": "http://127.0.0.1:11434",
    "ollama_model": "gemma4:e4b",
    "gemini_api_key": "",
    "gemini_model": "gemini-4-hydrogen",
    "learning_mode_default": "true",
}


_TAILSCALE_CGNAT = ipaddress.ip_network("100.64.0.0/10")
_GEMINI_MODEL_RE = re.compile(r"^[A-Za-z0-9._-]{1,80}$")


def validate_ollama_url(url: str) -> str:
    cleaned = (url or "").strip().rstrip("/")
    if not cleaned:
        raise ValueError("Ollama URL cannot be empty.")
    parsed = urlparse(cleaned)
    if parsed.scheme not in ("http", "https"):
        raise ValueError("Ollama URL must use http:// or https://.")
    if parsed.username or parsed.password:
        raise ValueError("Credentials in Ollama URL are not allowed.")
    host = (parsed.hostname or "").strip().lower().rstrip(".")
    if not host:
        raise ValueError("Ollama URL must include a valid hostname or IP.")
    if host in ("localhost", "localhost.localdomain") or host.endswith((".localhost", ".local")):
        return cleaned
    try:
        ip_obj = ipaddress.ip_address(host)
    except ValueError as exc:
        raise ValueError(
            "Ollama URL must target localhost, a private LAN IP, Tailscale (100.64.0.0/10), or a .local host."
        ) from exc
    if ip_obj.version == 6 and ip_obj.ipv4_mapped is not None:
        ip_obj = ip_obj.ipv4_mapped
    if ip_obj.is_link_local or ip_obj.is_multicast or ip_obj.is_unspecified:
        raise ValueError("Link-local, multicast, or unspecified IPs are not allowed for Ollama URL.")
    if ip_obj.is_loopback or ip_obj.is_private:
        return cleaned
    if ip_obj.version == 4 and ip_obj in _TAILSCALE_CGNAT:
        return cleaned
    raise ValueError("Public IP addresses are not allowed for Ollama URL.")


def validate_gemini_model(model: str) -> str:
    cleaned = (model or "").strip()
    if not _GEMINI_MODEL_RE.fullmatch(cleaned):
        raise ValueError("Invalid Gemini model identifier.")
    return cleaned


def _redact_secret(text: str, secret: str) -> str:
    out = str(text or "")
    if secret:
        out = out.replace(secret, "[REDACTED]")
    return out


class AiUnavailableError(RuntimeError):
    """Raised when neither local Ollama nor Gemini can fulfill a request."""


def ensure_default_settings(db: Session) -> None:
    """Seed missing AI settings keys idempotently."""
    existing = {row.key for row in db.scalars(select(AppSetting)).all()}
    added = False
    for key, default_val in DEFAULT_AI_SETTINGS.items():
        if key not in existing:
            seed_val = default_val
            if key == "ollama_url":
                seed_val = (os.environ.get("OLLAMA_URL") or default_val).strip().rstrip("/")
            db.add(AppSetting(key=key, value=seed_val))
            added = True
    if added:
        db.commit()


def get_ai_config(db: Session, include_secret: bool = True) -> dict[str, Any]:
    """Read persisted AI routing configuration with env fallbacks."""
    ensure_default_settings(db)
    rows = {row.key: row.value for row in db.scalars(select(AppSetting)).all()}
    ollama_url = (rows.get("ollama_url") or os.environ.get("OLLAMA_URL") or DEFAULT_AI_SETTINGS["ollama_url"]).strip().rstrip("/")
    ollama_model = (rows.get("ollama_model") or DEFAULT_AI_SETTINGS["ollama_model"]).strip()
    gemini_key = (rows.get("gemini_api_key") or os.environ.get("GEMINI_API_KEY") or "").strip()
    gemini_model = (rows.get("gemini_model") or DEFAULT_AI_SETTINGS["gemini_model"]).strip()
    provider_mode = (rows.get("provider_mode") or DEFAULT_AI_SETTINGS["provider_mode"]).strip().lower()
    if provider_mode not in {"ollama", "hybrid", "gemini"}:
        provider_mode = "hybrid"
    learning_mode_default = (rows.get("learning_mode_default") or "true").strip().lower() == "true"

    masked_hint = ""
    if gemini_key:
        masked_hint = f"{gemini_key[:4]}...{gemini_key[-4:]}" if len(gemini_key) > 8 else "configured"

    cfg: dict[str, Any] = {
        "provider_mode": provider_mode,
        "ollama_url": ollama_url,
        "ollama_model": ollama_model,
        "gemini_model": gemini_model,
        "has_gemini_key": bool(gemini_key),
        "gemini_key_hint": masked_hint,
        "learning_mode_default": learning_mode_default,
    }
    if include_secret:
        cfg["gemini_api_key"] = gemini_key
    return cfg


def update_ai_config(db: Session, updates: dict[str, Any]) -> dict[str, Any]:
    """Persist AI settings safely (never overwrite key with empty unless explicitly cleared)."""
    ensure_default_settings(db)
    allowed = {
        "provider_mode",
        "ollama_url",
        "ollama_model",
        "gemini_model",
        "learning_mode_default",
    }
    for key in allowed:
        if key in updates and updates[key] is not None:
            val = str(updates[key]).strip()
            if key == "ollama_url":
                val = validate_ollama_url(val)
            elif key == "gemini_model":
                val = validate_gemini_model(val)
            elif key == "learning_mode_default":
                val = "true" if str(updates[key]).lower() in {"true", "1", "yes"} else "false"
            row = db.get(AppSetting, key)
            if row:
                row.value = val
            else:
                db.add(AppSetting(key=key, value=val))

    if "gemini_api_key" in updates and updates["gemini_api_key"] is not None:
        raw_key = str(updates["gemini_api_key"]).strip()
        if raw_key != "__UNCHANGED__":
            row = db.get(AppSetting, "gemini_api_key")
            if row:
                row.value = raw_key
            else:
                db.add(AppSetting(key="gemini_api_key", value=raw_key))

    db.commit()
    return get_ai_config(db, include_secret=False)


def probe_ai_status(db: Session) -> dict[str, Any]:
    """Check Ollama server reachability & available local models plus Gemini key availability."""
    cfg = get_ai_config(db, include_secret=True)
    ollama_ok = False
    ollama_models: list[str] = []
    ollama_error = ""
    try:
        resp = requests.get(f"{cfg['ollama_url']}/api/tags", timeout=2.5)
        if resp.status_code == 200:
            data = resp.json()
            ollama_models = [str(m.get("name") or "") for m in data.get("models", []) if isinstance(m, dict) and m.get("name")]
            ollama_ok = True
        else:
            ollama_error = f"HTTP {resp.status_code}"
    except Exception as exc:
        ollama_error = str(exc)

    return {
        "provider_mode": cfg["provider_mode"],
        "ollama_reachable": ollama_ok,
        "ollama_url": cfg["ollama_url"],
        "ollama_model": cfg["ollama_model"],
        "ollama_model_installed": cfg["ollama_model"] in ollama_models,
        "ollama_models": ollama_models,
        "ollama_error": ollama_error,
        "gemini_configured": bool(cfg["has_gemini_key"]),
        "gemini_model": cfg["gemini_model"],
    }


def _call_ollama_chat(
    ollama_url: str,
    model: str,
    system_prompt: str,
    user_prompt: str,
    history: Optional[list[dict[str, str]]] = None,
    temperature: float = 0.35,
    timeout: int = 45,
) -> tuple[str, str]:
    messages: list[dict[str, str]] = [{"role": "system", "content": system_prompt}]
    for item in history or []:
        role = item.get("role", "user")
        content = item.get("content", "")
        if role in {"user", "assistant"} and content:
            messages.append({"role": role, "content": content})
    messages.append({"role": "user", "content": user_prompt})

    resp = requests.post(
        f"{ollama_url}/api/chat",
        json={
            "model": model,
            "messages": messages,
            "stream": False,
            "options": {"temperature": temperature},
        },
        timeout=timeout,
    )
    if resp.status_code != 200:
        raise AiUnavailableError(f"Ollama returned HTTP {resp.status_code}: {resp.text[:200]}")
    body = resp.json()
    content = str(body.get("message", {}).get("content") or "").strip()
    if not content:
        raise AiUnavailableError("Ollama returned an empty response.")
    return content, f"ollama/{model}"


def _extract_gemini_parts_text(parts: list[Any]) -> str:
    """Join Gemini candidate text parts while excluding thinking blocks unless no other text exists."""
    visible = "".join(str(p.get("text") or "") for p in parts if isinstance(p, dict) and not p.get("thought")).strip()
    if visible:
        return visible
    return "".join(str(p.get("text") or "") for p in parts if isinstance(p, dict)).strip()


def _call_gemini_generate(
    api_key: str,
    model: str,
    system_prompt: str,
    user_prompt: str,
    history: Optional[list[dict[str, str]]] = None,
    temperature: float = 0.35,
    timeout: int = 45,
) -> tuple[str, str]:
    if not api_key:
        raise AiUnavailableError("Gemini API key is not configured.")
    contents: list[dict[str, Any]] = []
    for item in history or []:
        role = "model" if item.get("role") == "assistant" else "user"
        text = item.get("content", "")
        if text:
            contents.append({"role": role, "parts": [{"text": text}]})
    contents.append({"role": "user", "parts": [{"text": user_prompt}]})

    safe_model = validate_gemini_model(model)
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{safe_model}:generateContent"
    try:
        resp = requests.post(
            url,
            headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
            json={
                "systemInstruction": {"parts": [{"text": system_prompt}]},
                "contents": contents,
                "generationConfig": {"temperature": temperature},
            },
            timeout=timeout,
        )
    except Exception as exc:
        raise AiUnavailableError(_redact_secret(f"Gemini request failed: {exc}", api_key)) from exc
    if resp.status_code != 200:
        raise AiUnavailableError(_redact_secret(f"Gemini returned HTTP {resp.status_code}: {resp.text[:200]}", api_key))
    body = resp.json()
    candidates = body.get("candidates") or []
    if not candidates:
        raise AiUnavailableError("Gemini returned no candidates.")
    parts = candidates[0].get("content", {}).get("parts") or []
    text = _extract_gemini_parts_text(parts)
    if not text:
        raise AiUnavailableError("Gemini returned empty text.")
    return text, f"gemini/{safe_model}"


def generate_text(
    db: Session,
    system_prompt: str,
    user_prompt: str,
    history: Optional[list[dict[str, str]]] = None,
    temperature: float = 0.35,
) -> tuple[str, str]:
    """Route generation across local Ollama and optional Gemini according to settings."""
    cfg = get_ai_config(db, include_secret=True)
    mode = cfg["provider_mode"]
    errors: list[str] = []

    if mode in {"ollama", "hybrid"}:
        try:
            return _call_ollama_chat(
                cfg["ollama_url"],
                cfg["ollama_model"],
                system_prompt,
                user_prompt,
                history=history,
                temperature=temperature,
            )
        except Exception as exc:
            errors.append(f"Ollama: {exc}")
            if mode == "ollama":
                raise AiUnavailableError("; ".join(errors)) from exc

    if mode in {"gemini", "hybrid"}:
        try:
            return _call_gemini_generate(
                cfg.get("gemini_api_key", ""),
                cfg["gemini_model"],
                system_prompt,
                user_prompt,
                history=history,
                temperature=temperature,
            )
        except Exception as exc:
            errors.append(f"Gemini: {exc}")

    raise AiUnavailableError(" | ".join(errors) or "No AI provider available.")


def _prepare_image_for_vision(content_bytes: bytes, mime_type: str, max_dim: int = 1600) -> tuple[bytes, str]:
    """EXIF-transpose and downscale/compress oversized images for reliable local & cloud vision OCR."""
    if not mime_type.startswith("image/"):
        return content_bytes, mime_type
    try:
        from PIL import Image, ImageOps

        with Image.open(io.BytesIO(content_bytes)) as opened:
            orig_orientation = opened.getexif().get(274, 1)
            img = ImageOps.exif_transpose(opened)
            needs_convert = mime_type not in {"image/jpeg", "image/png", "image/webp"}
            needs_resize = max(img.size) > max_dim
            needs_compress = len(content_bytes) > 450_000
            if not (needs_convert or needs_resize or needs_compress or orig_orientation != 1):
                return content_bytes, mime_type

            if needs_resize:
                img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)

            if img.mode in {"RGBA", "LA", "P"}:
                rgba = img.convert("RGBA")
                bg = Image.new("RGB", rgba.size, (255, 255, 255))
                bg.paste(rgba, mask=rgba.split()[3])
                img = bg
            elif img.mode != "RGB":
                img = img.convert("RGB")

            buf = io.BytesIO()
            img.save(buf, format="JPEG", quality=85, optimize=True)
            return buf.getvalue(), "image/jpeg"
    except Exception:
        return content_bytes, mime_type


def _extract_page_text_fallback(raw_page: str) -> str:
    """Clean markdown fences and recover `"text"` content if a vision model emits slightly malformed JSON."""
    cleaned = raw_page.strip()
    fence = re.match(r"^```(?:json)?\s*(.*?)\s*```$", cleaned, re.DOTALL)
    if fence:
        cleaned = fence.group(1).strip()

    m = re.search(r'"text"\s*:\s*"(.*?)"(?=\s*,\s*"detected_[a-z_]+"\s*:|\s*\}\s*$)', cleaned, re.DOTALL)
    if not m:
        m = re.search(r'"text"\s*:\s*"(.*)', cleaned, re.DOTALL)
    if m:
        candidate = m.group(1).rstrip()
        if candidate.endswith("}"):
            candidate = candidate[:-1].rstrip()
        if candidate.endswith('"'):
            candidate = candidate[:-1]
        candidate = candidate.replace('\\"', '"').replace("\\n", "\n").strip()
        if candidate:
            return candidate
    return cleaned


def generate_multimodal_text(
    db: Session,
    system_prompt: str,
    user_prompt: str,
    mime_type: str,
    content_bytes: bytes,
    temperature: float = 0.1,
    timeout: int = 90,
) -> tuple[str, str]:
    """Send image or PDF bytes to Gemini inlineData or local Ollama vision model."""
    cfg = get_ai_config(db, include_secret=True)
    mode = cfg["provider_mode"]
    content_bytes, mime_type = _prepare_image_for_vision(content_bytes, mime_type)
    b64 = base64.b64encode(content_bytes).decode("ascii")
    errors: list[str] = []

    if mode in {"gemini", "hybrid"} and cfg.get("gemini_api_key"):
        gem_key = cfg["gemini_api_key"]
        try:
            safe_model = validate_gemini_model(cfg["gemini_model"])
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{safe_model}:generateContent"
            resp = requests.post(
                url,
                headers={"x-goog-api-key": gem_key, "Content-Type": "application/json"},
                json={
                    "systemInstruction": {"parts": [{"text": system_prompt}]},
                    "contents": [
                        {
                            "role": "user",
                            "parts": [
                                {"text": user_prompt},
                                {"inlineData": {"mimeType": mime_type, "data": b64}},
                            ],
                        }
                    ],
                    "generationConfig": {"temperature": temperature},
                },
                timeout=timeout,
            )
            if resp.status_code != 200:
                raise AiUnavailableError(_redact_secret(f"Gemini returned HTTP {resp.status_code}: {resp.text[:200]}", gem_key))
            body = resp.json()
            parts = ((body.get("candidates") or [{}])[0].get("content", {}) or {}).get("parts") or []
            text = _extract_gemini_parts_text(parts)
            if not text:
                raise AiUnavailableError("Gemini returned empty multimodal text.")
            return text, f"gemini/{safe_model}"
        except Exception as exc:
            errors.append(_redact_secret(f"Gemini: {exc}", gem_key))

    if mode in {"ollama", "hybrid"} and mime_type.startswith("image/"):
        try:
            resp = requests.post(
                f"{cfg['ollama_url']}/api/chat",
                json={
                    "model": cfg["ollama_model"],
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt, "images": [b64]},
                    ],
                    "stream": False,
                    "options": {"temperature": temperature},
                },
                timeout=timeout,
            )
            if resp.status_code != 200:
                raise AiUnavailableError(f"Ollama returned HTTP {resp.status_code}: {resp.text[:200]}")
            text = str(resp.json().get("message", {}).get("content") or "").strip()
            if not text:
                raise AiUnavailableError("Ollama returned empty vision response.")
            return text, f"ollama/{cfg['ollama_model']}"
        except Exception as exc:
            errors.append(f"Ollama: {exc}")

    raise AiUnavailableError(" | ".join(errors) or f"No multimodal provider available for {mime_type}.")


def generate_multimodal_multi_text(
    db: Session,
    system_prompt: str,
    user_prompt: str,
    attachments: list[tuple[str, str, bytes]],
    temperature: float = 0.1,
    timeout: int = 120,
) -> tuple[str, str]:
    """Send multiple ordered image/PDF attachments to Gemini (single stitched call) or Ollama vision (per-page stitched)."""
    if not attachments:
        raise ValueError("No attachments provided for multimodal transcription.")

    cfg = get_ai_config(db, include_secret=True)
    mode = cfg["provider_mode"]
    prepared_attachments = [
        (label, *_prepare_image_for_vision(content_bytes, mime_type)[::-1])
        for label, mime_type, content_bytes in attachments
    ]
    errors: list[str] = []

    if mode in {"gemini", "hybrid"} and cfg.get("gemini_api_key"):
        gem_key = cfg["gemini_api_key"]
        try:
            safe_model = validate_gemini_model(cfg["gemini_model"])
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{safe_model}:generateContent"
            parts: list[dict[str, Any]] = [{"text": user_prompt}]
            for idx, (label, mime_type, content_bytes) in enumerate(prepared_attachments, start=1):
                b64 = base64.b64encode(content_bytes).decode("ascii")
                parts.append({"text": f"--- Page {idx} of {len(prepared_attachments)} ({label}) ---"})
                parts.append({"inlineData": {"mimeType": mime_type, "data": b64}})

            resp = requests.post(
                url,
                headers={"x-goog-api-key": gem_key, "Content-Type": "application/json"},
                json={
                    "systemInstruction": {"parts": [{"text": system_prompt}]},
                    "contents": [{"role": "user", "parts": parts}],
                    "generationConfig": {"temperature": temperature},
                },
                timeout=timeout,
            )
            if resp.status_code != 200:
                raise AiUnavailableError(_redact_secret(f"Gemini returned HTTP {resp.status_code}: {resp.text[:200]}", gem_key))
            body = resp.json()
            cand_parts = ((body.get("candidates") or [{}])[0].get("content", {}) or {}).get("parts") or []
            text = _extract_gemini_parts_text(cand_parts)
            if not text:
                raise AiUnavailableError("Gemini returned empty multimodal text.")
            return text, f"gemini/{safe_model}"
        except Exception as exc:
            errors.append(_redact_secret(f"Gemini: {exc}", gem_key))

    if mode in {"ollama", "hybrid"} and all(mime.startswith("image/") for _, mime, _ in prepared_attachments):
        try:
            page_texts: list[str] = []
            meta: dict[str, str] = {"detected_student": "", "detected_class_period": "", "detected_title": ""}
            total = len(prepared_attachments)
            for idx, (label, _mime_type, content_bytes) in enumerate(prepared_attachments, start=1):
                b64 = base64.b64encode(content_bytes).decode("ascii")
                page_prompt = (
                    f"Transcribe ONLY this single page (Page {idx} of {total}, file '{label}') verbatim. "
                    "Preserve paragraph breaks with blank lines."
                    + (
                        " Capture student name, class period, and essay title from the header if visible."
                        if idx == 1
                        else " Do not invent other pages."
                    )
                )
                resp = requests.post(
                    f"{cfg['ollama_url']}/api/chat",
                    json={
                        "model": cfg["ollama_model"],
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": page_prompt, "images": [b64]},
                        ],
                        "stream": False,
                        "options": {"temperature": temperature},
                    },
                    timeout=timeout,
                )
                if resp.status_code != 200:
                    raise AiUnavailableError(f"Ollama returned HTTP {resp.status_code} on page {idx}: {resp.text[:200]}")
                raw_page = str(resp.json().get("message", {}).get("content") or "").strip()
                parsed_page = _extract_json_block(raw_page)
                if isinstance(parsed_page, dict):
                    page_txt = str(parsed_page.get("text") or "").strip()
                    for k in ("detected_student", "detected_class_period", "detected_title"):
                        if not meta[k] and parsed_page.get(k):
                            meta[k] = str(parsed_page[k]).strip()
                    if not page_txt:
                        page_txt = _extract_page_text_fallback(raw_page)
                else:
                    page_txt = _extract_page_text_fallback(raw_page)
                if page_txt:
                    page_texts.append(page_txt)

            combined = "\n\n".join(page_texts).strip()
            if not combined:
                raise AiUnavailableError("Ollama returned empty vision response across pages.")
            return json.dumps({**meta, "text": combined}), f"ollama/{cfg['ollama_model']}"
        except Exception as exc:
            errors.append(f"Ollama: {exc}")

    raise AiUnavailableError(" | ".join(errors) or "No multimodal provider available for multi-page upload.")


def _stream_ollama_chat(
    ollama_url: str,
    model: str,
    system_prompt: str,
    user_prompt: str,
    history: Optional[list[dict[str, str]]] = None,
    temperature: float = 0.35,
    timeout: int = 60,
) -> Iterator[str]:
    messages: list[dict[str, str]] = [{"role": "system", "content": system_prompt}]
    for item in history or []:
        role = item.get("role", "user")
        content = item.get("content", "")
        if role in {"user", "assistant"} and content:
            messages.append({"role": role, "content": content})
    messages.append({"role": "user", "content": user_prompt})

    resp = requests.post(
        f"{ollama_url}/api/chat",
        json={
            "model": model,
            "messages": messages,
            "stream": True,
            "options": {"temperature": temperature},
        },
        stream=True,
        timeout=timeout,
    )
    if resp.status_code != 200:
        detail = resp.text[:200]
        resp.close()
        raise AiUnavailableError(f"Ollama returned HTTP {resp.status_code}: {detail}")

    def _gen() -> Iterator[str]:
        try:
            resp.encoding = "utf-8"
            for line in resp.iter_lines(decode_unicode=True):
                if not line:
                    continue
                try:
                    chunk = json.loads(line)
                except Exception:
                    continue
                delta = str(chunk.get("message", {}).get("content") or "")
                if delta:
                    yield delta
                if chunk.get("done"):
                    break
        finally:
            resp.close()

    return _gen()


def _stream_gemini_generate(
    api_key: str,
    model: str,
    system_prompt: str,
    user_prompt: str,
    history: Optional[list[dict[str, str]]] = None,
    temperature: float = 0.35,
    timeout: int = 60,
) -> Iterator[str]:
    if not api_key:
        raise AiUnavailableError("Gemini API key is not configured.")
    contents: list[dict[str, Any]] = []
    for item in history or []:
        role = "model" if item.get("role") == "assistant" else "user"
        text = item.get("content", "")
        if text:
            contents.append({"role": role, "parts": [{"text": text}]})
    contents.append({"role": "user", "parts": [{"text": user_prompt}]})

    safe_model = validate_gemini_model(model)
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{safe_model}:streamGenerateContent?alt=sse"
    try:
        resp = requests.post(
            url,
            headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
            json={
                "systemInstruction": {"parts": [{"text": system_prompt}]},
                "contents": contents,
                "generationConfig": {"temperature": temperature},
            },
            stream=True,
            timeout=timeout,
        )
    except Exception as exc:
        raise AiUnavailableError(_redact_secret(f"Gemini stream failed: {exc}", api_key)) from exc
    if resp.status_code != 200:
        detail = _redact_secret(resp.text[:200], api_key)
        resp.close()
        raise AiUnavailableError(f"Gemini returned HTTP {resp.status_code}: {detail}")

    def _gen() -> Iterator[str]:
        try:
            resp.encoding = "utf-8"
            for line in resp.iter_lines(decode_unicode=True):
                if not line or not line.startswith("data:"):
                    continue
                payload = line[5:].strip()
                if not payload or payload == "[DONE]":
                    break
                try:
                    body = json.loads(payload)
                except Exception:
                    continue
                candidates = body.get("candidates") or []
                if not candidates:
                    continue
                parts = candidates[0].get("content", {}).get("parts") or []
                text = _extract_gemini_parts_text(parts)
                if text:
                    yield text
        finally:
            resp.close()

    return _gen()


def stream_text(
    db: Session,
    system_prompt: str,
    user_prompt: str,
    history: Optional[list[dict[str, str]]] = None,
    temperature: float = 0.35,
) -> tuple[str, Iterator[str]]:
    """Open a streaming generation across local Ollama and optional Gemini."""
    cfg = get_ai_config(db, include_secret=True)
    mode = cfg["provider_mode"]
    errors: list[str] = []

    if mode in {"ollama", "hybrid"}:
        try:
            it = _stream_ollama_chat(
                cfg["ollama_url"],
                cfg["ollama_model"],
                system_prompt,
                user_prompt,
                history=history,
                temperature=temperature,
            )
            return f"ollama/{cfg['ollama_model']}", it
        except Exception as exc:
            errors.append(f"Ollama: {exc}")
            if mode == "ollama":
                raise AiUnavailableError("; ".join(errors)) from exc

    if mode in {"gemini", "hybrid"}:
        try:
            it = _stream_gemini_generate(
                cfg.get("gemini_api_key", ""),
                cfg["gemini_model"],
                system_prompt,
                user_prompt,
                history=history,
                temperature=temperature,
            )
            return f"gemini/{cfg['gemini_model']}", it
        except Exception as exc:
            errors.append(f"Gemini: {exc}")

    raise AiUnavailableError(" | ".join(errors) or "No AI provider available.")


def build_socratic_system_prompt(
    factory_name: str,
    topic: str,
    context_text: str,
    reveal_answer: bool = False,
    citations: Optional[list[dict[str, Any]]] = None,
) -> str:
    """Build Athena's system prompt with optional library citation context."""
    style_rule = (
        "Provide a clear, complete mechanistic explanation with explicit electron/physical reasoning."
        if reveal_answer
        else "Coach Socratically: validate any correct intuition first, give one sharp physical/chemical clue, and end with ONE targeted check-question so the learner figures out the next step instead of reading a spoiler."
    )
    cite_block = ""
    if citations:
        lines = []
        for idx, c in enumerate(citations[:5], start=1):
            lines.append(f"[{idx}] {c.get('factory_name') or c.get('factory_id')} · {c.get('title')}: {c.get('snippet') or ''}")
        cite_block = (
            "\n\nLearner Library Excerpts (cite inline as [1], [2], etc. when relevant):\n"
            + "\n".join(lines)
        )
    return (
        f"You are Athena, CogWorks' {factory_name} Socratic Coach. Focus topic: {topic}. "
        f"Context: {context_text}. {style_rule} Keep answers tight, concrete, and structured.{cite_block}"
    )


def _offline_tutor_fallback(topic: str, context_text: str, reveal_answer: bool) -> str:
    if reveal_answer:
        return (
            f"**Athena · Offline Guide ({topic})**\n\n"
            f"Local Ollama (`gemma4:e4b`) and Gemini are not reachable right now, so here is the core principle:\n"
            f"{context_text or 'Trace electron density from electron-rich (HOMO / nucleophile / base) toward electron-poor (LUMO / electrophile / acidic H), checking sterics, stability of intermediates, and solvent.'}"
        )
    return (
        f"**Athena · Socratic Hint ({topic} — Offline Mode)**\n\n"
        f"Local AI isn't running yet, so let's reason step-by-step using first principles:\n"
        f"1. Identify the highest-energy electron pair (nucleophile or base) and the lowest-energy sink (electrophile or acidic proton).\n"
        f"2. Ask yourself: *Which species best stabilizes charge in the conjugate base or transition state (Atom, Resonance, Induction, Orbital)?*\n\n"
        f"Context cue: {context_text or topic}\n\n"
        f"*(Start Ollama with `gemma4:e4b` or add a Gemini key in AI Settings for live conversational tutoring.)*"
    )


def socratic_tutor_reply(
    db: Session,
    factory_name: str,
    topic: str,
    context_text: str,
    user_message: str,
    history: Optional[list[dict[str, str]]] = None,
    reveal_answer: bool = False,
    citations: Optional[list[dict[str, Any]]] = None,
) -> tuple[str, str]:
    """Generate a Socratic coaching response (with deterministic fallback if offline)."""
    system_prompt = build_socratic_system_prompt(factory_name, topic, context_text, reveal_answer, citations=citations)
    try:
        return generate_text(db, system_prompt, user_message, history=history, temperature=0.35)
    except AiUnavailableError:
        return _offline_tutor_fallback(topic, context_text, reveal_answer), "offline-heuristic"


def stream_socratic_tutor_reply(
    db: Session,
    factory_name: str,
    topic: str,
    context_text: str,
    user_message: str,
    history: Optional[list[dict[str, str]]] = None,
    reveal_answer: bool = False,
    citations: Optional[list[dict[str, Any]]] = None,
) -> tuple[str, Iterator[str]]:
    """Stream Athena's coaching response token-by-token (falling back offline cleanly)."""
    system_prompt = build_socratic_system_prompt(factory_name, topic, context_text, reveal_answer, citations=citations)
    try:
        return stream_text(db, system_prompt, user_message, history=history, temperature=0.35)
    except AiUnavailableError:
        fallback = _offline_tutor_fallback(topic, context_text, reveal_answer)
        return "offline-heuristic", iter([fallback])


def _extract_json_block(raw: str) -> Optional[dict[str, Any]]:
    raw = raw.strip()
    fence_match = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", raw, re.DOTALL)
    candidate = fence_match.group(1) if fence_match else raw
    brace_match = re.search(r"\{.*\}", candidate, re.DOTALL)
    if not brace_match:
        return None
    snippet = brace_match.group(0)
    for strict in (True, False):
        try:
            parsed = json.loads(snippet, strict=strict)
            if isinstance(parsed, dict):
                return parsed
        except Exception:
            continue
    return None


def _heuristic_rubric_grade(
    rubric_criteria: list[str],
    model_answer: str,
    user_answer: str,
) -> dict[str, Any]:
    """Deterministic keyword/concept rubric scorer used when offline."""
    answer_lower = user_answer.lower()
    tokens = set(re.findall(r"[a-z0-9]{3,}", answer_lower))
    criteria_scores = []
    strengths = []
    gaps = []
    hits = 0

    for crit in rubric_criteria:
        crit_tokens = [
            w for w in re.findall(r"[a-z0-9]{3,}", crit.lower())
            if w not in {"the", "and", "for", "with", "that", "from", "why", "how", "explain", "state"}
        ]
        matched = any(t in tokens or t in answer_lower for t in crit_tokens)
        criteria_scores.append({"criterion": crit, "met": matched})
        if matched:
            hits += 1
            strengths.append(crit)
        else:
            gaps.append(crit)

    total = max(1, len(rubric_criteria))
    length_bonus = 0.1 if len(user_answer.split()) >= 18 else 0.0
    score = round(min(100.0, (hits / total) * 90.0 + length_bonus * 100.0), 1)
    if len(user_answer.strip()) < 8:
        score = 10.0

    verdict = "Strong Mastery" if score >= 80 else "Developing" if score >= 50 else "Needs Deeper Mechanism"
    return {
        "score": score,
        "verdict": verdict,
        "criteria_scores": criteria_scores,
        "strengths": strengths or ["Attempted response; connect specific electronic/steric terms to score higher."],
        "gaps": gaps,
        "next_step": "Compare your explanation line-by-line against the missed rubric points and model answer.",
        "model_answer": model_answer,
        "model_used": "offline-rubric",
    }


def grade_open_answer(
    db: Session,
    factory_name: str,
    prompt: str,
    rubric_criteria: list[str],
    model_answer: str,
    user_answer: str,
) -> dict[str, Any]:
    """Grade an open-ended learner explanation against rubric criteria."""
    system_prompt = (
        f"You are an expert {factory_name} examiner. Grade the student's answer strictly against the rubric. "
        'Respond ONLY with valid JSON: {"score": 0-100 number, "verdict": short label, '
        '"criteria_scores": [{"criterion": str, "met": bool}], '
        '"strengths": [str], "gaps": [str], "next_step": str}.'
    )
    user_prompt = (
        f"Question: {prompt}\n\n"
        f"Rubric Criteria:\n" + "\n".join(f"- {c}" for c in rubric_criteria) + "\n\n"
        f"Reference Answer: {model_answer}\n\n"
        f"Student Answer: {user_answer}"
    )
    try:
        raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.15)
        parsed = _extract_json_block(raw)
        if parsed and "score" in parsed:
            parsed["model_answer"] = model_answer
            parsed["model_used"] = model_used
            parsed.setdefault("criteria_scores", [])
            parsed.setdefault("strengths", [])
            parsed.setdefault("gaps", [])
            parsed.setdefault("next_step", "Review missed concepts in the Concept Atlas.")
            parsed.setdefault("verdict", "Graded")
            return parsed
    except Exception:
        pass

    return _heuristic_rubric_grade(rubric_criteria, model_answer, user_answer)


def generate_custom_drill(
    db: Session,
    factory_name: str,
    unit_title: str,
    topic: str,
    difficulty: str = "intermediate",
) -> dict[str, Any]:
    """Generate a fresh multiple-choice drill via AI with curated offline fallback."""
    system_prompt = (
        f"Create one crisp {difficulty} {factory_name} multiple-choice question for unit '{unit_title}' ({topic}). "
        'Respond ONLY with valid JSON: {"question": str, "options": [4 short strings], '
        '"correct_index": 0-3 int, "explanation": str, "hint": str}.'
    )
    user_prompt = f"Generate a conceptual/mechanistic {topic} question that avoids trivial memorization."
    try:
        raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.55)
        parsed = _extract_json_block(raw)
        if (
            parsed
            and isinstance(parsed.get("options"), list)
            and len(parsed["options"]) == 4
            and isinstance(parsed.get("correct_index"), int)
        ):
            parsed["unit_title"] = unit_title
            parsed["topic"] = topic
            parsed["model_used"] = model_used
            return parsed
    except Exception:
        pass

    return {
        "unit_title": unit_title,
        "topic": topic,
        "question": (
            f"[{topic}] When comparing competing pathways in {unit_title}, which factor most strongly "
            "lowers the activation barrier of a polarized transition state in a polar aprotic solvent?"
        ),
        "options": [
            "An unsolvated, compact nucleophile attacking along the C–LG σ* trajectory",
            "Hydrogen-bond caging of the anionic nucleophile by protic solvent shells",
            "Increasing steric hindrance on the α-carbon to block backside approach",
            "Using a poor leaving group such as –OH without protonation",
        ],
        "correct_index": 0,
        "hint": "Think about whether polar aprotic solvents solvate anions tightly or leave them reactive.",
        "explanation": (
            "Polar aprotic solvents solvate cations well while leaving anionic nucleophiles relatively unencumbered, "
            "dramatically accelerating concerted SN2 displacement along the backside σ* orbital."
        ),
        "model_used": "offline-generator",
    }


def explain_concept_briefly(
    db: Session,
    factory_name: str,
    term: str,
    context_text: str = "",
) -> tuple[str, str]:
    """Explain an unfamiliar term or phrase concisely with a plain-English analogy."""
    clean_term = (term or "").strip()[:120]
    if not clean_term:
        return "Select a word or short concept phrase to see an explanation.", "validation"
    system_prompt = (
        f"You are a warm, crystal-clear tutor inside CogWorks ({factory_name}). "
        "Explain the selected term or concept in AT MOST 2 short plain-English sentences followed by "
        "1 concrete everyday analogy starting with 'Analogy:'. Keep total length under 85 words, no markdown headers."
    )
    ctx_snippet = (context_text or "").strip()[:450]
    user_prompt = f"Term: {clean_term}\nContext where it appeared: {ctx_snippet or factory_name}"
    try:
        return generate_text(db, system_prompt, user_prompt, temperature=0.3)
    except AiUnavailableError:
        return (
            f"'{clean_term}' is a key term in {factory_name}. Check the Atlas Glossary or configure Ollama/Gemini in AI Settings for live custom analogies.",
            "offline-fallback",
        )


_LENS_GUIDES: dict[str, tuple[str, str]] = {
    "worked_example": (
        "Worked Step-by-Step Walkthrough",
        "Walk through a concrete numerical or mechanistic worked example step by step so the reader sees every rule in action.",
    ),
    "case_study": (
        "Real-World Case Study",
        "Show how real engineers, scientists, or practitioners applied this exact principle to ship something real or prevent a failure.",
    ),
    "blueprint": (
        "Architecture / Code Blueprint",
        "Provide a concrete engine pattern, pseudocode/C++/Python snippet, or Markdown comparison table turning the theory into practice.",
    ),
    "pitfalls": (
        "Edge Cases & Common Traps",
        "Highlight subtle misconceptions, edge cases, and failure modes with how to diagnose and fix each one.",
    ),
    "family_analogy": (
        "Intuitive Everyday Analogy",
        "Build a vivid everyday-life mental model and map every part of the analogy cleanly back to the real technical mechanism.",
    ),
}


def generate_codex_deep_dive(
    db: Session,
    factory_name: str,
    chapter_title: str,
    chapter_context: str,
    lens: str = "worked_example",
    custom_prompt: str = "",
) -> dict[str, str]:
    """Generate a rich structured Codex section extending a chapter via Ollama/Gemini with offline fallback."""
    lens_key = (lens or "worked_example").strip().lower()
    lens_label, lens_desc = _LENS_GUIDES.get(lens_key, ("Custom Deep Dive", "Explore the learner's custom angle thoroughly."))
    focus_line = custom_prompt.strip() or lens_desc

    system_prompt = (
        f"You are authoring a rich supplementary section for CogWorks ({factory_name}), chapter '{chapter_title}'. "
        f"Perspective: {lens_label} — {focus_line}. "
        "Include Markdown tables, inline code, or equations where helpful for clarity. "
        'Respond ONLY with valid JSON: {"heading": str, "body": str, "callout_kind": "analogy"|"rule"|"myth", '
        '"callout_title": str, "callout_body": str}. Keep body 2-4 crisp paragraphs (120-260 words).'
    )
    user_prompt = (
        f"Chapter: {chapter_title}\n"
        f"Existing Summary/Context:\n{(chapter_context or '')[:1400]}\n\n"
        f"Angle: {focus_line}"
    )

    try:
        raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.35)
        parsed = _extract_json_block(raw)
        if parsed and parsed.get("heading") and parsed.get("body"):
            ck = str(parsed.get("callout_kind") or "rule").lower()
            if ck not in {"analogy", "rule", "myth"}:
                ck = "rule"
            return {
                "heading": str(parsed["heading"])[:180],
                "body": str(parsed["body"]).strip(),
                "callout_kind": ck if parsed.get("callout_body") else "",
                "callout_title": str(parsed.get("callout_title") or lens_label)[:140],
                "callout_body": str(parsed.get("callout_body") or "").strip(),
                "model_used": model_used,
            }
        # Clean fallback if LLM returned plain prose instead of JSON
        return {
            "heading": f"{lens_label}: {chapter_title}",
            "body": raw.strip(),
            "callout_kind": "rule",
            "callout_title": "Key Takeaway",
            "callout_body": "Review how this perspective connects back to the chapter's interactive sandbox.",
            "model_used": model_used,
        }
    except AiUnavailableError:
        return {
            "heading": f"{lens_label}: {chapter_title}",
            "body": (
                f"**Focused Angle ({lens_label}):** {focus_line}\n\n"
                f"{(chapter_context or '').strip() or chapter_title}\n\n"
                "Try pairing this rule directly with the interactive sandbox experiments in this factory, "
                "or connect local Ollama / Gemini in **AI Settings** to synthesize a full custom worked walkthrough."
            ),
            "callout_kind": "analogy" if lens_key == "family_analogy" else "rule",
            "callout_title": f"{lens_label} Check",
            "callout_body": "Anchor every mechanism by predicting what changes first when you double the main slider.",
            "model_used": "offline-fallback",
        }


def distill_codex_material(
    db: Session,
    factory_name: str,
    chapter_title: str,
    source_text: str,
    custom_heading: str = "",
) -> dict[str, str]:
    """Distill pasted study notes, articles, or transcripts into a formatted Codex section."""
    cleaned = (source_text or "").strip()[:12000]
    if not cleaned:
        raise ValueError("Source material text cannot be empty.")

    heading_hint = custom_heading.strip()
    system_prompt = (
        f"You are distilling learner-provided study notes or transcript excerpts into a clean CogWorks Codex section "
        f"for {factory_name} ('{chapter_title}'). Preserve accurate technical details, pull out key formulas or Markdown comparison tables "
        "when present, and omit filler chatter. "
        'Respond ONLY with valid JSON: {"heading": str, "body": str, "callout_kind": "rule"|"analogy"|"myth", '
        '"callout_title": str, "callout_body": str}.'
    )
    user_prompt = (
        f"Preferred heading (optional): {heading_hint or 'Auto-pick crisp heading'}\n\n"
        f"Material to distill:\n{cleaned}"
    )

    try:
        raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.25)
        parsed = _extract_json_block(raw)
        if parsed and parsed.get("body"):
            ck = str(parsed.get("callout_kind") or "rule").lower()
            if ck not in {"analogy", "rule", "myth"}:
                ck = "rule"
            return {
                "heading": (heading_hint or str(parsed.get("heading") or f"Notes: {chapter_title}"))[:180],
                "body": str(parsed["body"]).strip(),
                "callout_kind": ck if parsed.get("callout_body") else "",
                "callout_title": str(parsed.get("callout_title") or "Distilled Summary")[:140],
                "callout_body": str(parsed.get("callout_body") or "").strip(),
                "model_used": model_used,
            }
        return {
            "heading": heading_hint or f"Study Notes: {chapter_title}",
            "body": raw.strip(),
            "callout_kind": "",
            "callout_title": "",
            "callout_body": "",
            "model_used": model_used,
        }
    except AiUnavailableError:
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", cleaned) if s.strip()]
        bullets = "\n".join(f"- {s}" for s in sentences[:6]) or cleaned[:1000]
        return {
            "heading": heading_hint or f"Distilled Notes: {chapter_title}",
            "body": f"**Key Highlights Extracted Offline:**\n\n{bullets}",
            "callout_kind": "rule",
            "callout_title": "Offline Extract Mode",
            "callout_body": "Saved locally from your pasted material. Connect Ollama or Gemini in AI Settings for AI synthesis.",
            "model_used": "offline-fallback",
        }


def narrate_formula_steps(
    db: Session,
    formula: str,
    analysis: dict[str, Any],
    factory_id: str = "",
    prefer_local: bool = True,
) -> dict[str, Any]:
    """Narrate SymPy-verified formula steps using local Ollama (e.g. gemma4:e4b) first, with Gemini/SymPy fallbacks."""
    cfg = get_ai_config(db, include_secret=True)
    parsed = bool(analysis.get("parsed"))
    rule_steps = analysis.get("rule_steps") or []
    derivatives = analysis.get("derivatives") or []
    solutions = analysis.get("solutions") or []

    facts: list[str] = [f"Formula: {formula}"]
    if factory_id:
        facts.append(f"Subject factory: {factory_id}")
    if parsed:
        if analysis.get("simplified"):
            facts.append(f"SymPy simplified: {analysis['simplified']}")
        if derivatives:
            facts.append(
                "SymPy derivatives: " + "; ".join(f"{d.get('label')} = {d.get('expr')}" for d in derivatives)
            )
        if analysis.get("integral"):
            facts.append(f"SymPy integral: {analysis['integral']}")
        if solutions:
            facts.append("SymPy solutions/critical points: " + "; ".join(str(s) for s in solutions))
        if rule_steps:
            formatted_rules = "\n".join(
                f"- {rs.get('rule')}: {rs.get('detail')} => {rs.get('expression')}"
                for rs in rule_steps[:10]
            )
            facts.append(f"Verified rule-by-rule steps:\n{formatted_rules}")
    else:
        facts.append("Note: Conceptual / non-algebraic notation (SymPy did not expand symbolically).")

    system_prompt = (
        "You are CogWorks' local math step narrator helping a family learner understand an equation clearly. "
        "CRITICAL: Every expression, sign, coefficient, and solution provided under 'Verified rule-by-rule steps' "
        "comes from SymPy and is mathematically exact. Explain WHY each step works in plain English with brief intuition "
        "in 3 to 5 short numbered points. NEVER alter or contradict SymPy's verified numbers or expressions. "
        "If conceptual notation was not parsed by SymPy, explain what each symbol represents and the core rule intuitively."
    )
    user_prompt = "\n".join(facts)

    narration = ""
    model_used = ""

    # Prioritize local Ollama (gemma4:e4b) for zero-cost local tutoring when prefer_local=True
    if prefer_local:
        try:
            narration, model_used = _call_ollama_chat(
                cfg["ollama_url"],
                cfg["ollama_model"],
                system_prompt,
                user_prompt,
                temperature=0.25,
                timeout=35,
            )
        except Exception:
            narration = ""

    # Respect configured routing or fall back to Gemini if Ollama is unavailable
    if not narration:
        try:
            narration, model_used = generate_text(
                db,
                system_prompt,
                user_prompt,
                temperature=0.25,
            )
        except AiUnavailableError:
            narration = ""

    # Final deterministic fallback from SymPy rule_steps (100% offline, never fails)
    if not narration:
        model_used = "sympy-local"
        if rule_steps:
            narration = "\n".join(
                f"{idx + 1}. **{rs.get('rule')}**: {rs.get('detail')} (`{rs.get('expression')}`)"
                for idx, rs in enumerate(rule_steps[:8])
            )
        else:
            narration = (
                f"1. Read `{formula}` carefully as a relationship between its quantities.\n"
                "2. Connect Ollama locally (`gemma4:e4b`) or add a Gemini key in AI Engine settings for a conversational walkthrough."
            )

    return {
        "formula": formula,
        "narration": narration.strip(),
        "model_used": model_used,
        "used_local": model_used.startswith("ollama/") or model_used == "sympy-local",
        "verified_by_sympy": parsed,
    }


def synthesize_concept_bridge(
    db: Session,
    factory_a_id: str,
    factory_a_name: str,
    factory_b_id: str,
    factory_b_name: str,
    graph_path: Optional[list[str]] = None,
) -> dict[str, Any]:
    """Synthesize deep shared patterns, math, and intuitions linking two CogWorks factories."""
    path_list = [str(p).strip() for p in (graph_path or []) if str(p).strip()]
    path_summary = " -> ".join(path_list) if path_list else f"{factory_a_name} <-> {factory_b_name}"

    system_prompt = (
        "You are Athena, CogWorks' interdisciplinary Polymath Coach connecting two seemingly different domains via their deepest shared "
        "mathematical, physical, or structural pattern. Keep explanations vivid, technically accurate, and accessible to curious learners. "
        'Respond ONLY with valid JSON: {"headline": str, "shared_pattern": str, "shared_formula": str, '
        '"in_a": str, "in_b": str, "mini_challenge": str}. '
        "Keep 'shared_pattern', 'in_a', and 'in_b' concise (2-3 crisp sentences each), 'shared_formula' to a genuine equation or rule (or empty string if none applies), "
        "and 'mini_challenge' to 1 intriguing thought-experiment question uniting both domains."
    )
    user_prompt = (
        f"Domain A: {factory_a_name} (id={factory_a_id})\n"
        f"Domain B: {factory_b_name} (id={factory_b_id})\n"
        f"Curriculum graph bridge path: {path_summary}\n"
        "Reveal the unifying mechanism linking Domain A and Domain B."
    )

    try:
        raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.4)
        parsed = _extract_json_block(raw)
        if parsed and parsed.get("shared_pattern") and parsed.get("in_a") and parsed.get("in_b"):
            return {
                "headline": str(parsed.get("headline") or f"{factory_a_name} <-> {factory_b_name}")[:160],
                "shared_pattern": str(parsed["shared_pattern"]).strip(),
                "shared_formula": str(parsed.get("shared_formula") or "").strip()[:160],
                "in_a": str(parsed["in_a"]).strip(),
                "in_b": str(parsed["in_b"]).strip(),
                "mini_challenge": str(
                    parsed.get("mini_challenge")
                    or f"Predict what changes in {factory_b_name} if you double the core constraint from {factory_a_name}."
                ).strip(),
                "model_used": model_used,
            }
    except AiUnavailableError:
        pass
    except Exception:
        pass

    return {
        "headline": f"Structural Bridge: {factory_a_name} & {factory_b_name}",
        "shared_pattern": (
            f"Both {factory_a_name} and {factory_b_name} rely on constrained optimization, invariant relationships, "
            f"and feedback loops connected along the curriculum chain ({path_summary})."
        ),
        "shared_formula": "Output = Gain(State) - Cost(Constraint)",
        "in_a": (
            f"In {factory_a_name}, core state variables evolve under local rules and conservation or equilibrium boundaries."
        ),
        "in_b": (
            f"In {factory_b_name}, those same structural trade-offs reappear as system-level behavior you can test directly in its interactive labs."
        ),
        "mini_challenge": (
            f"Pick one lever you adjust in {factory_a_name}'s main sandbox—what is the exact dual quantity you'd tweak inside {factory_b_name}?"
        ),
        "model_used": "offline-fallback",
    }


def critique_sketch_reply(
    db: Session,
    factory_name: str,
    topic: str,
    user_prompt: str,
    mime_type: str,
    image_bytes: bytes,
    reveal_answer: bool = False,
) -> tuple[str, str]:
    """Critique a learner's hand-drawn diagram/derivation via multimodal Gemma 4 / Gemini."""
    style = (
        "Identify what is accurate, point out any specific error or missing label clearly, and show the corrected step."
        if reveal_answer
        else "Coach Socratically: praise what is drawn correctly first, point to one subtle flaw or missing arrow/label in the diagram, and ask ONE targeted check-question."
    )
    system_prompt = (
        f"You are Athena, CogWorks' {factory_name} Socratic visual coach. "
        f"The learner drew a sketch/diagram on their tablet chalkboard for topic: {topic}. "
        f"{style} Keep the reply concise, concrete, and formatted cleanly."
    )
    prompt = (user_prompt or "Inspect my sketch and coach me on the key idea.").strip()
    try:
        return generate_multimodal_text(
            db,
            system_prompt,
            prompt,
            mime_type=mime_type,
            content_bytes=image_bytes,
            temperature=0.35,
        )
    except AiUnavailableError:
        offline_msg = (
            f"**Athena · Visual Self-Check ({topic} — Offline Mode)**\n\n"
            f"No vision model is reachable right now, so run this 3-point check on your sketch:\n"
            f"1. **Axes, units & conservation:** Are all labels, directions, signs, or formal charges explicitly marked?\n"
            f"2. **Causal flow / arrows:** Do arrows move cleanly from source (force, electron pair, premise, input) to sink?\n"
            f"3. **Boundary case:** Test one extreme limit on your drawing — does the shape or equilibrium still make physical sense?\n\n"
            f"*(Connect Ollama Gemma 4 vision or add a Gemini key in AI Settings for live sketch critique.)*"
        )
        return offline_msg, "offline-heuristic"


def _build_offline_audio_briefing(title: str, source_text: str) -> list[dict[str, str]]:
    sentences = [
        s.strip()
        for s in re.split(r"(?<=[.!?])\s+", re.sub(r"\s+", " ", source_text or "").strip())
        if len(s.strip()) >= 20
    ]
    s1 = sentences[0] if len(sentences) > 0 else f"{title} anchors an important mental model you can test interactively."
    s2 = sentences[1] if len(sentences) > 1 else "Notice how the core variables constrain one another before plugging in numbers."
    s3 = sentences[2] if len(sentences) > 2 else "Push one parameter toward an extreme limit to see where the rule breaks or simplifies."
    return [
        {"speaker": "Host", "text": f"Today we are unpacking {title}. Why should a curious learner care about this idea?"},
        {"speaker": "Athena", "text": f"Start from the core intuition: {s1}"},
        {"speaker": "Host", "text": "Okay, that gives me the picture. What is the key mechanism or pattern underneath?"},
        {"speaker": "Athena", "text": f"{s2} Once you spot that structure, the formulas stop feeling arbitrary."},
        {"speaker": "Host", "text": "Where do people usually slip up when applying this on a real problem?"},
        {"speaker": "Athena", "text": f"Watch the edge cases! {s3} Try toggling the matching Play Lab or testing a quick recall card next."},
    ]


def generate_audio_briefing_script(
    db: Session,
    factory_name: str,
    title: str,
    source_text: str,
    focus: str = "",
) -> dict[str, Any]:
    """Generate a crisp 2-voice (Host & Athena) spoken dialogue script for a unit or note."""
    clean_title = (title or "Study Briefing").strip()[:180]
    clean_source = re.sub(r"\s+", " ", source_text or "").strip()[:5500]
    focus_line = f"\nFocus angle: {focus.strip()}" if (focus or "").strip() else ""

    system_prompt = (
        "You write crisp, engaging 2-voice educational audio briefings (like a short podcast segment) "
        "between 'Host' (curious, sharp learner asking natural questions) and 'Athena' (warm, clear Socratic expert). "
        "Use natural spoken sentences with zero markdown asterisks or raw LaTeX backslashes. "
        'Respond strictly with valid JSON: {"turns": [{"speaker": "Host"|"Athena", "text": "..."}]} (6 to 8 turns total).'
    )
    user_prompt = (
        f"Studio: {factory_name}\nTitle: {clean_title}{focus_line}\n\n"
        f"Source notes:\n{clean_source}"
    )

    try:
        raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.45)
        parsed = _extract_json_block(raw)
        raw_turns = parsed.get("turns") if isinstance(parsed, dict) else None
        if isinstance(raw_turns, list) and len(raw_turns) >= 2:
            cleaned: list[dict[str, str]] = []
            for t in raw_turns[:10]:
                if not isinstance(t, dict):
                    continue
                speaker = "Athena" if str(t.get("speaker") or "").strip().lower().startswith("athena") else "Host"
                text = str(t.get("text") or "").strip()
                if text:
                    cleaned.append({"speaker": speaker, "text": text})
            if len(cleaned) >= 2:
                return {"title": clean_title, "turns": cleaned, "model_used": model_used}
    except AiUnavailableError:
        pass
    except Exception:
        pass

    return {
        "title": clean_title,
        "turns": _build_offline_audio_briefing(clean_title, clean_source),
        "model_used": "offline-heuristic",
    }


