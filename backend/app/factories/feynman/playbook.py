"""Standalone printable playbook for CogWorks Feynman Teach-Back Studio."""

from __future__ import annotations

import html

from app.factories.feynman.data import AUDIENCE_PERSONAS, STARTER_FEYNMAN_SESSION


def build_feynman_playbook_html() -> str:
    personas_html = "".join(
        f"<li><strong>{html.escape(p['label'])}:</strong> {html.escape(p['tagline'])}</li>"
        for p in AUDIENCE_PERSONAS
    )
    hw_html = "".join(
        f"<li><code>{html.escape(h['phrase'])}</code> — {html.escape(h['issue'])} <em>Probe: {html.escape(h['probe'])}</em></li>"
        for h in STARTER_FEYNMAN_SESSION["audit"]["hand_waving"]
    )
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>CogWorks Feynman Teach-Back Studio — Playbook</title>
  <style>
    body {{ font-family: system-ui, -apple-system, sans-serif; max-width: 860px; margin: 2rem auto; padding: 0 1.25rem; color: #0f172a; line-height: 1.6; }}
    section {{ border: 1px solid #cbd5e1; border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 1rem; }}
    code {{ background: #f1f5f9; padding: 0.15rem 0.35rem; border-radius: 4px; }}
  </style>
</head>
<body>
  <h1>Feynman Teach-Back Studio · Zero-Grade Clarity Playbook</h1>
  <p>Pick any concept, teach it in plain language to an audience persona, spot where jargon or hand-waving sneaks in, and refine across multiple passes.</p>
  <section>
    <h2>The 4 Audience Personas</h2>
    <ul>{personas_html}</ul>
  </section>
  <section>
    <h2>Example Audit: {html.escape(STARTER_FEYNMAN_SESSION['concept_title'])}</h2>
    <p>{html.escape(STARTER_FEYNMAN_SESSION['audit']['clarity_summary'])}</p>
    <h3>Hand-Waving Spotted</h3>
    <ul>{hw_html}</ul>
  </section>
</body>
</html>"""
