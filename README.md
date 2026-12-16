# CogWorks

[![Live Demo](https://img.shields.io/badge/Demo-Live_on_GitHub_Pages-4f46e5.svg)](https://dkokoska.github.io/cogworks/)
[![CI](https://github.com/dkokoska/cogworks/actions/workflows/ci.yml/badge.svg)](https://github.com/dkokoska/cogworks/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-3776AB.svg)](backend/requirements.txt)
[![React 18 + Vite](https://img.shields.io/badge/React-18-61DAFB.svg)](frontend/package.json)

**CogWorks (`v3.2.0`)** is a local-first interactive knowledge, writing, publishing, and mission studio suite built on **FastAPI**, **SQLite**, and **React + TypeScript + Tailwind CSS**. Sixty active workspaces — organized across **11 Forge** studios (*build, test & apply*), **2 Press** studios (*write, grade & publish* — **Inkwell Writing Studio** + **Scoop Publishing Studio**), **42 Lore** university disciplines (*explore & master core ideas*), and **5 Missions** (*deep-dive frontiers & exams* — **Target Deep Dive Zone**, **MCAT**, **CISSP**, **LSAT**, and **Chemistry PhD Quals** in a Deep Dives-first Hub with a balanced 4-up Exams & Certs row) — run keyless out of the box with zero cloud accounts, zero telemetry, dedicated **Pre-Med** (`socpub`, `molbio`, MCAT Mental Math / Bioethics MMI / Passage Generator & labeled Pre-Med Inkwell rubrics) and **Chemistry PhD** (`pchem`, `inorg`, `analyt`, Orgo PhysOrg, `chemqual` & labeled Chem PhD Inkwell rubrics) learning avenues, streamlined 3-column A→Z clickable Hub cards with **Chapter 0** hooks + **Jump-to-Studio** dropdown, **Unified Video Studio**, **Chapter 0 Codex onboarding**, redesigned **Formula & Graph Workbench**, unified **Play Strip + Lab Brief** onboarding, precision **Mental-Model Concept Popovers** (`<ConceptText>` across Codex, SRS flashcards, Feynman coach, Deep Dive dossiers & Inkwell Rhetoric Atlas) with 1-click cross-studio jumps, smart **Custom Deep Dive** Lore Lab linking & inline equation builders, **Multi-Lens Thinking Pipeline**, **Scoop Longform Book/EPUB 3 Finishing**, tablet/calm-UX ergonomics across Press, Forge & Missions, **60-studio offline shareable parity**, **9 switchable dark themes** inside a unified **Preferences** menu, and optional **Local Ollama (`gemma4:e4b`)** or **Gemini** AI coaching.

> **Try the Live Browser Demo:** Launch all 60 interactive studios directly in your browser at **[dkokoska.github.io/cogworks](https://dkokoska.github.io/cogworks/)** with zero setup (progress saved to `localStorage`; self-host locally below for SQLite persistence, Ollama/Gemini AI, Video Studio & full SymPy/RDKit engines).

---

## Press · Writing & Publishing (`2 Studios`)

| Studio | Focus | Works Out of the Box (Keyless) | AI & Multimodal Enhancements |
|---|---|---|---|
| **Inkwell Writing Studio** (`inkwell`) | Write & Grade | 18 built-in rubrics (K–12 / college plus clearly labeled **Pre-Med & Medical School** and **Chem PhD & Graduate Research** suites), batch queues, stylometric **AI Usage Odds**, local `.docx`/`.txt`/`.md` parsing, above-the-fold submissions archive with collapsible **Charts & Patterns** Insights drawer, clickable Rhetoric Atlas/Glossary concept popovers, score overrides, Canvas CSV/feedback exports & 1-click **Send to Scoop** | Multimodal PDF/photo OCR essay extraction, AI rubric grading, Dual-Judge calibration & targeted remediation plans |
| **Scoop Publishing Studio** (`scoop`) | Typeset & Publish | 3-tab Editorial Desk (**Stories**, **Add Content**, **Masthead**), **Sections & Facing-Spread Flatplan** (drag-to-section, lazy issue hydration & bulk `.docx`/`.md`/`.txt` chapter split), 1-click Inkwell essay pull + classroom header cleanup, **Insert Picture** & **Section Dividers**, Edition Media Tray, drag-and-drop & resizable preview boxes, Pre-Flight readiness check, Letter Sheet Proof, **2-up Booklet / Zine** duplex print, **Book Print HTML** (auto-TOC + recto/verso `@page :left`/`:right` gutters & running folios), zero-dependency **EPUB 3** export, Email-Safe HTML & Markdown exports | **AI Write from Headline**, **AI Managing Editor** (Headline Polish / Copy-Edit with Undo), **Draft Editor's Letter**, Gemini Nano Banana editorial artwork & masthead crests, and 1-click **Video Briefing** export |

---

## Missions · Deep Dives & Exams (`5 Studios` + 9 Live Frontier Dossiers)

| Mission | Focus | Works Out of the Box (Keyless) | Lore Hooks & AI Enhancements |
|---|---|---|---|
| **Target Deep Dive Zone** (`deepdive`) | Frontier Research · Living Dossiers | 9 built-in flagship dossiers (**Riemann Hypothesis**, **P vs NP**, **Protein Folding**, **QEC & Shor's Algorithm**, **Consciousness & IIT Φ**, **Origin of Life**, **Nuclear Fusion**, **AI Alignment & Mechanistic Interp**, **Biology of Aging**) with live SVG visualizers, 3-tier Depth Ladders (Intuition → College Math → Frontier) & slim 1-row dossier selector | Smart Lore Lab cross-linking (**Refresh Lore Links**), custom dossiers with optional source-note attachments & inline equation builder, Distill Drop & Frontier Coach |
| **MCAT Mastery Studio** (`mcat`) | Pre-Med · 472–528 Mission | 32-question AAMC-style simulator (CPBS, CARS, BBLS & PSBB) with strikethrough elimination, 3 interactive CARS highlight passages, **AAMC-style Passage Generator**, **MCAT Mental Math** (scientific notation, logs, pH & dilution speed drills), **Bioethics & MMI** scenario arena, Peptide Charge/`pI` & Titration Curve + 20 Amino Acids grid, Lineweaver–Burk kinetics & Poiseuille $r^4$ hemodynamics | Exact Play Lab & Codex chapter deep-links per question/equation, live **Lore Foundations & Prescription Queue**, **+ Linked Lore Shared SM-2** cards & Socratic MCAT Coach |
| **CISSP Mastery Studio** (`cissp`) | Security Leadership · Cert | 8-domain Rasch-adaptive CAT exam simulator (`700/1000` pass bar), Manager Lens executive dilemmas, Risk/BCP ROI & Bell-LaPadula / Biba / Clark-Wilson security model sandboxes | Bidirectional reverse badges from Networking, Cyber & Systems Codex chapters + Socratic CISO Coach |
| **LSAT Mastery Studio** (`lsat`) | Law & Reasoning · 120–180 | 18 post-2024 5-choice LR & RC questions with strikethrough elimination & trap diagnostics, 2 highlightable Comparative Jurisprudence & Causal Tort RC passages, Interactive Formal Conditional Contrapositive & Necessary Assumption Negation-Test labs | Exact Lore remediation links to Logic, Rhetoric, Law/History, Philosophy, CogPsych & Linguistics + 24 SM-2 cards & Socratic LSAT Coach |
| **Chemistry PhD Qualifying Exam** (`chemqual`) | Graduate · PhD Quals | 4-discipline cumulative & qualifying exam simulator (**Organic/PhysOrg**, **Physical**, **Inorganic/Organometallic**, **Analytical/Spectroscopy**), **Literature Critique & Total Synthesis Strategy** scenarios, **Oral Defense** blackboard sparring & 24 doctoral-level SM-2 cards | Deep-links into `orgo`, `pchem`, `inorg` & `analyt` Play Labs/Codex chapters + optional AI Oral Defense committee evaluation |

---

## Forge · Tools & Applied Craft (`11 Studios`)

| Studio | Group | Works Out of the Box (Keyless) | Optional AI Enhancements |
|---|---|---|---|
| **Source Distiller Studio** (`distiller`) | Tools & Study | Multi-file `.txt` / `.md` / `.docx` & image ingestion, Formula Lab extraction, one-click SM-2 card minting & Codex/Deep Dive handoffs | Local Ollama / Gemini PDF & multi-photo OCR + claim distillation |
| **Formula & Graph Workbench** (`mathlab`) | Tools & Study | Calm 1D starter (`x^3 - 3x`), compact tablet keypad, live parameter sliders, up to 4 multi-curve comparison curves with intersections, explicit `d/dx` & `integrate` calculus, 2D contour heatmaps + $-\nabla f$ vector fields, tabbed **Answer / Steps / Evaluate & Table** SymPy derivation, and saved worksheets | Local Ollama step narration ("Explain Locally") |
| **Decision & Argument Forge** (`decision`) | Tools & Study | 4-lens **Multi-Lens Thinking Pipeline** (*Systems Loops → Bias & Logic → Steelman & Pre-Mortem → Feynman 1-Pager*) with saved SQLite case studies, cross-studio handoffs & 1-click publish to **Scoop** & **Inkwell**, plus Bias Radar, Pre-Mortems & Bayesian EV matrix | On-demand per-lens AI refinement, red-teaming & assumption stress-testing |
| **Feynman Teach-Back Studio** (`feynman`) | Tools & Study | Teach-back staging across 4 audience personas (*Curious 12-Year-Old*, *Skeptical Engineer*, *Socratic Peer*, *Executive*), offline clarity heuristics & Lore jumps | AI jargon & hand-waving audit + Sparring Coach |
| **Game Design, Feel & UE5 Gameplay** (`gamedesign`) | Applied Craft | Playable 60fps Canvas platformer & combat dummy (Coyote Time, Jump Buffer, Hitstop, UE5 `CharacterMovement`), GAS stacking & Loot Pity RNG | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & AI Game Director Coach |
| **Game Engineering & UE5 Systems** (`gameeng`) | Applied Craft | Paintable BFS vs Dijkstra vs A\* NavMesh race, Stealth Guard FOV raycasts, PCG Caves/BSP/Perlin biomes & 60-tick netcode rollback simulator | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & AI Engine Architect Coach |
| **Kitchen & Flavor Chemistry** (`culinary`) | Applied Craft | Maillard vs caramelization pan heat-moisture-pH simulator, creamy mayo vs broken sauce emulsions & RDKit capsaicin/menthol/vanillin Flavor Explorer | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & Culinary Coach |
| **Writing, Rhetoric & Argument Lab** (`rhetoric`) | Applied Craft | 4-part Argument Assembler (Toulmin + Steelmanning), 3-pass Zinsser clarity cuts (>65% bloat trim) & Sentence Burstiness waveforms feeding Inkwell & Scoop | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & Rhetoric Coach |
| **Quantitative Finance & Accounting Mechanics** (`quantfin`) | Applied Craft | Live 3-Statement DCF Waterfall (NOPAT → UFCF → EV/Equity Bridge), Black–Scholes Option Payoff & Greeks ($\Delta, \Gamma, \nu, \Theta$) & Markowitz Efficient Frontier | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & Quant Coach |
| **Materials Science & Fluid/Aero Mechanics** (`matfluid`) | Applied Craft | Stress–Strain tensile curve across Steel, Titanium, CFRP & Borosilicate Glass, Airfoil Lift/Drag Polar & Stall ($\alpha > 14.5^\circ$) & Carnot/Brayton/Otto P–V engine cycles | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & Mechanics Coach |
| **Systems Design & Distributed Architecture** (`distsys`) | Applied Craft | 5-Node Raft Consensus & CAP split-brain simulator, Consistent Hash Ring + virtual node CV% balancer & Little's Law M/M/1 queueing tail backpressure bench | Full 6-Ch Codex, Play Labs, 24 SM-2 cards & Architect Coach |

---

## Lore · University Disciplines (`42 Factories`)

Every Lore factory opens on a **Chapter 0 Codex** editorial hero with custom domain SVG artwork, slimmed single-line studio chrome, and collapsible sidebar foundations, followed by **Ch. 1–6+ Codex** chapters with hover/tap **Mental-Model & Algorithm Concept Popovers** (with 1-click `Explore in <Studio> →` cross-studio jumps), **TTS Read-Aloud**, personal notes & reverse **High-Yield Mission** badges, a unified **Play Strip + Lab Brief** (`Start Here` routing & exact paired Codex chapter links) over **Interactive Play Labs**, focused **Proving Grounds** modes (*Flashcards / Quick Quiz / Written Challenge*), progress-tracked **Guided Labs**, **SM-2 Spaced Repetition**, and a sticky **Atlas & Saveable Socratic Coach**.

| Domain Wing | Active Factories | Interactive Play Labs & Capabilities |
|---|---|---|
| **Math** (`6`) | `algebra` · `calculus` · `linalg` · `probstats` · `diffeq` · `infotheory` | Ratio sliders & logarithmic pH/Richter scales, secant-to-tangent limits & Riemann sums + 2D gradient hills, matrix warps/eigenvectors/SVD, Bayes grids & Monte Carlo Galton boards, phase-plane vector portraits / SIR & Lotka–Volterra / Lorenz chaos, Shannon Entropy & Huffman trees / KL divergence / Hamming (7,4) self-repair |
| **CS & Cyber** (`5`) | `algorithms` · `comporg` · `systems` · `networking` · `cyber` | Big-O curves & DP memoization trees, CMOS FET $\alpha CV^2 f$ / 4-NAND XOR / 4-bit ripple ALU / 5-stage RISC pipeline forwarding, stack/heap pointers & CPU cache lines, TCP congestion/DNS/CIDR routing, TLS 1.3 handshake / JWT & hash crackers / OWASP patching & SOC triage |
| **AI Stack** (`3`) | `ml` · `llm` · `agents` | Gradient descent optimizers & bias–variance playground, BPE tokenization / self-attention heatmaps / KV-cache budgeting, hybrid RAG retrieval / prompt-injection defense & eval calibration |
| **Physics & Space** (`5`) | `physics` · `em` · `relativity` · `astro` · `quantum` | Projectiles/collisions/incline FBDs/waves/Carnot thermo + Ohm/Faraday basics, 2D Coulomb dipoles & Gauss flux / RC–RLC resonance / Snell TIR & thin films, Minkowski light cones & Twin Paradox / GPS $+38.7\ \mu\text{s/d}$ drift / Fe-56 & 17 Standard Model fields, Keplerian orbits & H–R star forge, 1D Schrödinger well / tunneling / 3D Bloch sphere / double-slit photons |
| **Chem & Bio** (`10`) | `genchem` · `orgo` · `pchem` · `inorg` · `analyt` · `biochem` · `cellbio` · `molbio` · `physiology` · `earthlife` | VSEPR 3D shapes & supercritical phase diagrams & live titration, RDKit molecule inspector + curved-arrow $S_N2/S_N1/E2/E1$ + **Physical Organic & Pericyclics** (`physorg-lab`: Hammett $\sigma/\rho$, KIE & Woodward–Hoffmann) + IR/$^1\text{H}$ NMR + retrosynthesis, Physical Chemistry quantum/stat-mech/thermo/kinetics explorers, Inorganic point-group symmetry + CFT/LFT $d$-orbital splitting + 18-electron organometallic catalytic cycles, Analytical 2D NMR/MS isotopic envelopes/Van Deemter chromatography/CV Randles–Ševčík & Grubbs/standard-addition stats, Michaelis–Menten & DNA→Protein mutations, cell membranes & bioenergetics, Molecular Genetics & Lab Methods (CRISPR, PCR/qPCR, Western blot, cloning & microbiology), Cardio PV loops / Poiseuille $r^4$ / Bohr $O_2$ shifts, Wright–Fisher drift & planetary climate |
| **Philosophy & Mind** (`6`) | `logic` · `neuro` · `cogpsych` · `philosophy` · `religion` · `systhink` | Truth tables / Simpson's Paradox / causal DAG colliders, Nernst ion batteries & Hodgkin–Huxley spikes / NMDA LTP / retinal edge circuits, Cowan 4-slot chunking / SM-2 forgetting curves / Prospect Theory biases, Reflective Equilibrium intuitions / Quinean belief-web shocks / Rawls' Veil & East–West Canons, 16-worldview matrix (incl. Stoicism, Secular Humanism, Effective Altruism & LDS) / lineage schisms & 0.1 Hz synchrony, Bathtub Delays & Bullwhip / Archetypes & CLD Loops / Second-Order Ripples & Meadows' 12 Leverage Points / Mental-Model Lattice + cross-studio weaving |
| **Society & Arts** (`7`) | `economics` · `finlit` · `geopolitics` · `lawhist` · `socpub` · `music` · `lingart` | Supply/demand ceilings, Tit-for-Tat equilibria & inflation compounding, Multi-Factor ROIC & Value-Trap screener / OHLCV S/R & SEC Form 4 cluster buys / position sizing & 30-yr fee drag, maritime chokepoint networks & imperial overstretch curves, Condorcet/Arrow voting paradoxes / Constitutional veto checks / Coase bargaining & 100-yr institutions, **Sociology, Behavior & Public Health** (`socpub`: 2×2 Epidemiology sensitivity/specificity & predictive value lab, social determinants & behavioral health), WebAudio 8-partial harmonic synth / Just vs 12-TET ratios / Euclidean polyrhythms, Acoustic IPA F1/F2 vowel trapezoid & Grimm's Law / hierarchical syntax parse trees / Gothic arch statics & 1-point perspective |

### Suite Platform Layer
- **Compact Hub & Preferences:** Streamlined top header with **Preferences** (9 dark themes, **AI Settings**, **Server Control**, and **Data & Backups**), distraction-free **Daily Spark** pill, alphabetical **Jump-to-Studio** dropdown, single-line `RECENT:` launcher, one-row Wing tabs (`Forge` *build & apply*, `Press` *write & publish*, `Lore` *learn & master*, `Missions` *deep dives & exams*), and calm 3-column A→Z clickable studio cards with **Chapter 0** curiosity hooks.
- **Unified Video Studio & Pop-Out PiP:** Pin YouTube study videos with timestamped bookmarks & SM-2 card minting, render **Narrated Chapter Explainers** (Gemini TTS + ffmpeg 1080p MP4 with live playback & chapter scrubbing), generate **Omni Visual Clips**, and pop out videos into an in-app Picture-in-Picture player.
- **Cross-Cutting Study Tools:** Code-split `Ctrl+K` **Quick Jump**, redesigned **Learning Path Map** (prerequisite DAG across all 60 workspaces with right inspector rail, sticky columns, auto-compact filtering & multi-stop **Guided Tracks** including **Pre-Med & Clinical Science** and **Chemistry PhD & Research** + slim Hub pinned track ribbon), **Concept Bridges Studio**, **Daily Spark** streaks, **Save/Restore Socratic Tutor Discussions**, and clickable math links into **Formula Lab**.
- **Bidirectional Mission ↔ Lore Hooks:** MCAT, CISSP, LSAT, and Chemistry PhD Quals drills deep-link directly to exact Lore Play Labs & Codex chapters; Lore chapters show clickable Mission badges (`⚡ MCAT`, `⚡ CISSP`, `⚡ LSAT`); and MCAT's Recall tab pools linked Lore SM-2 cards in one shared SQLite schedule.
- **Portable Offline Exports (`build-shareables.ps1`) & GitHub Pages Demo:** Standalone single-file HTML bundles (`exports/cogworks-suite-portable.html` + single-factory `*-portable.html` files), printable **Playbooks** (`exports/*-playbook.html`) with live progress snapshot export/import, and a code-split **GitHub Pages Live Demo** built via `npm run build:pages` & [deploy-pages.yml](.github/workflows/deploy-pages.yml).

---

## Screenshots Showcase

### 1. CogWorks Hub (`v3.2.0`) — 60 Workspaces Across Forge, Press, Lore & Missions
![CogWorks Hub showing compact top area, unified Preferences menu, Recent strip, and 60 workspaces across Forge, Press, Lore, and Missions](docs/screenshots/01-hub.png)

### 2. Scoop Publishing Studio (`Press`) — Sections, Flatplan & Book/EPUB 3 Finishing
![Scoop Publishing Studio showing Sections, Facing-Spread Flatplan ladder, Book Print TOC and Gutter controls, EPUB 3 export, and broadsheet preview](docs/screenshots/20-press-scoop.png)

### 3. Unified Video Studio — YouTube Study, Narrated Explainers & Visual Clips
![Unified Video Studio drawer showing Narrated Explainer player, interactive slides, Render MP4, Thumbnail PNG, and YouTube Upload Prep Kit](docs/screenshots/21-video-studio.png)

### 4. Systems Thinking & Mental Models (`Lore`) — Chapter 0 Codex Hero & Domain SVG Art
![Systems Thinking studio opening on Chapter 0 Codex with editorial hero SVG art, collapsible sidebar foundations, and Section 1 readable above the fold](docs/screenshots/22-systhink-codex.png)

### 5. Learning Path Map — Right Inspector Rail, Sticky Columns & Guided Tracks
![Learning Path Map showing prerequisite graph across Forge, Press, Lore, and Missions with sticky column headers and right inspector rail](docs/screenshots/23-learning-map.png)

### 6. Missions Wing — Frontier Deep Dives Default + Exams & Certs Tab
![Missions Wing defaulting to Frontier Deep Dives with Flagship and Custom filters, + Custom Deep Dive, and the Exams & Certs tab](docs/screenshots/11-missions-hub.png)

### 7. Financial Literacy & Equity Analysis — Multi-Factor Screener & Value-Trap Radar
![Financial Literacy Equity Screener scoring Value, Quality ROIC/FCF, Balance Sheet, and Momentum](docs/screenshots/16-finlit-screener.png)

### 8. Quantitative Finance Studio — 3-Statement DCF Valuation Waterfall
![Quantitative Finance Studio showing 5-year UFCF waterfall, Enterprise Value, and WACC rate shocks](docs/screenshots/17-quantfin-dcf.png)

### 9. Target Deep Dive Zone — Lawson Fusion Ignition & Plasma Confinement
![Target Deep Dive Zone interactive Lawson Triple Product and REBCO B^4 confinement lab](docs/screenshots/18-deepdive-fusion.png)

### 10. LSAT Mastery Studio — Contrapositive Chain & Negation-Test Arena
![LSAT Mastery Studio showing interactive Contrapositive Chains and Necessary Assumption Negation Test](docs/screenshots/19-lsat-studio.png)

### 11. MCAT Mastery Studio — Peptide Charge / pI Titration Curve & 20 Amino Acids
![MCAT Mastery Studio showing interactive Peptide Titration Curve, Henderson-Hasselbalch buffer, and 20 Amino Acids Cheat Grid](docs/screenshots/12-mcat-studio.png)

### 12. Relativity, Spacetime & Particle Physics — Minkowski Light Cones & Twin Paradox
![Relativity Studio showing interactive Minkowski spacetime diagram, simultaneity x-prime slice, and Twin Paradox turnaround](docs/screenshots/13-relativity-minkowski.png)

### 13. Global Philosophy — Reflective Equilibrium & Intuition Clash Matrix
![Global Philosophy Studio showing Trolley, Transplant, and Moral Framework Reflective Equilibrium Engine](docs/screenshots/14-philosophy-intuitions.png)

### 14. Comparative Religion & World Traditions — 16-Worldview Matrix & Ethical Dilemmas
![Comparative Religion Studio showing 16 worldviews, axial comparison axes, and dilemma analysis](docs/screenshots/15-religion-matrix.png)

### 15. Organic Chemistry — Curved-Arrow Mechanisms & Energy Profiles
![Organic Chemistry Reaction Lab showing SN2 Walden Inversion curved-arrow electron flow and energy barrier](docs/screenshots/05-orgo-workbench.png)

### 16. Formula & Graph Workbench — Calm 1D Starter, Live Sliders & Multi-Curve SymPy Solver
![Formula and Graph Workbench showing calm 1D starter, compact tablet keypad, live parameter sliders, multi-curve comparison, and tabbed SymPy derivation](docs/screenshots/09-mathlab-workbench.png)

---

## Quickstart

### Prerequisites
- **Python 3.11+**
- **Node.js 20+** and **npm**
- **ffmpeg** *(optional — required only for rendering Video Studio narrated explainer MP4s)*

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

Then open **http://127.0.0.1:8050/** in your browser. `cogworks.db` initializes automatically on first launch with all 60 workspaces seeded and checkpoints its SQLite WAL cleanly on startup/shutdown.

---

## Optional AI Settings (In-App **AI Settings**)

Every factory works offline without keys. In **AI Settings**, you can configure local or cloud model routing (`ollama`, `hybrid`, or `gemini`) — settings and keys remain strictly in your local SQLite database (`cogworks.db`) and are never committed:

| Setting | Default | Used For |
|---|---|---|
| `provider_mode` / `ollama_url` | `hybrid` · `http://127.0.0.1:11434` | Local LLM routing (default `gemma4:e4b`) for Socratic tutoring, rubric grading, Formula Lab explanations, Distiller OCR, Scoop copy-editing & Codex deep dives |
| `gemini_api_key` / `gemini_model` | Optional · `gemini-4-hydrogen` | Optional cloud reasoning, multimodal essay/PDF extraction, Gemini TTS explainer narration, Gemini Nano Banana Scoop illustrations & Omni visual clips |

---

## Architecture & Tests

```text
cogworks/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entrypoint, lifespan SQLite init & WAL checkpoint, SPA serving
│   │   ├── database.py          # SQLite WAL engine, migrations & checkpoint helper
│   │   ├── core/                # Modular registry_wings/, SM-2 SRS, SymPy math solver, Ollama/Gemini router, Video Studio & server control
│   │   └── factories/           # 60 isolated Forge, Press, Lore & Missions factory packages
│   ├── scripts/                 # build_shareables.py (Playbooks + standalone seed generator)
│   ├── tests/                   # 123 pytest unit & FastAPI integration tests
│   └── requirements.txt
├── frontend/
│   ├── public/                  # Multi-size favicon.ico, PNGs & apple-touch-icon
│   ├── scripts/                 # Zero-dependency Node + esbuild test runner
│   ├── src/
│   │   ├── core/                # ThemeContext, Hub, Learning Path Map, Video Studio, Mission Links, Quick Jump, Codex & Atlas
│   │   ├── factories/           # 60 lazy-loaded React + Canvas + SVG + WebAudio + Tailwind workspaces
│   │   └── standalone/          # Offline portable single-file engine
│   ├── tests/                   # Frontend unit tests (Scoop Pre-Flight, Rich Text & Flatplan + Play Lab Context & Concept Glossary)
│   └── package.json
├── docs/screenshots/            # README UI screenshots
├── .github/workflows/           # GitHub Actions CI (pytest + npm test + build) & GitHub Pages demo deploy
├── .githooks/pre-push           # Secret & local-data guard
├── manage.ps1 / start.ps1       # Windows launcher, tray script & rebuild helper
└── start.sh                     # macOS/Linux launcher
```

Run the backend test suite, frontend unit tests, and production build locally:
```bash
# Backend tests (123 tests)
cd backend
pytest -v

# Frontend unit tests (30 tests), production build & optional GitHub Pages demo build
cd ../frontend
npm test
npm run build
npm run build:pages
```

---

## Notice & License

CogWorks is an independent open-source educational workspace and is not affiliated with, endorsed by, or sponsored by AAMC (MCAT), LSAC (LSAT), ISC2 (CISSP), Epic Games (Unreal Engine 5), or any textbook publisher.

Licensed under the [Apache License, Version 2.0](LICENSE).
