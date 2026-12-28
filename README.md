# CogWorks

[![Live App](https://img.shields.io/badge/Live-cogworks.live-06b6d4.svg)](https://cogworks.live/)
[![CI](https://github.com/dkokoska/cogworks/actions/workflows/ci.yml/badge.svg)](https://github.com/dkokoska/cogworks/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-3776AB.svg)](backend/requirements.txt)
[![React 18 + Vite](https://img.shields.io/badge/React-18-61DAFB.svg)](frontend/package.json)

**CogWorks (`v3.6.0`)** is a local-first interactive knowledge, writing, publishing, and mission studio suite built on **FastAPI**, **SQLite**, and **React + TypeScript + Tailwind CSS**. Seventy-five active workspaces span **64 Lore** university disciplines & applied craft studios (*learn & master*), **4 Forge** thinking & math workbenches (`distiller`, `mathlab`, `decision`, `feynman`), **2 Press** studios (*write, grade & publish* — **Inkwell** + **Scoop**), and **5 Missions** (**Target Deep Dive Zone**, **MCAT**, **CISSP**, **LSAT**, and **Chemistry PhD Quals**). Every studio runs **keyless out of the box** with zero cloud accounts and zero telemetry, with optional **Local Ollama** or **Gemini** coaching.

**What's New in `v3.6.0`:**
- **Learning & AI Core:** Toggleable **FSRS-5 DSR scheduler** (vs SM-2) with target retention slider, **cloze deletion** cards, **Anki `.apkg`/`.tsv`** import/export, inline Codex recall checks, **Mistake Replay Queue**, **SSE token streaming**, and **SQLite FTS5 + embedding RRF hybrid search** with clickable `[1]` citations in **Athena**.
- **Multimodal & Sandbox:** **S-Pen Vector Chalkboard** (pressure-aware `PointerEvent`, palm rejection, and optional Athena sketch critique), **Push-to-Talk voice sparring** & reply read-aloud, **2-Voice Audio Briefings**, and a lazy-loaded **Pyodide Python WASM Sandbox** inside STEM Codex headers.
- **Offline PWA, Publishing & Graph:** Upgraded **Offline Travel Mode** (`cogworks-shell-v2`) with queued SRS review sync, **Lab Snap → Scoop/Codex** + shareable lab URLs, **Scoop Typst (`.typ` / PDF)** export, clickable `[[wikilinks]]`, **Obsidian Markdown Vault ZIP** export, and **Personal Activity Pulse** in the Learning Map.

> **Dedicated Tracks & Platform:** Pre-Med (`socpub`, `molbio`, `pharma`, MCAT Mental Math/MMI/Passage Generator & labeled Pre-Med Inkwell rubrics), Chemistry PhD (`pchem`, `inorg`, `analyt`, Orgo PhysOrg, `chemqual` & Chem PhD rubrics), 12 Frontier Science & Applied Systems studios (`alife`, `signals`, `control`, `networks`, `bayesian`, `topology`, `qcomp`, `rlworld`, `zkcrypto`, `architecture`, `pharma`, `design`), Core Foundations (`geometry`, `coding`, `geoscience`), **Athena Socratic Coach** everywhere (with `Add to Unit` / `Grow Unit` Living Codex saving), **Unified Video Studio** (**7 curated packs · 45 talks** + Wide PiP side-by-side desk), **Proving Grounds `Show Me`** walkthroughs, **15 dark themes** with theme-aware frosted glass, **75-studio offline shareable parity**, and **Mobile PWA** polish.

> **Try It Live (`Local-first · Zero accounts · Keyless out of the box`):** Launch all 75 interactive studios directly in your browser at **[cogworks.live](https://cogworks.live/)** (with FSRS-5 spaced repetition, client-side full-text search, Obsidian Vault ZIP export, and optional **browser-only** BYOK Gemini for live Athena, Grow This Unit, Chalkboard Critique & Audio Briefings — never sent to a CogWorks server). GitHub Pages mirror: **[dkokoska.github.io/cogworks](https://dkokoska.github.io/cogworks/)**. Self-host locally below for **100% zero-cloud Local Ollama**, SQLite persistence, Video Studio MP4/ffmpeg, Typst PDF & Inkwell OCR.

---

## Press · Writing & Publishing (`2 Studios`)

| Studio | Focus | Works Out of the Box (Keyless) | AI & Multimodal Enhancements |
|---|---|---|---|
| **Inkwell Writing Studio** (`inkwell`) | Write & Grade | 18 built-in rubrics (K–12 / college plus clearly labeled **Pre-Med & Medical School** and **Chem PhD & Graduate Research** suites), **Teacher Review Queue**, inline **Batch** editing & **Annotated Essay** view, unified toolbar, stylometric **AI Usage Odds**, local `.docx`/`.txt`/`.md` parsing, above-the-fold submissions archive with collapsible **Charts & Patterns** Insights drawer, clickable Rhetoric Atlas/Glossary concept popovers, Canvas CSV/feedback exports & 1-click **Send to Scoop** | Multimodal PDF/photo OCR essay extraction, AI rubric grading, Dual-Judge calibration & targeted remediation plans |
| **Scoop Publishing Studio** (`scoop`) | Typeset & Publish | Unified 2-tier sticky Proof header & `Page Proof` / `Flatplan` switcher, **True Magazine Cover Mode** (Proof, Sheet, Flatplan cover dropCard & Print/Booklet) + **Pull Quote extractor**, draggable split-pane resizer, 3-tab Editorial Desk (**Stories**, **Add Content**, **Masthead**), expanded **Lineup**, **Sections & Facing-Spread Flatplan** (drag-and-drop across Spread Ladder, Page Proof, Lineup & Section pills + bulk `.docx`/`.md`/`.txt` chapter split), deterministic **Auto-Layout** with undo, per-story **1 / 2 / 3 Text Columns**, 1-click Inkwell essay pull + **Lab Snap → Scoop** intake + classroom header cleanup, **Insert Picture** & **Section Dividers**, Edition Media Tray, Pre-Flight readiness check, discrete US Letter Sheet Proof + ink-saver toggle, **2-up Booklet / Zine** duplex print, **Book Print HTML** (auto-TOC, pull-quote callouts & recto/verso `@page :left`/`:right` gutters), **Typst (`.typ` / PDF)** export, zero-dependency **EPUB 3** export, Email-Safe HTML & Markdown exports | Bottom-docked **AI Managing Editor** (Headline Polish / Copy-Edit with Undo), **AI Write from Headline**, **Draft Editor's Letter**, Gemini Nano Banana editorial artwork & masthead crests, and 1-click **Video Briefing** export |

---

## Missions · Deep Dives & Exams (`5 Studios` + 9 Live Frontier Dossiers)

| Mission | Focus | Works Out of the Box (Keyless) | Lore Hooks & AI Enhancements |
|---|---|---|---|
| **Target Deep Dive Zone** (`deepdive`) | Frontier Research · Living Dossiers | 9 built-in flagship dossiers (**Riemann Hypothesis**, **P vs NP**, **Protein Folding**, **QEC & Shor's Algorithm**, **Consciousness & IIT Φ**, **Origin of Life**, **Nuclear Fusion**, **AI Alignment & Mechanistic Interp**, **Biology of Aging**) with live SVG visualizers, 3-tier Depth Ladders (Intuition → College Math → Frontier) & slim 1-row dossier selector | URL drop intake, **SM-2 card minting**, smart Lore Lab cross-linking (**Refresh Lore Links**), focused creation view with optional source-note attachments & inline equation builder, Distill Drop & **Frontier Coach (Athena)** |
| **MCAT Mastery Studio** (`mcat`) | Pre-Med · 472–528 Mission | 32-question AAMC-style simulator (CPBS, CARS, BBLS & PSBB) with folder tabs, pacing timers, strikethrough elimination, 3 interactive CARS highlight passages, **AAMC-style Passage Generator**, **MCAT Mental Math**, **Bioethics & MMI**, Peptide Charge/`pI` & Titration Curve + 20 Amino Acids grid, Lineweaver–Burk kinetics & Poiseuille $r^4$ hemodynamics | Exact Play Lab & Codex chapter deep-links per question/equation, live **Lore Foundations & Prescription Queue**, **+ Linked Lore Shared SM-2** cards, Feynman review bridges & **Athena** MCAT Coach |
| **CISSP Mastery Studio** (`cissp`) | Security Leadership · Cert | 8-domain Rasch-adaptive CAT exam simulator (`700/1000` pass bar) with folder tabs, pacing timers, Manager Lens executive dilemmas, Risk/BCP ROI & Bell-LaPadula / Biba / Clark-Wilson security model sandboxes | Bidirectional reverse badges from Networking, Cyber & Systems Codex chapters, Feynman/SM-2 bridges & **Athena** CISO Coach |
| **LSAT Mastery Studio** (`lsat`) | Law & Reasoning · 120–180 | 18 post-2024 5-choice LR & RC questions with folder tabs, pacing timers, strikethrough elimination & trap diagnostics, 2 highlightable Comparative Jurisprudence & Causal Tort RC passages, Interactive Formal Conditional Contrapositive & Necessary Assumption Negation-Test labs | Exact Lore remediation links to Logic, Rhetoric, Law/History, Philosophy, CogPsych & Linguistics + 24 SM-2 cards, Feynman bridges & **Athena** LSAT Coach |
| **Chemistry PhD Qualifying Exam** (`chemqual`) | Graduate · PhD Quals | 4-discipline cumulative & qualifying exam simulator (**Organic/PhysOrg**, **Physical**, **Inorganic/Organometallic**, **Analytical/Spectroscopy**) with folder tabs, pacing timers, **Literature Critique & Total Synthesis Strategy** scenarios, **Oral Defense** blackboard sparring & 24 doctoral-level SM-2 cards | Deep-links into `orgo`, `pchem`, `inorg` & `analyt` Play Labs/Codex chapters + optional AI Oral Defense committee evaluation & **Athena** Coach |

---

## Forge · Thinking & Math Workbenches (`4 Studios`)

| Studio | Group | Works Out of the Box (Keyless) | Optional AI Enhancements |
|---|---|---|---|
| **Source Distiller Studio** (`distiller`) | Tools & Study | Multi-file `.txt` / `.md` / `.docx` & image ingestion, **URL intake**, study lenses, tabbed workspace, Formula Lab extraction, editable **SM-2 card minting** & full cross-studio Codex/Deep Dive handoffs | Local Ollama / Gemini PDF & multi-photo OCR + claim distillation |
| **Formula & Graph Workbench** (`mathlab`) | Tools & Study | Calm 1D starter (`x^3 - 3x`), 12 curated presets, **Tangent & Integral overlays**, mouse-wheel zoom, **animated parameter sliders**, full-state saved worksheets, up to 4 multi-curve comparison curves with intersections, explicit `d/dx` & `integrate` calculus, 2D contour heatmaps + $-\nabla f$ vector fields, tabbed **Answer / Steps / Evaluate & Table** SymPy derivation & Codex/SM-2/Feynman/Athena bridges | Local Ollama / **Athena** step narration ("Explain Locally") |
| **Decision & Argument Forge** (`decision`) | Tools & Study | Focused creation flow, editable cases & **Decision Journal**, persistent **Option A vs. B** 1-2-3 causal **Bayesian EV Lab** (posterior-synced scenarios, sensitivity thresholds & reversible vs. irreversible doors), plus 4-lens **Multi-Lens Thinking Pipeline**, Bias Radar, Pre-Mortems & 1-click publish to **Scoop** & **Inkwell** | On-demand per-lens AI refinement, red-teaming & **Athena** assumption stress-testing |
| **Feynman Teach-Back Studio** (`feynman`) | Tools & Study | **Persona Sparring** across 4 audiences (*Curious 12-Year-Old*, *Skeptical Engineer*, *Socratic Peer*, *Executive*), searchable **Clarity Log** with pass restore, offline clarity heuristics & SM-2/Codex/Inkwell bridges | AI jargon & hand-waving audit + **Athena** Sparring Coach |

---

## Lore · University Disciplines & Applied Craft (`64 Factories`)

Every Lore factory opens directly on **Explore Map** with an embedded **Unit 0** cover card (`Before You Begin` + `Start Unit`), clean **Unit 1–6+** cards without time clutter, and prominent cyan-slate folder tabs across **Codex** (starting on Unit 1 with hover/tap **Mental-Model & Algorithm Concept Popovers**, quiet Unit Hero **`Ask Athena`** + highlight-to-Athena, direct **`Add to Unit` / `Grow Unit`** saving from Athena, inline **recall checks**, **2-Voice Audio Briefings**, lazy **Pyodide Python WASM Sandbox** on STEM studios, **TTS Read-Aloud**, personal notes & reverse **High-Yield Mission** badges), unified **Play Strip + Lab Brief** with **Lab Snap**, shareable URLs & in-place **Athena** help over **Interactive Play Labs**, **Proving Grounds** (*Flashcards with **FSRS-5 / SM-2**, **cloze deletion**, & **Anki `.apkg`/`.tsv`** import/export, Quick Quiz, **Mistake Replay Queue**, & Written Challenge* with **`Show Me`** visual walkthrough modals & Lab/Codex/Athena links), **Guided Labs**, and **Atlas & Athena**.

| Domain Wing | Active Factories | Interactive Play Labs & Capabilities |
|---|---|---|
| **Math** (`9`) | `algebra` · `geometry` · `calculus` · `linalg` · `probstats` · `diffeq` · `infotheory` · `networks` · `topology` | Ratio sliders & logarithmic pH/Richter scales, **Visual Geometry, Trigonometry & Spatial Intuition** (`geometry`: paired Unit Circle + unrolled sine/cosine waves across ASTC quadrants & `tan(90°) = ∞`, Law of Cosines `c² = a² + b² − 2ab cos C` acute/right/obtuse hinge solver, polar conic sections `r = p/(1+e cos θ)` across `e=0..2.2`, and 3D Square–Cube `k²` vs `k³` wireframe rotation), secant-to-tangent limits & Riemann sums + 2D gradient hills, matrix warps/eigenvectors/SVD, Bayes grids & Monte Carlo Galton boards, phase-plane vector portraits / SIR & Lotka–Volterra / Lorenz chaos, Shannon Entropy & Huffman trees / KL divergence / Hamming (7,4) self-repair, **Network Science, Percolation & Synchronization** (`networks`: Small-World rewiring & Barabási–Albert targeted hub attacks, 2D site percolation spanning lattice $p_c \approx 0.593$ + SIR hub vaccination, live Kuramoto fireflies & 2D Ising $T_c \approx 2.269$ / Spectral PageRank), **Topology, Differential Geometry & Knot Theory** (`topology`: Euler $V - E + F = 2 - 2g$ & Gauss–Bonnet $\iint K\,dA = 2\pi\chi$ conservation across genus 0/1/2 & Möbius surfaces, Spherical $+90^\circ$ vs. Poincaré hyperbolic geodesic holonomy, Knot chirality & Reidemeister invariants via Jones $V_K(t)$, and GF(2) Vietoris–Rips Persistent Homology barcodes) |
| **CS & Cyber** (`8`) | `coding` · `algorithms` · `comporg` · `systems` · `networking` · `cyber` · `qcomp` · `zkcrypto` | **Programming Foundations & How Code Runs** (`coding`: line-by-line execution traces & `b = a` reference aliasing vs `.copy()`, LIFO Call Stack & memoized Fibonacci vs missing-base-case overflow, left-to-right short-circuit `&&`/`||` null guards & De Morgan flips, and contiguous $O(1)$ arrays vs $O(1)$ hash buckets), Big-O curves & DP memoization trees, CMOS FET $\alpha CV^2 f$ / 4-NAND XOR / 4-bit ripple ALU / 5-stage RISC pipeline forwarding, stack/heap pointers & CPU cache lines, TCP congestion/DNS/CIDR routing, TLS 1.3 handshake / JWT & hash crackers / OWASP patching & SOC triage, **Quantum Computing, Circuits & Error Correction** (`qcomp`: Bell & GHZ CNOT circuits + CHSH $2\sqrt{2}$ nonlocality, $O(\sqrt{N})$ Grover search & over-rotation traps, Shor 9-qubit stabilizer QEC thresholds, and BB84 photon key exchange vs. 11% Shor–Preskill QBER alarms), **Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices** (`zkcrypto`: Elliptic Curve ECDH mod 97 & cyclic −G wrap, Shamir mod-257 threshold sharing vs zero-leakage rival curves, 3-Coloring ZKP $(8/9)^R$ soundness amplification, and Orthogonal vs Skewed Babai CVP + Goldilocks LWE / ML-KEM noise) |
| **AI Stack** (`5`) | `ml` · `llm` · `agents` · `bayesian` · `rlworld` | Gradient descent optimizers & bias–variance playground, BPE tokenization / self-attention heatmaps / KV-cache budgeting, hybrid RAG retrieval / prompt-injection defense & eval calibration, **Active Inference, Bayesian MCMC & Causal Discovery** (`bayesian`: Random-Walk MH vs. symplectic Leapfrog HMC on banana posteriors, Judea Pearl `do(X)` DAG surgery & Berkson collider traps, Karl Friston Expected Free Energy T-Maze foraging & Thompson Sampling vs. UCB1 bandits), **Reinforcement Learning, Control Games & World Models** (`rlworld`: 5×5 Lava-Bridge Bellman Value Iteration under slip noise, 4×8 Cliff Walking off-policy Q-Learning vs. on-policy SARSA, AlphaZero PUCT trap refutation search, Latent Dreamer World Models & Goodhart inverted-U / KL-regularized RLHF alignment) |
| **Physics & Space** (`8`) | `physics` · `geoscience` · `em` · `relativity` · `astro` · `quantum` · `signals` · `control` | Projectiles/collisions/incline FBDs/waves/Carnot thermo + Ohm/Faraday basics, **Earth Science, Geology & Weather Systems** (`geoscience`: subduction trenches vs Himalayan collisions & basalt seafloor ridges, P/S wave arrival triangulation & 104° liquid outer-core shear shadows, Coriolis `2Ω sin φ` wind spin & wet `-6.5 °C/km` vs dry `+9.8 °C/km` mountain rain shadows, and `5.35 ln(CO₂/280)` + ice-albedo + AMOC thermohaline sinking), 2D Coulomb dipoles & Gauss flux / RC–RLC resonance / Snell TIR & thin films, Minkowski light cones & Twin Paradox / GPS $+38.7\ \mu\text{s/d}$ drift / Fe-56 & 17 Standard Model fields, Keplerian orbits & H–R star forge, 1D Schrödinger well / tunneling / 3D Bloch sphere / double-slit photons, **Signal Processing, DSP & Acoustics** (`signals`: live muted-by-default WebAudio Fourier Synth & rolling spectrogram waterfall, Nyquist aliasing & Hann/Blackman window leakage, draggable Z-Plane conjugate Pole–Zero biquad filter sculptor & paintable 2D FFT k-space denoising), **Control Theory, Cybernetics & Robotics** (`control`: 60fps PID rocket hover & inverted pendulum with wind gusts & anti-windup, s-plane Root Locus & transport delay stability margins, Kalman GPS+IMU fusion with ±2σ blackout tunnels & draggable 2-link IK / CARE LQR workbench) |
| **Chem & Bio** (`12`) | `genchem` · `orgo` · `pchem` · `inorg` · `analyt` · `biochem` · `cellbio` · `molbio` · `physiology` · `earthlife` · `alife` · `pharma` | VSEPR 3D shapes & supercritical phase diagrams & live titration, RDKit molecule inspector + curved-arrow $S_N2/S_N1/E2/E1$ + **Physical Organic & Pericyclics** (`physorg-lab`: Hammett $\sigma/\rho$, KIE & Woodward–Hoffmann) + IR/$^1\text{H}$ NMR + retrosynthesis, Physical Chemistry quantum/stat-mech/thermo/kinetics explorers, Inorganic point-group symmetry + CFT/LFT $d$-orbital splitting + 18-electron organometallic catalytic cycles, Analytical 2D NMR/MS isotopic envelopes/Van Deemter chromatography/CV Randles–Ševčík & Grubbs/standard-addition stats, Michaelis–Menten & DNA→Protein mutations, cell membranes & bioenergetics, Molecular Genetics & Lab Methods (CRISPR, PCR/qPCR, Western blot, cloning & microbiology), Cardio PV loops / Poiseuille $r^4$ / Bohr $O_2$ shifts, Wright–Fisher drift & planetary climate, **Artificial Life, Morphogenesis & Emergence** (`alife`: Conway B3/S23 + Continuous Lenia Orbium solitons, Gray–Scott Turing mitosis & zebra stripes, Levin bioelectric planarian 2-head memory & Novelty Search evolution + Video Studio Frontier Talks companions), **Pharmacology, Dosing & Immunology** (`pharma`: 72h ADME sawtooth PK & renal clearance scaling vs 2.0x loading boluses, Hill $\text{EC}_{50}$ competitive shifts vs irreversible $E_{\max}$ caps & partial agonists, naive vs vaccinated IgG memory ODEs, and MIC/MPC Mutant Selection Windows & Dual Combo cure) |
| **Philosophy & Mind** (`6`) | `logic` · `neuro` · `cogpsych` · `philosophy` · `religion` · `systhink` | Truth tables / Simpson's Paradox / causal DAG colliders, Nernst ion batteries & Hodgkin–Huxley spikes / NMDA LTP / retinal edge circuits, Cowan 4-slot chunking / SM-2 forgetting curves / Prospect Theory biases, Reflective Equilibrium intuitions / Quinean belief-web shocks / Rawls' Veil & East–West Canons, 16-worldview matrix (incl. Stoicism, Secular Humanism, Effective Altruism & LDS) / lineage schisms & 0.1 Hz synchrony, Bathtub Delays & Bullwhip / Archetypes & CLD Loops / Second-Order Ripples & Meadows' 12 Leverage Points / Mental-Model Lattice + cross-studio weaving |
| **Society & Arts** (`8`) | `economics` · `finlit` · `geopolitics` · `lawhist` · `socpub` · `music` · `lingart` · `design` | Supply/demand ceilings, Tit-for-Tat equilibria & inflation compounding, Multi-Factor ROIC & Value-Trap screener / OHLCV S/R & SEC Form 4 cluster buys / position sizing & 30-yr fee drag, maritime chokepoint networks & imperial overstretch curves, Condorcet/Arrow voting paradoxes / Constitutional veto checks / Coase bargaining & 100-yr institutions, **Sociology, Behavior & Public Health** (`socpub`: 2×2 Epidemiology sensitivity/specificity & predictive value lab, social determinants & behavioral health), WebAudio 8-partial harmonic synth / Just vs 12-TET ratios / Euclidean polyrhythms, Acoustic IPA F1/F2 vowel trapezoid & Grimm's Law / hierarchical syntax parse trees / Gothic arch statics & 1-point perspective, **Visual Design, Typography & Color Science** (`design`: OKLCH vs HSL 12-hue perceptual brightness & WCAG AA/AAA dark/light checker, modular 8px typographic scale & 45–75 ch reading measure, Gestalt outer-gap clustering & <20% pop-out salience, and thin-lens 85mm f/1.4 bokeh vs 24mm f/11 hyperfocal DoF) |
| **Applied Craft** (`8`) | `gamedesign` · `gameeng` · `culinary` · `rhetoric` · `quantfin` · `matfluid` · `distsys` · `architecture` | Playable 60fps Canvas platformer & combat dummy (Coyote Time, Hitstop, UE5 `CharacterMovement`), paintable BFS/Dijkstra/A\* NavMesh race + Stealth FOV & 60-tick netcode rollback, Maillard/emulsion pan simulator & RDKit flavor explorer, 4-part Argument Assembler + Zinsser clarity cuts, 3-statement DCF waterfall + Black–Scholes Greeks & Markowitz frontier, Stress–Strain tensile curves + Airfoil Lift/Drag polars & Carnot/Brayton/Otto cycles, 5-node Raft Consensus + Consistent Hash Ring & Little's Law M/M/1 queueing, **Architecture, Structures & Urban Systems** (`architecture`: 11-bar 2D Warren Truss Method of Joints statics solver, Braess's Paradox Wardrop traffic equilibrium & Pigouvian tolls, 73°/27° solstice Passive Solar overhang thermal flywheels, and Taipei 101 Seismic Tuned Mass Dampers & base isolation) |

### Suite Platform Layer
- **Compact Hub & Preferences:** Streamlined **CogWorks Curiosity Factory** header with **Preferences** (15 dark themes including Catppuccin Mocha, Rosé Pine, Dracula Violet, Solarized Abyss, Copper Study & Everforest Moss, plus **AI Settings**, **Server Control**, and **Data & Backups**), distraction-free **Daily Spark** pill, alphabetical **Jump-to-Studio** dropdown, single-line `RECENT:` launcher, prominent **Lore-first** wing folder tabs (`Lore` *learn & master*, `Forge` *build & apply*, `Press` *write & publish*, `Missions` *deep dives & exams*), and calm 3-column A→Z clickable studio cards with **Unit 0** curiosity hooks.
- **Theme-Aware Frosted Glass UI:** Shared `15–65%` opacity slider & 1-click **Solid** toggle (`blur(22px) saturate(145%)`) synced across **Athena**, **Video Studio**, **`Ctrl+K` Quick Jump**, **Daily Spark**, **Concept Bridges**, **Proving Grounds `Show Me`**, **AI Settings**, and **Server Control**, adapting cleanly across all 15 dark themes.
- **Athena Socratic Coach & Living Codex Growth:** Global **Athena** slide-over drawer (`Hints` / `Direct` modes), highlight-to-Athena text selection layer, Concept Bridges, `Ctrl+K` **`Ask Athena`** command row, Daily Spark **`Ask Athena`**, Play Lab / Codex section coaching, and 1-click **`Add to Unit`** / **`Grow Unit (Distill Chat)`** saving directly into Living Codex units.
- **Unified Video Studio, Frontier Picks & Wide PiP Desk:** Opt-in **7-Pack Curated Frontier Catalog** (`45` verified non-commercial talks across Michael Levin, Curt Jaimungal, 3Blue1Brown, Artem Kirsanov, Santa Fe Institute, Andrej Karpathy, Nick Lane & more), pin YouTube study videos with timestamped bookmarks, SM-2 card minting & real Codex unit routing, render **Narrated Chapter Explainers** (Gemini TTS + ffmpeg 1080p MP4 with storyboard slide reorder/delete), generate **Omni Visual Clips**, browse with unified search/kind/studio filters + Feynman bridge, and pop out videos into a theater-sized Picture-in-Picture player (`Compact`/`Wide` up to `960px`, bottom-left docking alongside the open Athena drawer).
- **Cross-Cutting Study Tools:** Code-split `Ctrl+K` **Quick Jump**, redesigned **Learning Path Map** (prerequisite DAG across all 75 workspaces with right inspector rail, sticky columns, auto-compact filtering & multi-stop **Guided Tracks** including **Planetary Core -> Plate Tectonics, Storms & Climate Systems**, **Programming Foundations -> Algorithms & Systems Memory**, **Visual Geometry, Unit Circle Trig & Spatial Intuition**, **Perceptual Color, Typography Grids & Camera Optics**, **Molecular Medicine, PK/PD Dosing, Immunity & AMR**, **Structural Physics, Passive Envelopes & Resilient Cities**, **Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices**, **Reinforcement Learning, Optimal Control & AI Alignment**, **Quantum Circuits, Algorithms & Post-Quantum Crypto**, **Curved Spaces, Topological Invariants & Knot Theory**, **Bayesian Minds, Causal Surgery & Active Inference**, **Complex Networks & Phase Transitions**, **Cybernetics, Control & Robotics**, **Waves, Transforms & DSP**, **Frontier Living Systems & Emergence**, **Pre-Med & Clinical Science** and **Chemistry PhD & Research** + slim Hub pinned track ribbon), **Concept Bridges Studio**, **Daily Spark** streaks, **Save/Restore Socratic Tutor Discussions**, and clickable math links into **Formula Lab**.
- **Bidirectional Mission ↔ Lore Hooks:** MCAT, CISSP, LSAT, and Chemistry PhD Quals drills deep-link directly to exact Lore Play Labs & Codex chapters; Lore chapters show clickable Mission badges (`⚡ MCAT`, `⚡ CISSP`, `⚡ LSAT`); and MCAT's Recall tab pools linked Lore SM-2 cards in one shared SQLite schedule.
- **Portable Offline Exports (`build-shareables.sh` / `build-shareables.ps1`) & GitHub Pages Demo:** Standalone single-file HTML bundles (`exports/cogworks-suite-portable.html` + single-factory `*-portable.html` files), printable **Playbooks** (`exports/*-playbook.html`) with live progress snapshot export/import, and a code-split **GitHub Pages Live Demo** built via `npm run build:pages` & [deploy-pages.yml](.github/workflows/deploy-pages.yml).

---

## Screenshots Showcase

### 1. CogWorks Curiosity Factory Hub (`v3.6.0`) — 75 Workspaces Across Lore, Forge, Press & Missions
![CogWorks Curiosity Factory Hub v3.6.0 showing compact top area, Preferences tab, Lore-first wing tabs, and 75 workspaces across Lore, Forge, Press, and Missions](docs/screenshots/01-hub.png)

### 2. S-Pen Vector Chalkboard (`v3.6.0`) — Pressure-Aware Sketching & Athena Critique
![S-Pen Vector Chalkboard modal with palm rejection, grid overlay, pressure-sensitive parabola sketch, and Critique Sketch with Athena button](docs/screenshots/24-chalkboard-spen.png)

### 3. Athena Socratic Coach (`v3.6.0`) — Hybrid Search Library Toggle, Voice & Sketch
![Athena slide-over drawer over Algorithms & Data Structures Codex with Library hybrid search toggle active, microphone voice input, and Sketch trigger](docs/screenshots/25-athena-hybrid-search.png)

### 4. Python WASM Sandbox (`v3.6.0`) — Client-Side Pyodide Over STEM Codex
![Python Sandbox WebAssembly modal running client-side Pyodide over a STEM Codex unit with curated examples and Ask Athena](docs/screenshots/26-python-sandbox-codex.png)

### 5. Preferences (`v3.6.0`) — FSRS-5 Scheduler, Obsidian Vault Export & Offline Queue
![Preferences tab showing 15 dark themes, frosted glass opacity slider, FSRS-5 vs SM-2 memory scheduler with retention slider, Obsidian Vault ZIP export, and Sync Offline Queue](docs/screenshots/27-preferences-fsrs-vault.png)

### 6. Scoop Publishing Studio (`Press`) — Split-Pane Newsroom, Auto-Layout, Flatplan & Print Craft
![Scoop Publishing Studio showing unified 2-tier sticky Proof header, expanded Lineup, Story Editor, and Live Page Proof of The Meridian Review](docs/screenshots/20-press-scoop.png)

### 7. Unified Video Studio — YouTube Study, Narrated Explainers & Visual Clips
![Unified Video Studio drawer showing Narrated Explainer player, interactive slides, Render MP4, Thumbnail PNG, and YouTube Upload Prep Kit](docs/screenshots/21-video-studio.png)

### 8. Systems Thinking & Mental Models (`Lore`) — Explore Map Entry & Unit 0 Cover Card
![Systems Thinking studio opening on Explore Map with embedded Unit 0 cover card, cyan-slate folder tabs, and clean Unit 1–6 cards](docs/screenshots/22-systhink-codex.png)

### 9. Learning Path Map — Right Inspector Rail, Sticky Columns & Guided Tracks
![Learning Path Map showing prerequisite graph across Forge, Press, Lore, and Missions with sticky column headers and right inspector rail](docs/screenshots/23-learning-map.png)

### 10. Missions Wing — Frontier Deep Dives Default + Exams & Certs Tab
![Missions Wing defaulting to Frontier Deep Dives with Flagship and Custom filters, + Custom Deep Dive, and the Exams & Certs tab](docs/screenshots/11-missions-hub.png)

### 11. Financial Literacy & Equity Analysis — Multi-Factor Screener & Value-Trap Radar
![Financial Literacy Equity Screener scoring Value, Quality ROIC/FCF, Balance Sheet, and Momentum](docs/screenshots/16-finlit-screener.png)

### 12. Quantitative Finance Studio — 3-Statement DCF Valuation Waterfall
![Quantitative Finance Studio showing 5-year UFCF waterfall, Enterprise Value, and WACC rate shocks](docs/screenshots/17-quantfin-dcf.png)

### 13. Target Deep Dive Zone — Lawson Fusion Ignition & Plasma Confinement
![Target Deep Dive Zone interactive Lawson Triple Product and REBCO B^4 confinement lab](docs/screenshots/18-deepdive-fusion.png)

### 14. LSAT Mastery Studio — Contrapositive Chain & Negation-Test Arena
![LSAT Mastery Studio showing interactive Contrapositive Chains and Necessary Assumption Negation Test](docs/screenshots/19-lsat-studio.png)

### 15. MCAT Mastery Studio — Peptide Charge / pI Titration Curve & 20 Amino Acids
![MCAT Mastery Studio showing interactive Peptide Titration Curve, Henderson-Hasselbalch buffer, and 20 Amino Acids Cheat Grid](docs/screenshots/12-mcat-studio.png)

### 16. Relativity, Spacetime & Particle Physics — Minkowski Light Cones & Twin Paradox
![Relativity Studio showing interactive Minkowski spacetime diagram, simultaneity x-prime slice, and Twin Paradox turnaround](docs/screenshots/13-relativity-minkowski.png)

### 17. Global Philosophy — Reflective Equilibrium & Intuition Clash Matrix
![Global Philosophy Studio showing Trolley, Transplant, and Moral Framework Reflective Equilibrium Engine](docs/screenshots/14-philosophy-intuitions.png)

### 18. Comparative Religion & World Traditions — 16-Worldview Matrix & Ethical Dilemmas
![Comparative Religion Studio showing 16 worldviews, axial comparison axes, and dilemma analysis](docs/screenshots/15-religion-matrix.png)

### 19. Organic Chemistry — Curved-Arrow Mechanisms & Energy Profiles
![Organic Chemistry Reaction Lab showing SN2 Walden Inversion curved-arrow electron flow and energy barrier](docs/screenshots/05-orgo-workbench.png)

### 20. Formula & Graph Workbench — Calm 1D Starter, Live Sliders & Multi-Curve SymPy Solver
![Formula and Graph Workbench showing calm 1D starter, compact tablet keypad, live parameter sliders, multi-curve comparison, and tabbed SymPy derivation](docs/screenshots/09-mathlab-workbench.png)

---

## Quickstart

### Prerequisites
- **Python 3.11+**
- **Node.js 20+** and **npm**
- **ffmpeg** *(optional — bundled automatically via `imageio-ffmpeg` in `backend/.venv` for Video Studio MP4 rendering)*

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
./start.sh
```

Or install as a persistent Linux **systemd** service (port `8001`):
```bash
./deploy/install-cogworks.sh
```

Generate standalone offline HTML bundles & printable playbooks into `exports/` with:
```bash
./build-shareables.sh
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
uvicorn app.main:app --host 0.0.0.0 --port 8001
```

Then open **http://127.0.0.1:8001/** on Linux (or **http://127.0.0.1:8050/** with the Windows scripts). `cogworks.db` initializes automatically on first launch with all 75 workspaces seeded and checkpoints its SQLite WAL cleanly on startup/shutdown.

### Linux / Ubuntu Deployment & Migration Notes
- **Systemd & Port `8001`:** `./deploy/install-cogworks.sh` installs Uvicorn on `0.0.0.0:8001` with `Restart=always`, proxy-header forwarding, startup healthcheck, and a daily backup timer. Both `./start.sh` and `frontend/vite.config.ts` default to `8001` on Linux (`8050` on Windows, overridable via `PORT` / `COGWORKS_PORT`). In-app **Server Control** automatically detects systemd (`INVOCATION_ID`), streams live `journalctl -u cogworks.service` logs, and supports **Restart Server** and **Rebuild UI & Restart** via clean `SIGTERM` handoff (stopping remains CLI-only via `sudo systemctl stop cogworks.service`).
- **Automated Online Backups:** `./deploy/backup-cogworks.sh` (scheduled daily at `03:15` via `cogworks-backup.timer`) creates a WAL-safe compressed SQLite snapshot verified with `PRAGMA integrity_check` (`chmod 600`, 14 kept by default) plus an `rsync` media mirror in `~/backups/cogworks`.
- **Reverse-Proxy & HTTPS PWA Support:** `cogworks.service` enables `--proxy-headers` (`127.0.0.1,::1`) and `backend/app/main.py` allows `https://`, private-LAN, and `*.ts.net` origins so an external proxy (such as Atlas/Tailscale Serve or Caddy) can front `http://127.0.0.1:8001` cleanly for tablet/phone PWA installability. Tailscale Serve configuration is managed externally (not by CogWorks).
- **Migrating `cogworks.db` & `backend/media/` from Windows:**
  - Stop CogWorks cleanly before copying so SQLite checkpoints its WAL back into `backend/cogworks.db`.
  - Normalize NTFS/SMB directory permissions on Linux: `chmod 755 backend/media backend/media/*` (copies from Windows often arrive as `0707`).
  - Update `ollama_url` in **Preferences → AI Engine & Athena Routing** if moving from a remote Windows host — an existing `app_settings.ollama_url` row takes precedence over the systemd `OLLAMA_URL` environment variable (fresh databases seed `OLLAMA_URL` automatically).
- **Fonts, FFmpeg & Shareables on Ubuntu:**
  - Video Studio uses bundled `imageio-ffmpeg` out of the box and falls back across `DejaVu`, `Liberation`, `Noto`, and `FreeSans` TrueType fonts. Installing `fonts-dejavu-core` (`sudo apt install -y fonts-dejavu-core`) is recommended on minimal Ubuntu servers for broader math and Greek glyph coverage on rendered explainer slides.
  - Use `./build-shareables.sh` on Linux/macOS (parity with `build-shareables.ps1` on Windows).
  - Run `git config core.hooksPath .githooks` to enable the executable `.githooks/pre-push` secret and local-data guard.

---

## Optional AI Settings (In-App **AI Engine & Athena Routing**)

Every factory works offline without keys. In **AI Engine & Athena Routing**, you can configure local or cloud model routing (`ollama`, `hybrid`, or `gemini`) — settings and keys remain strictly in your local SQLite database (`cogworks.db`) and are never committed:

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
│   │   ├── core/                # Modular registry_wings/, FSRS-5 & SM-2 SRS, FTS5 hybrid search, Anki & Obsidian Vault exports, SymPy math solver, Ollama/Gemini router, Video Studio & server control
│   │   └── factories/           # 75 isolated Forge, Press, Lore & Missions factory packages
│   ├── scripts/                 # build_shareables.py (Playbooks + standalone seed generator)
│   ├── tests/                   # 168 pytest unit & FastAPI integration tests
│   └── requirements.txt
├── frontend/
│   ├── public/                  # Multi-size favicon.ico, PNGs & apple-touch-icon
│   ├── scripts/                 # Zero-dependency Node + esbuild test runner
│   ├── src/
│   │   ├── core/                # ThemeContext, Hub, Learning Path Map, Video Studio, Mission Links, Quick Jump, Codex & Atlas
│   │   ├── factories/           # 75 lazy-loaded React + Canvas + SVG + WebAudio + Tailwind workspaces
│   │   └── standalone/          # Offline portable single-file engine
│   ├── tests/                   # 159 frontend unit tests (FSRS/Cloze, Multimodal/Chalkboard/Pyodide, Offline Travel/Wikilinks, Athena, Frosted Glass, Show Me, Video Studio, Scoop & Concept Glossary)
│   └── package.json
├── deploy/                      # Linux systemd units, daily backup timer & installer (port 8001)
├── docs/screenshots/            # README UI screenshots
├── .github/workflows/           # GitHub Actions CI (pytest + npm test + build) & GitHub Pages demo deploy
├── .githooks/pre-push           # Secret & local-data guard
├── build-shareables.sh / .ps1   # Offline HTML bundle & playbook exporters
├── manage.ps1 / start.ps1       # Windows launcher, tray script & rebuild helper
└── start.sh                     # macOS/Linux launcher (default port 8001)
```

Run the backend test suite, frontend unit tests, and production build locally:
```bash
# Backend tests (168 tests)
cd backend
pytest -v

# Frontend unit tests (159 tests), production build & optional GitHub Pages demo build
cd ../frontend
npm test
npm run build
npm run build:pages
```

---

## Notice & License

CogWorks is an independent open-source educational workspace and is not affiliated with, endorsed by, or sponsored by AAMC (MCAT), LSAC (LSAT), ISC2 (CISSP), Epic Games (Unreal Engine 5), or any textbook publisher.

Licensed under the [Apache License, Version 2.0](LICENSE).
