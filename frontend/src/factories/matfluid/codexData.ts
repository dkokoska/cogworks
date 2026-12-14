import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { MatfluidLabAction } from "../../core/types";

export const MATFLUID_CODEX_CHAPTERS: CodexChapter<MatfluidLabAction>[] = [
  {
    id: "mf-ch1-crystals",
    unitId: "mf1-crystals",
    chapterNum: 1,
    code: "Chapter 1 · Atomic Lattices & Slip",
    title: "Crystal Lattice Defects, Dislocation Motion & Work Hardening",
    subtitle: "Why Real Metals Bend at 1% of Their Theoretical Atomic Bond Strength",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "Wait—if iron atoms attract each other strongly enough to resist 15,000 MPa in a perfect whisker crystal, why does structural steel bend permanently around 450 MPa?",
    keyTakeaway:
      "Line defects called **dislocations** zip one atomic plane at a time cleanly like sliding a wrinkle across a heavy rug; alloying & cold-working deliberately **tangle** dislocations to raise yield strength!",
    featuredDemoId: "matfluid-stress",
    featuredDemoLabel: "Pull Metal vs. Ceramic Stress–Strain",
    labId: "mflab-1-stress",
    labTitle: "Lab 1: Stress–Strain Tensile Tester",
    sections: [
      {
        id: "mf-1-slip",
        heading: "1. Elastic Stiffness vs. Dislocation Yielding",
        body: "Young's modulus `E` measures how stiffly interatomic bonds spring back (`σ = E·ε`). Once resolved shear exceeds yield stress `σ_y`, dislocations slip permanently—while covalent ceramics lack slip planes and shatter cleanly at micro-cracks.",
        links: [
          {
            label: "Compare Steel Yield vs Glass Shatter",
            description: "Jump straight into Stress–Strain Tensile Lab",
            kind: "sandbox",
            action: { tab: "stress-lab", material: "borosilicate_glass", strainPct: 0.25 },
          },
        ],
      },
    ],
  },
  {
    id: "mf-ch2-stress",
    unitId: "mf2-stress-fracture",
    chapterNum: 2,
    code: "Chapter 2 · Toughness & Fracture",
    title: "Hooke Elasticity, Plastic Necking & Griffith Brittle Cracks",
    subtitle: "Why Area Under the Curve Beats Peak Strength for Survival",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "A porcelain plate resists scratching better than structural aluminum—yet drops to shards from waist height. Why?",
    keyTakeaway:
      "**Toughness** equals total energy absorbed up to fracture (`∫ σ dε`). Ductile metals blunt crack tips via local plastic yielding, absorbing orders of magnitude more impact energy.",
    labId: "mflab-1-stress",
    labTitle: "Lab 1: Stress–Strain Tensile Tester",
    sections: [
      {
        id: "mf-2-griffith",
        heading: "1. Stress Concentration Around Sharp Notches",
        body: "Sharp scratches concentrate local stress by `(1 + 2√(a/ρ))`, exploding crack propagation once strain energy release rate exceeds surface creation energy.",
      },
    ],
  },
  {
    id: "mf-ch3-alloys",
    unitId: "mf3-alloys-composites",
    chapterNum: 3,
    code: "Chapter 3 · Alloys & Composites",
    title: "Specific Stiffness, Titanium Aerospace & Anisotropic CFRP",
    subtitle: "Why Boeing 787 & F1 Chassis Orient Carbon Fibers Along Load Paths",
    accent: "#38bdf8",
    readMinutes: 5,
    hook: "How does woven carbon-fiber epoxy match steel stiffness at roughly 20% of the mass?",
    keyTakeaway:
      "Dividing stiffness & strength by density (`E/ρ` and `σ_y/ρ`) exposes lightweight winners like CFRP and Ti-6Al-4V—trading isotropic metal predictability for tailored directional stiffness.",
    labId: "mflab-1-stress",
    labTitle: "Lab 1: Stress–Strain Tensile Tester",
    sections: [
      {
        id: "mf-3-specific",
        heading: "1. Designing for Mass-Critical Flight",
        body: "Select `Ti-6Al-4V` and `Carbon Fiber CFRP` in Lab 1 to compare steep carbon-fiber modulus and low fracture elongation against tough titanium yielding.",
      },
    ],
  },
  {
    id: "mf-ch4-fluids",
    unitId: "mf4-fluid-reynolds",
    chapterNum: 4,
    code: "Chapter 4 · Fluid Mechanics & Re",
    title: "Navier–Stokes, Dynamic Pressure & the Reynolds Number",
    subtitle: "Why Microbes Swim Through Water Like Molasses While Jets Slice Through Eddies",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "Why does shrinking a submarine wing 100× make water behave syrupy unless velocity scales 100× upward?",
    keyTakeaway:
      "**Reynolds number** `Re = ρVL/μ` ratios inertial momentum against viscous stickiness, determining laminar vs. turbulent boundary-layer separation.",
    featuredDemoId: "matfluid-aero",
    featuredDemoLabel: "Switch Air vs. Water Flow Regimes",
    labId: "mflab-2-aero",
    labTitle: "Lab 2: Airfoil & Reynolds Polar",
    sections: [
      {
        id: "mf-4-re",
        heading: "1. Viscous No-Slip Boundary Layers",
        body: "Every solid wing holds fluid velocity to exact zero at the skin (`no-slip condition`). Energy in turbulent boundary layers resists adverse pressure gradients longer than fragile laminar flow—the exact secret behind golf-ball dimples!",
      },
    ],
  },
  {
    id: "mf-ch5-airfoils",
    unitId: "mf5-airfoils-drag",
    chapterNum: 5,
    code: "Chapter 5 · Airfoil Lift & Stall",
    title: "Bernoulli Circulation, Wingtip Vortices & Angle-of-Attack Stall",
    subtitle: "Why Aircraft Stall Strictly by Exceeding Critical Angle α_crit—Even at High Speed",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "Can a jet traveling 300 knots stall instantaneously if the pilot pulls the nose past 15°?",
    keyTakeaway:
      "Airfoils produce lift via curved pressure turning & circulation (`L = ½ρv² S C_L`). Exceeding critical Angle of Attack (~14.5°) detaches top-skin flow, crashing `C_L` while form drag surges!",
    featuredDemoId: "matfluid-aero",
    featuredDemoLabel: "Stall an Airfoil Past 14.5°",
    labId: "mflab-2-aero",
    labTitle: "Lab 2: Airfoil & Reynolds Polar",
    sections: [
      {
        id: "mf-5-stall",
        heading: "1. Sweep Angle of Attack Through Stall",
        body: "Push α from `6°` up to `20°` in the Airfoil Lab to observe the critical breakdown in Lift-to-Drag (`L/D`) ratio.",
        links: [
          {
            label: "Trigger Airfoil Stall at α = 18°",
            description: "Watch C_L crash & C_D surge cleanly on the polar curve",
            kind: "sandbox",
            action: { tab: "aero-lab", airspeed: 55, aoa: 18, fluid: "air" },
          },
        ],
      },
    ],
  },
  {
    id: "mf-ch6-engines",
    unitId: "mf6-heat-engines",
    chapterNum: 6,
    code: "Chapter 6 · Heat Engines & Carnot",
    title: "Carnot Ceilings, Brayton Jet Cycles & Single-Crystal Turbine Blades",
    subtitle: "Where Materials Science Directly Unlocks Thermodynamic Efficiency",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "Why do modern jet turbines blow combustion gases 300 K *hotter* than the melting point of their own nickel superalloy blades?",
    keyTakeaway:
      "Maximum theoretical work efficiency `η_Carnot = 1 − T_cold/T_hot` climbs only when peak **T_hot** rises or **compression ratio r** sharpens—making crystal creep resistance the limiting bottleneck of propulsion!",
    featuredDemoId: "matfluid-engine",
    featuredDemoLabel: "Trace Brayton & Otto P-V Loops",
    labId: "mflab-3-engine",
    labTitle: "Lab 3: Heat Engine P-V Workbench",
    sections: [
      {
        id: "mf-6-cycles",
        heading: "1. Comparing Carnot, Otto & Brayton Cycles",
        body: "Toggle cycles in Lab 3 to see why internal combustion Otto (`1 − r^(1−γ)`) and Brayton gas turbines approach Carnot only at extreme pressure ratios and film-cooled turbine temperatures.",
        links: [
          {
            label: "Run High-Ratio Brayton Jet (r = 24)",
            description: "Inspect thermal efficiency η vs Carnot ceiling",
            kind: "sandbox",
            action: { tab: "engine-lab", cycle: "brayton", tHot: 1700, compRatio: 24 },
          },
        ],
      },
    ],
  },
];
