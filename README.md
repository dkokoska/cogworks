# CogWorks

[![CI](https://github.com/dkokoska/cogworks/actions/workflows/ci.yml/badge.svg)](https://github.com/dkokoska/cogworks/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-3776AB.svg)](backend/requirements.txt)
[![React 18 + Vite](https://img.shields.io/badge/React-18-61DAFB.svg)](frontend/package.json)

**CogWorks (`v2.9.0`)** is a local-first interactive knowledge, craft, and mission studio suite built on **FastAPI**, **SQLite**, and **React + TypeScript + Tailwind CSS**. Thirty-nine active workspaces — organized across **9 Forge** workspaces (applied tools, writing/teaching coaches & craft studios), **27 Lore** university disciplines (mathematics, physics, electromagnetism, relativity, quantum, chemistry, biology, CS, AI, philosophy, religion & economics), and **3 Missions** (Target Deep Dives, **MCAT Mastery Studio**, and **CISSP Mastery Studio**) — run keyless out of the box with zero cloud accounts, zero telemetry, **838 SM-2 spaced-repetition cards**, **9 switchable dark themes**, and optional **Local Ollama (`gemma4:e4b`)** or **Gemini** AI coaching.

---

## Missions · Deep Dives, Exams & Certs (`3 Studios` + Live Dossiers)

| Mission | Focus | Works Out of the Box (Keyless) | Lore Hooks & AI Enhancements |
|---|---|---|---|
| **Target Deep Dive Zone** (`deepdive`) | Frontier Research · Living Dossiers | 4 flagship dossiers (**Riemann Hypothesis**, **P vs NP**, **Protein Folding & Energy Funnels**, **QEC & Shor's Algorithm**) launched directly from the Missions shelf with interactive visualizers & 3-tier Depth Ladders (Intuition → College Math → Frontier) | Automatic Lore cross-links, Custom topic dossiers, Distill Drop & Frontier Coach |
| **MCAT Mastery Studio** (`mcat`) | Pre-Med · 472–528 Mission | 32-question AAMC-style simulator (CPBS, CARS, BBLS & PSBB) with strikethrough elimination, 3 interactive CARS highlight passages, Peptide Charge/`pI` & Titration Curve + 20 Amino Acids grid, Lineweaver–Burk kinetics & Poiseuille $r^4$ hemodynamics | Exact Play Lab & Codex chapter deep-links per question/equation, live 10-studio **Lore Foundations & Prescription Queue**, **+ Linked Lore Shared SM-2** cards (`278+` pooled) & Socratic MCAT Coach |
| **CISSP Mastery Studio** (`cissp`) | Security Leadership · Cert | 8-domain Rasch-adaptive CAT exam simulator (`700/1000` pass bar), Manager Lens executive dilemmas, Risk/BCP ROI & Bell-LaPadula / Biba / Clark-Wilson security model sandboxes | Bidirectional reverse badges from Networking, Cyber & Systems Codex chapters + Socratic CISO Coach |

---

## Forge · Tools, Write/Teach & Applied Craft (`9 Studios`)

| Studio | Group | Works Out of the Box (Keyless) | Optional AI Enhancements |
|---|---|---|---|
| **Source Distiller Studio** (`distiller`) | Tools & Solvers | Multi-file `.txt` / `.md` / `.docx` & image ingestion, Formula Lab extraction, one-click SM-2 card minting & Codex/Deep Dive handoffs | Local Ollama / Gemini PDF & multi-photo OCR + claim distillation |
| **Formula & Graph Workbench** (`mathlab`) | Tools & Solvers | Live SymPy 1D curves/derivatives/extrema & 2D contour heatmaps + $-\nabla f$ vector fields, rule-by-rule symbolic derivation, variable evaluator & saved worksheets | Local Ollama step narration ("Explain Locally") |
| **Decision & Argument Forge** (`decision`) | Tools & Solvers | Structured decision cases, Steelman opposing views, Bias Radar, Pre-Mortems & Bayesian Expected-Value matrix | AI red-teaming & assumption stress-testing |
| **Feynman Teach-Back Studio** (`feynman`) | Write & Teach | Teach-back staging across 4 audience personas (*Curious 12-Year-Old*, *Skeptical Engineer*, *Socratic Peer*, *Executive*), offline clarity heuristics & Lore jumps | AI jargon & hand-waving audit + Sparring Coach |
| **Inkwell Writing Studio** (`inkwell`) | Write & Teach | 12 built-in K–12 / college traits & rubrics, statistical AI Usage Odds stylometrics, local `.docx`/`.txt`/`.md` parsing, score overrides & Canvas/feedback exports | Multimodal PDF/photo essay extraction, AI rubric grading, Dual-Judge calibration & lesson plans |
| **Game Design, Feel & UE5 Gameplay** (`gamedesign`) | Applied Craft | Playable 60fps Canvas platformer & combat dummy (Coyote Time, Jump Buffer, Hitstop, UE5 `CharacterMovement`), GAS stacking & Loot Pity RNG | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & AI Game Director Coach |
| **Game Engineering & UE5 Systems** (`gameeng`) | Applied Craft | Paintable BFS vs Dijkstra vs A\* NavMesh race, Stealth Guard FOV raycasts, PCG Caves/BSP/Perlin biomes & 60-tick netcode rollback simulator | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & AI Engine Architect Coach |
| **Kitchen & Flavor Chemistry** (`culinary`) | Applied Craft | Maillard vs caramelization pan heat-moisture-pH simulator, creamy mayo vs broken sauce emulsions & RDKit capsacin/menthol/vanillin Flavor Explorer | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & Culinary Coach |
| **Writing, Rhetoric & Argument Lab** (`rhetoric`) | Applied Craft | 4-part Argument Assembler (Toulmin + Steelmanning), 3-pass Zinsser clarity cuts (>65% bloat trim) & Sentence Burstiness waveforms feeding Inkwell | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & Rhetoric Coach |

---

## Lore · University Disciplines (`27 Factories`)

Every Lore factory shares a consistent structure: **Ch. 0–6+ Codex** chapters with hover/tap **Concept Popovers**, **TTS Read-Aloud**, personal notes & reverse **High-Yield Mission** badges, **Interactive Play Labs** (Canvas/WebAudio/RDKit/SymPy physics), **Guided Labs**, **Quizzes**, **Open-Ended Rubrics**, **SM-2 Spaced Repetition**, and an **Atlas & Saveable Socratic Coach**.

| Domain Wing | Active Factories | Interactive Play Labs & Capabilities |
|---|---|---|
| **Math** (`4`) | `algebra` · `calculus` · `linalg` · `probstats` | Ratio sliders & logarithmic pH/Richter scales, secant-to-tangent limits & Riemann sums + 2D gradient hills, matrix warps/eigenvectors/SVD, Bayes grids & Monte Carlo Galton boards |
| **CS & Cyber** (`4`) | `algorithms` · `systems` · `networking` · `cyber` | Big-O curves & DP memoization trees, stack/heap pointers & CPU cache lines, TCP congestion/DNS/CIDR routing, TLS 1.3 handshake / JWT & hash crackers / OWASP patching & SOC triage |
| **AI Stack** (`3`) | `ml` · `llm` · `agents` | Gradient descent optimizers & bias–variance playground, BPE tokenization / self-attention heatmaps / KV-cache budgeting, hybrid RAG retrieval / prompt-injection defense & eval calibration |
| **Physics & Space** (`5`) | `physics` · `em` · `relativity` · `astro` · `quantum` | Projectiles/collisions/incline FBDs/waves/Carnot thermo + Ohm/Faraday basics, 2D Coulomb dipoles & Gauss flux / RC–RLC resonance / Snell TIR & thin films, Minkowski light cones & Twin Paradox / GPS $+38.7\ \mu\text{s/d}$ drift / Fe-56 & 17 Standard Model fields, Keplerian orbits & H–R star forge, 1D Schrödinger well / tunneling / 3D Bloch sphere / double-slit photons |
| **Chem & Bio** (`4`) | `genchem` · `orgo` · `cellbio` · `biochem` | VSEPR 3D shapes & supercritical phase diagrams & live titration, RDKit molecule inspector + curved-arrow $S_N2/S_N1/E2/E1$ + IR/$^1\text{H}$ NMR + retrosynthesis, membrane osmosis & mitochondrial ATP turbines & Punnett crosses, Michaelis–Menten enzyme kinetics & DNA→Protein mutation bench & BBB scoring |
| **Philosophy & Mind** (`4`) | `logic` · `cogpsych` · `philosophy` · `religion` | Truth tables / Simpson's Paradox / causal DAG colliders, Cowan 4-slot chunking / SM-2 forgetting curves / Prospect Theory biases, Reflective Equilibrium intuitions (Trolley, Mary's Room, Chinese Room) / Quinean belief-web shocks / Rawls' Veil of Ignorance & East–West Canons, 16-worldview matrix (incl. Stoicism, Secular Humanism, Effective Altruism & LDS) / lineage schisms & 0.1 Hz synchrony |
| **Society & Arts** (`3`) | `economics` · `geopolitics` · `music` | Supply/demand ceilings, Tit-for-Tat equilibria & inflation compounding, maritime chokepoint networks & imperial overstretch curves, WebAudio 8-partial harmonic synth / Just vs 12-TET ratios / Euclidean polyrhythms |

### Suite Platform Layer
- **Cross-Cutting Study Tools:** Code-split `Ctrl+K` **Quick Jump**, interactive **Learning Path Map** (prerequisite DAG across all 39 workspaces + multi-stop **Guided Tracks** including the *MCAT Pre-Med Path*), **Concept Bridges Studio**, **Daily Spark** streaks, **Save/Restore Socratic Tutor Discussions**, clickable math links into **Formula Lab**, and **9 Dock-inspired Dark Themes**.
- **Bidirectional Mission ↔ Lore Hooks:** MCAT exam reviews and equation cards deep-link directly to exact Lore Play Labs & Codex chapters; Lore chapters show clickable `⚡ MCAT High-Yield` and `⚡ CISSP` badges; and MCAT's Recall tab pools linked Lore SM-2 cards in one shared SQLite schedule.
- **Portable Offline Exports (`build-shareables.ps1`):** One-click standalone single-file HTML bundles (`exports/cogworks-suite-portable.html` + single-factory `*-portable.html` files) and printable **Playbooks** (`exports/*-playbook.html`) with live progress snapshot export/import.

---

## Screenshots Showcase

### 1. CogWorks Hub (`v2.9.0`) — Forge, Lore & Missions Navigation
![CogWorks Hub showing Forge, Lore, Missions 3-wing bar, custom brass icon, and 9-swatch theme bar](docs/screenshots/01-hub.png)

### 2. Missions Wing — Frontier Deep Dives, MCAT Mastery & CISSP Readiness
![Missions Wing showing Target Deep Dive Zone, MCAT Mastery Studio, CISSP Mastery Studio, and clickable Frontier Deep Dive Dossiers](docs/screenshots/11-missions-hub.png)

### 3. MCAT Mastery Studio — Peptide Charge / pI Titration Curve & 20 Amino Acids
![MCAT Mastery Studio showing interactive Peptide Titration Curve, Henderson-Hasselbalch buffer, and 20 Amino Acids Cheat Grid](docs/screenshots/12-mcat-studio.png)

### 4. Relativity, Spacetime & Particle Physics — Minkowski Light Cones & Twin Paradox
![Relativity Studio showing interactive Minkowski spacetime diagram, simultaneity x-prime slice, and Twin Paradox turnaround](docs/screenshots/13-relativity-minkowski.png)

### 5. Global Philosophy — Reflective Equilibrium & Intuition Clash Matrix
![Global Philosophy Studio showing Trolley, Transplant, and Moral Framework Reflective Equilibrium Engine](docs/screenshots/14-philosophy-intuitions.png)

### 6. Comparative Religion & World Traditions — 16-Worldview Matrix & Ethical Dilemmas
![Comparative Religion Studio showing 16 worldviews, axial comparison axes, and dilemma analysis](docs/screenshots/15-religion-matrix.png)

### 7. Music Theory, Acoustics & Sound Synthesis — 8-Partial WebAudio Synth
![Music Theory Harmonic Synth Lab showing composite waveform and 8 harmonic partial sliders](docs/screenshots/02-music-synth.png)

### 8. Astronomy, Orbits & Astrophysics — Keplerian Equal-Areas Canvas
![Astronomy Kepler Orbit Canvas showing elliptical trajectory, swept area sector, orbital period, and escape velocity](docs/screenshots/03-astro-orbits.png)

### 9. Organic Chemistry — Curved-Arrow Mechanisms & Energy Profiles
![Organic Chemistry Reaction Lab showing SN2 Walden Inversion curved-arrow electron flow and energy barrier](docs/screenshots/05-orgo-workbench.png)

### 10. Quantum Mechanics — 1D Square Well & Barrier Tunneling
![Quantum Mechanics Waves and Tunneling lab showing eigenstate density and barrier transmission percentage](docs/screenshots/06-quantum-lab.png)

### 11. Target Deep Dive Zone — Living Frontier Dossier (Riemann Hypothesis)
![Target Deep Dive Zone showing The Riemann Hypothesis dossier, key bounds, and 3-Tier Depth Ladder](docs/screenshots/08-deepdive-riemann.png)

### 12. Formula & Graph Workbench — 2D Gradient Contours & SymPy Rules
![Formula and Graph Workbench showing 2D contour heatmap with gradient vectors and step-by-step SymPy derivation](docs/screenshots/09-mathlab-workbench.png)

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

Then open **http://127.0.0.1:8050/** in your browser. `cogworks.db` initializes automatically on first launch with all 39 workspaces seeded and checkpoints its SQLite WAL cleanly on startup/shutdown.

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
│   │   └── factories/           # 39 isolated Forge, Lore & Missions factory packages
│   ├── scripts/                 # build_shareables.py (Playbooks + standalone seed generator)
│   ├── tests/                   # 66 pytest unit & FastAPI integration tests
│   └── requirements.txt
├── frontend/
│   ├── public/                  # Multi-size favicon.ico, PNGs & apple-touch-icon
│   ├── src/
│   │   ├── core/                # ThemeContext, Hub, Learning Path Map, Mission Links, Quick Jump, Codex & Atlas shells
│   │   ├── factories/           # 39 lazy-loaded React + Canvas + WebAudio + Tailwind workspaces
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
# Backend tests (66 tests)
cd backend
pytest -v

# Frontend typecheck & production build
cd ../frontend
npm run build
```

---

## Notice & License

CogWorks is an independent open-source educational workspace and is not affiliated with, endorsed by, or sponsored by AAMC (MCAT), ISC2 (CISSP), Epic Games (Unreal Engine 5), or any textbook publisher.

Licensed under the [Apache License, Version 2.0](LICENSE).
