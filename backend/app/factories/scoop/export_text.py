"""Inline-styled Email HTML, AI Video Source Script, and Markdown exporters for Scoop."""

from __future__ import annotations

import html
import re

from app.factories.scoop.constants import (
    DEFAULT_COLOPHON,
    _count_words,
    parse_sidebar_widgets,
)
from app.factories.scoop.export_common import (
    _render_paragraphs_html,
    _resolve_img_src,
    _safe_accent,
    render_rich_body_html,
)
from app.factories.scoop.media import _image_to_data_uri
from app.factories.scoop.models import ScoopIssue

def render_issue_email_html(issue: ScoopIssue) -> str:
    """Export an inline-styled, table-safe HTML newsletter ready to paste into Gmail, Outlook, or Substack."""
    accent = _safe_accent(issue.accent_color)

    is_dark = issue.paper_theme == "dark"
    outer_bg = "#0b1120" if is_dark else "#f1f5f9"
    card_bg = "#111a2e" if is_dark else "#ffffff"
    box_bg = "#17233c" if is_dark else "#f8fafc"
    ink = "#e2e8f0" if is_dark else "#1e293b"
    muted = "#94a3b8" if is_dark else "#64748b"
    rule = "#26334d" if is_dark else "#e2e8f0"

    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    widgets = parse_sidebar_widgets(issue.sidebar_widgets_json)

    colophon_text = (getattr(issue, "colophon", "") or "").strip() or DEFAULT_COLOPHON
    email_logo = _image_to_data_uri(issue.logo_rel_path) if getattr(issue, "logo_rel_path", "") else ""
    email_logo_html = (
        f'<div style="margin-bottom:8px;"><img src="{email_logo}" alt="{html.escape(issue.masthead)}" style="max-height:52px;max-width:160px;" /></div>'
        if email_logo
        else ""
    )

    parts: list[str] = [
        f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{outer_bg};padding:24px 12px;font-family:Georgia,Times,serif;color:{ink};">',
        '<tr><td align="center">',
        f'<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:{card_bg};border:1px solid {rule};border-radius:8px;overflow:hidden;">',
        f'<tr><td style="padding:28px 28px 18px;border-bottom:3px solid {accent};text-align:center;">',
        email_logo_html,
        f'<div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:{accent};">{html.escape(issue.issue_label)} · {html.escape(issue.publish_date)}</div>',
        f'<h1 style="margin:8px 0 6px;font-size:30px;line-height:1.15;color:{ink};">{html.escape(issue.masthead)}</h1>',
        f'<p style="margin:0;font-size:14px;font-style:italic;color:{muted};">{html.escape(issue.tagline)}</p>',
        '</td></tr>',
    ]

    if (issue.editors_letter or "").strip():
        letter_ps = "".join(
            f'<p style="margin:6px 0 0;font-size:14px;line-height:1.6;color:{ink};">{html.escape(p)}</p>'
            for p in re.split(r"\n\s*\n", issue.editors_letter.strip())
            if p.strip()
        )
        parts.append(
            f'<tr><td style="padding:18px 28px 0;">'
            f'<div style="background:{box_bg};border-left:4px solid {accent};padding:14px 16px;border-radius:4px;">'
            f'<div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:{accent};margin-bottom:4px;">From the Editor</div>'
            f'{letter_ps}'
            f'</div></td></tr>'
        )

    if widgets:
        widget_blocks: list[str] = []
        for w in widgets:
            lis = "".join(
                f'<li style="margin:3px 0;font-size:13px;line-height:1.5;color:{ink};">{html.escape(it)}</li>'
                for it in w["items"]
            )
            widget_blocks.append(
                f'<div style="background:{box_bg};border-top:3px solid {accent};padding:12px 14px;border-radius:4px;margin-bottom:10px;">'
                f'<div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:{accent};">{html.escape(w["title"])}</div>'
                f'<ul style="margin:6px 0 0;padding-left:18px;">{lis}</ul></div>'
            )
        parts.append(f'<tr><td style="padding:16px 28px 0;">{"".join(widget_blocks)}</td></tr>')

    email_pal = {"ink": ink, "muted": muted, "rule": rule, "box_bg": box_bg, "accent": accent}
    for st in ordered:
        if st.slot == "section":
            sub_sec = (
                f'<div style="font-size:13px;font-style:italic;color:{muted};margin-top:4px;">{html.escape(st.subhead)}</div>'
                if st.subhead
                else ""
            )
            parts.append(
                f'<tr><td style="padding:16px 28px;border-top:3px double {accent};border-bottom:1px solid {rule};text-align:center;background:{box_bg};">'
                + (f'<div style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:{accent};">{html.escape(st.kicker)}</div>' if st.kicker else "")
                + f'<h2 style="margin:2px 0 0;font-size:18px;letter-spacing:0.8px;text-transform:uppercase;color:{ink};">{html.escape(st.headline)}</h2>'
                + sub_sec
                + '</td></tr>'
            )
            continue

        img_note = (
            f'<div style="margin:10px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:{muted};">[Illustration: {html.escape(st.image_caption or st.headline)}'
            + (f" · Credit: {html.escape(st.image_credit)}" if st.image_credit else "")
            + "]</div>"
            if st.image_rel_path
            else ""
        )
        if st.slot == "photo":
            parts.append(
                f'<tr><td style="padding:20px 28px;border-bottom:1px solid {rule};">'
                f'<div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:{accent};">{html.escape(st.kicker or "PHOTO")}</div>'
                f'<h3 style="margin:4px 0 6px;font-size:17px;color:{ink};">{html.escape(st.headline)}</h3>'
                f'{img_note}'
                f'</td></tr>'
            )
            continue

        paras_html = render_rich_body_html(st.body or "", email_palette=email_pal)
        pq_html = (
            f'<div style="margin:12px 0;padding:10px 14px;background:{box_bg};border-left:3px solid {accent};font-style:italic;font-size:15px;color:{ink};">&ldquo;{html.escape(st.pull_quote)}&rdquo;</div>'
            if st.pull_quote
            else ""
        )
        sub_html = (
            f'<p style="margin:6px 0 0;font-size:14px;font-style:italic;color:{muted};">{html.escape(st.subhead)}</p>'
            if st.subhead
            else ""
        )
        parts.append(
            f'<tr><td style="padding:22px 28px;border-bottom:1px solid {rule};">'
            f'<div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:{accent};">{html.escape(st.kicker or st.slot.upper())}</div>'
            f'<h2 style="margin:6px 0 0;font-size:22px;line-height:1.22;color:{ink};">{html.escape(st.headline)}</h2>'
            f'{sub_html}'
            f'<div style="margin:6px 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:{muted};">By <strong>{html.escape(st.byline)}</strong> · {st.word_count or _count_words(st.body)} words</div>'
            f'{img_note}'
            f'{pq_html}'
            f'{paras_html}'
            f'</td></tr>'
        )

    parts.extend(
        [
            f'<tr><td style="padding:18px 28px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:{muted};">{html.escape(colophon_text)}</td></tr>',
            "</table>",
            "</td></tr></table>",
        ]
    )
    return "\n".join(parts)


