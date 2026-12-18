import { ALL_CODEX_SOURCES } from "../../core/loreRegistry";
import type { DistillerBrief } from "../../core/types";

export interface DistillLensMeta {
  id: "study_guide" | "research_paper" | "exam_prep" | "executive_brief";
  label: string;
  badge: string;
  description: string;
}

export const DISTILL_LENSES: DistillLensMeta[] = [
  {
    id: "study_guide",
    label: "Study Guide",
    badge: "Study Guide",
    description: "Balanced mental models, key terms, and durable SM-2 cards",
  },
  {
    id: "research_paper",
    label: "Research Paper",
    badge: "Research Lens",
    description: "Hypothesis, methods, quantitative claims, and limitations",
  },
  {
    id: "exam_prep",
    label: "Exam Prep",
    badge: "Exam Prep",
    description: "Testable rules, boundary traps, formulas, and high-yield recall",
  },
  {
    id: "executive_brief",
    label: "Executive Brief",
    badge: "Exec Brief",
    description: "Bottom-line thesis, core trade-offs, and action implications",
  },
];

export const LENS_BADGE_MAP: Record<string, string> = DISTILL_LENSES.reduce(
  (acc, item) => {
    acc[item.id] = item.badge;
    return acc;
  },
  {} as Record<string, string>
);

export interface DistillerSampleSource {
  id: string;
  label: string;
  title: string;
  target_factory_id: string;
  lens: DistillLensMeta["id"];
  source_label: string;
  source_text: string;
}

