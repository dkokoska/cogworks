"""Standalone printable playbook for CogWorks Decision & Argument Forge."""

from __future__ import annotations

import html

from app.factories.decision.data import STARTER_DECISION_CASE


def build_decision_playbook_html() -> str:
    c = STARTER_DECISION_CASE
    biases_html = "".join(
        f"<li><strong>{html.escape(b['name'])} ({html.escape(b['severity'])}):</strong> {html.escape(b['evidence'])}</li>"
        for b in c["biases"]
    )
    pm_html = "".join(
        f"<li><strong>{html.escape(p['failure_mode'])} ({p['probability_pct']}%):</strong> {html.escape(p['mitigation'])}</li>"
        for p in c["premortem"]
    )
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>CogWorks Decision &amp; Argument Forge — Playbook</title>
  <style>
    body {{ font-family: system-ui, -apple-system, sans-serif; max-width: 860px; margin: 2rem auto; padding: 0 1.25rem; color: #0f172a; line-height: 1.6; }}
    section {{ border: 1px solid #cbd5e1; border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 1rem; }}
  </style>
</head>
<body>
  <h1>Decision &amp; Argument Forge · Playbook</h1>
  <p>Stress-test real decisions, claims, and articles using Steelmanning, Cognitive Bias Radar, Pre-Mortems, and Bayesian Expected Value.</p>
  <section>
    <h2>Example Case: {html.escape(c['title'])}</h2>
    <p><strong>Crux:</strong> {html.escape(c['steelman']['crux'])}</p>
    <p><strong>Verdict:</strong> {html.escape(c['verdict'])}</p>
  </section>
  <section>
    <h2>Bias &amp; Fallacy Checks</h2>
    <ul>{biases_html}</ul>
  </section>
  <section>
    <h2>Pre-Mortem Failure Modes</h2>
    <ul>{pm_html}</ul>
  </section>
</body>
</html>"""