def build_issue_video_source_text(issue: ScoopIssue) -> str:
    """Build a crisp broadcast-ready source brief for Video Studio narrated edition briefings."""
    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    parts = [
        f"Publication Masthead: {issue.masthead} ({issue.issue_label}, {issue.publish_date}).",
        f"Tagline: {issue.tagline}",
    ]
    if (issue.editors_letter or "").strip():
        parts.append(f"Editor's Note: {issue.editors_letter.strip()}")
    for w in parse_sidebar_widgets(issue.sidebar_widgets_json):
        if w["items"]:
            parts.append(f"{w['title']}: " + "; ".join(w["items"][:4]))
    for idx, st in enumerate(ordered[:6], 1):
        excerpt = re.sub(r"\s+", " ", (st.body or "").strip())[:520]
        parts.append(
            f"Story {idx} [{st.slot.upper()}]: {st.headline} by {st.byline}. "
            + (f"Subhead: {st.subhead}. " if st.subhead else "")
            + (f"Key quote: {st.pull_quote}. " if st.pull_quote else "")
            + f"Summary excerpt: {excerpt}"
        )
    return "\n\n".join(parts)[:11500]


def render_issue_markdown(issue: ScoopIssue) -> str:
    """Export a Scoop edition as clean Newsletter Markdown."""
    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    widgets = parse_sidebar_widgets(issue.sidebar_widgets_json)
    lines = [
        f"# {issue.masthead}",
        f"*{issue.tagline}* — **{issue.issue_label}** ({issue.publish_date})",
        "",
    ]
    if (issue.editors_letter or "").strip():
        lines.extend(["## From the Editor", "", issue.editors_letter.strip(), ""])
    if widgets:
        for w in widgets:
            lines.append(f"### {w['title']}")
            for item in w["items"]:
                lines.append(f"- {item}")
            lines.append("")
    if ordered:
        lines.append("## In This Issue")
        for idx, s in enumerate(ordered, 1):
            lines.append(f"{idx}. **{s.headline}** — {s.byline}")
        lines.append("")

    for s in ordered:
        lines.append("---")
        if s.slot == "section":
            lines.append(f"## [{s.kicker}] {s.headline}" if s.kicker else f"## {s.headline}")
            if s.subhead:
                lines.append(f"*{s.subhead}*")
            lines.append("")
            continue
        if s.slot == "photo":
            lines.append(f"**{s.kicker or 'PHOTO'}**: {s.headline}")
            if s.image_caption:
                lines.append(f"*{s.image_caption}*")
            lines.append("")
            continue
        if s.kicker:
            lines.append(f"**{s.kicker}**")
        lines.append(f"## {s.headline}")
        if s.subhead:
            lines.append(f"*{s.subhead}*")
        lines.append(f"*By {s.byline}*" + (f" · {s.dateline}" if s.dateline else ""))
        lines.append("")
        if s.pull_quote:
            lines.extend([f"> {s.pull_quote}", ""])
        lines.extend([s.body.strip(), ""])
    colophon_text = (getattr(issue, "colophon", "") or "").strip() or DEFAULT_COLOPHON
    lines.extend(["---", f"*{colophon_text}*", ""])
    return "\n".join(lines).strip() + "\n"


