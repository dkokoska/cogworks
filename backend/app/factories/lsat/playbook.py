"""Offline portable study playbook HTML generator for LSAT Mastery Studio."""

from __future__ import annotations

from html import escape

from app.factories.lsat.data import LSAT_CONDITIONAL_PRESETS, LSAT_QUESTIONS, LSAT_SECTIONS, LSAT_SRS_CARDS


def render_lsat_playbook_html() -> str:
    sec_rows = "".join(
        f"<li><strong>{escape(s['code'])}</strong> — {escape(s['title'])}: {escape(s['summary'])}</li>"
        for s in LSAT_SECTIONS
    )
    cond_rows = "".join(
        f"<li><strong>{escape(p['title'])}</strong>: <code>{escape(p['chain_formula'])}</code> — {escape(p['explanation'])}</li>"
        for p in LSAT_CONDITIONAL_PRESETS
    )
    srs_rows = "".join(
        f"<tr><td>{escape(c['topic'])}</td><td>{escape(c['front'])}</td><td>{escape(c['back'])}</td></tr>"
        for c in LSAT_SRS_CARDS
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>CogWorks · LSAT Mastery Playbook</title>
<style>body{{font-family:system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1.2rem;background:#090d16;color:#e2e8f0;line-height:1.55}}
h1,h2{{color:#fda4af}}table{{width:100%;border-collapse:collapse;margin:1rem 0}}th,td{{border:1px solid #1e293b;padding:.55rem;text-align:left;font-size:.9rem}}th{{background:#111827}}</style>
</head>
<body>
<h1>LSAT Mastery Studio — Portable Strategy Playbook</h1>
<p>120–180 Diagnostic Prep covering {len(LSAT_QUESTIONS)} 5-choice drills, Comparative Reading Comprehension, Formal Contrapositives &amp; the Negation Test.</p>
<h2>1. Exam Domains</h2><ul>{sec_rows}</ul>
<h2>2. Conditional Chain Blueprints</h2><ul>{cond_rows}</ul>
<h2>3. 24 Spaced-Repetition Flashcards</h2>
<table><thead><tr><th>Topic</th><th>Front</th><th>Back</th></tr></thead><tbody>{srs_rows}</tbody></table>
</body></html>"""
