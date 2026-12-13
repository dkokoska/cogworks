# CogWorks

[![CI](https://github.com/dkokoska/cogworks/actions/workflows/ci.yml/badge.svg)](https://github.com/dkokoska/cogworks/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-3776AB.svg)](backend/requirements.txt)
[![React 18 + Vite](https://img.shields.io/badge/React-18-61DAFB.svg)](frontend/package.json)

**CogWorks (`v2.4.0`)** is a local-first interactive knowledge and applied studio suite built on **FastAPI**, **SQLite**, and **React + TypeScript + Tailwind CSS**. Thirty-four active workspaces — spanning **27 interactive knowledge factories** (quantum tunneling, RDKit molecular synthesis, Keplerian orbital mechanics, symbolic calculus, acoustic harmonics, and systems dynamics) and **7 applied research & mastery studios** — run keyless out of the box with zero cloud accounts, zero telemetry, **706 SM-2 spaced-repetition cards**, **9 switchable dark themes**, and optional **Local Ollama (`gemma4:e4b`)** or **Gemini** AI coaching.

---

## Wield · Applied Studios at a Glance (7 Studios)

| Studio | Domain | Works Out of the Box (Keyless) | Optional AI Enhancements |
|---|---|---|---|
| **Target Deep Dive Zone** (`deepdive`) | Frontier Research · Living Dossiers | 4 flagship dossiers (**Riemann Hypothesis**, **P vs NP**, **Protein Folding & Energy Funnels**, **QEC & Shor's Algorithm**) with interactive visualizers & 3-tier Depth Ladders (Intuition → College Math → Frontier) | Custom Deep Dive topic dossiers & Frontier Coach |
| **Source Distiller Studio** (`distiller`) | Knowledge Synthesis | Multi-file `.txt` / `.md` / `.docx` & image ingestion, Formula Lab extraction, one-click SRS card minting & Codex/Deep Dive handoffs | Local Ollama / Gemini PDF & multi-photo OCR + claim distillation |
| **Formula & Graph Workbench** (`mathlab`) | Mathematics · Applied Studio | Live SymPy 1D curves/derivatives/extrema & 2D contour heatmaps + `-∇f` vector fields, rule-by-rule symbolic derivation, variable evaluator & saved worksheets | Local Ollama step narration ("Explain Locally") |
| **Decision & Argument Forge** (`decision`) | Critical Thinking | Structured decision cases, Steelman opposing views, Bias Radar, Pre-Mortems & Bayesian Expected-Value matrix | AI red-teaming & assumption stress-testing |
| **Feynman Teach-Back Studio** (`feynman`) | Pure Learning | Teach-back staging across 4 audience personas (*Curious 12-Year-Old*, *Skeptical Engineer*, *Socratic Peer*, *Executive*), offline clarity heuristics & Lore bridge jumps | AI jargon & hand-waving audit + Sparring Coach |
| **Inkwell Writing Studio** (`inkwell`) | Writing & Rubric Grading | 12 built-in K–12 / college traits & rubrics, statistical AI Usage Odds stylometrics, local `.docx`/`.txt`/`.md` parsing, teacher score overrides & Canvas/feedback exports | Multimodal PDF/photo essay extraction, AI rubric grading, Dual-Judge calibration & lesson plans |
| **CISSP Mastery Studio** (`cissp`) | Security Leadership | 8-domain adaptive CAT exam simulator, Manager Lens scenarios, Security Model labs & readiness breakdown | Socratic domain sparring & dilemma explanations |

---

## Lore · Knowledge Factories at a Glance (27 Factories)

Every Lore factory shares a consistent structure: **Ch. 0–6 Codex** chapters with hover/tap **Concept Popovers** and personal notes, **3 Interactive Play Labs** (Canvas/WebAudio/RDKit/SymPy physics), **Guided Labs**, **12 Quizzes**, **6 Open-Ended Rubrics**, **SM-2 Spaced Repetition**, and an **Atlas & Socratic Coach**.

| Domain Wing | Active Factories | Interactive Play Labs & Capabilities |
|---|---|---|
| **Foundations** (`7`) | `algebra` · `calculus` · `linalg` · `probstats` · `networking` · `systems` · `algorithms` | Intercepting ratio sliders, Riemann sums & 2D gradient hills, matrix warps/SVD, Bayes grids & Monte Carlo Galton boards, TCP/DNS/CIDR routing, stack/heap & CPU cache lines, Big-O curves & graph DP |
| **Core Ideas & Culture** (`6`) | `logic` · `cogpsych` · `economics` · `rhetoric` · `music` · `geopolitics` | Truth tables & causal DAG colliders, working-memory chunking & SM-2 curves, Nash equilibrium & real yield, argument blueprints & clarity cuts, WebAudio 8-partial harmonic synth / Just vs 12-TET / Euclidean polyrhythms, maritime chokepoint networks & deterrence curves |
| **Chem & Bio** (`5`) | `genchem` · `orgo` · `cellbio` · `biochem` · `culinary` | VSEPR 3D shapes & live titration, RDKit molecule inspector + curved-arrow $S_N2/S_N1/E2/E1$ + IR/$^1\text{H}$ NMR + retrosynthesis, mitochondrial ATP & Punnett crosses, Michaelis–Menten enzyme kinetics & BBB scoring, Maillard kinetics & emulsion ratios |
| **Physics, Space & Cyber** (`4`) | `physics` · `astro` · `quantum` · `cyber` | Kinematics/thermo/wave tanks, Keplerian orbits & H–R star forge & Schwarzschild time dilation, 1D Schrödinger well / tunneling / 3D Bloch sphere / double-slit photons, TLS 1.3 handshake / JWT & hash crackers / OWASP patching & SOC triage |
| **AI Stack** (`3`) | `ml` · `llm` · `agents` | Gradient descent optimizers & bias–variance playground, self-attention heatmaps & logit sampling & KV-cache budgeting, hybrid RAG retrieval / injection defense & eval calibration |
| **Game Dev** (`2`) | `gamedesign` · `gameeng` | Playable 60fps Game Feel Canvas (`UE5 CharacterMovement` values), combat TTK & pity RNG, A* NavMesh pathfinding, stealth FOV raycasts & netcode rollback |

### Suite Platform Layer
- **Cross-Cutting Study Tools:** Unified `Ctrl+K` **Quick Jump**, interactive **Learning Path Map** (prerequisite DAG across all 34 factories), **Daily Spark** streaks, clickable math links into **Formula Lab**, and **9 Dock-inspired Dark Themes** (*Midnight Slate*, *OLED Pitch Black*, *Amber Terminal*, *Emerald Quant*, *Crimson War Room*, *Tokyo Night*, *Nordic Frost*, *Gruvbox Espresso*, *Monochrome Graphite*).
- **Portable Offline Exports (`build-shareables.ps1`):** One-click standalone single-file HTML bundles (`exports/cogworks-suite-portable.html` + 34 single-factory `*-portable.html` files) and printable **Playbooks** (`exports/*-playbook.html`) with live progress snapshot export/import.

---

## Screenshots Showcase

### 1. CogWorks Hub — Interactive Knowledge Roster & Theme Switcher
![CogWorks Hub showing Wield Studios, Lore Knowledge Factories toggle, custom brass icon, and 9-swatch theme bar](docs/screenshots/01-hub.png)

### 2. Music Theory, Acoustics & Sound Synthesis — 8-Partial WebAudio Synth
![Music Theory Harmonic Synth Lab showing composite waveform and 8 harmonic partial sliders](docs/screenshots/02-music-synth.png)

### 3. Astronomy, Orbits & Astrophysics — Keplerian Equal-Areas Canvas
![Astronomy Kepler Orbit Canvas showing elliptical trajectory, swept area sector, orbital period, and escape velocity](docs/screenshots/03-astro-orbits.png)

### 4. History of Systems, Trade & Geopolitics — Maritime Chokepoint Network
![Geopolitics Chokepoint Network showing Panama, Suez, Turkish Straits, Hormuz, Malacca, and global supply resilience](docs/screenshots/04-geopolitics-trade.png)

### 5. Organic Chemistry — Curved-Arrow Mechanisms & Energy Profiles
![Organic Chemistry Reaction Lab showing SN2 Walden Inversion curved-arrow electron flow and energy barrier](docs/screenshots/05-orgo-workbench.png)

### 6. Quantum Mechanics — 1D Square Well & Barrier Tunneling
![Quantum Mechanics Waves and Tunneling lab showing eigenstate density and barrier transmission percentage](docs/screenshots/06-quantum-lab.png)

### 7. Game Design & UE5 Gameplay — Playable 60fps Game Feel Canvas
![Game Design Game Feel Canvas showing live platformer simulation, hitstop juice controls, and UE5 CharacterMovement mapping](docs/screenshots/07-gamedesign-lab.png)

### 8. Target Deep Dive Zone — Living Frontier Dossier (Riemann Hypothesis)
![Target Deep Dive Zone showing The Riemann Hypothesis dossier, key bounds, and 3-Tier Depth Ladder](docs/screenshots/08-deepdive-riemann.png)

### 9. Formula & Graph Workbench — 2D Gradient Contours & SymPy Rules
![Formula and Graph Workbench showing 2D contour heatmap with gradient vectors and step-by-step SymPy derivation](docs/screenshots/09-mathlab-workbench.png)

### 10. Feynman Teach-Back Studio — Clarity Audit & Persona Sparring
![Feynman Teach-Back Studio showing audience personas, landed concepts, and spotted hand-waving probes](docs/screenshots/10-feynman-studio.png)

---

## Quickstart

### Prerequisites
- **Python 3.11+**
- **Node.js 20+** and **npm**

### Windows (PowerShell)
```powershell
git clone https://github.com/dkokoska/cogworks.git
cd cogworks

# Enable pre-push secret & local-data guard
git config core.hooksPath .githooks

# Build frontend, set up backend/.venv if needed, and launch on port 8050
.\manage.ps1 -Action rebuild

# Or start / stop / manage later:
.\start.ps1
.\start.ps1 -Open
.\stop.ps1
```

You can also generate standalone offline HTML bundles & printable playbooks into `exports/` with:
```powershell
.\build-shareables.ps1
```

### macOS / Linux
```bash
git clone https://github.com/dkokoska/cogworks.git
cd cogworks

git config core.hooksPath .githooks
chmod +x start.sh
./start.sh
```

Or run setup manually:
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

cd ../frontend
npm ci
npm run build

cd ../backend
uvicorn app.main:app --host 0.0.0.0 --port 8050
```

Then open **http://127.0.0.1:8050/** in your browser. `cogworks.db` initializes automatically on first launch with all 34 factories seeded and checkpoints its SQLite WAL cleanly on startup/shutdown.

---

## Optional AI Settings (In-App **AI Settings**)

Every factory works offline without keys. In **AI Settings**, you can configure local or cloud model routing (`ollama`, `hybrid`, or `gemini`) — settings and keys remain strictly in your local SQLite database (`cogworks.db`) and are never committed:

| Setting | Default | Used For |
|---|---|---|
| `provider_mode` / `ollama_url` | `hybrid` · `http://127.0.0.1:11434` | Local LLM routing (default `gemma4:e4b`) for Socratic tutoring, rubric grading, Formula Lab explanations, Distiller OCR, and Codex deep dives |
| `gemini_api_key` / `gemini_model` | Optional · `gemini-4-hydrogen` | Optional cloud reasoning & multimodal image/PDF essay/note extraction |

---

## Architecture & Tests

```text
cogworks/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entrypoint, lifespan SQLite init & WAL checkpoint, SPA serving
│   │   ├── database.py          # SQLite WAL engine, migrations & checkpoint helper
│   │   ├── core/                # Registry, SM-2 SRS engine, SymPy math solver, Ollama/Gemini router, server control
│   │   └── factories/           # 34 isolated Lore & Wield factory packages
│   ├── scripts/                 # build_shareables.py (Playbooks + standalone seed generator)
│   ├── tests/                   # 55 pytest unit & FastAPI integration tests
│   └── requirements.txt
├── frontend/
│   ├── public/                  # Multi-size favicon.ico, PNGs & apple-touch-icon
│   ├── src/
│   │   ├── core/                # ThemeContext (9 themes), Hub, Learning Path Map, Quick Jump, Codex & Atlas shells
│   │   ├── factories/           # 34 React + Canvas + WebAudio + Tailwind workspaces
│   │   └── standalone/          # Offline portable single-file engine
│   └── package.json
├── docs/screenshots/            # README UI screenshots
├── .github/workflows/ci.yml     # GitHub Actions CI (pytest + TypeScript/Vite build)
├── .githooks/pre-push           # Secret & local-data guard
├── manage.ps1 / start.ps1       # Windows launcher, tray script & rebuild helper
└── start.sh                     # macOS/Linux launcher
```

Run the backend test suite and frontend build locally:
```bash
# Backend tests (55 tests)
cd backend
pytest -v

# Frontend typecheck & production build
cd ../frontend
npm run build
```

---

## Notice & License

CogWorks is an independent educational workspace and is not affiliated with, endorsed by, or sponsored by ISC2 (CISSP), Epic Games (Unreal Engine 5), or any textbook publisher.

Licensed under the [Apache License, Version 2.0](LICENSE).
