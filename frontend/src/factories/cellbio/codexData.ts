import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { CellBioLabAction } from "../../core/types";

export const CELLBIO_CODEX_CHAPTERS: CodexChapter<CellBioLabAction>[] = [
  {
    id: "bio-ch-1",
    unitId: "bio1-organelles",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "The Living City: Organelles, Compartments & Export",
    subtitle: "How Nuclear Vaults, Rough ER, Golgi & Mitochondria Divide Labor",
    accent: "#22c55e",
    readMinutes: 5,
    hook: "A human neuron is over 1,000× larger in volume than a bacterium—yet keeping digestive acid inside **Lysosomes** (`pH ~4.8`) right beside neutral genetic DNA lets incompatible chemistry run side by side without tearing the cell apart.",
    keyTakeaway:
      "Every cell runs on membrane boundary, DNA, and Ribosomes—Eukaryotes add specialized internal rooms (`Nucleus -> ER -> Golgi -> Secretion`) plus energy-generating Mitochondria.",
    labId: "bio-lab-1",
    labTitle: "Lab 1: Organelle Assembly Line",
    featuredDemoId: "cellbio-osmosis-burst",
    featuredDemoLabel: "Watch Osmosis & Membranes",
    sections: [
      {
        id: "bio1-city",
        heading: "1. Prokaryotes vs. Eukaryote Compartments",
        body: "- **Universal shared toolkit:** Plasma membrane barrier, genomic DNA, and **Ribosomes** translating amino acids exist in bacteria, plants, and humans alike.\n- **Secretory pipeline:** `Nucleus (blueprint)` -> `Rough ER (ribosome print + fold)` -> `Vesicle` -> `Golgi (sugar tags + dispatch)` -> `Plasma Membrane`.",
        callout: {
          kind: "analogy",
          title: "Containment Chambers",
          body: "Just like a chemical plant isolates blast furnaces from paper archives, membranes keep acidic Lysosomes and reactive peroxisomes sealed away from DNA.",
        },
        links: [
          { label: "Inspect Cell City Atlas", description: "Compare organelles & tonicity specs", kind: "atlas", action: { tab: "atlas", atlasSection: "cell" } },
          { label: "Open Guided Lab 1", description: "Trace hormone export end-to-end", kind: "lab", action: { tab: "labs", labId: "bio-lab-1" } },
        ],
      },
    ],
  },
  {
    id: "bio-ch-2",
    unitId: "bio2-membranes",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Phospholipid Bilayers, Osmosis & Ion Pumps",
    subtitle: "Water Chasing Solutes Across Selective Membranes",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "Why does dripping pure distilled water into an IV destroy red blood cells, while ocean water dehydrates a human shipwreck survivor faster than drinking nothing?",
    keyTakeaway:
      "Phospholipid bilayers hide oily tails inward so water crosses freely while charged ions must pass channels or ATP pumps—meaning net water always rushes toward HIGHER solute concentration (`Hypotonic -> Hypertonic`).",
    labId: "bio-lab-2",
    labTitle: "Lab 2: Membranes & Osmosis",
    featuredDemoId: "cellbio-osmosis-burst",
    featuredDemoLabel: "Test Tonicity in Osmosis Lab",
    sections: [
      {
        id: "bio2-tonicity",
        heading: "1. Hypo / Iso / Hypertonic Tonicity",
        body: "- **Hypotonic outside (`0.0 M` pure water vs `0.3 M` cell):** Water floods INTO the cell -> swelling and lysis/burst.\n- **Isotonic (`0.3 M` = `0.9% NaCl` saline):** Equal water flow both ways -> red blood cells stay healthy.\n- **Hypertonic (`0.9 M` brine):** Water leaves the cell -> shriveling (crenation / plasmolysis).",
        callout: {
          kind: "rule",
          title: "One-Line Osmosis Compass",
          body: "\"Salt sucks\" — free water moves down its own gradient toward whichever membrane side holds MORE dissolved particles.",
        },
        links: [
          { label: "Simulate Membrane Osmosis Live", description: "Watch particle collisions swell or shrivel a cell", kind: "sandbox", action: { tab: "membrane-lab" } },
        ],
      },
    ],
  },
  {
    id: "bio-ch-3",
    unitId: "bio3-atp",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Mitochondria, H⁺ Proton Turbines & ATP",
    subtitle: "Why Breathing Oxygen Unlocks ~16× More ATP Per Glucose",
    accent: "#f97316",
    readMinutes: 6,
    hook: "Sprinting 200 m outruns your lungs' oxygen delivery, forcing muscles onto `2 ATP/glucose` Fermentation—while aerobic respiration with O₂ uses a literal spinning protein waterwheel to mint **`~32 ATP`**.",
    keyTakeaway:
      "Electrons ripped from sugar flow down the Electron Transport Chain to Oxygen, pumping `H⁺` ions out cleanly so their downhill return spins **ATP Synthase** turbines!",
    labId: "bio-lab-3",
    labTitle: "Lab 3: Oxygen & ATP Turbine",
    featuredDemoId: "cellbio-atp-crash",
    featuredDemoLabel: "Cut O₂ on the ATP Turbine",
    sections: [
      {
        id: "bio3-chemiosmosis",
        heading: "1. Oxygen as the Terminal Electron Magnet",
        body: "- **Glycolysis (`2 ATP`, no O₂ needed):** Splits glucose to pyruvate cleanly in cytoplasm.\n- **Chemiosmosis (`~28–30 more ATP`):** Needs `O₂` at Complex IV so `H⁺` gradients never collapse.\n- **Cyanide / Hypoxia:** Halts terminal electron flow immediately—collapsing proton voltage.",
        callout: {
          kind: "myth",
          title: "Mitochondria Don't Burn Fuel With Flames",
          body: "Energy harvests electrons step-by-step down redox potentials into an electrochemical `H⁺` battery rather than one wasteful explosion.",
        },
        links: [
          { label: "Spin the ATP Turbine Sandbox", description: "Compare Aerobic O₂ vs Anaerobic Sprint live", kind: "sandbox", action: { tab: "atp-lab" } },
        ],
      },
    ],
  },
  {
    id: "bio-ch-4",
    unitId: "bio4-dna",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "DNA Double Helix & Semi-Conservative Replication",
    subtitle: "A=T, G≡C Complementary Symmetry & Built-In Repair",
    accent: "#3b82f6",
    readMinutes: 6,
    hook: "Your body copies ~3 billion DNA base letters cleanly every time a cell divides—with fewer than one error per billion thanks to mirrored base-pair proofreading!",
    keyTakeaway:
      "Because `A` pairs exclusively with `T` (`2 H-bonds`) and `G` with `C` (`3 H-bonds`), unzipping the helix lets polymerase rebuild two daughter helices made of `1` conserved parent strand + `1` fresh strand.",
    labId: "bio-lab-4",
    labTitle: "Lab 4: DNA & Chargaff",
    sections: [
      {
        id: "bio4-chargaff",
        heading: "1. Antiparallel Forks & GC Stability",
        body: "- **Chargaff Ratio:** In double-stranded DNA, `%A = %T` and `%G = %C`, so `%A + %G = 50%`.\n- **Strict `5' -> 3'` build:** Leading strands grow continuously while lagging strands stitch backward **Okazaki fragments**.",
        callout: {
          kind: "rule",
          title: "Why G≡C Holds Tighter Heat Tolerance",
          body: "Three hydrogen bonds across `G≡C` vs. two across `A=T` give `GC`-rich promoters and thermophile genomes higher melting temperatures.",
        },
        links: [
          { label: "Open Genetics Atlas", description: "Review Chargaff rules & semi-conservative table", kind: "atlas", action: { tab: "atlas", atlasSection: "genetics" } },
        ],
      },
    ],
  },
  {
    id: "bio-ch-5",
    unitId: "bio5-expression",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Central Dogma: DNA → mRNA → Folded Protein",
    subtitle: "Gene Switches, Codons & Connecting Straight Into Biochemistry",
    accent: "#8b5cf6",
    readMinutes: 6,
    hook: "Your retinal photoreceptors and stomach glands carry the **exact same 3-billion-letter DNA sequence**—what separates them is which gene chapters chromatin leaves open for transcription!",
    keyTakeaway:
      "`DNA` stays protected inside the Nucleus (`master library`), **Transcription** copies an active `mRNA` (`U` instead of `T`), and **Ribosomes** translate 3-letter codons into enzymes whose 3D fold drives **Biochemistry**.",
    labId: "bio-lab-5",
    labTitle: "Lab 5: Central Dogma",
    sections: [
      {
        id: "bio5-frames",
        heading: "1. Triplet Codons & Frameshift Fragility",
        body: "- **Non-overlapping triplets:** Each 3 RNA nucleotides map to one amino acid (`or STOP`).\n- **Differential expression:** Tissue-specific transcription factors + histone openness activate distinct protein toolkits without altering DNA letters.",
        callout: {
          kind: "analogy",
          title: "Master Blueprints vs. Shop Photocopies",
          body: "Cells never risk taking master DNA blueprints onto the busy ribosome floor—disposable `mRNA` photocopies expire safely once enough protein is built.",
        },
        links: [
          { label: "Bridge Next -> Biochemistry Enzymes", description: "Launch Biochemistry to see how translated chains fold!", kind: "atlas", action: { tab: "drills", unitId: "bio5-expression" } },
        ],
      },
    ],
  },
  {
    id: "bio-ch-6",
    unitId: "bio6-genetics",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Mitosis, Meiosis & Mendelian Punnett Inheritance",
    subtitle: "Carrier Math, Recessive Masks & Combining Genetics With Probability",
    accent: "#eab308",
    readMinutes: 6,
    hook: "How can two brown-eyed parents share zero family history yet still have a 1-in-4 chance (`25%`) of a recessive trait—even after three dominant children in a row?",
    keyTakeaway:
      "**Mitosis** clones identical `2n` repair cells while **Meiosis** halves `2n -> n` into shuffled gametes; 2×2 **Punnett Squares** visualize independent Mendelian draws cleanly.",
    labId: "bio-lab-6",
    labTitle: "Lab 6: Punnett Odds",
    featuredDemoId: "cellbio-punnett-carrier",
    featuredDemoLabel: "Run Aa × Aa in Punnett Lab",
    sections: [
      {
        id: "bio6-punnett",
        heading: "1. Genotype `1:2:1` vs Phenotype `3:1`",
        body: "- **Heterozygous carrier (`Aa`):** Shows dominant trait `A` visibly while hiding `a`.\n- **Gamete independence:** Crossing `Aa × Aa` assigns each child independent `25% AA`, `50% Aa` (carrier), and `25% aa` (`recessive`).",
        callout: {
          kind: "myth",
          title: "Coin-Flip Fallacy in Families",
          body: "Having 3 unaffected children never 'uses up' risk—each conception independently flips the same meiosis deck (`25%` each time).",
        },
        links: [
          { label: "Run Live Punnett Crosses (2×2 + 100 Draws)", description: "Simulate allele crosses & law of large numbers", kind: "sandbox", action: { tab: "punnett-lab" } },
        ],
      },
    ],
  },
];
