import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { GenChemLabAction } from "../../core/types";

export const GENCHEM_CODEX_CHAPTERS: CodexChapter<GenChemLabAction>[] = [
  {
    id: "gc-ch-1",
    unitId: "gc-u1",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Atomic Shell Shields & Periodic Trends",
    subtitle: "Effective Nuclear Charge (Z_eff), Radii & Ionization Energy",
    accent: "#0ea5e9",
    readMinutes: 4,
    hook: "Atoms actually shrink as you walk left-to-right across a row of the Periodic Table—even though each neighbor carries an extra proton and electron.",
    keyTakeaway:
      "Valence electrons in the same shell barely shield each other from the nucleus. Adding protons raises effective nuclear pull (Z_eff), tightening the electron cloud, climbing ionization energy, and sharpening electronegativity toward Fluorine.",
    labId: "gc-lab-1",
    labTitle: "Lab 1: VSEPR Shapes & Polarity",
    featuredDemoId: "genchem-vsepr",
    featuredDemoLabel: "Bend Water vs Flatten CO₂",
    sections: [
      {
        id: "gc1-zeff",
        heading: "Why Adding Electrons Inside the Same Row Shrinks the Atom",
        body: `Think of inner electron shells as frosting glass shielding the core's positive glow. Moving from Lithium to Neon adds protons straight to the nucleus while placing extra electrons in the *same* outer shell—so the outer rim feels a much stronger inward tug ($Z_{eff} \\approx Z - S$).`,
        links: [
          {
            label: "Open Periodic Trends Atlas",
            description: "Compare atomic radius, ionization energy, and electronegativity.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "trends" },
          },
        ],
      },
      {
        id: "gc1-bonds",
        heading: "From Electronegativity Pull to Polar Bonds",
        body: `When Fluorine or Oxygen partners with Hydrogen or Carbon, unequal $Z_{eff}$ pulls shared electrons toward the greedier nucleus—sowing $\\delta^-$ and $\\delta^+$ bond dipoles that govern whether molecules boil early as gas or cling tightly as liquids.`,
        links: [
          {
            label: "Watch Animated Show Me: Shapes & Dipoles",
            description: "See H₂O lone pairs bend dipoles into a sticky polar magnet.",
            kind: "demo",
            demoId: "genchem-vsepr",
          },
          {
            label: "Inspect H₂O Polarity in Shape Studio",
            description: "Jump straight into VSEPR 3D geometry & lone-pair vectors.",
            kind: "sandbox",
            action: { tab: "shape-lab", vseprId: "h2o" },
          },
        ],
      },
      {
        id: "gc1-ie-jumps",
        heading: "Why Ionization Energy Spikes After Noble Gas Shells",
        body: `Peeling the first electron off Sodium ($3s^1$) takes barely $496\\text{ kJ/mol}$ because removing it drops down to Neon's cozy full core. Trying to yank a **second** electron jumps nearly $10\\times$ higher to $4,562\\text{ kJ/mol}$—a clear fingerprint of closed shell stability.`,
        callout: {
          kind: "analogy",
          title: "Peeling Loose Tape vs Lifting a Locked Lid",
          body: "Solitary valence electrons sit far outside a tightly paired inner octet; once those valence electrons leave, breaking into the core octet carries a massive energy toll.",
        },
      },
    ],
  },
  {
    id: "gc-ch-2",
    unitId: "gc-u2",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "VSEPR 3D Shapes & Lone-Pair Magic",
    subtitle: "Why Invisible Electron Clouds Sculpt Boiling Points",
    accent: "#06b6d4",
    readMinutes: 5,
    hook: "CO₂ weighs more than twice as much as water (44 vs 18 g/mol), yet CO₂ freezes into dry-ice gas at −78°C while water lingers happily as a cozy liquid past 100°C.",
    keyTakeaway:
      "Electron pairs—both shared bonds and unshared lone pairs—repel maximally in 3D space. Lone pairs occupy broader balloons than bonds, bending water to 104.5° so dipoles add cleanly while linear CO₂ and symmetric XeF₄ cancel dipoles to zero.",
    labId: "gc-lab-1",
    labTitle: "Lab 1: VSEPR 3D Geometry",
    featuredDemoId: "genchem-vsepr",
    featuredDemoLabel: "Compare H₂O vs CO₂",
    sections: [
      {
        id: "gc2-repel",
        heading: "Electron Geometry vs. Molecular Shape",
        body: `Count **all** dense electron regions around the central atom (bonds + lone pairs) to lock the underlying 3D scaffold—2 linear, 3 trigonal planar, 4 tetrahedral, 6 octahedral. Only the *atoms* give the visible molecular name, so tetrahedral scaffolds with 1 lone pair become **Trigonal Pyramidal** ($NH_3$, $107^\\circ$) and with 2 lone pairs become **Bent** ($H_2O$, $104.5^\\circ$).`,
        links: [
          {
            label: "Compare CH₄, NH₃, and H₂O Live",
            description: "Step from 0 to 1 to 2 lone pairs on a tetrahedral carbon/nitrogen/oxygen.",
            kind: "sandbox",
            action: { tab: "shape-lab", vseprId: "nh3" },
          },
          {
            label: "Open Guided Lab 1",
            description: "Follow step-by-step dipole symmetry checks.",
            kind: "lab",
            action: { tab: "labs", labId: "gc-lab-1" },
          },
        ],
      },
      {
        id: "gc2-cancel",
        heading: "Symmetric Lone-Pair Cancellation in XeF₄",
        body: `Presence of lone pairs does *not* automatically guarantee polarity! In square planar $XeF_4$, one lone pair points straight up and its twin points straight down—canceling vertically while all four fluorines cancel across a flat square.`,
        links: [
          {
            label: "Load Square Planar XeF₄",
            description: "See opposite lone pairs cancel cleanly to Nonpolar.",
            kind: "sandbox",
            action: { tab: "shape-lab", vseprId: "xef4" },
          },
          {
            label: "Check VSEPR Shape Reference Table",
            description: "Scan angles and polarities across 8 core geometries.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "vsepr" },
          },
        ],
      },
      {
        id: "gc2-dipole-props",
        heading: "How Molecular Shape Tunes Boiling Points & Solvents",
        body: `Because bent $H_2O$ concentrates negative charge on Oxygen and positive charge on Hydrogens, molecules lock into dense hydrogen-bond networks ($\\text{bp } 100^\\circ\\text{C}$). Meanwhile linear $CO_2$ has two strong $C=O$ dipoles pulling $180^\\circ$ apart—yielding zero net dipole and gas behavior at room temperature.`,
      },
    ],
  },
  {
    id: "gc-ch-3",
    unitId: "gc-u3",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Stoichiometry, Moles & Limiting Reactants",
    subtitle: "Why Exact Mole Counts Govern Every Reaction Yield",
    accent: "#10b981",
    readMinutes: 4,
    hook: "Baking 100 sandwiches stops immediately the moment your 12th slice of cheese runs out—even if you still own 5 loaves of bread.",
    keyTakeaway:
      "Grams measure weight, not reactive headcount. Convert every reagent into moles via molar mass, divide by its balanced coefficient, and spot the Limiting Reactant that caps theoretical yield cleanly.",
    labId: "gc-lab-5",
    labTitle: "Lab 5: Ideal Gas & Mole Accounting",
    sections: [
      {
        id: "gc3-moles",
        heading: "One Golden Conversion: Grams → Moles → Ratio",
        body: `Because hydrogen weighs 1 g/mol while oxygen weighs 16 g/mol, equal *weights* contain wildly mismatched molecule counts. Always convert grams → moles ($n = m / M$) before applying balanced stoichiometric ratios.`,
        links: [
          {
            label: "Practice Moles & Gas Drills",
            description: "Test stoichiometry & limiting-reactant questions in SRS.",
            kind: "refresh",
            action: { tab: "drills", unitId: "gc-u3" },
          },
        ],
      },
      {
        id: "gc3-ideal",
        heading: "Counting Invisible Gases With PV = nRT",
        body: `Even for invisible gases, ideal gas pressure × volume tracks exact mole count ($n = PV / RT$). At STP ($273.15\\text{ K}, 1\\text{ atm}$), one mole of almost any ideal gas fills **$22.4\\text{ L}$** regardless of molecular mass!

**Worked Kinetic Comparison (Helium vs. CO₂):** At $T = 300\\text{ K}$, Helium ($M = 4\\text{ g/mol}$) and $\\text{CO}_2$ ($M = 44\\text{ g/mol}$) carry identical average kinetic energy $\\frac{1}{2}mv^2$, so lighter Helium moves $\\sqrt{44/4} \\approx 3.32\\times$ faster ($v_{\\text{rms}} \\approx 1368\\text{ m/s}$ vs. $412\\text{ m/s}$)—exerting the **exact same wall pressure** per mole!`,
        links: [
          {
            label: "Launch Live Gas Laws Piston Toy",
            description: "Squeeze volume, crank T & swap Helium vs CO₂ wall speeds live.",
            kind: "sandbox",
            action: { tab: "gas-lab" },
          },
          {
            label: "Inspect Molar Volume on Phase Explorer",
            description: "Adjust T and P to see ideal molar volume scale live.",
            kind: "sandbox",
            action: { tab: "shape-lab", phasePreset: { substance: "co2", temp_c: 25, pressure_atm: 1 } },
          },
        ],
      },
      {
        id: "gc3-limiting",
        heading: "Finding Limiting Reactants & Percent Yield Without Guessing",
        body: `Divide each reactant's moles by its balanced stoichiometric coefficient: whichever gives the **smallest reaction equivalents** runs out first and caps maximum theoretical product. Real bench yields sit below 100% due to side reactions or transfer losses ($\\text{Percent Yield} = \\text{Actual} / \\text{Theoretical} \\times 100\\%$).

| Reactant Input | Molar Mass | Moles Available | Equiv. Batches (2H₂ + O₂ → 2H₂O) | Result |
| :--- | :---: | :---: | :---: | :--- |
| $10.0\\text{ g } H_2$ | 2.02 g/mol | 4.95 mol | 4.95 / 2 = 2.48 batches | **Huge Excess** |
| $10.0\\text{ g } O_2$ | 32.0 g/mol | 0.313 mol | 0.313 / 1 = 0.313 batches | **Limiting Reactant** (0.625 mol H₂O) |`,
      },
    ],
  },
  {
    id: "gc-ch-4",
    unitId: "gc-u4",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Phase Diagrams & Supercritical Fluids",
    subtitle: "Why Dry Ice Sublimes & How Decaf Coffee Skips Toxic Solvents",
    accent: "#6366f1",
    readMinutes: 5,
    hook: "Raise carbon dioxide past 31.1°C and 72.8 atm and the meniscus dividing boiling liquid from dense vapor simply vanishes into thin air.",
    keyTakeaway:
      "Matter states live on a 2D map of temperature and pressure. Below a substance's Triple Point pressure, heating crosses straight from Solid to Gas (sublimation). Beyond the Critical Point sits Supercritical Fluid—tunable solvent density with gas-like speed.",
    labId: "gc-lab-2",
    labTitle: "Lab 2: Phase Diagrams & Coffee",
    featuredDemoId: "genchem-vsepr",
    featuredDemoLabel: "Cross Into Supercritical CO₂",
    sections: [
      {
        id: "gc4-triple",
        heading: "Why Dry Ice Never Forms a Puddle at 1 atm",
        body: `CO₂'s triple point lies way up at **5.11 atm**. Down here at sea-level 1 atm, liquid CO₂ cannot exist stably—so solid dry ice warms directly into spooky swirling fog (sublimation).`,
        links: [
          {
            label: "Plot Dry Ice Sublimation (1 atm)",
            description: "Place CO₂ at −60°C, 1 atm and watch its phase boundary.",
            kind: "sandbox",
            action: { tab: "shape-lab", phasePreset: { substance: "co2", temp_c: -60, pressure_atm: 1 } },
          },
        ],
      },
      {
        id: "gc4-super",
        heading: "Supercritical CO₂: Caffeine Extraction Without Residue",
        body: `Above $31.1^\\circ\\text{C}$ and $72.8\\text{ atm}$, supercritical CO₂ threads tiny green coffee pores like a gas yet dissolves caffeine molecules like hexane—then depressurizes cleanly to leave pure flavor behind.`,
        links: [
          {
            label: "Enter Supercritical CO₂ Regime",
            description: "Lock 42°C & 85 atm to cross the Critical Point.",
            kind: "sandbox",
            action: { tab: "shape-lab", phasePreset: { substance: "co2", temp_c: 42, pressure_atm: 85 } },
          },
          {
            label: "Open Guided Lab 2",
            description: "Walk through dry ice, supercritical decaf, and pressure cookers.",
            kind: "lab",
            action: { tab: "labs", labId: "gc-lab-2" },
          },
        ],
      },
      {
        id: "gc4-water-slope",
        heading: "Why Water's Solid–Liquid Slope Tilts Backwards",
        body: `Unlike almost every other material on Earth, solid ice forms an open hexagonal lattice less dense than liquid water—so squeezing ice under high pressure actually melts it! That negative slope is why deep glacial ice flows and why high-pressure cookware cooks beans above $100^\\circ\\text{C}$.`,
      },
    ],
  },
  {
    id: "gc-ch-5",
    unitId: "gc-u5",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Thermodynamics & Le Chatelier's Principle",
    subtitle: "Pushing Reversible Gas Equilibria Toward Higher Yield",
    accent: "#f59e0b",
    readMinutes: 5,
    hook: "Chemical reactions rarely travel purely one-way to completion; at equilibrium forward and reverse speeds tie in a lively tug-of-war.",
    keyTakeaway:
      "Compare reaction quotient Q against equilibrium constant K: when Q < K reactions march forward. Only temperature shifts K itself—while squeezing pressure favors fewer gas moles and injecting fresh reactants nudges conversion right.",
    labId: "gc-lab-4",
    labTitle: "Lab 4: Pushing Haber Ammonia",
    featuredDemoId: "genchem-titration",
    featuredDemoLabel: "Squeeze Haber Synthesis",
    sections: [
      {
        id: "gc5-haber",
        heading: "4 Gas Molecules Squeezed Into 2 NH₃ Molecules",
        body: `In $N_2(g) + 3H_2(g) \\rightleftharpoons 2NH_3(g)$ ($\\Delta H = -92\\text{ kJ/mol}$), four gas moles collapse into just two! High pressure (200 atm) relieves crowding by leaning strongly right—while excessive heat backs away because synthesis releases heat.`,
        links: [
          {
            label: "Push Haber to 200 atm & 350°C",
            description: "Test high-pressure ammonia formation inside the Equilibrium Lab.",
            kind: "sandbox",
            action: { tab: "titration-lab", equilibPreset: { reaction_id: "haber", temp_c: 350, pressure_atm: 200, add_reactant: false } },
          },
          {
            label: "Open Guided Lab 4",
            description: "Explore exothermic cooling vs catalyst kinetics trade-offs.",
            kind: "lab",
            action: { tab: "labs", labId: "gc-lab-4" },
          },
        ],
      },
      {
        id: "gc5-qk",
        heading: "Using Q vs. K to Predict Direction Instantly",
        body: `Before a mixture settles, compute the exact same product-over-reactant ratio $Q$ using current pressures or molarities. If $Q < K$, too much reactant sits waiting and the reaction pushes forward; if $Q > K$, products overflow and shift backward until $Q = K$.`,
      },
      {
        id: "gc5-catalyst",
        heading: "Why Catalysts Speed Equilibrium Without Moving K",
        body: `Adding iron in Haber synthesis lowers activation hills symmetrically for both forward and reverse steps—reaching equilibrium hours faster at milder temperatures while leaving the final thermodynamic ratio $K_{eq}$ untouched.`,
        callout: {
          kind: "rule",
          title: "Thermodynamics vs. Kinetics Split",
          body: "Gibbs free energy and K tell you *where* equilibrium settles; catalysts and temperature control *how fast* you get there.",
        },
      },
    ],
  },
  {
    id: "gc-ch-6",
    unitId: "gc-u6",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Buffers, pKa & Acid–Base Titrations",
    subtitle: "Why Blood Ignores Acid Swings & How Indicators Catch Equivalence",
    accent: "#ec4899",
    readMinutes: 5,
    hook: "Adding just 1 drop of strong base to plain water shoots pH from 7 to 10—yet adding that same drop to a half-neutralized vinegar buffer barely moves pH by 0.05.",
    keyTakeaway:
      "At half-equivalence of a weak acid titration, equal concentrations of HA and A⁻ coexist, trapping pH at pKa with maximum buffering capacity. At full equivalence only weak base A⁻ remains, pushing weak-acid equivalence above pH 7.",
    labId: "gc-lab-3",
    labTitle: "Lab 3: Titration & Buffers",
    featuredDemoId: "genchem-titration",
    featuredDemoLabel: "Surf the Buffer Plateau",
    sections: [
      {
        id: "gc6-hh",
        heading: "Henderson–Hasselbalch: The pH = pKa Sweet Spot",
        body: `Follow $\\text{pH} = \\text{p}K_a + \\log([A^-]/[HA])$. Halfway to equivalence ($12.5\\text{ mL}$ on a $25\\text{ mL}$ endpoint), $[A^-] = [HA]$, so $\\log(1) = 0$ and $\\text{pH} = \\text{p}K_a = 4.76$!`,
        links: [
          {
            label: "Watch Animated Show Me: Buffer to Cliff",
            description: "See pH coast flat at 4.76 before snapping past 8.7 at equivalence.",
            kind: "demo",
            demoId: "genchem-titration",
          },
          {
            label: "Snap Acetic Acid to 12.5 mL NaOH",
            description: "Inspect the flat buffer region directly on the titration curve.",
            kind: "sandbox",
            action: { tab: "titration-lab", titrationPreset: { acid_id: "acetic", base_ml: 12.5, indicator_id: "universal" } },
          },
        ],
      },
      {
        id: "gc6-ind",
        heading: "Matching Indicator Color Shifts to Equivalence pH",
        body: `Weak acids yield conjugate weak base $A^-$ at exact equivalence, pushing endpoint pH near ~8.7—so phenolphthalein (turns pink past pH 8.2) nails acetic endpoints while bromothymol blue fits strong-acid HCl (pH 7.0).`,
        links: [
          {
            label: "Trigger Phenolphthalein Endpoint (25 mL)",
            description: "Watch the flask flash vibrant violet-pink at pH 8.72.",
            kind: "sandbox",
            action: { tab: "titration-lab", titrationPreset: { acid_id: "acetic", base_ml: 25, indicator_id: "phenolphthalein" } },
          },
          {
            label: "Open Acid–Base Quiz & Flashcards",
            description: "Lock buffer math and equivalence concepts into SM-2 memory.",
            kind: "refresh",
            action: { tab: "drills", unitId: "gc-u6" },
          },
        ],
      },
      {
        id: "gc6-capacity",
        heading: "Why Buffer Concentration Controls Endurance",
        body: `Two buffers at identical $[A^-]/[HA] = 1$ share the exact same starting $\\text{pH} = \\text{p}K_a$, yet a $0.50\\text{ M}$ buffer withstands $10\\times$ more added acid than a $0.05\\text{ M}$ buffer before collapsing off the flat plateau. Blood relies on high-capacity $H_2CO_3 / HCO_3^-$ pairing to guard pH $7.35\\text{–}7.45$.

**Worked Buffer Check:** Take $1.0\\text{ L}$ containing $0.10\\text{ mol}$ acetic acid ($\\text{p}K_a = 4.76$) + $0.10\\text{ mol}$ acetate. Adding $0.02\\text{ mol}$ strong $\\text{OH}^-$ shifts concentrations to $[A^-] = 0.12$ and $[HA] = 0.08$, yielding $\\text{pH} = 4.76 + \\log(0.12/0.08) = \\mathbf{4.94}$—barely $+0.18$ shift versus jumping past pH $12.3$ in unbuffered water!`,
      },
    ],
  },
];
