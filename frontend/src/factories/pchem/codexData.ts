import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { PchemLabAction } from "../../core/types";

export const PCHEM_CODEX_CHAPTERS: CodexChapter<PchemLabAction>[] = [
  {
    id: "pchem-ch1-thermo",
    unitId: "u1-thermo-potentials",
    chapterNum: 1,
    code: "Chapter 1 · Free Energy & Maxwell",
    title: "Exact Differentials, Maxwell Relations & Chemical Potential",
    subtitle: "Reading Entropy & Compressibility Without Ever Building an Entropy Meter",
    accent: "#f97316",
    readMinutes: 6,
    hook: "You can measure thermal expansion alpha and isothermal compressibility kappa_T cleanly on a bench—so how did Gibbs convert those two slopes into an exact measure of unobservable entropy change (dS/dV)_T?",
    keyTakeaway:
      "Every Legendre transform ($U, H, F, G$) swaps `(P, V)` or `(T, S)` pairs. Mixed second derivatives of exact state functions yield the **Maxwell Relations**, while chemical potential $\\mu_i = (\\partial G/\\partial n_i)_{T,P}$ and **Gibbs-Duhem** control spontaneous direction.",
    labId: "statmech-lab",
    labTitle: "Lab 1: Partition & Free Energy Bridges",
    sections: [
      {
        id: "pchem-1-maxwell",
        heading: "1. Natural Variables & Cross-Derivatives",
        body: "From $dF = -S\\,dT - P\\,dV$, equality of mixed partial derivatives gives $(\\partial S/\\partial V)_T = (\\partial P/\\partial T)_V$. For real gases, non-ideal repulsions ($b$) and attractions ($a$) modify chemical potential via fugacity $f = \\phi P$.",
        links: [
          {
            label: "Inspect Entropy & Partition Scaling",
            description: "Explore S_total = S_trans + S_rot + S_vib across T & P",
            kind: "sandbox",
            action: { tab: "statmech-lab", moleculeId: "n2", tempK: 300 },
          },
        ],
      },
    ],
  },
  {
    id: "pchem-ch2-phase",
    unitId: "u2-phase-equilibria",
    chapterNum: 2,
    code: "Chapter 2 · Phase Diagrams & Lever Rule",
    title: "Gibbs Phase Rule, Eutectics, Azeotropes & Tie-Line Lever Math",
    subtitle: "Why Water Melts Under High Pressure and Ethanol Stalls at 95.6%",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "If you keep boiling fermented ethanol forever through taller distillation trays, why can simple fractional distillation NEVER pass 95.6 wt% ethanol?",
    keyTakeaway:
      "Along phase coexistence, $\\mu_\\alpha(T,P) = \\mu_\\beta(T,P)$ yields Clapeyron $dP/dT = \\Delta H / (T\\Delta V)$ and Gibbs Phase Rule $F = C - P + 2$. Inside binary two-phase lenses, phase moles obey the **opposite-arm Lever Rule**; when vapor and liquid curves kiss ($x = y$), an **azeotrope** blocks enrichment.",
    featuredDemoId: "pchem-phase",
    featuredDemoLabel: "Run Binary Phase Lever Simulator",
    labId: "phase-kinetics-lab",
    labTitle: "Lab 3: Phase & Marcus Dynamics",
    sections: [
      {
        id: "pchem-2-lever",
        heading: "1. Eutectic Soldering vs Minimum-Boiling Azeotropes",
        body: "Positive Raoult deviations ($A$–$B$ repulsion stronger than $A$–$A$/$B$–$B$ cohesion) depress boiling points to an azeotropic minimum. In solid-liquid alloy diagrams, complete solid immiscibility creates a eutectic point where liquid freezes simultaneously into alternating $\\alpha + \\beta$ lamellae.",
        links: [
          {
            label: "Probe Sn/Pb Eutectic Lever Arms",
            description: "Slide composition x_Pb & temperature T across two-phase regions",
            kind: "sandbox",
            action: { tab: "phase-kinetics-lab", phaseMode: "phase", phaseSystem: "eutectic_sn_pb" },
          },
          {
            label: "Inspect Ethanol-Water Azeotrope",
            description: "See liquid & vapor curves coincide at x_EtOH = 0.89",
            kind: "sandbox",
            action: { tab: "phase-kinetics-lab", phaseMode: "phase", phaseSystem: "pos_azeotrope_etoh_h2o" },
          },
        ],
      },
    ],
  },
  {
    id: "pchem-ch3-statmech",
    unitId: "u3-stat-mech",
    chapterNum: 3,
    code: "Chapter 3 · Partition Functions",
    title: "Canonical Partition Functions Q & Quantum Heat-Capacity Freeze-Out",
    subtitle: "Bridging Single-Molecule Spectra Directly to U, S, Cv, F & Equilibrium Constants",
    accent: "#f59e0b",
    readMinutes: 7,
    hook: "Equipartition promises every diatomic molecule carries $7/2\\,R$ heat capacity—so why does ambient air ($\\text{N}_2$) stubbornly sit right at $2.50\\,R$?",
    keyTakeaway:
      "Classical equipartition breaks down whenever vibrational quantum spacing $\\Theta_{\\text{vib}} = h\\nu/k_B$ exceeds temperature $T$. All bulk thermodynamics derives directly from $Q = q^N/N!$ via $\\ln Q$.",
    featuredDemoId: "pchem-statmech",
    featuredDemoLabel: "Sweep N2 & CO2 Quantum Freeze-Out",
    labId: "statmech-lab",
    labTitle: "Lab 1: Stat Mech Partition Functions",
    sections: [
      {
        id: "pchem-3-q",
        heading: "1. Factoring Molecular Microstates",
        body: "When modes decouple, $q = q_{\\text{trans}} q_{\\text{rot}} q_{\\text{vib}} q_{\\text{elec}}$. Remember the rotational symmetry number $\\sigma$ ($\\sigma=12$ for methane and benzene) and the indistinguishable factor $1/N!$ that resolves the Gibbs mixing paradox.",
        links: [
          {
            label: "Open Partition Function Freeze-Out Lab",
            description: "Compare H2 (6332 K), N2 (3374 K) & soft CO2 bending modes (954 K)",
            kind: "sandbox",
            action: { tab: "statmech-lab", moleculeId: "co2", tempK: 400 },
          },
        ],
      },
    ],
  },
  {
    id: "pchem-ch4-quantum",
    unitId: "u4-quantum-mo",
    chapterNum: 4,
    code: "Chapter 4 · Huckel MOs & Frost Circles",
    title: "Variational Principle, Huckel pi-MOs & Russell-Saunders Term Symbols",
    subtitle: "Drawing Vertex-Down Polygons to Spot Aromatic Stability vs Antiaromatic Diradicals",
    accent: "#a855f7",
    readMinutes: 7,
    hook: "Benzene and cyclobutadiene are both neutral alternating-double-bond rings—so why does benzene resist oxidation while cyclobutadiene dimerizes violently even near 35 K?",
    keyTakeaway:
      "By inscription of a **vertex-down** $N$-gon inside a circle of radius $2|\\beta|$, $4n+2$ cyclic polyenes close all bonding shells, whereas $4n$ cycles land two degenerate orbitals right at $E = \\alpha$—creating an unstable Hund triplet diradical.",
    featuredDemoId: "pchem-huckel",
    featuredDemoLabel: "Solve Frost Circles & 2D Structures",
    labId: "quantum-mo-lab",
    labTitle: "Lab 2: Huckel MOs & Morse",
    sections: [
      {
        id: "pchem-4-frost",
        heading: "1. Closed-Shell Aromaticity vs Antiaromatic Diradicals",
        body: "Because $\\beta < 0$, positive coefficients of $\\beta$ ($\\alpha + 2\\beta$) lie lowest in energy. For non-cyclic polyenes of length $N$, eigenvalues follow $\\alpha + 2\\beta \\cos(k\\pi/(N+1))$ instead of the cyclic Frost formula.",
        links: [
          {
            label: "Inspect Cyclobutadiene Triplet Trap",
            description: "See zero delocalization bonus & unpaired alpha electrons",
            kind: "sandbox",
            action: { tab: "quantum-mo-lab", quantumMode: "huckel", systemId: "cyclobutadiene" },
          },
          {
            label: "Verify Benzene 2.00 |beta| Stabilization",
            description: "Compare closed-shell 4n+2 benzene against open-chain hexatriene",
            kind: "sandbox",
            action: { tab: "quantum-mo-lab", quantumMode: "huckel", systemId: "benzene" },
          },
        ],
      },
    ],
  },
  {
    id: "pchem-ch5-spec",
    unitId: "u5-spectroscopy",
    chapterNum: 5,
    code: "Chapter 5 · Morse & Franck-Condon",
    title: "Anharmonic Morse Oscillator, Birge-Sponer & Vertical Vibronic Transitions",
    subtitle: "How Real Bonds Soften Near Dissociation and Why UV Absorption Peaks Above 0->0",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "A textbook harmonic parabola stretches forever with equal energy steps—yet real chemical bonds break cleanly at $D_0$. How does anharmonicity fix selection rules and why is $D_e$ deeper than $D_0$?",
    keyTakeaway:
      "In the **Morse potential** $V(r) = D_e(1-e^{-\\alpha(r-r_e)})^2$, vibrational level spacings shrink linearly toward $D_e$, $D_e = D_0 + \\text{ZPE}$, and overtones $\\Delta v = \\pm 2$ appear. In UV-vis spectra, instantaneous vertical arrows hit higher $v'$ walls whenever $r'_e \\neq r_e$ (**Franck-Condon**).",
    labId: "quantum-mo-lab",
    labTitle: "Lab 2: Morse Anharmonic Oscillator",
    sections: [
      {
        id: "pchem-5-morse",
        heading: "1. Zero-Point Dissociation & Vertical Overlaps",
        body: "Because deuteration doubles reduced mass, zero-point energy drops and bond dissociation energy $D_0$ rises—producing primary kinetic isotope effects $k_H/k_D \\approx 6.5$ in transition states.",
        links: [
          {
            label: "Launch Morse & Franck-Condon Curves",
            description: "Adjust bond well depth D_e, anharmonic alpha & Delta r_e shift",
            kind: "sandbox",
            action: { tab: "quantum-mo-lab", quantumMode: "morse" },
          },
        ],
      },
    ],
  },
  {
    id: "pchem-ch6-dynamics",
    unitId: "u6-kinetics-dynamics",
    chapterNum: 6,
    code: "Chapter 6 · Eyring TST & Marcus Theory",
    title: "Transition State Entropies, Lindemann Falloff & Marcus Inverted Region",
    subtitle: "Why Making an Electron Transfer TOO Exergonic Paradoxically Slows It Down",
    accent: "#10b981",
    readMinutes: 7,
    hook: "Almost every rule in sophomore chemistry claims bigger downhill driving force $-\\Delta G^\\circ$ means faster kinetics—so how did Marcus win the Nobel Prize by proving super-exergonic electron transfers can slow down?",
    keyTakeaway:
      "**Eyring TST** replaces empirical Arrhenius factors with $k = (k_B T/h)\\exp(-\\Delta G^\\ddagger/RT)$. For outer-sphere electron transfer, crossing diabatic parabolas yield $\\Delta G^\\ddagger = (\\lambda + \\Delta G^\\circ)^2/(4\\lambda)$—peaking at $-\\Delta G^\\circ = \\lambda$ and slowing in the **Marcus Inverted Region** ($-\\Delta G^\\circ > \\lambda$).",
    labId: "phase-kinetics-lab",
    labTitle: "Lab 3: Marcus Electron Transfer",
    sections: [
      {
        id: "pchem-6-marcus",
        heading: "1. Reorganization Energy lambda vs Exergonicity",
        body: "Even photosynthetic charge separation relies on this physics: forward charge transfer sits near the activationless peak while wasteful charge recombination falls deep into the Marcus Inverted Region!",
        links: [
          {
            label: "Cross Into the Marcus Inverted Region",
            description: "Sweep -Delta G0 past lambda and watch crossing climb the inner wall",
            kind: "sandbox",
            action: { tab: "phase-kinetics-lab", phaseMode: "marcus" },
          },
        ],
      },
    ],
  },
];
