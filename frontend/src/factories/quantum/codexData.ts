import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { QuantumLabAction } from "../../core/types";

export const QUANTUM_CODEX_CHAPTERS: CodexChapter<QuantumLabAction>[] = [
  {
    id: "q-ch-1",
    unitId: "q1-wavefunctions",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Standing Waves & Born Probability",
    subtitle: "Quantized Energy Levels, Nodes & Wave Superposition",
    accent: "#06b6d4",
    readMinutes: 4,
    hook: "Why electrons bound inside atoms can only occupy crisp discrete rungs—just like a guitar string can only ring at whole-number harmonics.",
    keyTakeaway:
      "Confining a quantum wave inside boundary walls pins both ends to zero, forcing only whole-number half-wavelengths to fit. Born's rule converts amplitude ψ(x) into measurable detection odds |ψ(x)|², while superposing two states makes probability slosh across the well depending on relative phase φ.",
    labId: "qlab-1-nodes",
    labTitle: "Lab 1: Nodes & Superposition",
    sections: [
      {
        id: "q1-harmonics",
        heading: "Why Box Walls Force Energy Quantization",
        body: `A free electron glides smoothly at any energy. Trap that electron inside a narrow nanoscale box of width $L$, and the wavefunction $\\psi_n(x)$ must drop smoothly to zero at both hard walls:

$$E_n = \\frac{n^2 h^2}{8 m L^2}, \\qquad \\text{interior nodes} = n - 1$$

Notice the $1/L^2$ scaling: squeeze an electron into a **half-width** quantum dot and its zero-point energy jumps **4×**—which is literally why chemists tune QLED TV colors just by shrinking crystal size!`,
        callout: {
          kind: "analogy",
          title: "Plucking a Guitar String",
          body: "Pinned ends allow 1, 2, or 3 clean humps along the neck—never 2.3 humps. Atoms obey the exact same wave-fitting constraint.",
        },
        links: [
          {
            label: "Launch n=3 Standing Wave (2 Nodes)",
            description: "Inspect three half-waves and two exact zero-probability nodes inside the well.",
            kind: "sandbox",
            action: { tab: "wave-lab", wavePreset: { n: 3, width_nm: 1.0, mix_n2: 0, phase_rad: 0 } },
          },
          {
            label: "Open Guided Lab 1: Nodes & Superposition",
            description: "Step through zero-point energy scaling and node counting.",
            kind: "lab",
            action: { tab: "labs", labId: "qlab-1-nodes" },
          },
        ],
      },
      {
        id: "q1-born",
        heading: "Born Probability |ψ(x)|²: Amplitudes Can Be Negative, Odds Cannot",
        body: `Wavefunctions swing positive and negative like water ripples, yet detectors never find negative counts. Max Born discovered that the **square magnitude** $|\\psi(x)|^2$ gives the true probability density of catching the particle at $x$.`,
        callout: {
          kind: "myth",
          title: "Crossing a Zero Node Doesn't Break Continuity",
          body: "Wait—how does an n=2 electron exist on both the left and right halves if probability at the exact center node is zero? Because it moves as a standing wave, not a tiny marble rolling through the wall.",
        },
      },
      {
        id: "q1-slosh",
        heading: "Superposition: Mixing n=1 and n=2 Waves",
        body: `Add two energy levels together—$\\psi = (\\psi_1 + e^{i\\phi}\\psi_2)/\\sqrt{2}$—and something remarkable happens: where signs match, amplitudes **constructively add**; where signs oppose, they **cancel out**, shifting the particle asymmetrically left or right!`,
        links: [
          {
            label: "Load Asymmetric Superposition (n=1 + n=2)",
            description: "Watch constructive and destructive interference shift |ψ|² toward one side.",
            kind: "sandbox",
            action: { tab: "wave-lab", wavePreset: { n: 1, width_nm: 1.0, mix_n2: 2, phase_rad: 0 } },
          },
        ],
      },
    ],
  },
  {
    id: "q-ch-2",
    unitId: "q2-schrodinger",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Schrödinger Equation & Barrier Tunneling",
    subtitle: "Evanescent Exponential Tails & Flash Memory Physics",
    accent: "#3b82f6",
    readMinutes: 4,
    hook: "Every photo saved on your phone's SSD relies on electrons teleporting right through a solid insulating wall they classically lack the energy to climb.",
    keyTakeaway:
      "Inside a classically forbidden barrier where V₀ > E, the Schrödinger equation swaps oscillating sine waves for exponential decay exp(-κx). If the wall is thin enough that amplitude survives to the far edge, a real oscillating wave escapes on the outside with nonzero transmission probability T.",
    labId: "qlab-2-tunneling",
    labTitle: "Lab 2: Barrier Tunneling",
    featuredDemoId: "quantum-tunnel",
    featuredDemoLabel: "Watch Tunneling Live",
    sections: [
      {
        id: "q2-evanescent",
        heading: "Why Waves Leak Instead of Bouncing Dead at Zero",
        body: `Classically, a ball with kinetic energy $E < V_0$ hits a barrier wall and stops cold. Quantum mechanics connects curvature directly to $(V_0 - E)\\psi$: inside the wall, curvature flips sign and the wave shrinks exponentially as $e^{-\\kappa x}$ rather than dropping discontinuously to zero.`,
        links: [
          {
            label: "Watch Animated Show Me: Barrier Tunneling",
            description: "Watch transmission surge from 0.02% → 10% → 38% as the barrier thins live.",
            kind: "demo",
            demoId: "quantum-tunnel",
          },
        ],
      },
      {
        id: "q2-exp",
        heading: "The Exponential Sensitivity That Powers Scanning Microscopes",
        body: `Transmission probability scales roughly as:

$$T \\propto e^{-2\\kappa L}, \\qquad \\kappa = \\frac{\\sqrt{2m(V_0 - E)}}{\\hbar}$$

Changing barrier width $L$ by even a single atomic diameter ($0.1\\text{ nm}$) swings tunneling current by **10×**—letting a Scanning Tunneling Microscope (STM) map individual atoms across metal surfaces!`,
        callout: {
          kind: "analogy",
          title: "Dimming Flashlight Behind Frosted Glass",
          body: "Press thick frosted glass onto a beam and light vanishes inside; shave the glass wafer-thin and an unmistakable glow leaks out the back side.",
        },
        links: [
          {
            label: "Open Guided Lab 2: Tunneling Sweep",
            description: "Compare thick vs thin barriers and energy gaps systematically.",
            kind: "lab",
            action: { tab: "labs", labId: "qlab-2-tunneling" },
          },
        ],
      },
      {
        id: "q2-apps",
        heading: "Where Tunneling Shows Up Everyday",
        body: `1. **Flash / SSD Storage:** High voltage temporarily thins the effective barrier so electrons tunnel into floating-gate traps to store bits for years without power.
2. **The Sun Shining:** Protons inside the Sun aren't hot enough to climb electrostatic repulsion classically—they **tunnel** into nuclear fusion!
3. **3 nm CPU Limits:** Make transistor oxide walls too thin and electrons leak continuously even when switched *off*.`,
        links: [
          {
            label: "Test Thin Barrier High Transmission Preset",
            description: "Inspect E=3.3 eV against V₀=4.0 eV across a 0.20 nm barrier.",
            kind: "sandbox",
            action: { tab: "wave-lab", tunnelPreset: { energy_ev: 3.3, barrier_ev: 4.0, width_nm: 0.2 } },
          },
        ],
      },
    ],
  },
  {
    id: "q-ch-3",
    unitId: "q3-operators",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Operators, Commutators & Uncertainty",
    subtitle: "Dirac Notation, Eigenstates & Why Δx·Δp ≥ ħ/2",
    accent: "#8b5cf6",
    readMinutes: 4,
    hook: "Heisenberg's uncertainty principle isn't clumsy microscope glassware—even an omniscient alien can't pin down exact position and momentum simultaneously because waves mathematically forbid it.",
    keyTakeaway:
      "Every physical observable is a linear operator acting on state vectors |ψ⟩. Only observables that commute ([A, B] = 0) share simultaneous sharp outcomes; position x and momentum p obey [x, p] = iħ, enforcing Heisenberg's wave-packet trade-off Δx·Δp ≥ ħ/2.",
    labId: "qlab-3-operators",
    labTitle: "Lab 3: Hermitian Observables",
    sections: [
      {
        id: "q3-dirac",
        heading: "Bras ⟨φ|, Kets |ψ⟩ & Measuring Eigenstates",
        body: `Dirac notation turns calculus integrals into clean linear algebra:
- **Ket $|\\psi\\rangle$:** A column vector describing the quantum state.
- **Bra $\\langle\\phi|$:** Its conjugate transpose row vector.
- **Inner product $\\langle\\phi|\\psi\\rangle$:** The overlap amplitude—its squared modulus $|\\langle\\phi|\\psi\\rangle|^2$ equals the probability of collapsing into $|\\phi\\rangle$ upon measurement.`,
        links: [
          {
            label: "Open Dirac & Measurement Atlas",
            description: "Keep Hermitian rules, expectation values, and Dirac projections handy.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "dirac" },
          },
        ],
      },
      {
        id: "q3-heis",
        heading: "Why Narrowing Position Forces Broad Momentum",
        body: `A pure single-frequency sine wave has an exact wavelength (and exact momentum $p = h/\\lambda$), so it stretches across the whole universe with uncertain position!

To localize a spike tightly at one point $\\Delta x$, Fourier math forces you to add dozens of different wavelengths together—automatically creating a wide spread $\\Delta p$ such that $\\Delta x \\cdot \\Delta p \\ge \\hbar/2$.`,
        callout: {
          kind: "rule",
          title: "Commuting Order Checks Compatibility",
          body: "If $[A, B] = AB - BA = 0$, measuring A never scrambles B. If $[A, B] \\ne 0$ (like $X$ and $Z$ spin gates!), pinning one inevitably randomizes the other.",
        },
        links: [
          {
            label: "Open Guided Lab 3: Non-Commutation",
            description: "Explore incompatible observables and expectation shifts.",
            kind: "lab",
            action: { tab: "labs", labId: "qlab-3-operators" },
          },
        ],
      },
      {
        id: "q3-scaling",
        heading: "Scaling Up: From 1 Qubit to Exponential Hilbert Space",
        body: `Each added qubit **doubles** the state vector dimension: $N$ qubits require $2^N$ complex amplitudes. That exponential explosion is why 50 entangled qubits exceed supercomputer RAM yet remain easy to manipulate with simple local gates.`,
        links: [
          {
            label: "Check Qubit Scaling Table in Atlas",
            description: "Compare state vector sizes from 1 qubit (2 amplitudes) to 50 qubits (1.1 × 10¹⁵).",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "scaling" },
          },
        ],
      },
    ],
  },
  {
    id: "q-ch-4",
    unitId: "q4-spin-bloch",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Spin-1/2 & Walking the 3D Bloch Sphere",
    subtitle: "Superposition, Equator Phase Longitude & Single-Qubit Gates",
    accent: "#10b981",
    readMinutes: 4,
    hook: "A classical bit is a flat switch flipped 0 or 1. A qubit lives anywhere on the surface of a 3D sphere—giving hidden phase angles an entire equator to roam.",
    keyTakeaway:
      "Every pure single-qubit state |ψ⟩ = cos(θ/2)|0⟩ + e^(iφ)sin(θ/2)|1⟩ maps uniquely to a unit arrow on the 3D Bloch sphere. Latitude θ controls Z-measurement odds, while longitude φ stores phase invisible to Z alone until rotated back by Hadamard or Pauli gates.",
    labId: "qlab-4-bloch",
    labTitle: "Lab 4: Walking the Bloch Sphere",
    sections: [
      {
        id: "q4-sphere",
        heading: "Poles vs. Equator: Latitude Sets Odds, Longitude Sets Phase",
        body: `- **North Pole ($|0\\rangle$):** 100% chance of measuring 0.
- **South Pole ($|1\\rangle$):** 100% chance of measuring 1.
- **Any point on the Equator:** Exact **50/50** Z-measurement odds—yet $+X$, $+Y$, $-X$, and $-Y$ behave completely differently as soon as another gate acts!`,
        links: [
          {
            label: "Rotate Qubit to Equator With H Gate",
            description: "Jump onto the +X equator state (50/50 odds) on the 3D Bloch view.",
            kind: "sandbox",
            action: { tab: "circuit-lab", blochGates: ["H"] },
          },
          {
            label: "Apply H → S Phase Twist (+Y Equator)",
            description: "Spin 90° around the Z axis and confirm 0/1 odds remain 50/50 while Y shifts!",
            kind: "sandbox",
            action: { tab: "circuit-lab", blochGates: ["H", "S"] },
          },
        ],
      },
      {
        id: "q4-gates",
        heading: "Quantum Gates Are Unitary 3D Rotations",
        body: `Unlike destructive logic gates (AND erases inputs!), single-qubit quantum gates are **100% reversible rotations** around sphere axes:
- **X:** 180° flip around X (classical NOT).
- **Z & S:** Phase twists around the vertical Z axis.
- **H (Hadamard):** 180° diagonal flip swapping Poles ($Z$) and Equator ($X$).`,
        links: [
          {
            label: "Open Single-Qubit Gate Reference Matrix",
            description: "Inspect exact unitary matrices and Bloch actions for X, Y, Z, H, S, T.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "gates" },
          },
        ],
      },
      {
        id: "q4-lab",
        heading: "Hands-On Sphere Practice",
        body: `Try chaining gates in the interactive 3D Bloch sphere workbench—every gate preserves vector length $= 1.00$ because total probability must stay $100\\%$.`,
        links: [
          {
            label: "Open Guided Lab 4: Bloch Sphere",
            description: "Walk the axes step-by-step from |0⟩ to |+⟩, |+i⟩, and |1⟩.",
            kind: "lab",
            action: { tab: "labs", labId: "qlab-4-bloch" },
          },
        ],
      },
    ],
  },
  {
    id: "q-ch-5",
    unitId: "q5-circuits",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Quantum Circuits & Phase Interference",
    subtitle: "H → Z → H Magic & Amplifying Right Answers",
    accent: "#f59e0b",
    readMinutes: 4,
    hook: "A Z gate never touches 0/1 probability directly—yet sandwiching Z between two Hadamards turns a phase flip into a 100% deterministic bit flip.",
    keyTakeaway:
      "Quantum algorithms don't check every answer in parallel and magically read them all—they sculpt probability amplitudes so wrong answers cancel destructively while right answers interfere constructively. Phase kickback and H–Z–H sandwiches form the core building blocks of Grover search and Deutsch–Jozsa.",
    labId: "qlab-5-circuits",
    labTitle: "Lab 5: Interference Circuits",
    featuredDemoId: "quantum-entangle",
    featuredDemoLabel: "Watch Phase Flip & Bell Live",
    sections: [
      {
        id: "q5-hzh",
        heading: "How H → Z → H Turns Hidden Phase Into a Bit Flip",
        body: `Follow the amplitude signs carefully:
1. Start in $|0\\rangle$. Apply **H**: $(|0\\rangle + |1\\rangle)/\\sqrt{2}$.
2. Apply **Z**: flips the sign on $|1\\rangle$, yielding $(|0\\rangle - |1\\rangle)/\\sqrt{2}$.
3. Apply **H** again: $|0\\rangle$ paths carry $+1$ and $-1$ (cancelling cleanly to **0**!), while $|1\\rangle$ paths add $+1 + 1$ to reach **100% $|1\\rangle$**!`,
        callout: {
          kind: "myth",
          title: "Quantum Computers Don't Just Try All Answers at Once",
          body: "Superposition alone only gives a random guess on readout. Real speedups require phase interference to erase wrong guesses before measuring.",
        },
        links: [
          {
            label: "Watch Animated Show Me: Bloch Phase & Bell",
            description: "Animate H → H,S → H,Z,H → Bell Pair |Φ+⟩ live with Story Bubbles.",
            kind: "demo",
            demoId: "quantum-entangle",
          },
        ],
      },
      {
        id: "q5-circ",
        heading: "Testing Phase Interference on 2-Qubit Circuits",
        body: `Open our 2-qubit statevector engine to watch signed amplitudes add, cancel, and sharpen readout histograms over 200 simulated shots.`,
        links: [
          {
            label: "Load Phase Interference Circuit Preset",
            description: "Run the H → Z → H circuit and inspect the readout counts live.",
            kind: "sandbox",
            action: { tab: "circuit-lab", circuitPresetId: "phase-interference" },
          },
          {
            label: "Open Guided Lab 5: Interference",
            description: "Explore phase-flip amplification step by step.",
            kind: "lab",
            action: { tab: "labs", labId: "qlab-5-circuits" },
          },
        ],
      },
      {
        id: "q5-grover",
        heading: "Grover Amplification in 2 Qubits",
        body: `In a 4-item unstructured search ($2^2 = 4$), flipping the marked item's phase then reflecting around the average amplitude boosts the needle-in-a-haystack straight to **100%** in just **one** iteration!`,
        links: [
          {
            label: "Launch 2-Qubit Grover Search Preset",
            description: "See oracle phase tagging + diffuser lock onto the target bitstring.",
            kind: "sandbox",
            action: { tab: "circuit-lab", circuitPresetId: "grover-2q" },
          },
        ],
      },
    ],
  },
  {
    id: "q-ch-6",
    unitId: "q6-entanglement",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Entanglement & Bell States",
    subtitle: "Non-Separable States, CNOT Gates & Reduced Purity",
    accent: "#ec4899",
    readMinutes: 4,
    hook: "Two entangled qubits know more together than either one knows on its own—peek at just one half and it looks like pure 50/50 coin-flip randomness.",
    keyTakeaway:
      "Applying Hadamard to qubit 0 followed by CNOT creates Bell state |Φ+⟩ = (|00⟩ + |11⟩)/√2, which cannot be factored into (qubit A) ⊗ (qubit B). Measuring qubit A collapses the pair strictly to matching outcomes, while tracing out qubit B drops single-qubit purity Tr(ρA²) to 0.50—the crisp mathematical fingerprint of maximal entanglement.",
    labId: "qlab-6-entanglement",
    labTitle: "Lab 6: Diagnosing Entanglement",
    sections: [
      {
        id: "q6-cnot",
        heading: "The Two-Gate Recipe for a Bell Pair",
        body: `1. Put control qubit 0 into superposition with **H**: $\\frac{1}{\\sqrt{2}}(|0\\rangle + |1\\rangle)|0\\rangle$.
2. Apply **CNOT** (flip target qubit 1 *only if* control is 1):

$$|\\Phi^+\\rangle = \\frac{|00\\rangle + |11\\rangle}{\\sqrt{2}}$$

Notice **01** and **10** vanish completely—the qubits only ever land matching!`,
        links: [
          {
            label: "Build Bell Pair |Φ+⟩ Live",
            description: "Inspect the statevector and verify 50/50 |00⟩ + |11⟩ correlations.",
            kind: "sandbox",
            action: { tab: "circuit-lab", circuitPresetId: "bell-phi-plus" },
          },
          {
            label: "Test Bell Singlet |Ψ−⟩ (Always Opposite)",
            description: "Contrast |Φ+⟩ with |Ψ−⟩ where qubits always measure anti-correlated.",
            kind: "sandbox",
            action: { tab: "circuit-lab", circuitPresetId: "bell-psi-minus" },
          },
        ],
      },
      {
        id: "q6-purity",
        heading: "How Physicists Prove Entanglement: Reduced Purity Tr(ρA²)",
        body: `If two qubits are independent (separable), ignoring qubit B still leaves qubit A in a pure arrow on its Bloch sphere with purity **1.00**.

In a maximally entangled Bell pair, ignoring B erases coherence completely: A shrinks to the center of the Bloch sphere (a maximally mixed state) with purity **Tr(ρA²) = 0.50**!`,
        callout: {
          kind: "myth",
          title: "Entanglement Cannot Send Faster-Than-Light Messages",
          body: "Bob's solo measurements always look 50/50 random no matter what gate Alice applies to her half—correlation only shines when they compare notes afterward.",
        },
        links: [
          {
            label: "Open Guided Lab 6: Entanglement",
            description: "Verify purity collapse and test Bell states step-by-step.",
            kind: "lab",
            action: { tab: "labs", labId: "qlab-6-entanglement" },
          },
        ],
      },
      {
        id: "q6-refresh",
        heading: "Cement Your Quantum Intuition",
        body: `Grab a quick optional refresh deck whenever you want to lock in wavefunctions, tunneling, Bloch rotations, or Bell purity.`,
        links: [
          {
            label: "Quick Refresh: Entanglement & Circuits",
            description: "Browse flashcards or hit Shuffle for rapid family trivia.",
            kind: "refresh",
            action: { tab: "drills", unitId: "q6-entanglement" },
          },
        ],
      },
    ],
  },
];
