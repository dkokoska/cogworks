import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { EarthlifeLabAction } from "../../core/types";

export const EARTHLIFE_CODEX_CHAPTERS: CodexChapter<EarthlifeLabAction>[] = [
  {
    id: "earthlife-ch1-selection",
    unitId: "el1-selection",
    chapterNum: 1,
    code: "Chapter 1 · Natural Selection",
    title: "Descent With Modification: Local Fitness Hills Without Foresight",
    subtitle: "Heritable Variation + Differential Survival + Replicator Constraints",
    accent: "#84cc16",
    readMinutes: 6,
    hook: "Why does the giraffe's laryngeal nerve loop all the way down into its chest around the aorta and back up to the throat—a massive 4-meter detour?",
    keyTakeaway:
      "Natural selection never redesigns cleanly from a blank blueprint: it climbs local hills (`R = h² S`) starting strictly from ancestral anatomy, leaving unmistakable historical quirks behind.",
    featuredDemoId: "earthlife-popgen",
    featuredDemoLabel: "Simulate Fitness Waves",
    labId: "ellab-1-popgen",
    labTitle: "Lab 1: Selection vs Drift",
    sections: [
      {
        id: "el-1-hills",
        heading: "1. Relative Fitness & Genetic Quotas",
        body: "Whenever individuals vary heritably in reproductive output (`w_i`), allele frequencies track fitness gradients every generation automatically—without needing cosmic intent or perfection.",
      },
    ],
  },
  {
    id: "earthlife-ch2-popgen",
    unitId: "el2-popgen",
    chapterNum: 2,
    code: "Chapter 2 · PopGen & Drift",
    title: "Hardy–Weinberg Equilibrium, Heterozygote Balance & Wright–Fisher Drift",
    subtitle: "Seeing Balancing Polymorphisms Stabilize While Tiny Populations Drift Randomly",
    accent: "#22c55e",
    readMinutes: 6,
    hook: "If sickle-cell `HbS/HbS` causes severe anemia, why did natural selection keep the mutation at ~15% frequency across West Africa for millennia?",
    keyTakeaway:
      "Under **Heterozygote Advantage** (`w_Aa > w_AA, w_aa`), selection stabilizes an interior polymorphism `p*`. Yet shrink population size until **`|2Ns| < 1`**, and stochastic Wright–Fisher drift swamps adaptation.",
    featuredDemoId: "earthlife-popgen",
    featuredDemoLabel: "Test Sickle-Cell Balance",
    labId: "ellab-1-popgen",
    labTitle: "Lab 1: PopGen & Drift Lab",
    sections: [
      {
        id: "el-2-wf",
        heading: "1. Deterministic Equations vs Stochastic 2N Coins",
        body: "Run balancing fitness (`w_AA = 0.85, w_Aa = 1.0, w_aa = 0.65`) at `N = 3000` to lock smoothly onto `p* ≈ 0.70`, then crash `N → 20` on weak directional selection (`|2Ns| < 1`) and watch random binomial sampling fix or erase alleles arbitrarily.",
        links: [
          {
            label: "Run Sickle-Cell Balancing Equilibrium",
            description: "Watch w_Aa > w_AA, w_aa preserve both alleles permanently",
            kind: "sandbox",
            action: { tab: "popgen-lab", p0: 0.15, wAa: 0.85, wAb: 1.0, wBb: 0.65, popSizeN: 3000 },
          },
          {
            label: "Drop Bottleneck N = 20 (Drift Dominates)",
            description: "Watch 2Ns < 1 overpower weak fitness differences",
            kind: "sandbox",
            action: { tab: "popgen-lab", p0: 0.35, wAa: 1.0, wAb: 0.98, wBb: 0.95, popSizeN: 20 },
          },
        ],
      },
    ],
  },
  {
    id: "earthlife-ch3-game",
    unitId: "el3-game-speciation",
    chapterNum: 3,
    code: "Chapter 3 · Speciation & ESS",
    title: "Cladistics, Speciation & Evolutionary Game Theory (Hawk–Dove V/C)",
    subtitle: "Why Natural Selection Mixes Fighting and Display Strategies Without Consensus",
    accent: "#10b981",
    readMinutes: 6,
    hook: "When stags clash over territory, why do they lock antlers and display more often than fighting straight to the death?",
    keyTakeaway:
      "When injury cost `C` exceeds prize value `V`, **Maynard Smith's Hawk–Dove ESS** locks naturally at **`p*_Hawk = V / C`**—where Hawk and Dove expected payoffs equalize exactly.",
    featuredDemoId: "earthlife-ecology",
    featuredDemoLabel: "Solve Hawk–Dove ESS",
    labId: "ellab-2-ecology",
    labTitle: "Lab 2: ESS & Trophic Cascades",
    sections: [
      {
        id: "el-3-ess",
        heading: "1. Frequency-Dependent Payoffs & Inclusive Kin Selection",
        body: "Raise `V` close to `C` and Hawks dominate; raise injury penalty `C = 100` against prize `V = 40` and replicator dynamics automatically settle smoothly at **40% Hawks, 60% Doves**.",
        links: [
          {
            label: "Converge onto Hawk–Dove p* = V/C = 40%",
            description: "Inspect the payoff matrix & replicator convergence curve",
            kind: "sandbox",
            action: { tab: "ecology-lab", mode: "hawk_dove", resourceV: 40, injuryCostC: 100, initHawk: 0.15 },
          },
        ],
      },
    ],
  },
  {
    id: "earthlife-ch4-ecology",
    unitId: "el4-ecology",
    chapterNum: 4,
    code: "Chapter 4 · Cascades & Cycles",
    title: "The 10% Energy Pyramid, Yellowstone Cascades & Nutrient Loops",
    subtitle: "How Reintroducing Just One Pack of Apex Predators Reshapes Physical Rivers",
    accent: "#14b8a6",
    readMinutes: 6,
    hook: "Could reintroducing 31 gray wolves into Yellowstone really stabilize eroding riverbanks and revive beaver colonies?",
    keyTakeaway:
      "By **Top-Down Trophic Cascades**, apex predators keep herbivores moving and capped—protecting riparian willows whose roots anchor riverbanks and store watershed carbon.",
    featuredDemoId: "earthlife-ecology",
    featuredDemoLabel: "Collapse Apex Wolves",
    labId: "ellab-2-ecology",
    labTitle: "Lab 2: Yellowstone Cascade",
    sections: [
      {
        id: "el-4-cascade",
        heading: "1. Three-Tier Lotka–Volterra Ecosystem Coupling",
        body: "Toggle `Apex Predators Removed` inside Ecology Lab: herbivore populations explode past sustainable browse limits, willow cover plummets, and streambank erosion surges.",
        links: [
          {
            label: "Remove Apex Wolves & Track Vegetation Loss",
            description: "Trigger a live Yellowstone top-down trophic cascade",
            kind: "sandbox",
            action: { tab: "ecology-lab", mode: "trophic_cascade", apexRemoved: true },
          },
        ],
      },
    ],
  },
  {
    id: "earthlife-ch5-climate",
    unitId: "el5-climate",
    chapterNum: 5,
    code: "Chapter 5 · Climate Physics",
    title: "Stefan–Boltzmann Bare Rock (−18.3°C), Greenhouse IR & CO₂ Forcing",
    subtitle: "Quantifying Planetary Albedo, +33°C Blanket Physics & ΔF = 5.35 ln(C/C₀)",
    accent: "#0ea5e9",
    readMinutes: 7,
    hook: "Earth receives 1,361 W/m² from our Sun, yet reflecting 30% leaves bare rock frozen at −18.3°C. What keeps our oceans liquid?",
    keyTakeaway:
      "Atmospheric water vapor and `CO₂` lift Earth's infrared radiation-to-space layer up into frigid altitudes, warming surface life **+33°C to +14.7°C**—while doubling `CO₂` adds **`+3.71 W/m²` (`≈ +3°C` ECS)**.",
    featuredDemoId: "earthlife-climate",
    featuredDemoLabel: "Test Doubled CO₂ & Snowball",
    labId: "ellab-3-climate",
    labTitle: "Lab 3: Planetary Climate EBM",
    sections: [
      {
        id: "el-5-ebm",
        heading: "1. Radiative Balance & Snowball Hysteresis",
        body: "Switch cleanly between `Pre-Industrial (280 ppm)`, `2× CO₂ (560 ppm)`, and high-albedo `Snowball Earth (α = 0.62)`. Bright ice reflects solar energy back to space, cooling Earth into a bistable frozen trap unless volcanoes restore high `CO₂`.",
        links: [
          {
            label: "Compare 2× CO₂ (560 ppm) Equilibrium",
            description: "Inspect +3.71 W/m² forcing and Stefan–Boltzmann surface temp",
            kind: "sandbox",
            action: { tab: "climate-lab", preset: "doubled_co2", sensitivity: 3.0 },
          },
          {
            label: "Trigger Ice-Albedo Snowball Earth (α = 0.62)",
            description: "Watch bright ice lock planetary temperature deep below freezing",
            kind: "sandbox",
            action: { tab: "climate-lab", preset: "snowball_earth" },
          },
        ],
      },
    ],
  },
  {
    id: "earthlife-ch6-deeptime",
    unitId: "el6-deeptime",
    chapterNum: 6,
    code: "Chapter 6 · Deep Time",
    title: "Plate Tectonics, Carbonate Thermostats & the Big Five Extinctions",
    subtitle: "How Continents, Milankovitch Orbits & Flood Volcanism Reset Evolutionary History",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "Around 252 Ma ago, volcanic eruptions across Siberia wiped out ~90% of marine species—clearing the ecological slate before dinosaurs and mammals rose.",
    keyTakeaway:
      "Earth regulates million-year climate via the **Carbonate–Silicate weathering thermostat** (`T↑ → rainfall weathering↑ → CO₂ drawdown`), punctuated by Milankovitch orbital ice ages and sudden mass extinction resets.",
    labId: "ellab-4-deeptime",
    labTitle: "Lab 4: Deep-Time Drills",
    sections: [
      {
        id: "el-6-thermostat",
        heading: "1. Life Co-Building the Geosphere",
        body: "From Cyanobacteria flooding oceans with `O₂` 2.4 Ga ago to Chicxulub's global iridium layer at 66 Ma, biology and geology co-evolve as one coupled planetary engine.",
      },
    ],
  },
];
