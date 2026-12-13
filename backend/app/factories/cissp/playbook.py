"""Printable HTML CISSP Mastery Playbook & 8-Domain Exam Cheat Sheet generator."""

from __future__ import annotations

import html

from app.factories.cissp.data import (
    CISSP_CRYPTO_MATRIX,
    CISSP_DOMAINS,
    CISSP_IR_STEPS,
    CISSP_SOC_AUDITS,
)


def render_cissp_playbook_html() -> str:
    """Render a standalone printable HTML CISSP 8-Domain Exam Playbook."""
    domains_html = "".join(
        f"""
        <div class="card">
          <div class="badge" style="border-color:{html.escape(d['accent'])};color:{html.escape(d['accent'])}">
            {html.escape(d['code'])} · {d['weight_pct']}% Exam Weight
          </div>
          <h3>{html.escape(d['title'])}</h3>
          <p class="muted">{html.escape(d['tagline'])}</p>
          <p><strong>Manager Lens:</strong> {html.escape(d['manager_mantra'])}</p>
          <div class="chips">{"".join(f'<span class="chip">{html.escape(t)}</span>' for t in d['key_topics'])}</div>
        </div>
        """
        for d in CISSP_DOMAINS
    )
    ir_html = "".join(
        f"<li><strong>Phase {s['phase']} — {html.escape(s['name'])}:</strong> {html.escape(s['focus'])}</li>"
        for s in CISSP_IR_STEPS
    )
    crypto_rows = "".join(
        f"<tr><td><strong>{html.escape(c['algorithm'])}</strong></td><td>{html.escape(c['key_bits'])}</td><td>{html.escape(c['use_case'])}</td><td>{html.escape(c['exam_trap'])}</td></tr>"
        for c in CISSP_CRYPTO_MATRIX
    )
    soc_rows = "".join(
        f"<tr><td><strong>{html.escape(s['report'])}</strong></td><td>{html.escape(s['focus'])}</td><td>{html.escape(s['trap'])}</td></tr>"
        for s in CISSP_SOC_AUDITS
    )

    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CogWorks — CISSP 8-Domain Mastery Playbook</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ font-family: Inter, Segoe UI, system-ui, sans-serif; margin: 0; padding: 32px; background: #0b101b; color: #e2e8f0; line-height: 1.55; }}
  .container {{ max-width: 1040px; margin: 0 auto; }}
  header {{ border-bottom: 1px solid #1e293b; padding-bottom: 18px; margin-bottom: 24px; display:flex; justify-content:space-between; align-items:flex-end; gap:16px; }}
  h1 {{ margin: 0 0 6px; font-size: 28px; color: #f8fafc; }}
  h2 {{ margin: 28px 0 12px; font-size: 19px; color: #fbbf24; border-left: 3px solid #f59e0b; padding-left: 10px; }}
  h3 {{ margin: 6px 0; font-size: 16px; color: #f8fafc; }}
  p, li {{ margin: 6px 0; font-size: 14px; }}
  .muted {{ color: #94a3b8; font-size: 13px; }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 14px; }}
  .card {{ background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 14px; }}
  .badge {{ display:inline-block; font-size:11px; font-weight:700; text-transform:uppercase; padding:2px 8px; border:1px solid; border-radius:999px; }}
  .chips {{ display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }}
  .chip {{ font-size:11px; background:#1e293b; color:#cbd5e1; padding:2px 8px; border-radius:6px; }}
  table {{ width:100%; border-collapse:collapse; margin-top:8px; font-size:13px; background:#111827; border-radius:10px; overflow:hidden; }}
  th, td {{ border:1px solid #1f2937; padding:8px 10px; text-align:left; vertical-align:top; }}
  th {{ background:#172033; color:#fcd34d; font-size:12px; text-transform:uppercase; }}
  .print-btn {{ background:#f59e0b; color:#451a03; font-weight:700; border:none; padding:9px 16px; border-radius:8px; cursor:pointer; }}
  @media print {{ body {{ background:#fff; color:#0f172a; }} .card, table {{ background:#fff; border-color:#cbd5e1; }} th {{ background:#f1f5f9; color:#0f172a; }} .print-btn {{ display:none; }} }}
</style>
</head>
<body>
<div class="container">
  <header>
    <div>
      <div class="badge" style="border-color:#f59e0b;color:#fcd34d;margin-bottom:8px;">CogWorks Wield Studio Playbook</div>
      <h1>CISSP Mastery Playbook (8 ISC2 Domains)</h1>
      <div class="muted">Manager Decision Priority Ladder • Quantitative Risk &amp; BCP • Security Models • Crypto &amp; Audit Cheat Sheet</div>
    </div>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </header>

  <h2>1. Think Like a Manager — ISC2 Decision Ladder</h2>
  <ol>
    <li><strong>Human Life Safety &amp; Public Good (Canon 1)</strong> — Always overrides business uptime and NDA confidentiality.</li>
    <li><strong>Law, Ethics &amp; Policy Governance</strong> — Verify statutory reporting, Rules of Engagement, and executive accountability.</li>
    <li><strong>Risk Assessment &amp; BIA Before Tech Action</strong> — Measure SLE/ALE and MTD/RTO before unplugging or mass-rebooting.</li>
    <li><strong>Process &amp; Controls (SoD / Change Control)</strong> — Route changes through CAB; automate offboarding.</li>
    <li><strong>Technical Implementation</strong> — Lowest priority when management/risk questions ask FIRST or BEST.</li>
  </ol>

  <h2>2. The 8 CISSP Exam Domains &amp; Blueprint Weights</h2>
  <div class="grid">{domains_html}</div>

  <h2>3. Incident Response 7-Phase Sequence</h2>
  <ol>{ir_html}</ol>

  <h2>4. Cryptography &amp; Algorithm Exam Selector</h2>
  <table><thead><tr><th>Algorithm</th><th>Key Size</th><th>Best Use</th><th>Exam Trap</th></tr></thead><tbody>{crypto_rows}</tbody></table>

  <h2>5. SOC Audit Reports (Vendor Due Diligence)</h2>
  <table><thead><tr><th>Report</th><th>Scope &amp; Timing</th><th>CISSP Trap</th></tr></thead><tbody>{soc_rows}</tbody></table>
</div>
</body>
</html>
"""
