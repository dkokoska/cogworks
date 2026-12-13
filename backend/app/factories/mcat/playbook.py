"""Printable standalone HTML playbook for the MCAT Mastery Studio (Missions)."""

from __future__ import annotations

import html

from app.factories.mcat.data import MCAT_AMINO_ACIDS, MCAT_EQUATIONS, MCAT_SECTIONS, MCAT_SRS_CARDS


def build_mcat_playbook_html() -> str:
    """Render a clean printable HTML high-yield MCAT sheet."""
    section_rows = "".join(
        f"<tr><td><strong>{html.escape(s['code'])}</strong></td>"
        f"<td>{html.escape(s['title'])}</td>"
        f"<td>{html.escape(', '.join(s['linked_factories']))}</td>"
        f"<td>{html.escape(s['summary'])}</td></tr>"
        for s in MCAT_SECTIONS
    )
    aa_rows = "".join(
        f"<tr><td><strong>{html.escape(a['code3'])} ({html.escape(a['code1'])})</strong></td>"
        f"<td>{html.escape(a['name'])}</td>"
        f"<td>{html.escape(a['category'])}</td>"
        f"<td>{a['pka_side'] if a['pka_side'] is not None else '—'}</td>"
        f"<td>{html.escape(a['charge_ph74'])}</td>"
        f"<td>{html.escape(a['mcat_clue'])}</td></tr>"
        for a in MCAT_AMINO_ACIDS
    )
    eq_rows = "".join(
        f"<li><strong>{html.escape(eq['name'])}</strong>: <code>{html.escape(eq['formula'])}</code> — "
        f"<em>{html.escape(eq['trap'])}</em></li>"
        for eq in MCAT_EQUATIONS
    )
    srs_items = "".join(
        f"<li><strong>[{html.escape(c['unit_id'].upper())}] {html.escape(c['front'])}</strong><br/>{html.escape(c['back'])}</li>"
        for c in MCAT_SRS_CARDS
    )

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>CogWorks · MCAT High-Yield Playbook</title>
  <style>
    body {{ font-family: system-ui, -apple-system, sans-serif; color: #0f172a; margin: 2rem auto; max-width: 960px; line-height: 1.5; }}
    h1, h2 {{ color: #0f766e; }}
    table {{ width: 100%; border-collapse: collapse; margin: 1rem 0 1.8rem; font-size: 0.9rem; }}
    th, td {{ border: 1px solid #cbd5e1; padding: 0.45rem 0.6rem; text-align: left; vertical-align: top; }}
    th {{ background: #f1f5f9; }}
    code {{ background: #f1f5f9; padding: 0.1rem 0.35rem; border-radius: 4px; }}
    li {{ margin-bottom: 0.5rem; }}
    @media print {{ body {{ margin: 0.8cm; }} }}
  </style>
</head>
<body>
  <h1>MCAT Mastery Studio — High-Yield Playbook</h1>
  <p><strong>Composite Scale:</strong> 472–528 (118–132 per section; median ≈ 500, top decile ≈ 515+).</p>

  <h2>4 Exam Sections &amp; Linked Lore Factories</h2>
  <table>
    <thead><tr><th>Code</th><th>Section</th><th>Linked Lore Studios</th><th>Focus</th></tr></thead>
    <tbody>{section_rows}</tbody>
  </table>

  <h2>All 20 Amino Acids Cheat Table</h2>
  <table>
    <thead><tr><th>Code</th><th>Name</th><th>Class</th><th>Side pKa</th><th>pH 7.4 Charge</th><th>High-Yield Clue</th></tr></thead>
    <tbody>{aa_rows}</tbody>
  </table>

  <h2>Core Equations &amp; Distractor Traps</h2>
  <ul>{eq_rows}</ul>

  <h2>32 SM-2 Flashcards Summary</h2>
  <ol>{srs_items}</ol>
</body>
</html>"""