export const SAMPLE_SOURCES: DistillerSampleSource[] = [
  {
    id: "prime-editing",
    label: "CRISPR Prime Editing",
    title: "Prime Editing vs. Cas9 Double-Strand Breaks",
    target_factory_id: "molbio",
    lens: "research_paper",
    source_label: "Molecular Genetics Review",
    source_text:
      "Classical **CRISPR-Cas9** nucleases cut both DNA strands, triggering error-prone non-homologous end joining (NHEJ) that introduces random insertions and deletions. **Prime editing** fuses a **Cas9 H840A nickase** (which cuts only one DNA strand) to an engineered **reverse transcriptase**, guided by a prime editing guide RNA (**pegRNA**) that encodes both the target spacer and the desired RNA template.\n\n" +
      "Because no double-strand break occurs, prime editing avoids large chromosomal deletions and p53 stress activation while achieving all 12 possible point mutations, small insertions, and targeted deletions. Efficiency scales with primer-binding site (PBS) GC content and mismatch repair (MMR) evasion in PE4/PE5 systems.",
  },
  {
    id: "eyring-kinetics",
    label: "Eyring TST & KIE",
    title: "Eyring Transition-State Theory & Kinetic Isotope Effects",
    target_factory_id: "pchem",
    lens: "exam_prep",
    source_label: "Physical Chemistry Notes",
    source_text:
      "Eyring transition-state theory relates a unimolecular rate constant $k$ directly to the Gibbs free energy of activation: $k = (k_B T / h) \\exp(-\\Delta G^{\\ddagger} / R T)$, where $\\Delta G^{\\ddagger} = \\Delta H^{\\ddagger} - T \\Delta S^{\\ddagger}$.\n\n" +
      "When a rate-determining C–H bond cleavage is replaced by C–D (**Deuterium**), the lower zero-point vibrational energy (**ZPE**) of the heavier C–D bond deepens the reactant well while keeping the transition state nearly unchanged. That increases $\\Delta G^{\\ddagger}$ and lowers the rate, yielding a **Primary Kinetic Isotope Effect** $k_H / k_D$ typically between 2 and 7 at room temperature.",
  },
  {
    id: "kv-cache",
    label: "LLM KV Cache & Attention",
    title: "Why Autoregressive Decoding Hits a Memory-Bandwidth Wall",
    target_factory_id: "llm",
    lens: "executive_brief",
    source_label: "Inference Systems Brief",
    source_text:
      "During Transformer prefill, all prompt tokens are processed in parallel, saturating GPU tensor-core FLOPs. During autoregressive token-by-token decoding, however, generating one new token requires loading the entire **KV cache** and all model weights from HBM into SRAM.\n\n" +
      "Total KV cache memory grows linearly with batch size $B$, context length $S$, layers $L$, and KV heads $H_{kv}$: $M_{kv} = 2 B S L H_{kv} d_{head} b$. Switching from Multi-Head Attention to **Grouped-Query Attention (GQA)** and quantizing keys/values (`q8_0`) slashes memory traffic without sacrificing reasoning quality.",
  },
  {
    id: "bioelectric-morphospace",
    label: "Bioelectric Planaria",
    title: "Bioelectric Target Morphology & Non-Genetic Memory",
    target_factory_id: "alife",
    lens: "research_paper",
    source_label: "Morphogenesis & Basal Cognition Review",
    source_text:
      "In planarian regeneration, resting cellular membrane potentials ($V_{\\text{mem}}$) coupled through connexin **gap junctions** encode anterior head (~`-20 mV`) vs posterior tail (~`-68 mV`) polarity across tissues. Temporarily blocking gap junctions immediately after amputation isolates posterior blastemas, inducing two-headed worms without modifying DNA sequence.\n\n" +
      "Crucially, re-cutting a drug-free two-headed worm weeks later STILL yields two heads across generations of cuts—demonstrating that anatomical form is stored as a rewritable **bioelectric attractor memory** rather than fixed solely inside static genetic blueprints.",
  },
  {
    id: "nyquist-zplane-dsp",
    label: "Nyquist & Z-Plane Filters",
    title: "Sampling, Anti-Aliasing & Unit-Circle Biquad Design",
    target_factory_id: "signals",
    lens: "exam_prep",
    source_label: "DSP & Acoustics Field Notes",
    source_text:
      "By the **Nyquist–Shannon Sampling Theorem**, a continuous signal bandlimited below $f_{\\max}$ is uniquely reconstructible iff sampled faster than $f_s > 2 f_{\\max}$. Any frequency above $f_s / 2$ folds irreversibly back into a phantom alias $f_{\\text{alias}} = |f - k f_s|$ unless suppressed ahead of the ADC by an analog anti-aliasing lowpass filter.\n\n" +
      "After digitization, causal **biquad IIR filters** shape spectra on the complex **Z-plane**: placing conjugate **zeros** directly on the unit circle ($|z| = 1$) punches deep 60 Hz hum notches, while keeping **poles** strictly inside ($|p| < 1$) guarantees **BIBO stability** ($\\sum |h[n]| < \\infty$) and resonance peak Q.",
  },
  {
    id: "pid-kalman-control",
    label: "PID Windup & Kalman",
    title: "Anti-Windup, Root Locus Delay & Kalman Belief Fusion",
    target_factory_id: "control",
    lens: "exam_prep",
    source_label: "Control Systems & Robotics Field Notes",
    source_text:
      "Proportional-Derivative feedback fighting steady gravity sag suffers persistent bias droop ($e_{ss} = \\text{load}/K_p$) until an **Integral** term accumulates steady thrust trim. When thrusters clip at saturation, conditional **anti-windup** halts excess integral growth so overshoot cannot explode.\n\n" +
      "For state estimation, a recursive **Kalman filter** blends dynamic physics prediction ($\\hat{x}^- = F\\hat{x}, P^- = FPF^{\\top} + Q$) with noisy measurements via gain $K = P^- H^{\\top} (H P^- H^{\\top} + R)^{-1}$, strictly outperforming GPS and drifting IMU inertia alone.",
  },
  {
    id: "smallworld-kuramoto-networks",
    label: "Small Worlds & Sync",
    title: "Scale-Free Hub Fragility, Percolation p_c & Kuramoto Lock",
    target_factory_id: "networks",
    lens: "research_paper",
    source_label: "Complex Networks & Criticality Brief",
    source_text:
      "Adding merely ~5% random bridges onto a clustered ring collapses path distance logarithmically into a **Small World** while keeping triadic clustering intact. Meanwhile, **Barabási–Albert** growth generates power-law hubs $P(k) \\sim k^{-3}$ resilient to random crashes yet vulnerable to targeted hub attacks.\n\n" +
      "Like **2D site percolation** snapping into a spanning highway at $p_c \\approx 0.5927$, coupled **Kuramoto** fireflies lock spontaneously into global coherence $r > 0$ once coupling $K$ crosses $K_c = \\sqrt{8/\\pi}\\,\\sigma_\\omega$.",
  },
  {
    id: "hmc-activeinf-bayesian",
    label: "HMC & Active Inference",
    title: "Hamiltonian Ridge Surfing, do(X) Surgery & Expected Free Energy",
    target_factory_id: "bayesian",
    lens: "research_paper",
    source_label: "Bayesian Computation & Causality Brief",
    source_text:
      "Along curved high-dimensional posteriors, isotropic **Metropolis–Hastings** steps either reject off steep canyon walls or crawl diffusively with low **ESS**. Augmenting state $\\theta$ with momentum $r$ lets **Hamiltonian Monte Carlo (HMC)** follow gradient contours $\\nabla\\log p(\\theta)$ via symplectic Leapfrog integration.\n\n" +
      "Meanwhile, causal inference separates seeing from intervening via Pearl's **$do(X)$ surgery**, while Karl Friston's **Active Inference** chooses policies minimizing **Expected Free Energy** $G(\\pi)$, naturally driving organisms to inspect uncertain cues before harvesting pragmatic rewards.",
  },
  {
    id: "gaussbonnet-knots-topology",
    label: "Gauss–Bonnet & Knots",
    title: "Intrinsic Curvature, Holonomy, Jones V(t) & Persistent Homology",
    target_factory_id: "topology",
    lens: "research_paper",
    source_label: "Topology & Differential Geometry Brief",
    source_text:
      "By Gauss's **Theorema Egregium**, intrinsic Gaussian curvature $K = \\kappa_1\\kappa_2$ survives isometric bending untouched, and **Gauss–Bonnet** guarantees $\\iint_M K\\,dA = 2\\pi\\chi(M)$ where $\\chi = V - E + F = 2 - 2g$. Around any closed geodesic loop, parallel transport rotates a tangent vector by enclosed curvature holonomy.\n\n" +
      "Across 3D strands and point clouds, the normalized **Jones polynomial** $V_K(t)$ distinguishes chiral knots across Reidemeister moves, while **Vietoris–Rips Persistent Homology** uses $GF(2)$ boundary matrices $\\partial_2$ to reveal persistent $\\beta_1$ loops inside noisy data.",
  },
  {
    id: "grover-qec-qcomp",
    label: "Grover, QEC & BB84",
    title: "Entanglement CHSH, Grover O(√N), Shor-9 QEC & Quantum Crypto",
    target_factory_id: "qcomp",
    lens: "research_paper",
    source_label: "Quantum Computation & Error Correction Brief",
    source_text:
      "Pairing Hadamard superposition with CNOT couplers creates Bell pairs possessing $S(\\rho_A) = 1.0$ ebit of **entanglement entropy**, violating Bell's **CHSH inequality** up to $2\\sqrt{2}$. Grover's algorithm rotates target amplitudes geometrically in $O(\\sqrt{N})$ queries, whereas **Shor's QFT** factors RSA moduli in polynomial $O((\\log N)^3)$ time.\n\n" +
      "To scale beyond the **No-Cloning Theorem**, **Shor's 9-qubit stabilizer code** detects arbitrary $X$, $Z$, and $Y$ parity syndromes without collapsing encoded superpositions, while **BB84 QKD** turns photon collapse into a $25\\%$ QBER wiretap alarm past the $11\\%$ Shor–Preskill bound.",
  },
  {
    id: "bellman-goodhart-rlworld",
    label: "Bellman, MCTS & RLHF",
    title: "Bellman MDPs, SARSA Cliffs, AlphaZero PUCT & Goodhart RLHF",
    target_factory_id: "rlworld",
    lens: "research_paper",
    source_label: "Reinforcement Learning & Alignment Brief",
    source_text:
      "Under stochastic transitions $P(s'|s,a)$, the **Bellman optimality equation** automatically trades a risky 4-step lava shortcut for a safe inland bridge as actuator slip rises. In online **TD control**, off-policy **Q-Learning** updates toward greedy $\\max_{a'}$ and hugs the cliff edge, while on-policy **SARSA** internalizes its own $\\varepsilon$-greedy slips and retreats safely inland.\n\n" +
      "At scale, **AlphaZero PUCT** pairs neural priors with forward lookahead to refute high-prior tactical traps, **Dreamer World Models** learn inside finite imagined rollouts, and **KL-regularized RLHF** anchors policy drift via $\\beta\\,D_{\\mathrm{KL}}(\\pi \\|\\, \\pi_{\\mathrm{ref}})$ to stop **Goodhart reward hacking**.",
  },
  {
    id: "ecc-zkp-lwe-zkcrypto",
    label: "ECC, Shamir & LWE ZK",
    title: "Elliptic Curve ECDH, Shamir Polynomials, 3-Coloring ZKP & LWE Lattices",
    target_factory_id: "zkcrypto",
    lens: "research_paper",
    source_label: "Modern Cryptography & Zero-Knowledge Brief",
    source_text:
      "Inside finite prime field $\\mathbb{F}_p$, exact division via $a^{p-2} \\bmod p$ turns elliptic curve chord-and-tangent addition into cyclic trapdoor groups for **ECDH** key agreement. Across quorum custody, **Shamir Secret Sharing** embeds $S = f(0)$ inside a random degree-$(k-1)$ polynomial mod $257$—guaranteeing zero bits leaked at $k-1$ shares.\n\n" +
      "For verifiable privacy, **Zero-Knowledge Proofs** repeat freshly permuted edge challenges so cheaters fail via $(1 - 1/|E|)^R$ soundness with zero secret revealed, while post-quantum **Learning With Errors (LWE / ML-KEM)** guards secrets inside skewed high-dimensional lattices between zero-noise linear breaks and $q/4$ decryption wrap failures.",
  },
  {
    id: "truss-braess-tmd-architecture",
    label: "Trusses, Braess & TMD",
    title: "Warren Truss Statics, Braess's Paradox, Passive Solar & Seismic TMDs",
    target_factory_id: "architecture",
    lens: "research_paper",
    source_label: "Structural & Urban Systems Brief",
    source_text:
      "Inside triangulated **Warren trusses**, bending moments divide cleanly by span depth $H$ into axial chord tension and compression ($F \\propto M/H$), whereas **Hooke's inverted catenary** transmits masonry weight strictly in compression and **Euler buckling** $P_{\\text{cr}} = \\pi^2 E I / (K L)^2$ warns against tall slender columns.\n\n" +
      "At civic scale, **Braess's Paradox** reveals how opening an express bridge slows selfish commuters unless closed or Pigouvian-tolled, fixed **passive solar overhangs** separate $73^\\circ$ summer glare from $27^\\circ$ winter warmth, and counter-phase **Tuned Mass Dampers** split lethal $25\\times$ seismic tower sway cleanly.",
  },
  {
    id: "pk-hill-immunity-amr-pharma",
    label: "PK/PD, Immunity & AMR",
    title: "Therapeutic Windows, Hill Curves, Vaccine Memory & Mutant Selection",
    target_factory_id: "pharma",
    lens: "research_paper",
    source_label: "Pharmacology & Immunology Brief",
    source_text:
      "In first-order **Pharmacokinetics**, elimination half-life $t_{1/2} = 0.693 V_d / \\text{CL}$ dictates reaching equilibrium within $4$–$5$ half-lives regardless of dose magnitude, while urgent ICU **loading boluses** ($V_d C_{\\text{target}}$) cross the **MEC–MTC therapeutic window** immediately even when declining GFR cuts maintenance rates.\n\n" +
      "At receptor level, **competitive antagonists** shift $\\text{EC}_{50}' = \\text{EC}_{50}(1+[I]/K_i)$ right with surmountable $E_{\\max}$, **memory B-cells** extinguish pathogens before symptomatic thresholds, and staying above **MPC** or using dual **combination therapy** prevents superbug **Competitive Release** inside the Mutant Selection Window.",
  },
  {
    id: "oklch-type-gestalt-optics-design",
    label: "OKLCH, Type & Optics",
    title: "Perceptual Color, Modular Type Grids, Gestalt Pop-Out & Camera DoF",
    target_factory_id: "design",
    lens: "research_paper",
    source_label: "Visual Design & Optics Brief",
    source_text:
      "Human M/L cones weight green luminance $Y = 0.2126R_{\\text{lin}} + 0.7152G_{\\text{lin}} + 0.0722B_{\\text{lin}}$ overwhelmingly over blue, causing legacy **HSL** $L=50\\%$ palettes to swing brightness wildly whereas cube-root **OKLCH** holds contrast constant across every hue.\n\n" +
      "Across editorial layouts, pairing a **$1.25\\times$ Major Third** scale with **$45$–$75\\text{ ch}$ line measure**, $+2\\%$ optical overshoot on curved glyphs, outer **Gestalt proximity** gaps $\\ge 2\\times$ inner margins, sparse $<20\\%$ focal highlights, and thin-lens **Hyperfocal Distance** $H = f^2/(N\\cdot\\text{CoC}) + f$ delivers effortless clarity.",
  },
  {
    id: "triangles-unit-circle-conics-geometry",
    label: "Unit Circle, Conics & 3D k³",
    title: "Law of Cosines, Radians, Conic Orbits & Square–Cube Law",
    target_factory_id: "geometry",
    lens: "research_paper",
    source_label: "Visual Geometry & Trig Brief",
    source_text:
      "Extending right triangles to ANY angle $\\theta$, **Law of Cosines** $c^2 = a^2 + b^2 - 2ab\\cos C$ bridges Euclidean geometry directly to vector dot products, while defining $(\\cos\\theta, \\sin\\theta)$ around a radius-1 **Unit Circle** measured in **radians** ($s = r\\theta$) unrolls uniform circular motion into sinusoidal waves.\n\n" +
      "Under polar rule $r = p/(1+e\\cos\\theta)$, sweeping **eccentricity $e$** crosses $e=1$ from bound planetary ellipses into parabolic focus mirrors and open hyperbolas, while **Galileo's Square–Cube Law** explains why doubling 3D scale $k=2$ raises skin area $k^2=4\\times$ yet inflates volume $k^3=8\\times$.",
  },
  {
    id: "execution-trace-callstack-memo-coding",
    label: "Traces, Stacks & HashMaps",
    title: "Reference Aliasing, Call Stack Frames, Short-Circuit Guards & Hash Maps",
    target_factory_id: "coding",
    lens: "research_paper",
    source_label: "Programming Foundations Brief",
    source_text:
      "Imperative programs advance variable state step by step in memory, meaning mutable list assignment `b = a` shares a single heap reference until `.copy()` forks fresh storage, while left-to-right **short-circuit guards** (`user != null && user.is_admin`) skip unsafe dereferences safely.\n\n" +
      "Every nested function pushes a private **LIFO stack frame** downward until a **base case** unwinds answers upward, adding **memoization** collapses $O(2^n)$ recursive Fibonacci repeats into $O(n)$, and picking **hash maps** over nested list scans boosts key lookups to $O(1)$.",
  },
  {
    id: "tectonics-seismic-coriolis-amoc-geoscience",
    label: "Plates, Quakes & AMOC",
    title: "Subduction Trenches, 104° Core Shadows, Coriolis & AMOC Climate",
    target_factory_id: "geoscience",
    lens: "research_paper",
    source_label: "Earth Science & Weather Systems Brief",
    source_text:
      "Buoyancy contrast drives **plate tectonics**: dense oceanic basalt plunges into deep subduction trenches and 600 km Benioff quakes while two light granitic continents uplift mountain plateaus, and disappearing **shear S-waves** beyond $104^\\circ$ prove Earth holds a liquid iron outer core.\n\n" +
      "In atmospheres and seas, horizontal **Coriolis torque** $f = 2\\Omega\\sin\\phi$ spins tropical cyclones away from $0^\\circ$, mountain barriers dump wet winds ($-6.5^\\circ\\text{C/km}$) into warm arid leeward valleys ($+9.8^\\circ\\text{C/km}$), and glacial meltwater threatens salty North Atlantic **AMOC** sinking.",
  },
];

