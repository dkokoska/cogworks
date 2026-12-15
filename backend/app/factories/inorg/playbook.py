"""Offline portable study playbook HTML generator for Inorganic, Symmetry & Organometallic Chemistry (inorg)."""

from __future__ import annotations

from html import escape

from app.factories.inorg.data import (
    INORG_EQUATIONS,
    INORG_GLOSSARY,
    INORG_SRS_CARDS,
    INORG_UNITS,
)


def render_inorg_playbook_html() -> str:
    units_html = "".join(
        f"<li><strong>{escape(u['code'])} — {escape(u['title'])}</strong>: {escape(u['description'])}</li>"
        for u in INORG_UNITS
    )
    eq_html = "".join(
        f"<tr><td><strong>{escape(e['name'])}</strong></td><td><code>{escape(e['formula'])}</code></td><td>{escape(e['trap'])}</td></tr>"
        for e in INORG_EQUATIONS
    )
    gloss_html = "".join(
        f"<tr><td><strong>{escape(g['term'])}</strong></td><td>{escape(g['category'])}</td><td>{escape(g['explanation'])}</td></tr>"
        for g in INORG_GLOSSARY
    )
    srs_html = "".join(
        f"<tr><td>{escape(c['topic'])}</td><td>{escape(c['front'])}</td><td>{escape(c['back'])}</td></tr>"
        for c in INORG_SRS_CARDS
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>CogWorks · Inorganic, Symmetry &amp; Organometallic Chemistry Playbook</title>
<style>body{{font-family:system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1.2rem;background:#090d16;color:#e2e8f0;line-height:1.55}}
h1,h2{{color:#22d3ee}}table{{width:100%;border-collapse:collapse;margin:1rem 0}}th,td{{border:1px solid #1e293b;padding:.55rem;text-align:left;font-size:.9rem}}th{{background:#111827}}</style>
</head>
<body>
<h1>Inorganic, Symmetry &amp; Organometallic Chemistry — Study Playbook</h1>
<p>Point Groups &amp; Character Tables, Mutual Exclusion, HSAB Theory, Crystal/Ligand Field Splitting, Spin-Only Magnetism, 18-Electron Rule &amp; Catalytic Cycles.</p>
<h2>1. Core Curriculum Units</h2><ul>{units_html}</ul>
<h2>2. High-Yield Inorganic Equations &amp; Qual Traps</h2>
<table><thead><tr><th>Rule / Equation</th><th>Formula</th><th>Qual Exam Trap</th></tr></thead><tbody>{eq_html}</tbody></table>
<h2>3. Core Glossary</h2>
<table><thead><tr><th>Term</th><th>Category</th><th>Definition</th></tr></thead><tbody>{gloss_html}</tbody></table>
<h2>4. 24 Spaced-Repetition Flashcards</h2>
<table><thead><tr><th>Topic</th><th>Front</th><th>Back</th></tr></thead><tbody>{srs_html}</tbody></table>
</body></html>"""
