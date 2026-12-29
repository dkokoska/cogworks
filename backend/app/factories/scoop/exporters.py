"""Standalone Print/PDF HTML exporter & re-export facade for Scoop."""

from __future__ import annotations

import html
import json
from typing import Any, Optional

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
    parse_cover_teasers,
    parse_sidebar_widgets,
)
from app.factories.scoop.export_booklet import render_issue_booklet_html
from app.factories.scoop.export_common import (
    _render_inline_rich_html,
    _render_paragraphs_html,
    _resolve_img_src,
    _safe_accent,
    render_rich_body_html,
)
from app.factories.scoop.export_epub import build_issue_epub_bytes
from app.factories.scoop.export_text import (
    build_issue_video_source_text,
    render_issue_email_html,
    render_issue_markdown,
)
from app.factories.scoop.models import ScoopIssue, ScoopSection, ScoopStory

__all__ = [
    "render_rich_body_html",
    "render_issue_html",
    "render_issue_booklet_html",
    "render_issue_email_html",
    "build_issue_video_source_text",
    "render_issue_markdown",
    "build_issue_epub_bytes",
]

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
        tcols = max(0, min(3, int(getattr(story, "text_columns", 0) or 0)))
        if tcols in {1, 2, 3}:
            cls += f" text-cols-{tcols}"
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
        is_magazine_lead_dateline = bool(issue.format_style == "magazine" and is_lead and story.dateline)
        lead_dateline_html = (
            f'<div class="dateline-lead">{html.escape(story.dateline)}</div>'
            if is_magazine_lead_dateline
            else ""
        )
        dateline = (
            ""
            if is_magazine_lead_dateline
            else (f'<span class="dateline">{html.escape(story.dateline)}</span> — ' if story.dateline else "")
        )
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
          {lead_dateline_html}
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

    cover_enabled = bool(getattr(issue, "cover_page_enabled", False)) and section_id is None
    cover_rel = (getattr(issue, "cover_image_rel_path", "") or "").strip() or (
        lead.image_rel_path if (cover_enabled and lead and lead.image_rel_path) else ""
    )
    cover_src = _resolve_img_src(cover_rel, use_embed) if (cover_enabled and cover_rel) else ""
    custom_teasers = parse_cover_teasers(getattr(issue, "cover_teasers_json", "[]") or "[]")
    auto_teaser_pool = [
        s for s in ordered if s.slot not in {"section", "photo"} and (lead is None or s.id != lead.id)
    ]
    if not auto_teaser_pool:
        auto_teaser_pool = [s for s in ordered if s.slot not in {"section", "photo"}]
    resolved_teasers = custom_teasers or [
        {"kicker": s.kicker or s.slot.upper(), "headline": s.headline}
        for s in auto_teaser_pool[:4]
    ]
    cover_html = ""
    if cover_enabled:
        cover_art_html = (
            f'<div class="cover-art-wrap"><img src="{cover_src}" alt="{html.escape(issue.masthead)} cover" /></div>'
            if cover_src
            else '<div class="cover-art-fallback"></div>'
        )
        cover_lead_html = ""
        if lead:
            lead_sub = f'<p class="cover-lead-sub">{html.escape(lead.subhead)}</p>' if lead.subhead else ""
            cover_lead_html = (
                f'<div class="cover-lead-block">'
                f'<div class="kicker">{html.escape(lead.kicker or "COVER STORY")}</div>'
                f'<div class="cover-lead-title">{html.escape(lead.headline)}</div>'
                f'{lead_sub}'
                f'<div class="cover-lead-by">By {html.escape(lead.byline)}</div>'
                f'</div>'
            )
        teaser_items_html = "".join(
            f'<div class="cover-teaser-item">'
            f'<div class="cover-teaser-kicker">{html.escape(t.get("kicker") or "INSIDE")}</div>'
            f'<div class="cover-teaser-head">{html.escape(t.get("headline") or "")}</div>'
            f'</div>'
            for t in resolved_teasers[:4]
            if (t.get("headline") or t.get("kicker"))
        )
        teasers_grid_html = f'<div class="cover-teasers-grid">{teaser_items_html}</div>' if teaser_items_html else ""
        cover_html = f"""
        <section class="scoop-cover-page" data-scoop-cover-page="true">
          <div class="cover-top-strip">
            <span>{html.escape(issue.issue_label)}</span>
            <span>{html.escape(issue.publish_date)}</span>
          </div>
          <div class="cover-brand">
            {logo_html}
            <h1 class="cover-title">{html.escape(issue.masthead)}</h1>
            {f'<p class="cover-tagline">{html.escape(issue.tagline)}</p>' if issue.tagline else ''}
          </div>
          {cover_art_html}
          <div class="cover-bottom-deck">
            {cover_lead_html}
            {teasers_grid_html}
          </div>
          <div class="cover-foot-strip">
            <span>{html.escape(colophon_text)}</span>
            <span>{len([s for s in ordered if s.slot != 'section'])} Entries</span>
          </div>
        </section>
        """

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
    }}"""
        first_page_rule = """
    @page :first {{
      @top-left {{ content: none; }}
      @top-right {{ content: none; }}
      @bottom-left {{ content: none; }}
      @bottom-right {{ content: none; }}
      @bottom-center {{ content: none; }}
    }}"""
        initial_page_rule += first_page_rule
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
        if cover_enabled:
            initial_page_rule += """
    @page :first {{
      @top-left {{ content: none; }}
      @top-right {{ content: none; }}
      @bottom-center {{ content: none; }}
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
    .scoop-cover-page {{
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
      min-height: 9.4in;
      padding: 22px 24px;
      margin-bottom: 24px;
      border: 1px solid var(--rule);
      border-top: 6px solid var(--accent);
      background: linear-gradient(165deg, var(--bg) 0%, var(--card) 100%);
      border-radius: 6px;
      break-inside: avoid;
      break-after: page;
      page-break-after: always;
    }}
    .cover-top-strip, .cover-foot-strip {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: system-ui, sans-serif;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--muted);
      border-bottom: 1px solid var(--rule);
      padding-bottom: 6px;
    }}
    .cover-foot-strip {{
      border-bottom: 0;
      border-top: 1px solid var(--rule);
      padding-bottom: 0;
      padding-top: 8px;
      font-size: 9.5px;
    }}
    .cover-brand {{ text-align: center; }}
    .cover-title {{
      margin: 4px 0 0;
      font-size: clamp(2.4rem, 5vw, 3.8rem);
      line-height: 1.02;
      letter-spacing: -0.025em;
    }}
    .cover-tagline {{ color: var(--muted); font-style: italic; margin: 6px 0 0; font-size: 1.05rem; }}
    .cover-art-wrap {{
      width: 100%;
      overflow: hidden;
      border-radius: 6px;
      border: 1px solid var(--rule);
    }}
    .cover-art-wrap img {{
      width: 100%;
      height: 3.7in;
      object-fit: cover;
      display: block;
    }}
    .cover-art-fallback {{
      width: 100%;
      height: 2.3in;
      border-radius: 6px;
      border: 1px solid var(--rule);
      background: linear-gradient(135deg, var(--accent) 0%, var(--card) 75%);
      opacity: 0.28;
    }}
    .cover-bottom-deck {{ display: flex; flex-direction: column; gap: 12px; }}
    .cover-lead-block {{
      border-left: 4px solid var(--accent);
      background: var(--bg);
      padding: 10px 14px;
      border-radius: 4px;
    }}
    .cover-lead-title {{ font-size: 1.55rem; font-weight: 800; line-height: 1.12; margin: 2px 0 4px; }}
    .cover-lead-sub {{ margin: 0 0 4px; font-style: italic; color: var(--muted); font-size: 0.96rem; }}
    .cover-lead-by {{ font-family: system-ui, sans-serif; font-size: 10.5px; color: var(--muted); }}
    .cover-teasers-grid {{
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }}
    .cover-teaser-item {{
      border-top: 2px solid var(--accent);
      background: var(--bg);
      padding: 7px 10px;
      border-radius: 4px;
    }}
    .cover-teaser-kicker {{
      font-family: system-ui, sans-serif;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--accent);
    }}
    .cover-teaser-head {{ font-size: 0.92rem; font-weight: 700; line-height: 1.25; margin-top: 2px; }}
    .masthead {{
      text-align: center;
      border-bottom: 4px double var(--ink);
      padding-bottom: 12px;
      margin-bottom: 18px;
      break-inside: avoid;
      break-after: avoid;
    }}
    .inside-masthead {{ padding-bottom: 8px; margin-bottom: 14px; border-bottom-width: 2px; }}
    .inside-masthead h1 {{ font-size: 1.35rem; }}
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
    .dateline-lead {{ font-family: system-ui, sans-serif; font-weight: 700; font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); margin: 0 0 6px; }}
    .pull-quote {{
      margin: 12px 0;
      padding: 9px 14px;
      border-left: 3px solid var(--accent);
      font-size: 1.08em;
      font-style: italic;
      background: var(--card);
      break-inside: avoid;
    }}
    .edition-magazine .pull-quote {{
      margin: 16px 0;
      padding: 12px 6px;
      background: transparent;
      border-left: none;
      border-top: 2px solid var(--accent);
      border-bottom: 1px solid var(--rule);
      font-size: 1.15em;
      font-weight: 600;
      line-height: 1.38;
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
    .story.text-cols-1 .story-body {{ column-count: 1 !important; column-rule: none !important; }}
    .story.text-cols-2:not(.has-float-fig) .story-body {{ column-count: 2; column-gap: 24px; column-rule: 1px solid var(--rule); }}
    .story.text-cols-3:not(.has-float-fig) .story-body {{ column-count: 3; column-gap: 20px; column-rule: 1px solid var(--rule); }}
    @media (max-width: 680px) {{
      .story.text-cols-2:not(.has-float-fig) .story-body,
      .story.text-cols-3:not(.has-float-fig) .story-body {{ column-count: 1; column-rule: none; }}
    }}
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
    {cover_html}
    <header class="masthead{' inside-masthead' if cover_enabled else ''}">
      {'' if cover_enabled else logo_html}
      <h1>{html.escape(issue.masthead)}</h1>
      {'' if cover_enabled else f'<div class="tagline">{html.escape(issue.tagline)}</div>'}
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
      var mastheadStr = {json.dumps(issue.masthead.replace('"', "'")).replace("</", "<\\/").replace(chr(0x2028), "\\u2028").replace(chr(0x2029), "\\u2029")};
      var labelStr = {json.dumps(issue.issue_label.replace('"', "'")).replace("</", "<\\/").replace(chr(0x2028), "\\u2028").replace(chr(0x2029), "\\u2029")};
      var hasCoverPage = {json.dumps(bool(cover_enabled))};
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
            "@bottom-center {{ content: \\"Page \\" counter(page) \\" of \\" counter(pages); font-family: system-ui, sans-serif; font-size: 8.5pt; color: #64748b; }} }}" +
            (hasCoverPage ? " @page :first {{ @top-left {{ content: none; }} @top-right {{ content: none; }} @bottom-center {{ content: none; }} }}" : "");
        }}
      }}
      [paperSel, inkSel, marginsSel, flowSel].forEach(function(el) {{
        if (el) el.addEventListener("change", syncSetup);
      }});
    }})();
  </script>