export interface CodexChapterOption {
  id: string;
  chapterNum: number;
  label: string;
}

export function getCodexChaptersForFactory(factoryId: string): CodexChapterOption[] {
  const cleanId = (factoryId || "").trim().toLowerCase();
  const source = ALL_CODEX_SOURCES.find((entry) => entry.factoryId === cleanId);
  if (!source || !source.chapters.length) {
    return [{ id: `${cleanId || "ml"}-ch-0`, chapterNum: 0, label: "Unit 0 · Before You Begin" }];
  }
  return source.chapters
    .filter((ch) => Boolean(ch && ch.id))
    .map((ch) => ({
      id: ch.id,
      chapterNum: ch.chapterNum,
      label: ch.chapterNum === 0 ? `Unit 0 · ${ch.title}` : `Ch. ${ch.chapterNum} · ${ch.title}`,
    }));
}

export function buildBriefMarkdown(brief: DistillerBrief, factoryTitle?: string): string {
  const lines: string[] = [];
  lines.push(`# ${brief.title}`);
  const metaParts = [
    factoryTitle || brief.target_factory_id,
    LENS_BADGE_MAP[brief.lens || "study_guide"] || "Study Guide",
    brief.source_label || brief.source_type,
  ].filter(Boolean);
  lines.push(`_${metaParts.join(" · ")}_`);
  lines.push("");

  if (brief.summary) {
    lines.push("## Synthesis Summary");
    lines.push(brief.summary);
    lines.push("");
  }

  if (brief.claims.length > 0) {
    lines.push("## Core Claims & Mechanisms");
    brief.claims.forEach((claim, i) => lines.push(`${i + 1}. ${claim}`));
    lines.push("");
  }

  if (brief.formulas.length > 0) {
    lines.push("## Key Equations");
    brief.formulas.forEach((f) => lines.push(`- **${f.label}**: \`${f.latex}\``));
    lines.push("");
  }

  if (brief.glossary.length > 0) {
    lines.push("## Glossary");
    brief.glossary.forEach((g) => lines.push(`- **${g.term}**: ${g.definition}`));
    lines.push("");
  }

  if (brief.questions.length > 0) {
    lines.push("## Conceptual Check Questions");
    brief.questions.forEach((q, i) => lines.push(`${i + 1}. ${q}`));
    lines.push("");
  }

  if (brief.flashcards.length > 0) {
    lines.push("## SM-2 Flashcards");
    brief.flashcards.forEach((fc, i) => {
      lines.push(`- **Card ${i + 1} (${fc.topic})**`);
      lines.push(`  - Q: ${fc.front}`);
      lines.push(`  - A: ${fc.back}`);
      if (fc.hint) lines.push(`  - Hint: ${fc.hint}`);
    });
    lines.push("");
  }

  return lines.join("\n").trim() + "\n";
}

