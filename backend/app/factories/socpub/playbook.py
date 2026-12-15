"""Offline portable study playbook HTML generator for Sociology, Behavior & Public Health (socpub)."""

from __future__ import annotations

from html import escape

from app.factories.socpub.data import (
    SOCPUB_FORMULAS,
    SOCPUB_SRS_CARDS,
    SOCPUB_UNITS,
)


def render_socpub_playbook_html() -> str:
    units_html = "".join(
        f"<li><strong>{escape(u['code'])} — {escape(u['title'])}</strong>: {escape(u['description'])}</li>"
        for u in SOCPUB_UNITS
    )
    formulas_html = "".join(
        f"<tr><td><strong>{escape(f['name'])}</strong></td><td><code>{escape(f['formula'])}</code></td><td>{escape(f['meaning'])}</td></tr>"
        for f in SOCPUB_FORMULAS
    )
    srs_html = "".join(
        f"<tr><td>{escape(c['topic'])}</td><td>{escape(c['front'])}</td><td>{escape(c['back'])}</td></tr>"
        for c in SOCPUB_SRS_CARDS
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>CogWorks · Sociology, Behavior &amp; Public Health Playbook</title>
<style>body{{font-family:system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1.2rem;background:#090d16;color:#e2e8f0;line-height:1.55}}
h1,h2{{color:#22d3ee}}table{{width:100%;border-collapse:collapse;margin:1rem 0}}th,td{{border:1px solid #1e293b;padding:.55rem;text-align:left;font-size:.9rem}}th{{background:#111827}}</style>
</head>
<body>
<h1>Sociology, Behavior &amp; Public Health — Study Playbook</h1>
<p>Pre-Med Biostatistics, Epidemiology, Sociological Paradigms, Social Determinants of Health, Lifespan Development &amp; DSM-5 Clinical Psychology.</p>
<h2>1. Core Curriculum Units</h2><ul>{units_html}</ul>
<h2>2. High-Yield Biostatistics &amp; Evidence Formulas</h2>
<table><thead><tr><th>Metric</th><th>Formula</th><th>Clinical Interpretation</th></tr></thead><tbody>{formulas_html}</tbody></table>
<h2>3. 24 Spaced-Repetition Flashcards</h2>
<table><thead><tr><th>Topic</th><th>Front</th><th>Back</th></tr></thead><tbody>{srs_html}</tbody></table>
</body></html>"""
