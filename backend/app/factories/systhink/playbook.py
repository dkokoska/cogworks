"""Offline portable study playbook HTML generator for Systems Thinking & Mental Models."""

from __future__ import annotations

from html import escape

from app.factories.systhink.data import (
    SYSTHINK_LAWS,
    SYSTHINK_PARADOXES,
    SYSTHINK_SRS_CARDS,
    SYSTHINK_UNITS,
)
from app.factories.systhink.engine import LEVERAGE_CATALOG


def render_systhink_playbook_html() -> str:
    units_html = "".join(
        f"<li><strong>{escape(u['code'])} — {escape(u['title'])}</strong>: {escape(u['description'])}</li>"
        for u in SYSTHINK_UNITS
    )
    laws_html = "".join(
        f"<li><strong>{escape(r['name'])}</strong>: <code>{escape(r['formula'])}</code> — {escape(r['meaning'])}</li>"
        for r in SYSTHINK_LAWS
    )
    leverage_html = "".join(
        f"<tr><td>#{item['level']}</td><td>{escape(item['name'])}</td><td>{escape(item['tier'])}</td><td>{item['impact']}/100</td></tr>"
        for item in LEVERAGE_CATALOG
    )
    paradox_html = "".join(
        f"<li><strong>{escape(p['title'])}</strong>: {escape(p['paradox'])} <em>{escape(p['resolution'])}</em></li>"
        for p in SYSTHINK_PARADOXES
    )
    srs_html = "".join(
        f"<tr><td>{escape(c['topic'])}</td><td>{escape(c['front'])}</td><td>{escape(c['back'])}</td></tr>"
        for c in SYSTHINK_SRS_CARDS
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>CogWorks · Systems Thinking &amp; Mental Models Playbook</title>
<style>body{{font-family:system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1.2rem;background:#090d16;color:#e2e8f0;line-height:1.55}}
h1,h2{{color:#2dd4bf}}table{{width:100%;border-collapse:collapse;margin:1rem 0}}th,td{{border:1px solid #1e293b;padding:.55rem;text-align:left;font-size:.9rem}}th{{background:#111827}}</style>
</head>
<body>
<h1>Systems Thinking &amp; Mental Models — Study Playbook</h1>
<p>Stocks, flows, delays, R/B causal loops, system archetypes, Donella Meadows&rsquo; 12 Leverage Points, and 2nd/3rd-order ripple mapping.</p>
<h2>1. Core Curriculum Units</h2><ul>{units_html}</ul>
<h2>2. Meadows&rsquo; 12 Leverage Points (Bottom to Top)</h2>
<table><thead><tr><th>Level</th><th>Intervention Locus</th><th>Tier</th><th>Leverage</th></tr></thead><tbody>{leverage_html}</tbody></table>
<h2>3. Foundational Systems Laws</h2><ul>{laws_html}</ul>
<h2>4. Systemic Paradoxes</h2><ul>{paradox_html}</ul>
<h2>5. 24 Spaced-Repetition Flashcards</h2>
<table><thead><tr><th>Topic</th><th>Front</th><th>Back</th></tr></thead><tbody>{srs_html}</tbody></table>
</body></html>"""
