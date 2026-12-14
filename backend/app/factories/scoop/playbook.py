"""Printable editorial craft playbook for Scoop Publishing Studio."""

from __future__ import annotations


def render_scoop_playbook_html() -> str:
    return """<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Scoop Publishing Studio — Editorial Desk Playbook</title>
  <style>
    body { font-family: Georgia, serif; background: #0b1120; color: #e2e8f0; max-width: 820px; margin: 0 auto; padding: 32px 24px; line-height: 1.65; }
    h1, h2 { color: #fbbf24; }
    .card { background: #111a2e; border: 1px solid #334155; border-radius: 10px; padding: 16px 20px; margin: 16px 0; }
    ul { padding-left: 20px; }
    code { color: #38bdf8; }
  </style>
</head>
<body>
  <h1>Scoop Publishing Studio · Editorial Playbook</h1>
  <div class="card">
    <h2>1. Three Publication Formats</h2>
    <ul>
      <li><strong>Broadsheet Newspaper:</strong> Lead banner story across two columns + supporting columns/briefs with hairlines and datelines.</li>
      <li><strong>Editorial Magazine:</strong> Cover spread with drop-caps, hero illustration, generous spacing, and asymmetric feature grids.</li>
      <li><strong>Clean Newsletter:</strong> Single-column 720px reader digest with Editor's Note and jumpable Table of Contents.</li>
    </ul>
  </div>
  <div class="card">
    <h2>2. Inkwell-to-Print Workflow</h2>
    <ul>
      <li>Pull student essays directly from <strong>Inkwell</strong> via the Essay Pool (retains full author byline, editable anytime).</li>
      <li>Blend in external dispatches, markdown files, or local photography + optional Gemini Nano Banana editorial art.</li>
      <li>Export standalone HTML, Newsletter Markdown, or hit <strong>Print / Save PDF</strong> on Newsprint, Cream, or Dark stock.</li>
    </ul>
  </div>
</body>
</html>"""
