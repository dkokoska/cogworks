# CogWorks

[![CI](https://github.com/dkokoska/cogworks/actions/workflows/ci.yml/badge.svg)](https://github.com/dkokoska/cogworks/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-3776AB.svg)](backend/requirements.txt)
[![React 18 + Vite](https://img.shields.io/badge/React-18-61DAFB.svg)](frontend/package.json)

**CogWorks (`v2.16.0`)** is a local-first interactive knowledge, craft, and mission studio suite built on **FastAPI**, **SQLite**, and **React + TypeScript + Tailwind CSS**. Fifty-two active workspaces — organized across **12 Forge** workspaces (applied tools, writing/teaching coaches & craft studios), **36 Lore** university disciplines (mathematics, CS/architecture, AI, physics, chemistry, biology, philosophy, religion, law/history, linguistics & financial literacy), and **4 Missions** (Target Deep Dives, **MCAT Mastery Studio**, **CISSP Mastery Studio**, and **LSAT Mastery Studio**) — run keyless out of the box with zero cloud accounts, zero telemetry, **1,150 SM-2 spaced-repetition cards**, **9 switchable dark themes**, and optional **Local Ollama (`gemma4:e4b`)** or **Gemini** AI coaching.

---

## Missions · Deep Dives, Exams & Certs (`4 Studios` + 9 Live Frontier Dossiers)

| Mission | Focus | Works Out of the Box (Keyless) | Lore Hooks & AI Enhancements |
|---|---|---|---|
| **Target Deep Dive Zone** (`deepdive`) | Frontier Research · Living Dossiers | 9 built-in flagship dossiers (**Riemann Hypothesis**, **P vs NP**, **Protein Folding**, **QEC & Shor's Algorithm**, **Consciousness & IIT Φ**, **Origin of Life**, **Nuclear Fusion**, **AI Alignment & Mechanistic Interp**, **Biology of Aging**) with live SVG visualizers & 3-tier Depth Ladders (Intuition → College Math → Frontier) | Automatic Lore cross-links, Custom topic dossiers, Distill Drop & Frontier Coach |
| **MCAT Mastery Studio** (`mcat`) | Pre-Med · 472–528 Mission | 32-question AAMC-style simulator (CPBS, CARS, BBLS & PSBB) with strikethrough elimination, 3 interactive CARS highlight passages, Peptide Charge/`pI` & Titration Curve + 20 Amino Acids grid, Lineweaver–Burk kinetics & Poiseuille $r^4$ hemodynamics | Exact Play Lab & Codex chapter deep-links per question/equation, live **Lore Foundations & Prescription Queue**, **+ Linked Lore Shared SM-2** cards & Socratic MCAT Coach |
| **CISSP Mastery Studio** (`cissp`) | Security Leadership · Cert | 8-domain Rasch-adaptive CAT exam simulator (`700/1000` pass bar), Manager Lens executive dilemmas, Risk/BCP ROI & Bell-LaPadula / Biba / Clark-Wilson security model sandboxes | Bidirectional reverse badges from Networking, Cyber & Systems Codex chapters + Socratic CISO Coach |
| **LSAT Mastery Studio** (`lsat`) | Law & Reasoning · 120–180 | 18 post-2024 5-choice LR & RC questions with strikethrough elimination & trap diagnostics, 2 highlightable Comparative Jurisprudence & Causal Tort RC passages, Interactive Formal Conditional Contrapositive & Necessary Assumption Negation-Test labs | Exact Lore remediation links to Logic, Rhetoric, Law/History, Philosophy, CogPsych & Linguistics + 24 SM-2 cards & Socratic LSAT Coach |

---

## Forge · Tools, Write/Teach & Applied Craft (`12 Studios`)

| Studio | Group | Works Out of the Box (Keyless) | Optional AI Enhancements |
|---|---|---|---|
| **Source Distiller Studio** (`distiller`) | Tools & Solvers | Multi-file `.txt` / `.md` / `.docx` & image ingestion, Formula Lab extraction, one-click SM-2 card minting & Codex/Deep Dive handoffs | Local Ollama / Gemini PDF & multi-photo OCR + claim distillation |
| **Formula & Graph Workbench** (`mathlab`) | Tools & Solvers | Live SymPy 1D curves/derivatives/extrema & 2D contour heatmaps + $-\nabla f$ vector fields, rule-by-rule symbolic derivation, variable evaluator & saved worksheets | Local Ollama step narration ("Explain Locally") |
| **Decision & Argument Forge** (`decision`) | Tools & Solvers | Structured decision cases, Steelman opposing views, Bias Radar, Pre-Mortems & Bayesian Expected-Value matrix | AI red-teaming & assumption stress-testing |
| **Feynman Teach-Back Studio** (`feynman`) | Write & Teach | Teach-back staging across 4 audience personas (*Curious 12-Year-Old*, *Skeptical Engineer*, *Socratic Peer*, *Executive*), offline clarity heuristics & Lore jumps | AI jargon & hand-waving audit + Sparring Coach |
| **Inkwell Writing Studio** (`inkwell`) | Write & Teach | 12 built-in K–12 / college traits & rubrics, statistical AI Usage Odds stylometrics, local `.docx`/`.txt`/`.md` parsing, score overrides & Canvas/feedback exports | Multimodal PDF/photo essay extraction, AI rubric grading, Dual-Judge calibration & lesson plans |
| **Game Design, Feel & UE5 Gameplay** (`gamedesign`) | Applied Craft | Playable 60fps Canvas platformer & combat dummy (Coyote Time, Jump Buffer, Hitstop, UE5 `CharacterMovement`), GAS stacking & Loot Pity RNG | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & AI Game Director Coach |
| **Game Engineering & UE5 Systems** (`gameeng`) | Applied Craft | Paintable BFS vs Dijkstra vs A\* NavMesh race, Stealth Guard FOV raycasts, PCG Caves/BSP/Perlin biomes & 60-tick netcode rollback simulator | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & AI Engine Architect Coach |
| **Kitchen & Flavor Chemistry** (`culinary`) | Applied Craft | Maillard vs caramelization pan heat-moisture-pH simulator, creamy mayo vs broken sauce emulsions & RDKit capsaicin/menthol/vanillin Flavor Explorer | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & Culinary Coach |
| **Writing, Rhetoric & Argument Lab** (`rhetoric`) | Applied Craft | 4-part Argument Assembler (Toulmin + Steelmanning), 3-pass Zinsser clarity cuts (>65% bloat trim) & Sentence Burstiness waveforms feeding Inkwell | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & Rhetoric Coach |
| **Quantitative Finance & Accounting Mechanics** (`quantfin`) | Applied Craft | Live 3-Statement DCF Waterfall (NOPAT → UFCF → EV/Equity Bridge), Black–Scholes Option Payoff & Greeks ($\Delta, \Gamma, \nu, \Theta$) & Markowitz Efficient Frontier | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & Quant Coach |
| **Materials Science & Fluid/Aero Mechanics** (`matfluid`) | Applied Craft | Stress–Strain tensile curve across Steel, Titanium, CFRP & Borosilicate Glass, Airfoil Lift/Drag Polar & Stall ($\alpha > 14.5^\circ$) & Carnot/Brayton/Otto P–V engine cycles | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & Mechanics Coach |
| **Systems Design & Distributed Architecture** (`distsys`) | Applied Craft | 5-Node Raft Consensus & CAP split-brain simulator, Consistent Hash Ring + virtual node CV% balancer & Little's Law M/M/1 queueing tail backpressure bench | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & Architect Coach |

---

## Lore · University Disciplines (`36 Factories`)

Every Lore factory shares a consistent structure: **Ch. 0–6+ Codex** chapters with hover/tap **Concept Popovers**, **TTS Read-Aloud**, personal notes & reverse **High-Yield Mission** badges, **Interactive Play Labs** (Canvas/WebAudio/RDKit/SymPy/SVG), **Guided Labs**, **Quizzes**, **Open-Ended Rubrics**, **SM-2 Spaced Repetition**, and an **Atlas & Saveable Socratic Coach**.

| Domain Wing | Active Factories | Interactive Play Labs & Capabilities |
|---|---|---|
| **Math** (`6`) | `algebra` · `calculus` · `linalg` · `probstats` · `diffeq` · `infotheory` | Ratio sliders & logarithmic pH/Richter scales, secant-to-tangent limits & Riemann sums + 2D gradient hills, matrix warps/eigenvectors/SVD, Bayes grids & Monte Carlo Galton boards, phase-plane vector portraits / SIR & Lotka–Volterra / Lorenz chaos, Shannon Entropy & Huffman trees / KL divergence / Hamming (7,4) self-repair |
| **CS & Cyber** (`5`) | `algorithms` · `comporg` · `systems` · `networking` · `cyber` | Big-O curves & DP memoization trees, CMOS FET $\alpha CV^2 f$ / 4-NAND XOR / 4-bit ripple ALU / 5-stage RISC pipeline forwarding, stack/heap pointers & CPU cache lines, TCP congestion/DNS/CIDR routing, TLS 1.3 handshake / JWT & hash crackers / OWASP patching & SOC triage |
| **AI Stack** (`3`) | `ml` · `llm` · `agents` | Gradient descent optimizers & bias–variance playground, BPE tokenization / self-attention heatmaps / KV-cache budgeting, hybrid RAG retrieval / prompt-injection defense & eval calibration |
| **Physics & Space** (`5`) | `physics` · `em` · `relativity` · `astro` · `quantum` | Projectiles/collisions/incline FBDs/waves/Carnot thermo + Ohm/Faraday basics, 2D Coulomb dipoles & Gauss flux / RC–RLC resonance / Snell TIR & thin films, Minkowski light cones & Twin Paradox / GPS $+38.7\ \mu\text{s/d}$ drift / Fe-56 & 17 Standard Model fields, Keplerian orbits & H–R star forge, 1D Schrödinger well / tunneling / 3D Bloch sphere / double-slit photons |
| **Chem & Bio** (`6`) | `genchem` · `orgo` · `cellbio` · `biochem` · `physiology` · `earthlife` | VSEPR 3D shapes & supercritical phase diagrams & live titration, RDKit molecule inspector + curved-arrow $S_N2/S_N1/E2/E1$ + IR/$^1\text{H}$ NMR + retrosynthesis, membrane osmosis & mitochondrial ATP turbines & Punnett crosses, Michaelis–Menten enzyme kinetics & DNA→Protein mutation bench & BBB scoring, Cardio PV loops / Poiseuille $r^4$ / Bohr $O_2$ shifts / nephron & immunity, Wright–Fisher drift / Hawk–Dove ESS / Yellowstone trophic cascade & Stefan–Boltzmann planetary climate |
| **Philosophy & Mind** (`5`) | `logic` · `neuro` · `cogpsych` · `philosophy` · `religion` | Truth tables / Simpson's Paradox / causal DAG colliders, Nernst ion batteries & Hodgkin–Huxley spikes / NMDA LTP / retinal edge circuits, Cowan 4-slot chunking / SM-2 forgetting curves / Prospect Theory biases, Reflective Equilibrium intuitions / Quinean belief-web shocks / Rawls' Veil & East–West Canons, 16-worldview matrix (incl. Stoicism, Secular Humanism, Effective Altruism & LDS) / lineage schisms & 0.1 Hz synchrony |
| **Society & Arts** (`6`) | `economics` · `finlit` · `geopolitics` · `lawhist` · `music` · `lingart` | Supply/demand ceilings, Tit-for-Tat equilibria & inflation compounding, Multi-Factor ROIC & Value-Trap screener / OHLCV S/R & SEC Form 4 cluster buys / position sizing & 30-yr fee drag, maritime chokepoint networks & imperial overstretch curves, Condorcet/Arrow voting paradoxes / Constitutional veto checks / Coase bargaining & 100-yr institutions, WebAudio 8-partial harmonic synth / Just vs 12-TET ratios / Euclidean polyrhythms, Acoustic IPA F1/F2 vowel trapezoid & Grimm's Law / hierarchical syntax parse trees / Gothic arch statics & 1-point perspective |

### Suite Platform Layer
- **Cross-Cutting Study Tools:** Code-split `Ctrl+K` **Quick Jump**, interactive **Learning Path Map** (prerequisite DAG across all 52 workspaces + multi-stop **Guided Tracks** including *MCAT Pre-Med Path* & *Applied Engineering & Valuation Craft*), **Concept Bridges Studio**, **Daily Spark** streaks, **Save/Restore Socratic Tutor Discussions**, clickable math links into **Formula Lab**, and **9 Dock-inspired Dark Themes**.
- **Bidirectional Mission ↔ Lore Hooks:** MCAT, CISSP, and LSAT drills deep-link directly to exact Lore Play Labs & Codex chapters; Lore chapters show clickable `⚡ MCAT`, `⚡ CISSP`, and `⚡ LSAT` badges; and MCAT's Recall tab pools linked Lore SM-2 cards in one shared SQLite schedule.
- **Portable Offline Exports (`build-shareables.ps1`):** One-click standalone single-file HTML bundles (`exports/cogworks-suite-portable.html` + single-factory `*-portable.html` files) and printable **Playbooks** (`exports/*-playbook.html`) with live progress snapshot export/import.

---

## Screenshots Showcase

### 1. CogWorks Hub (`v2.16.0`) — 52 Workspaces Across Forge, Lore & Missions
![CogWorks Hub showing v2.16.0 across 52 workspaces: 12 Forge, 36 Lore, and 4 Missions](docs/screenshots/01-hub.png)

### 2. Missions Wing — 9 Frontier Deep Dives, MCAT, CISSP & LSAT Mastery
![Missions Wing showing Target Deep Dive Zone, MCAT Mastery Studio, CISSP Mastery Studio, and LSAT Mastery Studio](docs/screenshots/11-missions-hub.png)

### 3. Financial Literacy & Equity Analysis — Multi-Factor Screener & Value-Trap Radar
![Financial Literacy Equity Screener scoring Value, Quality ROIC/FCF, Balance Sheet, and Momentum](docs/screenshots/16-finlit-screener.png)

### 4. Quantitative Finance Studio — 3-Statement DCF Valuation Waterfall
![Quantitative Finance Studio showing 5-year UFCF waterfall, Enterprise Value, and WACC rate shocks](docs/screenshots/17-quantfin-dcf.png)

### 5. Target Deep Dive Zone — Lawson Fusion Ignition & Plasma Confinement
![Target Deep Dive Zone interactive Lawson Triple Product and REBCO B^4 confinement lab](docs/screenshots/18-deepdive-fusion.png)

### 6. LSAT Mastery Studio — Contrapositive Chain & Negation-Test Arena
![LSAT Mastery Studio showing interactive Contrapositive Chains and Necessary Assumption Negation Test](docs/screenshots/19-lsat-studio.png)

### 7. MCAT Mastery Studio — Peptide Charge / pI Titration Curve & 20 Amino Acids
![MCAT Mastery Studio showing interactive Peptide Titration Curve, Henderson-Hasselbalch buffer, and 20 Amino Acids Cheat Grid](docs/screenshots/12-mcat-studio.png)

### 8. Relativity, Spacetime & Particle Physics — Minkowski Light Cones & Twin Paradox
![Relativity Studio showing interactive Minkowski spacetime diagram, simultaneity x-prime slice, and Twin Paradox turnaround](docs/screenshots/13-relativity-minkowski.png)

### 9. Global Philosophy — Reflective Equilibrium & Intuition Clash Matrix
![Global Philosophy Studio showing Trolley, Transplant, and Moral Framework Reflective Equilibrium Engine](docs/screenshots/14-philosophy-intuitions.png)

### 10. Comparative Religion & World Traditions — 16-Worldview Matrix & Ethical Dilemmas
![Comparative Religion Studio showing 16 worldviews, axial comparison axes, and dilemma analysis](docs/screenshots/15-religion-matrix.png)

### 11. Organic Chemistry — Curved-Arrow Mechanisms & Energy Profiles
![Organic Chemistry Reaction Lab showing SN2 Walden Inversion curved-arrow electron flow and energy barrier](docs/screenshots/05-orgo-workbench.png)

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

Then open **http://127.0.0.1:8050/** in your browser. `cogworks.db` initializes automatically on first launch with all 52 workspaces seeded and checkpoints its SQLite WAL cleanly on startup/shutdown.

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
│   │   └── factories/           # 52 isolated Forge, Lore & Missions factory packages
│   ├── scripts/                 # build_shareables.py (Playbooks + standalone seed generator)
│   ├── tests/                   # 80 pytest unit & FastAPI integration tests
│   └── requirements.txt
├── frontend/
│   ├── public/                  # Multi-size favicon.ico, PNGs & apple-touch-icon
│   ├── src/
│   │   ├── core/                # ThemeContext, Hub, Learning Path Map, Mission Links, Quick Jump, Codex & Atlas shells
│   │   ├── factories/           # 52 lazy-loaded React + Canvas + SVG + WebAudio + Tailwind workspaces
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
# Backend tests (80 tests)
cd backend
pytest -v

# Frontend typecheck & production build
cd ../frontend
npm run build
```

---

## Notice & License

CogWorks is an independent open-source educational workspace and is not affiliated with, endorsed by, or sponsored by AAMC (MCAT), LSAC (LSAT), ISC2 (CISSP), Epic Games (Unreal Engine 5), or any textbook publisher.

Licensed under the [Apache License, Version 2.0](LICENSE).
