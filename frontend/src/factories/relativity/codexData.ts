import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { RelativityLabAction } from "../../core/types";

export const RELATIVITY_CODEX_CHAPTERS: CodexChapter<RelativityLabAction>[] = [
  {
    id: "relat-ch1-sr",
    unitId: "relat1-special-relativity",
    chapterNum: 1,
    code: "Chapter 1 · Special Relativity",
    title: "Constant Light Speed, Time Dilation & Atmospheric Muons",
    subtitle: "Why Fast Clocks Tick Slow & Why Distance Contracts Ahead of Cosmic Rays",
    accent: "#f472b6",
    readMinutes: 6,
    hook: "A muon created 10 km high decays in just 2.2 microseconds at rest—barely enough to travel 660 meters. Why do thousands strike sea-level detectors every minute?",
    keyTakeaway:
      "Both Earth's view (moving muon clock ticks 7× slower) and the muon's own rest view (Earth's 10 km sky length-contracts under 1.5 km) agree identically on impact!",
    featuredDemoId: "rel-spacetime",
    featuredDemoLabel: "Push Speed to 0.98c",
    labId: "relatlab-1-sr",
    labTitle: "Lab 1: Lorentz Factor γ Explorer",
    sections: [
      {
        id: "relat-1-light",
        heading: "1. Light Speed Invariance Drives Everything Else",
        body: "When Michelson & Morley proved Earth drags zero luminous ether and Maxwell fixed vacuum speed **c**, Einstein inverted common sense: instead of speed adding linearly, **space and time themselves flex via Lorentz factor γ = 1 / √(1 − β²)** so every inertial observer always measures light cleanly at 299,792,458 m/s.",
        links: [
          {
            label: "Stretch γ to 0.98c in Minkowski Lab",
            description: "Compare classical rockets at 0.1c against relativistic atmospheric muons",
            kind: "sandbox",
            action: { tab: "spacetime-lab", beta: 0.98 },
          },
        ],
      },
    ],
  },
  {
    id: "relat-ch2-minkowski",
    unitId: "relat2-minkowski-twins",
    chapterNum: 2,
    code: "Chapter 2 · Minkowski & Twins",
    title: "Minkowski Light Cones, Simultaneity Tilt & the Twin Paradox",
    subtitle: "Why Tilted Slices of 'Now' Break Twin Symmetry Without Mystery Magic",
    accent: "#c084fc",
    readMinutes: 7,
    hook: "Since velocity is relative, both Earth Twin and Rocket Twin see the OTHER's clock run slow during cruise. So why is ONLY Rocket Twin younger when they reunite?",
    keyTakeaway:
      "At turnaround, only Rocket fires engines and jumps between outbound and inbound inertial frames—sweeping its tilted plane of 'simultaneous now' forward across missing years on Earth!",
    featuredDemoId: "rel-spacetime",
    featuredDemoLabel: "Watch Axes Scissor Shut",
    labId: "relatlab-2-twins",
    labTitle: "Lab 2: Twin Paradox Simulator",
    sections: [
      {
        id: "relat-2-geom",
        heading: "1. Hyperbolic Geometry Maximizes Straight Proper Time",
        body: "Unlike Euclidean paper where zig-zags travel farther than straight lines, Minkowski spacetime's minus sign (**Δs² = (cΔt)² − Δx²**) flips the rule: an **unaccelerated straight worldline** accumulates the **MAXIMUM** elapsed wristwatch time between two events.",
      },
    ],
  },
  {
    id: "relat-ch3-energy",
    unitId: "relat3-energy-momentum",
    chapterNum: 3,
    code: "Chapter 3 · E = mc² Triangle",
    title: "Pythagoras in Energy Space: E² = (pc)² + (mc²)²",
    subtitle: "How Massless Photons Carry Momentum & Why Heavy Particles Can't Reach c",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "Everyone quotes E = mc²—yet photons have zero mass (m = 0) and still push solar sails across space!",
    keyTakeaway:
      "E = mc² is merely the stationary special case of Einstein's full invariant triangle E² = (pc)² + (mc²)², uniting resting protons and pure-momentum light beams.",
    featuredDemoId: "rel-spacetime",
    featuredDemoLabel: "Inspect Energy Near c",
    labId: "relatlab-3-energy",
    labTitle: "Lab 3: Energy & Momentum Barrier",
    sections: [
      {
        id: "relat-3-tri",
        heading: "1. Two Faces of Total Relativistic Energy",
        body: "At rest (p = 0), E shrinks cleanly to rest mass mc². As speed approaches c, kinetic energy **(γ − 1)mc²** climbs vertically toward infinity—locking massive ships forever below c.",
      },
    ],
  },
  {
    id: "relat-ch4-gr",
    unitId: "relat4-general-relativity",
    chapterNum: 4,
    code: "Chapter 4 · General Relativity & GPS",
    title: "Gravity as Spacetime Curvature & Your Phone's GPS Clocks",
    subtitle: "Balancing −7.2 μs/day SR Speed Slowdown Against +45.9 μs/day GR Height Speedup",
    accent: "#fbbf24",
    readMinutes: 7,
    hook: "If engineers disabled Relativity inside GPS satellite firmware tonight, tomorrow's road navigation would drift off highway lanes by over 11 kilometers!",
    keyTakeaway:
      "General Relativity replaces invisible gravitational pull forces with curved 4D geodesics—speeding up high clocks out of gravity wells and bending grazing starlight twice as much as Newton guessed.",
    featuredDemoId: "rel-gravity",
    featuredDemoLabel: "Simulate GPS +38.7 μs/day",
    labId: "relatlab-4-gps",
    labTitle: "Lab 4: GPS & Gravitational Lensing",
    sections: [
      {
        id: "relat-4-gps",
        heading: "1. Why GPS Needs BOTH Special & General Relativity",
        body: "At 20,200 km up, GPS atomic clocks cruise fast enough to slow down **−7.2 μs/day** (Special Relativity), yet sit far enough out of Earth's gravity well to speed up **+45.9 μs/day** (General Relativity)—netting **+38.7 μs/day**.",
        links: [
          {
            label: "Drop GPS Orbit Down to ISS 400 km",
            description: "Watch SR speed overtake GR altitude drift inside Gravity & GPS Lab",
            kind: "sandbox",
            action: { tab: "gravity-lab", altitudeKm: 400 },
          },
        ],
      },
    ],
  },
  {
    id: "relat-ch5-nuclear",
    unitId: "relat5-nuclear-binding",
    chapterNum: 5,
    code: "Chapter 5 · Iron-56 Binding Peak",
    title: "Mass Defect, Iron-56 Peak, Fusion, Fission & Half-Lives",
    subtitle: "Why Merging Light Hydrogen & Splitting Heavy Uranium Both Climb Toward Iron",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Four separated protons & neutrons weigh MORE before snapping into a Helium-4 nucleus than afterward—where did the missing weight go?",
    keyTakeaway:
      "Tighter nuclear bonds weigh less on a scale! Climbing up from Hydrogen toward the Fe-56 binding mountain peak (8.79 MeV/u) or stepping up from bloated U-235 sheds mass directly as E = Δmc² heat.",
    featuredDemoId: "rel-particles",
    featuredDemoLabel: "Inspect Fe-56 Binding Curve",
    labId: "relatlab-5-nuclear",
    labTitle: "Lab 5: Binding Curve & Decay",
    sections: [
      {
        id: "relat-5-iron",
        heading: "1. Why Stars Die at Iron-56",
        body: "Main-sequence cores profitably fuse light ashes upward toward Carbon, Oxygen, and Silicon. Once Iron-56 accumulates at the peak of nuclear stability, fusing past iron absorbs heat instead of generating it—triggering core collapse.",
      },
    ],
  },
  {
    id: "relat-ch6-sm",
    unitId: "relat6-standard-model",
    chapterNum: 6,
    code: "Chapter 6 · The Standard Model",
    title: "Quarks, Leptons, Bosons & the Secret Origin of Proton Mass",
    subtitle: "Why Gluon Binding Energy Makes Up ~99% of Atomic Weight + All 17 Fields",
    accent: "#818cf8",
    readMinutes: 7,
    hook: "Add up the Higgs-given rest mass of the three quarks inside a proton: ~9 MeV. Weigh the actual proton: 938 MeV! Where is the missing 99%?",
    keyTakeaway:
      "Nearly all everyday atomic weight is trapped relativistic gluon & kinetic energy (m = E/c²) buzzing inside protons—unified neatly inside 17 Standard Model quantum fields.",
    featuredDemoId: "rel-particles",
    featuredDemoLabel: "Explore All 17 Fields",
    labId: "relatlab-6-particles",
    labTitle: "Lab 6: Standard Model Table",
    sections: [
      {
        id: "relat-6-fields",
        heading: "1. Matter Fermions vs Force Gauge Bosons",
        body: "Six **quarks** and six **leptons** carry half-integer spin (building stable solids via Pauli exclusion), while **photons, gluons, weak W±/Z⁰ bosons**, and the scalar **Higgs** stitch forces and inertial mass across spacetime.",
      },
    ],
  },
];
