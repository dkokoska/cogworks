---
description: CogWorks workspace rules — local-first invariants, three-wing taxonomy, layout standards, and Option B GitHub sync gate
---

# CogWorks Workspace Guidelines

## GitHub Sync Approval Gate (Option B) & Public Repo Hygiene
- **Never** run `git push`, `gh repo edit`, `gh pr merge`, or `gh release create` without explicit user approval in the current turn.
- Verified changes may be committed locally on `main`; leave `origin/main` untouched until the user asks to sync or push.
- Before any push, confirm **zero** proprietary or personal code/data is staged (no Credenza/Alpha import helpers, no `*.db*`, `*.sqlite*`, `*.xlsx`, `.env*`, `*.pem`, `*.key`, `.run/`, or `exports/`), verify `.githooks/pre-push` is active, and present a **Pre-Push Approval Summary** (commits/files, secret audit, `pytest -v` + `npm run build` status, and proposed `vX.Y.Z` tag).

## Product & Architectural Invariants
- **Pure learning, no grades:** Design studios for curiosity, intuition, and mastery — never add letter grades, punitive scoring, or corporate LMS framing.
- **100% local-first & keyless:** All math solvers, interactive labs, and simulations must run deterministically locally (SymPy/NumPy/RDKit/canvas/SVG) with optional local Ollama or user-supplied Gemini narration. Never link out to third-party paid/hosted solvers (e.g., Symbolab, Wolfram).
- **Three-wing taxonomy:**
  - `lore` — Foundational & domain knowledge factories organized into the 8 academic fields (`Foundations`, `Math`, `Physics`, `Chemistry`, `Life & Mind`, `Computing & AI`, `Society & Arts`, `Philosophy & Religion`).
  - `forge` — Applied build/craft & reasoning toolbenches (formerly "Wield"; use **Forge**, never "Wield" in new UI copy).
  - `missions` — High-stakes exam & target deep-dive studios (CISSP, MCAT, LSAT, Frontier Deep Dives) cross-linked to relevant `lore` studios.
- **Workspace isolation:** Keep `c:\stockpicker` untouched when working in `C:\cogworks`.

## Display & UX Standards
- **Target displays:** Samsung 57" dual-4K ultrawide (typically rendered in a 1/3–1/2 right-side browser pane) and Galaxy Tab S12+ tablet.
- **No clipped popouts or hover jitter:** Ensure modals/popouts (e.g., Formula Lab, Quick Cog, Daily Spark) fit within the viewport with internal scrolling (`max-h-[85vh] overflow-y-auto`) so bottoms never clip; never trigger layout reflow/page jitter on mouse hover.
- **Clean headers:** Keep wing and studio headers crisp and aligned without redundant subtitle clutter.
- **Live reload reminder:** After backend route/registry changes or `frontend` production builds (`npm run build`), restart the local server (`manage.ps1` / `http://localhost:8050/`) or remind the user to refresh before live testing.
