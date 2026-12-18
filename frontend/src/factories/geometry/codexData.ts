import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { GeometryLabAction } from "../../core/types";

export const GEOMETRY_CODEX_CHAPTERS: CodexChapter<GeometryLabAction>[] = [
  {
    id: "geo-ch1-angles",
    unitId: "geo1-angles-triangles",
    chapterNum: 1,
    code: "Unit 1 · Euclidean Proofs & Rigidity",
    title: "Parallel Lines, 180° Triangle Sums & Structural Rigidity",
    subtitle: "Why Triangles Hold Shape Without Diagonal Braces & Scales Square Area by k²",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "Four-bar squares fold sideways under the lightest push, yet three sticks pinned at their ends lock rigidly forever—why?",
    keyTakeaway:
      "Drawing a parallel auxiliary line across a triangle apex folds both base angles onto one straight line ($A+B+C=180^\\circ$), while **SSS rigidity** eliminates flex degrees of freedom.",
    featuredDemoId: "geometry-triangle",
    featuredDemoLabel: "Test 60° Symmetry & Triangle Limits",
    labId: "geo-lab-1",
    labTitle: "Lab 1: Equilateral Symmetry & Triangle Rigidity",
    sections: [
      {
        id: "geo-1-rigidity",
        heading: "1. Triangle Inequality & Rigidity Limits",
        body: "Whenever side $a + b \\le c$, the sticks fail to bridge the opposite corner. Once $a + b > c$, fixing three edges locks angles uniquely via Law of Cosines.",
        links: [
          {
            label: "Launch Triangle Solver Lab",
            description: "Inspect 60° equilateral symmetry vs acute and obtuse bounds",
            kind: "sandbox",
            action: { tab: "triangle-lab", trianglePreset: "equilateral_60" },
          },
        ],
      },
    ],
  },
  {
    id: "geo-ch2-pythagoras",
    unitId: "geo2-pythagoras-cosines",
    chapterNum: 2,
    code: "Unit 2 · Pythagoras & Law of Cosines",
    title: "Area Rearrangements, Vector Metrics & The −2ab cos(C) Hinge Term",
    subtitle: "Extending Right-Triangle Sums Seamlessly Across Acute, Obtuse & Dot-Product Geometry",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Open an L-bracket hinge wider than 90° and the diagonal suddenly jumps ABOVE a² + b²—because cos(C) flips negative!",
    keyTakeaway:
      "**Law of Cosines** $c^2 = a^2 + b^2 - 2ab\\cos C$ reduces to $a^2+b^2$ at $C=90^\\circ$ ($\\Delta = 0$) and connects straight to linear algebra dot products $\\|u-v\\|^2 = \\|u\\|^2 + \\|v\\|^2 - 2u\\cdot v$.",
    featuredDemoId: "geometry-triangle",
    featuredDemoLabel: "Watch Δpythag Flip Sign Past 90°",
    labId: "geo-lab-2",
    labTitle: "Lab 2: Pythagorean Right Angles & Law of Cosines",
    sections: [
      {
        id: "geo-2-cosines",
        heading: "1. Zeroing Out at 90° Orthogonality",
        body: "On a 3–4–5 right triangle, $\\cos(90^\\circ)=0$ erases the cross term; opening to $120^\\circ$ flips $\\cos(120^\\circ)=-0.5$ so $+ab$ adds to $c^2$.",
        links: [
          {
            label: "Compare 3–4–5 Right vs 120° Obtuse",
            description: "Watch pythag_delta jump from 0.0 to +20.0 live",
            kind: "sandbox",
            action: { tab: "triangle-lab", trianglePreset: "obtuse_wide_120" },
          },
        ],
      },
    ],
  },
  {
    id: "geo-ch3-unit-circle",
    unitId: "geo3-unit-circle",
    chapterNum: 3,
    code: "Unit 3 · Radians & Unit Circle",
    title: "Breaking Free of 0°–90° SOHCAHTOA With Circle Coordinates (cos θ, sin θ)",
    subtitle: "Natural Arc-Length Radians, ASTC Quadrant Polarity & Why tan(90°) Blows Up",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "Right-triangle trigonometry stops making sense past 90°—until you place the angle on a unit wheel and read coordinates (x, y) directly!",
    keyTakeaway:
      "Defining $(\\cos\\theta,\\sin\\theta)$ on radius $r=1$ keeps $\\cos^2\\theta+\\sin^2\\theta=1$ valid across all $360^\\circ$, explains ASTC signs immediately, and sets radian arc $s=r\\theta$.",
    featuredDemoId: "geometry-unit-circle",
    featuredDemoLabel: "Explore Q3 Signs & 90° Tangent Blow-Up",
    labId: "geo-lab-3",
    labTitle: "Lab 3: Radians, ASTC Quadrants & Tangent Blow-Up",
    sections: [
      {
        id: "geo-3-radians",
        heading: "1. Slope Interpretation of Tangent",
        body: "Because $\\tan\\theta = y/x$ is simply the slope of the ray from the origin, horizontal $x=\\cos(90^\\circ)=0$ stands the ray straight up with infinite slope.",
        links: [
          {
            label: "Open Unit Circle & Wave Lab",
            description: "Sweep angles through 30°, 90° asymptote & Q3 225°",
            kind: "sandbox",
            action: { tab: "unit-circle-lab", unitCirclePreset: "quadrant_3_225" },
          },
        ],
      },
    ],
  },
  {
    id: "geo-ch4-waves",
    unitId: "geo4-trig-waves",
    chapterNum: 4,
    code: "Unit 4 · Circular Waves & Harmonics",
    title: "Unrolling Uniform Rotation Into Sine & Cosine Waves",
    subtitle: "Connecting Radius to Amplitude, Angular Speed ω to Frequency & 90° Quadrature Lead",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Every pure musical tone, AC voltage, and Fourier basis component is literally a point orbiting a circle viewed from the side!",
    keyTakeaway:
      "Graphing height $y = r\\sin(\\omega\\theta)$ alongside the unit wheel links wheel radius $r$ cleanly to wave amplitude, speed $\\omega$ to cycle count, and horizontal $x$ to a $90^\\circ$ leading cosine.",
    featuredDemoId: "geometry-unit-circle",
    featuredDemoLabel: "Unroll 2x Frequency Orbit Waves",
    labId: "geo-lab-4",
    labTitle: "Lab 4: Unrolling Circles Into Sine/Cosine Waves",
    sections: [
      {
        id: "geo-4-unroll",
        heading: "1. Radius R, Angular Rate ω & Arc Speed v = ωr",
        body: "Doubling $\\omega$ squeezes two full cycles into $0^\\circ\\text{–}360^\\circ$ without raising crest height, whereas doubling radius $r$ boosts both amplitude and arc length $s=r\\theta$.",
        links: [
          {
            label: "Pack 2x Cycles Into 360°",
            description: "Compare r=2.0 amplitude and 2x wave frequency live",
            kind: "sandbox",
            action: { tab: "unit-circle-lab", unitCirclePreset: "double_freq_wave" },
          },
        ],
      },
    ],
  },
  {
    id: "geo-ch5-conics",
    unitId: "geo5-conics-foci",
    chapterNum: 5,
    code: "Unit 5 · Conic Sections & Eccentricity",
    title: "One Polar Formula Unifying Circles, Ellipses, Parabolas & Hyperbolas",
    subtitle: "Sweeping Eccentricity e Across e = 1 Escape Velocity & Parabolic Focal Dishes",
    accent: "#f43f5e",
    readMinutes: 6,
    hook: "Why does a telescope mirror use a knife-edge e = 1.0 parabola while planets obey 0 < e < 1 ellipses and Voyager slingshots trace e > 1 hyperbolas?",
    keyTakeaway:
      "Every conic shares $r(\\theta) = \\frac{p}{1 + e\\cos\\theta}$: closed bound orbits hold $0 \\le e < 1$ between $r_{\\min}=\\frac{p}{1+e}$ and $r_{\\max}=\\frac{p}{1-e}$, opening to infinity at $e \\ge 1$.",
    featuredDemoId: "geometry-conics",
    featuredDemoLabel: "Sweep Eccentricity Across e = 1",
    labId: "geo-lab-5",
    labTitle: "Lab 5: Sweeping Eccentricity From Circles to Hyperbolas",
    sections: [
      {
        id: "geo-5-escape",
        heading: "1. The Knife-Edge Parabolic Escape Boundary",
        body: "As $e$ reaches $1.00$, the denominator $1 + e\\cos\\theta$ touches zero at $\\theta=180^\\circ$, turning a bound orbit into a reflective dish / zero-energy escape path.",
        links: [
          {
            label: "Launch Conic Sections & Orbits Lab",
            description: "Transition smoothly from e=0 circle to e=1.5 hyperbola",
            kind: "sandbox",
            action: { tab: "conics-lab", conicPreset: "kepler_ellipse" },
          },
        ],
      },
    ],
  },
  {
    id: "geo-ch6-spatial-3d",
    unitId: "geo6-spatial-3d",
    chapterNum: 6,
    code: "Unit 6 · 3D Scaling & Projection",
    title: "Galileo's Square–Cube Law (k² vs k³) & Rotating 3D Wireframes",
    subtitle: "Why Big Organisms Overheat Slowly, Giants Snap Bones & Cameras Use Sin/Cos Rotations",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "Stretch a 1x cube uniformly to 2x and its skin only 4x-grows while its weight jumps 8x—cutting its surface-to-volume cooling ratio cleanly in half!",
    keyTakeaway:
      "Scaling every linear dimension by $k$ multiplies area by $k^2$ and volume by $k^3$, causing $\\text{SA}/V \\propto 1/k$ decay—while orthographic yaw/pitch rotations flatten $(x,y,z)$ via Unit-Circle matrices.",
    featuredDemoId: "geometry-spatial",
    featuredDemoLabel: "Test Galileo's k² vs k³ Cube",
    labId: "geo-lab-6",
    labTitle: "Lab 6: 3D Square–Cube Scaling & Wireframe Projection",
    sections: [
      {
        id: "geo-6-square-cube",
        heading: "1. Area Growth k² vs Volume Explosion k³",
        body: "At $k=3$, a sphere expands radiating skin $9\\times$ while internal metabolic mass swells $27\\times$. Meanwhile, sequential yaw and pitch sin/cos matrices rotate any 3D wireframe onto flat screens.",
        links: [
          {
            label: "Open 3D Scaling & Projection Lab",
            description: "Rotate Cube, Sphere, Cone & Pyramid across scale k=0.5..4",
            kind: "sandbox",
            action: { tab: "spatial-lab", spatialPreset: "double_cube_8x_volume" },
          },
        ],
      },
    ],
  },
];
