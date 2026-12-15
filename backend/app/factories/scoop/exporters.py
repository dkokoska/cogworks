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


def render_issue_html(
    issue: ScoopIssue,
    standalone: bool = True,
    paper: str = "letter",
    ink: str = "white",
    margins: str = "standard",
    flow: str = "continuous",
    embed_images: Optional[bool] = None,
    section_id: Optional[int | str] = None,
    include_toc: bool = False,
    book_mode: bool = False,
) -> str:
    """Render a Scoop issue into standalone Print/PDF-ready HTML with paper, ink, margin, section, book & TOC controls."""
    from app.factories.scoop.documents import build_issue_outline

    paper = paper if paper in ALLOWED_PRINT_PAPERS else "letter"
    ink = ink if ink in ALLOWED_PRINT_INKS else "white"
    margins = margins if margins in ALLOWED_PRINT_MARGINS else "standard"
    flow = flow if flow in ALLOWED_PRINT_FLOWS else "continuous"
    use_embed = standalone if embed_images is None else bool(embed_images)
    show_toc = bool(include_toc or book_mode) and section_id is None
    outline = build_issue_outline(issue) if (show_toc or book_mode) else None

    theme_palette = {
        "newsprint": {"bg": "#f4efe4", "card": "#ebe4d5", "ink": "#1c1917", "muted": "#57534e", "rule": "#c5bba4"},
        "cream": {"bg": "#faf7f0", "card": "#f2ede2", "ink": "#1e293b", "muted": "#64748b", "rule": "#dfd8c8"},
        "dark": {"bg": "#0b1120", "card": "#111a2e", "ink": "#e2e8f0", "muted": "#94a3b8", "rule": "#26334d"},
    }.get(issue.paper_theme, {"bg": "#f4efe4", "card": "#ebe4d5", "ink": "#1c1917", "muted": "#57534e", "rule": "#c5bba4"})

    accent = _safe_accent(issue.accent_color)

    font_scale = issue.font_scale if issue.font_scale in ALLOWED_FONT_SCALES else "standard"
    body_px = {"compact": "13px", "standard": "15px", "large": "17.5px"}[font_scale]
    body_pt = {"compact": "9.5pt", "standard": "10.5pt", "large": "12pt"}[font_scale]
    line_h = {"compact": "1.5", "standard": "1.62", "large": "1.74"}[font_scale]

    page_size_css = {"letter": "letter", "a4": "A4", "letter_landscape": "letter landscape"}[paper]
    margin_val = {"narrow": "0.4in", "standard": "0.6in", "wide": "0.85in"}[margins]

    sections_ordered = sorted(getattr(issue, "sections", None) or [], key=lambda s: (s.position, s.id))
    section_by_id = {sec.id: sec for sec in sections_ordered}
    all_ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))

    scoped_section_title = ""
    if section_id == "unassigned":
        ordered = [s for s in all_ordered if getattr(s, "section_id", None) not in section_by_id]
        scoped_section_title = "Front Matter & Features"
    elif isinstance(section_id, int):
        ordered = [s for s in all_ordered if getattr(s, "section_id", None) == section_id]
        sec_obj = section_by_id.get(section_id)
        scoped_section_title = sec_obj.title if sec_obj else f"Section {section_id}"
    else:
        ordered = all_ordered

    lead = next(
        (s for s in ordered if s.slot == "lead"),
        next((s for s in ordered if s.slot not in {"photo", "section"}), ordered[0] if ordered else None),
    )
    others = [s for s in ordered if lead is None or s.id != lead.id]
    widgets = parse_sidebar_widgets(issue.sidebar_widgets_json)
    colophon_text = (getattr(issue, "colophon", "") or "").strip() or DEFAULT_COLOPHON
    logo_rel = getattr(issue, "logo_rel_path", "") or ""
    logo_src = _resolve_img_src(logo_rel, use_embed)
    logo_html = (
        f'<div class="masthead-logo-wrap"><img src="{logo_src}" alt="{html.escape(issue.masthead)} logo" class="masthead-logo" /></div>'
        if logo_src
        else ""
    )

    def img_block(story: ScoopStory) -> tuple[str, str]:
        if not story.image_rel_path:
            return "", "banner"
        src = _resolve_img_src(story.image_rel_path, use_embed)
        if not src:
            return "", "banner"
        layout = story.image_layout if story.image_layout in ALLOWED_IMAGE_LAYOUTS else "banner"
        fit = getattr(story, "image_fit", "cover")
        fit = fit if fit in ALLOWED_IMAGE_FITS else "cover"
        pos = getattr(story, "image_position", "center")
        pos = pos if pos in ALLOWED_IMAGE_POSITIONS else "center"
        pos_css = {"top": "50% 0%", "center": "50% 50%", "bottom": "50% 100%"}[pos]
        img_h = max(0, min(560, int(getattr(story, "image_height", 0) or 0)))
        style_parts = [f"object-fit: {fit}", f"object-position: {pos_css}"]
        if img_h >= 120:
            style_parts.append(f"height: {img_h}px")
            style_parts.append("max-height: none")
        if fit == "contain":
            style_parts.append("background: var(--card)")
        img_style = "; ".join(style_parts) + ";"
        cap_parts: list[str] = []
        if story.image_caption:
            cap_parts.append(html.escape(story.image_caption))
        if story.image_credit:
            cap_parts.append(f'<span class="img-credit">Credit: {html.escape(story.image_credit)}</span>')
        cap = f"<figcaption>{' · '.join(cap_parts)}</figcaption>" if cap_parts else ""
        fig_cls = f"story-fig fig-{layout}"
        return f'<figure class="{fig_cls}"><img src="{src}" alt="{html.escape(story.headline)}" style="{img_style}" />{cap}</figure>', layout

    def story_html(story: ScoopStory, is_lead: bool = False) -> str:
        kicker = f'<div class="kicker">{html.escape(story.kicker)}</div>' if story.kicker else ""
        fig_markup, fig_layout = img_block(story)
        cls = "story lead-story" if is_lead else f"story slot-{html.escape(story.slot)}"
        if not is_lead and int(getattr(story, "col_span", 1) or 1) >= 2:
            cls += " story-span-2"
        if fig_layout in {"float_left", "float_right"}:
            cls += " has-float-fig"
        box_h = max(0, min(1400, int(getattr(story, "box_height", 0) or 0)))
        box_style = f' style="min-height: {box_h}px;"' if box_h > 0 else ""
        pb_attr = ' data-page-break="true"' if bool(getattr(story, "page_break_before", False)) else ""

        if story.slot == "section":
            sub_sec = f'<div class="section-sub">{html.escape(story.subhead)}</div>' if story.subhead else ""
            return f"""
        <section class="section-divider story-span-2"{pb_attr}>
          {kicker}
          <h2>{html.escape(story.headline)}</h2>
          {sub_sec}
        </section>
        """

        if story.slot == "photo":
            show_title = bool(
                (story.headline or "").strip()
                and (story.headline or "").strip() != (story.image_caption or "").strip()
            )
            photo_title = f'<h3 class="photo-title">{html.escape(story.headline)}</h3>' if show_title else ""
            return f"""
        <article class="{cls}"{pb_attr}{box_style}>
          {kicker}
          {photo_title}
          {fig_markup}
        </article>
        """

        subhead = f'<p class="subhead">{html.escape(story.subhead)}</p>' if story.subhead else ""
        dateline = f'<span class="dateline">{html.escape(story.dateline)}</span> — ' if story.dateline else ""
        pq = f'<blockquote class="pull-quote">{html.escape(story.pull_quote)}</blockquote>' if story.pull_quote else ""
        meta = f'<div class="byline">By <strong>{html.escape(story.byline)}</strong> · {story.word_count or _count_words(story.body)} words</div>'
        body_markup = render_rich_body_html(story.body or "", dateline_prefix=dateline)
        banner_fig = fig_markup if fig_layout == "banner" else ""
        inline_fig = fig_markup if fig_layout in {"float_left", "float_right"} else ""
        bottom_fig = fig_markup if fig_layout == "bottom" else ""
        return f"""
        <article id="story-{story.id}" class="{cls}"{pb_attr}{box_style}>
          <div class="story-header">
            {kicker}
            <h2>{html.escape(story.headline)}</h2>
            {subhead}
            {meta}
          </div>
          {banner_fig}
          {pq}
          <div class="story-body">{inline_fig}{body_markup}</div>
          {bottom_fig}
        </article>
        """

    letter_html = ""
    if (issue.editors_letter or "").strip():
        letter_html = f"""
        <section class="editors-note">
          <div class="kicker">FROM THE EDITOR</div>
          {_render_paragraphs_html(issue.editors_letter)}
        </section>
        """

    widgets_html = ""
    if widgets:
        cards: list[str] = []
        for w in widgets:
            kind = w["kind"]
            if kind == "quote":
                quote_line = w["items"][0] if w["items"] else w["title"]
                attr = f'<div class="widget-attr">— {html.escape(w["items"][1])}</div>' if len(w["items"]) > 1 else ""
                cards.append(
                    f'<aside class="widget-card widget-quote"><div class="kicker">{html.escape(w["title"])}</div>'
                    f'<blockquote>&ldquo;{html.escape(quote_line)}&rdquo;</blockquote>{attr}</aside>'
                )
            else:
                lis = "".join(f"<li>{html.escape(it)}</li>" for it in w["items"])
                cards.append(
                    f'<aside class="widget-card widget-{html.escape(kind)}"><div class="kicker">{html.escape(w["title"])}</div>'
                    f'<ul>{lis}</ul></aside>'
                )
        widgets_html = f'<section class="widgets-grid">{"".join(cards)}</section>'

    def _render_others_with_sections(story_list: list[ScoopStory]) -> str:
        if not section_by_id or section_id is not None:
            return "".join(story_html(s, False) for s in story_list)
        chunks: list[str] = []
        last_sec_id: Optional[int] = getattr(lead, "section_id", None) if lead else None
        for st in story_list:
            st_sec_id = st.section_id if getattr(st, "section_id", None) in section_by_id else None
            if st_sec_id is not None and st_sec_id != last_sec_id:
                sec_obj = section_by_id[st_sec_id]
                pb = ' data-page-break="true"' if sec_obj.start_on_recto else ""
                recto_attr = ' data-section-start-recto="true"' if (book_mode and sec_obj.start_on_recto) else ""
                sub_sec = f'<div class="section-sub">{html.escape(sec_obj.subtitle)}</div>' if sec_obj.subtitle else ""
                chunks.append(
                    f'<section id="section-{sec_obj.id}" class="section-divider story-span-2"{pb}{recto_attr}>'
                    f'<div class="kicker">{html.escape(sec_obj.kicker or "SECTION")}</div>'
                    f'<h2>{html.escape(sec_obj.title)}</h2>{sub_sec}</section>'
                )
            last_sec_id = st_sec_id
            chunks.append(story_html(st, False))
        return "".join(chunks)

    book_toc_html = ""
    if show_toc and outline and outline.get("sections"):
        toc_sec_blocks: list[str] = []
        for sec_info in outline["sections"]:
            sec_stories = [st for st in sec_info.get("stories", []) if st.get("slot") != "section"]
            if not sec_stories:
                continue
            rows_html = "".join(
                f'<li class="scoop-toc-row">'
                f'<a href="#story-{st["id"]}">{html.escape(st["headline"])}</a>'
                f'<span class="scoop-toc-dots"></span>'
                f'<span class="scoop-toc-page">p. {st["start_page"]}</span>'
                f'</li>'
                for st in sec_stories
            )
            toc_sec_blocks.append(
                f'<div class="scoop-toc-group">'
                f'<div class="scoop-toc-sec-head">'
                f'<span>{html.escape(sec_info["title"])}</span>'
                f'<span>pp. {sec_info["start_page"]}–{sec_info["end_page"]}</span>'
                f'</div>'
                f'<ul class="scoop-toc-list">{rows_html}</ul>'
                f'</div>'
            )
        if toc_sec_blocks:
            book_toc_html = (
                '<section class="scoop-toc" id="scoop-toc">'
                '<div class="kicker">CONTENTS</div>'
                f'<h2>In This Edition <span class="scoop-toc-extent">~{outline["padded_pages"]} pp · Spine {outline["spine_mm_60lb_cream"]} mm</span></h2>'
                f'{"".join(toc_sec_blocks)}'
                '</section>'
            )

    if issue.format_style == "newsletter":
        toc_items = "".join(
            f"<li><strong>{html.escape(s.headline)}</strong> — <span>{html.escape(s.byline)}</span></li>"
            for s in ordered
            if s.slot not in {"section", "photo"}
        )
        toc_html = book_toc_html or (f'<section class="toc"><h3>In This Issue</h3><ol>{toc_items}</ol></section>' if ordered else "")
        body_sections = toc_html + letter_html + widgets_html + "".join(story_html(s, i == 0) for i, s in enumerate(ordered))
        wrap_cls = f"edition edition-newsletter scale-{font_scale}"
    elif issue.format_style == "magazine":
        lead_markup = story_html(lead, True) if lead else ""
        grid_markup = f'<div class="mag-grid">{_render_others_with_sections(others)}</div>' if others else ""
        body_sections = book_toc_html + letter_html + widgets_html + lead_markup + grid_markup
        wrap_cls = f"edition edition-magazine scale-{font_scale}"
    else:
        lead_markup = story_html(lead, True) if lead else ""
        grid_markup = f'<div class="news-grid">{_render_others_with_sections(others)}</div>' if others else ""
        body_sections = book_toc_html + letter_html + widgets_html + lead_markup + grid_markup
        wrap_cls = f"edition edition-newspaper scale-{font_scale}"

    print_masthead = html.escape(issue.masthead.replace('"', "'"))
    print_label = html.escape(issue.issue_label.replace('"', "'"))

    if book_mode:
        initial_page_rule = f"""
    @page {{
      size: {page_size_css};
      margin: 0.7in 0.7in 0.75in 0.7in;
    }}
    @page :left {{
      margin: 0.7in 0.85in 0.75in 0.55in;
      @top-left {{
        content: "{print_masthead}";
        font-family: system-ui, sans-serif;
        font-size: 8.5pt;
        color: #64748b;
      }}
      @bottom-left {{
        content: counter(page);
        font-family: system-ui, sans-serif;
        font-size: 8.5pt;
        font-weight: 700;
        color: #475569;
      }}
    }}
    @page :right {{
      margin: 0.7in 0.55in 0.75in 0.85in;
      @top-right {{
        content: "{print_label}";
        font-family: system-ui, sans-serif;
        font-size: 8.5pt;
        color: #64748b;
      }}
      @bottom-right {{
        content: counter(page);
        font-family: system-ui, sans-serif;
        font-size: 8.5pt;
        font-weight: 700;
        color: #475569;
      }}
    }}
    @page :first {{
      @top-left {{ content: none; }}
      @top-right {{ content: none; }}
      @bottom-left {{ content: none; }}
      @bottom-right {{ content: none; }}
    }}"""
    else:
        initial_page_rule = f"""
    @page {{
      size: {page_size_css};
      margin: {margin_val};
      @top-left {{
        content: "{print_masthead}";
        font-family: system-ui, sans-serif;
        font-size: 8.5pt;
        color: #64748b;
      }}
      @top-right {{
        content: "{print_label}";
        font-family: system-ui, sans-serif;
        font-size: 8.5pt;
        color: #64748b;
      }}
      @bottom-center {{
        content: "Page " counter(page) " of " counter(pages);
        font-family: system-ui, sans-serif;
        font-size: 8.5pt;
        color: #64748b;
      }}
    }}"""

    booklet_href = f"/api/factories/scoop/issues/{issue.id}/export/booklet"

    title_suffix = f"{issue.issue_label} · {scoped_section_title}" if scoped_section_title else issue.issue_label
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{html.escape(issue.masthead)} — {html.escape(title_suffix)}</title>
  <style>
    :root {{
      --stock-bg: {theme_palette["bg"]};
      --stock-card: {theme_palette["card"]};
      --stock-ink: {theme_palette["ink"]};
      --stock-muted: {theme_palette["muted"]};
      --stock-rule: {theme_palette["rule"]};
      --bg: var(--stock-bg);
      --card: var(--stock-card);
      --ink: var(--stock-ink);
      --muted: var(--stock-muted);
      --rule: var(--stock-rule);
      --accent: {accent};
      --body-size: {body_px};
      --body-pt: {body_pt};
      --body-lh: {line_h};
      --sheet-pad: {margin_val};
    }}
    body[data-ink="white"] {{
      --bg: #ffffff;
      --card: #f8fafc;
      --ink: #111827;
      --muted: #4b5563;
      --rule: #cbd5e1;
    }}
    body[data-ink="bw"] {{
      --bg: #ffffff;
      --card: #f3f4f6;
      --ink: #000000;
      --muted: #374151;
      --rule: #9ca3af;
      --accent: #111111;
    }}
    body[data-margins="narrow"] {{ --sheet-pad: 0.4in; }}
    body[data-margins="standard"] {{ --sheet-pad: 0.6in; }}
    body[data-margins="wide"] {{ --sheet-pad: 0.85in; }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      background: #0f172a;
      color: var(--ink);
      font-family: Georgia, "Times New Roman", serif;
      font-size: var(--body-size);
      line-height: var(--body-lh);
    }}
    .toolbar {{
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 10px 18px;
      background: rgba(15, 23, 42, 0.96);
      color: #f8fafc;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 12px;
      border-bottom: 1px solid #334155;
    }}
    .toolbar-controls {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }}
    .ctrl-label {{
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: #94a3b8;
      font-weight: 600;
    }}
    .ctrl-select {{
      background: #020617;
      color: #f8fafc;
      border: 1px solid #334155;
      border-radius: 7px;
      padding: 4px 8px;
      font-size: 12px;
      font-weight: 600;
    }}
    .toolbar-link {{
      color: #fde68a;
      border: 1px solid rgba(245, 158, 11, 0.45);
      background: rgba(245, 158, 11, 0.14);
      border-radius: 8px;
      padding: 6px 11px;
      font-weight: 700;
      text-decoration: none;
    }}
    .toolbar-link:hover {{ background: rgba(245, 158, 11, 0.24); }}
    .print-tip {{
      color: #94a3b8;
      font-size: 11px;
    }}
    .print-btn {{
      background: var(--accent);
      color: #fff;
      border: 0;
      border-radius: 8px;
      padding: 7px 14px;
      font-weight: 700;
      cursor: pointer;
    }}
    .edition {{
      background: var(--bg);
      width: 8.5in;
      max-width: calc(100vw - 24px);
      min-height: 11in;
      margin: 22px auto 48px;
      padding: var(--sheet-pad);
      border-radius: 6px;
      box-shadow: 0 22px 60px rgba(0, 0, 0, 0.45);
    }}
    body[data-paper="a4"] .edition {{ width: 210mm; min-height: 297mm; }}
    body[data-paper="letter_landscape"] .edition {{ width: 11in; min-height: 8.5in; }}
    .edition-newsletter {{ max-width: 720px; }}
    .masthead {{
      text-align: center;
      border-bottom: 4px double var(--ink);
      padding-bottom: 12px;
      margin-bottom: 18px;
      break-inside: avoid;
      break-after: avoid;
    }}
    .edition-magazine .masthead {{ border-bottom: 3px solid var(--accent); text-align: left; }}
    .masthead-logo-wrap {{ margin-bottom: 8px; }}
    .masthead-logo {{ max-height: 64px; max-width: 180px; object-fit: contain; display: inline-block; }}
    .masthead h1 {{
      margin: 0;
      font-size: clamp(2rem, 4.2vw, 3.2rem);
      letter-spacing: -0.02em;
      line-height: 1.05;
    }}
    .tagline {{ color: var(--muted); font-style: italic; margin: 6px 0 10px; font-size: 0.98rem; }}
    .folio {{
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      border-top: 1px solid var(--rule);
      padding-top: 8px;
      font-family: system-ui, sans-serif;
      font-size: 10.5px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted);
    }}
    .editors-note, .toc {{
      background: var(--card);
      border-left: 4px solid var(--accent);
      padding: 12px 16px;
      margin-bottom: 18px;
      border-radius: 5px;
      break-inside: avoid;
    }}
    .widgets-grid {{
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 12px;
      margin-bottom: 18px;
      break-inside: avoid;
    }}
    .widget-card {{
      background: var(--card);
      border-top: 3px solid var(--accent);
      border-radius: 5px;
      padding: 10px 12px;
      break-inside: avoid;
    }}
    .widget-card ul {{ margin: 5px 0 0; padding-left: 16px; font-size: 0.92em; }}
    .widget-card blockquote {{ margin: 5px 0 0; font-style: italic; font-size: 1em; }}
    .widget-attr {{ font-family: system-ui, sans-serif; font-size: 10.5px; color: var(--muted); margin-top: 4px; }}
    .kicker {{
      font-family: system-ui, sans-serif;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 3px;
    }}
    .story {{ margin-bottom: 22px; padding-bottom: 16px; border-bottom: 1px solid var(--rule); }}
    .story-header {{ break-inside: avoid; break-after: avoid; page-break-after: avoid; }}
    .story-body {{ display: flow-root; }}
    .story-body p {{ margin: 0 0 0.72em; orphans: 3; widows: 3; }}
    .story-body .body-subhead {{ font-family: system-ui, sans-serif; font-size: 1.04em; font-weight: 800; margin: 14px 0 5px; color: var(--ink); break-after: avoid; }}
    .story-body .body-list {{ margin: 0 0 0.8em; padding-left: 20px; }}
    .story-body .body-list li {{ margin: 3px 0; }}
    .story-body .inline-quote {{ margin: 10px 0; padding: 7px 12px; border-left: 3px solid var(--accent); background: var(--card); font-style: italic; break-inside: avoid; }}
    .story-body .body-rule {{ border: 0; border-top: 1px solid var(--rule); margin: 14px 0; }}
    .section-divider {{
      grid-column: 1 / -1;
      column-span: all;
      border-top: 3px double var(--accent);
      border-bottom: 1px solid var(--rule);
      padding: 10px 4px;
      margin: 14px 0 10px;
      text-align: center;
      break-after: avoid;
      page-break-after: avoid;
    }}
    .section-divider h2 {{ margin: 2px 0 0; font-size: 1.25rem; letter-spacing: 0.04em; text-transform: uppercase; }}
    .section-divider .section-sub {{ font-style: italic; color: var(--muted); font-size: 0.9rem; margin-top: 3px; }}
    .section-divider[data-section-start-recto="true"] {{ break-before: right; page-break-before: right; }}
    .scoop-toc {{
      background: var(--card);
      border-top: 3px solid var(--accent);
      border-bottom: 1px solid var(--rule);
      padding: 14px 18px;
      margin-bottom: 18px;
      border-radius: 6px;
      break-inside: avoid;
      break-after: page;
    }}
    .scoop-toc h2 {{ margin: 2px 0 10px; font-size: 1.25rem; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px; }}
    .scoop-toc-extent {{ font-family: system-ui, sans-serif; font-size: 11px; font-weight: 600; color: var(--muted); }}
    .scoop-toc-group {{ margin-top: 10px; }}
    .scoop-toc-sec-head {{
      font-family: system-ui, sans-serif;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--accent);
      display: flex;
      justify-content: space-between;
      border-bottom: 1px solid var(--rule);
      padding-bottom: 2px;
      margin-bottom: 4px;
    }}
    .scoop-toc-list {{ list-style: none; margin: 0; padding: 0; font-size: 0.92em; }}
    .scoop-toc-row {{ display: flex; align-items: baseline; gap: 6px; padding: 2px 0; }}
    .scoop-toc-row a {{ color: var(--ink); text-decoration: none; font-weight: 600; }}
    .scoop-toc-row a:hover {{ text-decoration: underline; }}
    .scoop-toc-dots {{ flex: 1; border-bottom: 1px dotted var(--rule); min-width: 16px; }}
    .scoop-toc-page {{ font-family: system-ui, sans-serif; font-size: 11px; font-weight: 700; color: var(--muted); }}
    .lead-story h2 {{ font-size: clamp(1.65rem, 2.8vw, 2.35rem); line-height: 1.12; margin: 4px 0 7px; }}
    .story h2 {{ font-size: 1.35rem; line-height: 1.18; margin: 4px 0 7px; break-after: avoid; }}
    .subhead {{ font-size: 1.02rem; color: var(--muted); margin: 0 0 8px; font-style: italic; }}
    .byline {{
      font-family: system-ui, sans-serif;
      font-size: 11.5px;
      color: var(--muted);
      margin-bottom: 10px;
    }}
    .dateline {{ font-family: system-ui, sans-serif; font-weight: 700; font-size: 11.5px; letter-spacing: 0.05em; text-transform: uppercase; }}
    .pull-quote {{
      margin: 12px 0;
      padding: 9px 14px;
      border-left: 3px solid var(--accent);
      font-size: 1.08em;
      font-style: italic;
      background: var(--card);
      break-inside: avoid;
    }}
    .story-fig {{ margin: 12px 0; break-inside: avoid; }}
    .story-fig img {{ width: 100%; max-height: 360px; object-fit: cover; border-radius: 5px; display: block; }}
    .slot-photo .photo-title {{ font-size: 1.05rem; margin: 2px 0 6px; }}
    .slot-photo figure img {{ width: 100%; height: auto; max-height: 460px; object-fit: cover; border-radius: 4px; }}
    body[data-ink="bw"] .story-fig img {{ filter: grayscale(100%) contrast(1.06); }}
    .fig-float_left {{ float: left; width: 44%; margin: 4px 16px 8px 0; }}
    .fig-float_right {{ float: right; width: 44%; margin: 4px 0 8px 16px; }}
    .fig-float_left img, .fig-float_right img {{ max-height: 240px; }}
    .story-fig figcaption {{ font-family: system-ui, sans-serif; font-size: 10.5px; color: var(--muted); margin-top: 4px; }}
    .img-credit {{ font-style: italic; opacity: 0.9; }}
    .edition-newspaper .lead-story:not(.has-float-fig) .story-body {{ column-count: 2; column-gap: 24px; column-rule: 1px solid var(--rule); }}
    body[data-paper="letter_landscape"] .edition-newspaper .lead-story:not(.has-float-fig) .story-body {{ column-count: 3; }}
    .edition-magazine .lead-story .story-body p:first-of-type::first-letter {{
      float: left;
      font-size: 3.1rem;
      line-height: 0.85;
      padding-right: 7px;
      font-weight: 700;
      color: var(--accent);
    }}
    .news-grid {{ display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }}
    body[data-paper="letter_landscape"] .news-grid {{ grid-template-columns: repeat(3, minmax(0, 1fr)); }}
    .mag-grid {{ display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; }}
    .news-grid .story-span-2, .mag-grid .story-span-2 {{ grid-column: 1 / -1; }}
    .story[data-page-break="true"] {{ break-before: page; page-break-before: always; }}
    body[data-flow="story_per_page"] .story + .story,
    body[data-flow="story_per_page"] .news-grid > .story:first-child,
    body[data-flow="story_per_page"] .mag-grid > .story:first-child {{
      break-before: page;
      page-break-before: always;
    }}
    .colophon {{
      text-align: center;
      margin-top: 28px;
      font-family: system-ui, sans-serif;
      font-size: 10.5px;
      color: var(--muted);
    }}
    @media screen and (max-width: 720px) {{
      .edition {{ width: auto; min-height: auto; margin: 12px; padding: 20px; }}
      .edition-newspaper .lead-story .story-body {{ column-count: 1; }}
      .news-grid, .mag-grid {{ grid-template-columns: 1fr; }}
      .fig-float_left, .fig-float_right {{ float: none; width: 100%; margin: 12px 0; }}
    }}
    @media print {{
      body {{
        background: var(--bg);
        font-size: var(--body-pt);
      }}
      body[data-ink="tinted"] {{
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }}
      .toolbar {{ display: none !important; }}
      .edition {{
        padding: 0;
        margin: 0;
        width: 100% !important;
        max-width: 100% !important;
        min-height: 0 !important;
        box-shadow: none !important;
        border-radius: 0 !important;
      }}
      .story {{
        break-inside: auto;
        page-break-inside: auto;
        margin-bottom: 16pt;
        padding-bottom: 12pt;
        min-height: 0 !important;
        height: auto !important;
        overflow: visible !important;
      }}
      .story-span-2 {{ column-span: all; }}
      .story-fig img {{ max-height: 2.55in !important; height: auto !important; }}
      .fig-float_left img, .fig-float_right img {{ max-height: 1.9in !important; }}
      .news-grid {{
        display: block;
        column-count: 2;
        column-gap: 0.26in;
        column-rule: 0.75pt solid var(--rule);
      }}
      body[data-paper="letter_landscape"] .news-grid {{
        column-count: 3;
      }}
      .mag-grid {{
        display: block;
      }}
      body[data-paper="letter_landscape"] .mag-grid {{
        column-count: 2;
        column-gap: 0.28in;
      }}
      body[data-flow="story_per_page"] .news-grid,
      body[data-flow="story_per_page"] .mag-grid {{
        column-count: 1;
      }}
    }}
  </style>
  <style id="scoop-page-rule">{initial_page_rule}
  </style>
