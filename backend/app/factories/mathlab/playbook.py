"""Standalone printable playbook for CogWorks Formula & Graph Workbench."""

from __future__ import annotations

import html

from app.factories.mathlab.data import MATHLAB_PRESETS


def build_mathlab_playbook_html() -> str:
    items = "".join(
        f"<li><code>{html.escape(p['formula'])}</code> — <strong>{html.escape(p['title'])}:</strong> {html.escape(p['note'])}</li>"
        for p in MATHLAB_PRESETS
    )
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>CogWorks Formula &amp; Graph Workbench — Playbook</title>
  <style>
    body {{ font-family: system-ui, -apple-system, sans-serif; max-width: 840px; margin: 2rem auto; padding: 0 1.25rem; color: #0f172a; line-height: 1.6; }}
    section {{ border: 1px solid #cbd5e1; border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 1rem; }}
    code {{ background: #f1f5f9; padding: 0.15rem 0.35rem; border-radius: 4px; }}
  </style>
</head>
<body>
  <h1>Formula &amp; Graph Workbench · Playbook</h1>
  <p>Plot 1D curves + derivatives + roots or 2D contours + gradient fields alongside local SymPy rule-by-rule steps and local Ollama explanations.</p>
  <section>
    <h2>Included Presets</h2>
    <ul>{items}</ul>
  </section>
</body>
</html>"""
