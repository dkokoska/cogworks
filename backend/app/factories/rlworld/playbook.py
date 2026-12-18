"""Offline portable study playbook HTML generator for Reinforcement Learning, Control Games & World Models (rlworld)."""

from __future__ import annotations

from html import escape

from app.factories.rlworld.data import (
    RLWORLD_GLOSSARY,
    RLWORLD_LANDMARKS,
    RLWORLD_SRS_CARDS,
    RLWORLD_UNITS,
)


def render_rlworld_playbook_html() -> str:
    units_html = "".join(
        f"<li><strong>{escape(u['code'])} — {escape(u['title'])}</strong>: {escape(u['description'])}</li>"
        for u in RLWORLD_UNITS
    )
    landmarks_html = "".join(
        f"<tr><td><strong>{escape(lm['title'])}</strong></td><td>{escape(lm['finding'])}</td><td>{escape(lm['lesson'])}</td></tr>"
        for lm in RLWORLD_LANDMARKS
    )
    glossary_html = "".join(
        f"<tr><td><strong>{escape(g['term'])}</strong></td><td>{escape(g['definition'])}</td></tr>"
        for g in RLWORLD_GLOSSARY
    )
    srs_html = "".join(
        f"<tr><td>{escape(c['topic'])}</td><td>{escape(c['front'])}</td><td>{escape(c['back'])}</td></tr>"
        for c in RLWORLD_SRS_CARDS
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>CogWorks · Reinforcement Learning, Control Games &amp; World Models Playbook</title>
<style>body{{font-family:system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1.2rem;background:#090d16;color:#e2e8f0;line-height:1.55}}
h1,h2{{color:#f97316}}table{{width:100%;border-collapse:collapse;margin:1rem 0}}th,td{{border:1px solid #1e293b;padding:.55rem;text-align:left;font-size:.9rem}}th{{background:#111827}}</style>
</head>
<body>
<h1>Reinforcement Learning, Control Games &amp; World Models — Study Playbook</h1>
<p>Bellman MDPs, Q-Learning vs. SARSA Cliffs, AlphaZero PUCT Self-Play, Latent Dreamer World Models &amp; KL-Regularized RLHF Alignment.</p>
<h2>1. Core Curriculum Units</h2><ul>{units_html}</ul>
<h2>2. Reinforcement Learning Landmarks</h2>
<table><thead><tr><th>Breakthrough</th><th>Core Finding</th><th>Control Intuition</th></tr></thead><tbody>{landmarks_html}</tbody></table>
<h2>3. Essential RL &amp; World Model Glossary</h2>
<table><thead><tr><th>Concept</th><th>Meaning</th></tr></thead><tbody>{glossary_html}</tbody></table>
<h2>4. 36 Spaced-Repetition Flashcards</h2>
<table><thead><tr><th>Topic</th><th>Front</th><th>Back</th></tr></thead><tbody>{srs_html}</tbody></table>
</body></html>"""
