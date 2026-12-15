"""Offline portable study playbook HTML generator for Chem PhD Quals Mission Studio (chemqual)."""

from __future__ import annotations

from html import escape

from app.factories.chemqual.data import (
    CHEMQUAL_CHALK_TALKS,
    CHEMQUAL_DIVISIONS,
    CHEMQUAL_ORAL_CASES,
    CHEMQUAL_SRS_CARDS,
)


def render_chemqual_playbook_html() -> str:
    divs_html = "".join(
        f"<li><strong>{escape(d['code'])} — {escape(d['title'])}</strong> (Lore bridge: <code>{escape(d['linked_factory'])}</code>)</li>"
        for d in CHEMQUAL_DIVISIONS
    )
    oral_html = "".join(
        f"<tr><td><strong>{escape(c['title'])}</strong></td><td>{escape(c['committee_prompt'])}</td><td>{escape(c['model_defense'])}</td></tr>"
        for c in CHEMQUAL_ORAL_CASES
    )
    chalk_html = "".join(
        f"<li><strong>{escape(ct['title'])}</strong>: {escape(' '.join(ct['chalkboard_steps']))}</li>"
        for ct in CHEMQUAL_CHALK_TALKS
    )
    srs_html = "".join(
        f"<tr><td>{escape(c['topic'])}</td><td>{escape(c['front'])}</td><td>{escape(c['back'])}</td></tr>"
        for c in CHEMQUAL_SRS_CARDS
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>CogWorks · Chem PhD Quals &amp; Oral Committee Defense Playbook</title>
<style>body{{font-family:system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1.2rem;background:#090d16;color:#e2e8f0;line-height:1.55}}
h1,h2{{color:#f97316}}table{{width:100%;border-collapse:collapse;margin:1rem 0}}th,td{{border:1px solid #1e293b;padding:.55rem;text-align:left;font-size:.9rem}}th{{background:#111827}}</style>
</head>
<body>
<h1>Chem PhD Quals &amp; Oral Committee Defense — Playbook</h1>
<p>ACS / PhD Qualifying Exams across Organic/PhysOrg, Physical/Quantum, Inorganic/Catalysis &amp; Analytical/2D NMR plus 2nd-Year Oral Committee Defense.</p>
<h2>1. Four Qualifying Divisions</h2><ul>{divs_html}</ul>
<h2>2. Oral Committee Defense Rubrics</h2>
<table><thead><tr><th>Case</th><th>Committee Prompt</th><th>Committee-Pass Defense</th></tr></thead><tbody>{oral_html}</tbody></table>
<h2>3. Rapid Chalk-Talk Drills</h2><ul>{chalk_html}</ul>
<h2>4. 24 Qualifying Exam Flashcards</h2>
<table><thead><tr><th>Topic</th><th>Front</th><th>Back</th></tr></thead><tbody>{srs_html}</tbody></table>
</body></html>"""
