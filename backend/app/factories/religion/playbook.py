"""Printable HTML study playbook generator for Comparative Religion & World Traditions."""

from __future__ import annotations

import html

from app.factories.religion.data import RELIGION_ATLAS, RELIGION_LABS, RELIGION_UNITS


def render_religion_playbook_html() -> str:
    """Render a standalone printable HTML Comparative Religion, Secular Worldviews & Philosophy of Religion Playbook."""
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
        for u in RELIGION_UNITS
    )
    tradition_rows = "".join(
        f"<tr><td><strong>{html.escape(t['name'])}</strong><div class='muted'>{html.escape(t['family'])}</div></td><td>{html.escape(t['branches'])}</td><td>{html.escape(t['core_text'])}</td><td>{html.escape(t['goal'])}</td></tr>"
        for t in RELIGION_ATLAS["traditions"]
    )
    phil_rows = "".join(
        f"<tr><td><strong>{html.escape(p['title'])}</strong><div class='muted'><code>{html.escape(p['core_formulation'])}</code></div></td><td><strong>{html.escape(p['pro_label'])}:</strong> {html.escape(p['pro_case'])}</td><td><strong>{html.escape(p['con_label'])}:</strong> {html.escape(p['con_case'])}</td></tr>"
        for p in RELIGION_ATLAS["philosophy_of_religion"]
    )
    labs_html = "".join(
        f"<li><strong>{html.escape(l['title'])}</strong> ({l['duration_min']} min) — {html.escape(l['goal'])}</li>"
        for l in RELIGION_LABS
    )
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CogWorks — Comparative Religion &amp; World Traditions Playbook</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ font-family: Inter, Segoe UI, system-ui, sans-serif; margin: 0; padding: 32px; background: #0b101b; color: #e2e8f0; line-height: 1.55; }}
  .container {{ max-width: 1080px; margin: 0 auto; }}
  header {{ border-bottom: 1px solid #1e293b; padding-bottom: 18px; margin-bottom: 24px; display:flex; justify-content:space-between; align-items:flex-end; gap:16px; }}
  h1 {{ margin: 0 0 6px; font-size: 28px; color: #f8fafc; }}
  h2 {{ margin: 28px 0 12px; font-size: 19px; color: #fde68a; border-left: 3px solid #fbbf24; padding-left: 10px; }}
  h3 {{ margin: 6px 0; font-size: 16px; color: #f8fafc; }}
  .muted {{ color: #94a3b8; font-size: 12px; }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 14px; }}
  .card {{ background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 14px; }}
  .badge {{ display:inline-block; font-size:11px; font-weight:700; text-transform:uppercase; padding:2px 8px; border:1px solid; border-radius:999px; }}
  .chips {{ display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }}
  .chip {{ font-size:11px; background:#1e293b; color:#cbd5e1; padding:2px 8px; border-radius:6px; }}
  table {{ width:100%; border-collapse:collapse; margin-top:8px; font-size:12.5px; background:#111827; }}
  th, td {{ border:1px solid #1f2937; padding:8px 10px; text-align:left; vertical-align:top; }}
  th {{ background:#172033; color:#fde68a; font-size:11px; text-transform:uppercase; }}
  code {{ background:#1e293b; padding:1px 5px; border-radius:4px; color:#fde68a; font-size:11px; }}
  .print-btn {{ background:#fbbf24; color:#0f172a; font-weight:700; border:none; padding:9px 16px; border-radius:8px; cursor:pointer; }}
  @media print {{ body {{ background:#fff; color:#0f172a; }} .card, table {{ background:#fff; border-color:#cbd5e1; }} th {{ background:#f1f5f9; color:#0f172a; }} .print-btn {{ display:none; }} }}
</style>
</head>
<body>
<div class="container">
  <header>
    <div>
      <div class="badge" style="border-color:#fbbf24;color:#fde68a;margin-bottom:8px;">CogWorks Comparative Philosophy &amp; Systems Playbook</div>
      <h1>Comparative Religion &amp; World Traditions</h1>
      <div class="muted">Full 16-Worldview Matrix (incl. Latter-day Saints, Stoicism, Humanism, EA &amp; Historical Roots) • Philosophy of Religion • CREDs • Mind-Tech</div>
    </div>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </header>
  <h2>1. Curriculum Blueprint (6 Units)</h2>
  <div class="grid">{units_html}</div>
  <h2>2. Guided Playable Labs</h2>
  <ul>{labs_html}</ul>
  <h2>3. Full 16-Worldview Matrix (Abrahamic, Dharmic, East Asian, Secular &amp; Roots)</h2>
  <table><thead><tr><th>Worldview</th><th>Key Branches</th><th>Canon Protocol</th><th>Primary Teleology</th></tr></thead><tbody>{tradition_rows}</tbody></table>
  <h2>4. Philosophy of Religion · 6 Core Dialectical Arenas</h2>
  <table><thead><tr><th>Arena &amp; Formulation</th><th>Steelman Affirmative Case</th><th>Sharpest Counter-Attack</th></tr></thead><tbody>{phil_rows}</tbody></table>
</div>
</body>
</html>"""
