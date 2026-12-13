import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { AlgebraLabAction } from "../../core/types";

export const ALGEBRA_CODEX_CHAPTERS: CodexChapter<AlgebraLabAction>[] = [
  {
    id: "alg-ch-1",
    unitId: "alg1-ratios",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Ratios, Balance Symmetry & Percentage Traps",
    subtitle: "Keep Both Sides Balanced & Multiply Change Factors Cleanly",
    accent: "#14b8a6",
    readMinutes: 5,
    hook: "Raise a `$100` stock `+25%` (`$125`), then drop it `−25%` (`$93.75`). Why didn't `+25%` and `−25%` cancel back to `$100`? Because percentage adjustments multiply rather than add!",
    keyTakeaway:
      "Treat equations as balanced physical scales applying identical reversible steps to both sides—and convert percentages into multipliers (`1.25 × 0.80 = 1.00`) so reversals never mislead you.",
    labId: "alg-lab-1",
    labTitle: "Lab 1: Balance Symmetry",
    featuredDemoId: "algebra-balance",
    featuredDemoLabel: "Intersect Lines & Parallel Locks",
    sections: [
      {
        id: "alg1-scale",
        heading: "1. Two Laws of Proportional Hygiene",
        body: "- **Direct scaling (`y = k·x`):** Double input, double output.\n- **Inverse scaling (`x·y = k`):** Double speed, cut commute time cleanly in **half** (`PV = const` in gas pistons!).\n- **Multiplier symmetry:** Reversing `×(5/4)` (`+25%`) always requires `×(4/5)` (`−20%`).",
        callout: {
          kind: "myth",
          title: "Symmetric Percentage Illusion",
          body: "`+50%` followed by `−50%` leaves `1.50 × 0.50 = 0.75` (`−25%` net loss!), never `0%`!",
        },
        links: [
          { label: "Intersect Equations in Balance Lab", description: "Match target heights and spot parallel locks", kind: "sandbox", action: { tab: "balance-lab" } },
          { label: "Open Guided Lab 1", description: "Step through scale symmetry", kind: "lab", action: { tab: "labs", labId: "alg-lab-1" } },
        ],
      },
    ],
  },
  {
    id: "alg-ch-2",
    unitId: "alg2-lines",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Lines, Slope Rise/Run & 90° Perpendicularity",
    subtitle: "Constant Change as the Gateway to Calculus & Linear Algebra",
    accent: "#0ea5e9",
    readMinutes: 5,
    hook: "Every straight line `y = m·x + b` encodes just two visual dials: starting height `b` on the y-axis and steady climb `m` per `+1` step right.",
    keyTakeaway:
      "Flip rise-over-run upside-down and reverse its sign (`m₂ = -1 / m₁`) to turn lines exactly perpendicular (`90°`)—the 2-line precursor to `dot = 0` orthogonality.",
    labId: "alg-lab-2",
    labTitle: "Lab 2: Slope & 90° Lines",
    sections: [
      {
        id: "alg2-slopes",
        heading: "1. Reading Slope Signs Visually",
        body: "| Slope `m` | Visual Behavior | Perpendicular Twin `-1/m` |\n| :---: | :--- | :---: |\n| `+2.0` | Climbs `+2` per right step | `-0.5` |\n| `-1.0` | Drops smoothly at `−45°` | `+1.0` |\n| `0.0` | Flat horizontal line | Vertical (`∞`) |",
        links: [
          { label: "Build a 90° Crossing in Lab", description: "Set m₁ = 2 and m₂ = -0.5 on canvas", kind: "sandbox", action: { tab: "balance-lab" } },
        ],
      },
    ],
  },
  {
    id: "alg-ch-3",
    unitId: "alg3-systems",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "2×2 Linear Systems & Parallel Deadlocks",
    subtitle: "Seeing Solutions as Line Crossings — Direct Prelude to Matrices",
    accent: "#3b82f6",
    readMinutes: 5,
    hook: "Solving two equations together isn't symbol shuffling: you are literally finding the single `(x, y)` street corner where two roads intersect!",
    keyTakeaway:
      "Distinct slopes guarantee 1 unique crossing; identical slopes create either 0 solutions (parallel tracks) or ∞ solutions (identical overlaid line)—mirroring `det(A) = 0` in Linear Algebra.",
    labId: "alg-lab-3",
    labTitle: "Lab 3: System Intersections",
    sections: [
      {
        id: "alg3-regimes",
        heading: "1. Three Geometric Regimes",
        body: "1. **Crossing Slopes (`m₁ ≠ m₂`):** 1 unique solution `(x, y)`.\n2. **Parallel Distinct (`m₁ = m₂, b₁ ≠ b₂`):** 0 solutions (`inconsistent`).\n3. **Identical Coincident (`m₁ = m₂, b₁ = b₂`):** `∞` solutions (`redundant constraint`).",
        callout: {
          kind: "analogy",
          title: "Bridge Straight to Linear Algebra",
          body: "Rewrite `y = m₁x + b₁` and `y = m₂x + b₂` as matrix columns—parallel lines correspond directly to `det = 0` collapse!",
        },
        links: [
          { label: "Trigger Parallel Deadlock Live", description: "Match slopes with distinct intercepts", kind: "sandbox", action: { tab: "balance-lab" } },
        ],
      },
    ],
  },
  {
    id: "alg-ch-4",
    unitId: "alg4-exponents",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Powers, b⁰ = 1 & Exponential Doubling",
    subtitle: "Why Repeated Multiplication Overwhelms Any Linear Line",
    accent: "#f97316",
    readMinutes: 5,
    hook: "Fold a 0.1 mm sheet of paper in half 42 times (`× 2⁴²`) and its stack reaches cleanly past the Moon—while steady linear additions still sit under a centimeter!",
    keyTakeaway:
      "Negative exponents (`2⁻³ = 1/8`) never turn values negative—stepping left on the exponent axis divides by base `b` cleanly across `b⁰ = 1` toward zero.",
    labId: "alg-lab-4",
    labTitle: "Lab 4: Exponents & Inverse Logs",
    featuredDemoId: "algebra-logs",
    featuredDemoLabel: "Watch 2ˣ & pH Log Scales",
    sections: [
      {
        id: "alg4-ladder",
        heading: "1. The Division Ladder Through Zero",
        body: "| Power | Calculation | Value |\n| :---: | :--- | :---: |\n| `2³` | `2 × 2 × 2` | `8` |\n| `2¹` | `4 ÷ 2` | `2` |\n| `2⁰` | `2 ÷ 2` | `1` |\n| `2⁻²` | `(1 ÷ 2) ÷ 2` | `0.25` |",
        links: [
          { label: "Slide Powers in Exp & Log Lab", description: "Compare exponential curves vs linear baseline", kind: "sandbox", action: { tab: "exp-log-lab" } },
        ],
      },
    ],
  },
  {
    id: "alg-ch-5",
    unitId: "alg5-logs",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Logarithms as Cosmic Zoom Lenses",
    subtitle: "Decoding Acid pH, Audio Decibels, Earthquakes & Computer Bits",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Human ears hear whispers alongside jet engines spanning `1,000,000,000,000×` sound energy—so biology and engineers alike compress multipliers onto clean `+1` logarithmic ticks.",
    keyTakeaway:
      "`log_b(y)` asks simply: *'What exponent turns `b` into `y`?'* Turning multiplication into addition (`log(AB) = logA + logB`) powers chemical pH, information bits (`log₂`), and ML cross-entropy loss.",
    labId: "alg-lab-5",
    labTitle: "Lab 5: Acid pH & Log Bits",
    sections: [
      {
        id: "alg5-scales",
        heading: "1. Every +1 Step Packs a Whole Multiplier",
        body: "- **Chemistry pH:** `pH = −log₁₀[H⁺]`. Each `-1` drop (`pH 6 → pH 3`) increases acid density **`10³ = 1,000×`**!\n- **Computer Bits:** `log₂(1,000,000) ≈ 20` splits locate 1 name out of a million cleanly.\n- **AI Cross-Entropy:** Minimizing `−log(p)` turns multiplying millions of tiny token probabilities into stable sums!",
        links: [
          { label: "Inspect pH & Log₁₀ Scale Live", description: "Compare linear explosion vs log steps", kind: "sandbox", action: { tab: "exp-log-lab" } },
        ],
      },
    ],
  },
  {
    id: "alg-ch-6",
    unitId: "alg6-quadratics",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Parabolas, Vertex Form & Root Geometry",
    subtitle: "Move Turning Tips Directly Instead of Memorizing Expanded Formulas",
    accent: "#eab308",
    readMinutes: 5,
    hook: "Instead of fighting tangled `ax² + bx + c`, vertex form `y = a(x − h)² + k` plants the parabola's vertex right at `(h, k)` cleanly like dragging a handle in Blender or Desmos.",
    keyTakeaway:
      "Lifting a convex bowl (`a > 0`) strictly above ground (`k > 0`) eliminates real x-intercepts cleanly—leaving complex roots where `(x − h)²` would need to be negative.",
    labId: "alg-lab-6",
    labTitle: "Lab 6: Parabola Roots",
    sections: [
      {
        id: "alg6-vertex",
        heading: "1. How `a` and `k` Dictate Real Intersections",
        body: "| Vertex Height vs `a` | Real Roots Count | Geometry |\n| :--- | :---: | :--- |\n| `a` and `k` opposite signs | `2` | Parabola punches cleanly across x-axis |\n| `k = 0` | `1` (double) | Vertex kisses tangent directly on x-axis |\n| `a` and `k` same sign | `0` real | Bowl never touches `y = 0` |",
        links: [
          { label: "Sculpt Parabolas on Canvas", description: "Sweep through 2, 1, and 0 real roots live", kind: "sandbox", action: { tab: "parabola-lab" } },
        ],
      },
    ],
  },
];
