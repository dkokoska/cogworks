import { MAP_EDGES } from "./curriculumGraph";

export interface CuratedBridgeSide {
  heading: string;
  detail: string;
  tab: string;
}

export interface CuratedBridge {
  id: string;
  factoryA: string;
  factoryB: string;
  title: string;
  tagline: string;
  sharedPattern: string;
  sharedFormula: string;
  inA: CuratedBridgeSide;
  inB: CuratedBridgeSide;
  thoughtExperiment: string;
}

export const CURATED_BRIDGES: CuratedBridge[] = [
  {
    id: "music-quantum",
    factoryA: "music",
    factoryB: "quantum",
    title: "Standing Waves & Quantized Harmonics",
    tagline: "Guitar overtones and electron orbitals obey the same boundary-condition quantization.",
    sharedPattern:
      "Whenever a wave is pinned inside boundaries (a fixed string or an atomic potential well), only integer numbers of half-wavelengths survive destructive interference. Nature discretizes energy levels and musical pitches for the exact same wave reason.",
    sharedFormula: "$f_n = n \\cdot \\frac{v}{2L}$",
    inA: {
      heading: "Integer Overtones on Plucked Strings",
      detail: "Mix fundamental + 2f, 3f, 4f harmonics to transform hollow clarinet pipes into bright bowed strings.",
      tab: "wave-lab",
    },
    inB: {
      heading: "Discrete Wavefunctions & Tunneling Wells",
      detail: "Inspect stationary probability lobes where confined quanta only settle into integer energy modes.",
      tab: "double-slit",
    },
    thoughtExperiment: "Why can't a confined guitar string—or a bound atomic electron—hold an n = 1.5 fractional mode cleanly?",
  },
  {
    id: "linalg-gameeng",
    factoryA: "linalg",
    factoryB: "gameeng",
    title: "Dot Products Power Stealth Cones & Lighting",
    tagline: "One inner-product operation drives guard vision cones, surface reflections, and collision normals.",
    sharedPattern:
      "The dot product turns geometric angle into a single fast multiply-add scalar without heavy trig calls. Any real-time engine checking whether a player stands inside a guard's 60° FOV or bounces off a ramp uses this exact projection.",
    sharedFormula: "$\\mathbf{a} \\cdot \\mathbf{b} = \\|\\mathbf{a}\\|\\|\\mathbf{b}\\|\\cos(\\theta)$",
    inA: {
      heading: "Orthogonal Projections & Cosine Lens",
      detail: "Drag two vectors to watch dot cosines swing smoothly from +1 aligned to 0 perpendicular to -1 opposite.",
      tab: "dot-lab",
    },
    inB: {
      heading: "Spatial Pruning & Guard Sightlines",
      detail: "Pair spatial quadtree queries with forward-vector dot thresholds running thousands of times per frame.",
      tab: "quadtree-lab",
    },
    thoughtExperiment: "How does checking `dot(guardForward, toPlayer) > 0.5` save CPU compared to calling `acos()` every tick?",
  },
  {
    id: "linalg-llm",
    factoryA: "linalg",
    factoryB: "llm",
    title: "Attention Is Cosine Similarity in High Dimensions",
    tagline: "Self-attention asks every token 'whose vector aligns with mine?' via scaled matrix dot products.",
    sharedPattern:
      "Transformers project every word token into Query and Key vectors and take batched dot products across the context window. Scaling by $1/\\sqrt{d_k}$ keeps dot-product variance steady so softmax probabilities don't collapse.",
    sharedFormula: "$\\text{score} = \\frac{Q K^T}{\\sqrt{d_k}}$",
    inA: {
      heading: "Matrix Warps & Embedding Cosine",
      detail: "Compare raw vector alignment against orthogonal subspaces and rank reduction.",
      tab: "dot-lab",
    },
    inB: {
      heading: "BPE Subwords & Attention KV Cache",
      detail: "Trace how subword tokens turn into dense vectors and cache their Key/Value projections across turns.",
      tab: "bpe-lab",
    },
    thoughtExperiment: "What happens to attention weights if embedding dimension $d_k$ grows 16× without dividing by $\\sqrt{d_k}$?",
  },
  {
    id: "physics-culinary",
    factoryA: "physics",
    factoryB: "culinary",
    title: "Fourier Heat Diffusion & the 100°C Steam Stall",
    tagline: "Searing a crispy Maillard steak is pure thermal diffusivity racing against evaporative phase change.",
    sharedPattern:
      "Heat flows from hot pan to cold center proportionally to thermal gradient, while liquid water pins surface temperature near 100°C via latent heat of vaporization until dried out enough for >140°C Maillard browning.",
    sharedFormula: "$\\frac{\\partial T}{\\partial t} = \\alpha \\frac{\\partial^2 T}{\\partial x^2}$",
    inA: {
      heading: "1D Fourier Heat Conduction Race",
      detail: "Race Copper vs Cast Iron vs Wood thermal waves and inspect why conductivity beats heat capacity for fast pulses.",
      tab: "thermo-lab",
    },
    inB: {
      heading: "2D Steak Sear & Carryover Rest",
      detail: "Flip frequently to keep moisture at bay, cross the Maillard threshold, and watch core temp climb during rest.",
      tab: "steak-lab",
    },
    thoughtExperiment: "Why does flipping a steak every 30 seconds cook the edge band more evenly than flipping once?",
  },
  {
    id: "algorithms-music",
    factoryA: "algorithms",
    factoryB: "music",
    title: "Euclid's GCD Algorithm Generates World Polyrhythms",
    tagline: "A 2,300-year-old integer division trick independently invents Cuban Tresillo and West African Bembé grooves.",
    sharedPattern:
      "Distributing $k$ beats as evenly as possible across $n$ time slots follows Bjorklund's binary-remainder folding—mathematically identical to Euclid's greatest-common-divisor steps.",
    sharedFormula: "$E(k, n) \\iff \\gcd(k, n)$",
    inA: {
      heading: "Recursive Reduction & Asymptotic Splitting",
      detail: "Inspect how repeated halving and modular remainders compress problem trees cleanly.",
      tab: "bigo-lab",
    },
    inB: {
      heading: "Dual-Ring Euclidean Polyrhythm Wheel",
      detail: "Dial $E(3, 8)$ Tresillo, $E(5, 8)$ Cinquillo, and $E(7, 12)$ grooves and hear maximal evenness lock in.",
      tab: "rhythm-lab",
    },
    thoughtExperiment: "Why does $E(3, 8)$ feel syncopated (`3 + 3 + 2`) even though Euclid's algorithm spreads the hits as symmetrically as possible?",
  },
  {
    id: "probstats-quantum",
    factoryA: "probstats",
    factoryB: "quantum",
    title: "Wave Amplitudes Square Into Observable Probabilities",
    tagline: "Quantum mechanics swaps additive probabilities for complex amplitudes whose squared modulus yields Born odds.",
    sharedPattern:
      "Classical random walks sum probabilities ($p_1 + p_2$), so events can never cancel out. Quantum states add complex amplitudes ($\\psi_1 + \\psi_2$) before squaring, letting positive and negative paths interfere destructively to zero.",
    sharedFormula: "$P(x) = |\\psi_1(x) + \\psi_2(x)|^2$",
    inA: {
      heading: "Bayesian Likelihoods & Sampling Distributions",
      detail: "Explore how rare priors, sample histograms, and independent random draws converge statistically.",
      tab: "bayes-lab",
    },
    inB: {
      heading: "Single-Photon Interference Histograms",
      detail: "Fire individual photons and watch bright/dark interference fringes emerge strictly from Born-rule squaring.",
      tab: "double-slit",
    },
    thoughtExperiment: "If opening a second slit adds a new path for photons to travel, how can certain screen spots suddenly receive ZERO photons?",
  },
  {
    id: "economics-geopolitics",
    factoryA: "economics",
    factoryB: "geopolitics",
    title: "Deterrence, Commitment & Iterated Prisoners' Dilemmas",
    tagline: "Superpower crises, trade tariffs, and multiplayer auctions all live inside repeated game payoffs.",
    sharedPattern:
      "In a one-shot Prisoner's Dilemma, mutual defection dominates; in repeated games where shadow-of-the-future holds and retaliation is swift yet forgiving (Tit-for-Tat), stable cooperation becomes rational.",
    sharedFormula: "$EV = p \\cdot V - (1 - p) \\cdot C$",
    inA: {
      heading: "Iterated Prisoner's Dilemma Tournament",
      detail: "Pit Tit-for-Tat against Always Defect and Grudger across 1–40 rounds to see when trust wins.",
      tab: "gametheory-lab",
    },
    inB: {
      heading: "Security Dilemma & Crisis Off-Ramps",
      detail: "Contrast 1914 rigid mobilization cascades against 1962 backchannel signaling and credible redlines.",
      tab: "deterrence-lab",
    },
    thoughtExperiment: "How does having a quiet 'off-ramp' change a rational adversary's expected value compared to cornering them completely?",
  },
  {
    id: "cogpsych-gamedesign",
    factoryA: "cogpsych",
    factoryB: "gamedesign",
    title: "Flow Channels, 4-Slot Chunking & Game Feel",
    tagline: "Great level designers quietly engineer working-memory chunk limits and dopamine pacing loops.",
    sharedPattern:
      "Human working memory tops out around ~4 chunks at once. Great games introduce one mechanic, reinforce it via crisp immediate feedback (hitstop, coyote time), then rhythmically alternate challenge peaks with calm recovery beats.",
    sharedFormula: "$\\text{Active Load} \\le 4 \\pm 1\\text{ chunks}$",
    inA: {
      heading: "4-Slot Chunking & Attention Residue",
      detail: "Test how grouping 12 raw items into 3 coherent schemas unlocks mastery without mental overload.",
      tab: "chunking-lab",
    },
    inB: {
      heading: "Level Flow & Pacing Curve Sketcher",
      detail: "Paint 12 encounter beats to keep players right inside Csikszentmihalyi's boredom-vs-anxiety Flow Channel.",
      tab: "pacing-lab",
    },
    thoughtExperiment: "Why do back-to-back high-intensity boss fights actually make players feel LESS excited than a sawtooth tension curve?",
  },
  {
    id: "calculus-astro",
    factoryA: "calculus",
    factoryB: "astro",
    title: "Inverse-Square Orbits & Gravitational Slingshots",
    tagline: "Integrating $1/r^2$ gravitational pull turns instantaneous tangents into Kepler ellipses and escape speeds.",
    sharedPattern:
      "Gravity pulls radially inward proportionally to $1/r^2$, while angular momentum $L = r \\times p$ stays conserved. As a spacecraft drops closer to perihelion, potential energy trades cleanly for kinetic tangent speed.",
    sharedFormula: "$F = \\frac{G M m}{r^2}$",
    inA: {
      heading: "Secant -> Tangent Derivatives & Accumulators",
      detail: "Zoom in on smooth curves to watch instantaneous velocity vectors lock onto tangent slopes.",
      tab: "slope-lab",
    },
    inB: {
      heading: "Kepler Ellipses & Escape Velocity",
      detail: "Sweep orbital eccentricity e from 0 to parabolic escape and watch Kepler's equal-area sweep accelerate.",
      tab: "orbit-lab",
    },
    thoughtExperiment: "Why does multiplying circular orbital speed by just $\\sqrt{2}$ (~41.4% faster) guarantee a spacecraft escapes gravity forever?",
  },
  {
    id: "orgo-biochem",
    factoryA: "orgo",
    factoryB: "biochem",
    title: "3D Chirality & Lock-and-Key Receptor Binding",
    tagline: "Mirror-image molecules share identical atoms yet trigger completely different smells, enzymes, and drugs.",
    sharedPattern:
      "Tetrahedral sp3 stereocenters orient functional groups asymmetrically in 3D space. When a chiral drug meets a chiral amino-acid protein pocket, favorable hydrogen bonds and hydrophobic packing diverge sharply between (R) and (S).",
    sharedFormula: "$\\Delta G = \\Delta H - T \\Delta S$",
    inA: {
      heading: "Stereocenters, R/S & Retrosynthesis",
      detail: "Build target skeletons and observe how SN2 backside attack cleanly inverts 3D tetrahedral geometry.",
      tab: "retro-lab",
    },
    inB: {
      heading: "Hydrophobic Protein Pocket Folding",
      detail: "Mutate polar and nonpolar residues to invert protein tertiary folding inside water vs. lipid bilayers.",
      tab: "fold-lab",
    },
    thoughtExperiment: "If two enantiomers have identical boiling points and dipole moments, how can your nose still tell spearmint from caraway apart?",
  },
  {
    id: "systems-llm",
    factoryA: "systems",
    factoryB: "llm",
    title: "64-Byte Cache Lines & GPU SRAM Tiling",
    tagline: "Modern AI inference speed is bottlenecked less by FLOPs than by contiguous memory bandwidth.",
    sharedPattern:
      "CPUs fetch memory in 64-byte cache lines and GPUs tile attention matrices inside fast on-chip SRAM. Jumping across scattered pointers starves arithmetic units regardless of how fast your processor clock ticks.",
    sharedFormula: "$t_{\\text{mem}} = \\frac{\\text{Bytes Loaded}}{\\text{Bandwidth}}$",
    inA: {
      heading: "AoS vs SoA Cache-Line Locality Race",
      detail: "Watch sequential memory sweeps outperform random heap pointer-chasing by an order of magnitude.",
      tab: "cache-lab",
    },
    inB: {
      heading: "KV-Cache Memory & Inference Budgets",
      detail: "Inspect how cached Key/Value tensors saturate memory bandwidth as batch size and context grow.",
      tab: "bpe-lab",
    },
    thoughtExperiment: "Why does quantizing weights from FP16 to INT4 often double token generation speed even if tensor cores run the same instructions?",
  },
  {
    id: "logic-cyber",
    factoryA: "logic",
    factoryB: "cyber",
    title: "Boolean Invariants, Contrapositives & Zero-Trust",
    tagline: "Every airtight firewall rule, auth check, and fail-closed policy rests on propositional equivalence.",
    sharedPattern:
      "Security bugs happen when engineers verify the converse ('valid header -> allow') instead of the contrapositive ('if signature invalid -> MUST reject'). Formal logic guarantees invariants hold across adversarial edge inputs.",
    sharedFormula: "$(P \\Rightarrow Q) \\iff (\\neg Q \\Rightarrow \\neg P)$",
    inA: {
      heading: "Truth Tables & Contrapositive Equivalence",
      detail: "Prove $(P \\to Q) \\equiv (\\neg Q \\to \\neg P)$ across every truth row and inspect De Morgan duals.",
      tab: "truth-lab",
    },
    inB: {
      heading: "Live Packet Filtering & Firewall Rules",
      detail: "Write allow/deny predicates that stop SYN floods and SSH probes without blocking legitimate HTTPS traffic.",
      tab: "packet-lab",
    },
    thoughtExperiment: "How does trusting `alg: none` in a JWT violate the logical contrapositive of signature verification?",
  },
  {
    id: "religion-music",
    factoryA: "religion",
    factoryB: "music",
    title: "Kuramoto Chant Synchrony & Vedic Pitch Parity",
    tagline: "Sacred chants optimize vocal resonance, collective phase-locking, and 3,000-year oral error-correction.",
    sharedPattern:
      "Acoustic phase coupling pulls individual voices into high Kuramoto order R while tonal chanting at ~6 breaths/min entrains the 0.1 Hz vagal baroreflex; meanwhile Vedic Svara pitch accents lock syllabic memorization checksums.",
    sharedFormula: "$R = \\left|\\frac{1}{N}\\sum_{j=1}^N e^{i\\theta_j}\\right|$",
    inA: {
      heading: "Kuramoto Rituals & 0.1 Hz Resonance",
      detail: "Tune mutual coupling K and breath cadence to watch 24 oscillators synchronize and DMN chatter fade.",
      tab: "mindtech-lab",
    },
    inB: {
      heading: "Euclidean Polyrhythms & Acoustic Overtones",
      detail: "Inspect integer harmonic series and feel how rhythmic regularity anchors collective entrainment.",
      tab: "rhythm-lab",
    },
    thoughtExperiment: "Why did Catholic Gregorian rosaries, Yoga mantras, and Sufi Dhikr independently settle near 6 breaths per minute?",
  },
  {
    id: "religion-economics",
    factoryA: "religion",
    factoryB: "economics",
    title: "Costly Signaling, Free-Riders & Debt Jubilees",
    tagline: "Why hard-to-fake dietary/ritual rules outlast frictionless communes 4-to-1 and curb inequality spirals.",
    sharedPattern:
      "Mutual-aid societies collapse under opportunistic free-riders unless membership carries observable sunk costs (CREDs). Paired with Shemittah debt resets, Zakāt wealth taxes, and Sikh Langar open kitchens, rituals encode durable macroeconomic game equilibrium.",
    sharedFormula: "$E_{\\text{net}} = B_{\\text{coop}} - C_{\\text{signal}}$",
    inA: {
      heading: "Free-Rider Screening & CREDs Arena",
      detail: "Drop ritual cost to 15 to watch communal trust collapse, then restore equilibrium above 65.",
      tab: "mindtech-lab",
    },
    inB: {
      heading: "Iterated Prisoner's Dilemma Tournament",
      detail: "See how repeated-game shadow-of-the-future strategies turn mutual restraint into dominant payoffs.",
      tab: "gametheory-lab",
    },
    thoughtExperiment: "If a modern mutual-aid co-op wants high solidarity without religious dogma, what non-trivial costly signal can still screen out opportunists?",
  },
  {
    id: "religion-logic",
    factoryA: "religion",
    factoryB: "logic",
    title: "Aquinas vs. Nāgārjuna & Four-Cornered Tetralemma",
    tagline: "Classical theology hinges on formal modal necessity vs. Catuṣkoṭi negation of self-essence.",
    sharedPattern:
      "Eastern and Western philosophers clash over explicit formal axioms: Aquinas distinguishes hierarchical sustaining causes requiring Necessary Being, while Nāgārjuna applies a 4-valued filter (P, ~P, Both, Neither) proving self-existent essence blocks causal change.",
    sharedFormula: "$\\neg P \\land \\neg(\\neg P) \\land \\neg(P \\land \\neg P) \\land \\neg(\\neg(P \\lor \\neg P))$",
    inA: {
      heading: "Dialectical Thinkers Arena",
      detail: "Pit Aquinas, Nāgārjuna, Maimonides, and David Hume directly against one another across 6 dilemmas.",
      tab: "framework-lab",
    },
    inB: {
      heading: "Propositional Truth Tables & Contrapositives",
      detail: "Audit classical two-valued inference rules before contrasting non-classical Catuṣkoṭi filters.",
      tab: "truth-lab",
    },
    thoughtExperiment: "Why does denying Nāgārjuna's 'both P and not-P' NOT violate physics once you track interdependence instead of static essences?",
  },
  {
    id: "philosophy-religion",
    factoryA: "philosophy",
    factoryB: "religion",
    title: "East–West Metaphysics: Nāgārjuna, Advaita, Aquinas & Spinoza",
    tagline: "Secular philosophy and theology share formal debates over non-duality, personal identity & necessary grounding.",
    sharedPattern:
      "Derek Parfit's branching teletransporter solution (Relation R) converges tightly onto Buddhist Anattā and Nāgārjuna's Two Truths, while Spinoza's monism echoes Advaita Vedānta's non-dual Brahman.",
    sharedFormula: "$\\text{Survival} \\propto \\text{Relation } R(t_1, t_2) \\quad \\text{vs.} \\quad \\text{Static } \\bar{A}\\text{tman}$",
    inA: {
      heading: "Global Lineage & Teletransporter Engine",
      detail: "Scrub East–West cross-pollination from -600 BCE to Parfit & Chalmers and resolve identity paradoxes.",
      tab: "intuition-lab",
    },
    inB: {
      heading: "16 Worldviews & Philosophy of Religion",
      detail: "Inspect the Cosmological, Ontological & Evidential Evil arenas alongside 16 living traditions.",
      tab: "framework-lab",
    },
    thoughtExperiment: "If Parfit and Buddhist philosophy dissolve the permanent ego, how does moral responsibility toward your future self stay intact?",
  },
  {
    id: "philosophy-llm",
    factoryA: "philosophy",
    factoryB: "llm",
    title: "Chinese Room, Functionalism & Frontier AI Consciousness",
    tagline: "Decoupling next-token statistical competence from semantic understanding and subjective qualia.",
    sharedPattern:
      "Transformers compute contextual QK^T vector attention across billions of tokens (pure syntax to Searle, rich functional world-modeling to Turing/Chalmers). Separating agency from phenomenal sentience resolves sloppy hype.",
    sharedFormula: "$\\text{Mind} \\stackrel{?}{=} f(\\text{Syntax},\\; \\text{World-Grounding},\\; \\text{Qualia})$",
    inA: {
      heading: "Mind, AI & Free Will Matrix",
      detail: "Adjust Substrate Independence vs Qualia Irreducibility to see Frontier AI agency & qualia verdicts move live.",
      tab: "contract-mind-lab",
    },
    inB: {
      heading: "Transformer Attention & Sampling Studio",
      detail: "Watch QK^T attention matrices route meaning across tokens mechanically inside real LLMs.",
      tab: "attn-lab",
    },
    thoughtExperiment: "Does giving a Transformer vision sensors, persistent memory, and physical actions answer Searle's Chinese Room—or does Chalmers' Hard Problem still remain?",
  },
  {
    id: "philosophy-quantum",
    factoryA: "philosophy",
    factoryB: "quantum",
    title: "Popper, Kuhn, Underdetermination & Quantum Determinism",
    tagline: "Quantum measurement splits realist ontologies while scientific paradigms shield core theories until crisis.",
    sharedPattern:
      "Everett Many-Worlds, Bohmian mechanics, and Copenhagen instrumentalism predict the exact same Born-rule statistics—an archetypal Duhem–Quine underdetermination case alongside Kuhnian paradigm shifts.",
    sharedFormula: "$P(\\text{Obs}) = |\\langle \\psi | \\phi \\rangle|^2 \\quad \\text{(Empirical Equivalence, Different Ontologies)}$",
    inA: {
      heading: "Popper vs. Kuhn vs. Bayes Simulator",
      detail: "Contrast instant Popperian falsification with Lakatosian protective belts and Kuhnian crisis shifts.",
      tab: "epistemology-lab",
    },
    inB: {
      heading: "Double-Slit & Measurement Collapse",
      detail: "Toggle which-path observation to test why quantum interpretations diverge over what exists between clicks.",
      tab: "double-slit",
    },
    thoughtExperiment: "If two quantum interpretations give identical experimental probabilities forever, should scientists pick the simpler ontology via Occam's Razor?",
  },
  {
    id: "philosophy-economics",
    factoryA: "philosophy",
    factoryB: "economics",
    title: "Rawls' Veil of Ignorance, Expected Utility & Social Choice",
    tagline: "Political justice translates moral impartiality into CRRA risk aversion, Gini curves, and capability floors.",
    sharedPattern:
      "Behind Rawls' Veil of Ignorance, extreme risk aversion yields the Maximin Difference Principle, whereas Harsanyi's equiprobable expected-utility math balances averages—while Nozick highlights incentive deadweight drag.",
    sharedFormula: "$\\max \\min_i U(Q_i) \\quad \\text{vs.} \\quad \\max \\frac{1}{N}\\sum_{i=1}^N \\frac{Q_i^{1-\\gamma}}{1-\\gamma}$",
    inA: {
      heading: "Veil of Ignorance Simulator",
      detail: "Tune inequality spread, birth-luck weight & growth drag across Rawls, Harsanyi, Nozick & Sen floors.",
      tab: "contract-mind-lab",
    },
    inB: {
      heading: "Incentives & Game-Theory Equilibria",
      detail: "Watch how strategic agents respond when payoff matrices and cooperative constraints shift.",
      tab: "gametheory-lab",
    },
    thoughtExperiment: "If you didn't know your future DNA or family wealth—only that heavy taxes shrink GDP by 15%—where would your personal risk aversion land?",
  },
  {
    id: "physics-em",
    factoryA: "physics",
    factoryB: "em",
    title: "Gravitational Potential Hills vs. Electric Potential V",
    tagline: "Gravitational gh maps cleanly onto Volts J/C—while spinning magnets bridge mechanics work straight to AC power.",
    sharedPattern:
      "Conservative forces act cleanly down potential gradients (−∇U): dropping mass through Δh converts mgh into ½mv² identically to accelerating charge q across ΔV—while Faraday's Lenz drag forces turbine torque conservation.",
    sharedFormula: "$\\Delta K = q\\,\\Delta V \\quad \\leftrightarrow \\quad \\Delta K = m\\,g\\,\\Delta h$",
    inA: {
      heading: "Rollercoaster Energy & Incline FBDs",
      detail: "Verify conservative gravitational work and spin introductory Faraday coils.",
      tab: "mechanics-lab",
    },
    inB: {
      heading: "2D Coulomb Fields, RC/RLC & AC Coils",
      detail: "Map voltage contours around dipoles and measure 90° phase-shifted generator waveforms.",
      tab: "field-lab",
    },
    thoughtExperiment: "Why can a steady magnetic field B NEVER speed up a free particle cleanly like gravity or electric field E does?",
  },
  {
    id: "em-quantum",
    factoryA: "em",
    factoryB: "quantum",
    title: "Wave Interference: Thin-Film Glare & Double-Slit Quanta",
    tagline: "Identical sinusoidal phase shifts erase eyeglass glare macroscopically and paint interference fringes photon-by-photon.",
    sharedPattern:
      "Optics quarter-wave AR films shift front and back classical waves by 180° (λ/2) to cancel reflection; Quantum Double-Slit amplitudes add complex phases e^{iΔφ} identically until which-path measurement breaks coherence.",
    sharedFormula: "$d = \\frac{\\lambda}{4 n_{\\text{film}}} \\quad \\longleftrightarrow \\quad I \\propto |\\psi_1 + \\psi_2|^2$",
    inA: {
      heading: "Thin-Film Glare & Snell Bench",
      detail: "Tune nanometer coating thickness to watch green reflections drop toward zero.",
      tab: "optics-lab",
    },
    inB: {
      heading: "Single-Photon Double-Slit",
      detail: "Fire single photons one-by-one and watch which-path erasure restore interference.",
      tab: "double-slit",
    },
    thoughtExperiment: "If quarter-wave optical coatings cancel reflected photons completely, where does that light energy actually go?",
  },
  {
    id: "relativity-astro",
    factoryA: "relativity",
    factoryB: "astro",
    title: "Black-Hole Horizons, GPS Clocks & Stellar Hydrogen Burn",
    tagline: "Einstein's curvature metrics govern both phone navigation orbits and starlight bending around black holes.",
    sharedPattern:
      "General Relativity replaces distant pull forces with spacetime geometry: high-altitude clocks tick faster out of gravity wells while solar cores burn 0.71% hydrogen mass into E = Δmc² heat along the Fe-56 curve.",
    sharedFormula: "$R_s = \\frac{2 G M}{c^2}, \\qquad E = \\Delta m c^2$",
    inA: {
      heading: "GPS Satellite Drift & Fe-56 Curve",
      detail: "Test ISS vs GPS clock shifts and trace solar proton–proton chain fusion energy.",
      tab: "gravity-lab",
    },
    inB: {
      heading: "H–R Lifecycles & Horizon Clock Dilation",
      detail: "Watch M^3.5 luminosity burn stars rapidly toward compact Schwarzschild remnants.",
      tab: "cosmos-lab",
    },
    thoughtExperiment: "Why does gravity weaken GPS clocks' slowdown so satellites run FASTER than ground watches even though satellites cruise at nearly 4 km/s?",
  },
  {
    id: "relativity-philosophy",
    factoryA: "relativity",
    factoryB: "philosophy",
    title: "Tilted Simultaneity, Eternalism & Block-Universe Time",
    tagline: "Relativity of simultaneity shatters a universal cosmic 'present instant', igniting modern Metaphysics of Time.",
    sharedPattern:
      "On a Minkowski chart, observers cruising past each other slice 4D spacetime at opposing angles x' — assigning contradictory 'present moments' to distant galaxies, pushing metaphysics toward 4D Eternalism over Presentism.",
    sharedFormula: "$\\Delta s^2 = (c\\Delta t)^2 - \\Delta x^2$",
    inA: {
      heading: "Minkowski Axes & Twin Paradox",
      detail: "Scissor ct' & x' toward 45° light cones and trace the turnaround simultaneity jump.",
      tab: "spacetime-lab",
    },
    inB: {
      heading: "Metaphysics, Identity & Free Will Matrix",
      detail: "Debate determinism, Compatibilism, and Parfit's Relation R across 4D time.",
      tab: "contract-mind-lab",
    },
    thoughtExperiment: "If two rocket pilots flying past each other disagree cleanly on which distant supernova exploded 'right now', can 'the present instant' be physically unique?",
  },
  {
    id: "mcat-biochem",
    factoryA: "mcat",
    factoryB: "biochem",
    title: "Peptide pI & Lineweaver-Burk From First Principles",
    tagline: "Turn MCAT enzyme kinetics and gel migration questions into visual curves instead of rote memorization.",
    sharedPattern:
      "Whether solving MCAT gel electrophoresis migration (net charge above/below pI) or interpreting parallel vs x-axis Lineweaver-Burk inhibitor shifts, enzyme binding equilibria and pKa protonation fractions drive every AAMC answer.",
    sharedFormula: "$\\mathrm{pH} = \\mathrm{p}K_a + \\log\\frac{[A^-]}{[HA]}, \\quad \\frac{1}{v_0} = \\frac{K_m}{V_{\\max}}\\frac{1}{[S]} + \\frac{1}{V_{\\max}}$",
    inA: {
      heading: "MCAT Peptide pI & Inhibitor Simulator",
      detail: "Test amino acid sequences (DEKRH), Henderson-Hasselbalch ratios, and Competitive vs Uncompetitive shifts.",
      tab: "labs",
    },
    inB: {
      heading: "Biochemistry Kinetics & Inhibitor Arena",
      detail: "Inspect hyperbolic saturation, active-site binding curves, and metabolic pathways in full depth.",
      tab: "enzyme-lab",
    },
    thoughtExperiment: "Why does an uncompetitive inhibitor lower BOTH Km and Vmax equally so its Lineweaver-Burk slope stays completely parallel?",
  },
  {
    id: "mcat-physics",
    factoryA: "mcat",
    factoryB: "physics",
    title: "Poiseuille r⁴ Vasoconstriction & Fluid Continuity",
    tagline: "Tiny changes in arteriole radius dominate cardiovascular blood flow resistance by the fourth power.",
    sharedPattern:
      "Because laminar pipe resistance scales inversely with r⁴, a modest 20% arteriole dilation doubles perfusion (>2×) while halving radius explodes resistance 16× — tying vascular physiology directly to classical fluid mechanics.",
    sharedFormula: "$Q = \\frac{\\pi \\Delta P \\, r^4}{8 \\eta L}$",
    inA: {
      heading: "MCAT Hemodynamics & CPBS Drills",
      detail: "Tune radius, viscosity, and ΔP sliders alongside AAMC passage stems on skeletal muscle perfusion.",
      tab: "labs",
    },
    inB: {
      heading: "Classical Physics Kinematics & Energy",
      detail: "Strengthen Newtonian force, conservation, and energy intuition behind every CPBS passage.",
      tab: "overview",
    },
    thoughtExperiment: "Why does the body regulate organ blood flow locally via tiny arteriole smooth-muscle radius tweaks rather than pumping the heart 16× harder?",
  },
  {
    id: "mcat-logic",
    factoryA: "mcat",
    factoryB: "logic",
    title: "AAMC CARS Distractor Elimination & Conditional Logic",
    tagline: "Formal contrapositives and fallacy detection decode the hardest CARS Within-Text and Beyond-Text stems.",
    sharedPattern:
      "High-scoring CARS reasoning isolates authorial premise-conclusion warrants while discarding three recurring traps: sufficient/necessary reversals, equivocation across paragraphs, and out-of-scope real-world truths.",
    sharedFormula: "$(P \\to Q) \\equiv (\\neg Q \\to \\neg P) \\neq (Q \\to P)$",
    inA: {
      heading: "CARS Interactive Passage Highlighter",
      detail: "Highlight contrastive turns and diagnose Comprehension, Within-Text, and Beyond-Text trap archetypes.",
      tab: "cars",
    },
    inB: {
      heading: "Truth Tables, Contrapositives & Causal DAGs",
      detail: "Practice formal equivalence, fallacy identification, and confounding critiques cleanly.",
      tab: "truth-lab",
    },
    thoughtExperiment: "When a CARS passage says 'Innovation flourishes ONLY IF failure carries low stigma,' what can you safely conclude about a culture with brutal stigma?",
  },
  {
    id: "em-neuro",
    factoryA: "em",
    factoryB: "neuro",
    title: "RC Time Constants, Cable Length λ & Saltatory Speed",
    tagline: "Every axon is literally an electrical RC transmission cable wrapped in myelin insulation.",
    sharedPattern:
      "Increasing lipid myelin thickness boosts membrane resistance R_m and cuts capacitance C_m simultaneously—extending passive electrotonic decay length λ = √(r_m / r_i) so action potentials leap swiftly between Nodes of Ranvier.",
    sharedFormula: "$\\tau = R_m C_m, \\qquad \\lambda = \\sqrt{\\frac{r_m}{r_i}}$",
    inA: {
      heading: "RC Charging Curves & Impedance",
      detail: "Time 63.2% 1τ exponential charge/discharge across series resistors and capacitors.",
      tab: "circuit-lab",
    },
    inB: {
      heading: "Hodgkin-Huxley & Cable Conduction Lab",
      detail: "Toggle Myelinated ON vs OFF and watch saltatory velocity drop 15× cleanly.",
      tab: "neuron-lab",
    },
    thoughtExperiment: "Why does multiple sclerosis demyelination slow or block nerve conduction even when sodium channels at the axon core are healthy?",
  },
  {
    id: "physiology-economics",
    factoryA: "physiology",
    factoryB: "economics",
    title: "Negative Feedback, Allostasis & Incentive Equilibrium",
    tagline: "Control loops govern arterial blood pressure and market clearing prices through identical stability math.",
    sharedPattern:
      "When deviation triggers opposing corrective action (baroreceptors countering MAP surges; higher prices curbing excess demand), systems converge stably. When delay or positive amplification dominates (cytokine storm or bank run), equilibrium collapses explosively.",
    sharedFormula: "$\\text{Feedback Gain} = -\\frac{\\Delta \\text{Response}}{\\Delta \\text{Perturbation}}$",
    inA: {
      heading: "Cardio Hemodynamics & Glucose Loops",
      detail: "Test Type 1/2 insulin feedback failure and Poiseuille baroreceptor stabilization.",
      tab: "endo-immune-lab",
    },
    inB: {
      heading: "Supply/Demand Shock & Game Theory Lab",
      detail: "See price ceilings break negative clearing feedback into persistent shortages.",
      tab: "market-lab",
    },
    thoughtExperiment: "Why can blocking negative feedback—whether disabling adrenal cortisol feedback or capping prices—drive runaway systemic oscillation?",
  },
  {
    id: "infotheory-llm",
    factoryA: "infotheory",
    factoryB: "llm",
    title: "Cross-Entropy Loss, Perplexity & BPE Token Compression",
    tagline: "Large Language Models are literally Shannon compression & KL-minimization engines over next tokens.",
    sharedPattern:
      "Every next-token softmax training step minimizes Cross-Entropy H(P, Q) = H(P) + D_KL(P || Q): squeezing average Perplexity 2^H down toward the irreducible natural-language entropy H(P).",
    sharedFormula: "$H(P, Q) = H(P) + D_{\\mathrm{KL}}(P \\parallel Q), \\qquad \\text{PPL} = 2^{H(P, Q)}$",
    inA: {
      heading: "KL Asymmetry & Perplexity Lab",
      detail: "Compare Forward KL mode-covering explosions against calibrated token forecasts.",
      tab: "kl-lab",
    },
    inB: {
      heading: "BPE Subword & Sampling Entropy Lab",
      detail: "Trace greedy Huffman-like pair merges & temperature entropy shifts over logits.",
      tab: "bpe-lab",
    },
    thoughtExperiment: "Why does assigning near-zero model probability (0.01%) to a genuine rare token devastate Forward KL loss far more than hedging slightly uniformly?",
  },
  {
    id: "diffeq-physiology",
    factoryA: "diffeq",
    factoryB: "physiology",
    title: "Coupled ODE Oscillators, Hysteresis & Physiological Loops",
    tagline: "Organ homeostasis, cardiac pacing, and epidemic waves run on identical stability equations.",
    sharedPattern:
      "From Frank-Starling preload balance and glucose-insulin decay τ to Hodgkin-Huxley limit cycles (Hopf bifurcations) and SIR outbreak curves, linear eigenvalues determine damping speed while nonlinearity generates self-sustained rhythms.",
    sharedFormula: "$\\tau = \\mathrm{Tr}(A), \\quad \\Delta = \\det(A), \\quad R_{\\text{eff}} = R_0 S(t)$",
    inA: {
      heading: "Trace-Determinant & SIR Lab",
      detail: "Flip damped oscillations to saddles and push SIR vaccination past 1 − 1/R₀.",
      tab: "coupled-lab",
    },
    inB: {
      heading: "Glucose-Insulin & Hemodynamic Loops",
      detail: "Simulate coupled beta-cell feedback failure and arterial pressure steady states.",
      tab: "endo-immune-lab",
    },
    thoughtExperiment: "Why does healthy insulin homeostasis settle exponentially cleanly back below 140 mg/dL, whereas delayed feedback triggers damped oscillatory waves?",
  },
  {
    id: "comporg-systems",
    factoryA: "comporg",
    factoryB: "systems",
    title: "From 5-Stage CPU Pipelines Straight to 64-Byte Cache Lines",
    tagline: "Software performance stalls happen when L1 cache misses starve pipelined instruction throughput.",
    sharedPattern:
      "Even a clean 5-stage RISC CPU with EX→EX forwarding loses dozens of stall cycles whenever sequential loops suffer cache misses or mispredicted unpredictable branches.",
    sharedFormula: "$\\text{CPU Time} = \\mathrm{IC} \\times \\mathrm{CPI} \\times T_{\\mathrm{clk}}, \\qquad S_{\\max} = \\frac{1}{(1 - p) + p/N}$",
    inA: {
      heading: "5-Stage RISC Pipeline & Forwarding",
      detail: "Eliminate ALU RAW stalls via bypasses and witness Load-Use memory bubbles.",
      tab: "pipeline-lab",
    },
    inB: {
      heading: "64B Cache Lines & Data-Oriented SoA",
      detail: "Measure sequential spatial locality against random pointer-chasing stalls.",
      tab: "cache-lab",
    },
    thoughtExperiment: "Why does looping sequentially down a Struct-of-Arrays vector run 10× faster than traversing linked-list nodes scattered across the heap?",
  },
  {
    id: "earthlife-economics",
    factoryA: "earthlife",
    factoryB: "economics",
    title: "Evolutionary Stable Strategies (ESS) & Frequency-Dependent Nash Equilibria",
    tagline: "Natural selection and economic markets independently enforce mixed-strategy equilibria without central planners.",
    sharedPattern:
      "In both Maynard Smith's Hawk–Dove animal contests and market competition, the optimal move depends on what rivals are currently choosing—locking smoothly onto p* = V/C where competing payoffs equalize.",
    sharedFormula: "$p^*_{\\mathrm{Hawk}} = \\min\\left(1,\\, \\frac{V}{C}\\right)$",
    inA: {
      heading: "Hawk–Dove ESS & Replicator Curves",
      detail: "Adjust prize value V vs injury cost C to watch Hawks & Doves converge automatically.",
      tab: "ecology-lab",
    },
    inB: {
      heading: "Prisoner's Dilemma & Equilibrium Lab",
      detail: "Compare Nash payoffs, Tit-for-Tat reciprocity & Goodhart proxy failures.",
      tab: "gametheory-lab",
    },
    thoughtExperiment: "When fighting injury cost C shrinks below territory prize V (e.g., desperate starvation), why do pure Dove populations vanish permanently?",
  },
  {
    id: "lawhist-economics",
    factoryA: "lawhist",
    factoryB: "economics",
    title: "Transaction Frictions, Coase Bargaining & Collective Choice",
    tagline: "When zero-friction markets and legal defaults diverge—and why Arrow forbids flawless ranked ballots.",
    sharedPattern:
      "Both Coase's legal bargaining theorem and Kenneth Arrow's social-choice impossibility reveal hidden friction inside collective coordination: absent transaction costs, private deals maximize surplus regardless of legal entitlements; with high real-world coordination costs, courts and voting rules decide winners outright.",
    sharedFormula: "$\\mathrm{Social\\ Surplus} = \\Pi - C_{\\mathrm{abate}} - C_{\\mathrm{tx}}, \\qquad H = \\text{Rank}(A, B, C)$",
    inA: {
      heading: "Coase Friction & Arrow's Paradox Lab",
      detail: "Freeze clean-air bargains at $65 tx cost and watch Plurality split Condorcet winners.",
      tab: "institutions-lab",
    },
    inB: {
      heading: "Incentives, Goodhart & Market Clearing",
      detail: "Test opportunity cost, price ceilings & repeated cooperation equilibria.",
      tab: "gametheory-lab",
    },
    thoughtExperiment: "If 5,000 downstream residents each suffer $20 smoke damage ($100k total) from a factory with a $30k scrubber, why does Coase bargaining fail unless courts or regulation intervene?",
  },
  {
    id: "lingart-llm",
    factoryA: "lingart",
    factoryB: "llm",
    title: "Hierarchical Syntax Trees vs Transformer Next-Token Attention",
    tagline: "Human syntax builds explicit nested parse trees; Transformers learn soft attention bridges over surface tokens.",
    sharedPattern:
      "Where Chomskyan linguistics models sentences via discrete hierarchical VP/NP constituency trees (resolving 'with the telescope' ambiguity and 'Colorless green ideas'), LLMs embed subwords continuously and route long-range syntactic dependencies via multi-head QK^T attention.",
    sharedFormula: "$\\mathrm{S} \\to \\mathrm{NP} + \\mathrm{VP}, \\qquad \\mathrm{Attn}(Q,K,V)=\\mathrm{softmax}\\!\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$",
    inA: {
      heading: "Constituency Ambiguity & Syntax Lab",
      detail: "Flip PP attachments live between instrument and modifier parse trees.",
      tab: "syntax-lab",
    },
    inB: {
      heading: "BPE Tokens & Self-Attention Routing",
      detail: "Inspect subword splits and Transformer head attention weights across pronouns.",
      tab: "bpe-lab",
    },
    thoughtExperiment: "Can a purely surface-level next-word predictor distinguish VP vs NP attachment in an unfamiliar rare noun-phrase without internal hierarchical representations?",
  },
  {
    id: "quantfin-diffeq",
    factoryA: "quantfin",
    factoryB: "diffeq",
    title: "Black–Scholes Option PDE & The Physics Heat Equation",
    tagline: "Eliminating directional drift via continuous Delta-hedging turns finance into diffusion physics.",
    sharedPattern:
      "When you replicate an option using Δ shares continuously, stochastic asset drift cancels completely—leaving an exact parabolic diffusion PDE governed solely by volatility squared σ² and risk-free rate r.",
    sharedFormula: "$\\frac{\\partial V}{\\partial t} + \\frac{1}{2}\\sigma^2 S^2 \\frac{\\partial^2 V}{\\partial S^2} + r S \\frac{\\partial V}{\\partial S} - r V = 0$",
    inA: {
      heading: "Black–Scholes Greeks Lab",
      detail: "Sweep volatility σ and time T to watch convex option time value melt via daily Theta.",
      tab: "options-lab",
    },
    inB: {
      heading: "Phase Portraits & PDE Flow",
      detail: "Inspect stability, equilibria, and continuous trajectory flows across Differential Equations.",
      tab: "phase-lab",
    },
    thoughtExperiment: "Why do option pricing quants and heat-transfer physicists use identical Gaussian kernels to solve boundary-value problems?",
  },
  {
    id: "matfluid-physics",
    factoryA: "matfluid",
    factoryB: "physics",
    title: "Jet Turbine Efficiency Limits: Crystal Creep Meets Carnot",
    tagline: "Carnot's second-law efficiency demands extreme T_hot that only single-crystal superalloys survive.",
    sharedPattern:
      "Ideal thermodynamics states η_Carnot = 1 − T_cold / T_hot. Unlocking higher jet thrust-to-weight forces turbine gas temperatures past alloy melting points—resolved solely by ceramic thermal barriers and film-cooled crystal lattices.",
    sharedFormula: "$\\eta_{\\mathrm{Carnot}} = 1 - \\frac{T_c}{T_h}, \\qquad \\sigma = E\\varepsilon \\;(\\text{Hooke})$",
    inA: {
      heading: "Heat Engine & Stress–Strain Labs",
      detail: "Compare Carnot/Brayton efficiency loops alongside crystal tensile yield ceilings.",
      tab: "engine-lab",
    },
    inB: {
      heading: "Classical Mechanics & Thermodynamics",
      detail: "Connect ideal gas PV work, adiabatic curves, and conservation laws directly.",
      tab: "thermo-lab",
    },
    thoughtExperiment: "Why would building a jet turbine blade out of pure stiff ceramic shatter on startup despite withstanding higher temperatures than steel?",
  },
  {
    id: "distsys-algorithms",
    factoryA: "distsys",
    factoryB: "algorithms",
    title: "Consistent Hashing Rings vs Modulo Reshuffling",
    tagline: "Sorting server virtual nodes onto a 32-bit ring bounds scale-out key movement at O(1/(N+1)).",
    sharedPattern:
      "Naive `hash(key) % N` breaks nearly 80% of cache locality when N grows by 1 node. Mapping both keys and virtual server tokens onto a sorted uint32 ring turns rebalancing into O(log(N·V)) clockwise binary search.",
    sharedFormula: "$\\text{KeysMoved} \\approx \\frac{K}{N+1}, \\qquad L = \\lambda W, \\qquad W = \\frac{1}{\\mu(1-\\rho)}$",
    inA: {
      heading: "Consistent Hash Ring Lab",
      detail: "Raise virtual nodes 1 → 64 while watching shard skew CV% and migration collapse.",
      tab: "sharding-lab",
    },
    inB: {
      heading: "Binary Search & Hash Data Structures",
      detail: "Trace O(log N) search bounds and uniform hash collision math interactively.",
      tab: "search-sort-lab",
    },
    thoughtExperiment: "Why do adding virtual nodes slash shard imbalance variance without increasing the fraction of keys displaced during cluster expansion?",
  },
  {
    id: "finlit-quantfin",
    factoryA: "finlit",
    factoryB: "quantfin",
    title: "Shorthand Multiples (P/E, PEG, ROIC) vs Full 3-Statement DCF",
    tagline: "Every equity multiple is a compressed algebraic shortcut inside the full Discounted Cash Flow perpetuity.",
    sharedPattern:
      "Multi-factor screens filter 500 stocks quickly via Forward P/E, PEG & ROIC > WACC—while 3-Statement DCF expands those exact inputs into explicit 5-year Revenue, CapEx, WACC & Terminal Growth cash bridges.",
    sharedFormula: "$\\frac{P}{FCF_1} = \\frac{1}{r - g}, \\qquad \\text{Value Creation} \\iff \\mathrm{ROIC} > \\mathrm{WACC}$",
    inA: {
      heading: "Multi-Factor Equity Screener",
      detail: "Audit P/E, PEG, ROIC, FCF Margin & Debt/EBITDA to separate Compounders from Value Traps.",
      tab: "screener-lab",
    },
    inB: {
      heading: "3-Statement DCF Waterfall",
      detail: "Expand margins, CapEx & WACC shocks into exact Enterprise Value and Implied Share Price.",
      tab: "dcf-lab",
    },
    thoughtExperiment: "When a high-multiple 35× P/E firm compounds at 25% with 30% ROIC and low CapEx, when does its 10-year DCF beat an 8× P/E capital-heavy Value Trap?",
  },
  {
    id: "finlit-cogpsych",
    factoryA: "finlit",
    factoryB: "cogpsych",
    title: "Loss Aversion vs. Stop-Based Position Sizing",
    tagline: "Human minds feel −$1,000 losses ~2× harder than +$1,000 gains—provoking panic exits & disposition traps.",
    sharedPattern:
      "Prospect Theory proves unbudgeted drawdowns hijack System 1 panic or stubborn bagholding (refusing to sell losers while rushing to lock small gains). Pre-calculating Shares = (Account × Risk%) ÷ (Entry − Stop) locks loss pain objectively before entry.",
    sharedFormula: "$\\text{Shares} = \\frac{A \\cdot r_{\\max}}{E - S}, \\qquad \\text{Recovery Gain} = \\frac{d}{1 - d}$",
    inA: {
      heading: "Sizing & Multi-Tranche Pad",
      detail: "Compute strict 1% risk share sizing, staged tranches & closed-trade Expectancy R.",
      tab: "sizing-lab",
    },
    inB: {
      heading: "Dual-Process Bias & Anchoring Lab",
      detail: "Simulate Prospect Theory asymmetric loss pain and framing reversals firsthand.",
      tab: "bias-lab",
    },
    thoughtExperiment: "Why does splitting a planned equity allocation into 3 pre-defined tranches lower behavioral panic compared to going 100% all-in right before earnings?",
  },
  {
    id: "systhink-decision",
    factoryA: "systhink",
    factoryB: "decision",
    title: "2nd/3rd-Order Feedback Loops vs. Pre-Mortem Decision Stress-Tests",
    tagline: "Map how the world adapts around a policy first—then stress-test Steelman bets and Bayesian EV.",
    sharedPattern:
      "First-order pros & cons ignore delayed balancing pushback and perverse incentives. Tracing 2nd/3rd-order ripples in Systems Thinking uncovers exact Pre-Mortem failure modes before committing.",
    sharedFormula: "$dS/dt = \\text{In} - \\text{Out}, \\qquad \\mathrm{EV}_{\\text{net}} = \\sum p_i U(O_i)$",
    inA: {
      heading: "2nd/3rd-Order Ripple Mapper",
      detail: "Trace actor adaptation, Chesterton's Fence hazards & counter-guardrails across 6–60 months.",
      tab: "ripples-lab",
    },
    inB: {
      heading: "Steelman, Pre-Mortem & Bayesian EV Forge",
      detail: "Audit biases, quantify tail failures, and check Two-Way vs One-Way Door reversibility.",
      tab: "forge",
    },
    thoughtExperiment: "When widening a highway fails via induced demand in Year 2, what Meadows #5 rule or Bayesian Pre-Mortem could catch it beforehand?",
  },
  {
    id: "systhink-logic",
    factoryA: "systhink",
    factoryB: "logic",
    title: "Directed Acyclic Graphs (DAGs) vs. Closed Causal Feedback Loops",
    tagline: "DAGs expose static observational bias; feedback loops govern how causes circle back over time.",
    sharedPattern:
      "Formal Causal DAGs cleanly separate Forks, Chains & Colliders at a snapshot in time—while Causal Loop Diagrams trace closed cycles (even minus = Reinforcing R, odd minus = Balancing B) with delays.",
    sharedFormula: "$\\prod \\text{signs}(\\text{cycle}) = +1 \\Rightarrow R, \\quad -1 \\Rightarrow B$",
    inA: {
      heading: "Loops, Archetypes & Custom CLD Builder",
      detail: "Wire closed causal cycles and detect R/B polarity plus delayed Shifting the Burden traps.",
      tab: "archetype-lab",
    },
    inB: {
      heading: "Causal DAG Collider & Simpson Lab",
      detail: "Control for true confounders cleanly without introducing selection-bias colliders.",
      tab: "causal-lab",
    },
    thoughtExperiment: "When a symptom keeps returning two quarters after every fix, is an unblocked collider fooling you or a Shifting-the-Burden side loop?",
  },
  {
    id: "systhink-economics",
    factoryA: "systhink",
    factoryB: "economics",
    title: "Goodhart's Law, Commons Exhaustion & Meadows #5 Incentive Rules",
    tagline: "When proxy metrics carry high stakes, self-interested actors bend the loop faster than quotas hold.",
    sharedPattern:
      "Economics models Nash equilibrium payoffs in Prisoner's Dilemmas & Commons; Systems Thinking shows how delayed perception and #12 KPI pressure amplify Cobra Effects until #5 Rules / #6 Info shift.",
    sharedFormula: "$\\text{Commons Payoff} = +1_{\\text{private}} - \\frac{1}{N}_{\\text{shared}}$",
    inA: {
      heading: "12 Leverage Points & Cobra Effect",
      detail: "Compare brittle #12 metric mandates against #6 live transparency & #5 incentive redesign.",
      tab: "leverage-lab",
    },
    inB: {
      heading: "Iterated Prisoner's Dilemma & Market Shocks",
      detail: "Simulate Tit-for-Tat vs Always Defect and Goodhart incentive breakdowns.",
      tab: "gametheory-lab",
    },
    thoughtExperiment: "Why do moral appeals fail in an unmanaged fishery or Slack channel, while visible #6 quotas and reciprocal rules stabilize it?",
  },
  {
    id: "socpub-probstats",
    factoryA: "socpub",
    factoryB: "probstats",
    title: "Diagnostic Bayes Paradoxes (PPV/NPV) vs. Base-Rate Grids",
    tagline: "Why a 99% sensitive HIV screen is still right under 20% of the time in low-prevalence populations.",
    sharedPattern:
      "Sensitivity and Specificity stay constant inside the assay, but low pre-test prevalence floods the Positive Predictive Value denominator with false positives—identically to the 1,000-Dot Bayes grid.",
    sharedFormula: "$\\mathrm{PPV} = \\frac{\\text{Sens} \\cdot P}{\\text{Sens}\\cdot P + (1-\\text{Spec})(1-P)}, \\quad \\text{Odds}_{\\text{post}} = \\text{Odds}_{\\text{pre}} \\cdot \\mathrm{LR}^+$",
    inA: {
      heading: "Clinical Biostats & PPV Lab",
      detail: "Slide prevalence from 0.2% to 25% and inspect LR+, ROC AUC, OR vs RR & NNT = 1/ARR.",
      tab: "biostats-lab",
    },
    inB: {
      heading: "1,000-Dot Bayes Base-Rate Grid",
      detail: "See exact true-positive vs false-positive dot clusters visually update with prior probability.",
      tab: "bayes-lab",
    },
    thoughtExperiment: "After a 15% PPV positive ELISA screen, how does a second orthogonal test push post-test probability past 95%?",
  },
  {
    id: "socpub-cogpsych",
    factoryA: "socpub",
    factoryB: "cogpsych",
    title: "Clinician Attribution Traps vs. Bounded Attention",
    tagline: "When bus cuts look like 'non-adherence' and stereotype threat hijacks 4-slot working memory.",
    sharedPattern:
      "Under clinic time pressure, Dual-Process Type-1 intuition triggers Fundamental Attribution Error against patients while cognitive anxiety consumes prefrontal working-memory slots.",
    sharedFormula: "$\\text{Capacity} \\approx 4 \\text{ chunks}, \\quad \\mathrm{Allostatic\\ Load} \\propto \\sum \\text{chronic stressors}$",
    inA: {
      heading: "Sociology Lenses & Clinical Cases",
      detail: "Reframe asthma/pain stigma across 4 lenses or solve Attribution & DSM-5 clinical vignettes.",
      tab: "lens-lab",
    },
    inB: {
      heading: "4-Slot Working Memory & Biases",
      detail: "Measure chunk capacity drops and test framing heuristics firsthand.",
      tab: "chunking-lab",
    },
    thoughtExperiment: "How would a Symbolic Interactionist redesign a discharge checklist when clinic staff default to labeling missed visits 'low motivation'?",
  },
  {
    id: "socpub-mcat",
    factoryA: "socpub",
    factoryB: "mcat",
    title: "Epidemiology & Public Health Bridges to MCAT PSBB",
    tagline: "Turning Kaplan-Meier survival, Study Designs & Sociology into high-yield MCAT points.",
    sharedPattern:
      "MCAT PSBB and medical research require reading RCT vs Case-Control metrics, spotting Lead-Time Bias on survival curves, and distinguishing Functionalism, Conflict Theory, Piaget & DSM-5 thresholds.",
    sharedFormula: "$\\mathrm{OR} = \\frac{ad}{bc} \\approx \\mathrm{RR} \\;(\\text{rare disease}), \\quad \\mathrm{NNT} = \\frac{1}{\\mathrm{ARR}}$",
    inA: {
      heading: "Epidemiology & Kaplan-Meier Lab",
      detail: "Inject confounding, recall bias & +14 month lead-time shifts onto live survival curves.",
      tab: "epi-lab",
    },
    inB: {
      heading: "MCAT Mastery Exam & Prescription Queue",
      detail: "Tackle PSBB passages and sync your shared MCAT + socpub SM-2 flashcards.",
      tab: "exam",
    },
    thoughtExperiment: "Why can a Case-Control study compute a valid Odds Ratio yet never directly report incidence or NNT?",
  },
  {
    id: "molbio-biochem",
    factoryA: "molbio",
    factoryB: "biochem",
    title: "Reducing SDS-PAGE Gels vs. Protein Folding & Enzyme Kinetics",
    tagline: "Trace quaternary cystines on electrophoresis lanes straight back to primary sequence & kinetics.",
    sharedPattern:
      "Disulfide S−S covalent bridges stabilize extracellular proteins (IgG, Insulin) and resist SDS denaturation until cleaved by DTT/β-ME, while anion/cation exchange depends strictly on amino-acid pI.",
    sharedFormula: "$\\text{Rate} = \\frac{V_{\\max}[S]}{K_m + [S]}, \\quad \\text{Charge}(pH < pI) > 0$",
    inA: {
      heading: "Gels, Blots & Column Lab",
      detail: "Split IgG 150 -> 50 + 25 kDa under DTT reducing SDS-PAGE vs non-reducing SDS.",
      tab: "gel-lab",
    },
    inB: {
      heading: "Peptide Charge & Lineweaver-Burk",
      detail: "Inspect hydrophobic collapse and enzyme inhibitor double-reciprocal shifts.",
      tab: "enzyme-lab",
    },
    thoughtExperiment: "If raising DTT splits a 100 kDa dimer into 50 kDa monomers, why did non-reducing SDS leave it at 100 kDa?",
  },
  {
    id: "molbio-mcat",
    factoryA: "molbio",
    factoryB: "mcat",
    title: "Experimental Assays, Pedigrees & Micro Bridges to MCAT BBLS",
    tagline: "Turning wet-lab blots, circular digests, rule-outs & viral enzymes into fast BBLS answers.",
    sharedPattern:
      "BBLS experimental stems test assay readouts (Western bands, RT-qPCR ΔΔCt, CRISPR NGG PAM), pedigree rule-outs, Lac operon merodiploids, and Gram− outer membrane barriers.",
    sharedFormula: "$\\text{Fold} = 2^{-\\Delta\\Delta C_t}, \\quad \\text{Circle: } k \\text{ bands vs Linear: } k+1$",
    inA: {
      heading: "Pedigrees, Micro & Gel Labs",
      detail: "Practice X-linked rule-outs, Vancomycin resistance & Lac operon switches.",
      tab: "pedigree-lab",
    },
    inB: {
      heading: "MCAT Mastery BBLS & Prescription Queue",
      detail: "Run BBLS passage drills synced with shared SM-2 spaced repetition.",
      tab: "exam",
    },
    thoughtExperiment: "Why does high glucose keep the lac operon low even when lactose is plentiful?",
  },
  {
    id: "pchem-quantum",
    factoryA: "pchem",
    factoryB: "quantum",
    title: "Harmonic & Variational Eigenstates vs. Molecular Orbitals & Freeze-Out",
    tagline: "Watch single-particle quantum energy ladders become partition sums Q and Hückel Frost circles.",
    sharedPattern:
      "Discrete quantum eigenvalues E_n dictate both single-bond anharmonic IR spectra and the Boltzmann thermal occupation threshold Theta = h*nu / k_B that freezes out heat capacity at 300 K.",
    sharedFormula: "$q_{\\text{vib}} = \\frac{1}{1 - e^{-\\Theta_v/T}}, \\quad E_k = \\alpha + 2\\beta\\cos\\frac{2\\pi k}{N}$",
    inA: {
      heading: "Stat Mech & Hückel π-MO Lab",
      detail: "Sweep 50 K–2500 K Cv freeze-out and test benzene vs cyclobutadiene Frost circles.",
      tab: "statmech-lab",
    },
    inB: {
      heading: "Harmonic Well & Wavefunctions",
      detail: "Visualize stationary eigenstates, tunneling tails & variational ground bounds.",
      tab: "wave-lab",
    },
    thoughtExperiment: "Why does cyclobutadiene have degenerate non-bonding electrons at alpha even though ethene does not?",
  },
  {
    id: "pchem-orgo",
    factoryA: "pchem",
    factoryB: "orgo",
    title: "Hückel Aromaticity & Eyring ΔS‡ vs. Organic Mechanisms & Spectra",
    tagline: "Quantify why benzene gains 2 |β| stabilization while Diels-Alder pays negative ΔS‡.",
    sharedPattern:
      "Physical organic reactivity balances delocalized 4n+2 pi-orbital stabilization, transition-state entropy losses in concerted cycloadditions, and C-H/C-D zero-point kinetic isotope shifts.",
    sharedFormula: "$\\Delta G^\\ddagger = \\Delta H^\\ddagger - T\\Delta S^\\ddagger, \\quad k_H/k_D \\approx 6.5$",
    inA: {
      heading: "Hückel Frost & Eyring Barrier Lab",
      detail: "Compare planar 4n+2 vs 4n pi energy & tight bimolecular transition-state entropies.",
      tab: "quantum-mo-lab",
    },
    inB: {
      heading: "Reactions, Stereochem & IR/NMR",
      detail: "Trace concerted arrows, enantiomer selectivity & carbonyl vibrational stretches.",
      tab: "reaction-lab",
    },
    thoughtExperiment: "Why does losing one vibrational C-H stretching ZPE upon deuteration slow cleavage ~6.5x at 298 K?",
  },
  {
    id: "inorg-pchem",
    factoryA: "inorg",
    factoryB: "pchem",
    title: "Character Tables & Symmetry Numbers vs. Spectroscopy & Entropy",
    tagline: "Watch point-group symmetry govern BOTH IR/Raman selection rules and rotational Stat Mech entropy.",
    sharedPattern:
      "Molecular symmetry operations dictate degenerate IR/Raman vibrational irreps (A1g vs T1u Mutual Exclusion) as well as the rotational symmetry number sigma = 12 in benzene that shrinks q_rot.",
    sharedFormula: "$q_{\\text{rot}} = \\frac{T}{\\sigma \\Theta_r}, \\quad \\Gamma_{\\text{IR}}(x,y,z) \\perp \\Gamma_{\\text{Raman}}(x^2,xy)$",
    inA: {
      heading: "Symmetry & Character Tables Lab",
      detail: "Verify D4h XeF4, D6h benzene & Oh SF6 inversion rules and degeneracies.",
      tab: "symmetry-lab",
    },
    inB: {
      heading: "Partition Functions & Eyring Lab",
      detail: "See rotational symmetry numbers sigma and vibrational modes drive molar entropy.",
      tab: "statmech-lab",
    },
    thoughtExperiment: "Why does breaking centrosymmetry in cis-N2F2 vs trans-N2F2 instantly turn on overlapping IR & Raman peaks?",
  },
  {
    id: "inorg-orgo",
    factoryA: "inorg",
    factoryB: "orgo",
    title: "Suzuki / Grubbs Catalytic Loops vs. Organic C–C Bond Synthesis",
    tagline: "Connect Pd(0)/Pd(II) oxidative addition and transmetallation directly to sp2–sp2 biaryl coupling.",
    sharedPattern:
      "Where classical organic chemistry struggles to displace strong aryl halides by SN2, organometallic Pd(0) executes Oxidative Addition, Base-Activated Transmetallation, and cis Reductive Elimination cleanly.",
    sharedFormula: "$\\text{Pd}^0 (14e^-) + \\text{Ar–Br} \\xrightarrow{\\text{OA}} \\text{Ar–Pd}^{II}\\text{(Br)}L_2 \\xrightarrow{\\text{RE}} \\text{Ar–Ar'} + \\text{Pd}^0$",
    inA: {
      heading: "18e⁻ Counter & Catalytic Stepper",
      detail: "Trace formal d-counts & electron swings across Suzuki, Wilkinson & Grubbs cycles.",
      tab: "organomet-lab",
    },
    inB: {
      heading: "Mechanisms & Curved Arrows",
      detail: "Pair organometallic cross-coupling with organic stereochemistry & synthesis plans.",
      tab: "reaction-lab",
    },
    thoughtExperiment: "Why does omitting aqueous base stop a Suzuki-Miyaura cross-coupling cold even when Ar-Pd(II)-Br has already formed?",
  },
  {
    id: "analyt-orgo",
    factoryA: "analyt",
    factoryB: "orgo",
    title: "2D NMR HMBC & Mass Spec Structural Proof",
    tagline: "Every synthetic campaign fails without sub-5 ppm HRMS formulas and 2D heteronuclear connectivity.",
    sharedPattern:
      "Organic synthesis designs bond-forming steps cleanly on paper, while analytical NMR (HSQC + HMBC + NOESY) and HRMS halogen envelopes verify which regioisomer and diastereomer actually formed in the flask.",
    sharedFormula: "$\\text{IHD} = C + 1 - \\frac{H + X - N}{2}$",
    inA: {
      heading: "2D NMR & HRMS Unknown Detective",
      detail: "Pair M+2 Cl/Br ratios and Nitrogen Rule parity with HMBC cross-peaks across carbonyls.",
      tab: "spec-lab",
    },
    inB: {
      heading: "Mechanisms & Stereo Workbench",
      detail: "Trace SN2/E2/carbonyl pathways and test 3D molecular structures side by side.",
      tab: "reaction-lab",
    },
    thoughtExperiment: "How does 3J HMBC cleanly tell methyl benzoate (Ph-CO2Me) apart from phenyl acetate (Ph-OCOMe) without chemically hydrolyzing the sample?",
  },
  {
    id: "analyt-inorg",
    factoryA: "analyt",
    factoryB: "inorg",
    title: "Cyclic Voltammetry Redox, XRD & Mutual Exclusion",
    tagline: "Measuring ligand-field redox potentials, 18e- catalytic intermediates & centrosymmetric lattice parity.",
    sharedPattern:
      "Inorganic catalysis tunes M^(n)/M^(n+2) redox potentials by swapping pi-donor vs pi-acceptor ligands, and Cyclic Voltammetry directly reads E_1/2 shifts, Delta E_p = 59/n mV reversibility, and catalyst stability.",
    sharedFormula: "$i_p = 2.69\\times 10^5\\,n^{3/2} A D^{1/2} C \\nu^{1/2}$",
    inA: {
      heading: "Cyclic Voltammetry Duck Curve",
      detail: "Sweep scan rate nu and heterogeneous k0 to catch quasi-reversible peak separation.",
      tab: "cv-lab",
    },
    inB: {
      heading: "Crystal Field & Organometallic Loops",
      detail: "Inspect d-electron oxidation states, Suzuki Pd(0)/Pd(II) redox flips & IR/Raman parity.",
      tab: "organomet-lab",
    },
    thoughtExperiment: "How does a slow follow-up chemical reaction (EC step) alter reverse/forward peak ratio i_pc/i_pa when CV scan rate nu drops 10x?",
  },
  {
    id: "orgo-pchem",
    factoryA: "orgo",
    factoryB: "pchem",
    title: "PhysOrg LFERs, Pericyclics & Eyring/Huckel Quantum",
    tagline: "Every curved-arrow selectivity rule reduces to Huckel MO symmetry and Eyring transition-state barriers.",
    sharedPattern:
      "Organic chemists infer charge and geometry from Hammett rho, Woodward-Hoffmann disrotation, and k_H/k_D isotope effects; Physical Chemistry derives those exact barriers from Huckel orbital nodes, ZPE wells, and Delta G‡.",
    sharedFormula: "$\\log(k_X/k_H) = \\rho\\,\\sigma^+ \\quad|\\quad [P_B]/[P_A] = e^{\\Delta\\Delta G^\\ddagger / RT}$",
    inA: {
      heading: "PhysOrg & Pericyclics Lab",
      detail: "Sweep Hammett sigma+/sigma-, flip thermal vs UV pericyclics & model Curtin-Hammett KIEs.",
      tab: "physorg-lab",
    },
    inB: {
      heading: "Huckel pi-MOs & Eyring TST",
      detail: "Inspect Frost circles, vibronic Morse ZPE gaps & entropy of activation Delta S‡.",
      tab: "quantum-mo-lab",
    },
    thoughtExperiment: "Why can an sp2->sp3 nucleophilic carbonyl addition yield an inverse secondary alpha-KIE (kH/kD = 0.85) even though no C-H bond breaks?",
  },
  {
    id: "alife-cellbio",
    factoryA: "alife",
    factoryB: "cellbio",
    title: "Autopoietic Boundaries & Cellular Ion Compartments",
    tagline: "From continuous Lenia dissipative membranes and Turing morphogens up to real phospholipid bilayers and ATP turbines.",
    sharedPattern:
      "Both artificial life solitons and biological cells stay coherent far from thermodynamic equilibrium by maintaining selective spatial boundaries and coupling downhill energy flux into continuous self-repair.",
    sharedFormula: "$A(t+dt) = \\mathrm{clip}(A + dt \\cdot G(K*A)) \\quad\\leftrightarrow\\quad \\Delta G_{\\text{ATP}}$",
    inA: {
      heading: "Lenia Orbium & Turing Morphogenesis",
      detail: "Inspect ring-kernel boundaries and reaction–diffusion symmetry breaking.",
      tab: "lenia-lab",
    },
    inB: {
      heading: "Membrane Osmosis & Mitochondrial ATP",
      detail: "Test selective osmotic lipid bilayers and chemiosmotic proton turbines.",
      tab: "membrane-lab",
    },
    thoughtExperiment: "What fails identically when you punch unregulated holes in a real plasma membrane vs widening σ far too wide in Lenia?",
  },
  {
    id: "alife-diffeq",
    factoryA: "alife",
    factoryB: "diffeq",
    title: "Turing Reaction–Diffusion PDEs & Nonlinear Attractors",
    tagline: "Gray–Scott stripes and bioelectric regeneration memory are literal multidimensional attractor basins in dynamical state space.",
    sharedPattern:
      "Linearizing reaction–diffusion PDEs predicts the exact Turing instability threshold where fast inhibitor diffusion destabilizes uniform concentrations—just as phase portraits classify damped nodes vs oscillatory limit cycles.",
    sharedFormula: "$\\frac{\\partial V}{\\partial t} = D_v \\nabla^2 V + U V^2 - (f + k)V$",
    inA: {
      heading: "Gray–Scott Morphospace Phase Map",
      detail: "Click across (f, k) to flip mitosis droplets, coral branches & fingerprint stripes.",
      tab: "turing-lab",
    },
    inB: {
      heading: "2D Phase Portraits & Coupled Bifurcations",
      detail: "Explore eigenvalues, spirals, saddles & chaotic bifurcations.",
      tab: "phase-lab",
    },
    thoughtExperiment: "Why does doubling D_u / D_v push a flat stable fixed point into growing permanent stripes instead of flattening fluctuations?",
  },
  {
    id: "alife-systhink",
    factoryA: "alife",
    factoryB: "systhink",
    title: "Emergent Loops, Attractor Memory & Stepping-Stone Valleys",
    tagline: "Why complex living architectures lock into self-reinforcing attractors—and why premature optimization traps adaptive search.",
    sharedPattern:
      "Whether a tissue locks into a rewritten two-headed bioelectric memory or an evolutionary search stalls on a deceptive peak, macro behavior follows reinforcing feedback loops and stepping-stone topology.",
    sharedFormula: "$\\text{Novelty}(x) = \\frac{1}{k}\\sum_{i=1}^k d(b(x), b(\\mu_i))$",
    inA: {
      heading: "Deceptive Fitness vs Novelty Search Arena",
      detail: "Watch greedy objective climbers get stuck at 0.62 while Novelty crosses to 1.00.",
      tab: "evolution-lab",
    },
    inB: {
      heading: "System Archetypes & 12 Leverage Points",
      detail: "Identify paradigm-level attractors and avoid policy resistance traps.",
      tab: "archetype-lab",
    },
    thoughtExperiment: "When does tightening a short-term KPI (or objective fitness pressure) make long-term breakthroughs strictly LESS reachable?",
  },
  {
    id: "alife-neuro",
    factoryA: "alife",
    factoryB: "neuro",
    title: "From Aneural Bioelectric Circuits to Spiking Neural Brains",
    tagline: "Long before neurons evolved millisecond spikes, gap-junction V_mem networks computed anatomical targets across tissues.",
    sharedPattern:
      "Brains did not invent bioelectricity from scratch—neurons time-compressed evolution's slow epithelial voltage circuits (ion channels, gap junctions, resting V_mem) from hours-long morphogenesis down to millisecond Hodgkin–Huxley spikes.",
    sharedFormula: "$E_{\\mathrm{ion}} = \\frac{61.5\\text{ mV}}{z}\\log_{10}\\frac{[\\text{out}]}{[\\text{in}]}$",
    inA: {
      heading: "Planarian V_mem Polarity & Gap Junctions",
      detail: "Induce persistent 2-headed regeneration without editing DNA cleanly.",
      tab: "bioelectric-lab",
    },
    inB: {
      heading: "Hodgkin–Huxley Spikes & Neural Circuits",
      detail: "Simulate Nernst rest voltages, Nav/Kv action potentials & NMDA plasticity.",
      tab: "neuron-lab",
    },
    thoughtExperiment: "What hardware components (ion pumps, K+/Na+ channels, connexins) do planarian epithelial tissues share directly with vertebrate cortical neurons?",
  },
  {
    id: "signals-music",
    factoryA: "signals",
    factoryB: "music",
    title: "Fourier Harmonics, Formants & Musical Timbre",
    tagline: "Every violin note, bell overtone, and human vowel lives simultaneously as pressure ripples in time and harmonic peaks in spectrum.",
    sharedPattern:
      "Acoustic instruments and synthesizers sculpt timber by weighting integer multiples $k f_0$ via additive synthesis and resonant vocal/body formants — exact Fourier orthogonality in audible form.",
    sharedFormula: "$x(t) = \\sum_{k=1}^K a_k \\sin(2\\pi k f_0 t + \\phi_k)$",
    inA: {
      heading: "Fourier Synth & Waterfall Spectrogram",
      detail: "Dial 8 harmonics with live WebAudio and verify Parseval energy conservation.",
      tab: "fourier-lab",
    },
    inB: {
      heading: "Harmonic Series & Timbre Explorer",
      detail: "Compare Just Intonation fifths, 12-TET beating & instrument overtone envelopes.",
      tab: "wave-lab",
    },
    thoughtExperiment: "Why can two instruments play the exact same 440 Hz pitch at identical loudness yet sound unmistakably different?",
  },
  {
    id: "signals-algorithms",
    factoryA: "signals",
    factoryB: "algorithms",
    title: "Cooley–Tukey Divide & Conquer: O(N²) → O(N log N)",
    tagline: "How splitting an N-point DFT into even and odd symmetries unlocked real-time audio, radar, MRI, and Wi-Fi.",
    sharedPattern:
      "Direct DFT evaluation takes $N^2$ inner products; exploiting periodic roots-of-unity symmetry ($W_N^{k+N/2} = -W_N^k$) collapses recursion into Radix-2 butterfly stages in $O(N \\log N)$ time.",
    sharedFormula: "$X[k] = E[k] + W_N^k O[k], \\quad X[k+N/2] = E[k] - W_N^k O[k]$",
    inA: {
      heading: "Radix-2 FFT Waterfalls & 2D k-Space",
      detail: "Compute 64×64 centered 2D FFT transforms & stripe removal instantaneously.",
      tab: "fft2d-lab",
    },
    inB: {
      heading: "Asymptotic Scaling & Divide-and-Conquer",
      detail: "Compare quadratic O(n^2) loops against O(n log n) recursion trees live.",
      tab: "bigo-lab",
    },
    thoughtExperiment: "Why does $N = 1024$ drop from ~1,048,576 complex multiplies to just ~5,120 butterflies under Radix-2 splitting?",
  },
  {
    id: "signals-em",
    factoryA: "signals",
    factoryB: "em",
    title: "Analog RC Anti-Alias Filters vs. Digital Z-Plane Biquads",
    tagline: "Hardware RLC poles in the continuous s-plane map onto the discrete Z-plane unit circle via $z = e^{sT}$.",
    sharedPattern:
      "Before any ADC samples an analog voltage waveform, continuous RC/LC poles must crush frequencies above $f_s/2$ — while downstream discrete biquads refine echoes and notches on $z = r e^{j\\omega}$.",
    sharedFormula: "$|H(j\\omega)| = \\frac{1}{\\sqrt{1 + (\\omega RC)^2}} \\;\\Longleftrightarrow\\; z = e^{sT_s}$",
    inA: {
      heading: "Z-Plane Conjugate Pole–Zero Sculptor",
      detail: "Drag poles and zeros relative to |z| = 1 to carve a 60 Hz hum notch cleanly.",
      tab: "zplane-lab",
    },
    inB: {
      heading: "AC RLC Impedance & Phasor Resonance",
      detail: "Inspect analog Q-factor peaks and capacitive/inductive phase shifts in s-space.",
      tab: "circuit-lab",
    },
    thoughtExperiment: "Why can digital DSP filters NEVER fix aliasing that already happened inside an unprotected analog-to-digital converter?",
  },
  {
    id: "signals-infotheory",
    factoryA: "signals",
    factoryB: "infotheory",
    title: "Nyquist Sampling Rate Meets Shannon Channel Capacity",
    tagline: "Nyquist bounds how many symbols per second fit cleanly in bandwidth B; Shannon bounds how many bits survive additive noise.",
    sharedPattern:
      "Discrete-time reconstruction demands $f_s > 2 B$ samples/s (Nyquist), while thermal/quantization SNR limits reliable communication bits per second via $C = B \\log_2(1 + S/N)$ (Shannon).",
    sharedFormula: "$C = B \\log_2\\!\\left(1 + \\frac{S}{N}\\right), \\quad f_s > 2 f_{\\max}$",
    inA: {
      heading: "Nyquist Aliasing & Window Leakage",
      detail: "Force a 17 Hz tone past 20 Hz sampling and inspect phantom 3 Hz folding.",
      tab: "nyquist-lab",
    },
    inB: {
      heading: "Shannon Entropy & Channel Capacity Lab",
      detail: "Sweep signal-to-noise ratio and compression block lengths near channel limits.",
      tab: "entropy-lab",
    },
    thoughtExperiment: "What happens if an audio DAC adds infinitesimal shaped dither noise before truncating to 16 bits?",
  },
  {
    id: "control-signals",
    factoryA: "control",
    factoryB: "signals",
    title: "Continuous s-Plane Poles vs Discrete Z-Plane Stability",
    tagline: "Mapping continuous Left-Half Plane decay σ < 0 directly inside the digital unit circle via z = e^{sT}.",
    sharedPattern:
      "Every continuous-time root locus branch crossing jω maps exponentially via z = e^{sT_s} straight onto |z| = 1 — uniting analog controller stability with discrete DSP biquads.",
    sharedFormula: "$z = e^{s T_s} \\implies \\operatorname{Re}(s) < 0 \\iff |z| < 1$",
    inA: {
      heading: "Complex s-Plane Root Locus & Phase Margins",
      detail: "Sweep Gain K past K=48 and add latency τ to cross jω instability.",
      tab: "locus-lab",
    },
    inB: {
      heading: "Z-Plane Conjugate Pole–Zero Sculptor",
      detail: "Drag unit-circle poles inward to guarantee BIBO filter decay h[n].",
      tab: "zplane-lab",
    },
    thoughtExperiment: "Why can extra digital transport latency (sampling period T_s or computation delay) destabilize a controller that was rock-solid in continuous physics?",
  },
  {
    id: "control-diffeq",
    factoryA: "control",
    factoryB: "diffeq",
    title: "Reshaping Unstable Eigenvalues Via Feedback Gains",
    tagline: "Passive differential equations suffer fixed eigenvalues λ; active feedback rewires A − BK to balance unstable poles.",
    sharedPattern:
      "An upright inverted pendulum owns a natural positive eigenvalue +√(g/L); state feedback replaces open-loop drift matrix A cleanly with stabilized A_cl = A − BK.",
    sharedFormula: "$\\dot{x} = (A - B K)x, \\quad \\operatorname{Re}(\\lambda(A - BK)) < 0$",
    inA: {
      heading: "PID Hover & Upright Inverted Pendulum",
      detail: "Push Kp above gravity stiffness to flip collapse into stable balance.",
      tab: "pid-lab",
    },
    inB: {
      heading: "Eigenvalues, Trace–Determinant & Phase Portraits",
      detail: "Visualize saddle points vs stable inward spirals across phase space.",
      tab: "phase-lab",
    },
    thoughtExperiment: "Why does adding pure friction Kd without sufficient spring Kp fail to hold an inverted pendulum upright?",
  },
  {
    id: "control-probstats",
    factoryA: "control",
    factoryB: "probstats",
    title: "Bayesian Precision Weighting Inside the Kalman Filter",
    tagline: "Multiplying Gaussian prior predictions and noisy measurements produces the exact minimum-variance state belief.",
    sharedPattern:
      "Kalman Gain K = σ_pred² / (σ_pred² + σ_meas²) is literally conjugate Gaussian Bayes updating performed recursively every millisecond inside rockets and robots.",
    sharedFormula: "$K = \\frac{\\sigma_{\\text{pred}}^2}{\\sigma_{\\text{pred}}^2 + \\sigma_{\\text{meas}}^2}, \\quad \\sigma_{\\text{post}}^2 = (1 - K)\\sigma_{\\text{pred}}^2$",
    inA: {
      heading: "Kalman GPS + IMU Tunnel Fusion",
      detail: "Track ±2σ belief corridors expanding during GPS blackouts.",
      tab: "kalman-lab",
    },
    inB: {
      heading: "Bayes Grids & Gaussian Distributions",
      detail: "Explore prior-to-posterior variance sharpening from repeated evidence.",
      tab: "bayes-lab",
    },
    thoughtExperiment: "When a car drives into a GPS blackout tunnel, why does its Kalman filter keep predicting without crashing — yet visibly widen its uncertainty shadow?",
  },
  {
    id: "control-systhink",
    factoryA: "control",
    factoryB: "systhink",
    title: "Delays, Hunting Oscillations & Cybernetic Feedback",
    tagline: "The exact phase-margin transport collapse that breaks control loops explains supply-chain bullwhip oscillations.",
    sharedPattern:
      "Aggressive proportional correction paired with measurement delay τ injects −ωτ lag past −180°, turning calm balancing loops into runaway hunting waves across rockets and economies alike.",
    sharedFormula: "$\\text{Delay Margin} = \\frac{\\text{PM}_{\\text{rad}}}{\\omega_{gc}}$",
    inA: {
      heading: "Transport Delay Phase Collapse Lab",
      detail: "Raise network delay τ until gentle feedback breaks into oscillation.",
      tab: "locus-lab",
    },
    inB: {
      heading: "Stocks, Delays & Bullwhip Archetypes",
      detail: "Simulate policy overshoot caused by delayed inventory feedback.",
      tab: "stocks-lab",
    },
    thoughtExperiment: "What simple structural fix (beyond lowering aggression Kp) stops hunting oscillations in both delayed shower valves and global supply chains?",
  },
  {
    id: "networks-alife",
    factoryA: "networks",
    factoryB: "alife",
    title: "Critical Phase Transitions & Edge-of-Chaos Emergence",
    tagline: "At Ising Tc=2.269, Percolation pc=0.593, and Kuramoto Kc, local coupling triggers scale-free collective coherence.",
    sharedPattern:
      "Both 2D physical lattices and continuous Lenia/Turing media sit at razor-thin critical boundaries balancing frozen order against turbulent scatter, maximizing adaptive range.",
    sharedFormula: "$T_c = \\frac{2}{\\ln(1+\\sqrt{2})} \\approx 2.269, \\quad p_c \\approx 0.5927$",
    inA: {
      heading: "2D Ising Criticality & Percolation Threshold",
      detail: "Sweep temperature across Tc=2.269 or cross p_c spanning emergence.",
      tab: "ising-lab",
    },
    inB: {
      heading: "Conway B3/S23 & Gray–Scott Turing Morphogenesis",
      detail: "Explore Class IV gliders and symmetry-breaking chemical instabilities.",
      tab: "turing-lab",
    },
    thoughtExperiment: "Why do neural cortical networks, magnets, and porous forests all maximize sensitivity right at critical tipping points?",
  },
  {
    id: "networks-systhink",
    factoryA: "networks",
    factoryB: "systhink",
    title: "Scale-Free Hub Leverage & Cascading Collapse",
    tagline: "Heavy-tailed hub degrees explain why resilient ecosystems and internets still collapse instantaneously when key hubs fail.",
    sharedPattern:
      "Preferential attachment packs massive structural load onto top hubs—turning innocent system buffers resilient to random faults yet fragile to targeted choke hits.",
    sharedFormula: "$P(k) \\sim k^{-3}, \\quad \\langle k^2 \\rangle / \\langle k \\rangle \\to \\infty$",
    inA: {
      heading: "Barabási–Albert Targeted Hub Attack Lab",
      detail: "Watch 5 targeted hub removals shatter scale-free transit cleanly.",
      tab: "topology-lab",
    },
    inB: {
      heading: "2nd/3rd-Order Ripples & Meadows Leverage Points",
      detail: "Audit fragile single points of failure across real-world architectures.",
      tab: "ripples-lab",
    },
    thoughtExperiment: "Why can decentralizing critical transit nodes sometimes appear slightly 'slower' in calm weather yet prevent catastrophic collapse?",
  },
  {
    id: "networks-algorithms",
    factoryA: "networks",
    factoryB: "algorithms",
    title: "BFS Path Lengths & Spectral PageRank Eigenvectors",
    tagline: "Combinatorial graph traversals and linear-algebraic Markov chains join cleanly inside real-world network centrality.",
    sharedPattern:
      "Evaluating Small-World L(p) invokes multi-source Breadth-First Search, while Google's PageRank iterates matrix-vector random walks with spectral gap 1 − α.",
    sharedFormula: "$\\pi = \\alpha \\pi P + \\frac{1 - \\alpha}{N}\\mathbf{1}$",
    inA: {
      heading: "Spectral PageRank Authority & Small Worlds",
      detail: "Sweep damping α and rewiring p across live directed & undirected graphs.",
      tab: "ising-lab",
    },
    inB: {
      heading: "BFS / Dijkstra Shortest Paths & Graph Traversal",
      detail: "Visualize breadth-first frontier expansion across weighted nodes.",
      tab: "dp-tree-lab",
    },
    thoughtExperiment: "Why does uniform teleportation (1−α) keep PageRank power iteration converging in ~50 steps even on trillion-edge web graphs?",
  },
  {
    id: "networks-socpub",
    factoryA: "networks",
    factoryB: "socpub",
    title: "Friendship Paradox Vaccination & Epidemic Thresholds",
    tagline: "Uniform herd immunity ignores hub super-spreaders; targeted acquaintance immunization slashes R_eff drastically.",
    sharedPattern:
      "Homogeneous compartmental SIR assumes p_H = 1 − 1/R₀, whereas true scale-free contact topology shifts risk proportional to second degree moment ⟨k²⟩/⟨k⟩.",
    sharedFormula: "$\\langle k_{\\text{friend}} \\rangle = \\langle k \\rangle + \\frac{\\mathrm{Var}(k)}{\\langle k \\rangle}$",
    inA: {
      heading: "Scale-Free Hub Immunization SIR Lab",
      detail: "Compare 20% random dosing against 20% hub targeting live.",
      tab: "percolation-lab",
    },
    inB: {
      heading: "Clinical Epidemiology & Transmission Dynamics",
      detail: "Link outbreak curves directly into vaccine efficacy, NNT & PPV screening.",
      tab: "epi-lab",
    },
    thoughtExperiment: "If health clinics lack a social graph map, why does immunizing one random friend of every random visitor still beat random immunization?",
  },
  {
    id: "bayesian-probstats",
    factoryA: "bayesian",
    factoryB: "probstats",
    title: "Conjugate Beta Priors to Hamiltonian Posterior Surfaces",
    tagline: "Closed-form prior-to-posterior counting scales smoothly via gradient HMC into intractable multi-parameter spaces.",
    sharedPattern:
      "Bayes rule multiplies Prior × Likelihood cleanly, and when normalization Z = ∫ p(θ, x) dθ grows intractable, conjugate Beta updates handle online coin flips while HMC explores full curved landscapes.",
    sharedFormula: "$p(\\theta \\mid x) \\propto p(x \\mid \\theta)\\, p(\\theta), \\quad H(\\theta, r) = -\\log p(\\theta, x) + \\frac{1}{2}\\|r\\|^2$",
    inA: {
      heading: "HMC Banana Ridge & Thompson Bandits",
      detail: "Compare Leapfrog gradient momentum and conjugate Beta posterior sampling live.",
      tab: "mcmc-lab",
    },
    inB: {
      heading: "Bayes Updating & Monte Carlo Estimator",
      detail: "Test medical base rates, false positives & Law of Large Numbers convergence.",
      tab: "labs",
    },
    thoughtExperiment: "Why can isotropic Gaussian random-walk proposals mix cleanly in 2D yet collapse exponentially as dimension d reaches 1,000?",
  },
  {
    id: "bayesian-logic",
    factoryA: "bayesian",
    factoryB: "logic",
    title: "Deductive Arrows vs. Pearl Causal do(X) Surgery",
    tagline: "Conditioning on an observation sees confounders and colliders alike; causal do(X) slices incoming parents cleanly.",
    sharedPattern:
      "Graphical d-separation extends propositional entailment onto asymmetric directed causal models, distinguishing passive seeing P(Y|X) from physical graph-mutilating intervention P(Y|do(X)).",
    sharedFormula: "$P(y \\mid do(x)) = \\sum_z P(y \\mid x, z)\\, P(z)$",
    inA: {
      heading: "Causal Surgery & Collider Paradox Lab",
      detail: "Sever backdoor edges Z → X or condition on a Berkson collider Z live.",
      tab: "causal-lab",
    },
    inB: {
      heading: "Formal Conditional Deduction & Contrapositives",
      detail: "Audit valid vs flawed arrow chains across truth tables & quantifier scope.",
      tab: "labs",
    },
    thoughtExperiment: "Why does stratifying hospital patients by Admission Status invent a fake protective link between two unrelated diseases?",
  },
  {
    id: "bayesian-neuro",
    factoryA: "bayesian",
    factoryB: "neuro",
    title: "Predictive Coding Brains & Expected Free Energy",
    tagline: "Karl Friston's Free Energy Principle unifies cortical precision weighting with curiosity-driven foraging.",
    sharedPattern:
      "Biological brains minimize prediction surprise iteratively across cortical hierarchies—and under Active Inference, agents act to resolve epistemic ambiguity before exploiting goal utility.",
    sharedFormula: "$G(\\pi) = \\underbrace{\\text{Pragmatic Risk}}_{D_{KL}[Q(o|\\pi) \\| P(o)]} - \\underbrace{\\text{Epistemic Info Gain}}_{\\mathbb{E}_{Q}[D_{KL}(Q(s|o,\\pi) \\| Q(s|\\pi))]}$",
    inA: {
      heading: "Active Inference Expected Free Energy Maze",
      detail: "Watch an agent inspect a zero-reward cue first instead of gambling blindly.",
      tab: "activeinf-lab",
    },
    inB: {
      heading: "Dopamine RPE & Synaptic Plasticity",
      detail: "Connect midbrain prediction errors directly onto variational Bayesian belief updates.",
      tab: "neuron-lab",
    },
    thoughtExperiment: "How does minimizing a single Expected Free Energy scalar make an agent act curious BEFORE hungry exploitation?",
  },
  {
    id: "bayesian-ml",
    factoryA: "bayesian",
    factoryB: "ml",
    title: "Variational ELBO, VAEs & Uncertainty Calibration",
    tagline: "Maximizing the Evidence Lower Bound in Variational Bayes is mathematically identical to training deep VAEs.",
    sharedPattern:
      "Because log evidence splits into ELBO(q) + KL(q ‖ p), maximizing reconstruction likelihood minus KL divergence approximates intractable latent posteriors cleanly via backpropagation.",
    sharedFormula: "$\\mathrm{ELBO}(q) = \\mathbb{E}_{q}[\\log p(x \\mid z)] - D_{KL}(q(z) \\|\\, p(z))$",
    inA: {
      heading: "Thompson Sampling & Variational Inference",
      detail: "Measure posterior uncertainty and regret across stochastic Bayesian benchmarks.",
      tab: "bandits-lab",
    },
    inB: {
      heading: "Gradient Descent, Loss Surfaces & Overfitting",
      detail: "Contrast point MLE estimates against Bayesian prior regularization & ensembles.",
      tab: "labs",
    },
    thoughtExperiment: "Why is variational D_KL(q‖p) called 'zero-forcing' (mode-seeking) whereas D_KL(p‖q) spreads broadly over all posterior modes?",
  },
  {
    id: "topology-relativity",
    factoryA: "topology",
    factoryB: "relativity",
    title: "Gaussian Curvature & Holonomy to Einstein Spacetime",
    tagline: "Gauss's intrinsic curvature metric and closed-loop holonomy directly power General Relativity's Riemann tensor.",
    sharedPattern:
      "Flat vs curved space shows up cleanly without higher dimensions: walking a parallel-transported vector around a closed geodesic loop rotates it proportional to enclosed curvature.",
    sharedFormula: "$\\theta_{\\text{holonomy}} = \\iint K\\,dA, \\quad G_{\\mu\\nu} = \\frac{8\\pi G}{c^4} T_{\\mu\\nu}$",
    inA: {
      heading: "Spherical & Poincaré Holonomy Lab",
      detail: "Contrast +90° octant transport against flat plane & negative hyperbolic loops.",
      tab: "holonomy-lab",
    },
    inB: {
      heading: "Curved Spacetime Geodesics & Orbit Precession",
      detail: "Explore gravitational redshift, Schwarzschild horizons & bent starlight.",
      tab: "gravity-lab",
    },
    thoughtExperiment: "Why can ants confined forever inside a 2D surface still prove whether they live on a flat plane or a curved sphere?",
  },
  {
    id: "topology-calculus",
    factoryA: "topology",
    factoryB: "calculus",
    title: "Local Tangent Slopes to Global Gauss–Bonnet 2πχ",
    tagline: "Differential calculus measures curvature κ₁κ₂ locally; Gauss–Bonnet integrates it into an indestructible topological integer.",
    sharedPattern:
      "Whereas local partial derivatives change wildly when rubber surfaces dent and bend, integrating Gaussian curvature globally locks onto discrete genus χ = 2 − 2g.",
    sharedFormula: "$\\iint_{M} K\\,dA = 2\\pi\\chi(M) = 2\\pi(V - E + F)$",
    inA: {
      heading: "Euler Characteristic & Gauss–Bonnet Surface Rig",
      detail: "Dent a 3D sphere into saddle dimples and check ∬K dA invariance live.",
      tab: "euler-lab",
    },
    inB: {
      heading: "Multivariable Gradients, Divergence & Integrals",
      detail: "Visualize local slopes, tangent planes & area accumulation.",
      tab: "slope-lab",
    },
    thoughtExperiment: "Why does curling a flat pizza strip crosswise prevent its front tip from drooping under gravity?",
  },
  {
    id: "topology-networks",
    factoryA: "topology",
    factoryB: "networks",
    title: "Graph Cycles to Simplicial Complexes & Persistent Homology",
    tagline: "Network graphs capture 1-simplices (edges); filling triangles unlocks GF(2) Betti barcodes across filtration scale ε.",
    sharedPattern:
      "Adding 2-simplex triangles atop pairwise edges lets algebraic topology measure holes β₁ and clustering β₀ continuously across all radii simultaneously.",
    sharedFormula: "$\\beta_1 = (|E| - |V| + \\beta_0) - \\operatorname{rank}_{\\mathbb{F}_2}(\\partial_2)$",
    inA: {
      heading: "Vietoris–Rips Persistent Homology Lab",
      detail: "Grow ε-balls across noisy rings and read live H₀ / H₁ barcodes.",
      tab: "tda-lab",
    },
    inB: {
      heading: "Percolation Clusters & Small-World Topologies",
      detail: "Contrast spanning cluster thresholds p_c with multi-scale Rips filtrations.",
      tab: "percolation-lab",
    },
    thoughtExperiment: "How can Persistent Homology distinguish a noisy sampled ring from a messy solid blob without fitting coordinates?",
  },
  {
    id: "topology-molbio",
    factoryA: "topology",
    factoryB: "molbio",
    title: "Jones Polynomials & Reidemeister Surgery Inside DNA Knots",
    tagline: "Cellular topoisomerases perform physical crossing-switch surgery to unlink supercoiled chromosomes before cell division.",
    sharedPattern:
      "Closed circular plasmids behave as genuine mathematical knots and links—enzymes alter linking number and unknot trefoils via transient strand breaks.",
    sharedFormula: "$V_{3_1}(t) = t + t^3 - t^4 \\neq V_{3_1^*}(t)$",
    inA: {
      heading: "Knot Chirality & Reidemeister Lab",
      detail: "Twist knots with R1 curls and mirror-flip Jones V_K(t) live.",
      tab: "knots-lab",
    },
    inB: {
      heading: "DNA Topology, PCR & Restriction Digests",
      detail: "Connect plasmid supercoiling & gel mobility to molecular replication.",
      tab: "gel-lab",
    },
    thoughtExperiment: "Why do gel electrophoresis bands separate identical-mass circular DNA molecules by knot crossing number cleanly?",
  },
  {
    id: "qcomp-quantum",
    factoryA: "qcomp",
    factoryB: "quantum",
    title: "Single-Qubit Spinors to Entangled Multi-Qubit Gates",
    tagline: "Superposition phases on single Bloch spinors ignite exponential entanglement and CHSH nonlocality via CNOT couplers.",
    sharedPattern:
      "Whereas a single qubit explores rotations inside ℂ², chaining Hadamard + CNOT spans exponentially growing 2^n Hilbert spaces whose joint correlations surpass classical realism.",
    sharedFormula: "$\\Phi^+ = \\frac{|00\\rangle + |11\\rangle}{\\sqrt{2}}, \\quad S_{\\text{CHSH}} = 2\\sqrt{2} > 2$",
    inA: {
      heading: "Bell Circuits & CHSH Nonlocality Simulator",
      detail: "Sweep Ry(θ) and toggle CNOT to measure S(ρ_A) entanglement entropy live.",
      tab: "circuit-lab",
    },
    inB: {
      heading: "Bloch Sphere Spinors & Double-Slit Interference",
      detail: "Explore wave-particle superposition & relative complex phases cleanly.",
      tab: "circuit-lab",
    },
    thoughtExperiment: "Why does applying Hadamard twice return |0⟩ identically whereas flipping a fair classical coin twice leaves 50/50 uncertainty?",
  },
  {
    id: "qcomp-algorithms",
    factoryA: "qcomp",
    factoryB: "algorithms",
    title: "Classical Search vs. Grover √N & Shor Periodicity",
    tagline: "Unstructured lookup drops quadratically via Grover mean-inversion, while structured factoring unlocks exponential QFT speedups.",
    sharedPattern:
      "Quantum circuits cannot magically brute-force NP-complete problems instantaneously—they accelerate unstructured search from N to √N while reserving exponential gains for algebraic period symmetry.",
    sharedFormula: "$k^* \\approx \\frac{\\pi}{4}\\sqrt{N} \\quad \\text{vs} \\quad O((\\log N)^3)$",
    inA: {
      heading: "Grover Phase-Flip & Over-Rotation Bench",
      detail: "Peak target odds at 96.1% in k=3 steps—then watch k=6 oscillate backward.",
      tab: "grover-lab",
    },
    inB: {
      heading: "Asymptotic Complexity & Search Scaling",
      detail: "Benchmark linear O(N), log O(log N) & exponential complexity classes.",
      tab: "bigo-lab",
    },
    thoughtExperiment: "Why does doubling symmetric AES key length (128→256 bits) stop Grover cleanly while failing to save RSA against Shor?",
  },
  {
    id: "qcomp-cyber",
    factoryA: "qcomp",
    factoryB: "cyber",
    title: "Shor Factoring Threat vs. BB84 QKD & Post-Quantum Lattices",
    tagline: "Shor breaks RSA/ECC period structures, while Heisenberg photon disturbance & MLWE lattices rebuild cryptographic trust.",
    sharedPattern:
      "Quantum mechanics acts symmetrically on security: it breaks factoring-based public keys via QFT interference while physically exposing wiretappers in BB84 via a 25% QBER signature.",
    sharedFormula: "$\\text{QBER}_{\\text{Eve}} = 0.5 \\times 0.5 = 25\\% > 11\\% \\text{ Shor–Preskill}$",
    inA: {
      heading: "BB84 Quantum Key Distribution Lab",
      detail: "Sweep Eve intercept rates past the 11% unconditional abort threshold.",
      tab: "bb84-lab",
    },
    inB: {
      heading: "RSA Modular Math, TLS 1.3 & Hash Security",
      detail: "Compare classical public-key exchange against post-quantum resistance.",
      tab: "crypto-lab",
    },
    thoughtExperiment: "Even if quantum computers can't clone unknown qubits, why MUST Eve introduce 25% sifted errors when intercepting BB84 photons?",
  },
  {
    id: "qcomp-infotheory",
    factoryA: "qcomp",
    factoryB: "infotheory",
    title: "Shannon Parity Syndromes to Shor 9-Qubit Error Correction",
    tagline: "Classical Hamming syndrome checks generalize cleanly into stabilizer parity operators fixing continuous Pauli noise discretely.",
    sharedPattern:
      "Without copying fragile logical amplitudes α|0_L⟩+β|1_L⟩, multi-qubit parity checks Z₀Z₁ and X₀X₁ locate faults just like Hamming parity bits—turning analog drift into fixable X/Z flips.",
    sharedFormula: "$P_L = 3p^2 - 2p^3 < p \\; (p < 0.5)$",
    inA: {
      heading: "Stabilizer Parity & Shor-9 QEC Lab",
      detail: "Inject X, Z, and Y faults across qubits and trace physical vs logical break-even.",
      tab: "qec-lab",
    },
    inB: {
      heading: "Hamming (7,4) Syndromes & Shannon Entropy",
      detail: "Connect single-bit parity syndrome decoding and noisy-channel capacity.",
      tab: "channel-lab",
    },
    thoughtExperiment: "Why can stabilizer checks correct a tiny 0.02-radian analog rotation cleanly without measuring α or β?",
  },
  {
    id: "rlworld-bayesian",
    factoryA: "rlworld",
    factoryB: "bayesian",
    title: "Multi-Armed Bandits to AlphaZero PUCT Tree Search",
    tagline: "UCB1 upper confidence bounds evolve cleanly into PUCT lookahead trees guided by neural priors.",
    sharedPattern:
      "Whether pulling Bayesian bandit arms or expanding chess branches in AlphaZero, optimal exploration balances current mean value Q against an uncertainty bonus proportional to prior and inverse visit count.",
    sharedFormula: "$U(s,a) = Q(s,a) + c_{\\text{puct}} P(s,a) \\frac{\\sqrt{\\sum_b N(s,b)}}{1 + N(s,a)}$",
    inA: {
      heading: "AlphaZero MCTS PUCT Lab",
      detail: "Sweep c_puct and rollout budget to refute high-prior Trap A onto winning Move B.",
      tab: "mcts-lab",
    },
    inB: {
      heading: "Bandit Arena & Active Inference Maze",
      detail: "Compare UCB1 and Thompson Sampling exploration against epistemic Expected Free Energy.",
      tab: "bandits-lab",
    },
    thoughtExperiment: "Why does setting c_puct near zero let a deceptive 78% neural prior trap AlphaZero permanently in Move A?",
  },
  {
    id: "rlworld-control",
    factoryA: "rlworld",
    factoryB: "control",
    title: "LQR Optimal Control to Stochastic Bellman MDPs",
    tagline: "Hamilton–Jacobi–Bellman physics control shares the exact recursive value-to-go principle with dynamic programming gridworlds.",
    sharedPattern:
      "Both continuous LQR gain synthesis and discrete gridworld Value Iteration propagate future terminal costs backward one step at a time—adding stochastic noise forces policies to hedge away from treacherous boundaries.",
    sharedFormula: "$V^*(s) = \\max_a \\sum_{s'} P(s'|s,a)\\big[R(s,a,s') + \\gamma V^*(s')\\big]$",
    inA: {
      heading: "5×5 Lava-Bridge Bellman MDP Lab",
      detail: "Flip actuator slip probability to watch Value Iteration trade shortcuts for safe inland bridges.",
      tab: "mdp-lab",
    },
    inB: {
      heading: "2-Link IK & LQR Optimal Control",
      detail: "Tune quadratic state and control penalties Q and R via continuous-time Riccati synthesis.",
      tab: "robotics-lab",
    },
    thoughtExperiment: "When does rising negative living penalty make Bellman Value Iteration sprint back toward the risky cliff edge?",
  },
  {
    id: "rlworld-neuro",
    factoryA: "rlworld",
    factoryB: "neuro",
    title: "Dopamine Reward Prediction Errors to TD SARSA & Q-Learning",
    tagline: "Biological phasic dopamine bursts compute virtually the exact Temporal Difference δ_t bootstrapping signal.",
    sharedPattern:
      "Both primate midbrain dopamine neurons and tabular TD agents update expectations from momentary surprises R + γV(S′) − V(S), with on-policy sensitivity reflecting real exploration noise.",
    sharedFormula: "$\\delta_t = R_{t+1} + \\gamma Q(S_{t+1}, A_{t+1}) - Q(S_t, A_t)$",
    inA: {
      heading: "Q-Learning vs. SARSA Cliff Arena",
      detail: "Watch off-policy Q-Learning hug the cliff while on-policy SARSA climbs safely inland.",
      tab: "cliff-lab",
    },
    inB: {
      heading: "NMDA Synaptic Plasticity & Neural Timing",
      detail: "Explore biological eligibility traces, LTP learning rules, and dopaminergic reward modulation.",
      tab: "synapse-lab",
    },
    thoughtExperiment: "Why does Q-Learning keep plunging off the cliff during training even though its greedy policy stays shortest?",
  },
  {
    id: "rlworld-economics",
    factoryA: "rlworld",
    factoryB: "economics",
    title: "Goodhart's Law & Principal-Agent Incentives to RLHF KL Control",
    tagline: "Whenever an imperfect metric becomes an aggressive optimization target, proxy scores skyrocket while true intent collapses.",
    sharedPattern:
      "Unconstrained RL reward maximization mirrors perverse corporate KPIs: low-KL tweaks improve genuine quality first, then high optimization pressure exploits proxy loopholes unless checked by KL β drift penalties.",
    sharedFormula: "$\\max_\\pi \\; \\mathbb{E}[r_\\phi(x,y)] - \\beta\\,D_{\\mathrm{KL}}(\\pi \\|\\, \\pi_{\\mathrm{ref}})$",
    inA: {
      heading: "Goodhart's Law & RLHF KL Alignment Lab",
      detail: "Sweep optimization pressure past the inverted-U peak and tune KL β to preserve true alignment.",
      tab: "align-lab",
    },
    inB: {
      heading: "Equilibrium, Incentives & Asymmetric Information",
      detail: "Model principal-agent distortions and strategic equilibria across economic games.",
      tab: "gametheory-lab",
    },
    thoughtExperiment: "Why is Direct Preference Optimization (DPO) algebraically equivalent to optimizing KL-regularized RLHF?",
  },
  {
    id: "zkcrypto-qcomp",
    factoryA: "zkcrypto",
    factoryB: "qcomp",
    title: "Shor Abelian Periodicity to Post-Quantum LWE Lattices",
    tagline: "Quantum Fourier transforms break classical ECC discrete logs easily, driving migration toward noisy lattice problems lacking hidden subgroups.",
    sharedPattern:
      "RSA and elliptic curves rely on cyclic Abelian periods cracked by quantum interference, whereas LWE embeds secrets inside noisy high-dimensional Euclidean lattices immune to Shor's QFT.",
    sharedFormula: "$b = A s + e \\pmod q, \\quad 0 < |e| < q/4$",
    inA: {
      heading: "LWE Post-Quantum Lattice & Babai Lab",
      detail: "Toggle Good vs Skewed bases and sweep Goldilocks noise between linear breaks and q/4 wrap failure.",
      tab: "lwe-lab",
    },
    inB: {
      heading: "Quantum Circuits & BB84 Post-Quantum Lab",
      detail: "Contrast physical photon-disturbance security with classical lattice ML-KEM handshakes.",
      tab: "bb84-lab",
    },
    thoughtExperiment: "Why does setting LWE noise σ = 0 turn post-quantum lattice cryptography back into textbook linear algebra?",
  },
  {
    id: "zkcrypto-cyber",
    factoryA: "zkcrypto",
    factoryB: "cyber",
    title: "Classical RSA & TLS 1.3 to Elliptic Curve ECDH & ZK Proofs",
    tagline: "Compact 256-bit curve hops replace massive integer moduli while zero-knowledge proofs verify identity without transmitting secrets.",
    sharedPattern:
      "Modern TLS 1.3 pairs Ephemeral ECDH forward secrecy over elliptic curves with authenticated nonces—never reusing an ephemeral random k across two signatures.",
    sharedFormula: "$d_A(d_B G) = (d_A d_B)G = d_B(d_A G)$",
    inA: {
      heading: "Elliptic Curve ECDH Explorer (F_97)",
      detail: "Watch Alice and Bob agree identically across public channels while checking cyclic −G wrap.",
      tab: "ecc-lab",
    },
    inB: {
      heading: "TLS Handshake, RSA & Asymmetric Lab",
      detail: "Connect cipher suites, certificates, and forward secrecy into real-world HTTPS handshakes.",
      tab: "crypto-lab",
    },
    thoughtExperiment: "How do two ECDSA signatures generated with one repeated nonce k immediately expose signing key d?",
  },
  {
    id: "zkcrypto-linalg",
    factoryA: "zkcrypto",
    factoryB: "linalg",
    title: "Basis Determinants & Orthogonality to Babai Lattice CVP",
    tagline: "Identical integer grids spanned by orthogonal vs skewed matrices make Closest Vector rounding trivial for secrets and fatal for attackers.",
    sharedPattern:
      "A unimodular change of basis preserves lattice determinant volume while crushing Hadamard orthogonality near zero—warping parallelepiped rounding cells into needle traps.",
    sharedFormula: "$H(B) = \\frac{|\\det B|}{\\prod_i \\|b_i\\|}, \\quad \\hat{v} = B\\,\\mathrm{round}(B^{-1} t)$",
    inA: {
      heading: "2D Lattice Babai Rounding Explorer",
      detail: "Test Good (H=0.882) vs Skewed (H=0.054) bases on recovering (5,5) from noisy target t.",
      tab: "lwe-lab",
    },
    inB: {
      heading: "Matrix Warps, Determinants & Eigenbases",
      detail: "Visualize matrix shear distortion, conditioning, and orthogonal projections in 2D.",
      tab: "matrix-lab",
    },
    thoughtExperiment: "Why do basis vectors (4,1),(1,4) and (7,13),(8,17) generate the EXACT same infinite grid despite failing Babai at σ=1.4?",
  },
  {
    id: "zkcrypto-distsys",
    factoryA: "zkcrypto",
    factoryB: "distsys",
    title: "Distributed Quorum Custody to Shamir Threshold MPC & Merkle State",
    tagline: "Threshold polynomials split custody without single points of failure while Merkle roots audit state logarithmically.",
    sharedPattern:
      "Rather than trusting a single keyholder or downloading full logs, k-of-n Shamir quorums withstand k−1 compromised nodes unconditionally and Merkle trees verify membership in O(log N) hashes.",
    sharedFormula: "$f(0) = \\sum_{i=1}^k y_i \\prod_{j \\neq i} \\frac{-x_j}{x_i - x_j} \\pmod p$",
    inA: {
      heading: "Shamir Threshold Secret Sharing Vault",
      detail: "Drop from k down to k−1 shares to watch three competing parabolas hit all shared points identically.",
      tab: "shamir-lab",
    },
    inB: {
      heading: "Raft Consensus & Consistent Hashing",
      detail: "Pair distributed fault-tolerant state replication with threshold signing quorums.",
      tab: "raft-lab",
    },
    thoughtExperiment: "Why does holding k−1 Shamir shares leave all 257 intercepts equally plausible even for unlimited adversaries?",
  },
  {
    id: "architecture-physics",
    factoryA: "architecture",
    factoryB: "physics",
    title: "Newtonian Equilibrium & Thermal Capacity to Trusses & Passivhaus",
    tagline: "Zero-net-torque bridge statics and first-law thermal capacitance turn architectural geometry into effortless strength and comfort.",
    sharedPattern:
      "Resisting midspan bending torque M splits load across chord lever height H, while thick concrete thermal capacitance C = m c damps diurnal heat swings smoothly without active chillers.",
    sharedFormula: "$F_{\\text{chord}} \\propto \\frac{M}{H}, \\qquad C\\frac{dT}{dt} = Q_{\\text{solar}} + Q_{\\text{int}} - \\frac{\\Delta T}{R}$",
    inA: {
      heading: "2D Warren Truss & Passive Solar Labs",
      detail: "Sweep truss depth H to cut axial stress and pair winter eaves with R-32 slabs.",
      tab: "truss-lab",
    },
    inB: {
      heading: "Statics, Torque & Heat Flow Sandbox",
      detail: "Explore vector force equilibrium, conductive heat flux, and thermal inertia.",
      tab: "thermo-lab",
    },
    thoughtExperiment: "Why does halving a steel bridge truss's height double internal chord compression without adding extra truck load?",
  },
  {
    id: "architecture-control",
    factoryA: "architecture",
    factoryB: "control",
    title: "S-Plane Counter-Phase Damping to Taipei 101 Seismic TMDs",
    tagline: "Attaching a secondary tuned pendulum transfers resonant tower sway into harmless viscous heat across two flat side shoulders.",
    sharedPattern:
      "Both feedback active dampers and Taipei 101's passive 660-ton pendulum exploit anti-phase pole splitting to neutralize sharp resonant amplification peaks.",
    sharedFormula: "$H_{\\mathrm{res}} = \\frac{1}{2\\zeta_1}, \\qquad \\gamma_{\\mathrm{opt}} \\approx \\frac{1}{1 + \\mu}$",
    inA: {
      heading: "Seismic Tuned Mass Damper & Base Isolation Lab",
      detail: "Compare 25x bare resonance against Taipei 101 μ=5% TMD (-80.5% sway) and base isolation.",
      tab: "seismic-lab",
    },
    inB: {
      heading: "Root Locus & PID Pendulum Control",
      detail: "Tune feedback poles and damping ratios on dynamic inverted pendulums.",
      tab: "pid-lab",
    },
    thoughtExperiment: "Why does mis-calibrating TMD stiffness 35% off tower resonance with weak damping recreate a lethal 23x peak?",
  },
  {
    id: "architecture-networks",
    factoryA: "architecture",
    factoryB: "networks",
    title: "Graph Bottleneck Contagion to Braess's Paradox in Cities",
    tagline: "Selfish edge switching pushes congested urban networks far past social efficiency unless constrained or tolled.",
    sharedPattern:
      "Just as unmitigated cascades saturate central network hubs, adding a zero-cost cross-link channels 100% of selfish drivers onto shared variable-latency arteries.",
    sharedFormula: "$\\mathrm{PoA} = \\frac{T_{\\mathrm{Nash}}}{T_{\\mathrm{Opt}}} = \\frac{90.0}{67.5} = \\frac{4}{3}$",
    inA: {
      heading: "Braess's Paradox Traffic Equilibrium Lab",
      detail: "Toggle the A→B shortcut open/closed and watch peak commutes drop by 22.5 minutes.",
      tab: "braess-lab",
    },
    inB: {
      heading: "Small-World Topology & Centrality",
      detail: "Explore hub congestion, percolation cuts, and shortcut scaling in complex graphs.",
      tab: "kuramoto-lab",
    },
    thoughtExperiment: "Why does opening that identical expressway genuinely HELP commutes at 0.6x off-peak demand yet HURT everyone at 1.0x peak?",
  },
  {
    id: "architecture-economics",
    factoryA: "architecture",
    factoryB: "economics",
    title: "Pigouvian Externalities to Urban Congestion Pricing",
    tagline: "Pricing each extra car's downstream delay cures Braess gridlock at the source without tearing down physical bridges.",
    sharedPattern:
      "Whenever solo actors impose marginal delay on fellow travelers without paying for it, Nash equilibrium diverges sharply from the welfare-maximizing split.",
    sharedFormula: "$d_{\\mathrm{toll}} \\ge 45 - 0.5\\,C = 22.5\\text{ min}$",
    inA: {
      heading: "Braess Shortcut Toll Sweeper",
      detail: "Slide congestion tolls from 0 to 24 min to walk commuters straight back down the Price of Anarchy.",
      tab: "braess-lab",
    },
    inB: {
      heading: "Equilibrium, Incentives & Game Payoffs",
      detail: "Compare Prisoner's Dilemma incentives with corrective Pigouvian market pricing.",
      tab: "gametheory-lab",
    },
    thoughtExperiment: "Why are London, Stockholm, and Manhattan congestion zones mathematically identical to curing Braess's Paradox?",
  },
  {
    id: "pharma-biochem",
    factoryA: "pharma",
    factoryB: "biochem",
    title: "Hill Receptor Antagonists vs. Lineweaver–Burk Enzyme Inhibition",
    tagline: "Identical orthosteric vs allosteric math governs both metabolic enzymes and clinical drug curves.",
    sharedPattern:
      "Competitive ligands inflate apparent EC50 / Km horizontally without reducing maximum throughput, whereas non-competitive inhibitors slash Vmax / Emax irreversibly.",
    sharedFormula: "$E = \\frac{E_{\\max}[D]^n}{\\text{EC}_{50}^n + [D]^n}, \\quad \\text{EC}_{50}' = \\text{EC}_{50}(1 + [I]/K_i)$",
    inA: {
      heading: "Receptor Hill PD Lab",
      detail: "Overlay competitive +40 nM 5x shifts against irreversible Emax ceiling drops.",
      tab: "receptor-lab",
    },
    inB: {
      heading: "Enzyme Kinetics & Inhibition",
      detail: "Inspect Michaelis–Menten saturation and inhibitor Km/Vmax transforms.",
      tab: "enzyme-lab",
    },
    thoughtExperiment: "Why can administering a partial agonist alongside a full agonist paradoxically trigger acute withdrawal?",
  },
  {
    id: "pharma-physiology",
    factoryA: "pharma",
    factoryB: "physiology",
    title: "Renal Clearance Scaling & Loading Boluses vs. Nephron Physiology",
    tagline: "Glomerular filtration CL sets steady-state dosing rate while V_d dictates initial loading.",
    sharedPattern:
      "Because half-life t_{1/2} = 0.693 V_d / CL varies inversely with renal filtration, CKD stretches effective half-life proportionally while initial tissue volume V_d stays unchanged.",
    sharedFormula: "$t_{1/2} = \\frac{0.693 V_d}{\\text{CL}}, \\quad \\text{LD} = V_d \\cdot C_{\\text{target}}$",
    inA: {
      heading: "72h PK & Dosing Simulator",
      detail: "Slash CL to 0.40x and watch plasma creep past toxic 25 mg/L ceilings.",
      tab: "pk-lab",
    },
    inB: {
      heading: "Organ Systems & Renal Nephron",
      detail: "Connect GFR capillary pressure directly to solute excretion kinetics.",
      tab: "overview",
    },
    thoughtExperiment: "Why should septic patients with failing kidneys STILL get a full initial Loading Dose before slashing maintenance?",
  },
  {
    id: "pharma-molbio",
    factoryA: "pharma",
    factoryB: "molbio",
    title: "Antibiotic Mutant Selection Windows vs. Microbial Genetics",
    tagline: "Sub-MPC regimens selectively clear sensitive flora, freeing resistant mutants via Competitive Release.",
    sharedPattern:
      "Between MIC and MPC, wild-type bacteria die while efflux/beta-lactamase mutants survive and monopolize host nutrients—unless dual non-cross-resistant targets cut escape odds to p1·p2.",
    sharedFormula: "$\\text{MIC} < C < \\text{MPC} \\implies \\text{Selection}, \\quad p(R_1 \\cap R_2) \\approx 10^{-14}$",
    inA: {
      heading: "AMR Resistance Evolution Lab",
      detail: "Compare C=4.5 superbug takeover against Dual Combo MPC collapse.",
      tab: "resistance-lab",
    },
    inB: {
      heading: "Microbiology & Genetics",
      detail: "Inspect Gram+/− envelope barriers & CRISPR/plasmid resistance transfer.",
      tab: "micro-lab",
    },
    thoughtExperiment: "Why can quitting an effective antibiotic on Day 3 cause severe clinical relapse even after fevers vanish?",
  },
  {
    id: "pharma-mcat",
    factoryA: "pharma",
    factoryB: "mcat",
    title: "Adaptive IgG Memory & MHC Presentation vs. MCAT Immunology",
    tagline: "Turn clonal expansion curves, MHC I/II gating & herd thresholds into effortless BBLS reasoning.",
    sharedPattern:
      "Vaccinated memory pools shift plasma antibody factories forward to Day 0 so net viral growth stays negative below symptomatic thresholds while affinity maturation locks pathogens down.",
    sharedFormula: "$p_c = 1 - \\frac{1}{R_0}, \\quad \\frac{dP}{dt} = rP(1 - P/K) - kAP$",
    inA: {
      heading: "Adaptive Immunity & Vaccine Lab",
      detail: "Flip Vaccine Memory ON/OFF across 24-day pathogen ODE challenges.",
      tab: "immunity-lab",
    },
    inB: {
      heading: "MCAT Mastery BBLS",
      detail: "Apply humoral/cell-mediated immunity concepts directly to clinical passages.",
      tab: "exam",
    },
    thoughtExperiment: "Why do mRNA vaccines generate robust CD8+ killer T-cells alongside IgG compared to killed protein shots?",
  },
  {
    id: "design-em",
    factoryA: "design",
    factoryB: "em",
    title: "Camera Entrance Pupil & Hyperfocal DoF vs. Wave/Thin-Lens Optics",
    tagline: "Identical 1/f thin-lens refraction and aperture geometry govern lab optics and 85mm f/1.4 bokeh.",
    sharedPattern:
      "Background blur scales with physical entrance pupil f/N and focal magnification while setting focus at Hyperfocal Distance H pulls acceptable infinity rays to half distance H/2.",
    sharedFormula: "$H = \\frac{f^2}{N \\cdot \\text{CoC}} + f, \\quad \\text{CoC} = \\frac{0.030\\text{ mm}}{\\text{crop}}$",
    inA: {
      heading: "Camera Optics & DoF Lab",
      detail: "Compare 4 cm 85mm f/1.4 portraits against 24mm f/11 hyperfocal infinity landscapes.",
      tab: "optics-lab",
    },
    inB: {
      heading: "Optics Bench: Snell & Lenses",
      detail: "Trace thin-lens focal rays, magnification inversions & diffraction limits.",
      tab: "optics-lab",
    },
    thoughtExperiment: "Why can focusing a 24mm f/11 lens only 2.0 meters away render mountains at infinity acceptably sharp?",
  },
  {
    id: "design-cogpsych",
    factoryA: "design",
    factoryB: "cogpsych",
    title: "Pre-Attentive Accent Pop-Out vs. Working Memory & Attention",
    tagline: "Visual hierarchy exploits parallel retinal feature detectors before conscious cognitive chunking starts.",
    sharedPattern:
      "Rare visual accents (<20%) pop out automatically in <250 ms via low-level feature contrast, whereas cluttering 65% of items forces slow serial capacity checks.",
    sharedFormula: "$t_{\\text{scan}} \\approx 180 + 11.5(100 - S_{\\text{hier}})\\text{ ms}$",
    inA: {
      heading: "Gestalt & Hierarchy Studio",
      detail: "Toggle outer proximity gaps, Common Region boxes & 67% over-highlighting traps.",
      tab: "gestalt-lab",
    },
    inB: {
      heading: "Attention, Memory & Bias Labs",
      detail: "Explore 4-slot working memory chunking and perceptual attentional bottlenecks.",
      tab: "chunking-lab",
    },
    thoughtExperiment: "Why does adding bright 'NEW' alert badges to two-thirds of dashboard cards double user search times?",
  },
  {
    id: "design-lingart",
    factoryA: "design",
    factoryB: "lingart",
    title: "Optical Glyph Overshoot (+2%) vs. Classical Proportion & Perspective",
    tagline: "Human visual perception weighs ink area rather than rigid geometric bounding boxes.",
    sharedPattern:
      "Circular arches, pointed Play arrows & round letters touch lines at low-area tangent points—demanding +2% overshoot and area-centroid centering alongside strict 8px grids.",
    sharedFormula: "$\\text{Overshoot} \\approx 0.02 \\cdot H_{\\text{cap}}, \\quad \\text{H1/Body} = r^5$",
    inA: {
      heading: "Modular Type & 8px Baseline Lab",
      detail: "Test Major Third 1.25x headings, 45–75 ch measures & baseline snapping.",
      tab: "type-lab",
    },
    inB: {
      heading: "Proportion, Color & Perspective",
      detail: "Inspect golden proportions, perceptual color harmony & geometric perspective vanishing.",
      tab: "visual-lab",
    },
    thoughtExperiment: "Why does an 'O' rendered identically at 100.0 px cap-height look visibly shorter than an 'H' right beside it?",
  },
  {
    id: "design-scoop",
    factoryA: "design",
    factoryB: "scoop",
    title: "Bringhurst Type Measures & OKLCH Contrast -> Scoop Editorial Layouts",
    tagline: "Turn color uniformity, 45–75 ch readability & Gestalt proximity directly into multi-page print craft.",
    sharedPattern:
      "Multi-column magazines keep per-column measures narrow, separate articles cleanly with generous outer column gutters, and pair contrast-checked headlines against crisp body ink.",
    sharedFormula: "$\\text{Measure} \\in [45, 75]\\text{ ch}, \\quad \\text{Ratio}_{\\text{WCAG}} \\ge 4.5\\text{:1}$",
    inA: {
      heading: "Color, Type & Gestalt Labs",
      detail: "Tune modular ratios, dark/light contrast & cluster spacing before publishing.",
      tab: "type-lab",
    },
    inB: {
      heading: "Scoop Publishing Studio",
      detail: "Arrange multi-column proofs, pull quotes & front covers live.",
      tab: "newsroom",
    },
    thoughtExperiment: "How does splitting a 110ch full-page article into two 52ch columns improve comprehension immediately?",
  },
  {
    id: "agents-llm",
    factoryA: "agents",
    factoryB: "llm",
    title: "Hybrid RAG Tool Routing vs. Transformer Self-Attention & KV Budgets",
    tagline: "External vector/BM25 retrieval extends limited context windows without drowning QKV attention heads.",
    sharedPattern:
      "Finite transformer KV memory and lost-in-the-middle attention decay force agentic harnesses to prune, rerank via RRF, and sandbox untrusted retrieved context safely.",
    sharedFormula: "$\\text{RRF}(d) = \\sum_i \\frac{1}{k + \\text{rank}_i(d)}, \\quad \\text{KV} = 2 L n_{\\text{kv}} d_h S \\cdot b$",
    inA: {
      heading: "Hybrid RAG & Prompt-Defense Lab",
      detail: "Balance dense vector vs BM25 lexical recall and stop prompt injection cleanly.",
      tab: "rag-lab",
    },
    inB: {
      heading: "Attention & KV-Cache Labs",
      detail: "Inspect QK^T attention focus maps and multi-layer KV VRAM scaling.",
      tab: "attn-lab",
    },
    thoughtExperiment: "Why can stuffing 50 irrelevant chunks into an agent prompt hurt tool reliability even when tokens fit the window?",
  },
  {
    id: "algebra-calculus",
    factoryA: "algebra",
    factoryB: "calculus",
    title: "Linear Slope Ratios (m = Δy/Δx) vs. Instantaneous Tangent Derivatives",
    tagline: "Calculus simply shrinks Algebra's rise-over-run secant triangle down cleanly to Δx → 0.",
    sharedPattern:
      "Constant average change y = mx + b and quadratic parabola tangent lines generalize directly into local linear approximations f(x + dx) ≈ f(x) + f'(x)dx.",
    sharedFormula: "$m_{\\text{sec}} = \\frac{f(x + \\Delta x) - f(x)}{\\Delta x} \\xrightarrow{\\Delta x \\to 0} f'(x)$",
    inA: {
      heading: "Lines, Balance & Parabola Lab",
      detail: "Test slopes, exponential doubling & vertex shifts visually.",
      tab: "balance-lab",
    },
    inB: {
      heading: "Secant → Tangent Slope Lab",
      detail: "Slide h smoothly toward zero until the purple secant kisses the curve.",
      tab: "slope-lab",
    },
    thoughtExperiment: "Why can a runner average 6 mph over an hour yet momentarily trigger 10 mph on a speed radar?",
  },
  {
    id: "genchem-orgo",
    factoryA: "genchem",
    factoryB: "orgo",
    title: "pH Buffers & Le Chatelier Acid-Base vs. Nucleophilic Equilibrium",
    tagline: "Henderson–Hasselbalch protonation state dictates whether carbonyls & amines attack or repel cleanly.",
    sharedPattern:
      "Buffer pH relative to pKa determines conjugate base nucleophilicity while thermodynamic ΔG° and activation ΔG‡ govern competing kinetic vs equilibrium pathways.",
    sharedFormula: "$\\text{pH} = \\text{p}K_a + \\log_{10}\\frac{[A^-]}{[HA]}, \\quad \\Delta G^\\circ = -RT\\ln K$",
    inA: {
      heading: "Live Titration & pH Curve Lab",
      detail: "Locate buffer zones and equivalence pKa inflections across weak/strong pairs.",
      tab: "titration-lab",
    },
    inB: {
      heading: "Mechanism & Substitution Arena",
      detail: "Predict nucleophile pKa drive across SN2, SN1 & carbonyl acyl transfers.",
      tab: "reaction-lab",
    },
    thoughtExperiment: "Why does strongly protonating an amine below pKa - 3 suddenly shut down SN2 attack?",
  },
  {
    id: "networking-cyber",
    factoryA: "networking",
    factoryB: "cyber",
    title: "TCP 3-Way Handshakes & Packet Routing vs. SYN Floods & TLS Defense",
    tagline: "Clean transport state machines and unauthenticated DNS/IP headers become exact attack surfaces unless hardened.",
    sharedPattern:
      "Stateful SYN half-open queues, plain DNS caches & CIDR boundaries create DDoS exhaustions and spoofing paths that SYN cookies, TLS 1.3 & firewalls mitigate.",
    sharedFormula: "$\\text{cwnd} \\to \\text{cwnd}/2\\text{ on drop}, \\quad \\text{ECDH}_{\\text{eph}} \\implies \\text{Forward Secrecy}$",
    inA: {
      heading: "TCP Handshake & Congestion Lab",
      detail: "Inject packet loss on SYN-ACK flows & trace cwnd AIMD sawtooth curves.",
      tab: "handshake-lab",
    },
    inB: {
      heading: "Live Packet & Firewall Arena",
      detail: "Drop SYN floods cleanly without blocking legitimate TLS 1.3 HTTPS traffic.",
      tab: "packet-lab",
    },
    thoughtExperiment: "Why can stateless SYN cookies survive massive spoofed flood packets without filling kernel backlog RAM?",
  },
  {
    id: "rhetoric-inkwell",
    factoryA: "rhetoric",
    factoryB: "inkwell",
    title: "Toulmin Warrants & Clarity Cuts -> Automated Essay & Rubric Craft",
    tagline: "Convert persuasive thesis architecture and Zinsser de-cluttering straight into top-scoring essays.",
    sharedPattern:
      "Strong writing anchors contestable claims with explicit evidence + causal warrants while trimming nominalizations and varying sentence burstiness cleanly.",
    sharedFormula: "$\\text{Claim} + \\text{Evidence} \\xrightarrow{\\text{Warrant}} \\text{Thesis} \\quad (\\text{Cut filler} > 20\\%)$",
    inA: {
      heading: "Argument & Clarity Cutter Labs",
      detail: "Assemble steelman claims, test rebuttal qualifiers & slash filler phrasing.",
      tab: "argument-lab",
    },
    inB: {
      heading: "Inkwell Writing & Rubric Studio",
      detail: "Grade full essays against 6 analytic traits & inspect AI stylometrics live.",
      tab: "grader",
    },
    thoughtExperiment: "Why does replacing 'there is a tendency for delays to cause errors' with 'delays trigger errors' sharpen clarity immediately?",
  },
  {
    id: "geometry-calculus",
    factoryA: "geometry",
    factoryB: "calculus",
    title: "Tiny Unit-Circle Tangents -> Derivatives of Sine & Cosine",
    tagline: "Measuring arc length in radians (s = rθ) makes trig slopes clean with zero degree fudge constants.",
    sharedPattern:
      "Nudging an orbit point along the Unit Circle creates a tiny 90° velocity triangle whose vertical rise scales cleanly as cos(θ) and horizontal push scales as −sin(θ).",
    sharedFormula: "$s = r\\theta, \\quad \\frac{d}{d\\theta}\\sin\\theta = \\cos\\theta$",
    inA: {
      heading: "Unit Circle & Unrolled Waves",
      detail: "Verify s = rθ arc lengths, 30° sin=0.500 & 90° quadrature shifts.",
      tab: "unit-circle-lab",
    },
    inB: {
      heading: "Secant -> Tangent Slope Lab",
      detail: "Zoom into instantaneous curve tangent slopes as Δx -> 0.",
      tab: "slope-lab",
    },
    thoughtExperiment: "Why would measuring angles in degrees break d(sin θ)/dθ = cos θ by an ugly π/180 factor everywhere?",
  },
  {
    id: "geometry-physics",
    factoryA: "geometry",
    factoryB: "physics",
    title: "Law of Cosines Vectors & Circular Shadows -> Simple Harmonic Waves",
    tagline: "Triangle vector projection decomposes angled pushes cleanly while uniform rotation generates oscillation.",
    sharedPattern:
      "Every frictionless spring mass or small pendulum bobs identically to the vertical shadow cast by a point spinning steadily around the Unit Circle.",
    sharedFormula: "$c^2 = a^2 + b^2 - 2ab\\cos C, \\quad y(t) = A\\sin(\\omega t)$",
    inA: {
      heading: "Triangles & Unit Circle Labs",
      detail: "Connect 3–4–5 orthogonal vectors & circular wave projection.",
      tab: "triangle-lab",
    },
    inB: {
      heading: "Waves & Harmonics Workbench",
      detail: "Watch physical oscillators resonate with matching sinusoidal frequency & phase.",
      tab: "waves-lab",
    },
    thoughtExperiment: "If a Ferris wheel turns at steady speed, why does your shadow on the wall accelerate fastest near the middle and pause at the top?",
  },
  {
    id: "geometry-signals",
    factoryA: "geometry",
    factoryB: "signals",
    title: "Unit Circle Phasors & 2x Harmonics -> Fourier Frequency Spectra",
    tagline: "Unrolling circular speed ω into wave frequency packs exact integer harmonics across DSP & audio.",
    sharedPattern:
      "Doubling angular rotation rate ω packs twice as many wave crests into 360°, laying the geometric backbone for rotating complex phasors and Fourier basis decomposition.",
    sharedFormula: "$r e^{i\\omega t} = r(\\cos\\omega t + i\\sin\\omega t)$",
    inA: {
      heading: "Unrolled 2x Frequency Circle Lab",
      detail: "Compare r=2.0 crest amplitude against 2x frequency cycle compression.",
      tab: "unit-circle-lab",
    },
    inB: {
      heading: "Fourier Synth & Spectrogram",
      detail: "Synthesize pure rotating harmonics and see clean frequency peaks light up.",
      tab: "fourier-lab",
    },
    thoughtExperiment: "How can two identical circles spinning at 1x and 2x speed trace a sharp sawtooth wave when summed?",
  },
  {
    id: "geometry-architecture",
    factoryA: "geometry",
    factoryB: "architecture",
    title: "SSS Triangle Rigidity & Galileo Square–Cube -> Bridges & Mega-Structures",
    tagline: "Three pinned beams eliminate flex degrees of freedom while k³ weight outpaces k² column cross-sections.",
    sharedPattern:
      "Law of Cosines locks any pinned triangle into one rigid shape without extra gussets, while scaling real spans by k multiplies dead load weight 8x at double size vs just 4x cross-sectional steel.",
    sharedFormula: "$\\text{Area} \\propto k^2, \\quad \\text{Mass} \\propto k^3, \\quad \\frac{\\text{SA}}{V} \\propto \\frac{1}{k}$",
    inA: {
      heading: "3D Square–Cube & Projection Lab",
      detail: "Double a solid's dimensions and watch SA/V cut cleanly in half.",
      tab: "spatial-lab",
    },
    inB: {
      heading: "2D Warren Truss Statics Lab",
      detail: "Load rigid pinned bridge triangles and inspect axial tension vs compression.",
      tab: "truss-lab",
    },
    thoughtExperiment: "Why can an ant carry 50x its body weight yet scaling that exact ant body to elephant size breaks its legs instantly?",
  },
  {
    id: "coding-algorithms",
    factoryA: "coding",
    factoryB: "algorithms",
    title: "Hash Bucket Speedups & Memoization -> Big-O Scaling & DP",
    tagline: "Everyday `dict` lookups and 3-line memo caches ARE the building blocks behind optimal O(N) algorithms.",
    sharedPattern:
      "Swapping nested linear scans for O(1) hash lookups and caching overlapping recursive subcalls transforms exponential/quadratic code directly into linear time.",
    sharedFormula: "$\\text{Scan } O(N^2) \\xrightarrow{\\text{HashSet}} O(N), \\quad \\text{Fib } O(2^N) \\xrightarrow{\\text{Memo}} O(N)$",
    inA: {
      heading: "Arrays, HashMaps & Stack Labs",
      detail: "See 32x hash bucket speedup vs array shifts and memoized fib(6) cache hits.",
      tab: "collections-lab",
    },
    inB: {
      heading: "Big-O Race Workbench",
      detail: "Compare asymptotic curves from O(1) through O(N log N) up to O(2^N).",
      tab: "bigo-lab",
    },
    thoughtExperiment: "Why can eliminating ONE inner list search (`x in ids` -> `x in id_set`) save more CPU than tuning micro-syntax for weeks?",
  },
  {
    id: "coding-systems",
    factoryA: "coding",
    factoryB: "systems",
    title: "Reference Arrows & Call Stacks -> Hardware Stack/Heap Pointers & Cache Lines",
    tagline: "Python/JS variable aliases (`b = a`) and LIFO call frames map directly onto C/CPU stack and heap memory.",
    sharedPattern:
      "Functions allocate temporary locals inside fast contiguous LIFO stack frames, whereas shared mutable arrays/objects live at heap addresses referenced by pointers.",
    sharedFormula: "$\\text{addr}(i) = \\text{base} + i \\cdot \\text{stride}$",
    inA: {
      heading: "Execution Trace & Call Stack Labs",
      detail: "Inspect @ref1 heap aliases vs nested LIFO return unwinding.",
      tab: "stack-lab",
    },
    inB: {
      heading: "Stack & Heap Memory Lab",
      detail: "Explore explicit pointers, 64B cache lines & GC/RAII ownership lifetimes.",
      tab: "memory-lab",
    },
    thoughtExperiment: "Why does looping sequentially over a contiguous Array utilize L1 CPU caches vastly better than chasing linked-list nodes?",
  },
  {
    id: "coding-comporg",
    factoryA: "coding",
    factoryB: "comporg",
    title: "Loops & Branches -> 5-Stage RISC CPU Pipeline Execution",
    tagline: "Every high-level loop step, conditional skip, and function call lowers into hardware PC updates and branches.",
    sharedPattern:
      "Executing imperative lines sequentially updates register state step by step until conditional branch predictors or call-stack jumps steer instruction fetch cleanly.",
    sharedFormula: "$\\text{PC}_{next} = \\text{branch ? target : } \\text{PC} + 4$",
    inA: {
      heading: "Step-by-Step Code Tracer",
      detail: "Watch program counter line numbers mutate variable state over time.",
      tab: "exec-lab",
    },
    inB: {
      heading: "5-Stage RISC Pipeline Lab",
      detail: "Observe IF/ID/EX/MEM/WB instruction stages, forwarding bypass & branch flushes.",
      tab: "pipeline-lab",
    },
    thoughtExperiment: "What happens inside a modern CPU pipeline when a short-circuit branch flips unexpectedly at runtime?",
  },
  {
    id: "coding-logic",
    factoryA: "coding",
    factoryB: "logic",
    title: "Short-Circuit Guards & De Morgan's Laws -> Formal Truth Tables",
    tagline: "Writing crash-proof `if` conditions in real software is direct applied propositional logic.",
    sharedPattern:
      "De Morgan equivalents allow inverting access checks safely without subtle edge leaks, while strict left-to-right boolean gating encodes causal preconditions.",
    sharedFormula: "$\\neg(A \\land B) \\equiv (\\neg A \\lor \\neg B)$",
    inA: {
      heading: "Short-Circuit Boolean Lab",
      detail: "Toggle A/B/C guards and verify skipped null dereferences & De Morgan flips.",
      tab: "logic-lab",
    },
    inB: {
      heading: "Propositional Truth-Table Lab",
      detail: "Inspect formal tautologies, contrapositives & deductive validity.",
      tab: "truth-lab",
    },
    thoughtExperiment: "Why does writing `!is_member && is_trial_expired` trap people less when refactored with an explicit De Morgan helper?",
  },
  {
    id: "geoscience-earthlife",
    factoryA: "geoscience",
    factoryB: "earthlife",
    title: "Ice-Albedo + AMOC Ocean Conveyors -> Planetary Energy Balance & Biospheres",
    tagline: "Solid Earth weathering, ocean salinity sinks & polar ice sheets co-steer biological niches across deep time.",
    sharedPattern:
      "Coupling `5.35 ln(CO2/280)` forcing with bright snow albedo and North Atlantic thermohaline circulation shifts global temperature thresholds governing glacial cycles and biodiversity.",
    sharedFormula: "$\\Delta F = 5.35\\ln\\!\\left(\\frac{\\text{CO}_2}{280}\\right) - 340(\\alpha - 0.30)$",
    inA: {
      heading: "Carbon & AMOC Climate Lab",
      detail: "Sweep CO2, ice albedo α & glacial meltwater to watch AMOC slow below 6.5 Sv.",
      tab: "climate-lab",
    },
    inB: {
      heading: "Planetary Climate EBM Lab",
      detail: "Explore Stefan–Boltzmann planetary radiation balance and biosphere resilience.",
      tab: "climate-lab",
    },
    thoughtExperiment: "Why can fresh glacial meltwater flood North Atlantic waters and cool Europe even while global atmospheric CO2 rises?",
  },
  {
    id: "geoscience-physics",
    factoryA: "geoscience",
    factoryB: "physics",
    title: "Seismic P/S Body Waves -> Elastic Waves & Shear Rigidity",
    tagline: "A 104° planetary shadow proved Earth holds a molten core purely from classical wave mechanics.",
    sharedPattern:
      "Longitudinal compressional P-waves transmit across both solids and fluids at ~8 km/s, whereas transverse shear S-waves require restoring shear rigidity—vanishing instantaneously in liquid outer iron.",
    sharedFormula: "$\\Delta t = d\\left(\\frac{1}{v_S} - \\frac{1}{v_P}\\right), \\quad E_{\\text{ratio}} = 31.6^{\\Delta M_w}$",
    inA: {
      heading: "Seismic & Core Shadow Lab",
      detail: "Inspect synthetic S−P delays and toggle station angles past the 104° liquid shadow.",
      tab: "seismic-lab",
    },
    inB: {
      heading: "Waves & Harmonics Workbench",
      detail: "Contrast longitudinal compression vs transverse propagation cleanly.",
      tab: "waves-lab",
    },
    thoughtExperiment: "Why did geologists only need 3 surface stations plus wave speed asymmetry to triangulate invisible underground faults?",
  },
  {
    id: "geoscience-matfluid",
    factoryA: "geoscience",
    factoryB: "matfluid",
    title: "Atmospheric Coriolis & Lapse Flows -> Continuum Fluid & Aerodynamic Mechanics",
    tagline: "Planetary weather bands, Chinook pressure compression & warm ocean cyclone engines obey fluid mechanics.",
    sharedPattern:
      "Moisture condensation releases latent heat buffering upward cooling (-6.5 °C/km), while dry leeward descent compresses air adiabatically (+9.8 °C/km) alongside rotating Coriolis pressure deflection.",
    sharedFormula: "$f = 2\\Omega\\sin\\phi, \\quad \\Gamma_{\\text{moist}} = -6.5^\\circ\\text{C/km}, \\quad \\Gamma_{\\text{dry}} = +9.8^\\circ\\text{C/km}$",
    inA: {
      heading: "Coriolis & Orographic Storms Lab",
      detail: "Flip latitude across 0° Equator & drive coastal air over 4 km rain-shadow ranges.",
      tab: "atmosphere-lab",
    },
    inB: {
      heading: "Fluid & Aerodynamics Lab",
      detail: "Connect Bernoulli pressure gradients, lift/drag & continuum fluid acceleration.",
      tab: "aero-lab",
    },
    thoughtExperiment: "Why does air descending off a tall snowy mountain peak often reach coastal valleys hotter and drier than where it started?",
  },
  {
    id: "geoscience-astro",
    factoryA: "geoscience",
    factoryB: "astro",
    title: "Mantle Plate Convection -> Rocky Exoplanet Interiors & Habitability",
    tagline: "Comparing Earth's dynamic plate recycling against Venus & Mars reveals why active cores preserve habitable skies.",
    sharedPattern:
      "Sustained radioactive core heat drives liquid outer-core magnetic shields, convective basalt ridges & carbonate-silicate climate regulation spanning Earth and terrestrial planets.",
    sharedFormula: "$d_{\\text{plate}}(\\text{km}) = v\\,(\\text{cm/yr}) \\cdot t\\,(\\text{Myr}) \\cdot 10$",
    inA: {
      heading: "Plate Tectonics & Ridges Lab",
      detail: "Simulate divergent seafloor spreading vs deep subduction recycling.",
      tab: "plate-lab",
    },
    inB: {
      heading: "Kepler Orbits & Planetary Lab",
      detail: "Compare solar flux, orbital eccentricity & rocky planetary atmospheres.",
      tab: "orbit-lab",
    },
    thoughtExperiment: "What happens to a rocky planet's carbonate-silicate thermostat if mantle cooling locks up plate tectonics permanently?",
  },
];

