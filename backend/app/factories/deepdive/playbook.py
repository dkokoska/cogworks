"""Standalone printable playbook for CogWorks Target Deep Dive Zone."""

from __future__ import annotations

import html

from app.factories.deepdive.data import BUILTIN_DEEPDIVE_DOSSIERS


def build_deepdive_playbook_html() -> str:
    sections_html = []
    for seed in BUILTIN_DEEPDIVE_DOSSIERS:
        milestones_html = "".join(
            f"<li><strong>{html.escape(m['year'])} — {html.escape(m['title'])}:</strong> {html.escape(m['detail'])}</li>"
            for m in seed["milestones"]
        )
        formulas_html = "".join(
            f"<li><code>{html.escape(f['latex'])}</code> — <strong>{html.escape(f['label'])}</strong>: {html.escape(f['note'])}</li>"
            for f in seed["key_formulas"]
        )
        sections_html.append(
            f"""
  <section>
    <h2>{html.escape(seed['title'])}</h2>
    <p class="sub">{html.escape(seed['subtitle'])}</p>
    <p>{html.escape(seed['tagline'])}</p>
    <h3>Key Equations</h3>
    <ul>{formulas_html}</ul>
    <h3>Milestones</h3>
    <ul>{milestones_html}</ul>
  </section>"""
        )

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>CogWorks Target Deep Dive Zone — Flagship Frontiers Playbook</title>
  <style>
    body {{ font-family: system-ui, -apple-system, sans-serif; max-width: 880px; margin: 2rem auto; padding: 0 1.25rem; color: #0f172a; line-height: 1.6; }}
    h1 {{ margin-bottom: 0.25rem; }}
    h2 {{ margin-top: 0; color: #0f172a; }}
    .sub {{ color: #475569; margin-bottom: 1rem; font-weight: 500; }}
    section {{ border: 1px solid #cbd5e1; border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 1.25rem; }}
    code {{ background: #f1f5f9; padding: 0.15rem 0.35rem; border-radius: 4px; }}
  </style>
</head>
<body>
  <h1>Target Deep Dive Zone · Flagship Frontiers</h1>
  <p class="sub">Four multi-depth frontier dossiers (Intuition → College Math → Open Research) with interactive visualizers and Lore bridges.</p>
  {''.join(sections_html)}
</body>
</html>"""