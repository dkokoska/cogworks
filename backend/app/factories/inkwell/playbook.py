"""Printable HTML playbook generator for Inkwell Writing Lab."""

from __future__ import annotations

import html

from app.factories.inkwell.data import DEFAULT_INKWELL_RUBRICS, INKWELL_ATLAS, INKWELL_UNITS


def render_inkwell_playbook_html() -> str:
    """Render a standalone printable HTML Writing & Rhetoric Playbook."""
    units_html = "".join(
        f"""
        <div class="card">
          <div class="badge" style="border-color:{html.escape(u['accent'])};color:{html.escape(u['accent'])}">{html.escape(u['code'])}</div>
          <h3>{html.escape(u['title'])}</h3>
          <p class="muted">{html.escape(u['subtitle'])}</p>
          <p>{html.escape(u['description'])}</p>
        </div>
        """
        for u in INKWELL_UNITS
    )
    expository = DEFAULT_INKWELL_RUBRICS[0]
    crit_rows = "".join(
        f"<tr><td><strong>{html.escape(c['name'])}</strong></td><td>{c['max_points']} pts</td><td>{html.escape(c['description'])}</td></tr>"
        for c in expository["criteria"]
    )
    move_rows = "".join(
        f"<tr><td><strong>{html.escape(m['move'])}</strong></td><td><code>{html.escape(m['template'])}</code></td><td>{html.escape(m['why'])}</td></tr>"
        for m in INKWELL_ATLAS["moves"]
    )
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CogWorks — Inkwell Writing &amp; Rhetoric Playbook</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ font-family: Inter, Segoe UI, system-ui, sans-serif; margin: 0; padding: 32px; background: #0b101b; color: #e2e8f0; line-height: 1.55; }}
  .container {{ max-width: 1020px; margin: 0 auto; }}
  header {{ border-bottom: 1px solid #1e293b; padding-bottom: 18px; margin-bottom: 24px; display:flex; justify-content:space-between; align-items:flex-end; gap:16px; }}
  h1 {{ margin: 0 0 6px; font-size: 28px; color: #f8fafc; }}
  h2 {{ margin: 28px 0 12px; font-size: 19px; color: #c4b5fd; border-left: 3px solid #8b5cf6; padding-left: 10px; }}
  h3 {{ margin: 6px 0; font-size: 16px; color: #f8fafc; }}
  p {{ margin: 6px 0; font-size: 14px; }}
  .muted {{ color: #94a3b8; font-size: 13px; }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }}
  .card {{ background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 14px; }}
  .badge {{ display:inline-block; font-size:11px; font-weight:700; text-transform:uppercase; padding:2px 8px; border:1px solid; border-radius:999px; }}
  table {{ width:100%; border-collapse:collapse; margin-top:8px; font-size:13px; background:#111827; border-radius:10px; overflow:hidden; }}
  th, td {{ border:1px solid #1f2937; padding:8px 10px; text-align:left; vertical-align:top; }}
  th {{ background:#172033; color:#c4b5fd; font-size:12px; text-transform:uppercase; }}
  code {{ background:#1e293b; padding:1px 5px; border-radius:4px; color:#ddd6fe; }}
  .print-btn {{ background:#8b5cf6; color:#fff; font-weight:700; border:none; padding:9px 16px; border-radius:8px; cursor:pointer; }}
  @media print {{ body {{ background:#fff; color:#0f172a; }} .card, table {{ background:#fff; border-color:#cbd5e1; }} th {{ background:#f1f5f9; color:#0f172a; }} .print-btn {{ display:none; }} }}
</style>
</head>
<body>
<div class="container">
  <header>
    <div>
      <div class="badge" style="border-color:#8b5cf6;color:#c4b5fd;margin-bottom:8px;">CogWorks Knowledge Factory Playbook</div>
      <h1>Inkwell Writing &amp; Rhetoric Playbook</h1>
      <div class="muted">6-Trait Expository Rubric (125 pts) • Thesis Tension • Evidence Warranting • Sentence Burstiness</div>
    </div>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </header>
  <h2>1. Writing Mastery Pillars</h2>
  <div class="grid">{units_html}</div>
  <h2>2. 6-Trait Expository Rubric (125 pts)</h2>
  <table><thead><tr><th>Criterion</th><th>Points</th><th>Analytic Target</th></tr></thead><tbody>{crit_rows}</tbody></table>
  <h2>3. High-Leverage Rhetorical Moves</h2>
  <table><thead><tr><th>Move</th><th>Template</th><th>Rhetorical Function</th></tr></thead><tbody>{move_rows}</tbody></table>
</div>
</body>
</html>
"""
