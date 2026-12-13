# CogWorks — Lore & Wield (`v2.4.0`)

CogWorks is a local-first interactive learning and applied studio suite (`http://localhost:8050`, dev frontend `5150`) organized into two wings with **34 active factories** (**27 Lore + 7 Wield**), **706 SM-2 spaced repetition cards**, **9 switchable themes**, and a persistent Socratic AI engine backed by local **Ollama** (`gemma4:e4b`) and optional **Gemini**.

- **Lore · Knowledge Factories (27):** Consistent first-principles sandboxes, interactive Ch. 0–6 Codex chapters with Deep Dive / Distill / Concept Popover annotations, guided labs, SM-2 spaced repetition, open-ended rubric grading, and Socratic AI tutoring.
  - **Foundations:** `algebra`, `calculus`, `linalg`, `probstats`, `networking`, `systems`, `algorithms`
  - **Core Ideas & Culture:** `logic`, `cogpsych`, `economics`, `rhetoric`, `music`, `geopolitics`
  - **Chem & Bio:** `genchem`, `orgo`, `cellbio`, `biochem`, `culinary`
  - **Physics, Space & Cyber:** `physics`, `astro`, `quantum`, `cyber`
  - **AI Stack:** `ml`, `llm`, `agents`
  - **Game Dev:** `gamedesign`, `gameeng`
- **Wield · Applied Studios (7):** Purpose-built studios for real workflows:
  - **Research:** `deepdive` (Target Deep Dive Zone), `distiller` (Source Distiller Studio)
  - **Solve & Decide:** `mathlab` (Formula & Graph Workbench), `decision` (Decision & Argument Forge)
  - **Craft & Mastery:** `feynman` (Feynman Teach-Back Studio), `inkwell` (Inkwell Writing Studio), `cissp` (CISSP Mastery Studio)
- **Standalone Exports:** 1-click portable single-file HTML bundles (`exports/cogworks-suite-portable.html` + 34 per-factory `*-portable.html`) and printable **Playbooks** (`exports/*-playbook.html`), generated via `.\build-shareables.ps1`.

## Quick Start (Start / Stop / Rebuild)

```powershell
# Start or restart CogWorks in the background (optionally open browser with -Open)
.\start.ps1
.\start.ps1 -Open

# Stop cleanly (checkpoints SQLite WAL back into cogworks.db on shutdown)
.\stop.ps1

# Interactive menu or CLI subcommands
.\cogworks.bat status
.\cogworks.bat restart
.\cogworks.bat stop
.\manage.ps1 -Action rebuild
.\build-shareables.ps1
```

## Development & Verification

```powershell
# Backend tests (55 tests)
Push-Location backend; .\.venv\Scripts\pytest.exe -v tests; Pop-Location

# Frontend production bundle
Push-Location frontend; npm.cmd run build; Pop-Location

# Enable repository pre-push secret & local-data guard after cloning
git config core.hooksPath .githooks
```

Open `http://localhost:8050`.
