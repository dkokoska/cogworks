"""Printable HTML study playbook generator for ML & Deep Learning Foundations."""

from __future__ import annotations

import html

from app.factories.ml.data import ML_ATLAS, ML_GUIDED_LABS, ML_UNITS


def render_ml_playbook_html() -> str:
    """Render standalone printable HTML Playbook for ML & Deep Learning Foundations."""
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
        for u in ML_UNITS
    )
    opt_rows = "".join(
        f"<tr><td><strong>{html.escape(o['name'])}</strong></td><td><code>{html.escape(o['update'])}</code></td><td>{html.escape(o['strength'])}</td><td>{html.escape(o['pitfall'])}</td></tr>"
        for o in ML_ATLAS["optimizers"]
    )
    act_rows = "".join(
        f"<tr><td><strong>{html.escape(a['name'])}</strong></td><td><code>{html.escape(a['formula'])}</code></td><td>{html.escape(a['max_deriv'])}</td><td>{html.escape(a['use_case'])}</td></tr>"
        for a in ML_ATLAS["activations"]
    )
    labs_html = "".join(
        f"<li><strong>{html.escape(l['title'])}</strong> ({l['duration_min']} min) — {html.escape(l['goal'])}</li>"
        for l in ML_GUIDED_LABS
    )
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CogWorks Lore — ML & Deep Learning Playbook</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ font-family: Inter, Segoe UI, system-ui, sans-serif; margin: 0; padding: 32px; background: #0b101b; color: #e2e8f0; line-height: 1.55; }}
  .container {{ max-width: 1020px; margin: 0 auto; }}
  header {{ border-bottom: 1px solid #1e293b; padding-bottom: 18px; margin-bottom: 24px; display:flex; justify-content:space-between; align-items:flex-end; gap:16px; }}
  h1 {{ margin: 0 0 6px; font-size: 28px; color: #f8fafc; }}
  h2 {{ margin: 28px 0 12px; font-size: 19px; color: #f472b6; border-left: 3px solid #ec4899; padding-left: 10px; }}
  h3 {{ margin: 6px 0; font-size: 16px; color: #f8fafc; }}
  p {{ margin: 6px 0; font-size: 14px; }}
  .muted {{ color: #94a3b8; font-size: 13px; }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 14px; }}
  .card {{ background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 14px; }}
  .badge {{ display:inline-block; font-size:11px; font-weight:700; text-transform:uppercase; padding:2px 8px; border:1px solid; border-radius:999px; }}
  .chips {{ display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }}
  .chip {{ font-size:11px; background:#1e293b; color:#cbd5e1; padding:2px 8px; border-radius:6px; }}
  table {{ width:100%; border-collapse:collapse; margin-top:8px; font-size:13px; background:#111827; border-radius:10px; overflow:hidden; }}
  th, td {{ border:1px solid #1f2937; padding:8px 10px; text-align:left; vertical-align:top; }}
  th {{ background:#172033; color:#f9a8d4; font-size:12px; text-transform:uppercase; }}
  code {{ background:#1e293b; padding:1px 5px; border-radius:4px; color:#f472b6; }}
  .print-btn {{ background:#ec4899; color:#fff; font-weight:700; border:none; padding:9px 16px; border-radius:8px; cursor:pointer; }}
  @media print {{ body {{ background:#fff; color:#0f172a; }} .card, table {{ background:#fff; border-color:#cbd5e1; }} th {{ background:#f1f5f9; color:#0f172a; }} .print-btn {{ display:none; }} }}
</style>
</head>
<body>
<div class="container">
  <header>
    <div>
      <div class="badge" style="border-color:#ec4899;color:#f9a8d4;margin-bottom:8px;">CogWorks Lore Playbook</div>
      <h1>ML &amp; Deep Learning Foundations</h1>
      <div class="muted">Optimization • Backprop • Bias–Variance • Boosting • Normalization • Contrastive Geometry</div>
    </div>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </header>
  <h2>1. Curriculum Blueprint (6 Units)</h2>
  <div class="grid">{units_html}</div>
  <h2>2. Guided Interactive Labs</h2>
  <ul>{labs_html}</ul>
  <h2>3. Optimizer Update Rules</h2>
  <table><thead><tr><th>Optimizer</th><th>Update Rule</th><th>Strength</th><th>Failure Mode</th></tr></thead><tbody>{opt_rows}</tbody></table>
  <h2>4. Activations &amp; Normalization Reference</h2>
  <table><thead><tr><th>Layer</th><th>Formula</th><th>Slope / Scale</th><th>Use Case</th></tr></thead><tbody>{act_rows}</tbody></table>
</div>
</body>
</html>"""
