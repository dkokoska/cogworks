import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { AlifeLabAction } from "../../core/types";

export const ALIFE_CODEX_CHAPTERS: CodexChapter<AlifeLabAction>[] = [
  {
    id: "alife-ch1-ca-rules",
    unitId: "al1-ca-rules",
    chapterNum: 1,
    code: "Unit 1 · Cellular Automata & Emergence",
    title: "Bottom-Up Computation & The Edge of Chaos",
    subtitle: "How Purely Local B3/S23 Neighbor Rules Generate Gliders, Oscillators & Universal Logic Without a Blueprint",
    accent: "#34d399",
    readMinutes: 6,
    hook: "No cell in Conway's Game of Life knows its coordinates or holds a global blueprint—yet five starting squares organize themselves into a glider that marches forever across space.",
    keyTakeaway:
      "**Emergence** needs zero central planner: in **Conway B3/S23** and 1D **Rule 110**, complex computation peaks cleanly along **Langton's λ phase boundary** (**Class IV Edge of Chaos**) between frozen order and random thermal boiling.",
    featuredDemoId: "alife-lenia",
    featuredDemoLabel: "Launch Conway & Lenia Sandbox",
    labId: "al-lab-1",
    labTitle: "Lab 1: Discrete Gliders & Edge of Chaos",
    sections: [
      {
        id: "alife-1-rules",
        heading: "1. Local Neighbor Rules vs. Global Motion",
        body: "Every tick in B3/S23 counts only the 8 surrounding Moore neighbors: a dead cell is born on **3** (`B3`), and a live cell survives on **2 or 3** (`S23`). Below 2 lies isolation death; above 3 lies overcrowding collapse. A **Glider** never stores velocity—it propagates by repeating an asymmetric 4-tick perimeter birth/death cycle.",
        links: [
          {
            label: "Launch Conway Glider Fleet",
            description: "Watch 5-cell spaceships migrate across toroidal wrap boundaries",
            kind: "sandbox",
            action: { tab: "lenia-lab", caMode: "conway", leniaPreset: "conway_glider" },
          },
          {
            label: "Run R-Pentomino Methuselah",
            description: "See 5 cells erupt into 1,000+ generations of oscillators & gliders",
            kind: "sandbox",
            action: { tab: "lenia-lab", caMode: "conway", leniaPreset: "conway_rpentomino" },
          },
        ],
      },
      {
        id: "alife-1-edge",
        heading: "2. Wolfram's 4 Classes & Langton's λ",
        body: "Christopher Langton quantified CA rule density using **λ** (fraction of transitions into active states). At low λ (**Class I/II**), grids freeze into crystals or short blinkers; at high λ (**Class III**), signals dissolve into static. Only the narrow transition band (**Class IV**) supports long-lived signal carriers (`Gliders`) capable of **Turing-complete computation**.",
      },
    ],
  },
  {
    id: "alife-ch2-lenia",
    unitId: "al2-lenia",
    chapterNum: 2,
    code: "Unit 2 · Continuous Lenia Solitons",
    title: "Continuous Life, Ring Kernels & Autopoiesis",
    subtitle: "Smoothing Binary Pixels Into Swimming 'Orbium' Solitons That Heal & Maintain Boundaries Continuously",
    accent: "#06b6d4",
    readMinutes: 7,
    hook: "What happens if you melt Conway's brittle 1-and-0 squares into smooth densities [0, 1], continuous ring neighborhoods, and tiny Euler time steps dt?",
    keyTakeaway:
      "**Lenia** evolves via $A(t+dt) = \\mathrm{clip}(A + dt \\cdot G(K * A))$. Its ring kernel $K(r)$ separates self from surroundings while Gaussian growth $G(u; \\mu, \\sigma)$ creates **dissipative solitons** (Orbium) that stay coherent only through continuous birth/decay turnover (**autopoiesis**).",
    labId: "al-lab-2",
    labTitle: "Lab 2: Continuous Lenia & Soliton Survival",
    sections: [
      {
        id: "alife-2-orbium",
        heading: "1. Ring Convolutions & The Growth Band G(u; μ, σ)",
        body: "In Lenia, each cell integrates a concentric shell **K(r)** around `r/R ≈ 0.5`. That neighborhood sum **u** feeds a smooth bell curve $G(u) = 2\\exp(-(u-\\mu)^2 / (2\\sigma^2)) - 1 \\in [-1, +1]$. Inside the narrow positive band `μ ± σ`, leading crescent fronts grow smoothly while trailing wakes evaporate.",
        links: [
          {
            label: "Pilot Lenia Orbium Soliton",
            description: "Inspect μ=0.15, σ=0.017 and tune the Gaussian growth curve live",
            kind: "sandbox",
            action: { tab: "lenia-lab", caMode: "lenia", leniaPreset: "lenia_orbium" },
          },
          {
            label: "Explore Hydrogeminium Droplets",
            description: "Paint extra mass onto pulsing Lenia protocells to test self-repair",
            kind: "sandbox",
            action: { tab: "lenia-lab", caMode: "lenia", leniaPreset: "lenia_hydro" },
          },
        ],
      },
      {
        id: "alife-2-autopoiesis",
        heading: "2. Autopoiesis: Stability Through Constant Turnover",
        body: "Unlike a granite pebble, a Lenia Orbium—like a living cell or candle flame—is a **dissipative soliton**: shut off flux or widen `σ` slightly and the boundary either starves out or floods uniformly. Maturana & Varela called this continuous self-production **autopoiesis**.",
      },
    ],
  },
  {
    id: "alife-ch3-turing",
    unitId: "al3-turing",
    chapterNum: 3,
    code: "Unit 3 · Turing Morphogenesis",
    title: "Diffusion-Driven Symmetry Breaking & Gray–Scott",
    subtitle: "How Two Diffusing Chemicals Measure Wavelengths Automatically to Grow Spots, Zebra Stripes & Dividing Cells",
    accent: "#14b8a6",
    readMinutes: 7,
    hook: "In chemistry class, diffusion ALWAYS erases ink drops into flat gray water. Yet in 1952, Alan Turing proved two diffusing molecules can spontaneously carve zebra stripes and leopard spots from near-uniform noise.",
    keyTakeaway:
      "**Turing Instability** occurs when a short-range self-enhancing **activator** diffuses far **slower** than its long-range **inhibitor** ($D_{\\text{inhibitor}} \\gg D_{\\text{activator}}$). Tuning Gray–Scott nutrient feed **f** and drain **k** shifts morphospace cleanly across **Mitosis**, **Coral**, **Labyrinths**, and **Spots**.",
    featuredDemoId: "alife-turing",
    featuredDemoLabel: "Run Gray–Scott Turing Dish",
    labId: "al-lab-3",
    labTitle: "Lab 3: Gray–Scott Turing Morphogenesis",
    sections: [
      {
        id: "alife-3-pde",
        heading: "1. Local Amplification + Lateral Depletion",
        body: "In the **Gray–Scott PDE** ($U + 2V \\to 3V$), slow-diffusing autocatalyst **V** amplifies tiny bumps locally while rapidly consuming fast-diffusing substrate **U** ($D_U = 2 D_V$). Surrounding depletion halos starve rival peaks nearby—locking spacing cleanly at chemical wavelength $\\lambda \\propto \\sqrt{D/(f+k)}$.",
        links: [
          {
            label: "Grow Dividing Mitosis Spots",
            description: "Watch center nutrient starvation pinch V spots cleanly in two",
            kind: "sandbox",
            action: { tab: "turing-lab", turingPreset: "mitosis" },
          },
          {
            label: "Switch to Zebra Labyrinths & Coral",
            description: "Click anywhere on the interactive (f, k) morphospace map",
            kind: "sandbox",
            action: { tab: "turing-lab", turingPreset: "labyrinth" },
          },
        ],
      },
      {
        id: "alife-3-ruler",
        heading: "2. Intrinsic Chemical Rulers in Embryos",
        body: "Because Turing wavelength depends on local diffusion constants rather than overall embryo width, larger embryos or fish automatically pack **more** stripes or dermal ridges—not blown-up blurry ones. The same mechanism patterns mouse palatal ridges, digit spacing (SOX9/BMP/WNT), and angelfish stripes.",
      },
    ],
  },
  {
    id: "alife-ch4-bioelectric",
    unitId: "al4-bioelectric",
    chapterNum: 4,
    code: "Unit 4 · Bioelectric Morphospace",
    title: "Planarian Polarity, Gap Junctions & Non-Genetic Memory",
    subtitle: "Why Anatomy Reads Stored Bioelectric Attractor Patterns V_mem Above DNA Hardware",
    accent: "#8b5cf6",
    readMinutes: 7,
    hook: "Briefly bathe an amputated flatworm fragment in a gap-junction blocker for 48 hours and it grows TWO heads. Weeks later in plain spring water, cut that worm again—and it STILL grows two heads, with zero DNA mutations.",
    keyTakeaway:
      "**DNA encodes cellular ion-channel hardware**; **bioelectric circuits ($V_{\\text{mem}}$ coupled via gap junctions)** store anatomical goal states in tissue morphospace. Depolarized poles (~`-20 mV`) specify head identity; hyperpolarized poles (~`-68 mV`) specify tail identity—forming a rewritable physiological memory.",
    featuredDemoId: "alife-bioelectric",
    featuredDemoLabel: "Rewire Planarian Morphospace",
    labId: "al-lab-4",
    labTitle: "Lab 4: Bioelectric Morphospace & Planaria Memory",
    sections: [
      {
        id: "alife-4-polarity",
        heading: "1. Voltage Circuits as Anatomical State Machines",
        body: "In Michael Levin's planarian experiments, anterior blastemas stay relatively depolarized (~`-20 mV`) while posterior ends stay hyperpolarized (~`-68 mV`). Connexin/innexin **gap junctions** propagate that gradient across the trunk so severed fragments know which end makes a head vs a tail.",
        links: [
          {
            label: "Block Gap Junctions -> Two Heads",
            description: "Drop connexin coupling to 12% and induce an autonomous double-head",
            kind: "sandbox",
            action: { tab: "bioelectric-lab", bioPreset: "two_head_gj" },
          },
          {
            label: "Prove Persistent 2nd-Cut Memory",
            description: "Restore 100% gap junctions and re-cut—two heads return with 0% DNA edits",
            kind: "sandbox",
            action: { tab: "bioelectric-lab", bioPreset: "second_cut_memory" },
          },
        ],
      },
      {
        id: "alife-4-cryptic",
        heading: "2. Hardware vs. Software in Regeneration",
        body: "Rewriting the circuit works BOTH ways: briefly hyperpolarizing a two-headed worm resets its progeny cleanly back to 1-headed wild-type. Like software memory running on genetically encoded ion-channel chips, anatomical form is an active **attractor state**, not a static blueprint.",
      },
    ],
  },
  {
    id: "alife-ch5-evolution",
    unitId: "al5-evolution",
    chapterNum: 5,
    code: "Unit 5 · Open-Ended Evolution",
    title: "Deceptive Landscapes, Novelty Search & MAP-Elites",
    subtitle: "Why Chasing Objectives Strands Agents on Local Traps—and How Stepping-Stone Exploration Unlocks Greatness",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "If you evolve robots solely for 'distance toward the exit' in a U-shaped cul-de-sac, every lineage piles fatally against the wall—while rewarding pure behavioral novelty finds the exit cleanly.",
    keyTakeaway:
      "**Deceptive fitness valleys** punish greedy objective climbers. **Lehman–Stanley Novelty Search** rewards k-NN behavioral uniqueness to traverse low-scoring valleys, **MAP-Elites** preserves top champions inside every niche, and **Eigen's Error Threshold** ($L_{\\max} \\propto 1/\\mu$) caps tolerable noise.",
    featuredDemoId: "alife-evolution",
    featuredDemoLabel: "Launch Fitness vs Novelty Arena",
    labId: "al-lab-5",
    labTitle: "Lab 5: Deceptive Traps & Novelty Search",
    sections: [
      {
        id: "alife-5-novelty",
        heading: "1. Abandoning Objectives to Reach Higher Peaks",
        body: "On rugged **Kauffman NK** and deceptive multi-peak landscapes, stepping stones toward breakthroughs often temporarily score *worse* than an easy dead-end trap. Scoring behavioral distance (`k-NN` against an archive) diffuses pioneers across valleys into hidden global summits.",
        links: [
          {
            label: "Compare Objective vs Novelty Search",
            description: "Watch greedy selection stall at 0.62 while Novelty crosses to 1.0",
            kind: "sandbox",
            action: { tab: "evolution-lab", evoPreset: "novelty_breakthrough" },
          },
          {
            label: "Trigger Eigen Error Catastrophe",
            description: "Push mutation rate past ~0.35 to see adaptive memory melt",
            kind: "sandbox",
            action: { tab: "evolution-lab", evoPreset: "error_catastrophe" },
          },
        ],
      },
      {
        id: "alife-5-qd",
        heading: "2. Quality-Diversity & Open-Ended Coevolution",
        body: "Hybrid **MAP-Elites** combines exploration with local exploitation by storing the fittest champion per behavioral coordinate bin—illuminating the full space of viable strategies rather than collapsing onto one brittle solution.",
      },
    ],
  },
  {
    id: "alife-ch6-basal",
    unitId: "al6-basal-cognition",
    chapterNum: 6,
    code: "Unit 6 · Basal Cognition & Xenobots",
    title: "Xenobots, Cognitive Light Cones & Nested Intelligence",
    subtitle: "How Unedited Frog Skin Cells Invent Swimming & Kinematic Self-Replication Without Neurons or Evolutionary Precedent",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "Scoop normal epithelial skin cells off a frog embryo—zero genetic engineering, zero brain—and they assemble into motile Xenobots that navigate arenas and sweep loose cells into living daughters.",
    keyTakeaway:
      "**Basal Cognition** scales continuously across **Cognitive Light Cones**: single cells pursue local metabolic goals, gap-junction tissues compute centimeters-wide anatomical targets, and **Xenobots / Anthrobots** prove identical genomes compile diverse functional bodies when boundary constraints shift.",
    labId: "al-lab-6",
    labTitle: "Lab 6: Synthetic Morphology & Cognitive Light Cones",
    sections: [
      {
        id: "alife-6-xenobots",
        heading: "1. Multi-Scale Competency Architecture",
        body: "Every biological level—from molecular receptors and cilia to tissues and whole organs—acts as an agential problem-solver capable of handling novel disruptions (like tail-grafted eyes connecting functionally into the spinal cord!). DNA supplies versatile cellular sub-routines rather than rigid assembly coordinates.",
        links: [
          {
            label: "Inject Top-Down Tail Depolarization",
            description: "Override posterior polarity directly with ionophore signals",
            kind: "sandbox",
            action: { tab: "bioelectric-lab", bioPreset: "tail_depol" },
          },
          {
            label: "Challenge Your Synthesis in Proving Grounds",
            description: "Connect local rules, Turing wavelengths & bioelectric memory",
            kind: "sandbox",
            action: { tab: "drills", unitId: "al6-basal-cognition" },
          },
        ],
      },
      {
        id: "alife-6-frontier",
        heading: "2. Watch Pinned Frontier Talks (Michael Levin & SFI)",
        body: "Pair these interactive Play Labs directly with CogWorks' curated non-commercial talks by **Michael Levin** (Lex Fridman #486, Curt Jaimungal), **Melanie Mitchell** (Santa Fe Institute), and **Nick Lane** inside your **Video Library** (`Frontier Picks`).",
      },
    ],
  },
];
