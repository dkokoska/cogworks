"""Offline portable study playbook HTML generator for Visual Geometry, Trigonometry & Spatial Intuition (geometry)."""

from __future__ import annotations

from html import escape

from app.factories.geometry.data import (
    GEOMETRY_GLOSSARY,
    GEOMETRY_LANDMARKS,
    GEOMETRY_SRS_CARDS,
    GEOMETRY_UNITS,
)


def render_geometry_playbook_html() -> str:
    units_html = "".join(
        f"<li><strong>{escape(u['code'])} — {escape(u['title'])}</strong>: {escape(u['description'])}</li>"
        for u in GEOMETRY_UNITS
    )
    landmarks_html = "".join(
        f"<tr><td><strong>{escape(lm['title'])}</strong></td><td>{escape(lm['finding'])}</td><td>{escape(lm['lesson'])}</td></tr>"
        for lm in GEOMETRY_LANDMARKS
    )
    glossary_html = "".join(
        f"<tr><td><strong>{escape(g['term'])}</strong></td><td>{escape(g['definition'])}</td></tr>"
        for g in GEOMETRY_GLOSSARY
    )
    srs_html = "".join(
        f"<tr><td>{escape(c['topic'])}</td><td>{escape(c['front'])}</td><td>{escape(c['back'])}</td></tr>"
        for c in GEOMETRY_SRS_CARDS
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>CogWorks · Visual Geometry, Trigonometry &amp; Spatial Intuition Playbook</title>
<style>body{{font-family:system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1.2rem;background:#090d16;color:#e2e8f0;line-height:1.55}}
h1,h2{{color:#38bdf8}}table{{width:100%;border-collapse:collapse;margin:1rem 0}}th,td{{border:1px solid #1e293b;padding:.55rem;text-align:left;font-size:.9rem}}th{{background:#111827}}</style>
</head>
<body>
<h1>Visual Geometry, Trigonometry &amp; Spatial Intuition — Study Playbook</h1>
<p>Unit Circle &amp; Radians, Law of Cosines, Conic Sections &amp; Eccentricity, and Galileo Square–Cube 3D Scaling.</p>
<h2>1. Core Curriculum Units</h2><ul>{units_html}</ul>
<h2>2. Geometric Landmarks</h2>
<table><thead><tr><th>Milestone</th><th>Core Finding</th><th>Spatial Intuition</th></tr></thead><tbody>{landmarks_html}</tbody></table>
<h2>3. Essential Geometry &amp; Trig Glossary</h2>
<table><thead><tr><th>Concept</th><th>Meaning</th></tr></thead><tbody>{glossary_html}</tbody></table>
<h2>4. 36 Spaced-Repetition Flashcards</h2>
<table><thead><tr><th>Topic</th><th>Front</th><th>Back</th></tr></thead><tbody>{srs_html}</tbody></table>
</body></html>"""
