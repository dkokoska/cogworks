import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { CalculusLabAction } from "../../core/types";

export const CALCULUS_CODEX_CHAPTERS: CodexChapter<CalculusLabAction>[] = [
  {
    id: "calc-ch-1",
    unitId: "calc1-limits",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Secants, Limits & Zooming Curves Flat",
    subtitle: "Why Approaching Zero Never Actually Divides by Zero",
    accent: "#6366f1",
    readMinutes: 5,
    hook: "A single still photograph of a falling apple shows `Δy = 0` and `Δt = 0`. Calculus answers instantaneous speed cleanly by zooming through tinier and tinier windows `Δt → 0` until the curve turns flat.",
    keyTakeaway:
      "Every smooth curve is locally linear up close—shrinking secant step `Δx` squeezes chord slope error smoothly toward zero cleanly.",
    labId: "calc-lab-1",
    labTitle: "Lab 1: Secants Into Tangents",
    featuredDemoId: "calculus-slope",
    featuredDemoLabel: "Shrink Secant Δx -> 0",
    sections: [
      {
        id: "calc1-zoom",
        heading: "1. Local Linearity Under the Microscope",
        body: "Start with average rate `(f(x + Δx) − f(x)) / Δx`. When `Δx = 2.0`, the secant chord cuts wide across curved turns; shrink `Δx` toward `0.05` and secant and tangent lines fuse together cleanly.",
        callout: {
          kind: "analogy",
          title: "Curved Earth Looks Flat in Your Backyard",
          body: "Just like a giant round planet feels flat across one soccer field, zooming cleanly toward a smooth graph leaves a straight tilted ramp!",
        },
        links: [
          { label: "Shrink Δx in Slope & Tangent Lab", description: "Compare secant vs exact tangent slope live", kind: "sandbox", action: { tab: "slope-lab" } },
        ],
      },
    ],
  },
  {
    id: "calc-ch-2",
    unitId: "calc2-derivatives",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Derivatives as Speedometers & Peak Finders",
    subtitle: "Reading Slopes Live & Spotting Extrema Where f'(x) = 0",
    accent: "#06b6d4",
    readMinutes: 5,
    hook: "Every hill peak and valley trough shares one dead giveaway: to switch from climbing uphill (`f' > 0`) to plunging downhill (`f' < 0`), slope MUST pass smoothly through `0` right at the top!",
    keyTakeaway:
      "Power Rule `d/dx(xⁿ) = n·xⁿ⁻¹` computes slopes instantaneously, while solving `f'(x) = 0` locates maxima and minima cleanly without guessing.",
    labId: "calc-lab-2",
    labTitle: "Lab 2: Extrema & Tangents",
    sections: [
      {
        id: "calc2-power",
        heading: "1. Peaks, Valleys & Power Rule Shortcuts",
        body: "| Function | Derivative `f'(x)` | Meaning |\n| :--- | :--- | :--- |\n| `c` (constant) | `0` | Flat horizontal line never climbs |\n| `m·x + b` | `m` | Straight ramp keeps fixed tilt |\n| `xⁿ` | `n · xⁿ⁻¹` | Exponent pulls down as slice rate |\n| `eˣ` | `eˣ` | Slope equals height everywhere! |",
        links: [
          { label: "Track f'(x) Cross Zero Live", description: "Slide x onto peaks and valleys in Slope Lab", kind: "sandbox", action: { tab: "slope-lab" } },
        ],
      },
    ],
  },
  {
    id: "calc-ch-3",
    unitId: "calc3-chain",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Product Rule & Chain Rule (Gear Ratios)",
    subtitle: "Why `dy/dx = (dy/du)·(du/dx)` Powers Neural Backpropagation",
    accent: "#ec4899",
    readMinutes: 5,
    hook: "Suppose bike pedal A turns middle sprocket B `2×`, and rear wheel C turns `3×` per turn of B. How fast does C spin per turn of A? `2 × 3 = 6×`! That's the entire Chain Rule.",
    keyTakeaway:
      "Multiplying nested rates along a computation graph lets deep AI models propagate loss sensitivity cleanly backward from final error to millions of weights.",
    labId: "calc-lab-3",
    labTitle: "Lab 3: Chained Multipliers",
    sections: [
      {
        id: "calc3-backprop",
        heading: "1. Gear Ratios Inside Deep Learning",
        body: "1. **Forward pass:** Input `x → u = w·x → a = σ(u) → Loss L`.\n2. **Backward pass:** `∂L/∂w = (∂L/∂a) · (∂a/∂u) · (∂u/∂w)`.\n3. **Vanishing warning:** Chain 10 Sigmoid gates (`slope ≤ 0.25`) cleanly together and signal decays to `0.25¹⁰ ≈ 10⁻⁶` unless residual highways (`+x`) keep slopes near `1`!",
        links: [
          { label: "Test Backprop Gradients in ML Factory", description: "Compare Sigmoid collapse vs Residual highways", kind: "sandbox", action: { tab: "drills", unitId: "calc3-chain" } },
        ],
      },
    ],
  },
  {
    id: "calc-ch-4",
    unitId: "calc4-integrals",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Riemann Bars & Accumulated Area Integrals",
    subtitle: "Rebuilding Total Distance & Probability From Thin Slices",
    accent: "#10b981",
    readMinutes: 5,
    hook: "When speed jumps up and down second-by-second on city streets, multiplying a single speed by total time fails—instead, add tiny `(speed × tiny dt)` sliver bars across every moment!",
    keyTakeaway:
      "Packing finer Riemann rectangles (`N -> ∞`) collapses stairstep error toward zero, turning signed area above/below zero into exact distance, work, or probability mass.",
    labId: "calc-lab-4",
    labTitle: "Lab 4: Riemann Convergence",
    featuredDemoId: "calculus-area",
    featuredDemoLabel: "Pack 80 Riemann Bars Live",
    sections: [
      {
        id: "calc4-signed",
        heading: "1. Signed Area Above & Below the Axis",
        body: "- Rectangles sitting **above `y = 0`** add positive displacement or energy.\n- Rectangles dipping **below `y = 0`** subtract signed net displacement (reversing backward!).\n- Probability curves (`∫ p(x) dx = 1`) integrate purely nonnegative density cleanly across ranges.",
        links: [
          { label: "Pack Rectangles in Riemann Area Lab", description: "Slide N=2 up to N=80 and watch error vanish", kind: "sandbox", action: { tab: "area-lab" } },
        ],
      },
    ],
  },
  {
    id: "calc-ch-5",
    unitId: "calc5-ftc",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Fundamental Theorem: Slopes Undo Sums",
    subtitle: "Why Widening Area Simply Adds One Skinny Height Strip `f(x)·dx`",
    accent: "#eab308",
    readMinutes: 5,
    hook: "Calculus has one crowning punchline uniting derivatives and integrals: the speed at which shaded area grows cleanly equals the curve's current vertical height!",
    keyTakeaway:
      "Instead of adding ten million rectangles manually, find any antiderivative `F` (`F' = f`) and evaluate just TWO endpoints: `F(b) − F(a)` cleanly.",
    labId: "calc-lab-5",
    labTitle: "Lab 5: Speed <-> Distance FTC",
    sections: [
      {
        id: "calc5-kinematics",
        heading: "1. Physics Formulas Come Straight Out of Integrals",
        body: "Start from constant downward pull `a(t) = -g`:\n- Integrate once -> `v(t) = v₀ − g·t`.\n- Integrate twice -> `y(t) = y₀ + v₀t − ½gt²` — explaining **why** Galileo's `½` factor appears naturally from triangular velocity area!",
        links: [
          { label: "Compare F(b)-F(a) vs Bars in Area Lab", description: "Confirm midpoint bars converge onto exact antiderivative difference", kind: "sandbox", action: { tab: "area-lab" } },
        ],
      },
    ],
  },
  {
    id: "calc-ch-6",
    unitId: "calc6-gradients",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Partial Derivatives & Gradient Descent (`∇f`)",
    subtitle: "Steering Steepest Descent Down 3D Loss Hills & Out of Saddles",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Machine Learning models don't minimize a single 1D slider `x`—they descend landscapes across billions of weights simultaneously by stepping directly along `-∇L = (-∂L/∂w₁, ..., -∂L/∂wₙ)`!",
    keyTakeaway:
      "Holding other axes frozen measures partial slope (`∂f/∂x`), assembling the gradient arrow `∇f` always perpendicular (`90°`) to topographic contours pointing straight uphill.",
    labId: "calc-lab-6",
    labTitle: "Lab 6: 2D Gradient Descent",
    featuredDemoId: "calculus-gradient",
    featuredDemoLabel: "Drop Ball Down -∇f Valley",
    sections: [
      {
        id: "calc6-saddles",
        heading: "1. Contours, Steepest Descent & Saddles",
        body: "- **Up vs Down:** `+∇f` climbs steepest uphill; ML optimizers step `-η·∇L` straight downhill.\n- **Perpendicular Rule:** Walking along a constant-elevation contour changes height by `0`, forcing `∇f ⊥ contour`.\n- **Saddle Trap:** Passes have `∇f = 0` just like minima—small momentum nudges roll cleanly off downward axes!",
        links: [
          { label: "Drop Hikers in 2D Gradient Lab", description: "Click any point on contours to inspect ∇f & step descent", kind: "sandbox", action: { tab: "gradient-lab" } },
        ],
      },
    ],
  },
];
