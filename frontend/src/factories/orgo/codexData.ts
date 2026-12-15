import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { OrgoLabAction } from "../../core/types";

export const ORGO_CODEX_CHAPTERS: CodexChapter<OrgoLabAction>[] = [
  {
    id: "orgo-ch-1",
    unitId: "u1-structure",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Electrons, Shapes & Why Acids Let Go",
    subtitle: "Hybridization, HOMO→LUMO Flow & the ARIO Ladder",
    accent: "#10b981",
    readMinutes: 4,
    hook: "Why ordinary vinegar (acetic acid) lets go of protons 10 trillion times more willingly than rubbing alcohol—even though both end in an O–H group.",
    keyTakeaway:
      "Organic chemistry isn't 500 disconnected reactions—almost everything boils down to electron-rich pockets (nucleophiles / bases) reaching toward electron-hungry sites (electrophiles / acidic protons), governed by 3D hybridization geometry and how well the leftover negative charge spreads out (ARIO).",
    labId: "lab-1-ario",
    labTitle: "Lab 1: Acid-Base & ARIO",
    sections: [
      {
        id: "ch1-geom",
        heading: "Carbon's 3D Geometry: How Orbitals Dictate Shape",
        body: `Atoms don't attach like flat Tinkertoys on paper—their outer electron clouds push apart into predictable 3D shapes:

| Hybridization | Bond Regions | Bond Angle | Shape | Everyday Clue |
|---|---|---|---|---|
| **sp³** | 4 single σ bonds | **109.5°** | Tetrahedral | Flexible, non-flat rings & chains |
| **sp²** | 3 regions + 1 π bond | **120°** | Trigonal planar | Flat double bonds & carbonyls ($C=O$) |
| **sp** | 2 regions + 2 π bonds | **180°** | Linear | Tight triple bonds; holds electrons close |

Notice the trend in **s-character**: an **sp** orbital is 50% round *s* (hugged tightly near the positive nucleus), while **sp³** is only 25% *s*. That simple geometric fact explains why terminal alkynes ($HC\\equiv CH$, $pK_a \\approx 25$) are dramatically more acidic than alkanes ($pK_a \\approx 50$).`,
        callout: {
          kind: "analogy",
          title: "Crowded Balloons Tied Together",
          body: "Tie 4 round balloons at one knot and they naturally flare into a 109.5° tetrahedron. Tie 3 and they flatten to 120°; tie 2 and they point straight opposite at 180°.",
        },
        links: [
          {
            label: "Guided Lab 1: ARIO & Charge Stability",
            description: "Walk step-by-step through hybridization and conjugate base ranking.",
            kind: "lab",
            action: { tab: "labs", labId: "lab-1-ario" },
          },
          {
            label: "Open pKa & ARIO Reference Ladder",
            description: "Compare real functional-group pKa steps from HCl (-7) up to alkanes (50).",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "pka" },
          },
        ],
      },
      {
        id: "ch1-flow",
        heading: "Where Electrons Flow (and Curved Arrows Always Start)",
        body: `Think of every organic reaction as a conversation between two partners:
1. **Electron Source (Nucleophile / Base / HOMO):** Holds a high-energy lone pair or loosely bound $\\pi$ bond ready to share.
2. **Electron Sink (Electrophile / Acid / LUMO):** Bears a partial positive charge ($\\delta^+$) or an empty antibonding orbital ready to accept electrons.

Every curved arrow has **one ironclad rule**: it starts at the electrons (tail) and points to the nucleus or bond forming site (head)—never the other way around.`,
        callout: {
          kind: "myth",
          title: "Pluses Don't Move—Electrons Do",
          body: "Positively charged protons ($H^+$) or carbocations look active on paper, but chemistry moves when negatively charged electron pairs reach out to grab them.",
        },
      },
      {
        id: "ch1-ario",
        heading: "The ARIO Shortcut: Predicting Acid Strength Without Memorizing",
        body: `An acid HA only gives up $H^+$ easily if the leftover conjugate base $A^-$ feels comfortable carrying the negative charge. Check four questions in strict priority order:

- **A — Atom:** Which atom holds the charge? Across a row, electronegativity wins ($O^- > N^- > C^-$); down a column, giant atomic radius dilutes charge ($I^- > Br^- > Cl^- > F^-$).
- **R — Resonance:** Can the lone pair smear across 2+ atoms? Acetate shares negative charge equally over **two oxygens**, dropping $pK_a$ from ethanol's $16$ down to $4.76$.
- **I — Induction:** Do nearby electronegative halogens pull electron density away through $\\sigma$ bonds? Swapping three $H$'s on acetic acid for three fluorines (TFA) crashes $pK_a$ to $0.2$.
- **O — Orbital:** Closer to the nucleus ($sp > sp^2 > sp^3$) means tighter, happier stabilization.`,
        links: [
          {
            label: "Inspect Acetic Acid in RDKit 2D",
            description: "See the exact carboxylic acid motif whose resonance stabilizes acetate.",
            kind: "sandbox",
            action: { tab: "reaction-lab", subtab: "simulator", smiles: "CC(=O)O" },
          },
          {
            label: "Compare Trifluoroacetic Acid (TFA)",
            description: "Inspect how three inductive fluorines tug negative charge and boost acidity.",
            kind: "sandbox",
            action: { tab: "reaction-lab", subtab: "simulator", smiles: "FC(F)(F)C(=O)O" },
          },
        ],
      },
    ],
  },

  {
    id: "orgo-ch-2",
    unitId: "u2-stereo",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Mirror-Image Molecules & 3D Handedness",
    subtitle: "Chirality, (R)/(S) Configurations & Cyclohexane Chair Flips",
    accent: "#06b6d4",
    readMinutes: 4,
    hook: "Spearmint chewing gum and rye bread (caraway) owe their unmistakable scents to two molecules with identical atoms—one is simply the left-handed mirror twin of the other.",
    keyTakeaway:
      "Life's proteins and smell receptors are chiral 3D gloves, so mirror-image enantiomers often smell, taste, and behave like completely different drugs inside the body. Counting priorities in 3D (R/S) and spotting crowded axial vs roomy equatorial chair seats lets you predict shape-driven reactivity.",
    labId: "lab-2-stereo",
    labTitle: "Lab 2: Seeing 3D Chirality",
    sections: [
      {
        id: "ch2-chirality",
        heading: "Why Left Hand Doesn't Fit a Right Glove",
        body: `Hold your hands palms-up: they share the exact same parts connected in the exact same order, yet no twist in space makes your left hand match your right glove.

Any carbon bonded to **four distinct groups** is a **stereocenter** (chiral center). Its mirror image—called an **enantiomer**—shares the exact same boiling point, density, and formula, yet interacts oppositely with polarized light and chiral biological receptors like enzymes.`,
        callout: {
          kind: "analogy",
          title: "The Handshake Test",
          body: "Your bare right hand doesn't care whether it touches a flat ball (achiral). Shake hands with a right-handed partner vs a left-handed partner (chiral), and the interaction feels completely different.",
        },
        links: [
          {
            label: "Inspect (S)-Ibuprofen in RDKit",
            description: "Only the (S) mirror isomer blocks pain enzymes cleanly in real medicine.",
            kind: "sandbox",
            action: { tab: "reaction-lab", subtab: "simulator", smiles: "CC(C)Cc1ccc(cc1)[C@@H](C)C(=O)O" },
          },
          {
            label: "Inspect (-)-Menthol's Three Stereocenters",
            description: "Examine cooling menthol with three crisp 3D chiral centers.",
            kind: "sandbox",
            action: { tab: "reaction-lab", subtab: "simulator", smiles: "CC(C)[C@@H]1CC[C@@H](C)C[C@H]1O" },
          },
        ],
      },
      {
        id: "ch2-rs",
        heading: "Steering Wheel Shortcut for (R) and (S)",
        body: `Chemists name 3D handedness unambiguously with the **Cahn–Ingold–Prelog (CIP)** steering-wheel rule:
1. Rank the 4 attached atoms by **atomic number** ($I > Br > Cl > S > F > O > N > C > H$). Break ties by stepping outward along the heaviest branch.
2. Put the lowest-priority group (#4, usually $H$) **pointing away from you** (on a dashed wedge).
3. Trace $1 \\rightarrow 2 \\rightarrow 3$: **Clockwise = (R)**, **Counterclockwise = (S)**.
4. *Neat trick:* If #4 is pointing straight at you (bold wedge), read $1 \\rightarrow 2 \\rightarrow 3$ and simply flip the result!`,
        links: [
          {
            label: "Open Guided Lab 2: 3D Chirality & R/S",
            description: "Practice dissecting real stereocenters step-by-step.",
            kind: "lab",
            action: { tab: "labs", labId: "lab-2-stereo" },
          },
        ],
      },
      {
        id: "ch2-chairs",
        heading: "Chair Flips: Why Big Groups Pick Equatorial Room",
        body: `Six-membered carbon rings don't stay flat hexagons—a flat hexagon strains every bond angle to 120° and clashes neighboring hydrogens. Instead, cyclohexane folds into a relaxed **chair**:
- **Axial bonds** point straight up/down parallel to the ring's axis—squeezed closely past two same-side neighbors (**1,3-diaxial clash**).
- **Equatorial bonds** angle outward around the ring's belt with wide-open breathing room.

During a rapid **ring flip**, every axial seat becomes equatorial and vice versa, so giant groups like *tert*-butyl lock overwhelmingly into the equatorial seat.`,
        callout: {
          kind: "rule",
          title: "Ring Flip Never Flips Up vs Down",
          body: "An 'up' substituent stays 'up' during a chair flip—it only changes from up-axial to up-equatorial!",
        },
        links: [
          {
            label: "Quick Refresh: Stereochemistry Unit",
            description: "Test yourself with 4 optional flashcard prompts on chirality & chairs.",
            kind: "refresh",
            action: { tab: "drills", unitId: "u2-stereo" },
          },
        ],
      },
    ],
  },

  {
    id: "orgo-ch-3",
    unitId: "u3-subst-elim",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Substitution vs. Elimination: Molecular Chess",
    subtitle: "Cracking SN2, SN1, E2 & E1 Competition Live",
    accent: "#f59e0b",
    readMinutes: 5,
    hook: "Keep the exact same starting molecule and swap just one thing—temperature, solvent, or reagent shape—and the product flips completely from a swapped group to a double bond.",
    keyTakeaway:
      "SN2, SN1, E2, and E1 aren't random letters to memorize—they're a 3-question contest between crowding around carbon (1° vs 3°), whether the attacking reagent acts like a focused spear (strong nucleophile) or a clumsy proton grabber (strong bulky base), and whether solvent coddles leaving ions.",
    labId: "lab-3-sne",
    labTitle: "Lab 3: SN2 / SN1 / E2 / E1 Matrix",
    featuredDemoId: "orgo-sn2",
    featuredDemoLabel: "Watch SN2 Flip Live",
    sections: [
      {
        id: "ch3-sn2",
        heading: "SN2: The Concerted Backside Umbrella Flip",
        body: `In **SN2** (*Substitution, Nucleophilic, Bimolecular*), bond breaking and bond making happen in **one synchronized beat**:

$$\\text{Rate} = k[\\text{Substrate}][\\text{Nucleophile}]$$

Because the incoming nucleophile attacks at **180° opposite** the leaving group, it sweeps through a brief flat 5-coordinate transition state and pops the three remaining bonds inverted—like an umbrella blown inside-out (**Walden Inversion**).
- **Loves:** Uncrowded methyl / $1^\\circ$ carbons and **polar aprotic** solvents (DMSO, acetone) that leave the nucleophile naked and fast.
- **Blocked by:** $3^\\circ$ carbons (too cramped at the back door!).`,
        links: [
          {
            label: "Watch Animated Show Me: SN2 Backside Attack",
            description: "Step through the 180° trajectory, flat transition state, and Walden inversion live.",
            kind: "demo",
            demoId: "orgo-sn2",
          },
          {
            label: "Inspect Guided Lab 3: SN/E Matrix",
            description: "Test every combination of substrate, nucleophile, solvent, and heat.",
            kind: "lab",
            action: { tab: "labs", labId: "lab-3-sne" },
          },
        ],
      },
      {
        id: "ch3-sn1",
        heading: "SN1: Taking the Flat Carbocation Detour",
        body: `When a carbon is heavily crowded ($3^\\circ$), no nucleophile can squeeze into the backside. Instead, if the leaving group leaves on its own first (slow step!), it forms a **flat trigonal planar carbocation** intermediate:

$$\\text{Rate} = k[\\text{Substrate}]$$

Now the nucleophile can attack the flat empty p-orbital from **either top or bottom** with equal odds—scrambling a single chiral starting material into a **50/50 racemic mixture**!`,
        callout: {
          kind: "rule",
          title: "Polar Protic Solvents Rescue SN1",
          body: "Water and alcohols wrap hydrogen bonds around departing halides (and solvate cations), stabilizing the charge breakup needed for step 1.",
        },
        links: [
          {
            label: "Step Through SN1 Solvolysis Mechanism",
            description: "See the two-peak energy profile with the carbocation valley in the middle.",
            kind: "sandbox",
            action: { tab: "reaction-lab", subtab: "mechanisms", mechanismId: "sn1-carbocation" },
          },
        ],
      },
      {
        id: "ch3-e2",
        heading: "E2 vs. E1: Snatching a Neighbor Proton Instead",
        body: `If an approaching reagent is **too bulky** (like $KOtBu$) or the carbon center is $3^\\circ$, hitting the crowded inner carbon gets tough. Instead, the reagent acts as a **base**: it plucks an exposed outer $\\beta$-hydrogen right off the surface, snapping a **double bond ($C=C$)** into place!
- **E2 Geometry Rule:** The leaving group and grabbed $\\beta$-H must sit **anti-periplanar (180° apart)** so breaking orbitals align directly into the new $\\pi$ bond.
- **Heat Trick:** High temperature boosts entropy ($\\Delta G = \\Delta H - T\\Delta S$), tipping elimination (2 pieces $\\rightarrow$ 3 pieces) ahead of substitution!`,
        links: [
          {
            label: "Step Through E2 Anti-Periplanar Elimination",
            description: "Watch the proton pull, π bond snap shut, and leaving group exit in one beat.",
            kind: "sandbox",
            action: { tab: "reaction-lab", subtab: "mechanisms", mechanismId: "e2-anti" },
          },
          {
            label: "Launch Bulky Base + Heat Simulator",
            description: "Load KOtBu + Heat on a 2° carbon and watch E2 win instantly.",
            kind: "sandbox",
            action: {
              tab: "reaction-lab",
              subtab: "simulator",
              snePreset: {
                substrate: "secondary",
                reagent: "strong_base_bulky",
                solvent: "aprotic",
                temperature: "heat",
              },
            },
          },
        ],
      },
    ],
  },

  {
    id: "orgo-ch-4",
    unitId: "u4-alkenes",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Double Bonds as Electron Springs",
    subtitle: "Markovnikov Selectivity, Anti-Markovnikov Boron & Cyclic Rings",
    accent: "#8b5cf6",
    readMinutes: 4,
    hook: "A simple carbon–carbon double bond lets chemists choose *which* carbon gets an OH group—same starting alkene, two completely opposite products depending on the reagent.",
    keyTakeaway:
      "The exposed π cloud above and below a double bond acts as a ready nucleophile. Follow where the positive charge stabilizes best (Markovnikov), use steric crowding + concerted boron syn addition to flip regioselectivity (Hydroboration), or trap a symmetric bridged ring (Bromonium) to force strict anti geometry.",
    labId: "lab-4-alkenes",
    labTitle: "Lab 4: Alkene Selectivity",
    sections: [
      {
        id: "ch4-mark",
        heading: "Markovnikov's Rule: Why Charge Picks the More Crowded Carbon",
        body: `When an unsymmetrical alkene grabs $H^+$ from $HBr$, it has two choices for which carbon gets the hydrogen—meaning the *other* carbon becomes a positively charged carbocation.

Neighboring alkyl chains share comforting electron density (**hyperconjugation** + **induction**), so stability always follows:

$$3^\\circ > 2^\\circ \\gg 1^\\circ$$

The alkene protonates specifically to park $+1$ charge on the **more substituted carbon**—and $Br^-$ captures that spot right afterward (**Markovnikov addition**).`,
        links: [
          {
            label: "Animate Markovnikov HBr Addition",
            description: "Follow both curved arrows and inspect the carbocation energy hill.",
            kind: "sandbox",
            action: { tab: "reaction-lab", subtab: "mechanisms", mechanismId: "hbr-markovnikov" },
          },
        ],
      },
      {
        id: "ch4-hydrob",
        heading: "Flipping the Script: Hydroboration–Oxidation",
        body: `What if you actually *want* the $-OH$ on the **less crowded carbon**? Run **Hydroboration–Oxidation** ($BH_3 \\cdot THF$, then $H_2O_2, NaOH$):
- Boron carries partial positive character ($B^{\\delta+}$) while hydrogen pulls electrons ($H^{\\delta-}$)—exact opposite polarity of $H-Br$!
- Boron approaches the **less hindered** end while $H$ transfers to the more crowded end **simultaneously on the same face (Syn addition)**.
- Oxidation swaps $B$ for $OH$ with zero rearrangement and complete retention of 3D geometry.`,
        callout: {
          kind: "analogy",
          title: "Docking a Wide Delivery Van",
          body: "Giant $BH_3$ avoids the tight, crowded interior alley and parks at the roomy curb carbon every single time.",
        },
        links: [
          {
            label: "Step Hydroboration–Oxidation Live",
            description: "Trace the 4-membered concerted transition state and syn stereochemistry.",
            kind: "sandbox",
            action: { tab: "reaction-lab", subtab: "mechanisms", mechanismId: "hydroboration-oxidation" },
          },
        ],
      },
      {
        id: "ch4-brom",
        heading: "Bridged Rings: Guaranteeing Opposite-Side (Anti) Addition",
        body: `Treat cyclopentene with $Br_2$ and you don't get a flat open carbocation—bromine donates a lone pair right back to form a locked 3-membered **bridged bromonium ion**.

That charged bridge blocks the top face like an umbrella, forcing the second $Br^-$ nucleophile to attack strictly from the **bottom (anti addition)**—producing purely *trans*-1,2-dibromocyclopentane with zero *cis* product!`,
        links: [
          {
            label: "Open Guided Lab 4: Alkene Selectivity",
            description: "Compare open carbocations, concerted syn rings, and anti bromoniums.",
            kind: "lab",
            action: { tab: "labs", labId: "lab-4-alkenes" },
          },
          {
            label: "Quick Refresh: Alkene Unit",
            description: "Practice selectivity rules with optional recall cards.",
            kind: "refresh",
            action: { tab: "drills", unitId: "u4-alkenes" },
          },
        ],
      },
    ],
  },

  {
    id: "orgo-ch-5",
    unitId: "u5-carbonyls",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Carbonyls: Building Real Carbon Skeletons",
    subtitle: "Nucleophilic Addition, Grignards & Acyl Leaving-Group Ladders",
    accent: "#ec4899",
    readMinutes: 4,
    hook: "From aspirin and perfumes to complex medicines, almost every carbon-skeleton assembly in chemistry runs through one remarkably versatile bond: the C=O carbonyl.",
    keyTakeaway:
      "Oxygen pulls electron density upward out of C=O, turning carbonyl carbon into a crisp electrophilic target while α-hydrogens next door unlock carbon nucleophiles (enolates). Whether a carbonyl settles for a simple addition (aldehydes/ketones) or reforms C=O by kicking out a leaving group (esters/acid chlorides) comes down to one single question: is there a decent leaving group attached?",
    labId: "lab-5-carbonyls",
    labTitle: "Lab 5: Carbonyls & Grignard Synthesis",
    sections: [
      {
        id: "ch5-split",
        heading: "The Great Carbonyl Split: Addition vs. Acyl Substitution",
        body: `All carbonyl reactions follow two clean forks based on what hangs off $C=O$:
1. **No Leaving Group (Aldehydes & Ketones):** Neither $H^-$ nor alkyl $R^-$ can leave on its own. Once a nucleophile attacks and pushes $\\pi$ electrons onto oxygen, the reaction finishes with protonation to an **alcohol** (**Nucleophilic Addition**).
2. **With a Leaving Group (Acid Chlorides, Esters, Amides):** As the tetrahedral intermediate collapses back to reform the strong $C=O$ double bond, it boots out the weakest base—swapping acyl groups cleanly (**Nucleophilic Acyl Substitution**).`,
        callout: {
          kind: "rule",
          title: "Never Kick Out H⁻ or R⁻!",
          body: "Hydride and carbanions are far too basic to act as leaving groups—collapse of a tetrahedral intermediate only ejects stabilized bases like Cl⁻, RO⁻, or water.",
        },
        links: [
          {
            label: "Check Carbonyl & Acyl Ladder in Atlas",
            description: "See the full reactivity ranking from explosive acid chlorides down to tough amides.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "carbonyls" },
          },
        ],
      },
      {
        id: "ch5-grignard",
        heading: "Grignard Reagents: Turning Carbon Into a Bold Nucleophile",
        body: `Inserting magnesium metal into a $C-Br$ bond flips carbon's polarity cleanly (**Umpolung**): magnesium pushes electrons onto carbon ($R^{\\delta-}-MgBr$), creating a ferocious carbanion nucleophile!

Attack a ketone or aldehyde with $R-MgBr$ and you weld a brand-new **$C-C$ single bond**—the core move behind multi-step organic synthesis. Just keep water and $O-H$ protons far away, or the Grignard immediately burns out as an acid–base quencher.`,
        links: [
          {
            label: "Step Grignard C–C Addition Live",
            description: "Watch nucleophilic addition build a 3° alcohol with energy curves.",
            kind: "sandbox",
            action: { tab: "reaction-lab", subtab: "mechanisms", mechanismId: "grignard-ketone" },
          },
          {
            label: "Step Fischer Esterification",
            description: "Follow acid-catalyzed tetrahedral addition + collapse to forge fruity esters.",
            kind: "sandbox",
            action: { tab: "reaction-lab", subtab: "mechanisms", mechanismId: "fischer-esterification" },
          },
        ],
      },
      {
        id: "ch5-enol",
        heading: "Everyday Carbonyls & α-Enolate Chemistry",
        body: `Because an oxygen pulls electrons nearby, hydrogens on the carbon right next door (**$\\alpha$-protons**) are unusually acidic ($pK_a \\approx 19$ for ketones) since resonance stabilizes the **enolate** across carbon and oxygen.

That lets one carbonyl molecule reach out and bond to another (**Aldol reaction**), weaving pharmaceutical rings and biological sugars without exotic metals.`,
        links: [
          {
            label: "Inspect Aspirin's Ester & Acid Groups in RDKit",
            description: "See both a carboxylic acid and phenolic ester side-by-side.",
            kind: "sandbox",
            action: { tab: "reaction-lab", subtab: "simulator", smiles: "CC(=O)Oc1ccccc1C(=O)O" },
          },
          {
            label: "Open Guided Lab 5: Carbonyl Reactivity",
            description: "Practice predicting addition vs substitution pathways.",
            kind: "lab",
            action: { tab: "labs", labId: "lab-5-carbonyls" },
          },
        ],
      },
    ],
  },

  {
    id: "orgo-ch-6",
    unitId: "u6-aromatic-spec",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Aromatic Rings & Decoding Light Spectra",
    subtitle: "Benzene Stability, EAS Directing & IR / ¹H NMR Sleuthing",
    accent: "#14b8a6",
    readMinutes: 5,
    hook: "Molecules are billions of times smaller than a grain of sand, yet shining infrared and radio waves on a tiny drop reveals the exact bond types and neighboring atoms inside.",
    keyTakeaway:
      "Aromatic rings share 6 cyclic π electrons so happily that they refuse additions that break the ring—restoring aromaticity in Electrophilic Aromatic Substitution (EAS). To verify what we actually made without looking, IHD counts rings/double bonds, IR listens for vibrating bonds (like O–H and C=O), and ¹H NMR counts neighboring protons via magnetic splitting.",
    labId: "lab-6-spec",
    labTitle: "Lab 6: Unknown Structure Solving",
    featuredDemoId: "orgo-spec",
    featuredDemoLabel: "Watch Spectrum Sleuthing",
    sections: [
      {
        id: "ch6-eas",
        heading: "Why Benzene Refuses to Break Its Ring (EAS)",
        body: `Add $Br_2$ to an ordinary alkene and it snaps open in seconds. Benzene ($C_6H_6$), though, guards **~36 kcal/mol** of continuous cyclic resonance stabilization (**Hückel's rule: $4n+2$ planar conjugated $\\pi$ electrons**).

So in **Electrophilic Aromatic Substitution (EAS)**, benzene temporarily lends a $\\pi$ bond to grab $Br^+$, then immediately drops a proton to **snap aromaticity right back intact**—substituting $-H$ for $-Br$. Donor groups like $-OCH_3$ pump density specifically to the **ortho** and **para** positions!`,
        links: [
          {
            label: "Step EAS Bromination of Anisole Live",
            description: "Watch methoxy lone pairs supercharge ortho/para substitution.",
            kind: "sandbox",
            action: { tab: "reaction-lab", subtab: "mechanisms", mechanismId: "eas-bromination-anisole" },
          },
        ],
      },
      {
        id: "ch6-ir",
        heading: "IR Light: Listening to Vibrating Molecular Springs",
        body: `Chemical bonds aren't rigid sticks—they vibrate like tiny springs tuned by bond stiffness and atom mass. Shining **infrared (IR)** light makes specific bonds absorb exact frequencies:
- **~3350 cm⁻¹ (broad smooth U-trough):** Hydrogen-bonded **alcohol $O-H$**
- **~1715–1740 cm⁻¹ (razor-sharp deep spike):** Polarized **carbonyl $C=O$**
- **~2500–3300 cm⁻¹ (huge hairy beard):** Carboxylic acid $O-H$ + $C-H$ overlap`,
        callout: {
          kind: "analogy",
          title: "Guitar Strings of Different Tension",
          body: "Tight triple bonds ($C\\equiv C$, $C\\equiv N$) ring at high wavenumber notes (~2200 cm⁻¹); hefty $C=O$ springs sing powerfully around ~1720 cm⁻¹.",
        },
        links: [
          {
            label: "Open IR & NMR Band Reference Atlas",
            description: "Keep the complete diagnostic wavenumber & chemical shift table handy.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "spec" },
          },
        ],
      },
      {
        id: "ch6-nmr",
        heading: "¹H NMR: Reading Atomic Neighbors Like a Crossword",
        body: `Put a sample inside a strong magnet (the exact physics behind hospital **MRI** scanners!) and hydrogen nuclei whisper three clues:
1. **Chemical Shift (ppm):** How stripped of electrons is this proton? Electronegative oxygens pull signals downfield to **3.5–4.5 ppm**; aromatic rings push them out to **7–8 ppm**.
2. **Integration:** Peak area equals the exact **count** of protons in that group ($3H$ vs $2H$).
3. **Splitting ($n+1$ Rule):** If a proton has $n$ neighbors on adjacent carbons, its peak splits into **$n+1$ sub-peaks**—e.g. a $CH_2$ quartet + $CH_3$ triplet unmistakably fingerprints an ethyl ($-CH_2CH_3$) group!`,
        links: [
          {
            label: "Watch Animated Show Me: Spectrum Sleuthing",
            description: "Tour Ethanol, Ethyl Acetate, and Acetophenone with guided Story Bubbles.",
            kind: "demo",
            demoId: "orgo-spec",
          },
          {
            label: "Solve Mystery 2 (Fruity Ester) Live",
            description: "Inspect the 4.1 ppm quartet + 1.26 ppm triplet spectrum yourself!",
            kind: "sandbox",
            action: { tab: "spectroscopy", mysteryId: "spec-ethyl-acetate" },
          },
          {
            label: "Open Guided Lab 6: Unknown Structure Solving",
            description: "Walk the IHD → IR → 1H NMR solving workflow.",
            kind: "lab",
            action: { tab: "labs", labId: "lab-6-spec" },
          },
        ],
      },
    ],
  },
  {
    id: "orgo-ch-7-physorg",
    unitId: "u3-subst-elim",
    chapterNum: 7,
    code: "Chapter 7 · Graduate PhysOrg",
    title: "Hammett LFER, Woodward-Hoffmann Pericyclics & Curtin-Hammett KIEs",
    subtitle: "Reading Transition-State Charge, Orbital Symmetry Parity & Conformational Traps",
    accent: "#8b5cf6",
    readMinutes: 6,
    hook: "A 2% minor axial cyclohexane conformer is 40x rarer than the equatorial chair—yet yields 97% of the eliminated product. Meanwhile, p-OMe speeds SN1 cumyl solvolysis by 3,400x. Physical organic equations turn kinetic puzzles into direct TS geometry pictures.",
    keyTakeaway:
      "**Hammett $\\rho$** reads charge sign & through-resonance ($\\sigma^+$ vs $\\sigma^-$), **Woodward-Hoffmann** conserves orbital symmetry across $4n$ vs $4n+2$ pericyclic rings, and **Curtin-Hammett + KIEs** distinguish bond breaking ($k_H/k_D \\sim 6.5$) from rehybridization ($k_H/k_D \\approx 0.85$).",
    featuredDemoId: "orgo-spec",
    featuredDemoLabel: "Test Hammett, Pericyclics & KIE",
    labId: "lab-3-sne",
    labTitle: "PhysOrg & Pericyclics Lab",
    sections: [
      {
        id: "orgo-ch7-s1",
        heading: "1. Probing Transition States Quantitatively",
        body: "Explore all three graduate physical organic diagnostic engines side by side: sweep Hammett $\\rho$ and $\\sigma^+/\\sigma^-$, flip $\\Delta$ vs $h\\nu$ on $4\\pi/6\\pi/8\\pi$ electrocyclizations & $[4+2]/[2+2]$ cycloadditions, and watch Curtin-Hammett barriers override ground-state $K_{\\text{eq}}$.",
        links: [
          {
            label: "Open PhysOrg & Pericyclics Workbench",
            description: "Explore Hammett sigma+, Woodward-Hoffmann & KIE / Curtin-Hammett live",
            kind: "sandbox",
            action: { tab: "physorg-lab" },
          },
        ],
      },
    ],
  },
];
