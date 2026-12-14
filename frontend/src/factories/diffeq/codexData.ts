import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { DiffEqLabAction } from "../../core/types";

export const DIFFEQ_CODEX_CHAPTERS: CodexChapter<DiffEqLabAction>[] = [
  {
    id: "diffeq-ch1-flows",
    unitId: "diffeq1-flows",
    chapterNum: 1,
    code: "Chapter 1 · 1D Flows & Equilibria",
    title: "Slope Fields, Carrying Capacity K & Exponential Relaxation τ",
    subtitle: "Reading Any Differential Equation Geometrically Before Integrating",
    accent: "#f97316",
    readMinutes: 6,
    hook: "Every differential equation `dx/dt = f(x)` is simply a local compass arrow telling a state where to walk next—revealing long-term fate instantly without symbolic integrals!",
    keyTakeaway:
      "Zeros `f(x*) = 0` mark resting equilibria; negative slope `f'(x*) < 0` anchors stable sinks, while positive slope repels states toward neighboring basins.",
    featuredDemoId: "de-phase",
    featuredDemoLabel: "Trace Phase Vector Fields",
    labId: "diffeqlab-1-phase",
    labTitle: "Lab 1: Phase Portraits",
    sections: [
      {
        id: "de-1-geom",
        heading: "1. Direction Arrows, Half-Lives & Logistic S-Curves",
        body: "Linear relaxation `dx/dt = −x / τ` drops to `1/e ≈ 36.8%` in one time constant `τ` (matching RC circuits & drug clearance). Adding resource saturation yields the **Logistic Equation `dN/dt = rN(1 − N/K)`**, whose total harvest speed peaks sharply halfway at **`N = K / 2`**.",
      },
    ],
  },
  {
    id: "diffeq-ch2-phase",
    unitId: "diffeq2-phase",
    chapterNum: 2,
    code: "Chapter 2 · 2D Phase Portraits",
    title: "Eigenvalues & the Trace-Determinant Parabola (τ² − 4Δ)",
    subtitle: "Why Two Numbers Classify Every Spiral, Saddle, Node & Center",
    accent: "#fb923c",
    readMinutes: 7,
    hook: "A car suspension shock absorber, an RLC radio tuner, and a pendulum all look totally different on paper—yet ALL obey the exact same 2×2 Trace-Determinant geometry!",
    keyTakeaway:
      "Negative Determinant Δ < 0 ALWAYS yields an unstable Saddle Point; for Δ > 0 and τ < 0, complex roots (`τ² < 4Δ`) spin inward as underdamped spirals while real roots decay as nodes.",
    featuredDemoId: "de-phase",
    featuredDemoLabel: "Flip Spiral Into Saddle",
    labId: "diffeqlab-1-phase",
    labTitle: "Lab 1: Trace-Determinant Sweep",
    sections: [
      {
        id: "de-2-td",
        heading: "1. Complex Spin vs Real Decay vs Hyperbolic Saddle",
        body: "Writing second-order mechanics `mx'' + cx' + kx = 0` as `[x', v'] = A[x, v]` yields **Trace `τ = −c/m`** and **Determinant `Δ = k/m`**. Negative stiffness (`Δ < 0`) creates opposite-sign eigenvalues (**Saddle Point**). Frictionless springs (`τ = 0, Δ > 0`) orbit forever on **Neutral Centers**. Crossing the critical parabola **`τ² = 4Δ`** separates oscillatory ringing from fastest non-overshooting **Critical Damping**.",
        links: [
          {
            label: "Compare Underdamped, Critical & Saddle Portraits",
            description: "Watch the eigenvalue indicator slide across the Trace-Det parabola",
            kind: "sandbox",
            action: { tab: "phase-lab", preset: "underdamped" },
          },
        ],
      },
    ],
  },
  {
    id: "diffeq-ch3-coupled",
    unitId: "diffeq3-coupled",
    chapterNum: 3,
    code: "Chapter 3 · Coupled Nonlinear Loops",
    title: "SIR Herd Immunity (1 − 1/R₀) & Lotka-Volterra Cycles",
    subtitle: "Nullcline Intersections & Why Outbreaks Peak Before Total Infection",
    accent: "#10b981",
    readMinutes: 7,
    hook: "If each flu patient spreads virus to 3 friends (`R₀ = 3`), why doesn't an unmitigated outbreak infect 100% of a city? And why can pesticide sprays accidentally GROW target pests?",
    keyTakeaway:
      "Infection prevalence turns downward as soon as susceptible fraction falls below `S = 1/R₀` (herd immunity `1 − 1/R₀`), while Lotka-Volterra predator nullclines lift equilibrium prey when predator mortality rises.",
    featuredDemoId: "de-sir",
    featuredDemoLabel: "Flatten the SIR Wave",
    labId: "diffeqlab-2-sir",
    labTitle: "Lab 2: SIR & Lotka-Volterra",
    sections: [
      {
        id: "de-3-sir",
        heading: "1. Epidemics Slow Once R_eff = R₀ · S Hits 1.0",
        body: "Because **`dI/dt = I(βS − γ) = γI(R₀S − 1)`**, active cases stop climbing the day `S(t)` crosses `1 / R₀`. Raising pre-outbreak vaccination past **`1 − 1/R₀`** pushes `R_eff <= 1` on Day 0—stopping transmission chains cold. Meanwhile in **Lotka–Volterra**, predator equilibrium `dY/dt = (δX − γ)Y = 0` pins average prey **`X* = γ/δ`**, proving indiscriminate spraying (`↑γ`) helps surviving pests!",
        links: [
          {
            label: "Test R₀ = 3.0 vs 70% Herd Vaccination Live",
            description: "Toggle between SIR waves and Lotka-Volterra lagged cycles",
            kind: "sandbox",
            action: { tab: "coupled-lab", coupledMode: "sir", beta: 0.45, gamma: 0.15, vaccinationPct: 70 },
          },
        ],
      },
    ],
  },
  {
    id: "diffeq-ch4-bifurcations",
    unitId: "diffeq4-bifurcations",
    chapterNum: 4,
    code: "Chapter 4 · Tipping Points & Hysteresis",
    title: "Saddle-Node Collisions, Pitchforks & Irreversible Collapse Loops",
    subtitle: "Why Smooth Environmental Drift Suddenly Snaps Ecosystems & Grids",
    accent: "#eab308",
    readMinutes: 6,
    hook: "Dial down lake phosphorus pollution back below yesterday's crash threshold—and the murky algal bloom stubbornly refuses to clear. Why doesn't stepping backward undo a crash?",
    keyTakeaway:
      "When bistable systems fold over a Saddle-Node catastrophe, Hysteresis locks states onto the degraded branch until stress pulls far back past a separate recovery cliff.",
    featuredDemoId: "de-chaos",
    featuredDemoLabel: "Inspect Bifurcation Splits",
    labId: "diffeqlab-3-chaos",
    labTitle: "Lab 3: Bifurcations & Chaos",
    sections: [
      {
        id: "de-4-folds",
        heading: "1. Saddle-Nodes, Pitchforks & Hopf Oscillations",
        body: "**Saddle-Node (`x' = r + x²`)** annihilates fixed points in pairs. **Pitchforks (`x' = rx − x³`)** break mirror symmetry into twin stable outcomes. **Hopf Bifurcations** push complex eigenvalues across the imaginary axis from decaying spirals into self-sustained limit cycles—driving pacemakers, circadian rhythms & chemical oscillators.",
      },
    ],
  },
  {
    id: "diffeq-ch5-chaos",
    unitId: "diffeq5-chaos",
    chapterNum: 5,
    code: "Chapter 5 · Chaos & Strange Attractors",
    title: "Feigenbaum Period-Doubling & the 3D Lorenz Butterfly Horizon",
    subtitle: "Exact Deterministic Equations With Exponential Error Amplification (λ > 0)",
    accent: "#ec4899",
    readMinutes: 7,
    hook: "In 1961 Edward Lorenz re-typed `0.506127` as `0.506` to save paper—and discovered that deterministic weather models diverge into opposite hemispheres within weeks!",
    keyTakeaway:
      "Chaos is deterministic (`zero random noise`), strictly forbidden in smooth 2D ODE planes (Poincaré-Bendixson), and bounded cleanly onto zero-volume fractal attractors with positive Lyapunov divergence `λ > 0`.",
    featuredDemoId: "de-chaos",
    featuredDemoLabel: "Split Twins at r = 3.85",
    labId: "diffeqlab-3-chaos",
    labTitle: "Lab 3: Logistic & Lorenz Chaos",
    sections: [
      {
        id: "de-5-lorenz",
        heading: "1. Poincaré-Bendixson & Why 3 Dimensions Unlock Butterflies",
        body: "Unique trajectories on a 2D plane cannot cross, trapping every bounded 2D ODE on fixed points or periodic loops. Stepping to **3D (`Lorenz x, y, z`)** lets dissipation flatten volume cleanly toward zero (`fractal dimension ~2.06`) while trajectories stretch apart (`λ > 0`) and fold endlessly across twin lobes—setting an unbreakable ~2-week pointwise weather forecast horizon.",
        links: [
          {
            label: "Watch ε = 10⁻⁴ Explode on Logistic & Lorenz Curves",
            description: "Inspect empirical Lyapunov λ flip positive cleanly past r = 3.57",
            kind: "sandbox",
            action: { tab: "chaos-lab", chaosMode: "logistic", r: 3.85 },
          },
        ],
      },
    ],
  },
  {
    id: "diffeq-ch6-emergence",
    unitId: "diffeq6-emergence",
    chapterNum: 6,
    code: "Chapter 6 · Complex Systems & Sync",
    title: "Kuramoto Phase Locking, Turing Stripes & Power-Law Cascades",
    subtitle: "How Millions of Simple Coupled Units Self-Organize Coherence Without a Boss",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "Sinoatrial heart cells pulse at slightly different natural speeds—yet within milliseconds of touching, they fire in razor-sharp synchrony. Meanwhile identical leopard pigment diffusion paints distinct spots!",
    keyTakeaway:
      "Coupled nonlinear interactions turn simple local units into global emergent transitions: Kuramoto coupling `K > K_c` locks rhythms while fast-inhibitor / slow-activator diffusion carves Turing morphogenesis.",
    featuredDemoId: "de-sir",
    featuredDemoLabel: "Explore Coupled Emergence",
    labId: "diffeqlab-4-synthesis",
    labTitle: "Lab 4: Complex Synthesis",
    sections: [
      {
        id: "de-6-sync",
        heading: "1. Order Out of Diversity: Kuramoto & Reaction-Diffusion",
        body: "**Kuramoto Oscillators (`θ̇_i = ω_i + (K/N) Σ sin(θ_j − θ_i)`)** snap into macro-synchrony above critical coupling `K_c`—modeling fireflies, brain EEG rhythms, and 0.1 Hz respiratory-cardiac resonance. Similarly **Alan Turing** proved a fast-diffusing inhibitor paired with slow autocatalysis breaks spatial uniformity cleanly into periodic biological stripes and spots.",
      },
    ],
  },
];
