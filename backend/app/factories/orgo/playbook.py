"""Printable HTML study playbook generator for the Organic Chemistry Knowledge Factory."""

from __future__ import annotations

import html

from app.factories.orgo.data import ORGO_ATLAS, ORGO_GUIDED_LABS, ORGO_MECHANISMS, ORGO_UNITS


def render_orgo_playbook_html() -> str:
    """Render a clean, printable standalone HTML Study Playbook for Organic Chemistry."""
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
        for u in ORGO_UNITS
    )

    pka_rows = "".join(
        f"<tr><td><strong>{html.escape(r['acid'])}</strong></td><td><code>{html.escape(r['formula'])}</code></td><td><strong>{r['pka']}</strong></td><td><code>{html.escape(r['conj_base'])}</code></td><td>{html.escape(r['ario'])}</td></tr>"
        for r in ORGO_ATLAS["pka_ladder"]
    )

    ir_rows = "".join(
        f"<tr><td><strong>{html.escape(b['range'])}</strong></td><td>{html.escape(b['group'])}</td><td>{html.escape(b['shape'])}</td><td>{html.escape(b['note'])}</td></tr>"
        for b in ORGO_ATLAS["ir_bands"]
    )

    mech_rows = "".join(
        f"<tr><td><strong>{html.escape(m['title'])}</strong></td><td>{html.escape(m['rate_law'])}</td><td>{html.escape(m['stereochemistry'])}</td><td>{html.escape(m['regiochemistry'])}</td></tr>"
        for m in ORGO_MECHANISMS
    )

    labs_html = "".join(
        f"<li><strong>{html.escape(l['title'])}</strong> ({l['duration_min']} min) — {html.escape(l['goal'])}</li>"
        for l in ORGO_GUIDED_LABS
    )

    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CogWorks — Organic Chemistry Mastery Playbook</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ font-family: Inter, Segoe UI, system-ui, sans-serif; margin: 0; padding: 32px; background: #0b101b; color: #e2e8f0; line-height: 1.55; }}
  .container {{ max-width: 1020px; margin: 0 auto; }}
  header {{ border-bottom: 1px solid #1e293b; padding-bottom: 18px; margin-bottom: 24px; display:flex; justify-content:space-between; align-items:flex-end; gap:16px; }}
  h1 {{ margin: 0 0 6px; font-size: 28px; color: #f8fafc; }}
  h2 {{ margin: 28px 0 12px; font-size: 19px; color: #34d399; border-left: 3px solid #10b981; padding-left: 10px; }}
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
  th {{ background:#172033; color:#93c5fd; font-size:12px; text-transform:uppercase; letter-spacing:.04em; }}
  code {{ background:#1e293b; padding:1px 5px; border-radius:4px; color:#6ee7b7; }}
  .print-btn {{ background:#10b981; color:#042f2e; font-weight:700; border:none; padding:9px 16px; border-radius:8px; cursor:pointer; }}
  @media print {{
    body {{ background: #fff; color: #0f172a; padding: 14px; }}
    .card, table {{ background: #fff; border-color: #cbd5e1; }}
    th {{ background: #f1f5f9; color: #0f172a; }}
    h1, h3 {{ color: #0f172a; }}
    h2 {{ color: #047857; }}
    .print-btn {{ display: none; }}
    code {{ background: #f1f5f9; color: #065f46; }}
  }}
</style>
</head>
<body>
<div class="container">
  <header>
    <div>
      <div class="badge" style="border-color:#6366f1;color:#a5b4fc;margin-bottom:8px;">CogWorks Knowledge Factory Playbook</div>
      <h1>Organic Chemistry Mastery Playbook</h1>
      <div class="muted">Curriculum Map • ARIO pKa Ladder • Curved-Arrow Reactions • IR &amp; ¹H NMR Reference</div>
    </div>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </header>

  <h2>1. Curriculum Blueprint (6 Core Units)</h2>
  <div class="grid">{units_html}</div>

  <h2>2. Guided Interactive Labs</h2>
  <ul>{labs_html}</ul>

  <h2>3. ARIO &amp; Benchmark pKa Ladder</h2>
  <table>
    <thead><tr><th>Acid</th><th>Formula</th><th>pKa</th><th>Conj. Base</th><th>Primary ARIO Driver</th></tr></thead>
    <tbody>{pka_rows}</tbody>
  </table>

  <h2>4. Core Reaction Mechanism Matrix</h2>
  <table>
    <thead><tr><th>Mechanism</th><th>Rate Law / Kinetics</th><th>Stereochemistry</th><th>Regiochemistry</th></tr></thead>
    <tbody>{mech_rows}</tbody>
  </table>

  <h2>5. Diagnostic IR Spectroscopy Cheat Sheet</h2>
  <table>
    <thead><tr><th>Wavenumber</th><th>Functional Group</th><th>Band Shape</th><th>Diagnostic Clue</th></tr></thead>
    <tbody>{ir_rows}</tbody>
  </table>
</div>
</body>
</html>
"""
