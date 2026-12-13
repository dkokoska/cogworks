import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { EmLabAction } from "../../core/types";

export const EM_CODEX_CHAPTERS: CodexChapter<EmLabAction>[] = [
  {
    id: "em-ch1-fields",
    unitId: "em1-electrostatics",
    chapterNum: 1,
    code: "Chapter 1 · Fields & Potential",
    title: "Coulomb Vector Fields, Dipoles & Voltage Elevation",
    subtitle: "Why Opposite Charges Attract Along Curves While Field Vectors Point Downhill −∇V",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "Can Electric Field E drop cleanly to ZERO while Electric Potential V stays strongly positive?",
    keyTakeaway:
      "Yes! Vector fields E add directionally (canceling halfway between +q and +q), whereas Voltage V is scalar energy-per-Coulomb adding algebraically.",
    featuredDemoId: "em-field",
    featuredDemoLabel: "Map 2D Dipoles Live",
    labId: "emlab-1-fields",
    labTitle: "Lab 1: 2D Electric Field Sandbox",
    sections: [
      {
        id: "em-1-coulomb",
        heading: "1. Inverse-Square Superposition & Equipotentials",
        body: "Faraday replaced mysterious action-at-a-distance with real physical **Electric Fields** filling every millimeter of space. Around an electric dipole (+q and -q), arrows emerge radially from positive sources and converge into negative sinks—always crossing constant-Voltage (**equipotential**) contours at clean right angles.",
        links: [
          {
            label: "Inspect Dipole vs Repulsion Dead Zones",
            description: "Toggle Dipole vs Like-Charge presets in the Electric Field Sandbox",
            kind: "sandbox",
            action: { tab: "field-lab", preset: "dipole" },
          },
        ],
      },
    ],
  },
  {
    id: "em-ch2-gauss",
    unitId: "em2-gauss-potential",
    chapterNum: 2,
    code: "Chapter 2 · Gauss & Shielding",
    title: "Gauss's Law Flux & Metal Faraday Cages",
    subtitle: "Why Closed Surface Flux Counts Strictly Enclosed Charge Q_enc / ε₀",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "Double the radius of an imaginary balloon around an electron: field weakens 4×, area grows 4×—and total flux stays rock steady.",
    keyTakeaway:
      "Gauss's Law converts 3D integrals into topology: flux counts how many field arrows punch through ANY closed shell, guaranteeing zero static field inside metal Faraday cages.",
    featuredDemoId: "em-field",
    featuredDemoLabel: "Check Net Gauss Flux",
    labId: "emlab-2-gauss",
    labTitle: "Lab 2: Gauss Shielding",
    sections: [
      {
        id: "em-2-cage",
        heading: "1. Why Conductors Force Interior E = 0",
        body: "When an external storm hits a car or microwave mesh, mobile metal electrons shift instantaneously across the skin until their opposing electric field cancels the outside pull inside the cavity down to **E = 0**.",
      },
    ],
  },
  {
    id: "em-ch3-circuits",
    unitId: "em3-circuits-rc",
    chapterNum: 3,
    code: "Chapter 3 · Circuits, RC & RLC",
    title: "Kirchhoff Loops, RC Timing Clocks & RLC Resonance",
    subtitle: "Why Parallel Outlets Drop R_eq, Why τ = RC Caps Exponential Charging & Radio Tuning f₀",
    accent: "#10b981",
    readMinutes: 6,
    hook: "How does a simple pair of coil and capacitor plates isolate a single 99.5 MHz FM station out of millions of competing waves?",
    keyTakeaway:
      "Capacitors resist sudden voltage flips (settling exponentially with τ = RC), inductors resist sudden current flips, and at resonance f₀ = 1/(2π√LC) their two opposing phase shifts cancel identically.",
    featuredDemoId: "em-circuit",
    featuredDemoLabel: "Tune RC & RLC Curves",
    labId: "emlab-3-circuits",
    labTitle: "Lab 3: RC & RLC Bench",
    sections: [
      {
        id: "em-3-rc",
        heading: "1. RC Timing & Inductive-Capacitive Phase Cancellation",
        body: "Every 1 τ = R·C seconds, a charging capacitor closes **63.2%** of its remaining gap toward battery voltage. Under AC sine waves, inductors lag current by 90° while capacitors lead by 90°—canceling at f₀.",
        links: [
          {
            label: "Plot RC Exponentials & RLC f₀ Live",
            description: "Adjust R, L, C and driving frequency in Circuits & Faraday Lab",
            kind: "sandbox",
            action: { tab: "circuit-lab", circuitMode: "circuit_rc" },
          },
        ],
      },
    ],
  },
  {
    id: "em-ch4-faraday",
    unitId: "em4-magnetism-faraday",
    chapterNum: 4,
    code: "Chapter 4 · Magnetism & Faraday",
    title: "Lorentz Force, Faraday's AC Law & Lenz Braking",
    subtitle: "Why Moving Charges Twist Perpendicular & Why Generator EMF Peaks at Zero Flux",
    accent: "#818cf8",
    readMinutes: 6,
    hook: "When a spinning wind turbine loop passes straight through maximum magnetic flux, why does generated voltage momentarily hit ZERO?",
    keyTakeaway:
      "Faraday's Law EMF = −dΦ_B/dt responds strictly to the RATE OF CHANGE of flux—zero at cosine flux peaks, surging brightest where flux crosses zero steepest.",
    featuredDemoId: "em-circuit",
    featuredDemoLabel: "Spin AC Generator Coil",
    labId: "emlab-4-faraday",
    labTitle: "Lab 4: Faraday AC Waveforms",
    sections: [
      {
        id: "em-4-lenz",
        heading: "1. Lenz's Sign & Conservation of Energy",
        body: "Whenever you draw grid megawatts through a copper generator coil, induced currents create opposing magnetic drag pushing back against the spinning blades—forcing conservation of energy.",
      },
    ],
  },
  {
    id: "em-ch5-maxwell",
    unitId: "em5-maxwell-waves",
    chapterNum: 5,
    code: "Chapter 5 · Maxwell & Light",
    title: "Maxwell's Displacement Current & Electromagnetic Light",
    subtitle: "How Plugging a Symmetry Gap Inside Empty Capacitors Derived Light Speed c",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "Without touching a single telescope, Maxwell plugged two tabletop constants (ε₀ and μ₀) into a wave formula and out popped the exact speed of light.",
    keyTakeaway:
      "Changing electric flux acts cleanly as displacement current in vacuum, weaving perpendicular E and B ripples forward forever at c = 1/√(μ₀ε₀).",
    featuredDemoId: "em-optics",
    featuredDemoLabel: "Test n = c / v Refraction",
    labId: "emlab-5-maxwell",
    labTitle: "Lab 5: Maxwell & Wave Speed",
    sections: [
      {
        id: "em-5-sym",
        heading: "1. Self-Bootstrapping E and B Waves",
        body: "Because changing **B** curls **E** (Faraday) and changing **E** curls **B** (Maxwell–Ampère), electromagnetic light carries itself infinitely across vacuum without needing an ethereal medium.",
      },
    ],
  },
  {
    id: "em-ch6-optics",
    unitId: "em6-optics",
    chapterNum: 6,
    code: "Chapter 6 · Ray & Wave Optics",
    title: "Fiber-Optic TIR, Lens Image Flips & Anti-Glare Coatings",
    subtitle: "From Snell's Law Refraction & Thin Lenses to Nanometer Thin-Film Cancellation",
    accent: "#ec4899",
    readMinutes: 7,
    hook: "How do glass fiber cables bend lasers smoothly under oceans while coated eyeglasses erase reflections completely?",
    keyTakeaway:
      "Both rely on optical phase & Snell boundaries: exceeding critical angle traps 100% of light inside fibers (TIR), whereas quarter-wave nanometer films cancel reflections 180° out of phase.",
    featuredDemoId: "em-optics",
    featuredDemoLabel: "Run Snell, Lens & Film Bench",
    labId: "emlab-6-optics",
    labTitle: "Lab 6: Ray & Wave Optics Bench",
    sections: [
      {
        id: "em-6-bench",
        heading: "1. Ray Trapping vs Destructive Cancellation",
        body: "When light exits dense glass (n₁ = 1.50) toward air (n₂ = 1.00) past critical angle **~41.8°**, refraction vanishes completely into lossless Total Internal Reflection.",
        links: [
          {
            label: "Trigger TIR & Test Thin Lenses",
            description: "Sweep incident angle & move objects inside focal length f",
            kind: "sandbox",
            action: { tab: "optics-lab", opticsMode: "snell" },
          },
        ],
      },
    ],
  },
];
