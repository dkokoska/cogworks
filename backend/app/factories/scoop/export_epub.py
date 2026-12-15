"""Zero-dependency EPUB 3 archive exporter for Scoop."""

from __future__ import annotations

import html
import io
import json
import re
import zipfile
from pathlib import Path
from typing import Optional

from app.core.video_engine import resolve_media_file
from app.factories.scoop.constants import (
    DEFAULT_COLOPHON,
    _count_words,
    parse_sidebar_widgets,
)
from app.factories.scoop.export_common import (
    _BOLD_RE,
    _ITALIC_RE,
    _safe_accent,
)
from app.factories.scoop.models import ScoopIssue, ScoopSection, ScoopStory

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
