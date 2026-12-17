"""2-up saddle-stitch folded booklet / zine HTML exporter for Scoop."""

from __future__ import annotations

import html
import json
import re
from typing import Any, Optional

from app.factories.scoop.constants import (
    ALLOWED_FONT_SCALES,
    ALLOWED_IMAGE_FITS,
    ALLOWED_IMAGE_POSITIONS,
    ALLOWED_PRINT_INKS,
    DEFAULT_COLOPHON,
    _count_words,
    parse_cover_teasers,
    parse_sidebar_widgets,
)
from app.factories.scoop.export_common import (
    _render_paragraphs_html,
    _resolve_img_src,
    _safe_accent,
)
from app.factories.scoop.media import _image_to_data_uri
from app.factories.scoop.models import ScoopIssue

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

    booklet_cover_enabled = bool(getattr(issue, "cover_page_enabled", False))
    lead_story = next(
        (s for s in ordered if s.slot == "lead"),
        next((s for s in ordered if s.slot not in {"photo", "section"}), ordered[0] if ordered else None),
    )
    cover_rel = (getattr(issue, "cover_image_rel_path", "") or "").strip() or (
        lead_story.image_rel_path if (booklet_cover_enabled and lead_story and lead_story.image_rel_path) else ""
    )
    booklet_cover_src = _image_to_data_uri(cover_rel) if (booklet_cover_enabled and cover_rel) else ""
    custom_teasers = parse_cover_teasers(getattr(issue, "cover_teasers_json", "[]") or "[]")
    teaser_pool = [
        s for s in ordered if s.slot not in {"section", "photo"} and (lead_story is None or s.id != lead_story.id)
    ]
    if not teaser_pool:
        teaser_pool = [s for s in ordered if s.slot not in {"section", "photo"}]
    booklet_cover_teasers = custom_teasers or [
        {"kicker": s.kicker or s.slot.upper(), "headline": s.headline}
        for s in teaser_pool[:4]
    ]
    booklet_colophon = (getattr(issue, "colophon", "") or "").strip() or DEFAULT_COLOPHON
    booklet_logo_src = _image_to_data_uri(issue.logo_rel_path) if getattr(issue, "logo_rel_path", "") else ""
    booklet_payload = {
        "masthead": issue.masthead,
        "tagline": issue.tagline,
        "issue_label": issue.issue_label,
        "publish_date": issue.publish_date,
        "logo_src": booklet_logo_src,
        "colophon": booklet_colophon,
        "cover_page_enabled": booklet_cover_enabled,
        "cover_image_src": booklet_cover_src,
        "cover_lead": (
            {"kicker": lead_story.kicker or "COVER STORY", "headline": lead_story.headline, "subhead": lead_story.subhead}
            if lead_story
            else None
        ),
        "cover_teasers": booklet_cover_teasers,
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
    .booklet-cover {{
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 8px;
      border-top: 4px solid var(--accent);
      padding-top: 8px;
    }}
    .bk-cover-art {{
      width: 100%;
      max-height: 2.35in;
      object-fit: cover;
      border-radius: 4px;
      border: 1px solid var(--rule);
      display: block;
    }}
    .bk-cover-lead {{
      border-left: 3px solid var(--accent);
      background: var(--card);
      padding: 6px 8px;
      border-radius: 3px;
    }}
    .bk-cover-teasers {{
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
    }}
    .bk-cover-teaser {{
      border-top: 1.5px solid var(--accent);
      padding-top: 3px;
      font-size: 8pt;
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
        if (!data.cover_page_enabled) {{
          tokens.push({{
            type: "masthead",
            html: '<div class="cover-masthead">' + coverLogo + '<h1>' + esc(data.masthead) + '</h1>' +
                  (data.tagline ? '<div class="cover-tagline">' + esc(data.tagline) + '</div>' : '') +
                  '<div class="cover-meta"><span>' + esc(data.issue_label) + '</span><span>' + esc(data.publish_date) + '</span></div></div>'
          }});
        }}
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

      function makeCoverPageHtml() {{
        var coverLogo = data.logo_src
          ? '<div style="margin-bottom:4px;"><img src="' + data.logo_src + '" alt="Logo" style="max-height:38px;max-width:110px;object-fit:contain;" /></div>'
          : '';
        var artHtml = data.cover_image_src
          ? '<img class="bk-cover-art" src="' + data.cover_image_src + '" alt="' + esc(data.masthead) + ' cover" />'
          : '';
        var leadHtml = data.cover_lead
          ? '<div class="bk-cover-lead"><div class="b-kicker">' + esc(data.cover_lead.kicker || "COVER STORY") + '</div><div style="font-weight:800;font-size:11pt;line-height:1.15;">' + esc(data.cover_lead.headline) + '</div></div>'
          : '';
        var teasersHtml = (data.cover_teasers || []).slice(0, 4).map(function(t) {{
          return '<div class="bk-cover-teaser"><div class="b-kicker">' + esc(t.kicker || "INSIDE") + '</div><div style="font-weight:700;line-height:1.2;">' + esc(t.headline || "") + '</div></div>';
        }}).join("");
        return '<div class="booklet-cover" data-scoop-cover-page="true">' +
          '<div class="cover-meta"><span>' + esc(data.issue_label) + '</span><span>' + esc(data.publish_date) + '</span></div>' +
          '<div style="text-align:center;">' + coverLogo + '<h1 style="margin:0;font-size:22pt;line-height:1.04;">' + esc(data.masthead) + '</h1>' +
          (data.tagline ? '<div class="cover-tagline">' + esc(data.tagline) + '</div>' : '') + '</div>' +
          artHtml +
          '<div style="display:flex;flex-direction:column;gap:8px;">' + leadHtml +
          (teasersHtml ? '<div class="bk-cover-teasers">' + teasersHtml + '</div>' : '') +
          '</div>' +
          '</div>';
      }}

      function paginate() {{
        measureShell.innerHTML = '<div id="m-body" class="half-page-body"></div><div class="page-folio"><span>Page</span><span>0</span></div>';
        var mBody = document.getElementById("m-body");
        var maxH = measureShell.clientHeight - 48;
        if (maxH < 200) maxH = 680;
        mBody.style.maxHeight = "none";

        var tokens = buildTokens();
        var pages = data.cover_page_enabled ? [[makeCoverPageHtml()], []] : [[]];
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


