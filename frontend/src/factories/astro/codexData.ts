import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { AstroLabAction } from "../../core/types";

export const ASTRO_CODEX_CHAPTERS: CodexChapter<AstroLabAction>[] = [
  {
    id: "ast-ch-1",
    unitId: "ast1-orbits",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Keplerian Orbits, Equal Areas & Escape Speed",
    subtitle: "Why Comets Whip Fast Past Perihelion Without Any Rocket Burn",
    accent: "#818cf8",
    readMinutes: 5,
    hook: "Halley's Comet drifts sluggishly outside Neptune for decades, then plunges inside Venus's orbit at blistering speed before escaping back outward. What force acts like an automatic slingshot?",
    keyTakeaway:
      "Conserved angular momentum $L = m r v_{\\perp}$ forces Kepler's Equal-Areas Law, while total mechanical energy obeys $v^2 = G M \\left(\\frac{2}{r} - \\frac{1}{a}\\right)$ and **Kepler's 3rd Law** $T^2 = a^3 / M$.",
    labId: "alab-1-kepler",
    labTitle: "Lab 1: Eccentric Orbit",
    featuredDemoId: "astro-orbit",
    featuredDemoLabel: "Stretch Eccentricity & Watch Perihelion Slingshot",
    sections: [
      {
        id: "ast1-viva",
        heading: "1. Bound Ellipses vs. +41% Escape",
        body: "At semi-major axis $a$ around solar mass $M$:\n\n$$T = \\sqrt{\\frac{a^3}{M}}, \\qquad v_{\\text{esc}} = \\sqrt{2}\\,v_{\\text{circ}}$$\n\nAdding just `41.4%` extra speed above circular orbit breaks gravity permanently!",
        links: [
          { label: "Launch Kepler Orbit Lab", description: "Animate eccentric sweeps and read perihelion vs aphelion km/s", kind: "sandbox", action: { tab: "orbit-lab", orbitPreset: { mass_solar: 1.0, semi_major_au: 1.5, eccentricity: 0.7 } } },
        ],
      },
    ],
  },
  {
    id: "ast-ch-2",
    unitId: "ast2-light",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Light, Wien's Blackbody Law & Element Barcodes",
    subtitle: "Measuring Star Temperature & Chemistry From Photons Alone",
    accent: "#38bdf8",
    readMinutes: 5,
    hook: "How can astronomers state with high confidence that a star 400 light-years away has `5,800 K` surface gas laced with iron, magnesium, and calcium—without ever scooping a sample?",
    keyTakeaway:
      "Surface temperature sets the smooth thermal peak $\\lambda_{\\max} = \\frac{2.898\\times 10^6}{T}\\,\\text{nm}$ (**Wien's Law**), while cooler outer atoms carve razor-thin **absorption barcodes**.",
    labId: "alab-2-wien",
    labTitle: "Lab 2: Star Colors",
    sections: [
      {
        id: "ast2-barcodes",
        heading: "1. Stefan–Boltzmann Brightness",
        body: "Doubling surface temperature multiplies emitted power per square meter by $2^4 = 16\\times$: $L = 4\\pi R^2 \\sigma T^4$. Meanwhile dark spectral notches match exact quantum electron jump wavelengths.",
        links: [
          { label: "Open H-R Star Forge", description: "Test Wien color shifts across 0.3 to 20 Solar Masses", kind: "sandbox", action: { tab: "star-lab", massSolar: 15.0 } },
        ],
      },
    ],
  },
  {
    id: "ast-ch-3",
    unitId: "ast3-stars",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Stellar Lifecycles & the $M^{3.5}$ Mass Paradox",
    subtitle: "Why Massive Blue Supergiants Burn Out Millions of Times Faster",
    accent: "#f59e0b",
    readMinutes: 5,
    hook: "A `15 M☉` blue giant packs `15x` more hydrogen fuel than our Sun—yet dies in ~11 million years instead of 150 billion. Where did all that fuel go?",
    keyTakeaway:
      "Core fusion pressure blasts luminosity upward as $L \\approx M^{3.5}$, cutting main-sequence lifetime sharply as $t \\approx 10 \\cdot M^{-2.5}\\,\\text{Gyr}$ before iron-core collapse.",
    labId: "alab-3-hr",
    labTitle: "Lab 3: H-R Lifetimes",
    sections: [
      {
        id: "ast3-remnants",
        heading: "1. Quantum Pauli Pressure Holds Dead Stars Up",
        body: "- Below `8 Msun`: Planetary nebula sheds outer layers cleanly around a `White Dwarf` (capped at Chandrasekhar `~1.44 Msun`).\n- `8–20 Msun`: Supernova leaves a city-wide `Neutron Star`.\n- Above `20 Msun`: Gravity crushes through into a `Black Hole`.",
        links: [
          { label: "Forge Heavy vs Light Stars", description: "Plot stars on H-R diagram from M-dwarf to O-supergiant", kind: "sandbox", action: { tab: "star-lab", massSolar: 12.0 } },
        ],
      },
    ],
  },
  {
    id: "ast-ch-4",
    unitId: "ast4-exoplanets",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Exoplanets, Transits & Bulk Density Clues",
    subtitle: "Hunting Tiny Shadows $(R_p / R_*)^2$ & Stellar Doppler Wobbles",
    accent: "#10b981",
    readMinutes: 4,
    hook: "Next to the Sun, Earth shines nearly one billion times fainter—like trying to spot a firefly next to a stadium searchlight from miles away. How did Kepler discover thousands of planets?",
    keyTakeaway:
      "Measuring **Transit Depth** $(R_p/R_*)^2$ pins planet radius while **Radial Velocity** Doppler wobble pins mass—revealing whether a super-Earth is dense silicate rock or a puffy mini-Neptune!",
    labId: "alab-4-exo",
    labTitle: "Lab 4: Transit Math",
    sections: [
      {
        id: "ast4-jwst",
        heading: "1. Grazing Atmospheres",
        body: "As starlight skims an exoplanet's limb during transit, atmospheric molecules absorb telltale infrared signatures (`H2O`, `CO2`, `CH4`).",
        links: [
          { label: "Test Exoplanet Drills", description: "Practice transit depth & density reasoning", kind: "refresh", action: { tab: "drills", unitId: "ast4-exoplanets" } },
        ],
      },
    ],
  },
  {
    id: "ast-ch-5",
    unitId: "ast5-galaxies",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Galaxies, Dark Matter & Cosmological Redshift",
    subtitle: "Flat Outer Rotation Curves & Expanding Spacetime $v = H_0 d$",
    accent: "#a855f7",
    readMinutes: 5,
    hook: "Mercury races around the Sun at `47 km/s` while Neptune crawls at `5.4 km/s`. So why do outer stars at the edge of spiral galaxies orbit just as fast as inner stars?",
    keyTakeaway:
      "Flat rotation curves reveal massive invisible **Dark Matter Halos**, while expanding space stretches traveling photons by $1 + z = \\lambda_{\\text{obs}} / \\lambda_{\\text{em}}$ (**Hubble's Law** $v = H_0 d$).",
    labId: "alab-5-redshift",
    labTitle: "Lab 5: Redshift Shifter",
    sections: [
      {
        id: "ast5-metric",
        heading: "1. Stretching H-alpha Toward Infrared",
        body: "Hydrogen's sharp red `656.28 nm` signature shifts directly into near-infrared once galaxy distances exceed ~1,000 Mpc.",
        links: [
          { label: "Slide Galaxy Distance & Redshift", description: "Watch 656nm H-alpha creep across spectrum", kind: "sandbox", action: { tab: "cosmos-lab", cosmosPreset: { distance_mpc: 1500, bh_mass_solar: 10, radius_ratio: 3.0 } } },
        ],
      },
    ],
  },
  {
    id: "ast-ch-6",
    unitId: "ast6-blackholes",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Event Horizons & Gravitational Time Dilation",
    subtitle: "Approaching $R_s = 2GM/c^2$ Where Distant Clocks Speed Ahead",
    accent: "#f43f5e",
    readMinutes: 5,
    hook: "Could two twin astronauts meet centuries apart in age cleanly without ever boarding a near-lightspeed rocket?",
    keyTakeaway:
      "Gravity curves proper time itself: hovering at radius $r > R_s$ slows local clocks by $\\Delta t_{\\infty} = \\Delta t_{\\text{local}} / \\sqrt{1 - R_s/r}$—diverging right at the **Schwarzschild horizon**.",
    labId: "alab-6-relativity",
    labTitle: "Lab 6: Horizon Dilation",
    sections: [
      {
        id: "ast6-isco",
        heading: "1. Photon Sphere (`1.5 Rs`) & ISCO (`3.0 Rs`)",
        body: "Even light bends into unstable circular orbits at `1.5 Rs`, while matter accretion disks find their innermost stable circular ledge at `3 Rs`.",
        links: [
          { label: "Test Horizon Time Dilation Live", description: "Approach 1.08 Rs and read clock multiplier", kind: "sandbox", action: { tab: "cosmos-lab", cosmosPreset: { distance_mpc: 200, bh_mass_solar: 10, radius_ratio: 1.08 } } },
        ],
      },
    ],
  },
];