</body>
</html>"""


def _escape_typst(text: str) -> str:
    """Escape Typst markup characters cleanly so arbitrary prose compiles without syntax errors."""
    out = (text or "").replace("\\", "\\\\")
    for ch in ("#", "$", "@", "<", ">", "*", "_", "`", "[", "]"):
        out = out.replace(ch, f"\\{ch}")
    return out


def render_issue_typst(issue: Any) -> str:
    """Render a ScoopIssue into crisp Typst vector-typesetting source."""
    lines = [
        '#set page(paper: "us-letter", margin: (x: 0.75in, y: 0.8in), numbering: "1")',
        '#set text(font: ("Liberation Serif", "DejaVu Serif", "Georgia"), size: 10.5pt)',
        "#set par(justify: true, leading: 0.65em)",
        "",
        f"#align(center)[#text(size: 22pt, weight: \"bold\")[{_escape_typst(issue.masthead)}]]",
    ]
    if getattr(issue, "tagline", ""):
        lines.append(f"#align(center)[#text(size: 10pt, style: \"italic\")[{_escape_typst(issue.tagline)}]]")
    meta = " · ".join(p for p in (getattr(issue, "issue_label", ""), getattr(issue, "publish_date", "")) if p)
    if meta:
        lines.append(f"#align(center)[#text(size: 9pt)[{_escape_typst(meta)}]]")
    lines.extend(["#line(length: 100%, stroke: 0.8pt)", ""])

    if getattr(issue, "editors_letter", ""):
        lines.extend(["== Editor's Letter", _escape_typst(issue.editors_letter), ""])

    stories = sorted(
        list(getattr(issue, "stories", []) or []),
        key=lambda s: (getattr(s, "position", 0), getattr(s, "id", 0)),
    )
    for st in stories:
        if getattr(st, "page_break_before", False):
            lines.append("#pagebreak()")
        kicker = getattr(st, "kicker", "")
        if kicker:
            lines.append(f"#text(size: 8pt, weight: \"bold\")[{_escape_typst(kicker.upper())}]")
        lines.append(f"== {_escape_typst(st.headline)}")
        if getattr(st, "subhead", ""):
            lines.append(f"#text(style: \"italic\")[{_escape_typst(st.subhead)}]")
        byline = getattr(st, "byline", "")
        if byline:
            lines.append(f"#text(size: 8.5pt)[By {_escape_typst(byline)}]")
        lines.append("")
        if getattr(st, "pull_quote", ""):
            lines.append(f'#block(inset: (left: 12pt, y: 6pt), stroke: (left: 2pt + luma(120)))[#text(style: "italic")[“{_escape_typst(st.pull_quote)}”]]')
            lines.append("")
        for para in (getattr(st, "body", "") or "").split("\n\n"):
            p = para.strip()
            if p:
                lines.append(_escape_typst(p))
                lines.append("")

    return "\n".join(lines).strip() + "\n"


def compile_typst_pdf(typst_src: str) -> Optional[bytes]:
    """Compile Typst source to vector PDF when the `typst` CLI is installed."""
    import shutil
    import subprocess
    import tempfile
    from pathlib import Path

    exe = shutil.which("typst")
    if not exe:
        return None
    with tempfile.TemporaryDirectory() as td:
        src_path = Path(td) / "issue.typ"
        pdf_path = Path(td) / "issue.pdf"
        src_path.write_text(typst_src, encoding="utf-8")
        res = subprocess.run([exe, "compile", str(src_path), str(pdf_path)], capture_output=True, timeout=20)
        if res.returncode == 0 and pdf_path.is_file():
            return pdf_path.read_bytes()
    return None