function escapeHtml(raw: string): string {
  return String(raw || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildPrintableBriefHtml(brief: DistillerBrief, factoryTitle?: string): string {
  const safeTitle = escapeHtml(brief.title);
  const metaText = escapeHtml(
    [
      factoryTitle || brief.target_factory_id,
      LENS_BADGE_MAP[brief.lens || "study_guide"] || "Study Guide",
      brief.source_label || brief.source_type,
      brief.model_used,
    ]
      .filter(Boolean)
      .join(" · ")
  );

  const claimsHtml = brief.claims.length
    ? `<h2>Core Claims &amp; Mechanisms</h2><ol>${brief.claims.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ol>`
    : "";

  const formulasHtml = brief.formulas.length
    ? `<h2>Key Equations</h2><ul>${brief.formulas
        .map((f) => `<li><strong>${escapeHtml(f.label)}:</strong> <code>${escapeHtml(f.latex)}</code></li>`)
        .join("")}</ul>`
    : "";

  const glossaryHtml = brief.glossary.length
    ? `<h2>Glossary</h2><dl>${brief.glossary
        .map((g) => `<dt>${escapeHtml(g.term)}</dt><dd>${escapeHtml(g.definition)}</dd>`)
        .join("")}</dl>`
    : "";

  const questionsHtml = brief.questions.length
    ? `<h2>Conceptual Check Questions</h2><ol>${brief.questions.map((q) => `<li>${escapeHtml(q)}</li>`).join("")}</ol>`
    : "";

  const cardsHtml = brief.flashcards.length
    ? `<h2>Flashcards (${brief.flashcards.length})</h2><div class="cards">${brief.flashcards
        .map(
          (fc, idx) =>
            `<div class="card"><div class="card-q"><strong>#${idx + 1} · ${escapeHtml(fc.topic)}:</strong> ${escapeHtml(fc.front)}</div><div class="card-a">${escapeHtml(fc.back)}</div></div>`
        )
        .join("")}</div>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${safeTitle} — Source Distiller Study Sheet</title>
<style>
  body { font-family: Georgia, "Times New Roman", serif; color: #111827; max-width: 780px; margin: 32px auto; padding: 0 24px; line-height: 1.55; }
  h1 { font-size: 24px; margin: 0 0 6px; }
  .meta { font-family: system-ui, sans-serif; font-size: 12px; color: #4b5563; border-bottom: 2px solid #0f766e; padding-bottom: 10px; margin-bottom: 18px; }
  h2 { font-family: system-ui, sans-serif; font-size: 13px; text-transform: uppercase; letter-spacing: .06em; color: #0f766e; margin: 20px 0 8px; }
  p, li, dd { font-size: 14px; }
  dt { font-weight: 700; margin-top: 8px; font-size: 14px; }
  dd { margin-left: 16px; color: #374151; }
  code { background: #f3f4f6; padding: 2px 5px; border-radius: 4px; font-size: 13px; }
  .cards { display: grid; gap: 10px; }
  .card { border: 1px solid #d1d5db; border-radius: 8px; padding: 10px 12px; break-inside: avoid; }
  .card-q { font-size: 13px; margin-bottom: 4px; }
  .card-a { font-size: 13px; color: #374151; }
  @media print { body { margin: 12px; } }
</style>
</head>
<body>
  <h1>${safeTitle}</h1>
  <div class="meta">${metaText}</div>
  <h2>Synthesis Summary</h2>
  <p>${escapeHtml(brief.summary)}</p>
  ${claimsHtml}
  ${formulasHtml}
  ${glossaryHtml}
  ${questionsHtml}
  ${cardsHtml}
</body>
</html>`;
}

export function filterDistillerBriefs(
  briefs: DistillerBrief[],
  opts: { query?: string; factoryId?: string; sourceType?: string }
): DistillerBrief[] {
  const q = (opts.query || "").trim().toLowerCase();
  const fid = (opts.factoryId || "").trim().toLowerCase();
  const st = (opts.sourceType || "").trim().toLowerCase();

  return briefs.filter((b) => {
    if (fid && (b.target_factory_id || "").toLowerCase() !== fid) return false;
    if (st && (b.source_type || "text").toLowerCase() !== st) return false;
    if (q) {
      const hay = `${b.title} ${b.summary} ${b.source_label} ${b.target_factory_id} ${b.claims.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
