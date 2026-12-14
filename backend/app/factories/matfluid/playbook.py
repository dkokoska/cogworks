"""Printable HTML study playbook generator for Materials Science & Fluid/Aero Mechanics."""

from __future__ import annotations

import html

from app.factories.matfluid.data import (
    MATFLUID_LABS,
    MATFLUID_PARADOXES,
    MATFLUID_PIONEERS,
    MATFLUID_SPECS,
    MATFLUID_UNITS,
)


def render_matfluid_playbook_html() -> str:
    """Render standalone printable HTML Materials & Fluids Engineering Playbook."""
    units_html = "".join(
        f"""
        <div class="card">
          <div class="badge" style="border-color:{html.escape(u['accent'])};color:{html.escape(u['accent'])}">{html.escape(u['code'])}</div>
          <h3>{html.escape(u['title'])}</h3>
          <p class="muted">{html.escape(u['subtitle'])}</p>
          <p>{html.escape(u['description'])}</p>
          <div class="chips">{"".join(f'<span class="chip">{html.escape(c)}</span>' for c in u['key_concepts'])}</div>
        </div>
        """
        for u in MATFLUID_UNITS
    )
    s_rows = "".join(
        f"<tr><td><strong>{html.escape(s['name'])}</strong></td><td><code>{html.escape(s['value'])}</code></td><td>{html.escape(s['meaning'])}</td></tr>"
        for s in MATFLUID_SPECS
    )
    p_rows = "".join(
        f"<tr><td><strong>{html.escape(p['title'])}</strong></td><td>{html.escape(p['paradox'])}</td><td>{html.escape(p['resolution'])}</td></tr>"
        for p in MATFLUID_PARADOXES
    )
    pi_rows = "".join(
        f"<tr><td><strong>{html.escape(t['name'])}</strong><div class='muted'>{html.escape(t['era'])}</div></td><td>{html.escape(t['tradition'])}</td><td>{html.escape(t['core_idea'])}</td></tr>"
        for t in MATFLUID_PIONEERS
    )
    labs_html = "".join(
        f"<li><strong>{html.escape(l['title'])}</strong> ({l['duration_min']} min) — {html.escape(l['goal'])}</li>"
        for l in MATFLUID_LABS
    )
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CogWorks — Materials Science &amp; Fluid Mechanics Playbook</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ font-family: Inter, Segoe UI, system-ui, sans-serif; margin: 0; padding: 32px; background: #0b101b; color: #e2e8f0; line-height: 1.55; }}
  .container {{ max-width: 1080px; margin: 0 auto; }}
  header {{ border-bottom: 1px solid #1e293b; padding-bottom: 18px; margin-bottom: 24px; display:flex; justify-content:space-between; align-items:flex-end; gap:16px; }}
  h1 {{ margin: 0 0 6px; font-size: 28px; color: #f8fafc; }}
  h2 {{ margin: 28px 0 12px; font-size: 19px; color: #7dd3fc; border-left: 3px solid #38bdf8; padding-left: 10px; }}
  h3 {{ margin: 6px 0; font-size: 16px; color: #f8fafc; }}
  .muted {{ color: #94a3b8; font-size: 12px; }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 14px; }}
  .card {{ background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 14px; }}
  .badge {{ display:inline-block; font-size:11px; font-weight:700; text-transform:uppercase; padding:2px 8px; border:1px solid; border-radius:999px; }}
  .chips {{ display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }}
  .chip {{ font-size:11px; background:#1e293b; color:#cbd5e1; padding:2px 8px; border-radius:6px; }}
  table {{ width:100%; border-collapse:collapse; margin-top:8px; font-size:12.5px; background:#111827; }}
  th, td {{ border:1px solid #1f2937; padding:8px 10px; text-align:left; vertical-align:top; }}
  th {{ background:#172033; color:#7dd3fc; font-size:11px; text-transform:uppercase; }}
  .print-btn {{ background:#38bdf8; color:#0f172a; font-weight:700; border:none; padding:9px 16px; border-radius:8px; cursor:pointer; }}
  @media print {{ body {{ background:#fff; color:#0f172a; }} .card, table {{ background:#fff; border-color:#cbd5e1; }} th {{ background:#f1f5f9; color:#0f172a; }} .print-btn {{ display:none; }} }}
</style>
</head>
<body>
<div class="container">
  <header>
    <div>
      <div class="badge" style="border-color:#38bdf8;color:#7dd3fc;margin-bottom:8px;">CogWorks Forge · Applied Craft Playbook</div>
      <h1>Materials Science &amp; Fluid/Aero Mechanics</h1>
      <div class="muted">Crystal Dislocations • Stress–Strain Toughness • Reynolds Turbulence • Airfoil Lift &amp; Stall • Carnot/Brayton Engines</div>
    </div>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </header>
  <h2>1. Curriculum Blueprint (6 Units)</h2>
  <div class="grid">{units_html}</div>
  <h2>2. Guided Playable Labs</h2>
  <ul>{labs_html}</ul>
  <h2>3. Material &amp; Fluid Reference Benchmarks</h2>
  <table><thead><tr><th>Specification</th><th>Values</th><th>Engineering Impact</th></tr></thead><tbody>{s_rows}</tbody></table>
  <h2>4. Engineering Paradoxes</h2>
  <table><thead><tr><th>Paradox</th><th>Mystery</th><th>Physical Resolution</th></tr></thead><tbody>{p_rows}</tbody></table>
  <h2>5. Pioneers</h2>
  <table><thead><tr><th>Pioneer</th><th>Tradition</th><th>Breakthrough</th></tr></thead><tbody>{pi_rows}</tbody></table>
</div>
</body>
</html>
"""