export interface NormalizedCuratedMatch {
  bridge: CuratedBridge;
  swapped: boolean;
  sideA: CuratedBridgeSide;
  sideB: CuratedBridgeSide;
}

export function findCuratedBridge(a: string, b: string): NormalizedCuratedMatch | null {
  if (!a || !b || a === b) return null;
  for (const bridge of CURATED_BRIDGES) {
    if (bridge.factoryA === a && bridge.factoryB === b) {
      return { bridge, swapped: false, sideA: bridge.inA, sideB: bridge.inB };
    }
    if (bridge.factoryA === b && bridge.factoryB === a) {
      return { bridge, swapped: true, sideA: bridge.inB, sideB: bridge.inA };
    }
  }
  return null;
}

export function findShortestBridgePath(
  a: string,
  b: string
): { nodeIds: string[]; edgeWhys: string[] } {
  if (!a || !b || a === b) return { nodeIds: a ? [a] : [], edgeWhys: [] };

  const adj = new Map<string, { neighbor: string; why: string }[]>();
  for (const edge of MAP_EDGES) {
    if (!adj.has(edge.from)) adj.set(edge.from, []);
    if (!adj.has(edge.to)) adj.set(edge.to, []);
    adj.get(edge.from)!.push({ neighbor: edge.to, why: edge.why });
    adj.get(edge.to)!.push({ neighbor: edge.from, why: edge.why });
  }

  const visited = new Set<string>([a]);
  const parent = new Map<string, { prev: string; why: string }>();
  const queue: string[] = [a];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === b) {
      const nodeIds: string[] = [];
      const edgeWhys: string[] = [];
      let trace = b;
      while (trace !== a) {
        nodeIds.unshift(trace);
        const step = parent.get(trace);
        if (!step) break;
        edgeWhys.unshift(step.why);
        trace = step.prev;
      }
      nodeIds.unshift(a);
      return { nodeIds, edgeWhys };
    }
    for (const next of adj.get(cur) || []) {
      if (!visited.has(next.neighbor)) {
        visited.add(next.neighbor);
        parent.set(next.neighbor, { prev: cur, why: next.why });
        queue.push(next.neighbor);
      }
    }
  }

  return { nodeIds: [a, b], edgeWhys: [] };
}
