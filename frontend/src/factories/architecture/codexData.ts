import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { ArchitectureLabAction } from "../../core/types";

export const ARCHITECTURE_CODEX_CHAPTERS: CodexChapter<ArchitectureLabAction>[] = [
  {
    id: "arch-ch1-truss",
    unitId: "arch1-truss-statics",
    chapterNum: 1,
    code: "Unit 1 · Truss Statics",
    title: "Triangles, Tension vs. Compression & Why Bridge Depth Cuts Stress",
    subtitle: "Method of Joints Across 11-Member Warren Spans & Structural Factor of Safety",
    accent: "#fbbf24",
    readMinutes: 6,
    hook: "Flattening a steel bridge girder without adding a single extra truck can still triple internal chord force straight past structural collapse!",
    keyTakeaway:
      "Statically determinate **Warren trusses** ($m + r = 2j$) convert bending cleanly into axial chord compression/tension $F \\propto M / H$: deeper spans halve chord loads without extra material thickness.",
    featuredDemoId: "architecture-truss",
    featuredDemoLabel: "Overload Shallow Truss Live",
    labId: "arch-lab-1",
    labTitle: "Lab 1: Warren Truss Axial Stress & Depth Ratio",
    sections: [
      {
        id: "arch-1-joints",
        heading: "1. Depth-Ratio Leverage & Axial Member Coloring",
        body: "Bottom deck chords carry positive **tension** while top chords resist negative **compression**. Cutting truss height $H$ from $3.5\\text{ m}$ to $1.5\\text{ m}$ shrinks diagonal lever arms and forces chords past capacity.",
        links: [
          {
            label: "Launch 2D Warren Truss Solver",
            description: "Sweep load, span depth H & asymmetric truck positions live",
            kind: "sandbox",
            action: { tab: "truss-lab", trussPreset: "shallow_truss_overload" },
          },
        ],
      },
    ],
  },
  {
    id: "arch-ch2-arches",
    unitId: "arch2-arches-beams",
    chapterNum: 2,
    code: "Unit 2 · Arches & Buckling",
    title: "Hooke's Inverted Catenaries, Euler Buckling & Live Shear",
    subtitle: "Why Slender Compression Chords Snap Before Steel Yields",
    accent: "#f97316",
    readMinutes: 6,
    hook: "A flexible hanging chain holds zero bending stress—flip its geometry upside down and you get an arch made solely of pure compression!",
    keyTakeaway:
      "**Euler buckling** $P_{\\text{cr}} = \\frac{\\pi^2 E I}{(K L)^2}$ punishes unbraced compression chords quadratically with length $L$, while moving live trucks wake up symmetric zero-force diagonals immediately.",
    featuredDemoId: "architecture-truss",
    featuredDemoLabel: "Shift Truck Load Asymmetrically",
    labId: "arch-lab-2",
    labTitle: "Lab 2: Asymmetric Shear Diagonals & Zero-Force Members",
    sections: [
      {
        id: "arch-2-shear",
        heading: "1. Zero-Force Symmetry vs Moving Live Loads",
        body: "Center diagonals carry $0.0\\text{ kN}$ under equal center weight—yet shifting traffic onto Node 1 routes $57.6\\text{ kN}$ vertical shear cleanly across M7 and M8.",
        links: [
          {
            label: "Test Asymmetric Truck Position",
            description: "Wake up interior diagonals cleanly under off-center loading",
            kind: "sandbox",
            action: { tab: "truss-lab", trussPreset: "asymmetric_truck_left" },
          },
        ],
      },
    ],
  },
  {
    id: "arch-ch3-braess",
    unitId: "arch3-urban-braess",
    chapterNum: 3,
    code: "Unit 3 · Urban Braess Paradox",
    title: "Wardrop Traffic Equilibrium & Why Closing Roads Speeds Cities",
    subtitle: "Selfish Route Switching, Price of Anarchy 4/3 & Pigouvian Tolls",
    accent: "#38bdf8",
    readMinutes: 7,
    hook: "Why did pedestrianizing major arteries in Seoul and Times Square actually REDUCE surrounding congestion instead of gridlocking commuters?",
    keyTakeaway:
      "Inside congested networks, opening a free cross-town bridge traps selfish drivers in a prisoner's dilemma (**Braess's Paradox**), slowing everyone $+22.5\\text{ min}$ unless cured by closure or a **Pigouvian toll**.",
    featuredDemoId: "architecture-braess",
    featuredDemoLabel: "Trigger Braess's Paradox",
    labId: "arch-lab-3",
    labTitle: "Lab 3: Braess's Paradox, Induced Congestion & Road Tolls",
    sections: [
      {
        id: "arch-3-wardrop",
        heading: "1. Individual Nash Gain vs Collective Bottleneck Externality",
        body: "When every driver picks `S -> A -> B -> E` because it looks cheaper unilaterally, BOTH shared congestion-sensitive links carry $100\\%$ flow simultaneously—turning $67.5\\text{ min}$ trips into $90.0\\text{ min}$!",
        links: [
          {
            label: "Open Braess Traffic Network",
            description: "Toggle the express shortcut ON/OFF and sweep Pigouvian tolls",
            kind: "sandbox",
            action: { tab: "braess-lab", braessPreset: "braess_shortcut_paradox" },
          },
        ],
      },
    ],
  },
  {
    id: "arch-ch4-solar",
    unitId: "arch4-solar-envelope",
    chapterNum: 4,
    code: "Unit 4 · Passive Solar Envelopes",
    title: "Solstice Overhang Geometry & Concrete Thermal Mass Flywheels",
    subtitle: "24/24-Hour Comfort in Winter AND Summer Without Mechanical Compression",
    accent: "#10b981",
    readMinutes: 6,
    hook: "One stationary wooden roof eave with zero sensors or motors welcomes warming January rays while blocking 100% of blazing July sun!",
    keyTakeaway:
      "Earth's tilt separates noon **summer altitude ($73^\\circ$)** from **winter ($27^\\circ$)** so cleanly that a $1.0\\text{ m}$ overhang heats concrete floors in winter and shades $100\\%$ in summer.",
    featuredDemoId: "architecture-solar",
    featuredDemoLabel: "Compare Winter vs Glass Box",
    labId: "arch-lab-4",
    labTitle: "Lab 4: Passive Solar Overhangs & Thermal Mass Flywheels",
    sections: [
      {
        id: "arch-4-eave",
        heading: "1. Shadow Projection $L_{\\text{ov}} \\tan(\\alpha)$ & Thermal Inertia",
        body: "Unshaded lightweight glass boxes spike past $42.7^\\circ\\text{C}$ indoors; high-capacitance slabs behind R-32 insulation hold indoor air serenely near $22\\text{--}24^\\circ\\text{C}$.",
        links: [
          {
            label: "Launch Passive Solar Envelope Lab",
            description: "Flip Winter/Summer solstices & adjust roof eave overhang",
            kind: "sandbox",
            action: { tab: "solar-lab", solarPreset: "passive_winter_harvest" },
          },
        ],
      },
    ],
  },
  {
    id: "arch-ch5-seismic",
    unitId: "arch5-seismic-dampers",
    chapterNum: 5,
    code: "Unit 5 · Seismic Dampers & Isolation",
    title: "Resonance Amplification, Taipei 101 Pendulum & Base Isolation",
    subtitle: "Den Hartog Twin-Peak Splitting vs Decoupling Elastomeric Bearings",
    accent: "#f43f5e",
    readMinutes: 7,
    hook: "How can a steel pendulum weighing less than 5% of Taipei 101 cut violent typhoon & earthquake sway by over 80%?",
    keyTakeaway:
      "At building resonance $f_1$, tiny $2\\%$ concrete damping lets shaking multiply **$25\\times$**! Hanging an out-of-phase **Tuned Mass Damper** splits one lethal spike cleanly into two flat shoulders.",
    featuredDemoId: "architecture-seismic",
    featuredDemoLabel: "Tame 25x Sway with Taipei TMD",
    labId: "arch-lab-5",
    labTitle: "Lab 5: Skyscraper Resonance, Taipei TMD & Base Isolation",
    sections: [
      {
        id: "arch-5-tmd",
        heading: "1. Counter-Phase Inertia & Base Isolation Roll-Off",
        body: "Watch **Tuned Mass Damping** notch down $0.25\\text{ Hz}$ resonance by $80.5\\%$, or mount the entire hospital on flexible elastomeric bearings ($0.10\\text{ Hz}$) for $99\\%$ decoupling.",
        links: [
          {
            label: "Open Seismic TMD Spectrum Workbench",
            description: "Contrast Bare Tower vs Taipei TMD vs Mistuned vs Base Isolation",
            kind: "sandbox",
            action: { tab: "seismic-lab", seismicPreset: "taipei_tmd_tuned" },
          },
        ],
      },
    ],
  },
  {
    id: "arch-ch6-resilience",
    unitId: "arch6-urban-ecology",
    chapterNum: 6,
    code: "Unit 6 · Urban Ecology & Resilience",
    title: "Heat Islands, Walkable Transit Geometry & Shock-Proof Cities",
    subtitle: "Synthesizing Structural Redundancy, Passive Cooling & Peak-Shifted Mobility",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Why does replacing black asphalt shortcuts with shaded green bioswales solve street flooding, summer heat waves & peak gridlock simultaneously?",
    keyTakeaway:
      "Great urban engineering integrates **ductile structures**, **network equilibrium pricing**, and **passive environmental geometry** so cities bend smoothly under climate and seismic extremes.",
    featuredDemoId: "architecture-braess",
    featuredDemoLabel: "Compare Peak vs Off-Peak Networks",
    labId: "arch-lab-6",
    labTitle: "Lab 6: Civic Resilience, Peak Shifting & Modal Urban Design",
    sections: [
      {
        id: "arch-6-city",
        heading: "1. Coupled Infrastructure Coupling Across Scales",
        body: "From chord load paths and sponge-city peak attenuation down to pedestrian block geometry, avoiding brittle single-mode bottlenecks defines lasting cities.",
        links: [
          {
            label: "Explore Off-Peak vs Peak Routing",
            description: "Measure when new road links genuinely help vs worsen commutes",
            kind: "sandbox",
            action: { tab: "braess-lab", braessPreset: "low_demand_genuine_gain" },
          },
        ],
      },
    ],
  },
];
