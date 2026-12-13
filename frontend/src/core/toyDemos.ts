export interface ToyDemoBeat {
  id: string;
  badge: string;
  headline: string;
  bubble: string;
  takeaway: string;
  durationMs?: number;
  action: Record<string, any>;
}

export interface ToyDemoScript {
  id: string;
  factoryId: string;
  tab: string;
  title: string;
  accent: string;
  beats: ToyDemoBeat[];
}

export const TOY_DEMOS: Record<string, ToyDemoScript> = {
  "orgo-sn2": {
    id: "orgo-sn2",
    factoryId: "orgo",
    tab: "reaction-lab",
    title: "SN2 Backside Attack & Stereochemical Flip",
    accent: "#10b981",
    beats: [
      {
        id: "orgo-sn2-1",
        badge: "Step 1 · Approach",
        headline: "Nucleophile lines up at 180° behind the leaving group",
        bubble:
          "Watch the incoming electron pair aim straight at the empty backside lobe (σ* orbital) opposite Br⁻—nowhere near the crowded front face.",
        takeaway: "Backside trajectory avoids electron repulsion and maximizes bond-forming overlap.",
        durationMs: 3600,
        action: { tab: "reaction-lab", subtab: "mechanisms", mechanismId: "sn2-walden", stepIdx: 0 },
      },
      {
        id: "orgo-sn2-2",
        badge: "Step 2 · Energy Peak",
        headline: "Transition state: a brief flat 5-coordinate carbon",
        bubble:
          "At the top of the energy hill, C–Nu is half-formed while C–Br is half-broken. The three spectator groups flatten into a trigonal bipyramidal plane.",
        takeaway: "Bulky neighbors slow this flat transition state—that's why 3° carbons block SN2 completely.",
        durationMs: 3800,
        action: { tab: "reaction-lab", subtab: "mechanisms", mechanismId: "sn2-walden", stepIdx: 1 },
      },
      {
        id: "orgo-sn2-3",
        badge: "Step 3 · Walden Flip",
        headline: "Snap! The 3D umbrella pops inside-out",
        bubble:
          "As Br⁻ departs with its electrons, the three substituents flip cleanly across like an umbrella inverting in a strong gust—predictable 100% inversion!",
        takeaway: "Changing conditions swaps competition between SN2 and elimination.",
        durationMs: 3800,
        action: { tab: "reaction-lab", subtab: "mechanisms", mechanismId: "sn2-walden", stepIdx: 2 },
      },
      {
        id: "orgo-sn2-4",
        badge: "Step 4 · Your Turn",
        headline: "Live SN/E Simulator loaded — flip sterics or heat!",
        bubble:
          "Here's the interactive SN1/SN2/E1/E2 matrix! Try switching the base to bulky KOtBu or raising heat to watch Elimination take over Substitution.",
        takeaway: "Reagent bulk + temperature + solvent control the dominant product.",
        durationMs: 4200,
        action: {
          tab: "reaction-lab",
          subtab: "simulator",
          snePreset: {
            substrate: "secondary",
            reagent: "strong_nu_weak_base",
            solvent: "aprotic",
            temperature: "room",
          },
        },
      },
    ],
  },
  "orgo-spec": {
    id: "orgo-spec",
    factoryId: "orgo",
    tab: "spectroscopy",
    title: "Decode Unknown Molecules With IR & ¹H NMR Light",
    accent: "#10b981",
    beats: [
      {
        id: "orgo-spec-1",
        badge: "Mystery 1 · IR Dip",
        headline: "A giant U-shaped valley near 3350 cm⁻¹ screams O–H",
        bubble:
          "Hydrogen bonding stretches every alcohol bond slightly differently, carving a wide, smooth absorption trough in the infrared spectrum.",
        takeaway: "Broad ~3350 cm⁻¹ IR peak almost always means an alcohol O–H group.",
        durationMs: 3800,
        action: { tab: "spectroscopy", mysteryId: "spec-ethanol" },
      },
      {
        id: "orgo-spec-2",
        badge: "Mystery 2 · Ester Clue",
        headline: "4.1 ppm quartet + 1.26 ppm triplet = textbook ethyl tail",
        bubble:
          "A razor-sharp 1740 cm⁻¹ C=O spike pairs with an O–CH₂ quartet and CH₃ triplet—you can literally read the molecule's adjacent atom counts off the splitting!",
        takeaway: "n + 1 splitting lets chemists reconstruct carbon skeletons without seeing atoms.",
        durationMs: 4000,
        action: { tab: "spectroscopy", mysteryId: "spec-ethyl-acetate" },
      },
      {
        id: "orgo-spec-3",
        badge: "Mystery 3 · Benzene Ring",
        headline: "Downfield 7–8 ppm cluster flags aromatic symmetry",
        bubble:
          "Induced ring currents push benzene protons way downfield to 7.4–8.0 ppm, while an IHD of 5 confirms the ring plus a conjugated carbonyl.",
        takeaway: "Click the candidate structures below to lock in your deduction!",
        durationMs: 4000,
        action: { tab: "spectroscopy", mysteryId: "spec-acetophenone" },
      },
    ],
  },
  "quantum-tunnel": {
    id: "quantum-tunnel",
    factoryId: "quantum",
    tab: "wave-lab",
    title: "Quantum Tunneling Through a Solid Energy Wall",
    accent: "#06b6d4",
    beats: [
      {
        id: "qt-1",
        badge: "Step 1 · Thick Wall",
        headline: "Classically trapped: E = 1.5 eV faces a 4.5 eV wall",
        bubble:
          "A baseball would bounce off 100% of the time. Watch the quantum wave inside the 0.55 nm barrier: its amplitude decays exponentially to near zero.",
        takeaway: "Thick barriers block tunneling almost completely (T ≈ 0%).",
        durationMs: 3600,
        action: { tab: "wave-lab", tunnelPreset: { energy_ev: 1.5, barrier_ev: 4.5, width_nm: 0.55 } },
      },
      {
        id: "qt-2",
        badge: "Step 2 · Thin the Barrier",
        headline: "Cut barrier thickness below half — the tail leaks through!",
        bubble:
          "At 0.25 nm, the exponentially decaying wave reaches the far edge before dying out—suddenly a real oscillating wave emerges on the right!",
        takeaway: "Halving wall width boosts tunneling odds by orders of magnitude.",
        durationMs: 3800,
        action: { tab: "wave-lab", tunnelPreset: { energy_ev: 2.0, barrier_ev: 4.0, width_nm: 0.25 } },
      },
      {
        id: "qt-3",
        badge: "Step 3 · Flash Memory Physics",
        headline: "Still below wall height (3.3 < 4.0 eV), yet electrons surge!",
        bubble:
          "Every time your phone saves a photo, flash cells intentionally thin an oxide wall so electrons tunnel across to trap charge!",
        takeaway: "Dragging the Barrier Width slider even 0.1 nm swings current dramatically.",
        durationMs: 4000,
        action: { tab: "wave-lab", tunnelPreset: { energy_ev: 3.3, barrier_ev: 4.0, width_nm: 0.2 } },
      },
      {
        id: "qt-4",
        badge: "Step 4 · Wave Interference",
        headline: "Bonus: mix two standing waves (n=1 + n=2) & watch them slosh",
        bubble:
          "Superposing two energy levels shifts probability lopsidedly toward one side of the box depending on relative phase φ!",
        takeaway: "Phase doesn't vanish—it sculpts where particles actually land.",
        durationMs: 4000,
        action: { tab: "wave-lab", wavePreset: { n: 1, width_nm: 1.0, mix_n2: 2, phase_rad: 1.57 } },
      },
    ],
  },
  "quantum-entangle": {
    id: "quantum-entangle",
    factoryId: "quantum",
    tab: "circuit-lab",
    title: "3D Bloch Sphere Phase & Bell Entanglement",
    accent: "#06b6d4",
    beats: [
      {
        id: "qe-1",
        badge: "Step 1 · Equator",
        headline: "Hadamard drops the qubit onto a 50/50 equator state",
        bubble:
          "From |0⟩ at the North Pole, H rotates the state vector onto the +X axis—now measuring Z gives 0 or 1 half the time.",
        takeaway: "Superposition is a geometric direction on the sphere, not ignorance.",
        durationMs: 3600,
        action: { tab: "circuit-lab", blochGates: ["H"] },
      },
      {
        id: "qe-2",
        badge: "Step 2 · Hidden Phase",
        headline: "S-gate spins the arrow 90° — Z odds stay 50/50, yet it changed!",
        bubble:
          "Look at the equator arrow rotate from +X toward +Y. Standard measurement sees no difference yet—until another gate interferes!",
        takeaway: "Quantum phase lives in XY longitude around the equator.",
        durationMs: 3800,
        action: { tab: "circuit-lab", blochGates: ["H", "S"] },
      },
      {
        id: "qe-3",
        badge: "Step 3 · Interference Flip",
        headline: "H → Z → H turns hidden phase into a deterministic 100% |1⟩ flip",
        bubble:
          "Notice there wasn't a single X bit-flip gate in that chain—destructive interference erased |0⟩ and left only |1⟩ at the South Pole!",
        takeaway: "Quantum speedups come from phase interference cancelling wrong paths.",
        durationMs: 3800,
        action: { tab: "circuit-lab", blochGates: ["H", "Z", "H"] },
      },
      {
        id: "qe-4",
        badge: "Step 4 · Bell Pair",
        headline: "Entangled |Φ+⟩: two qubits lock into 00 + 11 together",
        bubble:
          "Check the reduced purity Tr(ρA²): it drops to 0.50 because neither qubit has an independent solo state anymore!",
        takeaway: "All information in a Bell pair sits in the correlation between qubits.",
        durationMs: 4200,
        action: { tab: "circuit-lab", circuitPresetId: "bell-phi-plus" },
      },
    ],
  },
  "cyber-jwt": {
    id: "cyber-jwt",
    factoryId: "cyber",
    tab: "crypto-lab",
    title: "Live JWT Signing, Tampering & alg:none Exploit",
    accent: "#f59e0b",
    beats: [
      {
        id: "cj-1",
        badge: "Step 1 · Signed Token",
        headline: "Valid HMAC JWT: anyone can decode it, nobody can forge it",
        bubble:
          "Inspect the middle payload segment—Base64URL isn't encryption! Apps expose `role: user` in plain sight and trust the trailing signature.",
        takeaway: "Never stash secrets inside JWT payloads; signatures protect integrity, not secrecy.",
        durationMs: 3600,
        action: { tab: "crypto-lab", jwtScenario: "valid" },
      },
      {
        id: "cj-2",
        badge: "Step 2 · Caught Forgery",
        headline: "Attacker flips `user` to `admin` — signature mismatch catches it!",
        bubble:
          "Changing one character in the payload breaks the HMAC-SHA256 digest unless the attacker possesses the server's secret key.",
        takeaway: "Constant-time signature verification rejects tampered claims instantly.",
        durationMs: 3800,
        action: { tab: "crypto-lab", jwtScenario: "tampered" },
      },
      {
        id: "cj-3",
        badge: "Step 3 · Trust Boundary Bug",
        headline: "`alg: none` trick: trusting the untrusted header drops verification",
        bubble:
          "Watch what happens if a server obeys `alg: none` from the token's own header and strips the signature—forged `admin` sails straight through!",
        takeaway: "Always pin expected algorithms server-side—never let untrusted inputs pick security checks.",
        durationMs: 4000,
        action: { tab: "crypto-lab", jwtScenario: "alg_none" },
      },
    ],
  },
  "cyber-owasp": {
    id: "cyber-owasp",
    factoryId: "cyber",
    tab: "defense-bench",
    title: "Real-World OWASP Vulnerabilities & Clean Fixes",
    accent: "#f59e0b",
    beats: [
      {
        id: "co-1",
        badge: "Bug 1 · SQL Injection",
        headline: "Gluing strings lets an attacker rewrite your SQL command",
        bubble:
          "Inspect the vulnerable snippet: user input sits directly inside quotes, turning a lookup into `' OR '1'='1` full-table access.",
        takeaway: "Parameterized placeholders strictly lock input as inert data.",
        durationMs: 3800,
        action: { tab: "defense-bench", owaspId: "owasp-sqli" },
      },
      {
        id: "co-2",
        badge: "Bug 2 · Stored XSS",
        headline: "Unescaped `<script>` inside a bio runs in every viewer's browser",
        bubble:
          "Dropping user bio text into `innerHTML` gives attackers full power to hijack cookies and session actions on your origin.",
        takeaway: "Render plain `textContent` or auto-escaping React JSX instead of raw HTML.",
        durationMs: 3800,
        action: { tab: "defense-bench", owaspId: "owasp-xss" },
      },
      {
        id: "co-3",
        badge: "Bug 3 · IDOR",
        headline: "Being logged in doesn't prove you own invoice #103",
        bubble:
          "Look at the route: it verifies the user is authenticated, then fetches any invoice ID from the URL without checking ownership!",
        takeaway: "Scope every query with `WHERE id = ? AND owner_id = current_user`.",
        durationMs: 4000,
        action: { tab: "defense-bench", owaspId: "owasp-idor" },
      },
    ],
  },
  "ml-opt": {
    id: "ml-opt",
    factoryId: "ml",
    tab: "opt-lab",
    title: "Optimizer Race in a Steep Loss Canyon",
    accent: "#ec4899",
    beats: [
      {
        id: "ml-opt-1",
        badge: "Racer 1 · Vanilla SGD",
        headline: "Vanilla SGD ping-pongs violently between steep canyon walls",
        bubble:
          "Watch the trajectory line zig-zag sideways! Because one axis is 10x steeper than the canyon floor, plain SGD wastes energy oscillating.",
        takeaway: "Raw gradients point perpendicular to steep walls rather than along the valley.",
        durationMs: 3600,
        action: { tab: "opt-lab", optimizerPreset: { surface: "ill_conditioned_ravine", optimizer: "sgd", lr: 0.22 } },
      },
      {
        id: "ml-opt-2",
        badge: "Racer 2 · Momentum",
        headline: "Momentum cancels sideways chatter and builds downhill velocity",
        bubble:
          "Notice how opposite left-right bounces cancel out in the running average, letting steps glide smoothly down the narrow floor!",
        takeaway: "Exponential moving average turns jagged gradients into smooth surf.",
        durationMs: 3800,
        action: { tab: "opt-lab", optimizerPreset: { surface: "ill_conditioned_ravine", optimizer: "momentum", lr: 0.18 } },
      },
      {
        id: "ml-opt-3",
        badge: "Racer 3 · AdamW",
        headline: "AdamW scales each coordinate individually straight to minimum",
        bubble:
          "By dividing by each axis's typical gradient magnitude, AdamW damps steep walls while taking bold strides down flat dimensions.",
        takeaway: "Adaptive step sizing explains why AdamW dominates Transformer training.",
        durationMs: 3800,
        action: { tab: "opt-lab", optimizerPreset: { surface: "ill_conditioned_ravine", optimizer: "adamw", lr: 0.25 } },
      },
      {
        id: "ml-opt-4",
        badge: "Bonus · Gradient Flow",
        headline: "Switch to the right card: skip connections rescue 12-layer nets!",
        bubble:
          "With ReLU + Residual highways enabled, early layers receive strong gradients instead of starving to 0.000 at depth 12.",
        takeaway: "Toggle Residual OFF on the right panel to watch deep layers vanish live!",
        durationMs: 4200,
        action: { tab: "opt-lab", backpropPreset: { activation: "relu", depth: 12, init_scale: 1.0, residual: true } },
      },
    ],
  },
  "ml-overfit": {
    id: "ml-overfit",
    factoryId: "ml",
    tab: "gen-lab",
    title: "Overfitting Roller-Coaster vs Ridge Generalization",
    accent: "#ec4899",
    beats: [
      {
        id: "ml-bv-1",
        badge: "Fit 1 · Underfitting",
        headline: "Degree 1 (straight line): too stiff to bend with reality",
        bubble:
          "Look at the huge gap between the line and the dotted ground-truth sine curve—high Bias leaves obvious structure unlearned.",
        takeaway: "Underfit models fail both in training and on new real-world tests.",
        durationMs: 3600,
        action: { tab: "gen-lab", bvPreset: { degree: 1, reg_lambda: 0.0, noise: 0.25 } },
      },
      {
        id: "ml-bv-2",
        badge: "Fit 2 · Overfitting",
        headline: "Degree 9 with λ=0: aces training points, goes wild in between!",
        bubble:
          "Watch the curve whip into giant spikes chasing random dot noise—Training Error plunges while Validation Error explodes!",
        takeaway: "99.9% training scores can hide catastrophic real-world failure.",
        durationMs: 3800,
        action: { tab: "gen-lab", bvPreset: { degree: 9, reg_lambda: 0.0, noise: 0.25 } },
      },
      {
        id: "ml-bv-3",
        badge: "Fit 3 · Ridge Rescue",
        headline: "Turn up L2 Ridge (λ=0.35): same 9 degrees, smooth & calm!",
        bubble:
          "Penalizing giant polynomial coefficients keeps expressiveness without memorizing noisy outliers—Validation Error drops cleanly!",
        takeaway: "Regularization tames variance while keeping flexible model capacity.",
        durationMs: 4000,
        action: { tab: "gen-lab", bvPreset: { degree: 9, reg_lambda: 0.35, noise: 0.25 } },
      },
    ],
  },
  "llm-attn": {
    id: "llm-attn",
    factoryId: "llm",
    tab: "attn-lab",
    title: "Watch Self-Attention Heads Route Meaning",
    accent: "#6366f1",
    beats: [
      {
        id: "la-1",
        badge: "Head 1 · Semantic Link",
        headline: "Semantic head connects pronouns & related concepts across sentences",
        bubble:
          "Inspect the heatmap: notice how later words route attention straight back to nouns earlier in the sentence, while `king` clusters near `queen` below!",
        takeaway: "QKᵀ similarity matches what a token is looking for with what earlier tokens advertise.",
        durationMs: 3800,
        action: { tab: "attn-lab", headMode: "semantic", causalMask: true, queryWord: "king" },
      },
      {
        id: "la-2",
        badge: "Head 2 · Positional Track",
        headline: "Positional head locks onto immediate left neighbors",
        bubble:
          "Watch the diagonal stripe light up—some heads specialize purely in grammar proximity (`n-1` and `n-2` tokens) rather than topic.",
        takeaway: "Multi-head attention runs semantic and positional specialists in parallel.",
        durationMs: 3800,
        action: { tab: "attn-lab", headMode: "positional", causalMask: true, queryWord: "transformer" },
      },
      {
        id: "la-3",
        badge: "Head 3 · Bidirectional",
        headline: "Lifting the causal mask unlocks future context!",
        bubble:
          "Notice the upper-right triangle fill in: encoder models (embeddings/BERT) read forward and backward, while chat decoders mask the future.",
        takeaway: "Toggle Causal Mask anytime to see training-time vs bidirectional attention.",
        durationMs: 4000,
        action: { tab: "attn-lab", headMode: "broadcast", causalMask: false, queryWord: "espresso" },
      },
    ],
  },
  "llm-samp": {
    id: "llm-samp",
    factoryId: "llm",
    tab: "samp-lab",
    title: "Temperature Decoding & Local GPU VRAM Squeeze",
    accent: "#6366f1",
    beats: [
      {
        id: "ls-1",
        badge: "Step 1 · Sharp & Safe",
        headline: "Cold Temperature (0.2): concentrates odds onto the #1 token",
        bubble:
          "Watch the probability bars spike sharply—ideal for code, JSON schemas, and math where predictable syntax beats surprise.",
        takeaway: "Low temperature shrinks creativity and lowers typo risk.",
        durationMs: 3600,
        action: { tab: "samp-lab", samplingPreset: { preset: "code_completion", temperature: 0.2, top_k: 5, top_p: 0.5 } },
      },
      {
        id: "ls-2",
        badge: "Step 2 · Creative Heat",
        headline: "High Temperature (1.5): flattens odds so wild long-tail tokens compete",
        bubble:
          "Probabilities spread across dozens of candidates—great for brainstorming stories, dangerous if Top-P doesn't trim absurd outliers.",
        takeaway: "Top-P nucleus sampling cuts off the low-probability noise tail cleanly.",
        durationMs: 3800,
        action: { tab: "samp-lab", samplingPreset: { preset: "code_completion", temperature: 1.5, top_k: 8, top_p: 0.98 } },
      },
      {
        id: "ls-3",
        badge: "Step 3 · FP16 Bloat",
        headline: "A 32B model at FP16 + 32K context blows past consumer VRAM!",
        bubble:
          "Check the VRAM budget meter on the right: raw 16-bit weights alone eat ~64 GB before you even type a long prompt.",
        takeaway: "Both model weights and KV cache grow rapidly with precision.",
        durationMs: 3800,
        action: { tab: "samp-lab", vramPreset: { params_b: 32, context_len: 32768, weight_quant: "fp16", kv_quant: "fp16" } },
      },
      {
        id: "ls-4",
        badge: "Step 4 · Q4_K_M Squeeze",
        headline: "4-bit quantization + Q8 KV cache squeezes 32B onto a home GPU!",
        bubble:
          "Watch the VRAM bar plummet by nearly 4x! That's how Ollama runs big reasoning models cleanly on consumer hardware.",
        takeaway: "Quantizing weights + KV cache unlocks huge context windows locally.",
        durationMs: 4200,
        action: { tab: "samp-lab", vramPreset: { params_b: 32, context_len: 32768, weight_quant: "q4_k_m", kv_quant: "q8_0" } },
      },
    ],
  },
  "agents-rag": {
    id: "agents-rag",
    factoryId: "agents",
    tab: "rag-lab",
    title: "Keyword vs Vector vs Hybrid RRF Search Showdown",
    accent: "#14b8a6",
    beats: [
      {
        id: "ar-1",
        badge: "Round 1 · Pure Vector",
        headline: "Dense vector search captures vibe—but blurs exact SKU/error codes!",
        bubble:
          "Look at the top hits for `ERR_4092_KV_SYNC rollback`: semantic embeddings treat nearby codes as similar vibes and can miss the exact code.",
        takeaway: "Vectors understand synonyms well, exact IDs poorly.",
        durationMs: 3600,
        action: { tab: "rag-lab", ragPreset: { query: "ERR_4092_KV_SYNC rollback", mode: "dense", chunk_size: 220, top_k: 3 } },
      },
      {
        id: "ar-2",
        badge: "Round 2 · Exact BM25",
        headline: "BM25 keyword search locks straight onto `ERR_4092_KV_SYNC`",
        bubble:
          "Classic lexical matching nails rare strings and part numbers immediately—though it misses paraphrases when wording differs.",
        takeaway: "Exact lexical tokens anchor precision on technical docs.",
        durationMs: 3800,
        action: { tab: "rag-lab", ragPreset: { query: "ERR_4092_KV_SYNC rollback", mode: "bm25", chunk_size: 220, top_k: 3 } },
      },
      {
        id: "ar-3",
        badge: "Round 3 · Hybrid RRF",
        headline: "Reciprocal Rank Fusion combines both so exact codes + meaning win!",
        bubble:
          "Chunks backed by BOTH exact keywords and semantic relevance surge to Rank #1 with zero fragile score calibration.",
        takeaway: "Hybrid BM25 + Dense RRF is the production default for reliable RAG.",
        durationMs: 4000,
        action: { tab: "rag-lab", ragPreset: { query: "ERR_4092_KV_SYNC rollback", mode: "hybrid_rrf", chunk_size: 220, top_k: 3 } },
      },
    ],
  },
  "agents-trace": {
    id: "agents-trace",
    factoryId: "agents",
    tab: "eval-lab",
    title: "Spot Runaway Agent Loops, Injections & Eval Traps",
    accent: "#14b8a6",
    beats: [
      {
        id: "at-1",
        badge: "Trace 1 · Retry Storm",
        headline: "Unbounded agent loops repeat the exact same failing tool call",
        bubble:
          "Inspect the trace steps: without a circuit breaker or step cap, the model burns tokens hammering an unchanged 400 error.",
        takeaway: "Deduplicate identical failed calls and enforce hard step budgets.",
        durationMs: 3800,
        action: { tab: "eval-lab", traceId: "trace-retry-loop" },
      },
      {
        id: "at-2",
        badge: "Trace 2 · Prompt Injection",
        headline: "Hidden webpage text hijacks an unsuspecting tool-calling agent",
        bubble:
          "Notice the sneaky instruction tucked inside a fetched doc telling the agent to exfiltrate secrets—never promote data to system trust!",
        takeaway: "Sandboxed tool permissions + human gates block silent data leaks.",
        durationMs: 3800,
        action: { tab: "eval-lab", traceId: "trace-indirect-inj" },
      },
      {
        id: "at-3",
        badge: "Panel 3 · Eval Bias Trap",
        headline: "Uncalibrated AI judges fall for long, fluffy wrong answers!",
        bubble:
          "Check the Eval Calibration card on the right: verbosity bias scores padded essay fluff above crisp factual truth unless anchored to binary checks.",
        takeaway: "Switch Judge Mode back to `Calibrated` to expose the fluff penalty!",
        durationMs: 4000,
        action: { tab: "eval-lab", evalPreset: { variant_id: "verbose_fluff_v1", judge_bias_mode: "verbosity_bias" } },
      },
    ],
  },
  "genchem-vsepr": {
    id: "genchem-vsepr",
    factoryId: "genchem",
    tab: "shape-lab",
    title: "Watch Lone Pairs Bend Water vs Supercritical CO₂",
    accent: "#0ea5e9",
    beats: [
      {
        id: "gc-v1",
        badge: "Step 1 · Symmetry Cancels",
        headline: "CO₂ sits flat at 180° Linear so its two C=O pulls cancel cleanly!",
        bubble:
          "Notice zero lone pairs on carbon: left oxygen pulls just as hard as right oxygen, leaving CO₂ completely nonpolar (and a gas at room temperature!).",
        takeaway: "Polar bonds can still yield a nonpolar molecule when geometry is symmetrical.",
        durationMs: 3600,
        action: { tab: "shape-lab", vseprId: "co2", phasePreset: { substance: "co2", temp_c: -60, pressure_atm: 1.0 } },
      },
      {
        id: "gc-v2",
        badge: "Step 2 · Lone-Pair Squeeze",
        headline: "Swap to H₂O: oxygen's two lone pairs bend the bonds to 104.5°!",
        bubble:
          "Because lone pairs balloon outward and shove the hydrogens downward, both δ+ hydrogens point the same way—turning water into a sticky liquid magnet!",
        takeaway: "Water boils at 100°C instead of −78°C solely because lone pairs break symmetry.",
        durationMs: 3800,
        action: { tab: "shape-lab", vseprId: "h2o", phasePreset: { substance: "water", temp_c: 115, pressure_atm: 2.0 } },
      },
      {
        id: "gc-v3",
        badge: "Step 3 · Supercritical Coffee",
        headline: "Push CO₂ past 31.1°C and 72.8 atm to vanish the liquid–gas boundary!",
        bubble:
          "Look at the Phase Diagram: in the Supercritical quadrant, CO₂ flows effortlessly like gas while dissolving caffeine like liquid—no chemical residue left behind.",
        takeaway: "Past the critical point, liquid and gas merge into one tunable supercritical fluid.",
        durationMs: 4000,
        action: { tab: "shape-lab", vseprId: "xef4", phasePreset: { substance: "co2", temp_c: 42, pressure_atm: 85 } },
      },
    ],
  },
  "genchem-titration": {
    id: "genchem-titration",
    factoryId: "genchem",
    tab: "titration-lab",
    title: "Surf the Buffer Plateau & Push Haber Equilibrium",
    accent: "#0ea5e9",
    beats: [
      {
        id: "gc-t1",
        badge: "Step 1 · Half-Equivalence Buffer",
        headline: "At 12.5 mL NaOH, equal HA and A⁻ flatten pH right onto pKa (4.76)!",
        bubble:
          "Watch how shallow the slope becomes in the buffer zone: added OH⁻ gets soaked up cleanly by acetic acid before free pH barely budges.",
        takeaway: "Maximum buffering occurs right at half-equivalence where [HA] = [A⁻].",
        durationMs: 3600,
        action: { tab: "titration-lab", titrationPreset: { acid_id: "acetic", base_ml: 12.5, indicator_id: "universal" } },
      },
      {
        id: "gc-t2",
        badge: "Step 2 · The Equivalence Cliff",
        headline: "Reach 25.0 mL NaOH and weak-acid equivalence snaps past pH 8.7!",
        bubble:
          "Phenolphthalein flashes violet-pink right above pH 8.2—matching the slightly basic acetate solution left behind at exact equivalence.",
        takeaway: "Weak acid + strong base equivalence is basic (pH > 7), never neutral 7.00.",
        durationMs: 3800,
        action: { tab: "titration-lab", titrationPreset: { acid_id: "acetic", base_ml: 25.0, indicator_id: "phenolphthalein" } },
      },
      {
        id: "gc-t3",
        badge: "Step 3 · Squeeze Haber Ammonia",
        headline: "Raise pressure to 200 atm and pulse N₂ to drive ammonia yield right!",
        bubble:
          "Check the equilibrium gauge below: 4 moles of gas squeeze cleanly into 2 moles of NH₃ under high pressure while Q drops below K.",
        takeaway: "Pressure favors fewer gas molecules; only temperature changes K itself.",
        durationMs: 4000,
        action: { tab: "titration-lab", equilibPreset: { reaction_id: "haber", temp_c: 350, pressure_atm: 200, add_reactant: true } },
      },
    ],
  },
  "biochem-enzyme": {
    id: "biochem-enzyme",
    factoryId: "biochem",
    tab: "enzyme-lab",
    title: "See How Drug Blockers Bend Michaelis–Menten Curves",
    accent: "#8b5cf6",
    beats: [
      {
        id: "bc-e1",
        badge: "Mode 1 · Competitive Blocker",
        headline: "Competitive drugs stall low [S] velocity—yet saturate back to full Vmax!",
        bubble:
          "Watch the purple curve lag at low substrate (apparent Km rises), then catch right back up to the dashed baseline once abundant substrate crowds the blocker out.",
        takeaway: "High substrate rescues Vmax when drug and substrate fight for the exact same pocket.",
        durationMs: 3800,
        action: { tab: "enzyme-lab", kineticsPreset: { vmax: 100, km: 20, inhibitor_type: "competitive", inhibitor_conc: 30, ki: 15 } },
      },
      {
        id: "bc-e2",
        badge: "Mode 2 · Non-Competitive Switch",
        headline: "Allosteric blockers cut ceiling Vmax cleanly while Km stays locked!",
        bubble:
          "Even massive substrate cannot rescue Vmax here because the inhibitor jams a remote allosteric hinge instead of the substrate seat.",
        takeaway: "Pure non-competitive inhibition lowers Vmax_app while leaving Km unchanged.",
        durationMs: 3800,
        action: { tab: "enzyme-lab", kineticsPreset: { vmax: 100, km: 20, inhibitor_type: "noncompetitive", inhibitor_conc: 30, ki: 15 } },
      },
      {
        id: "bc-e3",
        badge: "Mode 3 · Uncompetitive Lock",
        headline: "Uncompetitive blockers freeze the ES complex—dropping BOTH Vmax and Km!",
        bubble:
          "Because the drug waits until substrate binds first, Le Chatelier pulls more enzyme into dead-end ES·I traps.",
        takeaway: "Both Vmax_app and Km_app shrink proportionally in uncompetitive inhibition.",
        durationMs: 3800,
        action: { tab: "enzyme-lab", kineticsPreset: { vmax: 100, km: 20, inhibitor_type: "uncompetitive", inhibitor_conc: 30, ki: 15 } },
      },
    ],
  },
  "biochem-codon": {
    id: "biochem-codon",
    factoryId: "biochem",
    tab: "codon-lab",
    title: "Sickle-Cell 1-Letter Swap & Crossing the Blood–Brain Barrier",
    accent: "#8b5cf6",
    beats: [
      {
        id: "bc-c1",
        badge: "Gene 1 · Silent Wobble",
        headline: "One DNA letter mutates (GAG → GAA)—yet the protein stays 100% identical!",
        bubble:
          "Notice the amino acid ribbon still reads Glutamate (Glu): codon redundancy at the 3rd wobble base absorbs harmless replication typos.",
        takeaway: "Synonymous wobble edits change mRNA without altering folded protein shape.",
        durationMs: 3600,
        action: { tab: "codon-lab", mutationPreset: "silent" },
      },
      {
        id: "bc-c2",
        badge: "Gene 2 · Sickle-Cell Missense",
        headline: "Swap GAG → GTG and hydrophilic Glutamate turns into greasy Valine!",
        bubble:
          "Just one single A → T swap sticks a hydrophobic Valine patch on hemoglobin's rim, causing red blood cells to polymerize under low oxygen.",
        takeaway: "One single surface amino-acid polarity flip can transform whole-cell physics.",
        durationMs: 3800,
        action: { tab: "codon-lab", mutationPreset: "sickle_missense", smiles: "Cn1cnc2c1c(=O)n(c(=O)n2C)C" },
      },
      {
        id: "bc-c3",
        badge: "Drug 3 · Caffeine Crosses BBB",
        headline: "Low TPSA + zero H-bond donors let Caffeine glide past the blood–brain barrier!",
        bubble:
          "Compare Caffeine's compact Lipinski & TPSA panel on the right against polar glucose: tight lipid solubility buys effortless brain entry.",
        takeaway: "Keep TPSA ≤ 90 Å² and HBD ≤ 3 when designing passive CNS-active drugs.",
        durationMs: 4000,
        action: { tab: "codon-lab", mutationPreset: "frameshift", smiles: "Cn1cnc2c1c(=O)n(c(=O)n2C)C" },
      },
    ],
  },
  "culinary-maillard": {
    id: "culinary-maillard",
    factoryId: "culinary",
    tab: "heat-lab",
    title: "Beat the 100°C Steam Stall & Rescue Broken Mayo",
    accent: "#f97316",
    beats: [
      {
        id: "cu-m1",
        badge: "Pitfall 1 · Wet Steak Steam",
        headline: "Wet surface moisture pins pan contact near 100°C—zero Maillard crust!",
        bubble:
          "Check the crust swatch: even in a hot 175°C pan, evaporating surface water wastes energy boiling instead of browning.",
        takeaway: "Pat meat dry with paper towels (or salt overnight) before hitting the skillet!",
        durationMs: 3600,
        action: { tab: "heat-lab", maillardPreset: { temp_c: 175, moisture_pct: 75, ph: 6.2, minutes: 4 }, emulsionPreset: { oil_pct: 65, emulsifier_level: 5, shear_energy: 25 } },
      },
      {
        id: "cu-m2",
        badge: "Breakthrough 2 · Dry + Alkaline pH",
        headline: "Pat dry & nudge pH alkaline (baking soda pinch) to ignite roasted pyrazines!",
        bubble:
          "Watch the swatch turn rich mahogany brown as surface heat clears 140°C and deprotonated amines attack sugars rapidly!",
        takeaway: "High heat + dry surface + mild alkaline pH supercharges savory crust browning.",
        durationMs: 3800,
        action: { tab: "heat-lab", maillardPreset: { temp_c: 190, moisture_pct: 10, ph: 8.2, minutes: 4 } },
      },
      {
        id: "cu-m3",
        badge: "Rescue 3 · Silky Micro-Droplets",
        headline: "Egg-yolk lecithin + vigorous whisk shear lock oil into thick creamy mayo!",
        bubble:
          "Look at the emulsion viewer: droplets shrink cleanly into tiny uniform spheres that can't flow freely—making liquid oil hold peaks!",
        takeaway: "Emulsifiers + brisk shear create tight droplet packing that thickens sauces.",
        durationMs: 4000,
        action: { tab: "heat-lab", emulsionPreset: { oil_pct: 72, emulsifier_level: 75, shear_energy: 85 } },
      },
    ],
  },
  "culinary-flavor": {
    id: "culinary-flavor",
    factoryId: "culinary",
    tab: "flavor-lab",
    title: "Why Chili Burns, Mint Chills & Warm Oil Unlocks Spices",
    accent: "#f97316",
    beats: [
      {
        id: "cu-f1",
        badge: "Molecule 1 · Vanillin Comfort",
        headline: "Compact phenolic Vanillin smells warm and sweet right inside pastry batter!",
        bubble:
          "Check its structure and mild polarity: tiny molecular weight makes Vanillin fly swiftly up your retronasal pathway as volatile sweet aroma.",
        takeaway: "Low molecular weight (< 185 Da) gives top-note aroma volatility.",
        durationMs: 3600,
        action: { tab: "flavor-lab", smiles: "COc1cc(C=O)ccc1O" },
      },
      {
        id: "cu-f2",
        badge: "Molecule 2 · Capsaicin Fire",
        headline: "Bolt a long greasy tail onto Vanillin's head—and TRPV1 screams 100°C heat!",
        bubble:
          "Compare Capsaicin's high cLogP (~3.8): that oily chain glues onto heat-pain channels and laughs off cold water, requiring fat or dairy casein to wash away!",
        takeaway: "High cLogP explains why spices bloom in warm oil and milk soothes chili burn.",
        durationMs: 3800,
        action: { tab: "flavor-lab", smiles: "COc1cc(CNC(=O)CCCC/C=C/C(C)C)ccc1O" },
      },
      {
        id: "cu-f3",
        badge: "Molecule 3 · Menthol Optical Chill",
        headline: "Cyclic Menthol trips your TRPM8 cold receptor without dropping thermometer temp!",
        bubble:
          "Notice its cool terpene ring—zero actual ice needed to convince facial nerves they are sipping glacial peppermint.",
        takeaway: "Taste & temperature are molecular lock-and-key signals decoded by specialized ion channels.",
        durationMs: 3800,
        action: { tab: "flavor-lab", smiles: "CC(C)[C@@H]1CC[C@@H](C)C[C@H]1O" },
      },
    ],
  },
  "gamedesign-feel": {
    id: "gamedesign-feel",
    factoryId: "gamedesign",
    tab: "feel-lab",
    title: "From Stiff Prototype to Celeste-Tight Game Feel & Impact Juice",
    accent: "#f43f5e",
    beats: [
      {
        id: "gd-f1",
        badge: "Step 1 · Dead Prototype",
        headline: "Zero coyote time, zero buffering & weak gravity make ledge jumps feel awful!",
        bubble:
          "Watch the Auto-Bot on the Canvas: with 0ms grace and sluggish symmetric gravity, missed edge timings feel broken even though physics are 'exact'.",
        takeaway: "Mathematically rigid inputs feel sluggish to human reflexes.",
        durationMs: 3600,
        action: { tab: "feel-lab", feelPreset: "dead" },
      },
      {
        id: "gd-f2",
        badge: "Step 2 · Celeste-Tight",
        headline: "Add 110ms Coyote + 120ms Buffer + 1.85x Fall Gravity for instant pro feel!",
        bubble:
          "Notice the crisp arc and higher FallGravityScale—ascending stays lofty while falling snaps cleanly down onto platforms!",
        takeaway: "Input forgiveness + fall gravity asymmetry define crisp action platformers.",
        durationMs: 3800,
        action: { tab: "feel-lab", feelPreset: "celeste" },
      },
      {
        id: "gd-f3",
        badge: "Step 3 · Heavy Souls Strike",
        headline: "85ms Hitstop + Trauma^2 screen shake turns combat hits visceral!",
        bubble:
          "Watch hits against the sparring dummy: a brief pose freeze lets your eyes register impact sparks and camera recoil cleanly.",
        takeaway: "Hitstop + squared camera trauma + particles multiply perceived weight.",
        durationMs: 4000,
        action: { tab: "feel-lab", feelPreset: "souls" },
      },
    ],
  },
  "gamedesign-economy": {
    id: "gamedesign-economy",
    factoryId: "gamedesign",
    tab: "economy-lab",
    title: "Spot Multiplicative GAS Explosion & Rescue RNG With Pity",
    accent: "#f43f5e",
    beats: [
      {
        id: "gd-e1",
        badge: "Step 1 · Multiplicative Meltdown",
        headline: "4 multiplicative buffs blow boss TTK apart—keep same-bucket modifiers additive!",
        bubble:
          "Check the TTK & DPS curve: switching Multiplicative -> Additive stops compounding power creep while keeping builds rewarding.",
        takeaway: "Group normal perks into additive GAS buckets; reserve multipliers for Crit.",
        durationMs: 3800,
        action: { tab: "economy-lab", economySection: "combat" },
      },
      {
        id: "gd-e2",
        badge: "Step 2 · Cure Bad-Luck Tails",
        headline: "Soft + Hard Pity slices off 100-pull horror stories cleanly!",
        bubble:
          "Compare the two Monte Carlo histograms: Pure RNG leaves unlucky players stuck out right while Soft+Hard Pity caps worst-case frustration.",
        takeaway: "Progressive pity stabilizes player trust without giving away freebies early.",
        durationMs: 4000,
        action: { tab: "economy-lab", economySection: "loot" },
      },
    ],
  },
  "gameeng-ai": {
    id: "gameeng-ai",
    factoryId: "gameeng",
    tab: "ai-lab",
    title: "Watch BFS Blunder Into Swamps While A* & Stealth Cones Outsmart You",
    accent: "#38bdf8",
    beats: [
      {
        id: "ge-a1",
        badge: "Step 1 · BFS Ignores Terrain Cost",
        headline: "BFS minimizes hop count—marching straight through 4x-slow mud!",
        bubble:
          "Look at the painted mud barrier: BFS explores blindly across the grid and wades right into high-cost tiles.",
        takeaway: "Use Dijkstra/A* whenever terrain has movement weights.",
        durationMs: 3600,
        action: { tab: "ai-lab", algo: "bfs" },
      },
      {
        id: "ge-a2",
        badge: "Step 2 · A* + Dot-Product Sight",
        headline: "Admissible A* bends cleanly around mud in a fraction of explored tiles!",
        bubble:
          "Notice the turquoise visited wave shrink sharply—now test the Stealth Guard below where Dot Product FOV pairs with Pillar Raycast occlusion!",
        takeaway: "Heuristic guidance + FOV occlusion traces power fast UE5 AI.",
        durationMs: 4000,
        action: { tab: "ai-lab", algo: "astar", focusStealth: true },
      },
    ],
  },
  "gameeng-procgen": {
    id: "gameeng-procgen",
    factoryId: "gameeng",
    tab: "world-net-lab",
    title: "Seeded Caves, BSP Dungeons & Defeating 180ms Ping With Hitbox Rewind",
    accent: "#38bdf8",
    beats: [
      {
        id: "ge-p1",
        badge: "Step 1 · Organic CA Caves vs BSP",
        headline: "One deterministic Seed grows entire caverns or non-overlapping BSP rooms!",
        bubble:
          "Flip Cellular Caves and BSP Dungeons: neighbor smoothing carves natural stone caves while BSP slices crisp dungeon rooms.",
        takeaway: "Deterministic seeds drive reproducible UE5 PCG generation.",
        durationMs: 3800,
        action: { tab: "world-net-lab", procgenAlgo: "cellular_caves" },
      },
      {
        id: "ge-p2",
        badge: "Step 2 · Hitbox Rewind at 180ms",
        headline: "Client Prediction + Server Hitbox Rewind make high-ping gunplay feel crisp!",
        bubble:
          "Compare Naive lagging behind vs Rewind validating your shot cleanly against historical enemy timestamps!",
        takeaway: "Keep server authority while compensating RTT visually cleanly.",
        durationMs: 4000,
        action: { tab: "world-net-lab", netMode: "lag_comp_rewind", pingMs: 180 },
      },
    ],
  },
  "linalg-matrix": {
    id: "linalg-matrix",
    factoryId: "linalg",
    tab: "matrix-lab",
    title: "Watch Basis Columns Warp Space & Expose Eigenvectors",
    accent: "#3b82f6",
    beats: [
      {
        id: "la-m1",
        badge: "Step 1 · Columns = Basis Landings",
        headline: "Column 1 moves blue î and Column 2 moves green ĵ—every grid line stays parallel!",
        bubble: "Drag either handle directly on the canvas to watch det(A) track unit area scaling live.",
        takeaway: "Read matrices column-first to visualize linear transforms instantly.",
        durationMs: 3600,
        action: { tab: "matrix-lab" },
      },
    ],
  },
  "linalg-dot": {
    id: "linalg-dot",
    factoryId: "linalg",
    tab: "dot-lab",
    title: "Dot Projections Across Geometry, Stealth Cones & Embeddings",
    accent: "#10b981",
    beats: [
      {
        id: "la-d1",
        badge: "Step 1 · Cosine Normalization",
        headline: "Watch projection shadow vanish cleanly to zero when arrows stand at 90°!",
        bubble: "Toggle Stealth FOV or LLM Cosine above to see identical dot algebra power AI & games.",
        takeaway: "Cosine similarity removes magnitude bias completely.",
        durationMs: 3600,
        action: { tab: "dot-lab" },
      },
    ],
  },
  "linalg-svd": {
    id: "linalg-svd",
    factoryId: "linalg",
    tab: "svd-lab",
    title: "Fit Principal Axes (PCA) & Compress Scatter Clouds",
    accent: "#ec4899",
    beats: [
      {
        id: "la-s1",
        badge: "Step 1 · Rank-1 Projection",
        headline: "PC1 captures >90% of correlated spread while Rank-1 drop lines minimize compression loss!",
        bubble: "Tap the canvas to add your own points and watch orthogonal SVD axes re-aim live.",
        takeaway: "Top singular directions capture structural signal cleanly.",
        durationMs: 3600,
        action: { tab: "svd-lab" },
      },
    ],
  },
  "probstats-bayes": {
    id: "probstats-bayes",
    factoryId: "probstats",
    tab: "bayes-lab",
    title: "Count 1,000 Dots to Defeat the Base-Rate Paradox",
    accent: "#a855f7",
    beats: [
      {
        id: "ps-b1",
        badge: "Step 1 · Rare Prior Base Rate",
        headline: "Even with 95% sensitivity, 5% false alarms on 990 healthy dots produce ~50 amber warnings!",
        bubble: "Slide Prevalence up from 1% to 20% to see true precision climb past 80%.",
        takeaway: "Always anchor test alarms on background prevalence.",
        durationMs: 3800,
        action: { tab: "bayes-lab" },
      },
    ],
  },
  "probstats-clt": {
    id: "probstats-clt",
    factoryId: "probstats",
    tab: "clt-lab",
    title: "Watch Skewed Parents Turn Normal Under √N Averaging",
    accent: "#10b981",
    beats: [
      {
        id: "ps-c1",
        badge: "Step 1 · Central Limit Morph",
        headline: "At N = 1 the histogram stays heavily skewed—step to N = 15 or 30 and watch the bell curve lock in!",
        bubble: "Compare Spread (SE = σ/√N) as you quadruple sample size.",
        takeaway: "Sample averages smooth out strange parent distributions.",
        durationMs: 3800,
        action: { tab: "clt-lab" },
      },
    ],
  },
  "probstats-mc": {
    id: "probstats-mc",
    factoryId: "probstats",
    tab: "montecarlo-lab",
    title: "Throw Quarter-Circle Darts for π & Check Coin Memory",
    accent: "#06b6d4",
    beats: [
      {
        id: "ps-m1",
        badge: "Step 1 · LLN & Independence",
        headline: "Random darts lock smoothly onto π = 3.1416 while post-5-Heads coins stay stubbornly 50/50!",
        bubble: "Click +500 Darts to flatten the Law of Large Numbers convergence trace.",
        takeaway: "Noise shrinks cleanly at 1/√N speed with zero coin memory.",
        durationMs: 3800,
        action: { tab: "montecarlo-lab" },
      },
    ],
  },
  "networking-tcp": {
    id: "networking-tcp",
    factoryId: "networking",
    tab: "handshake-lab",
    title: "Trace 3-Way Handshakes & Halve AIMD cwnd Live",
    accent: "#22c55e",
    beats: [
      {
        id: "nw-t1",
        badge: "Step 1 · Congestion Sawtooth",
        headline: "Watch TCP climb +1 MSS cleanly—then press Drop Next Packet to watch cwnd chop in HALF!",
        bubble: "Increase Link RTT to see why high latency slows AIMD throughput recovery.",
        takeaway: "AIMD balances internet bandwidth fairly without central cops.",
        durationMs: 3800,
        action: { tab: "handshake-lab" },
      },
    ],
  },
  "networking-dns": {
    id: "networking-dns",
    factoryId: "networking",
    tab: "dns-lab",
    title: "Walk Cold Recursive DNS vs Instant HTTP/2 Streams",
    accent: "#f59e0b",
    beats: [
      {
        id: "nw-d1",
        badge: "Step 1 · Cache Hit & Multiplexing",
        headline: "Cold lookups walk Root -> TLD -> Auth; repeat hits resolve in ~2ms, and HTTP/2 skips HoL stalls!",
        bubble: "Toggle HTTP/1.1 vs HTTP/2 and hit Fetch Burst to watch CSS pass slow JSON.",
        takeaway: "Multiplexed streams + warm TTLs cure web latency.",
        durationMs: 3800,
        action: { tab: "dns-lab" },
      },
    ],
  },
  "networking-cidr": {
    id: "networking-cidr",
    factoryId: "networking",
    tab: "subnet-lab",
    title: "Slice Binary IPv4 Prefixes & Longest-Prefix Match",
    accent: "#10b981",
    beats: [
      {
        id: "nw-c1",
        badge: "Step 1 · Specific Wins",
        headline: "Routers ignore row order and route strictly by longest matching binary prefix!",
        bubble: "Slide CIDR from /24 -> /26 -> /30 to watch host count halve per bit.",
        takeaway: "Network bits + Host bits explain every IPv4 subnet mask cleanly.",
        durationMs: 3800,
        action: { tab: "subnet-lab" },
      },
    ],
  },
  "physics-projectile": {
    id: "physics-projectile",
    factoryId: "physics",
    tab: "projectile-lab",
    title: "Compare Earth vs Moon Gravity & Quadratic Drag",
    accent: "#eab308",
    beats: [
      {
        id: "ph-p1",
        badge: "Step 1 · Orthogonal Vectors",
        headline: "Horizontal vx arrow glides untouched while vy shrinks to 0 at apex!",
        bubble: "Switch World to Moon (1.62 m/s²) and compare against the dashed Earth arc—then turn Air Drag ON to spot steep descents.",
        takeaway: "x/y independence governs vacuum flight cleanly.",
        durationMs: 3800,
        action: { tab: "projectile-lab" },
      },
    ],
  },
  "physics-waves": {
    id: "physics-waves",
    factoryId: "physics",
    tab: "waves-lab",
    title: "Cancel Waves at 180° & Inspect Guitar Harmonics",
    accent: "#06b6d4",
    beats: [
      {
        id: "ph-w1",
        badge: "Step 1 · Superposition & Nodes",
        headline: "Press Cancel 180° to flatten Wave A + B completely—then switch to Standing Harmonics n=3!",
        bubble: "Quantized pinned-end standing waves become the direct bridge into Quantum mechanics.",
        takeaway: "Harmonic n splits a string cleanly into n + 1 stationary nodes.",
        durationMs: 3800,
        action: { tab: "waves-lab" },
      },
    ],
  },
  "physics-thermo": {
    id: "physics-thermo",
    factoryId: "physics",
    tab: "thermo-lab",
    title: "Race Copper vs Cast Iron & Push Carnot Efficiency",
    accent: "#f97316",
    beats: [
      {
        id: "ph-t1",
        badge: "Step 1 · Conductivity vs Carnot",
        headline: "Watch Copper's thermal wave sprint ahead of Stainless Steel (16 vs 401 W/m·K) while Oak Wood barely warms!",
        bubble: "Slide Hot Bath toward 450°C to watch Kelvin Carnot efficiency rise toward ~58%.",
        takeaway: "Fourier flux scales directly with k; Carnot efficiency depends strictly on Kelvin Tc/Th.",
        durationMs: 3800,
        action: { tab: "thermo-lab" },
      },
    ],
  },
  "algebra-balance": {
    id: "algebra-balance",
    factoryId: "algebra",
    tab: "balance-lab",
    title: "Intersect Lines & Trigger Parallel Deadlocks",
    accent: "#14b8a6",
    beats: [
      {
        id: "alg-b1",
        badge: "Step 1 · Orthogonal vs Parallel",
        headline: "Press 90° Pair (m₁ · m₂ = −1), then click Parallel Lock (m₁ = m₂) to watch solutions vanish!",
        bubble: "Two linear equations solve for the exact (x, y) intersection—parallel slopes leave zero intersections (`det = 0`).",
        takeaway: "Line systems lead straight into Matrix rank and determinant collapse!",
        durationMs: 3600,
        action: { tab: "balance-lab" },
      },
    ],
  },
  "algebra-explog": {
    id: "algebra-explog",
    factoryId: "algebra",
    tab: "exp-log-lab",
    title: "Fold Negative Exponents & Flip Log Scale",
    accent: "#a855f7",
    beats: [
      {
        id: "alg-e1",
        badge: "Step 1 · Exponent Ladder",
        headline: "Slide exponent n from +3 down to −3: notice negative exponents invert cleanly into `1 / bⁿ`, never negative values!",
        bubble: "Toggle Log10 Axis View to squash a 1,000,000× jump onto equidistant visual steps—just like acidity `pH`.",
        takeaway: "Logs report exponents linearly, compressing huge multiplicative ranges.",
        durationMs: 3600,
        action: { tab: "exp-log-lab" },
      },
    ],
  },
  "calculus-slope": {
    id: "calculus-slope",
    factoryId: "calculus",
    tab: "slope-lab",
    title: "Shrink Δx Into the Instantaneous Tangent",
    accent: "#6366f1",
    beats: [
      {
        id: "calc-s1",
        badge: "Step 1 · Secant -> Tangent Limit",
        headline: "Slide Step Width Δx from `2.00` down toward `0.05` and watch the dashed Secant snap onto the gold Tangent!",
        bubble: "Every Physics instantaneous velocity reading and Chain Rule factor comes straight from shrinking Δx cleanly.",
        takeaway: "The derivative f'(x) is simply local linear magnification.",
        durationMs: 3600,
        action: { tab: "slope-lab" },
      },
    ],
  },
  "calculus-gradient": {
    id: "calculus-gradient",
    factoryId: "calculus",
    tab: "gradient-lab",
    title: "Follow 2D Gradient Ascent vs Descent",
    accent: "#ec4899",
    beats: [
      {
        id: "calc-g1",
        badge: "Step 1 · Steepest Compass",
        headline: "Press One Gradient Descent Step multiple times and watch the contour dot march straight toward zero loss!",
        bubble: "∇f(x, y) always points perpendicularly UPHILL across level contours—Machine Learning subtracts −η∇f.",
        takeaway: "Multivariable gradients drive neural training and physics forces.",
        durationMs: 3600,
        action: { tab: "gradient-lab" },
      },
    ],
  },
  "systems-memory": {
    id: "systems-memory",
    factoryId: "systems",
    tab: "memory-lab",
    title: "Compare Stack Frames vs Heap Pointers",
    accent: "#06b6d4",
    beats: [
      {
        id: "sys-m1",
        badge: "Step 1 · Scope Unwind vs Leak",
        headline: "Allocate Heap Box without RAII, then click Return From Function: spot the leaked orphan block on the Heap!",
        bubble: "Toggle RAII unique_ptr ON so deterministic C++ destructors free heap memory on return with zero GC pauses.",
        takeaway: "Stack memory unwinds automatically; RAII binds Heap lifetime to scope.",
        durationMs: 3600,
        action: { tab: "memory-lab" },
      },
    ],
  },
  "systems-cache": {
    id: "systems-cache",
    factoryId: "systems",
    tab: "cache-lab",
    title: "Race L1 Cache Lines vs Linked-List Pointers",
    accent: "#38bdf8",
    beats: [
      {
        id: "sys-c1",
        badge: "Step 1 · Spatial Locality",
        headline: "Run Sequential 64B Scan vs Random Pointer Chase across 1M structs—watch cache misses blow latency 10× higher!",
        bubble: "Packing hot arrays contiguously (Struct-of-Arrays) feeds pre-fetched cache lines across game engines and GPU tensors.",
        takeaway: "Memory layout controls real-world throughput more than Big-O alone.",
        durationMs: 3600,
        action: { tab: "cache-lab" },
      },
    ],
  },
  "cellbio-osmosis-burst": {
    id: "cellbio-osmosis-burst",
    factoryId: "cellbio",
    tab: "membrane-lab",
    title: "Watch Hypotonic Lysis vs 0.9% IV Saline",
    accent: "#22c55e",
    beats: [
      {
        id: "bio-o1",
        badge: "Step 1 · Water Chases Salt",
        headline: "Click Pure H₂O (`0.0 M`) to swell the cell dangerously, then click `0.9% IV Saline` to lock safe Isotonic balance!",
        bubble: "Hospital IVs match human red blood cell molarity (`0.30 M`) so net water stays balanced across bilayers.",
        takeaway: "Hypotonic swells, Isotonic stabilizes, Hypertonic shrivels!",
        durationMs: 3600,
        action: { tab: "membrane-lab" },
      },
    ],
  },
  "cellbio-atp-crash": {
    id: "cellbio-atp-crash",
    factoryId: "cellbio",
    tab: "atp-lab",
    title: "Cut O₂ on the Mitochondrial ATP Turbine",
    accent: "#f97316",
    beats: [
      {
        id: "bio-a1",
        badge: "Step 1 · Proton Gradient",
        headline: "Toggle Block Complex IV (Cyanide) or drop O₂ down to 0%: watch the spinning H⁺ turbine stall from 32 ATP down to 2 ATP!",
        bubble: "Oxygen sits at the end of the Electron Transport Chain acting like a drain magnet keeping H⁺ protons flowing.",
        takeaway: "Aerobic O₂ yields ~16× more ATP per glucose than fermentation.",
        durationMs: 3600,
        action: { tab: "atp-lab" },
      },
    ],
  },
  "cellbio-punnett-carrier": {
    id: "cellbio-punnett-carrier",
    factoryId: "cellbio",
    tab: "punnett-lab",
    title: "Simulate +100 Offspring From Aa × Aa Carriers",
    accent: "#10b981",
    beats: [
      {
        id: "bio-p1",
        badge: "Step 1 · Mendelian Odds",
        headline: "Click +100 Offspring on Aa × Aa to watch random coin-flip births lock steadily onto 25% AA, 50% Aa, 25% aa!",
        bubble: "Healthy `Aa` carriers hide recessive `a` across generations until two carrier gametes intersect.",
        takeaway: "Punnett combinations bridge Genetics straight into Probability!",
        durationMs: 3600,
        action: { tab: "punnett-lab" },
      },
    ],
  },
  "algo-bigo-wall": {
    id: "algo-bigo-wall",
    factoryId: "algorithms",
    tab: "bigo-lab",
    title: "Hit the Exponential O(2ⁿ) Scaling Wall",
    accent: "#06b6d4",
    beats: [{ id: "al-1", badge: "Step 1 · Asymptotics", headline: "Slide N up to 64 and flip Log10 Y-Axis Compression ON!", bubble: "Notice O(2ⁿ) shoots past millions while O(log N) stays single-digits cleanly.", takeaway: "Exponent families dominate constant speedups.", durationMs: 3600, action: { tab: "bigo-lab" } }],
  },
  "algo-binary-probe": {
    id: "algo-binary-probe",
    factoryId: "algorithms",
    tab: "search-sort-lab",
    title: "Step Binary Search Midpoint Probes",
    accent: "#10b981",
    beats: [{ id: "al-2", badge: "Step 1 · Halving", headline: "Click Size 64 and tap Index 63: watch Binary Search nail it in just 6 probes instead of 64!", bubble: "Halving sorted arrays scales logarithmically (`log2 N`).", takeaway: "Pre-sorting or hashing beats linear loops cleanly.", durationMs: 3600, action: { tab: "search-sort-lab" } }],
  },
  "algo-dp-memo": {
    id: "algo-dp-memo",
    factoryId: "algorithms",
    tab: "dp-tree-lab",
    title: "Collapse Recursion Trees With Memoization",
    accent: "#ec4899",
    beats: [{ id: "al-3", badge: "Step 1 · Caching", headline: "Toggle DP Memoization Cache ON and watch duplicate subtrees turn green O(1) hits!", bubble: "Remembering subproblem `fib(k)` once slashes exponential duplication down to linear calls.", takeaway: "DP = Recursion + Subproblem Cache.", durationMs: 3600, action: { tab: "dp-tree-lab" } }],
  },
  "econ-market-ceiling": {
    id: "econ-market-ceiling",
    factoryId: "economics",
    tab: "market-lab",
    title: "Trigger a Binding Price-Ceiling Shortage",
    accent: "#eab308",
    beats: [{ id: "ec-1", badge: "Step 1 · Price Caps", headline: "Check Enforce Price Ceiling Cap below $40 and watch shortages appear immediately!", bubble: "Artificially low prices raise Quantity Demanded while squeezing Supply.", takeaway: "Markets clear shortages when prices respond freely.", durationMs: 3600, action: { tab: "market-lab" } }],
  },
  "econ-tit-for-tat": {
    id: "econ-tit-for-tat",
    factoryId: "economics",
    tab: "gametheory-lab",
    title: "Beat Defectors With Repeated Tit-for-Tat",
    accent: "#8b5cf6",
    beats: [{ id: "ec-2", badge: "Step 1 · Iteration", headline: "Compare Rounds = 1 (Defection wins) against Rounds = 20 Tit-for-Tat vs Tit-for-Tat (`60 vs 60`)!", bubble: "Repeated accountability turns betrayal traps into mutual cooperation cleanly.", takeaway: "Iteration transforms one-shot Nash traps.", durationMs: 3600, action: { tab: "gametheory-lab" } }],
  },
  "rhetoric-blueprint": {
    id: "rhetoric-blueprint",
    factoryId: "rhetoric",
    tab: "argument-lab",
    title: "Assemble Claim + Warrant + Steelman Blueprint",
    accent: "#ec4899",
    beats: [{ id: "rh-1", badge: "Step 1 · Toulmin", headline: "Enable Logical Warrant Bridge & Steelman Counter to push Argument Strength straight to 100/100!", bubble: "Evidence without an explicit Warrant leaves readers unconvinced.", takeaway: "Claim + Proof + Warrant + Steelman wins ethos cleanly.", durationMs: 3600, action: { tab: "argument-lab" } }],
  },
  "rhetoric-cuts": {
    id: "rhetoric-cuts",
    factoryId: "rhetoric",
    tab: "clarity-lab",
    title: "Cut 46 Bloated Words Down by >65%",
    accent: "#10b981",
    beats: [{ id: "rh-2", badge: "Step 1 · Zinsser Trim", headline: "Check all 3 Revision Passes to slice zombie nouns and filler down to pure verbs!", bubble: "Removing clutter exposes sharp direct prose instantly.", takeaway: "Put real actors and crisp verbs in every sentence.", durationMs: 3600, action: { tab: "clarity-lab" } }],
  },
  "cogpsych-forgetting": {
    id: "cogpsych-forgetting",
    factoryId: "cogpsych",
    tab: "forgetting-lab",
    title: "Outlast Cramming With SM-2 Spaced Reviews",
    accent: "#06b6d4",
    beats: [{ id: "cp-1", badge: "Step 1 · Retention", headline: "Compare Red Cramming (<15% at Day 7) vs Green SM-2 Expanding Reviews (>80% at Day 30)!", bubble: "Rescuing memories right as they fade strengthens long-term stability.", takeaway: "Brief spaced recall beats marathon cramming.", durationMs: 3600, action: { tab: "forgetting-lab" } }],
  },
  "cogpsych-chunking": {
    id: "cogpsych-chunking",
    factoryId: "cogpsych",
    tab: "chunking-lab",
    title: "Pack 12 Digits Into 3 Schema Chunks",
    accent: "#8b5cf6",
    beats: [{ id: "cp-2", badge: "Step 1 · 4-Slot RAM", headline: "Toggle Semantic Schema Chunking ON, then slide Task Switches up to see Attention Residue eat slots!", bubble: "Working Memory holds ~4 chunks—meaningful schemas unlock complex recall.", takeaway: "Chunk patterns & silence pings during deep focus.", durationMs: 3600, action: { tab: "chunking-lab" } }],
  },
  "cogpsych-biases": {
    id: "cogpsych-biases",
    factoryId: "cogpsych",
    tab: "bias-lab",
    title: "Flip Loss Aversion & Anchoring Pull",
    accent: "#f97316",
    beats: [{ id: "cp-3", badge: "Step 1 · Framing", headline: "Toggle Loss-Framed Phrasing ON & watch identical math flip safe savers into risk-gamblers!", bubble: "Prospect Theory shows losses sting roughly ~2x more than equal gains delight.", takeaway: "Reframe major decisions both positively & negatively.", durationMs: 3600, action: { tab: "bias-lab" } }],
  },
  "logic-truth-contrapositive": {
    id: "logic-truth-contrapositive",
    factoryId: "logic",
    tab: "truth-lab",
    title: "Verify P->Q Matches ~Q->~P Identically",
    accent: "#10b981",
    beats: [{ id: "lg-1", badge: "Step 1 · Equivalence", headline: "Click Contrapositive (`~Q -> ~P`) then Converse (`Q -> P`): spot why ONLY Contrapositive holds 4/4 parity!", bubble: "Never reverse arrows backward—multiple causes share identical symptoms.", takeaway: "Match If P->Q cleanly with ~Q->~P.", durationMs: 3600, action: { tab: "truth-lab" } }],
  },
  "logic-simpson-flip": {
    id: "logic-simpson-flip",
    factoryId: "logic",
    tab: "simpson-lab",
    title: "Flip Pooled Winners via Subgroup Mix",
    accent: "#f59e0b",
    beats: [{ id: "lg-2", badge: "Step 1 · Simpson's Paradox", headline: "Notice Clinic B beats A in BOTH Mild & Severe cases—then press Equalize 50/50% to see Pooled reality snap back!", bubble: "Lopsided case difficulty tilts pooled averages backward against subgroups.", takeaway: "Always check disaggregated weights first.", durationMs: 3600, action: { tab: "simpson-lab" } }],
  },
  "logic-causal-collider": {
    id: "logic-causal-collider",
    factoryId: "logic",
    tab: "causal-lab",
    title: "Spot Collider Conditioning Creating Fake Bias",
    accent: "#8b5cf6",
    beats: [{ id: "lg-3", badge: "Step 1 · Causal DAGs", headline: "Select Collider Gate and flip Condition on Z ON: watch clean independent X & Y tangle into spurious bias!", bubble: "Adjusting for Fork confounders fixes bias; filtering on Colliders manufactures bias.", takeaway: "Draw causal arrows before trusting correlations.", durationMs: 3600, action: { tab: "causal-lab" } }],
  },
  "music-harmonics": {
    id: "music-harmonics",
    factoryId: "music",
    tab: "wave-lab",
    title: "Sculpt Sine → Clarinet → Sawtooth Overtones",
    accent: "#d946ef",
    beats: [{ id: "mu-1", badge: "Step 1 · Overtones", headline: "Switch from Sine (1f0) to Square (odd harmonics only) and Sawtooth (all 1/n partials) to watch timbre sharpen!", bubble: "Pitch stays locked at f0 while spectral centroid climbs.", takeaway: "Overtone amplitudes create instrument color.", durationMs: 3600, action: { tab: "wave-lab", wavePreset: "saw" } }],
  },
  "astro-orbit": {
    id: "astro-orbit",
    factoryId: "astro",
    tab: "orbit-lab",
    title: "Stretch Eccentricity & Watch Perihelion Whip",
    accent: "#818cf8",
    beats: [{ id: "as-1", badge: "Step 1 · Kepler Sweep", headline: "At e = 0.70, perihelion speed surges nearly 6x aphelion crawl while the shaded Equal-Areas wedge stays conserved!", bubble: "Falling inward converts gravitational energy into speed.", takeaway: "Angular momentum L forces closer passes faster.", durationMs: 3600, action: { tab: "orbit-lab", orbitPreset: { mass_solar: 1.0, semi_major_au: 1.5, eccentricity: 0.7 } } }],
  },
  "geopolitics-chokepoints": {
    id: "geopolitics-chokepoints",
    factoryId: "geopolitics",
    tab: "trade-lab",
    title: "Block Suez Canal & Measure Cape Reroutes",
    accent: "#fb923c",
    beats: [{ id: "ge-1", badge: "Step 1 · Maritime Bottleneck", headline: "Toggle Suez CLOSED to reroute ships around southern Africa (+14 transit days) and watch resilience drop live!", bubble: "Narrow 20-mile straits choke continental trade corridors.", takeaway: "Route redundancy buys systemic resilience.", durationMs: 3600, action: { tab: "trade-lab", blockedPoints: ["suez"], tariffPct: 5 } }],
  },
  "religion-lineage": {
    id: "religion-lineage",
    factoryId: "religion",
    tab: "lineage-lab",
    title: "Scrub 4,000 Years of Splits & Syncretism",
    accent: "#fbbf24",
    beats: [{ id: "re-1", badge: "Step 1 · Axial & Schisms", headline: "Slide from 450 BCE Axial convergence to 70 CE Temple collapse and watch Rabbinic, Christian, Islam & Dharmic branches diverge!", bubble: "Catastrophes, succession vacuums & printing presses reshape living canons.", takeaway: "Institutional architecture determines survival as much as doctrine.", durationMs: 3600, action: { tab: "lineage-lab", eraYear: 1700, focusTrunk: "all" } }],
  },
  "religion-framework": {
    id: "religion-framework",
    factoryId: "religion",
    tab: "framework-lab",
    title: "Aquinas vs. Nāgārjuna + 11-Worldview Matrix",
    accent: "#818cf8",
    beats: [{ id: "re-2", badge: "Step 1 · Dialectical Clash", headline: "Compare Judaism, Buddhism & Effective Altruism across 6 structural axes—then read Aquinas & Nāgārjuna collide on First Cause!", bubble: "Contrasting axioms make opposing conclusions completely rational inside each system.", takeaway: "Steelman every worldview's strongest deduction before judging.", durationMs: 3600, action: { tab: "framework-lab", dilemmaId: "first_cause", traditions: ["christianity", "buddhism", "effective_altruism"] } }],
  },
  "religion-mindtech": {
    id: "religion-mindtech",
    factoryId: "religion",
    tab: "mindtech-lab",
    title: "Kuramoto Ritual Synchrony & Free-Rider Sim",
    accent: "#14b8a6",
    beats: [{ id: "re-3", badge: "Step 1 · Costly Signaling", headline: "Watch 24 phase oscillators lock at Coupling K=2.1 and Cost=65—keeping cooperative trust alive despite high free-rider temptation!", bubble: "Observable shared cost + synchronized rhythm defeat cheap-talk opportunism.", takeaway: "Collective rituals operate as game-theoretic & neural coherence tech.", durationMs: 3600, action: { tab: "mindtech-lab", mindtechPreset: { mode: "synchrony", coupling_k: 2.1, ritual_cost: 65, free_rider_temptation: 75 } } }],
  },
};

export function getDemoForTab(factoryId: string, tab: string): ToyDemoScript | undefined {
  return Object.values(TOY_DEMOS).find((d) => d.factoryId === factoryId && d.tab === tab);
}
