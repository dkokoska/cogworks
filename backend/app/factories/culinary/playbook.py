"""Printable HTML study playbook generator for Kitchen & Flavor Chemistry."""

from __future__ import annotations

import html

from app.factories.culinary.data import CULINARY_ATLAS, CULINARY_GUIDED_LABS, CULINARY_UNITS


def render_culinary_playbook_html() -> str:
    """Render standalone printable HTML Playbook for Kitchen & Flavor Chemistry."""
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
        for u in CULINARY_UNITS
    )
    temp_rows = "".join(
        f"<tr><td><strong>{html.escape(t['temp'])}</strong></td><td>{html.escape(t['event'])}</td><td>{html.escape(t['chemistry'])}</td></tr>"
        for t in CULINARY_ATLAS["temps"]
    )
    labs_html = "".join(
        f"<li><strong>{html.escape(l['title'])}</strong> ({l['duration_min']} min) — {html.escape(l['goal'])}</li>"
        for l in CULINARY_GUIDED_LABS
    )
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CogWorks Lore — Kitchen &amp; Flavor Chemistry Playbook</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ font-family: Inter, Segoe UI, system-ui, sans-serif; margin: 0; padding: 32px; background: #0b101b; color: #e2e8f0; line-height: 1.55; }}
  .container {{ max-width: 1020px; margin: 0 auto; }}
  header {{ border-bottom: 1px solid #1e293b; padding-bottom: 18px; margin-bottom: 24px; display:flex; justify-content:space-between; align-items:flex-end; gap:16px; }}
  h1 {{ margin: 0 0 6px; font-size: 28px; color: #f8fafc; }}
  h2 {{ margin: 28px 0 12px; font-size: 19px; color: #fdba74; border-left: 3px solid #f97316; padding-left: 10px; }}
  h3 {{ margin: 6px 0; font-size: 16px; color: #f8fafc; }}
  p {{ margin: 6px 0; font-size: 14px; }}
  .muted {{ color: #94a3b8; font-size: 13px; }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 14px; }}
  .card {{ background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 14px; }}
  .badge {{ display:inline-block; font-size:11px; font-weight:700; text-transform:uppercase; padding:2px 8px; border:1px solid; border-radius:999px; }}
  .chips {{ display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }}
  .chip {{ font-size:11px; background:#1e293b; color:#cbd5e1; padding:2px 8px; border-radius:6px; }}
  table {{ width:100%; border-collapse:collapse; margin-top:8px; font-size:13px; background:#111827; border-radius:10px; overflow:hidden; }}
  th, td {{ border:1px solid #1f2937; padding:8px 10px; text-align:left; }}
  th {{ background:#172033; color:#fed7aa; font-size:12px; text-transform:uppercase; }}
  .print-btn {{ background:#f97316; color:#2b1103; font-weight:700; border:none; padding:9px 16px; border-radius:8px; cursor:pointer; }}
  @media print {{ body {{ background:#fff; color:#0f172a; }} .card, table {{ background:#fff; border-color:#cbd5e1; }} .print-btn {{ display:none; }} }}
</style>
</head>
<body>
<div class="container">
  <header>
    <div>
      <div class="badge" style="border-color:#f97316;color:#fed7aa;margin-bottom:8px;">CogWorks Lore Playbook</div>
      <h1>Kitchen &amp; Flavor Chemistry</h1>
      <div class="muted">Steam Barriers • Maillard &amp; Caramelization • Emulsions • Proteins • Flavor Molecules • Salt</div>
    </div>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </header>
  <h2>1. Curriculum Blueprint (6 Units)</h2>
  <div class="grid">{units_html}</div>
  <h2>2. Guided Interactive Labs</h2>
  <ul>{labs_html}</ul>
  <h2>3. Kitchen Temperature Milestones</h2>
  <table><thead><tr><th>Temperature</th><th>Kitchen Event</th><th>Molecular Chemistry</th></tr></thead><tbody>{temp_rows}</tbody></table>
</div>
</body>
</html>"""
