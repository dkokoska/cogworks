import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { QcompLabAction } from "../../core/types";

export const QCOMP_CODEX_CHAPTERS: CodexChapter<QcompLabAction>[] = [
  {
    id: "qcomp-ch1-qubits",
    unitId: "qc1-qubits-gates",
    chapterNum: 1,
    code: "Unit 1 · Qubits & Gates",
    title: "Complex Superposition, Hadamard & Relative Phase Interference",
    subtitle: "Why |α|² + |β|² Born Odds Conceal Signs That Steer Quantum Interference",
    accent: "#2dd4bf",
    readMinutes: 6,
    hook: "Applying a coin flip twice keeps odds 50/50 forever—yet applying Hadamard twice restores |0⟩ with 100% certainty!",
    keyTakeaway:
      "**Unitary interference** distinguishes quantum states cleanly from classical randomness: negative relative phase cancels wrong amplitudes upon **$H$ rotation** ($H^2 = I, HZH = X$).",
    featuredDemoId: "qcomp-circuit",
    featuredDemoLabel: "Test Phase Flips & R_y(θ)",
    labId: "qc-lab-1",
    labTitle: "Lab 1: Superposition Angles & Relative Phase Control",
    sections: [
      {
        id: "qc-1-phase",
        heading: "1. Born Rule vs Interference",
        body: "Measuring $Z$ sees $|\\alpha|^2$ and $|\\beta|^2$ identically on $(|0\\rangle + |1\\rangle)/\\sqrt{2}$ vs $(|0\\rangle - |1\\rangle)/\\sqrt{2}$, yet rotating with $H$ separates them completely.",
        links: [
          {
            label: "Launch Quantum Circuit Simulator",
            description: "Sweep R_y(θ), Z phase flips & target Hadamard gates live",
            kind: "sandbox",
            action: { tab: "circuit-lab", circuitPreset: "product_separable" },
          },
        ],
      },
    ],
  },
  {
    id: "qcomp-ch2-entanglement",
    unitId: "qc2-entanglement",
    chapterNum: 2,
    code: "Unit 2 · Bell & CHSH",
    title: "CNOT Circuits, Bell Pairs & Breaking Classical Bell Limits",
    subtitle: "von Neumann Entanglement Entropy S(ρ_A) & Violating S ≤ 2 Up to Tsirelson's 2√2",
    accent: "#38bdf8",
    readMinutes: 7,
    hook: "Pair one Hadamard with one CNOT and two isolated qubits hold zero individual certainty yet shatter local classical CHSH odds cleanly!",
    keyTakeaway:
      "**Entanglement entropy** $S(\\rho_A) = 1$ ebit means information resides purely inside joint nonlocal correlations, lifting **CHSH $S$** up to $2\\sqrt{2} \\approx 2.828 > 2$.",
    featuredDemoId: "qcomp-circuit",
    featuredDemoLabel: "Break Classical CHSH Limit (2.83)",
    labId: "qc-lab-2",
    labTitle: "Lab 2: Bell States, Entanglement Entropy & CHSH Nonlocality",
    sections: [
      {
        id: "qc-2-bell",
        heading: "1. Separable Products vs Bell Pairs",
        body: "Concurrence $\\mathcal{C} = 2|a_{00}a_{11} - a_{01}a_{10}|$ vanishes on factorizable states and hits $1$ on $\\Phi^+$ and $\\Psi^-$.",
        links: [
          {
            label: "Build Bell Φ⁺ and 3-Qubit GHZ States",
            description: "Toggle CNOT to switch S(ρ_A) between 0.0 and 1.0 ebit",
            kind: "sandbox",
            action: { tab: "circuit-lab", circuitPreset: "bell_phi_plus" },
          },
        ],
      },
    ],
  },
  {
    id: "qcomp-ch3-grover",
    unitId: "qc3-grover",
    chapterNum: 3,
    code: "Unit 3 · Grover √N",
    title: "Oracle Phase Flips, Diffusers & The Over-Rotation Trap",
    subtitle: "Quadratic Unstructured Amplification O(√N) & Why Stopping at k* Matters",
    accent: "#818cf8",
    readMinutes: 7,
    hook: "Inversion about the mean lifts a 6.25% hidden solution up to 96.1% in just 3 oracle queries—and keeping going to step 6 drops it to 2%!",
    keyTakeaway:
      "**Grover amplification** composes two reflections into geometric $2\\theta$ rotation, peaking sharply near $k^* \\approx \\frac{\\pi}{4}\\sqrt{N}$ before oscillating backward.",
    featuredDemoId: "qcomp-grover",
    featuredDemoLabel: "Hit 96.1% vs Over-Rotation k=6",
    labId: "qc-lab-3",
    labTitle: "Lab 3: Grover Oracle Amplification & The Over-Rotation Trap",
    sections: [
      {
        id: "qc-3-diffuser",
        heading: "1. Phase Reflection & Mean Inversion",
        body: "Marking $|t\\rangle \\to -|t\\rangle$ dips the uniform average slightly below $1/\\sqrt{N}$ so $2\\mu - a_i$ boosts the target twice as fast every step.",
        links: [
          {
            label: "Run N=16 Grover Amplifier",
            description: "Compare optimal k=3 peak against over-rotated k=6 drop",
            kind: "sandbox",
            action: { tab: "grover-lab", groverPreset: "grover_optimal_k3" },
          },
        ],
      },
    ],
  },
  {
    id: "qcomp-ch4-shor",
    unitId: "qc4-qft-shor",
    chapterNum: 4,
    code: "Unit 4 · QFT & Shor",
    title: "Quantum Fourier Interference & Exponential RSA Factoring",
    subtitle: "Modular Periodicity Extraction O((log N)³) vs Post-Quantum Hardness",
    accent: "#c084fc",
    readMinutes: 7,
    hook: "Grover only halves symmetric AES key strength, whereas QFT period finding shatters RSA-2048 and Elliptic Curves exponentially fast!",
    keyTakeaway:
      "**Shor's algorithm** pairs modular exponentiation $a^x \\bmod N$ with the **QFT** to peak constructively around period harmonics $k/r$, finding prime factors once fault-tolerant hardware scales.",
    featuredDemoId: "qcomp-grover",
    featuredDemoLabel: "Compare Grover √N vs QFT Structure",
    labId: "qc-lab-4",
    labTitle: "Lab 4: Quantum Interference Geometry & Shor Factoring Bounds",
    sections: [
      {
        id: "qc-4-pqc",
        heading: "1. Structured Algebra vs Unstructured Search",
        body: "Doubling symmetric key bits to AES-256 foils Grover cleanly; RSA and ECC require complete replacement with lattice cryptography (ML-KEM / ML-DSA).",
        links: [
          {
            label: "Inspect Quantum-Safe Crypto Thresholds",
            description: "Compare unstructured Grover bounds with physical BB84 security",
            kind: "sandbox",
            action: { tab: "bb84-lab", bb84Preset: "clean_channel_secure" },
          },
        ],
      },
    ],
  },
  {
    id: "qcomp-ch5-qec",
    unitId: "qc5-qec",
    chapterNum: 5,
    code: "Unit 5 · Stabilizer QEC",
    title: "Parity Syndromes, Shor 9-Qubit Code & Break-Even Thresholds",
    subtitle: "Detecting Continuous Noise Discretely Without Collapsing α|0_L⟩ + β|1_L⟩",
    accent: "#f472b6",
    readMinutes: 8,
    hook: "How do you fix errors inside a delicate quantum computer when reading OR copying any qubit destroys the computation immediately?",
    keyTakeaway:
      "**Stabilizer parity checks** ($Z_0Z_1, X_0X_1$) measure purely relative multi-qubit mismatches without learning $\\alpha$ or $\\beta$, shrinking logical error $P_L \\propto p^2$ below threshold.",
    featuredDemoId: "qcomp-qec",
    featuredDemoLabel: "Fix X, Z & Y With Shor 9-Qubit",
    labId: "qc-lab-5",
    labTitle: "Lab 5: Stabilizer Parity Syndromes & Fault-Tolerant Thresholds",
    sections: [
      {
        id: "qc-5-stab",
        heading: "1. From 3-Qubit Blindspots to Shor-9",
        body: "3-qubit bit-flip codes catch $X$ cleanly while blind to $Z$; concatenating X- and Z-blocks in Shor's 9-qubit code fixes all single-qubit Paulis.",
        links: [
          {
            label: "Inject X/Z/Y Faults in Stabilizer QEC Lab",
            description: "Contrast bit-flip Z blindspots vs complete Shor-9 protection",
            kind: "sandbox",
            action: { tab: "qec-lab", qecPreset: "shor9_y_corrected" },
          },
        ],
      },
    ],
  },
  {
    id: "qcomp-ch6-bb84",
    unitId: "qc6-qkd-pqc",
    chapterNum: 6,
    code: "Unit 6 · BB84 Crypto",
    title: "BB84 Photon Key Distribution & The 25% Eavesdropper Alarm",
    subtitle: "Conjugate Bases, Sifted Keys, Shor–Preskill 11% Abort Cutoff & Lattice PQC",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Wiretapping classical fiber leaves zero trace—yet intercepting BB84 photons triggers an undeniable 25% QBER signature across matched sifted bits!",
    keyTakeaway:
      "**Heisenberg disturbance** protects **BB84** key distribution unconditionally below **$11\\%$ QBER**, complemented by NIST **ML-KEM** post-quantum lattices.",
    featuredDemoId: "qcomp-bb84",
    featuredDemoLabel: "Catch Eve at 25% Sifted QBER",
    labId: "qc-lab-6",
    labTitle: "Lab 6: BB84 Wiretap Detection & Shor–Preskill 11% Security Bound",
    sections: [
      {
        id: "qc-6-qber",
        heading: "1. Sifting & Privacy Amplification",
        body: "Eve's random basis guesses scramble 50% of wrong-basis interceptions, injecting exact $0.5 \\times 0.5 = 25\\%$ QBER on Alice and Bob's matched key bits.",
        links: [
          {
            label: "Run BB84 Eavesdropper Simulator",
            description: "Sweep Eve intercept rate 0%→100% past the 11% abort line",
            kind: "sandbox",
            action: { tab: "bb84-lab", bb84Preset: "full_eve_25pct" },
          },
        ],
      },
    ],
  },
];
