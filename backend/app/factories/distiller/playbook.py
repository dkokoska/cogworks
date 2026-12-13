"""Standalone printable playbook for CogWorks Source Distiller Studio."""

from __future__ import annotations


def build_distiller_playbook_html() -> str:
    return """<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>CogWorks Source Distiller Studio — Playbook</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 840px; margin: 2rem auto; padding: 0 1.25rem; color: #0f172a; line-height: 1.6; }
    section { border: 1px solid #cbd5e1; border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 1rem; }
  </style>
</head>
<body>
  <h1>Source Distiller Studio · Playbook</h1>
  <p>Turn papers, textbook pages, lecture transcripts, and PDFs into structured briefs, clickable Formula Lab equations, Codex notes, Deep Dive drops, and SM-2 flashcards.</p>
  <section>
    <h2>Workflow</h2>
    <ol>
      <li>Paste text or upload TXT / MD / DOCX / PDF / multi-page photos.</li>
      <li>Click <strong>Distill Source</strong> to extract summary, claims, equations, glossary, and draft SM-2 cards.</li>
      <li>One-click <strong>Mint to SM-2 Deck</strong>, <strong>Send to Codex Notes</strong>, or <strong>Send to Target Deep Dive</strong>.</li>
    </ol>
  </section>
</body>
</html>"""
