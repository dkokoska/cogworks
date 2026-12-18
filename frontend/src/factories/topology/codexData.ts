import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { TopologyLabAction } from "../../core/types";

export const TOPOLOGY_CODEX_CHAPTERS: CodexChapter<TopologyLabAction>[] = [
  {
    id: "topology-ch1-invariants",
    unitId: "top1-invariants",
    chapterNum: 1,
    code: "Unit 1 · Invariants & Genus",
    title: "Homeomorphism, Euler Characteristic & Surface Classification",
    subtitle: "V − E + F = 2 − 2g Across Triangulations, Orientability & Non-Orientable Loops",
    accent: "#c084fc",
    readMinutes: 6,
    hook: "Why does stretching a sphere or subdividing a donut mesh into a thousand triangles leave V − E + F pinned identically to an integer?",
    keyTakeaway:
      "**Topological homeomorphism** ignores edge lengths and angles completely, reducing every closed compact surface to just **genus $g$** ($\\chi = 2 - 2g$) and **orientability**.",
    featuredDemoId: "topology-euler",
    featuredDemoLabel: "Test Euler Subdivision Invariance",
    labId: "top-lab-1",
    labTitle: "Lab 1: Subdivision Invariance, Genus & Orientability",
    sections: [
      {
        id: "top-1-invariants",
        heading: "1. Subdivision Cancellation & One-Sided Loops",
        body: "Splitting any triangle edge adds $+1$ vertex and $+1$ edge ($\\Delta V - \\Delta E = 0$), locking $\\chi = V - E + F$. Adding a half-twist merges a strip's two sides into a single **Möbius boundary**.",
        links: [
          {
            label: "Inspect Genus 0, 1, 2 & Möbius Surfaces",
            description: "Refine subdivisions 1×→4× and watch V−E+F lock cleanly",
            kind: "sandbox",
            action: { tab: "euler-lab", eulerPreset: "torus_zero_net" },
          },
        ],
      },
    ],
  },
  {
    id: "topology-ch2-curvature",
    unitId: "top2-curvature",
    chapterNum: 2,
    code: "Unit 2 · Gauss–Bonnet",
    title: "Gaussian Curvature K = κ₁κ₂ & Theorema Egregium",
    subtitle: "Why Flat Pizza Tips Stay Rigid & Total Curvature Integrates Strictly to 2πχ",
    accent: "#a855f7",
    readMinutes: 7,
    hook: "If you punch a deep saddle dimple into one side of a rubber ball, the rim automatically tightens upward so the total curvature integral never budges!",
    keyTakeaway:
      "**Gauss's Theorema Egregium** proves $K = \\kappa_1 \\kappa_2$ lives inside internal surface distances alone, while **Gauss–Bonnet** locks $\\iint K\\,dA = 2\\pi\\chi$.",
    featuredDemoId: "topology-euler",
    featuredDemoLabel: "Dent a Sphere Under Gauss–Bonnet",
    labId: "top-lab-2",
    labTitle: "Lab 2: Conservation of Curvature Under Gauss–Bonnet",
    sections: [
      {
        id: "top-2-gb",
        heading: "1. Intrinsic Curvature Conservation",
        body: "Rolling paper ($\\kappa_1 > 0, \\kappa_2 = 0$) leaves $K = 0$. On closed donuts ($\\chi = 0$), positive outer domes exactly cancel negative inner saddle curvature.",
        links: [
          {
            label: "Sweep Bump Dent Amplitude on a Sphere",
            description: "See local K_min turn negative while ∬K dA holds at +4π",
            kind: "sandbox",
            action: { tab: "euler-lab", eulerPreset: "sphere_dented" },
          },
        ],
      },
    ],
  },
  {
    id: "topology-ch3-geodesics",
    unitId: "top3-geodesics",
    chapterNum: 3,
    code: "Unit 3 · Holonomy",
    title: "Geodesics, Parallel Transport & Curved Space Holonomy",
    subtitle: "Spherical Triangle Excess, Euclidean Flatness & Poincaré Hyperbolic Defects",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "Carry a gyroscope carefully around three straight 90° edges on Earth without ever twisting it—and return pointing 90° sideways!",
    keyTakeaway:
      "**Holonomy** measures enclosed intrinsic curvature directly via path-dependent vector rotation $\\theta = \\iint K\\,dA = (\\alpha + \\beta + \\gamma) - \\pi$.",
    featuredDemoId: "topology-holonomy",
    featuredDemoLabel: "Compare +90° Sphere vs Hyperbolic Defect",
    labId: "top-lab-3",
    labTitle: "Lab 3: Geodesic Excess & Parallel-Transport Holonomy",
    sections: [
      {
        id: "top-3-hol",
        heading: "1. Curvature From Inside the Manifold",
        body: "Where $K=+1$ spheres inflate triangle angles above $180^\\circ$ and rotate vectors positively, $K=-1$ Poincaré saddles pinch triangles thin below $180^\\circ$.",
        links: [
          {
            label: "Launch Geodesic Holonomy Lab",
            description: "Walk Spherical Octant, Euclidean & Poincaré Disk triangles",
            kind: "sandbox",
            action: { tab: "holonomy-lab", holonomyPreset: "sphere_octant_90" },
          },
        ],
      },
    ],
  },
  {
    id: "topology-ch4-knots",
    unitId: "top4-knots",
    chapterNum: 4,
    code: "Unit 4 · Knot Theory",
    title: "Reidemeister Equivalence, 3-Coloring & Jones V_K(t)",
    subtitle: "Separating Right-Handed Trefoils From Mirrors While Exposing Coloring Limits",
    accent: "#f472b6",
    readMinutes: 7,
    hook: "No 2D tangle twist can alter the normalized Jones polynomial V_K(t)—and flipping t to t⁻¹ instantly detects handedness!",
    keyTakeaway:
      "**Reidemeister invariants** stay completely untouched across R1–R3 diagram moves; **chiral knots** fail $V_K(t) = V_K(t^{-1})$ while **Figure-Eight $4_1$** stays palindromic.",
    featuredDemoId: "topology-knots",
    featuredDemoLabel: "Test Trefoil Chirality & R1 Twists",
    labId: "top-lab-4",
    labTitle: "Lab 4: Knot Chirality, Reidemeister Moves & Jones V(t)",
    sections: [
      {
        id: "top-4-jones",
        heading: "1. Invariants Beyond Crossing Count",
        body: "R1 curls inflate crossing numbers and writhe freely, yet normalized $V_K(t)$ locks onto the true 3D knot topology cleanly.",
        links: [
          {
            label: "Explore Knot Mirror & 3-Coloring Bench",
            description: "Compare 3₁ chirality vs amphichiral 4₁ and cinquefoil 5₁",
            kind: "sandbox",
            action: { tab: "knots-lab", knotPreset: "trefoil_chiral" },
          },
        ],
      },
    ],
  },
  {
    id: "topology-ch5-homotopy",
    unitId: "top5-homotopy",
    chapterNum: 5,
    code: "Unit 5 · Index & π₁",
    title: "Fundamental Groups, Hairy Ball & Borsuk–Ulam",
    subtitle: "Loop Classes Around Holes, Poincaré–Hopf Vector Zeros & Antipodal Twins",
    accent: "#22d3ee",
    readMinutes: 6,
    hook: "Topology forces Earth's wind to stop at least once everywhere on the globe—yet lets winds blow nonstop around a donut planet!",
    keyTakeaway:
      "**Poincaré–Hopf** sums smooth vector-field indices strictly to $\\chi$, while **Borsuk–Ulam** forces $f(x)=f(-x)$ on every sphere-to-plane map.",
    featuredDemoId: "topology-tda",
    featuredDemoLabel: "Inspect Independent Figure-Eight Loops",
    labId: "top-lab-5",
    labTitle: "Lab 5: Winding Loops & Topological Obstructions",
    sections: [
      {
        id: "top-5-pi1",
        heading: "1. Free Loop Ranks & Vector Zeros",
        body: "Pinched figure-eight spaces possess two independent non-commuting loop generators ($\\pi_1(S^1 \\vee S^1) = \\mathbb{Z}*\\mathbb{Z}$) detected cleanly as $\\beta_1 = 2$.",
        links: [
          {
            label: "Count Dual Loops in Figure-Eight",
            description: "Observe β₁ = 2 independent homotopy cycles",
            kind: "sandbox",
            action: { tab: "tda-lab", tdaPreset: "figure_eight_dual_h1" },
          },
        ],
      },
    ],
  },
  {
    id: "topology-ch6-tda",
    unitId: "top6-tda",
    chapterNum: 6,
    code: "Unit 6 · Persistent Homology",
    title: "Vietoris–Rips Complexes, GF(2) Betti Ranks & Barcodes",
    subtitle: "Distinguishing Macroscopic Geometric Holes From Sampling Jitter Across Scale ε",
    accent: "#10b981",
    readMinutes: 7,
    hook: "Turn unordered 2D point clouds into exact triangle boundary algebra over F₂ to watch true shape persist across radius scales!",
    keyTakeaway:
      "**Persistent Homology** computes $\\beta_1 = (|E|-|V|+\\beta_0) - \\operatorname{rank}_{\\mathbb{F}_2}(\\partial_2)$ across filtration radius $\\varepsilon$—turning long persistence bars into noise-resistant shape signatures.",
    featuredDemoId: "topology-tda",
    featuredDemoLabel: "Sweep Filtration ε Across Point Clouds",
    labId: "top-lab-6",
    labTitle: "Lab 6: Vietoris–Rips Filtration & Persistence Barcodes",
    sections: [
      {
        id: "top-6-vr",
        heading: "1. Simplicial Filtrations Over F₂",
        body: "Edges open 1-cycles; filled 2-simplex triangles close them. Only wide Death − Birth bars correspond to real structural loops.",
        links: [
          {
            label: "Launch Vietoris–Rips Barcode Lab",
            description: "Grow ε-balls over noisy rings and separated clusters live",
            kind: "sandbox",
            action: { tab: "tda-lab", tdaPreset: "noisy_ring_h1" },
          },
        ],
      },
    ],
  },
];
