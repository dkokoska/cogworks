"""Printable HTML study playbook generator for Visual Linear Algebra & Vectors."""

from __future__ import annotations

import html

from app.factories.linalg.data import LINALG_ATLAS, LINALG_LABS, LINALG_UNITS


def render_linalg_playbook_html() -> str:
    """Render a standalone printable HTML Linear Algebra Playbook."""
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
        for u in LINALG_UNITS
    )
    transform_rows = "".join(
        f"<tr><td><strong>{html.escape(r['name'])}</strong></td><td><code>{html.escape(r['matrix'])}</code></td><td><code>{html.escape(r['det'])}</code></td><td>{html.escape(r['meaning'])}</td></tr>"
        for r in LINALG_ATLAS["transforms"]
    )
    eigen_rows = "".join(
        f"<tr><td><strong>{html.escape(r['concept'])}</strong></td><td><code>{html.escape(r['rule'])}</code></td><td>{html.escape(r['intuition'])}</td></tr>"
        for r in LINALG_ATLAS["eigen"]
    )
    labs_html = "".join(
        f"<li><strong>{html.escape(l['title'])}</strong> ({l['duration_min']} min) — {html.escape(l['goal'])}</li>"
        for l in LINALG_LABS
    )
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CogWorks — Visual Linear Algebra &amp; Vectors Playbook</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ font-family: Inter, Segoe UI, system-ui, sans-serif; margin: 0; padding: 32px; background: #0b101b; color: #e2e8f0; line-height: 1.55; }}
  .container {{ max-width: 1020px; margin: 0 auto; }}
  header {{ border-bottom: 1px solid #1e293b; padding-bottom: 18px; margin-bottom: 24px; display:flex; justify-content:space-between; align-items:flex-end; gap:16px; }}
  h1 {{ margin: 0 0 6px; font-size: 28px; color: #f8fafc; }}
  h2 {{ margin: 28px 0 12px; font-size: 19px; color: #60a5fa; border-left: 3px solid #3b82f6; padding-left: 10px; }}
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
  th {{ background:#172033; color:#93c5fd; font-size:12px; text-transform:uppercase; }}
  code {{ background:#1e293b; padding:1px 5px; border-radius:4px; color:#93c5fd; }}
  .print-btn {{ background:#3b82f6; color:#fff; font-weight:700; border:none; padding:9px 16px; border-radius:8px; cursor:pointer; }}
  @media print {{ body {{ background:#fff; color:#0f172a; }} .card, table {{ background:#fff; border-color:#cbd5e1; }} th {{ background:#f1f5f9; color:#0f172a; }} .print-btn {{ display:none; }} }}
</style>
</head>
<body>
<div class="container">
  <header>
    <div>
      <div class="badge" style="border-color:#3b82f6;color:#93c5fd;margin-bottom:8px;">CogWorks Lore Foundations Playbook</div>
      <h1>Visual Linear Algebra &amp; Vectors</h1>
      <div class="muted">Basis Warps • Determinants &amp; Rank • Dot Projections • Eigenvectors • SVD &amp; PCA</div>
    </div>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </header>
  <h2>1. Curriculum Blueprint (6 Units)</h2>
  <div class="grid">{units_html}</div>
  <h2>2. Guided Playable Labs</h2>
  <ul>{labs_html}</ul>
  <h2>3. Signature 2x2 Matrix Warps</h2>
  <table><thead><tr><th>Transform</th><th>Columns [î | ĵ]</th><th>det(A)</th><th>Geometric Meaning</th></tr></thead><tbody>{transform_rows}</tbody></table>
  <h2>4. Eigenvalues, Trace &amp; PCA Rules</h2>
  <table><thead><tr><th>Concept</th><th>Formula</th><th>Intuition</th></tr></thead><tbody>{eigen_rows}</tbody></table>
</div>
</body>
</html>
"""
