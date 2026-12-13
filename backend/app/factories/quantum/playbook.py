"""Printable HTML study playbook generator for Quantum Mechanics Knowledge Factory."""

from __future__ import annotations

import html

from app.factories.quantum.data import QUANTUM_ATLAS, QUANTUM_GUIDED_LABS, QUANTUM_UNITS


def render_quantum_playbook_html() -> str:
    """Render a standalone printable HTML Study Playbook for Quantum Mechanics."""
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
        for u in QUANTUM_UNITS
    )
    gate_rows = "".join(
        f"<tr><td><strong>{html.escape(g['gate'])}</strong></td><td><code>{html.escape(g['matrix'])}</code></td><td>{html.escape(g['bloch'])}</td><td>{html.escape(g['effect'])}</td></tr>"
        for g in QUANTUM_ATLAS["gates"]
    )
    dirac_rows = "".join(
        f"<tr><td><code>{html.escape(d['notation'])}</code></td><td><strong>{html.escape(d['meaning'])}</strong></td><td>{html.escape(d['math'])}</td></tr>"
        for d in QUANTUM_ATLAS["dirac"]
    )
    scale_rows = "".join(
        f"<tr><td><strong>{html.escape(s['system'])}</strong></td><td><code>{html.escape(s['formula'])}</code></td><td>{html.escape(s['spacing'])}</td><td>{html.escape(s['ground'])}</td></tr>"
        for s in QUANTUM_ATLAS["scaling"]
    )
    labs_html = "".join(
        f"<li><strong>{html.escape(l['title'])}</strong> ({l['duration_min']} min) — {html.escape(l['goal'])}</li>"
        for l in QUANTUM_GUIDED_LABS
    )
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CogWorks — Quantum Mechanics Mastery Playbook</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ font-family: Inter, Segoe UI, system-ui, sans-serif; margin: 0; padding: 32px; background: #0b101b; color: #e2e8f0; line-height: 1.55; }}
  .container {{ max-width: 1020px; margin: 0 auto; }}
  header {{ border-bottom: 1px solid #1e293b; padding-bottom: 18px; margin-bottom: 24px; display:flex; justify-content:space-between; align-items:flex-end; gap:16px; }}
  h1 {{ margin: 0 0 6px; font-size: 28px; color: #f8fafc; }}
  h2 {{ margin: 28px 0 12px; font-size: 19px; color: #22d3ee; border-left: 3px solid #06b6d4; padding-left: 10px; }}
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
  code {{ background:#1e293b; padding:1px 5px; border-radius:4px; color:#67e8f9; }}
  .print-btn {{ background:#06b6d4; color:#083344; font-weight:700; border:none; padding:9px 16px; border-radius:8px; cursor:pointer; }}
  @media print {{ body {{ background:#fff; color:#0f172a; }} .card, table {{ background:#fff; border-color:#cbd5e1; }} th {{ background:#f1f5f9; color:#0f172a; }} .print-btn {{ display:none; }} code {{ background:#f1f5f9; color:#0e7490; }} }}
</style>
</head>
<body>
<div class="container">
  <header>
    <div>
      <div class="badge" style="border-color:#06b6d4;color:#67e8f9;margin-bottom:8px;">CogWorks Knowledge Factory Playbook</div>
      <h1>Quantum Mechanics &amp; Circuits Playbook</h1>
      <div class="muted">Wavefunctions • Tunneling • Dirac Notation • Bloch Sphere • Bell Entanglement</div>
    </div>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </header>
  <h2>1. Curriculum Blueprint (6 Units)</h2>
  <div class="grid">{units_html}</div>
  <h2>2. Guided Interactive Labs</h2>
  <ul>{labs_html}</ul>
  <h2>3. Energy Scaling Reference</h2>
  <table><thead><tr><th>System</th><th>Eigenenergy Formula</th><th>Level Spacing</th><th>Ground State</th></tr></thead><tbody>{scale_rows}</tbody></table>
  <h2>4. Dirac Bra-Ket Quick Translation</h2>
  <table><thead><tr><th>Notation</th><th>Meaning</th><th>Mathematical Form</th></tr></thead><tbody>{dirac_rows}</tbody></table>
  <h2>5. Core Quantum Gate Cheat Sheet</h2>
  <table><thead><tr><th>Gate</th><th>Unitary Matrix</th><th>Bloch Action</th><th>Computational Effect</th></tr></thead><tbody>{gate_rows}</tbody></table>
</div>
</body>
</html>
"""
