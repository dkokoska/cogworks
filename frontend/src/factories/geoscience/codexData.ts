import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { GeoscienceLabAction } from "../../core/types";

export const GEOSCIENCE_CODEX_CHAPTERS: CodexChapter<GeoscienceLabAction>[] = [
  {
    id: "geos-ch1-plates",
    unitId: "geo_e1-earth-layers",
    chapterNum: 1,
    code: "Unit 1 · Plate Tectonics",
    title: "Dense Ocean Subduction Trenches vs. Buoyant Continental Collisions",
    subtitle: "Why Basalt Crust Sinks Deep Into the Mantle While Colliding Continents Build the Himalayas",
    accent: "#f97316",
    readMinutes: 6,
    hook: "One tectonic boundary carves an 11 km ocean trench lined with explosive volcanoes while another raises 8.8 km Everest peaks—the difference comes straight down to rock density!",
    keyTakeaway:
      "Dense oceanic basalt sinks at **subduction trenches** triggering deep 600+ km quakes & arc volcanoes, whereas light granite continents buckle upward at **collisions**.",
    featuredDemoId: "geoscience-plates",
    featuredDemoLabel: "Simulate Subduction vs Himalayas",
    labId: "geos-lab-1",
    labTitle: "Lab 1: Plate Boundaries, Trenches & Himalayan Uplift",
    sections: [
      {
        id: "geos-1-boundaries",
        heading: "1. Convergent, Divergent & Transform Boundaries",
        body: "At $1\\text{ cm/yr} = 10\\text{ km/Myr}$, slow plate creep widens oceans and builds alpine chains cleanly over tens of millions of years.",
        links: [
          {
            label: "Launch Plate Tectonics Lab",
            description: "Switch between Mariana Subduction, Himalayas & Mid-Atlantic Ridges",
            kind: "sandbox",
            action: { tab: "plate-lab", platePreset: "mariana_subduction" },
          },
        ],
      },
    ],
  },
  {
    id: "geos-ch2-seismic",
    unitId: "geo_e2-seismic-waves",
    chapterNum: 2,
    code: "Unit 2 · Seismic Tomography",
    title: "P vs. S Wave Arrival Lags & The 104° Liquid Outer Core Proof",
    subtitle: "Triangulating Invisible Epicenters & Imaging Earth's Deep Metallic Core",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "Humans have never drilled deeper than 12 km into a 6,371 km Earth—so how did Inge Lehmann know the outer core is molten liquid and the inner core is solid?",
    keyTakeaway:
      "Compressional **P-waves** ($8\\text{ km/s}$) cross both solid and liquid, whereas shear **S-waves** ($4.5\\text{ km/s}$) vanish completely across the $104^\\circ\\text{–}180^\\circ$ liquid core shadow.",
    featuredDemoId: "geoscience-seismic",
    featuredDemoLabel: "Probe the 104° Liquid Outer Core Shadow",
    labId: "geos-lab-2",
    labTitle: "Lab 2: S−P Epicenter Distance & Liquid Core Shadow",
    sections: [
      {
        id: "geos-2-shadow",
        heading: "1. Logarithmic Moment Magnitude Mw",
        body: "Each $+1.0$ step in $M_w$ multiplies radiated energy by $31.6\\times$, so an $M_w\\,9.0$ megathrust unleashes $\\sim 1{,}000{,}000\\times$ the energy of $M_w\\,5.0$.",
        links: [
          {
            label: "Open Seismic Shadow Lab",
            description: "Sweep station core angle past 104° and compare P vs S traces",
            kind: "sandbox",
            action: { tab: "seismic-lab", seismicPreset: "liquid_core_shadow" },
          },
        ],
      },
    ],
  },
  {
    id: "geos-ch3-rocks",
    unitId: "geo_e3-rock-cycle",
    chapterNum: 3,
    code: "Unit 3 · Rock Cycle & Deep Time",
    title: "Crystal Grain Textures, Stratigraphy & Radiometric Clocks",
    subtitle: "Reading Magma Cooling History, Sedimentary Basins & Tectonic Baking From Stone",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Coarse granite crystals vs glassy volcanic basalt tell immediately whether magma cooled miles underground over millennia or quenched on open air in minutes!",
    keyTakeaway:
      "Slow plutonic cooling grows coarse minerals while seafloor spreading ($\\text{cm/yr} \\times \\text{Myr} \\times 10$) continuously renews ocean basalt.",
    featuredDemoId: "geoscience-plates",
    featuredDemoLabel: "Inspect Mid-Ocean Basalt Ridges",
    labId: "geos-lab-3",
    labTitle: "Lab 3: Seafloor Crust Generation & Plate Ages",
    sections: [
      {
        id: "geos-3-crust",
        heading: "1. Ocean Recycling Conveyor vs Old Continents",
        body: "Because oceanic crust sinks back into trenches within $<200\\text{ Myr}$, continents carry rocks over $3.5\\text{ billion years}$ old.",
        links: [
          {
            label: "Open Divergent Ridge Preset",
            description: "See steady ocean-basin spreading displacement vs crust relief",
            kind: "sandbox",
            action: { tab: "plate-lab", platePreset: "atlantic_ridge" },
          },
        ],
      },
    ],
  },
  {
    id: "geos-ch4-coriolis",
    unitId: "geo_e4-coriolis-winds",
    chapterNum: 4,
    code: "Unit 4 · Coriolis & Planetary Belts",
    title: "Why Spinning Planets Bend Winds Right/Left & Spare the Equator",
    subtitle: "Coriolis Parameter f = 2Ω sin φ, Trade Winds & Ferrel Westerlies",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Even boiling 30°C oceans directly on the Equator cannot breed a single hurricane—because horizontal spin f = 2Ω sin(0°) drops strictly to ZERO!",
    keyTakeaway:
      "**Coriolis acceleration** scales as $2\\Omega\\sin\\phi$: turning flows **RIGHT** in the Northern Hemisphere, **LEFT** in the Southern Hemisphere, and vanishing at $0^\\circ$.",
    featuredDemoId: "geoscience-atmosphere",
    featuredDemoLabel: "Compare 0° Equator vs 18°N Cyclone",
    labId: "geos-lab-4",
    labTitle: "Lab 4: Planetary Coriolis Spin & Equatorial Doldrums",
    sections: [
      {
        id: "geos-4-spin",
        heading: "1. Planetary Wind Cells Across Latitudes",
        body: "Hadley descent near $30^\\circ$ dries subtropical deserts while dividing westward Trade Winds ($0^\\circ\\text{–}30^\\circ$) from eastward Westerlies ($30^\\circ\\text{–}60^\\circ$).",
        links: [
          {
            label: "Launch Coriolis & Weather Lab",
            description: "Flip latitude from +18°N down across 0° Equator to −22°S",
            kind: "sandbox",
            action: { tab: "atmosphere-lab", atmospherePreset: "caribbean_cyclone" },
          },
        ],
      },
    ],
  },
  {
    id: "geos-ch5-storms",
    unitId: "geo_e5-weather-storms",
    chapterNum: 5,
    code: "Unit 5 · Orographic Rain Shadows & Cyclones",
    title: "Why Lush Coastal Rainforests Sit Miles Away From Warm Leeward Deserts",
    subtitle: "Moist (-6.5 °C/km) vs Dry (+9.8 °C/km) Lapse Rates & 26.5°C Cyclone Engines",
    accent: "#eab308",
    readMinutes: 6,
    hook: "Moist air climbing a 4 km coastal range dumps soaking rain and releases hidden latent heat—warming leeward valleys hotter than sea breezes ever started!",
    keyTakeaway:
      "Rising moist cooling ($-6.5^\\circ\\text{C/km}$) minus dry descent heating ($+9.8^\\circ\\text{C/km}$) creates arid **Chinook/Foehn** valleys, while hurricanes ignite over sea heat $\\ge 26.5^\\circ\\text{C}$.",
    featuredDemoId: "geoscience-atmosphere",
    featuredDemoLabel: "Test 4 km Mountain Rain Shadow",
    labId: "geos-lab-5",
    labTitle: "Lab 5: Orographic Rain Shadows & Chinook Warming",
    sections: [
      {
        id: "geos-5-foehn",
        heading: "1. Latent Rain Heat Stays Behind as Dry Leeward Warmth",
        body: "Every millimeter of windward condensation warms the climbing parcel slightly before dry leeward descent locks in warm, arid desert valleys.",
        links: [
          {
            label: "Run 4 km Cascades Rain Shadow",
            description: "Compare windward summit temperature against leeward Foehn air",
            kind: "sandbox",
            action: { tab: "atmosphere-lab", atmospherePreset: "cascades_rain_shadow" },
          },
        ],
      },
    ],
  },
  {
    id: "geos-ch6-climate",
    unitId: "geo_e6-oceans-carbon",
    chapterNum: 6,
    code: "Unit 6 · Carbon, Albedo & AMOC Oceans",
    title: "Greenhouse Logarithmic Forcing, Ice-Albedo Feedbacks & Ocean Conveyors",
    subtitle: "Why Bright Polar Ice Amplifies Cooling & Meltwater Caps Slow Deep AMOC Sinking",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "Melting polar ice swaps bright mirrors for dark ocean heat sponges—while fresh glacial melt dilutes the salty Atlantic sink driving planetary heat flow!",
    keyTakeaway:
      "Coupling `5.35 ln(CO2/280)` forcing with ice reflectivity $\\alpha$ and freshwater dilution reveals nonlinear Earth switches like ice-age entry and **AMOC slowdown** ($<6.5\\text{ Sv}$).",
    featuredDemoId: "geoscience-climate",
    featuredDemoLabel: "Test Meltwater AMOC Collapse & Ice Albedo",
    labId: "geos-lab-6",
    labTitle: "Lab 6: Radiative Forcing, Ice-Albedo & AMOC Shutdown",
    sections: [
      {
        id: "geos-6-amoc",
        heading: "1. Balancing Greenhouse Heat & Salinity Overturning",
        body: "Compare pre-industrial $280\\text{ ppm}$ ($17.5\\text{ Sv}$) against glacial ice-albedo cooling and high-meltwater freshwater stratification.",
        links: [
          {
            label: "Launch Carbon & AMOC Climate Lab",
            description: "Sweep CO₂, surface albedo α & Greenland freshwater melt",
            kind: "sandbox",
            action: { tab: "climate-lab", climatePreset: "meltwater_amoc_collapse" },
          },
        ],
      },
    ],
  },
];