</head>
<body data-paper="{paper}" data-ink="{ink}" data-margins="{margins}" data-flow="{flow}">
  <div class="toolbar">
    <div class="toolbar-controls">
      <strong>Print Setup</strong>
      <label class="ctrl-label">Paper
        <select id="scoop-paper-sel" class="ctrl-select">
          <option value="letter"{' selected' if paper == 'letter' else ''}>US Letter (8.5×11")</option>
          <option value="a4"{' selected' if paper == 'a4' else ''}>A4 (210×297mm)</option>
          <option value="letter_landscape"{' selected' if paper == 'letter_landscape' else ''}>Letter Landscape (3-Col)</option>
        </select>
      </label>
      <label class="ctrl-label">Ink
        <select id="scoop-ink-sel" class="ctrl-select">
          <option value="white"{' selected' if ink == 'white' else ''}>White Paper (Ink-Saver)</option>
          <option value="tinted"{' selected' if ink == 'tinted' else ''}>Keep Tinted Stock</option>
          <option value="bw"{' selected' if ink == 'bw' else ''}>B&amp;W Laser</option>
        </select>
      </label>
      <label class="ctrl-label">Margins
        <select id="scoop-margins-sel" class="ctrl-select">
          <option value="narrow"{' selected' if margins == 'narrow' else ''}>Narrow (0.4")</option>
          <option value="standard"{' selected' if margins == 'standard' else ''}>Standard (0.6")</option>
          <option value="wide"{' selected' if margins == 'wide' else ''}>Wide (0.85")</option>
        </select>
      </label>
      <label class="ctrl-label">Flow
        <select id="scoop-flow-sel" class="ctrl-select">
          <option value="continuous"{' selected' if flow == 'continuous' else ''}>Continuous (No Gaps)</option>
          <option value="story_per_page"{' selected' if flow == 'story_per_page' else ''}>New Page per Story</option>
        </select>
      </label>
      <span class="print-tip">Tip: Uncheck &ldquo;Headers &amp; footers&rdquo; in print dialog to hide URL.</span>
    </div>
    <div class="toolbar-controls">
      {f'<span class="print-tip">Book Spec: ~{outline["padded_pages"]} pp · Spine {outline["spine_mm_60lb_cream"]} mm (60lb cream)</span>' if (book_mode and outline) else ''}
      <a class="toolbar-link" href="{booklet_href}">Folded Booklet / Zine</a>
      <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
    </div>
  </div>
  <main class="{wrap_cls}">
    <header class="masthead">
      {logo_html}
      <h1>{html.escape(issue.masthead)}</h1>
      <div class="tagline">{html.escape(issue.tagline)}</div>
      <div class="folio">
        <span>{html.escape(issue.issue_label)}</span>
        {f'<span>Section: {html.escape(scoped_section_title)}</span>' if scoped_section_title else ''}
        <span>{html.escape(issue.publish_date)}</span>
        <span>{len([s for s in ordered if s.slot != 'section'])} {('Entry' if len([s for s in ordered if s.slot != 'section']) == 1 else 'Entries')}</span>
      </div>
    </header>
    {body_sections}
    <footer class="colophon">
      {html.escape(colophon_text)}
    </footer>
  </main>
  <script>
    (function() {{
      var paperSizes = {{ letter: "letter", a4: "A4", letter_landscape: "letter landscape" }};
      var marginSizes = {{ narrow: "0.4in", standard: "0.6in", wide: "0.85in" }};
      var mastheadStr = {json.dumps(issue.masthead.replace('"', "'"))};
      var labelStr = {json.dumps(issue.issue_label.replace('"', "'"))};
      var paperSel = document.getElementById("scoop-paper-sel");
      var inkSel = document.getElementById("scoop-ink-sel");
      var marginsSel = document.getElementById("scoop-margins-sel");
      var flowSel = document.getElementById("scoop-flow-sel");
      var pageRule = document.getElementById("scoop-page-rule");

      function syncSetup() {{
        var p = paperSel ? paperSel.value : "letter";
        var i = inkSel ? inkSel.value : "white";
        var m = marginsSel ? marginsSel.value : "standard";
        var f = flowSel ? flowSel.value : "continuous";
        document.body.dataset.paper = p;
        document.body.dataset.ink = i;
        document.body.dataset.margins = m;
        document.body.dataset.flow = f;
        if (pageRule) {{
          var sz = paperSizes[p] || "letter";
          var mg = marginSizes[m] || "0.6in";
          pageRule.textContent =
            "@page {{ size: " + sz + "; margin: " + mg + "; " +
            "@top-left {{ content: \\"" + mastheadStr + "\\"; font-family: system-ui, sans-serif; font-size: 8.5pt; color: #64748b; }} " +
            "@top-right {{ content: \\"" + labelStr + "\\"; font-family: system-ui, sans-serif; font-size: 8.5pt; color: #64748b; }} " +
            "@bottom-center {{ content: \\"Page \\" counter(page) \\" of \\" counter(pages); font-family: system-ui, sans-serif; font-size: 8.5pt; color: #64748b; }} }}";
        }}
      }}
      [paperSel, inkSel, marginsSel, flowSel].forEach(function(el) {{
        if (el) el.addEventListener("change", syncSetup);
      }});
    }})();
  </script>
</body>
</html>"""


def render_issue_booklet_html(
    issue: ScoopIssue,
    paper: str = "letter",
    ink: str = "white",
) -> str:
    """Render a 2-up saddle-stitch folded booklet / zine ready to duplex print on standard Letter or A4 paper."""
    paper = "a4" if paper == "a4" else "letter"
    ink = ink if ink in ALLOWED_PRINT_INKS else "white"

    theme_palette = {
        "newsprint": {"bg": "#f4efe4", "card": "#ebe4d5", "ink": "#1c1917", "muted": "#57534e", "rule": "#c5bba4"},
        "cream": {"bg": "#faf7f0", "card": "#f2ede2", "ink": "#1e293b", "muted": "#64748b", "rule": "#dfd8c8"},
        "dark": {"bg": "#0b1120", "card": "#111a2e", "ink": "#e2e8f0", "muted": "#94a3b8", "rule": "#26334d"},
    }.get(issue.paper_theme, {"bg": "#f4efe4", "card": "#ebe4d5", "ink": "#1c1917", "muted": "#57534e", "rule": "#c5bba4"})

    accent = _safe_accent(issue.accent_color)

    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    widgets = parse_sidebar_widgets(issue.sidebar_widgets_json)
    font_scale = issue.font_scale if issue.font_scale in ALLOWED_FONT_SCALES else "standard"

    stories_payload: list[dict[str, Any]] = []
    for st in ordered:
        img_src = _image_to_data_uri(st.image_rel_path) if st.image_rel_path else ""
        paras = [p.strip() for p in re.split(r"\n\s*\n", st.body or "") if p.strip()]
        stories_payload.append(
            {
                "id": st.id,
                "slot": st.slot,
                "kicker": st.kicker or st.slot.upper(),
                "headline": st.headline,
                "subhead": st.subhead,
                "byline": st.byline,
                "dateline": st.dateline,
                "pull_quote": st.pull_quote,
                "image_src": img_src,
                "image_caption": st.image_caption,
                "image_credit": st.image_credit or "",
                "image_fit": getattr(st, "image_fit", "cover") if getattr(st, "image_fit", "cover") in ALLOWED_IMAGE_FITS else "cover",
                "image_position": getattr(st, "image_position", "center") if getattr(st, "image_position", "center") in ALLOWED_IMAGE_POSITIONS else "center",
                "word_count": st.word_count or _count_words(st.body),
                "paragraphs": paras,
            }
        )

    booklet_colophon = (getattr(issue, "colophon", "") or "").strip() or DEFAULT_COLOPHON
    booklet_logo_src = _image_to_data_uri(issue.logo_rel_path) if getattr(issue, "logo_rel_path", "") else ""
    booklet_payload = {
        "masthead": issue.masthead,
        "tagline": issue.tagline,
        "issue_label": issue.issue_label,
        "publish_date": issue.publish_date,
        "logo_src": booklet_logo_src,
        "colophon": booklet_colophon,
        "editors_letter": [p.strip() for p in re.split(r"\n\s*\n", issue.editors_letter or "") if p.strip()],
        "widgets": widgets,
        "stories": stories_payload,
    }
    safe_json = json.dumps(booklet_payload, ensure_ascii=False).replace("</", "<\\/")

    standard_href = f"/api/factories/scoop/issues/{issue.id}/export/html"
    initial_page_size = "A4 landscape" if paper == "a4" else "letter landscape"

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{html.escape(issue.masthead)} — Folded Booklet</title>
  <style>
    :root {{
      --stock-bg: {theme_palette["bg"]};
      --stock-card: {theme_palette["card"]};
      --stock-ink: {theme_palette["ink"]};
      --stock-muted: {theme_palette["muted"]};
      --stock-rule: {theme_palette["rule"]};
      --bg: var(--stock-bg);
      --card: var(--stock-card);
      --ink: var(--stock-ink);
      --muted: var(--stock-muted);
      --rule: var(--stock-rule);
      --accent: {accent};
      --sheet-w: 11in;
      --sheet-h: 8.5in;
      --half-w: 5.5in;
      --body-pt: { {'compact': '8.8pt', 'standard': '9.6pt', 'large': '10.6pt'}[font_scale] };
    }}
    body[data-paper="a4"] {{
      --sheet-w: 297mm;
      --sheet-h: 210mm;
      --half-w: 148.5mm;
    }}
    body[data-ink="white"] {{
      --bg: #ffffff;
      --card: #f8fafc;
      --ink: #111827;
      --muted: #4b5563;
      --rule: #cbd5e1;
    }}
    body[data-ink="bw"] {{
      --bg: #ffffff;
      --card: #f3f4f6;
      --ink: #000000;
      --muted: #374151;
      --rule: #9ca3af;
      --accent: #111111;
    }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      background: #0f172a;
      color: var(--ink);
      font-family: Georgia, "Times New Roman", serif;
      font-size: var(--body-pt);
      line-height: 1.48;
    }}
    .toolbar {{
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 10px 18px;
      background: rgba(15, 23, 42, 0.96);
      color: #f8fafc;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 12px;
      border-bottom: 1px solid #334155;
    }}
    .toolbar-group {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }}
    .ctrl-select {{
      background: #020617;
      color: #f8fafc;
      border: 1px solid #334155;
      border-radius: 7px;
      padding: 4px 8px;
      font-size: 12px;
      font-weight: 600;
    }}
    .summary-pill {{
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #a7f3d0;
      border-radius: 999px;
      padding: 4px 10px;
      font-weight: 700;
      font-size: 11px;
    }}
    .toolbar-link {{
      color: #cbd5e1;
      border: 1px solid #334155;
      background: #0f172a;
      border-radius: 8px;
      padding: 6px 11px;
      font-weight: 600;
      text-decoration: none;
    }}
    .print-btn {{
      background: var(--accent);
      color: #fff;
      border: 0;
      border-radius: 8px;
      padding: 7px 14px;
      font-weight: 700;
      cursor: pointer;
    }}
    .sheets-wrap {{
      padding: 20px 12px 48px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 22px;
    }}
    .sheet-label {{
      font-family: system-ui, sans-serif;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #94a3b8;
      margin-bottom: -14px;
    }}
    .booklet-sheet {{
      width: var(--sheet-w);
      height: var(--sheet-h);
      background: var(--bg);
      color: var(--ink);
      display: grid;
      grid-template-columns: 1fr 1fr;
      position: relative;
      box-shadow: 0 22px 60px rgba(0, 0, 0, 0.5);
      overflow: hidden;
    }}
    .booklet-sheet::after {{
      content: "";
      position: absolute;
      left: 50%;
      top: 0;
      bottom: 0;
      border-left: 1px dashed rgba(100, 116, 139, 0.45);
      pointer-events: none;
    }}
    .half-page {{
      width: 100%;
      height: var(--sheet-h);
      padding: 0.42in 0.45in 0.48in;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }}
    .half-page-body {{
      overflow: hidden;
    }}
    .page-folio {{
      display: flex;
      justify-content: space-between;
      border-top: 1px solid var(--rule);
      padding-top: 4px;
      font-family: system-ui, sans-serif;
      font-size: 8pt;
      color: var(--muted);
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }}
    .cover-masthead {{
      text-align: center;
      border-bottom: 3px double var(--ink);
      padding-bottom: 10px;
      margin-bottom: 12px;
    }}
    .cover-masthead h1 {{
      margin: 0;
      font-size: 24pt;
      line-height: 1.05;
      letter-spacing: -0.02em;
    }}
    .cover-tagline {{ font-style: italic; color: var(--muted); margin: 4px 0 6px; font-size: 9.5pt; }}
    .cover-meta {{
      display: flex;
      justify-content: space-between;
      border-top: 1px solid var(--rule);
      padding-top: 5px;
      font-family: system-ui, sans-serif;
      font-size: 8pt;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }}
    .b-box {{
      background: var(--card);
      border-left: 3px solid var(--accent);
      padding: 8px 10px;
      margin-bottom: 10px;
      border-radius: 4px;
    }}
    .b-kicker {{
      font-family: system-ui, sans-serif;
      font-size: 7.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.09em;
      color: var(--accent);
      margin-bottom: 2px;
    }}
    .b-h2 {{ margin: 2px 0 4px; font-size: 13.5pt; line-height: 1.15; }}
    .b-sub {{ margin: 0 0 4px; font-style: italic; color: var(--muted); font-size: 9pt; }}
    .b-byline {{ font-family: system-ui, sans-serif; font-size: 8pt; color: var(--muted); margin-bottom: 6px; }}
    .b-pq {{
      margin: 6px 0;
      padding: 6px 9px;
      border-left: 2.5px solid var(--accent);
      background: var(--card);
      font-style: italic;
      font-size: 9.5pt;
    }}
    .b-fig {{ margin: 6px 0; }}
    .b-fig img {{ width: 100%; max-height: 2.05in; object-fit: cover; border-radius: 4px; display: block; }}
    body[data-ink="bw"] .b-fig img {{ filter: grayscale(100%) contrast(1.06); }}
    .b-fig figcaption {{ font-family: system-ui, sans-serif; font-size: 7.5pt; color: var(--muted); margin-top: 2px; }}
    .b-p {{ margin: 0 0 6pt; text-align: left; }}
    .b-cont {{
      font-family: system-ui, sans-serif;
      font-size: 7.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--muted);
      border-bottom: 1px solid var(--rule);
      padding-bottom: 3px;
      margin-bottom: 7px;
    }}
    .back-cover {{
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      text-align: center;
      padding: 18px 8px;
    }}
    .toc-list {{ text-align: left; margin: 12px 0; padding-left: 16px; font-size: 9pt; }}
    .toc-list li {{ margin-bottom: 4px; }}
    .measure-box {{
      position: fixed;
      left: -9999px;
      top: 0;
      width: var(--half-w);
      height: var(--sheet-h);
      padding: 0.42in 0.45in 0.48in;
      visibility: hidden;
      pointer-events: none;
    }}
    @media print {{
      body {{ background: var(--bg); }}
      body[data-ink="tinted"] {{
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }}
      .toolbar, .sheet-label, .measure-box {{ display: none !important; }}
      .sheets-wrap {{ padding: 0; gap: 0; display: block; }}
      .booklet-sheet {{
        box-shadow: none !important;
        margin: 0 !important;
        break-after: page;
        page-break-after: always;
      }}
      .booklet-sheet:last-of-type {{
        break-after: auto;
        page-break-after: auto;
      }}
      .booklet-sheet::after {{
        border-left: none;
        background: linear-gradient(to bottom, rgba(100,116,139,0.5) 0, rgba(100,116,139,0.5) 0.16in, transparent 0.16in, transparent calc(100% - 0.16in), rgba(100,116,139,0.5) calc(100% - 0.16in));
        width: 1px;
      }}
    }}
  </style>
  <style id="booklet-page-rule">
    @page {{ size: {initial_page_size}; margin: 0; }}
  </style>
</head>
<body data-paper="{paper}" data-ink="{ink}" data-view="imposition">
  <div class="toolbar">
    <div class="toolbar-group">
      <strong>Booklet / Zine</strong>
      <label>Paper
        <select id="bk-paper" class="ctrl-select">
          <option value="letter"{' selected' if paper == 'letter' else ''}>US Letter Folded (5.5×8.5")</option>
          <option value="a4"{' selected' if paper == 'a4' else ''}>A4 Folded (A5 Zine)</option>
        </select>
      </label>
      <label>Ink
        <select id="bk-ink" class="ctrl-select">
          <option value="white"{' selected' if ink == 'white' else ''}>White Paper (Ink-Saver)</option>
          <option value="tinted"{' selected' if ink == 'tinted' else ''}>Keep Tinted Stock</option>
          <option value="bw"{' selected' if ink == 'bw' else ''}>B&amp;W Laser</option>
        </select>
      </label>
      <label>View
        <select id="bk-view" class="ctrl-select">
          <option value="imposition" selected>Print Imposition (2-Up Folded)</option>
          <option value="reading">Reading Order (Proof)</option>
        </select>
      </label>
      <span id="bk-summary" class="summary-pill">Calculating sheets...</span>
    </div>
    <div class="toolbar-group">
      <a class="toolbar-link" href="{standard_href}">Standard Print View</a>
      <button class="print-btn" onclick="window.print()">Print Booklet / Save PDF</button>
    </div>
  </div>

  <main id="booklet-root" class="sheets-wrap" data-booklet-ready="false"></main>
  <div id="bk-measure" class="measure-box" aria-hidden="true"></div>
  <script id="bk-data" type="application/json">{safe_json}</script>
  <script>
    (function() {{
      var data = JSON.parse(document.getElementById("bk-data").textContent || "{{}}");
      var root = document.getElementById("booklet-root");
      var measureShell = document.getElementById("bk-measure");
      var paperSel = document.getElementById("bk-paper");
      var inkSel = document.getElementById("bk-ink");
      var viewSel = document.getElementById("bk-view");
      var summaryEl = document.getElementById("bk-summary");
      var pageRule = document.getElementById("booklet-page-rule");

      function esc(str) {{
        return String(str || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }}

      function richInline(str) {{
        return esc(str)
          .replace(/\\*\\*(.+?)\\*\\*/g, "<strong>$1</strong>")
          .replace(/(^|[^\\*])\\*([^\\*]+?)\\*(?!\\*)/g, "$1<em>$2</em>")
          .replace(/\\n/g, "<br/>");
      }}

      function renderBookletBlock(blk, datelineHtml) {{
        var lines = String(blk || "").split(/\\r?\\n/).filter(function(l) {{ return l.trim().length > 0; }});
        if (!lines.length) return "";
        if (lines.length === 1 && /^(---|\\*\\*\\*|___)$/.test(lines[0].trim())) {{
          return '<hr style="border:0;border-top:1px solid var(--rule);margin:8px 0;" />';
        }}
        if (lines.length === 1 && /^#{{2,3}}\\s+/.test(lines[0].trim())) {{
          return '<h3 style="margin:8px 0 3px;font-size:10.5pt;font-family:system-ui,sans-serif;font-weight:800;">' +
            richInline(lines[0].trim().replace(/^#{{2,3}}\\s+/, "")) + '</h3>';
        }}
        if (lines.every(function(l) {{ return /^[-*]\\s+/.test(l.trim()); }})) {{
          return '<ul style="margin:4px 0 6pt;padding-left:16px;">' +
            lines.map(function(l) {{ return '<li>' + richInline(l.trim().replace(/^[-*]\\s+/, "")) + '</li>'; }}).join("") + '</ul>';
        }}
        if (lines.every(function(l) {{ return l.trim().indexOf(">") === 0; }})) {{
          var qt = lines.map(function(l) {{ return l.trim().replace(/^>\\s?/, ""); }}).join("\\n");
          return '<blockquote class="b-pq">' + richInline(qt) + '</blockquote>';
        }}
        return '<p class="b-p">' + (datelineHtml || '') + richInline(blk) + '</p>';
      }}

      function buildTokens() {{
        var tokens = [];
        var coverLogo = data.logo_src
          ? '<div style="margin-bottom:6px;"><img src="' + data.logo_src + '" alt="Logo" style="max-height:42px;max-width:120px;object-fit:contain;" /></div>'
          : '';
        tokens.push({{
          type: "masthead",
          html: '<div class="cover-masthead">' + coverLogo + '<h1>' + esc(data.masthead) + '</h1>' +
                (data.tagline ? '<div class="cover-tagline">' + esc(data.tagline) + '</div>' : '') +
                '<div class="cover-meta"><span>' + esc(data.issue_label) + '</span><span>' + esc(data.publish_date) + '</span></div></div>'
        }});
        if ((data.editors_letter || []).length) {{
          var lhtml = '<div class="b-box"><div class="b-kicker">From the Editor</div>' +
            data.editors_letter.map(function(p) {{ return '<p class="b-p">' + esc(p) + '</p>'; }}).join("") + '</div>';
          tokens.push({{ type: "box", html: lhtml }});
        }}
        (data.widgets || []).forEach(function(w) {{
          var inner = w.kind === "quote"
            ? '<em>&ldquo;' + esc((w.items && w.items[0]) || "") + '&rdquo;</em>'
            : '<ul style="margin:3px 0 0;padding-left:14px;">' + (w.items || []).map(function(it) {{ return '<li>' + esc(it) + '</li>'; }}).join("") + '</ul>';
          tokens.push({{ type: "box", html: '<div class="b-box"><div class="b-kicker">' + esc(w.title) + '</div>' + inner + '</div>' }});
        }});

        (data.stories || []).forEach(function(st) {{
          if (st.slot === "section") {{
            var secHtml = '<div style="border-top:2px double var(--accent);border-bottom:1px solid var(--rule);padding:6px 4px;margin:8px 0;text-align:center;">' +
              (st.kicker ? '<div class="b-kicker">' + esc(st.kicker) + '</div>' : '') +
              '<div style="font-weight:800;font-size:11pt;text-transform:uppercase;letter-spacing:0.06em;">' + esc(st.headline) + '</div>' +
              (st.subhead ? '<div style="font-style:italic;font-size:8.5pt;color:var(--muted);">' + esc(st.subhead) + '</div>' : '') +
              '</div>';
            tokens.push({{ type: "box", html: secHtml }});
            return;
          }}
          var isPhoto = st.slot === "photo";
          var head = '<div class="b-kicker">' + esc(st.kicker) + '</div>' +
            (isPhoto ? (st.headline && st.headline !== st.image_caption ? '<h2 class="b-h2">' + esc(st.headline) + '</h2>' : '') : (
              '<h2 class="b-h2">' + esc(st.headline) + '</h2>' +
              (st.subhead ? '<div class="b-sub">' + esc(st.subhead) + '</div>' : '') +
              '<div class="b-byline">By <strong>' + esc(st.byline) + '</strong> · ' + (st.word_count || 0) + ' words</div>'
            ));
          var imgPosCss = st.image_position === "top" ? "50% 0%" : (st.image_position === "bottom" ? "50% 100%" : "50% 50%");
          var imgFitCss = st.image_fit === "contain" ? "contain" : "cover";
          var fig = st.image_src
            ? '<figure class="b-fig"><img src="' + st.image_src + '" alt="' + esc(st.headline) + '" style="object-fit:' + imgFitCss + ';object-position:' + imgPosCss + ';" />' +
              ((st.image_caption || st.image_credit) ? '<figcaption>' + esc(st.image_caption) + (st.image_caption && st.image_credit ? ' · ' : '') + (st.image_credit ? 'Credit: ' + esc(st.image_credit) : '') + '</figcaption>' : '') +
              '</figure>'
            : '';
          var pq = st.pull_quote ? '<blockquote class="b-pq">&ldquo;' + esc(st.pull_quote) + '&rdquo;</blockquote>' : '';
          var paras = st.paragraphs || [];
          var firstP = paras.length
            ? renderBookletBlock(paras[0], st.dateline ? '<strong>' + esc(st.dateline) + ' — </strong>' : '')
            : '';
          tokens.push({{ type: "story-start", story: st, html: head + fig + pq + firstP }});
          for (var i = 1; i < paras.length; i++) {{
            tokens.push({{ type: "story-para", story: st, html: renderBookletBlock(paras[i], '') }});
          }}
          tokens.push({{ type: "story-end", html: '<hr style="border:0;border-top:1px solid var(--rule);margin:8px 0 10px;" />' }});
        }});
        return tokens;
      }}

      function paginate() {{
        measureShell.innerHTML = '<div id="m-body" class="half-page-body"></div><div class="page-folio"><span>Page</span><span>0</span></div>';
        var mBody = document.getElementById("m-body");
        var maxH = measureShell.clientHeight - 48;
        if (maxH < 200) maxH = 680;
        mBody.style.maxHeight = "none";

        var tokens = buildTokens();
        var pages = [[]];
        var safety = 0;

        for (var i = 0; i < tokens.length && safety < 240; i++) {{
          safety++;
          var tok = tokens[i];
          var cur = pages[pages.length - 1];
          var probe = document.createElement("div");
          probe.innerHTML = tok.html;
          mBody.appendChild(probe);

          if (mBody.scrollHeight > maxH && cur.length > 0) {{
            mBody.removeChild(probe);
            var nextPage = [];
            if (tok.type === "story-para" && tok.story) {{
              nextPage.push('<div class="b-cont">Continued · ' + esc(tok.story.headline) + '</div>');
            }}
            if (tok.type !== "story-end") {{
              nextPage.push(tok.html);
            }}
            pages.push(nextPage);
            mBody.innerHTML = nextPage.map(function(h) {{ return "<div>" + h + "</div>"; }}).join("");
          }} else {{
            cur.push(tok.html);
          }}
        }}
        measureShell.innerHTML = "";
        return pages.map(function(chunks) {{ return chunks.join(""); }});
      }}

      function makeBackCoverHtml() {{
        var toc = (data.stories || []).filter(function(s) {{ return s.slot !== "section" && s.slot !== "photo"; }}).map(function(s) {{
          return '<li><strong>' + esc(s.headline) + '</strong> — ' + esc(s.byline) + '</li>';
        }}).join("");
        return '<div class="back-cover">' +
          '<div><div class="b-kicker">In This Issue</div><ol class="toc-list">' + toc + '</ol></div>' +
          '<div style="border-top:1px solid var(--rule);padding-top:12px;">' +
            '<div style="font-weight:700;font-size:12pt;">' + esc(data.masthead) + '</div>' +
            '<div style="color:var(--muted);font-size:8.5pt;margin-top:3px;">' + esc(data.issue_label) + ' · ' + esc(data.publish_date) + '</div>' +
            '<div style="color:var(--muted);font-size:7.5pt;margin-top:8px;font-family:system-ui,sans-serif;">' + esc(data.colophon || "Typeset with Scoop Publishing Studio · CogWorks") + '</div>' +
          '</div>' +
        '</div>';
      }}

      function renderHalfPage(htmlStr, pageNum, totalPages) {{
        return '<section class="half-page" data-booklet-page="' + pageNum + '">' +
          '<div class="half-page-body">' + htmlStr + '</div>' +
          '<div class="page-folio"><span>' + esc(data.masthead) + '</span><span>Page ' + pageNum + ' / ' + totalPages + '</span></div>' +
        '</section>';
      }}

      function buildBooklet() {{
        var contentPages = paginate();
        var totalPages = Math.max(4, Math.ceil((contentPages.length + 1) / 4) * 4);
        var slots = [];
        for (var p = 0; p < totalPages; p++) {{
          if (p < contentPages.length) {{
            slots.push({{ num: p + 1, html: contentPages[p] }});
          }} else if (p === totalPages - 1) {{
            slots.push({{ num: p + 1, html: makeBackCoverHtml() }});
          }} else {{
            slots.push({{ num: p + 1, html: '<div style="color:var(--muted);font-style:italic;padding-top:2in;text-align:center;">Notes</div>' }});
          }}
        }}

        var sheets = totalPages / 4;
        var viewMode = viewSel ? viewSel.value : "imposition";
        var out = [];

        if (viewMode === "reading") {{
          out.push('<div class="sheet-label">Front Cover (Page 1)</div>');
          out.push('<div class="booklet-sheet">' + renderHalfPage('<div style="color:var(--muted);text-align:center;padding-top:3in;font-style:italic;">Back Cover Preview &rarr;</div>', totalPages, totalPages) + renderHalfPage(slots[0].html, 1, totalPages) + '</div>');
          for (var idx = 1; idx < totalPages - 1; idx += 2) {{
            out.push('<div class="sheet-label">Spread · Pages ' + (idx + 1) + ' &ndash; ' + (idx + 2) + '</div>');
            out.push('<div class="booklet-sheet">' + renderHalfPage(slots[idx].html, slots[idx].num, totalPages) + renderHalfPage(slots[idx + 1].html, slots[idx + 1].num, totalPages) + '</div>');
          }}
        }} else {{
          for (var s = 0; s < sheets; s++) {{
            var fL = slots[totalPages - 1 - 2 * s];
            var fR = slots[2 * s];
            var bL = slots[2 * s + 1];
            var bR = slots[totalPages - 2 - 2 * s];
            out.push('<div class="sheet-label">Sheet ' + (s + 1) + ' Front (Pages ' + fL.num + ' | ' + fR.num + ')</div>');
            out.push('<div class="booklet-sheet">' + renderHalfPage(fL.html, fL.num, totalPages) + renderHalfPage(fR.html, fR.num, totalPages) + '</div>');
            out.push('<div class="sheet-label">Sheet ' + (s + 1) + ' Back (Pages ' + bL.num + ' | ' + bR.num + ')</div>');
            out.push('<div class="booklet-sheet">' + renderHalfPage(bL.html, bL.num, totalPages) + renderHalfPage(bR.html, bR.num, totalPages) + '</div>');
          }}
        }}

        root.innerHTML = out.join("");
        root.dataset.bookletReady = "true";
        root.dataset.pageCount = String(totalPages);
        root.dataset.sheetCount = String(sheets);
        if (summaryEl) {{
          summaryEl.textContent = totalPages + " pages · " + sheets + " double-sided " + (sheets === 1 ? "sheet" : "sheets") + " · Flip on Short Edge";
        }}
      }}

      function syncBookletControls() {{
        var p = paperSel ? paperSel.value : "letter";
        var i = inkSel ? inkSel.value : "white";
        var v = viewSel ? viewSel.value : "imposition";
        document.body.dataset.paper = p;
        document.body.dataset.ink = i;
        document.body.dataset.view = v;
        if (pageRule) {{
          pageRule.textContent = "@page {{ size: " + (p === "a4" ? "A4 landscape" : "letter landscape") + "; margin: 0; }}";
        }}
        buildBooklet();
      }}

      [paperSel, inkSel, viewSel].forEach(function(el) {{
        if (el) el.addEventListener("change", syncBookletControls);
      }});
      syncBookletControls();
    }})();
  </script>
</body>
</html>"""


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


def _xml_escape(text: str) -> str:
    return html.escape(text or "", quote=True)


def _xhtml_inline(text: str) -> str:
    escaped = _xml_escape(text)
    escaped = _BOLD_RE.sub(r"<strong>\1</strong>", escaped)
    escaped = _ITALIC_RE.sub(r"<em>\1</em>", escaped)
    return escaped.replace("\n", "<br/>")


def _xhtml_body_blocks(body: str) -> str:
    blocks = [b.strip() for b in re.split(r"\n\s*\n", body or "") if b.strip()]
    out: list[str] = []
    for blk in blocks:
        lines = [ln.rstrip() for ln in blk.splitlines() if ln.strip()]
        if not lines:
            continue
        if len(lines) == 1 and lines[0].strip() in {"---", "***", "___"}:
            out.append('<hr class="rule"/>')
            continue
        if len(lines) == 1 and re.match(r"^#{2,3}\s+", lines[0].strip()):
            heading_txt = re.sub(r"^#{2,3}\s+", "", lines[0].strip())
            out.append(f"<h3>{_xhtml_inline(heading_txt)}</h3>")
            continue
        if all(re.match(r"^[-*]\s+", ln.strip()) for ln in lines):
            items = "".join(
                f"<li>{_xhtml_inline(re.sub(r'^[-*]\\s+', '', ln.strip()))}</li>" for ln in lines
            )
            out.append(f"<ul>{items}</ul>")
            continue
        if all(ln.strip().startswith(">") for ln in lines):
            qt = "\n".join(re.sub(r"^>\s?", "", ln.strip()) for ln in lines)
            out.append(f"<blockquote><p>{_xhtml_inline(qt)}</p></blockquote>")
            continue
        out.append(f"<p>{_xhtml_inline(blk)}</p>")
    return "\n".join(out)


def _epub_wrap_xhtml(title: str, body_html: str) -> bytes:
    doc = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<!DOCTYPE html>\n'
        '<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en">\n'
        "<head>\n"
        '  <meta charset="UTF-8"/>\n'
        f"  <title>{_xml_escape(title)}</title>\n"
        '  <link rel="stylesheet" type="text/css" href="styles.css"/>\n'
        "</head>\n"
        "<body>\n"
        f"{body_html}\n"
        "</body>\n"
        "</html>\n"
    )
    return doc.encode("utf-8")


def build_issue_epub_bytes(issue: ScoopIssue) -> bytes:
    """Build a valid, zero-dependency EPUB 3 archive for a Scoop magazine or book issue."""
    accent = _safe_accent(issue.accent_color)
    sections_ordered = sorted(getattr(issue, "sections", None) or [], key=lambda s: (s.position, s.id))
    section_by_id = {sec.id: sec for sec in sections_ordered}
    stories_ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))

    grouped: dict[Optional[int], list[ScoopStory]] = {None: []}
    for sec in sections_ordered:
        grouped[sec.id] = []
    for st in stories_ordered:
        sid = st.section_id if getattr(st, "section_id", None) in section_by_id else None
        grouped[sid].append(st)

    groups: list[tuple[Optional[ScoopSection], list[ScoopStory]]] = []
    if grouped[None] or not sections_ordered:
        groups.append((None, grouped[None]))
    for sec in sections_ordered:
        if grouped[sec.id] or len(sections_ordered) > 0:
            groups.append((sec, grouped[sec.id]))

    media_files: dict[str, tuple[str, bytes]] = {}
    used_names: set[str] = set()

    def _register_image(rel_path: str) -> Optional[str]:
        if not rel_path:
            return None
        resolved = resolve_media_file(rel_path)
        if not resolved or not resolved.exists() or not resolved.is_file():
            return None
        ext = resolved.suffix.lower()
        mime = {
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".png": "image/png",
            ".webp": "image/webp",
            ".gif": "image/gif",
        }.get(ext)
        if not mime:
            return None
        base_name = re.sub(r"[^a-zA-Z0-9._-]+", "_", resolved.name)
        if base_name in used_names:
            base_name = f"{len(used_names)}_{base_name}"
        used_names.add(base_name)
        media_files[base_name] = (mime, resolved.read_bytes())
        return f"images/{base_name}"

    css_text = (
        "body { font-family: Georgia, 'Times New Roman', serif; line-height: 1.62; color: #1e293b; margin: 1.2em; }\n"
        f"h1, h2 {{ font-family: system-ui, -apple-system, sans-serif; color: #0f172a; line-height: 1.2; }}\n"
        f".kicker {{ font-family: system-ui, sans-serif; font-size: 0.72em; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: {accent}; margin-bottom: 0.2em; }}\n"
        f".cover {{ border-bottom: 3px solid {accent}; padding-bottom: 1em; margin-bottom: 1.5em; }}\n"
        ".tagline { font-style: italic; color: #475569; margin: 0.4em 0 0.8em; }\n"
        ".meta { font-family: system-ui, sans-serif; font-size: 0.82em; color: #64748b; }\n"
        f".editors-note {{ background: #f8fafc; border-left: 3px solid {accent}; padding: 0.8em 1em; margin: 1em 0; }}\n"
        ".story { margin: 1.5em 0 2em; padding-bottom: 1.2em; border-bottom: 1px solid #cbd5e1; }\n"
        ".subhead { font-style: italic; color: #475569; margin: 0.2em 0 0.5em; }\n"
        ".byline { font-family: system-ui, sans-serif; font-size: 0.82em; color: #64748b; margin-bottom: 0.8em; }\n"
        f".pull-quote, blockquote {{ margin: 0.9em 0; padding: 0.6em 1em; border-left: 3px solid {accent}; font-style: italic; background: #f8fafc; }}\n"
        "figure { margin: 1em 0; text-align: center; }\n"
        "figure img { max-width: 100%; height: auto; }\n"
        "figcaption { font-family: system-ui, sans-serif; font-size: 0.78em; color: #64748b; margin-top: 0.3em; }\n"
        "hr.rule { border: 0; border-top: 1px solid #cbd5e1; margin: 1.2em 0; }\n"
        ".colophon { margin-top: 2em; font-family: system-ui, sans-serif; font-size: 0.78em; color: #64748b; text-align: center; }\n"
    ).encode("utf-8")

    logo_href = _register_image(getattr(issue, "logo_rel_path", "") or "")
    cover_logo_html = (
        f'<div style="margin-bottom:0.6em;"><img src="{_xml_escape(logo_href)}" alt="Logo" style="max-height:64px;max-width:180px;"/></div>'
        if logo_href
        else ""
    )
    letter_block = (
        f'<section class="editors-note"><div class="kicker">FROM THE EDITOR</div>{_xhtml_body_blocks(issue.editors_letter)}</section>'
        if (issue.editors_letter or "").strip()
        else ""
    )
    colophon_text = (getattr(issue, "colophon", "") or "").strip() or DEFAULT_COLOPHON
    cover_xhtml = _epub_wrap_xhtml(
        issue.masthead,
        f'<header class="cover">{cover_logo_html}'
        f'<h1>{_xml_escape(issue.masthead)}</h1>'
        + (f'<p class="tagline">{_xml_escape(issue.tagline)}</p>' if issue.tagline else "")
        + f'<p class="meta">{_xml_escape(issue.issue_label)} &#183; {_xml_escape(issue.publish_date)}</p></header>'
        + letter_block
        + f'<p class="colophon">{_xml_escape(colophon_text)}</p>',
    )

    chapter_files: list[tuple[str, str, str, bytes, list[tuple[str, str]]]] = []
    for idx, (sec, sec_stories) in enumerate(groups, 1):
        fname = f"section_{idx}.xhtml"
        sec_title = sec.title if sec else "Front Matter & Features"
        sec_kicker = sec.kicker if sec else "FRONT MATTER"
        parts: list[str] = [
            '<div class="cover">',
            f'<div class="kicker">{_xml_escape(sec_kicker)}</div>',
            f"<h1>{_xml_escape(sec_title)}</h1>",
        ]
        if sec and sec.subtitle:
            parts.append(f'<p class="tagline">{_xml_escape(sec.subtitle)}</p>')
        parts.append("</div>")

        story_toc_links: list[tuple[str, str]] = []
        for st in sec_stories:
            anchor = f"story_{st.id}"
            if st.slot != "section":
                story_toc_links.append((anchor, st.headline))
            img_href = _register_image(st.image_rel_path or "")
            fig_html = ""
            if img_href:
                cap_txt = " &#183; ".join(
                    c
                    for c in [
                        _xml_escape(st.image_caption) if st.image_caption else "",
                        f"Credit: {_xml_escape(st.image_credit)}" if st.image_credit else "",
                    ]
                    if c
                )
                fig_html = (
                    f'<figure><img src="{_xml_escape(img_href)}" alt="{_xml_escape(st.headline)}"/>'
                    + (f"<figcaption>{cap_txt}</figcaption>" if cap_txt else "")
                    + "</figure>"
                )
            if st.slot == "photo":
                parts.append(
                    f'<article id="{anchor}" class="story">'
                    f'<div class="kicker">{_xml_escape(st.kicker or "PHOTO")}</div>'
                    f"<h2>{_xml_escape(st.headline)}</h2>{fig_html}</article>"
                )
                continue
            if st.slot == "section":
                parts.append(
                    f'<section id="{anchor}" class="cover">'
                    f'<div class="kicker">{_xml_escape(st.kicker or "SECTION")}</div>'
                    f"<h2>{_xml_escape(st.headline)}</h2></section>"
                )
                continue
            parts.append(
                f'<article id="{anchor}" class="story">'
                f'<div class="kicker">{_xml_escape(st.kicker or st.slot.upper())}</div>'
                f"<h2>{_xml_escape(st.headline)}</h2>"
                + (f'<p class="subhead">{_xml_escape(st.subhead)}</p>' if st.subhead else "")
                + f'<p class="byline">By <strong>{_xml_escape(st.byline)}</strong> &#183; {st.word_count or _count_words(st.body)} words</p>'
                + fig_html
                + (f'<blockquote class="pull-quote"><p>{_xml_escape(st.pull_quote)}</p></blockquote>' if st.pull_quote else "")
                + _xhtml_body_blocks(st.body or "")
                + "</article>"
            )

        chapter_files.append((f"sec_{idx}", fname, sec_title, _epub_wrap_xhtml(sec_title, "\n".join(parts)), story_toc_links))

    nav_items: list[str] = ['<li><a href="cover.xhtml">Cover &amp; Editor&#39;s Note</a></li>']
    for _, fname, sec_title, _, st_links in chapter_files:
        sub_lis = "".join(
            f'<li><a href="{fname}#{aid}">{_xml_escape(hl)}</a></li>' for aid, hl in st_links
        )
        nav_items.append(
            f'<li><a href="{fname}">{_xml_escape(sec_title)}</a>'
            + (f"<ol>{sub_lis}</ol>" if sub_lis else "")
            + "</li>"
        )
    nav_xhtml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<!DOCTYPE html>\n'
        '<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en">\n'
        "<head>\n"
        '  <meta charset="UTF-8"/>\n'
        "  <title>Table of Contents</title>\n"
        '  <link rel="stylesheet" type="text/css" href="styles.css"/>\n'
        "</head>\n"
        "<body>\n"
        '  <nav epub:type="toc" id="toc">\n'
        f"    <h1>Contents — {_xml_escape(issue.masthead)}</h1>\n"
        f'    <ol>{"".join(nav_items)}</ol>\n'
        "  </nav>\n"
        "</body>\n"
        "</html>\n"
    ).encode("utf-8")

    manifest_entries = [
        '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
        '<item id="css" href="styles.css" media-type="text/css"/>',
        '<item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/>',
    ]
    spine_entries = ['<itemref idref="cover"/>', '<itemref idref="nav"/>']
    for item_id, fname, _, _, _ in chapter_files:
        manifest_entries.append(f'<item id="{item_id}" href="{fname}" media-type="application/xhtml+xml"/>')
        spine_entries.append(f'<itemref idref="{item_id}"/>')
    for idx_img, (bname, (mime, _)) in enumerate(media_files.items(), 1):
        manifest_entries.append(f'<item id="img_{idx_img}" href="images/{_xml_escape(bname)}" media-type="{mime}"/>')

    book_uid = f"urn:cogworks:scoop:issue:{issue.id}"
    modified_iso = "2026-12-14T00:00:00Z"
    opf_bytes = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="pub-id" xml:lang="en">\n'
        '  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">\n'
        f'    <dc:identifier id="pub-id">{book_uid}</dc:identifier>\n'
        f"    <dc:title>{_xml_escape(issue.masthead)} — {_xml_escape(issue.issue_label)}</dc:title>\n"
        "    <dc:language>en</dc:language>\n"
        "    <dc:creator>CogWorks Scoop Publishing Studio</dc:creator>\n"
        f'    <meta property="dcterms:modified">{modified_iso}</meta>\n'
        "  </metadata>\n"
        "  <manifest>\n    "
        + "\n    ".join(manifest_entries)
        + "\n  </manifest>\n"
        "  <spine>\n    "
        + "\n    ".join(spine_entries)
        + "\n  </spine>\n"
        "</package>\n"
    ).encode("utf-8")

    container_xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">\n'
        "  <rootfiles>\n"
        '    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>\n'
        "  </rootfiles>\n"
        "</container>\n"
    ).encode("utf-8")

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr("mimetype", b"application/epub+zip", compress_type=zipfile.ZIP_STORED)
        zf.writestr("META-INF/container.xml", container_xml, compress_type=zipfile.ZIP_DEFLATED)
        zf.writestr("OEBPS/styles.css", css_text, compress_type=zipfile.ZIP_DEFLATED)
        zf.writestr("OEBPS/cover.xhtml", cover_xhtml, compress_type=zipfile.ZIP_DEFLATED)
        zf.writestr("OEBPS/nav.xhtml", nav_xhtml, compress_type=zipfile.ZIP_DEFLATED)
        zf.writestr("OEBPS/content.opf", opf_bytes, compress_type=zipfile.ZIP_DEFLATED)
        for _, fname, _, xbytes, _ in chapter_files:
            zf.writestr(f"OEBPS/{fname}", xbytes, compress_type=zipfile.ZIP_DEFLATED)
        for bname, (_, img_bytes) in media_files.items():
            zf.writestr(f"OEBPS/images/{bname}", img_bytes, compress_type=zipfile.ZIP_DEFLATED)
    return buf.getvalue()
