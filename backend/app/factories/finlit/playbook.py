"""Offline portable study playbook HTML generator for Financial Literacy, Markets & Equity Analysis."""

from __future__ import annotations

from html import escape

from app.factories.finlit.data import FINLIT_PARADOXES, FINLIT_RATIOS, FINLIT_SRS_CARDS, FINLIT_UNITS


def render_finlit_playbook_html() -> str:
    units_html = "".join(
        f"<li><strong>{escape(u['code'])} — {escape(u['title'])}</strong>: {escape(u['description'])}</li>"
        for u in FINLIT_UNITS
    )
    ratios_html = "".join(
        f"<li><strong>{escape(r['name'])}</strong>: <code>{escape(r['value'])}</code> — {escape(r['meaning'])}</li>"
        for r in FINLIT_RATIOS
    )
    paradox_html = "".join(
        f"<li><strong>{escape(p['title'])}</strong>: {escape(p['paradox'])} <em>{escape(p['resolution'])}</em></li>"
        for p in FINLIT_PARADOXES
    )
    srs_html = "".join(
        f"<tr><td>{escape(c['topic'])}</td><td>{escape(c['front'])}</td><td>{escape(c['back'])}</td></tr>"
        for c in FINLIT_SRS_CARDS
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>CogWorks · Financial Literacy &amp; Equity Analysis Playbook</title>
<style>body{{font-family:system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1.2rem;background:#090d16;color:#e2e8f0;line-height:1.55}}
h1,h2{{color:#4ade80}}table{{width:100%;border-collapse:collapse;margin:1rem 0}}th,td{{border:1px solid #1e293b;padding:.55rem;text-align:left;font-size:.9rem}}th{{background:#111827}}</style>
</head>
<body>
<h1>Financial Literacy, Markets &amp; Equity Analysis — Study Playbook</h1>
<p>Practical mental models bridging personal wealth, valuation multiples, multi-factor screening, OHLCV price action, SEC filings &amp; position sizing.</p>
<h2>1. Core Curriculum Units</h2><ul>{units_html}</ul>
<h2>2. Key Ratios &amp; Sizing Rules</h2><ul>{ratios_html}</ul>
<h2>3. Market Paradoxes</h2><ul>{paradox_html}</ul>
<h2>4. 24 Spaced-Repetition Flashcards</h2>
<table><thead><tr><th>Topic</th><th>Front</th><th>Back</th></tr></thead><tbody>{srs_html}</tbody></table>
</body></html>"""
