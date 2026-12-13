"""Printable HTML study playbook generator for Cybersecurity Knowledge Factory."""

from __future__ import annotations

import html

from app.factories.cyber.data import CYBER_ATLAS, CYBER_GUIDED_LABS, CYBER_UNITS


def render_cyber_playbook_html() -> str:
    """Render a standalone printable HTML Defense Playbook for Cybersecurity."""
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
        for u in CYBER_UNITS
    )
    crypto_rows = "".join(
        f"<tr><td><strong>{html.escape(c['need'])}</strong></td><td><code>{html.escape(c['choose'])}</code></td><td>{html.escape(c['avoid'])}</td></tr>"
        for c in CYBER_ATLAS["crypto_matrix"]
    )
    header_rows = "".join(
        f"<tr><td><strong>{html.escape(h['header'])}</strong></td><td><code>{html.escape(h['value'])}</code></td><td>{html.escape(h['protects'])}</td></tr>"
        for h in CYBER_ATLAS["headers"]
    )
    mitre_rows = "".join(
        f"<tr><td><strong>{html.escape(m['tactic'])}</strong></td><td>{html.escape(m['signal'])}</td><td>{html.escape(m['defense'])}</td></tr>"
        for m in CYBER_ATLAS["mitre_flow"]
    )
    labs_html = "".join(
        f"<li><strong>{html.escape(l['title'])}</strong> ({l['duration_min']} min) — {html.escape(l['goal'])}</li>"
        for l in CYBER_GUIDED_LABS
    )
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CogWorks — Cybersecurity Defense Playbook</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ font-family: Inter, Segoe UI, system-ui, sans-serif; margin: 0; padding: 32px; background: #0b101b; color: #e2e8f0; line-height: 1.55; }}
  .container {{ max-width: 1020px; margin: 0 auto; }}
  header {{ border-bottom: 1px solid #1e293b; padding-bottom: 18px; margin-bottom: 24px; display:flex; justify-content:space-between; align-items:flex-end; gap:16px; }}
  h1 {{ margin: 0 0 6px; font-size: 28px; color: #f8fafc; }}
  h2 {{ margin: 28px 0 12px; font-size: 19px; color: #fbbf24; border-left: 3px solid #f59e0b; padding-left: 10px; }}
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
  th {{ background:#172033; color:#fcd34d; font-size:12px; text-transform:uppercase; }}
  code {{ background:#1e293b; padding:1px 5px; border-radius:4px; color:#fcd34d; }}
  .print-btn {{ background:#f59e0b; color:#451a03; font-weight:700; border:none; padding:9px 16px; border-radius:8px; cursor:pointer; }}
  @media print {{ body {{ background:#fff; color:#0f172a; }} .card, table {{ background:#fff; border-color:#cbd5e1; }} th {{ background:#f1f5f9; color:#0f172a; }} .print-btn {{ display:none; }} code {{ background:#f1f5f9; color:#b45309; }} }}
</style>
</head>
<body>
<div class="container">
  <header>
    <div>
      <div class="badge" style="border-color:#f59e0b;color:#fcd34d;margin-bottom:8px;">CogWorks Knowledge Factory Playbook</div>
      <h1>Cybersecurity Defense Playbook</h1>
      <div class="muted">TLS 1.3 • Cryptography &amp; JWTs • OWASP Top 10 • Cloud IAM • SOC Incident Triage</div>
    </div>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </header>
  <h2>1. Curriculum Blueprint (6 Units)</h2>
  <div class="grid">{units_html}</div>
  <h2>2. Guided Interactive Labs</h2>
  <ul>{labs_html}</ul>
  <h2>3. Cryptographic Primitive Selector Matrix</h2>
  <table><thead><tr><th>Use Case</th><th>Choose</th><th>Avoid</th></tr></thead><tbody>{crypto_rows}</tbody></table>
  <h2>4. Browser &amp; HTTP Security Headers</h2>
  <table><thead><tr><th>Header</th><th>Recommended Baseline</th><th>Threat Mitigated</th></tr></thead><tbody>{header_rows}</tbody></table>
  <h2>5. MITRE ATT&amp;CK Detection &amp; Defense Flow</h2>
  <table><thead><tr><th>Tactic</th><th>Primary Signal</th><th>Defensive Control</th></tr></thead><tbody>{mitre_rows}</tbody></table>
</div>
</body>
</html>
"""
