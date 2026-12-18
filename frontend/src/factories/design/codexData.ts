import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { DesignLabAction } from "../../core/types";

export const DESIGN_CODEX_CHAPTERS: CodexChapter<DesignLabAction>[] = [
  {
    id: "des-ch1-color",
    unitId: "des1-color-perceptual",
    chapterNum: 1,
    code: "Unit 1 · Perceptual Color & OKLCH",
    title: "Why Computer Color Wheels Lie: Cone Luminance vs. Cylindrical HSL",
    subtitle: "sRGB Gamma 2.2 Compression & Björn Ottosson's Perceptual OKLCH Cylinder",
    accent: "#f472b6",
    readMinutes: 6,
    hook: "Setting HSL Lightness = 50% turns yellow into a neon lightbulb yet leaves blue nearly unreadable at 1.98:1 contrast against dark UI slate!",
    keyTakeaway:
      "**Human cones** perceive yellow-green ($0.715\\,G$) over $10\\times$ brighter than blue ($0.072\\,B$). Building palettes in **OKLCH** preserves perceived brightness smoothly across every hue.",
    featuredDemoId: "design-color",
    featuredDemoLabel: "Expose the HSL Yellow/Blue Trap",
    labId: "des-lab-1",
    labTitle: "Lab 1: Expose the HSL Luminance Trap vs. OKLCH",
    sections: [
      {
        id: "des-1-luminance",
        heading: "1. Flat OKLCH Lightness vs Jagged HSL Luminance",
        body: "Reversing sRGB $\\gamma \\approx 2.4$ recovers true linear light before LMS cube-root cone mapping, flattening brightness swings cleanly from $>0.70$ in HSL down toward $<0.05$ in OKLCH.",
        links: [
          {
            label: "Launch OKLCH vs HSL Contrast Lab",
            description: "Compare 12-hue luminance sweeps across dark and light polarities",
            kind: "sandbox",
            action: { tab: "color-lab", colorPreset: "hsl_blue_vs_yellow_trap" },
          },
        ],
      },
    ],
  },
  {
    id: "des-ch2-wcag",
    unitId: "des2-contrast-wcag",
    chapterNum: 2,
    code: "Unit 2 · WCAG Contrast & Polarity",
    title: "Relative Luminance Contrast Ratios & Dark/Light Mode Palettes",
    subtitle: "Guaranteeing 4.5:1 AA and 7.0:1 AAA Legibility Without Muddy Gray Halation",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "Dark-mode apps fail accessibility daily not because colors look ugly, but because raw saturated blues sit silently below 2:1 contrast!",
    keyTakeaway:
      "WCAG computes $\\frac{Y_{\\text{hi}}+0.05}{Y_{\\text{lo}}+0.05}$ using ambient $+0.05$ glare offsets—demanding $\\ge 4.5\\text{:1}$ (AA body), $\\ge 7.0\\text{:1}$ (AAA), and $\\ge 3.0\\text{:1}$ (Large display).",
    featuredDemoId: "design-color",
    featuredDemoLabel: "Verify AAA Dark & Paper Contrast",
    labId: "des-lab-2",
    labTitle: "Lab 2: WCAG 2.1 Legibility Across Dark & Light Polarity",
    sections: [
      {
        id: "des-2-polarity",
        heading: "1. Predicting Contrast Cleanly From OKLCH Lightness",
        body: "Flipping `#0f172a` dark slate to `#f8fafc` white paper mirrors cleanly between $L\\approx 0.72$ light inks on dark and $L\\approx 0.45$ deep inks on light.",
        links: [
          {
            label: "Test OKLCH AAA Uniform Dark Palette",
            description: "Switch L=0.72 on dark slate for guaranteed >7:1 legibility",
            kind: "sandbox",
            action: { tab: "color-lab", colorPreset: "oklch_uniform_palette" },
          },
        ],
      },
    ],
  },
  {
    id: "des-ch3-type",
    unitId: "des3-type-scale",
    chapterNum: 3,
    code: "Unit 3 · Modular Typographic Scales",
    title: "Geometric Type Progressions, Bringhurst Measure & Leading Rhythm",
    subtitle: "Why 110ch Walls Tire Eyes & 1.067x Flat Headings Hide Document Structure",
    accent: "#fbbf24",
    readMinutes: 6,
    hook: "Stretching body paragraphs across a full wide monitor slashes reading comfort faster than shrinking font size—forcing eyes to lose their left margin jump!",
    keyTakeaway:
      "Pair a clear **modular scale** ($r\\ge 1.20\\times$, e.g. Major Third $1.25\\times$) with a **$45$–$75\\text{ ch}$ measure** and proportional $1.45$–$1.60\\times$ line-height so headlines anchor outline structure cleanly.",
    featuredDemoId: "design-type",
    featuredDemoLabel: "Fix Wall-of-Text & Flat Headings",
    labId: "des-lab-3",
    labTitle: "Lab 3: Modular Scales, Bringhurst Measure & Fatigue Traps",
    sections: [
      {
        id: "des-3-measure",
        heading: "1. Measure Width, Eye Return Sweeps & Outline Scale",
        body: "Wide measures demand taller line heights to keep horizontal saccades anchored cleanly, while Major Third scaling lifts $H_1$ smoothly $3.05\\times$ above body prose.",
        links: [
          {
            label: "Launch Modular Type & Grid Lab",
            description: "Contrast 64ch Major Third against 110ch Wall-of-Text fatigue",
            kind: "sandbox",
            action: { tab: "type-lab", typePreset: "editorial_major_third" },
          },
        ],
      },
    ],
  },
  {
    id: "des-ch4-optical",
    unitId: "des4-optical-grid",
    chapterNum: 4,
    code: "Unit 4 · Optical Alignment & 8px Grids",
    title: "Typographic Overshoot (+2%), Triangle Centroids & 8px Baselines",
    subtitle: "Why Perfect Bounding-Box Geometry Always Looks Wrong to Human Perception",
    accent: "#34d399",
    readMinutes: 5,
    hook: "Strictly aligning the top of an 'O' to an 'H' on a mathematical grid makes the 'O' look sunken and tiny, while a math-centered Play button leans visibly left!",
    keyTakeaway:
      "Circular/pointed glyphs require **$+2\\%$ optical overshoot** past flat guidelines, asymmetric Play triangles nudge toward their area centroid, and computed line boxes lock smoothly onto **4px / 8px grids**.",
    featuredDemoId: "design-type",
    featuredDemoLabel: "Inspect 8px Snaps & +2% Overshoot",
    labId: "des-lab-4",
    labTitle: "Lab 4: 8px Baseline Snap & Optical Overshoot Craft",
    sections: [
      {
        id: "des-4-baseline",
        heading: "1. Baseline Congruence vs Geometric Rounding",
        body: "Snapping computed leading to 8px multiples keeps multi-column interfaces crisp on 1x/2x/3x pixel grids without fighting micro-optical glyph corrections.",
        links: [
          {
            label: "Inspect Golden Poster 8px Snap Table",
            description: "See overshoot px scale up across H1 display titles",
            kind: "sandbox",
            action: { tab: "type-lab", typePreset: "golden_poster_display" },
          },
        ],
      },
    ],
  },
  {
    id: "des-ch5-gestalt",
    unitId: "des5-gestalt-hierarchy",
    chapterNum: 5,
    code: "Unit 5 · Gestalt & Visual Hierarchy",
    title: "Proximity Ratios, Common Region & Pre-Attentive Pop-Out",
    subtitle: "Organizing Attention in <250 ms — and Why Highlighting 67% Destroys Salience",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Adding bright accent badges to two-thirds of a dashboard doubles user search times—when everything shouts, NOTHING stands out!",
    keyTakeaway:
      "Outer group whitespace $\\ge 2\\times$ inner gap fuses items cleanly via **Proximity**; **Common Region** boxes rescue tight responsive grids; and keeping accents $<20\\%$ preserves pre-attentive pop-out.",
    featuredDemoId: "design-gestalt",
    featuredDemoLabel: "Trigger Pop-Out vs Over-Highlight",
    labId: "des-lab-5",
    labTitle: "Lab 5: Gestalt Clustering, Common Region & Alert Fatigue",
    sections: [
      {
        id: "des-5-popout",
        heading: "1. White Space as Structural Glue",
        body: "Passing the squint test checks whether hierarchy and group boundaries hold before users parse a single word of UI copy.",
        links: [
          {
            label: "Open Gestalt & Hierarchy Playground",
            description: "Test proximity ratios, Common Region boxes & accent clutter",
            kind: "sandbox",
            action: { tab: "gestalt-lab", gestaltPreset: "crisp_proximity_clusters" },
          },
        ],
      },
    ],
  },
  {
    id: "des-ch6-optics",
    unitId: "des6-camera-optics",
    chapterNum: 6,
    code: "Unit 6 · Thin-Lens Camera Optics",
    title: "Entrance Pupils, Hyperfocal Landscapes & Portrait Depth of Field",
    subtitle: "Circle of Confusion Blur Physics Across 85mm f/1.4 Portraits & 24mm f/11 Panoramas",
    accent: "#f97316",
    readMinutes: 6,
    hook: "Focusing a 24mm f/11 wide lens at just 2.0 meters stretches razor sharpness from a hiker's boots at 0.94 m cleanly all the way to distant snow peaks at infinity!",
    keyTakeaway:
      "Physical entrance pupil $f/N$ drives background blur quadratically ($f^2/N$), while focusing beyond **Hyperfocal Distance** $H = \\frac{f^2}{N\\cdot\\text{CoC}} + f$ stretches far focus seamlessly to infinity.",
    featuredDemoId: "design-optics",
    featuredDemoLabel: "Sweep 85mm Bokeh vs 24mm Hyperfocal",
    labId: "des-lab-6",
    labTitle: "Lab 6: Lens Bokeh, Hyperfocal Infinity & Sensor Crop",
    sections: [
      {
        id: "des-6-dof",
        heading: "1. Thin-Lens Ray Cones & Crop Factors",
        body: "Larger crop factors shrink sensor field of view cleanly ($f_{\\text{eq}} = f \\cdot \\text{crop}$) while tightening Circle of Confusion ceilings proportional to enlargement.",
        links: [
          {
            label: "Launch Thin-Lens Camera Optics Lab",
            description: "Compare 85mm f/1.4 4 cm razor DoF vs 24mm hyperfocal infinity",
            kind: "sandbox",
            action: { tab: "optics-lab", opticsPreset: "portrait_85mm_bokeh" },
          },
        ],
      },
    ],
  },
];
