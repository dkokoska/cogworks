import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { PhysicsLabAction } from "../../core/types";

export const PHYSICS_CODEX_CHAPTERS: CodexChapter<PhysicsLabAction>[] = [
  {
    id: "phys-ch-1",
    unitId: "phys1-kinematics",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Motion, Velocity Split & Parabolic Arcs",
    subtitle: "Why Horizontal Inertia & Gravity Never Interfere",
    accent: "#eab308",
    readMinutes: 5,
    hook: "Throw a ball at 45° and watch ONE single rule kill kinematics anxiety: horizontal speed `vx` glides untouched by gravity while `vy` rides a vertical elevator up and down.",
    keyTakeaway:
      "Perpendicular axes decouple cleanly in vacuum: `x(t) = (v₀ cos θ)·t` cruises at constant pace while `y(t) = (v₀ sin θ)·t − ½gt²` falls identically to a straight drop.",
    labId: "lab-phys-1-projectile",
    labTitle: "Lab 1: Projectile Worlds",
    featuredDemoId: "physics-projectile",
    featuredDemoLabel: "Launch Earth vs Moon & Drag",
    sections: [
      {
        id: "phys1-split",
        heading: "1. Decoupling Horizontal Cruise From Vertical Freefall",
        body: "Decompose launch vector `v₀` at angle `θ` once with right-triangle trigonometry:\n- **Horizontal:** `vx = v₀ cos(θ)` stays constant whenever horizontal drag equals zero.\n- **Vertical:** `vy(t) = v₀ sin(θ) − g·t` crosses zero smoothly at peak apex, then accelerates downward at `-9.81 m/s²`.\n\n**Worked Check (`30 m/s @ 45°` on Earth):** `vx = vy0 ≈ 21.21 m/s`, apex time `t_peak = 21.21 / 9.81 = 2.16 s`, total flight `4.32 s`, range `21.21 × 4.32 = 91.7 m`, max height `21.21² / (2×9.81) = 22.9 m`.",
        callout: {
          kind: "myth",
          title: "The Apex Zero Trap",
          body: "At the highest point of an arc, `vy = 0` — NOT acceleration! Gravity keeps pulling at `-9.81 m/s²` cleanly through the turnaround.",
        },
        links: [
          { label: "Launch in Projectile Canvas", description: "Compare Earth vs Moon gravity & quadratic drag", kind: "sandbox", action: { tab: "projectile-lab" } },
          { label: "Open Guided Lab 1", description: "Compare complementary 15° vs 75° launches", kind: "lab", action: { tab: "labs", labId: "lab-phys-1-projectile" } },
        ],
      },
      {
        id: "phys1-drag",
        heading: "2. Why Real Air Drag Ruins 45° Symmetry",
        body: "| World / Condition | Optimal Max-Range Angle | Arc Symmetry | Apex vs Descent |\n| :--- | :---: | :--- | :--- |\n| Earth Vacuum (`g = 9.81`) | `45.0°` | Mirror symmetric | Identical launch & impact speed |\n| Moon Vacuum (`g = 1.62`) | `45.0°` | ~6× wider & higher | Identical time scaling `1 / g` |\n| Earth Quadratic Air Drag | `~36°–41°` | Skewed steep tail | Steep plunge as `vx` bleeds continuously |",
      },
    ],
  },
  {
    id: "phys-ch-2",
    unitId: "phys2-newton",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Newton's Laws & Free-Body Diagrams",
    subtitle: "Draw Arrows Before Algebra — Never Mix Two Bodies",
    accent: "#f97316",
    readMinutes: 5,
    hook: "Ninety percent of mechanics mistakes vanish the instant you isolate ONE object cleanly inside a dashed box and sum ONLY forces touching or pulling on THAT body.",
    keyTakeaway:
      "Action-reaction pairs (`F_AB = -F_BA`) are always equal in magnitude yet NEVER cancel each other because they act on two separate objects.",
    labId: "lab-phys-2-newton",
    labTitle: "Lab 2: Force & Drag Diagrams",
    sections: [
      {
        id: "phys2-laws",
        heading: "1. Three Laws in Plain Causal Language",
        body: "1. **Inertia (`ΣF = 0`):** Zero net force means constant velocity (zero acceleration)—sitting still and cruising at 500 mph straight are physically identical!\n2. **Acceleration (`a = ΣF / m`):** Net external force sets velocity change per second divided by inertial mass.\n3. **Pair Forces (`F_AB = -F_BA`):** Truck hitting bike exerts IDENTICAL force on both; the bike suffers huge `a = F/m` purely from tiny mass.",
        callout: {
          kind: "analogy",
          title: "Book on Table Myth",
          body: "Gravity pulling down on a book and the table pushing up on that same book are BOTH acting on the book (`ΣF = 0`), NOT a Newton-3 pair! Earth pulls Book ↔ Book pulls Earth.",
        },
        links: [
          { label: "Inspect Forces on Live Projectile", description: "Observe horizontal cruise vs drag deceleration", kind: "sandbox", action: { tab: "projectile-lab" } },
          { label: "Open Guided Lab 2", description: "Isolate force diagrams cleanly", kind: "lab", action: { tab: "labs", labId: "lab-phys-2-newton" } },
        ],
      },
      {
        id: "phys2-friction",
        heading: "2. Static vs Kinetic Friction Thresholds",
        body: "Before sliding begins, static friction adjusts up cleanly to match your push up to ceiling `f_s,max = μ_s · N`. Once broken free (`μ_k < μ_s`), sliding resistance drops abruptly, explaining why heavy furniture jerks forward cleanly once unstuck.",
      },
    ],
  },
  {
    id: "phys-ch-3",
    unitId: "phys3-energy",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Energy Conservation, Impulse & Collisions",
    subtitle: "Bypass Tangled Forces Using ½mv² + mgh and Momentum mv",
    accent: "#10b981",
    readMinutes: 5,
    hook: "When a rollercoaster loops sideways down three corkscrews, trying to integrate `F = ma` at every angle is torture—yet height drop `Δh` immediately hands you speed `v = √(2gΔh)`.",
    keyTakeaway:
      "Energy `½mv²` scales with speed SQUARED (doubling speed quadruples braking distance!), whereas isolated collisions always conserve vector Momentum `Σmv` even when sticky heat steals kinetic energy.",
    labId: "lab-phys-3-energy",
    labTitle: "Lab 3: Energy vs Drag Loss",
    sections: [
      {
        id: "phys3-energy",
        heading: "1. Why Speed Squared Governs Braking & Damage",
        body: "| Velocity Multiple | Kinetic Energy (`½mv²`) | Braking Distance (`F·d`) | Collision Momentum (`mv`) |\n| :---: | :---: | :---: | :---: |\n| `1×` (30 mph) | `1×` | `1×` (~14 m) | `1×` |\n| `2×` (60 mph) | `4×` | `4×` (~56 m) | `2×` |\n| `3×` (90 mph) | `9×` | `9×` (~126 m) | `3×` |",
        callout: {
          kind: "rule",
          title: "Impulse Saves Lives (`F·Δt = Δp`)",
          body: "Airbags and crumple zones don't shrink your momentum change `Δp`—they stretch collision duration `Δt` by ~5× cleanly so average peak force `F = Δp / Δt` drops by 5×!",
        },
        links: [
          { label: "Check Impact Speed Under Drag", description: "See vacuum energy conservation vs drag heat loss", kind: "sandbox", action: { tab: "projectile-lab" } },
          { label: "Practice Energy vs Momentum Drills", description: "Solve Unit 3 diagnostics", kind: "lab", action: { tab: "drills", unitId: "phys3-energy" } },
        ],
      },
    ],
  },
  {
    id: "phys-ch-4",
    unitId: "phys4-waves",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Waves, Superposition & Standing Harmonics",
    subtitle: "The Classical Seed Behind Acoustics & Quantum Orbitals",
    accent: "#06b6d4",
    readMinutes: 5,
    hook: "Unlike boulders crashing together, overlapping sound or water waves slide straight through one another adding heights linearly (`A + B`)—capable of creating silence from noise or discrete musical harmonics.",
    keyTakeaway:
      "Confining a wave cleanly between pinned endpoints forces wavelengths into integer fractions `λ_n = 2L / n` with `n + 1` stationary nodes—literally the mathematical blueprint behind Quantum energy quantization!",
    labId: "lab-phys-4-waves",
    labTitle: "Lab 4: Waves & Harmonics",
    featuredDemoId: "physics-waves",
    featuredDemoLabel: "Cancel Waves & Play Harmonics",
    sections: [
      {
        id: "phys4-superposition",
        heading: "1. Interference, Beats & Standing Modes",
        body: "- **Constructive (`Δφ = 0°`):** Peaks stack on peaks (`2×` amplitude, `4×` wave intensity).\n- **Destructive (`Δφ = 180°`):** Peaks meet exact troughs (`+A + (−A) = 0`), powering noise-canceling headphones and dark double-slit fringes in Quantum Mechanics.\n- **Beats (`f_beat = |f₁ − f₂|`):** Close frequencies drift smoothly in/out of phase cleanly—piano tuners listen for beats slowing down to `0 Hz`!",
        callout: {
          kind: "analogy",
          title: "Direct Bridge to Quantum Mechanics",
          body: "Standing harmonics only allow discrete modes (`n = 1, 2, 3...`). Schrödinger treated electrons inside atoms identically as confined 3D standing waves—yielding quantized orbitals immediately!",
        },
        links: [
          { label: "Open Wave & Harmonics Canvas", description: "Test 180° cancellation, beat envelopes & n=1..5 harmonics", kind: "sandbox", action: { tab: "waves-lab" } },
          { label: "Open Guided Lab 4", description: "Step through beats and harmonic nodes", kind: "lab", action: { tab: "labs", labId: "lab-phys-4-waves" } },
        ],
      },
    ],
  },
  {
    id: "phys-ch-5",
    unitId: "phys5-thermo",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Heat Conduction, Entropy & Carnot Limits",
    subtitle: "Why Copper Spreads Heat 25× Faster Than Steel & Engines Need Cold Sinks",
    accent: "#ef4444",
    readMinutes: 6,
    hook: "Put your hand on a wooden bench and a steel handrail in a chilly room: both read identically `15°C` on a thermometer, yet the steel feels freezing because conductivity `k` governs heat *flow speed*, not temperature!",
    keyTakeaway:
      "Fourier flux (`q = k·ΔT/L`) measures how fast heat travels, specific heat (`mc_p`) measures how much heat stays stored, and Carnot's Second Law bound (`1 − Tc/Th` in Kelvin) caps every heat engine below 100%.",
    labId: "lab-phys-5-thermo",
    labTitle: "Lab 5: Heat Race & Carnot",
    featuredDemoId: "physics-thermo",
    featuredDemoLabel: "Race Copper vs Iron Heat Bars",
    sections: [
      {
        id: "phys5-fourier",
        heading: "1. Fourier Conduction Comparison Across Materials",
        body: "| Material | Conductivity `k` (`W/m·K`) | Skillet / Engineering Role |\n| :--- | :---: | :--- |\n| **Copper** | `401` | Rapidly eliminates stove burner hotspots cleanly |\n| **Aluminum** | `237` | Lightweight heat sinks & clad cookware cores |\n| **Cast Iron** | `55` | Modest `k`, huge mass `m` -> tremendous heat battery for searing |\n| **Stainless Steel** | `16` | Corrosion-proof cladding (`25×` slower than Cu!) |\n| **Wood / Air** | `0.15 / 0.026` | Safe pot handles & winter down jackets |",
        callout: {
          kind: "myth",
          title: "Carnot Efficiency Always Demands Kelvin!",
          body: "Never plug Celsius into `η = 1 − Tc / Th`! Between `300°C` (`573 K`) and `25°C` (`298 K`), max reversible efficiency is `1 − 298/573 = 48.0%`, NOT `1 − 25/300 = 91.7%`!",
        },
        links: [
          { label: "Run Live Heat Bar Race", description: "Watch 1D finite-difference conduction across 6 materials", kind: "sandbox", action: { tab: "thermo-lab" } },
          { label: "Open Guided Lab 5", description: "Compare copper clad vs steel & Carnot ceiling", kind: "lab", action: { tab: "labs", labId: "lab-phys-5-thermo" } },
        ],
      },
    ],
  },
  {
    id: "phys-ch-6",
    unitId: "phys6-em",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Electric Hills, Circuits & Faraday Induction",
    subtitle: "Voltage = Elevation, I²R Grid Waste & Changing Magnetic Flux",
    accent: "#8b5cf6",
    readMinutes: 5,
    hook: "You already understand Voltage from rolling boulders downhill: Volts measure energy height per Coulomb (`J/C`), while spinning turbine magnets change magnetic flux continuously to light every outlet.",
    keyTakeaway:
      "Sending fixed grid power `P = IV` at `100×` higher voltage cuts wire current `100×` and slashes Joule heating waste (`I²R`) by `10,000×`; induction strictly demands changing flux `−dΦ_B/dt`.",
    labId: "lab-phys-6-em",
    labTitle: "Lab 6: EM Bridges & Grid Loss",
    sections: [
      {
        id: "phys6-bridge",
        heading: "1. Gravity-to-Electrostatics Translation Dictionary",
        body: "| Mechanics Concept | Electrostatics Twin | Shared Meaning |\n| :--- | :--- | :--- |\n| Mass `m` (`kg`) | Charge `q` (`C`) | Coupling property feeling the field |\n| Gravity field `g` (`N/kg`) | Electric field `E` (`N/C`) | Force per unit carrier |\n| Elevation energy `mgh` | Potential energy `qV` | Stored work waiting to accelerate |\n| Height `gh` | **Voltage `V = ΔU/q`** | Energy landscape regardless of carrier size |",
        callout: {
          kind: "rule",
          title: "Why High-Voltage Power Lines Save Copper",
          body: "Suppose a town draws `1 MW`. At `1,000 V`, wire current is `1,000 A` -> heating loss `(1000)² R`. Step lines to `100,000 V`, current falls to `10 A`, and wire heating plunges `10,000×`!",
        },
        links: [
          { label: "Open Waves & EM Atlas Table", description: "Compare Ohm, Joule loss & Faraday equations", kind: "atlas", action: { tab: "atlas", atlasSection: "waves_em" } },
          { label: "Test Unit 6 Drills", description: "Verify static vs changing flux traps", kind: "lab", action: { tab: "drills", unitId: "phys6-em" } },
        ],
      },
    ],
  },
];
