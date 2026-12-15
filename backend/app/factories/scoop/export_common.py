"""Standalone Print/PDF HTML, Booklet Zine, Email HTML and Markdown exporters for Scoop."""

from __future__ import annotations

import html
import io
import json
import re
import zipfile
from pathlib import Path
from typing import Any, Optional

from app.core.video_engine import resolve_media_file

from app.factories.scoop.constants import (
    ALLOWED_FONT_SCALES,
    ALLOWED_IMAGE_FITS,
    ALLOWED_IMAGE_LAYOUTS,
    ALLOWED_IMAGE_POSITIONS,
    ALLOWED_PRINT_FLOWS,
    ALLOWED_PRINT_INKS,
    ALLOWED_PRINT_MARGINS,
    ALLOWED_PRINT_PAPERS,
    DEFAULT_COLOPHON,
    _count_words,
    parse_sidebar_widgets,
)
from app.factories.scoop.media import _image_to_data_uri
from app.factories.scoop.models import ScoopIssue, ScoopSection, ScoopStory


_BOLD_RE = re.compile(r"\*\*(.+?)\*\*")
_ITALIC_RE = re.compile(r"(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)")


def _safe_accent(raw: Optional[str]) -> str:
    accent = (raw or "").strip() or "#b91c1c"
    return accent if re.match(r"^#[0-9a-fA-F]{6}$", accent) else "#b91c1c"


def _render_inline_rich_html(text: str) -> str:
    """Escape HTML first, then convert lightweight **bold**, *italic*, and newlines safely."""
    escaped = html.escape(text or "")
    escaped = _BOLD_RE.sub(r"<strong>\1</strong>", escaped)
    escaped = _ITALIC_RE.sub(r"<em>\1</em>", escaped)
    return escaped.replace("\n", "<br/>")


def render_rich_body_html(
    body: str,
    dateline_prefix: str = "",
    email_palette: Optional[dict[str, str]] = None,
) -> str:
    """Render plain text + lightweight Markdown (## heading, - bullets, > quote, --- rule, **bold**, *italic*)."""
    blocks = [b.strip() for b in re.split(r"\n\s*\n", body or "") if b.strip()]
    if not blocks:
        return ""

    out: list[str] = []
    dateline_used = False
    for blk in blocks:
        lines = [ln.rstrip() for ln in blk.splitlines() if ln.strip()]
        if not lines:
            continue
        if len(lines) == 1 and lines[0].strip() in {"---", "***", "___"}:
            if email_palette:
                out.append(f'<hr style="border:0;border-top:1px solid {email_palette["rule"]};margin:14px 0;" />')
            else:
                out.append('<hr class="body-rule" />')
            continue

        if len(lines) == 1 and re.match(r"^#{2,3}\s+", lines[0].strip()):
            heading_txt = re.sub(r"^#{2,3}\s+", "", lines[0].strip())
            if email_palette:
                out.append(
                    f'<h3 style="margin:14px 0 4px;font-size:17px;line-height:1.25;color:{email_palette["ink"]};">'
                    f"{_render_inline_rich_html(heading_txt)}</h3>"
                )
            else:
                out.append(f'<h3 class="body-subhead">{_render_inline_rich_html(heading_txt)}</h3>')
            continue

        if all(re.match(r"^[-*]\s+", ln.strip()) for ln in lines):
            items_html = "".join(
                f'<li style="margin:3px 0;">{_render_inline_rich_html(re.sub(r"^[-*]\s+", "", ln.strip()))}</li>'
                if email_palette
                else f"<li>{_render_inline_rich_html(re.sub(r'^[-*]\s+', '', ln.strip()))}</li>"
                for ln in lines
            )
            if email_palette:
                out.append(
                    f'<ul style="margin:10px 0 0;padding-left:20px;font-size:15px;line-height:1.65;color:{email_palette["ink"]};">'
                    f"{items_html}</ul>"
                )
            else:
                out.append(f'<ul class="body-list">{items_html}</ul>')
            continue

        if all(ln.strip().startswith(">") for ln in lines):
            quote_txt = "\n".join(re.sub(r"^>\s?", "", ln.strip()) for ln in lines)
            if email_palette:
                out.append(
                    f'<blockquote style="margin:12px 0;padding:8px 14px;border-left:3px solid {email_palette["accent"]};'
                    f'background:{email_palette["box_bg"]};font-style:italic;font-size:15px;color:{email_palette["ink"]};">'
                    f"{_render_inline_rich_html(quote_txt)}</blockquote>"
                )
            else:
                out.append(f'<blockquote class="inline-quote">{_render_inline_rich_html(quote_txt)}</blockquote>')
            continue

        prefix = ""
        if dateline_prefix and not dateline_used:
            prefix = dateline_prefix
            dateline_used = True

        if email_palette:
            out.append(
                f'<p style="margin:10px 0 0;font-size:15px;line-height:1.65;color:{email_palette["ink"]};">'
                f"{prefix}{_render_inline_rich_html(blk)}</p>"
            )
        else:
            out.append(f"<p>{prefix}{_render_inline_rich_html(blk)}</p>")

    return "".join(out)


def _resolve_img_src(rel_path: str, embed_images: bool) -> str:
    if not rel_path:
        return ""
    if embed_images:
        return _image_to_data_uri(rel_path)
    return f"/api/factories/scoop/media/{Path(rel_path).name}"


def _render_paragraphs_html(body: str) -> str:
    return render_rich_body_html(body)


