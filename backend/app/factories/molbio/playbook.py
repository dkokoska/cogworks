"""Offline portable study playbook HTML generator for Molecular Genetics, Lab Methods & Microbiology (molbio)."""

from __future__ import annotations

from html import escape

from app.factories.molbio.data import (
    MOLBIO_ASSAYS,
    MOLBIO_DRUG_TARGETS,
    MOLBIO_SRS_CARDS,
    MOLBIO_UNITS,
)


def render_molbio_playbook_html() -> str:
    units_html = "".join(
        f"<li><strong>{escape(u['code'])} — {escape(u['title'])}</strong>: {escape(u['description'])}</li>"
        for u in MOLBIO_UNITS
    )
    assays_html = "".join(
        f"<tr><td><strong>{escape(a['name'])}</strong></td><td>{escape(a['target'])}</td><td>{escape(a['meaning'])}</td></tr>"
        for a in MOLBIO_ASSAYS
    )
    drugs_html = "".join(
        f"<tr><td><strong>{escape(d['name'])}</strong></td><td>{escape(d['mechanism'])}</td><td>{escape(d['note'])}</td></tr>"
        for d in MOLBIO_DRUG_TARGETS
    )
    srs_html = "".join(
        f"<tr><td>{escape(c['topic'])}</td><td>{escape(c['front'])}</td><td>{escape(c['back'])}</td></tr>"
        for c in MOLBIO_SRS_CARDS
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>CogWorks · Molecular Genetics, Lab Methods &amp; Microbiology Playbook</title>
<style>body{{font-family:system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1.2rem;background:#090d16;color:#e2e8f0;line-height:1.55}}
h1,h2{{color:#2dd4bf}}table{{width:100%;border-collapse:collapse;margin:1rem 0}}th,td{{border:1px solid #1e293b;padding:.55rem;text-align:left;font-size:.9rem}}th{{background:#111827}}</style>
</head>
<body>
<h1>Molecular Genetics, Lab Methods &amp; Microbiology — Study Playbook</h1>
<p>SDS-PAGE &amp; Blots, RT-qPCR, CRISPR-Cas9, Lac/Trp Operons, Pedigree Rule-Outs, Linkage Mapping, Gram+/− Walls &amp; Viral Mechanisms.</p>
<h2>1. Core Curriculum Units</h2><ul>{units_html}</ul>
<h2>2. Molecular Bench Assays Matrix</h2>
<table><thead><tr><th>Assay</th><th>Target</th><th>Diagnostic Principle</th></tr></thead><tbody>{assays_html}</tbody></table>
<h2>3. Selective Antimicrobial &amp; Antiviral Pharmacology</h2>
<table><thead><tr><th>Agent</th><th>Molecular Target</th><th>Clinical / MCAT Nuance</th></tr></thead><tbody>{drugs_html}</tbody></table>
<h2>4. 24 Spaced-Repetition Flashcards</h2>
<table><thead><tr><th>Topic</th><th>Front</th><th>Back</th></tr></thead><tbody>{srs_html}</tbody></table>
</body></html>"""
