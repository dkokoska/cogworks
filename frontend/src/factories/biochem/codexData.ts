import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { BiochemLabAction } from "../../core/types";

export const BIOCHEM_CODEX_CHAPTERS: CodexChapter<BiochemLabAction>[] = [
  {
    id: "bc-ch-1",
    unitId: "bc-u1",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "20 Amino Acids & Self-Folding Proteins",
    subtitle: "How Sequence Dictates Hydrophobic Cores & Active Pockets",
    accent: "#8b5cf6",
    readMinutes: 6,
    hook: "Unroll a single linear chain of amino acids inside salty cell water and within milliseconds it snaps automatically into a 3D enzyme engine.",
    keyTakeaway:
      "Water drives the Hydrophobic Effect: nonpolar side chains (Val, Leu, Phe) flee water into a dry inner core while charged Asp, Glu, Lys, and Arg side chains coat the wet outside or anchor substrates inside active pockets.",
    labId: "bc-lab-4",
    labTitle: "Lab 4: Protein Folding & Side Chains",
    sections: [
      {
        id: "bc1-hydro",
        heading: "1. Hydrophobic Collapse & Surface Charge Bridges",
        body: "Proteins don't fold randomly—they flee water's hydrogen-bond cage! **Hydrophobic Collapse** tucks greasy side chains (`Val, Leu, Ile, Phe`) inside an oil-like interior core, while leaving charged polar side chains outside to form stabilizing salt bridges and catalytic pockets.\n\n**Environment Inversion Rule:** In cytosolic water (`ε ≈ 80`), hydrophobic `H` beads collapse inward. Embed that same polypeptide inside an oily lipid bilayer membrane and thermodynamics inverts—nonpolar residues coat the OUTSIDE surface touching fatty tails while polar chains line any central ion pore!",
        callout: {
          kind: "analogy",
          title: "Water Sorts Everything by Greasy vs Polar",
          body: "Imagine tossing magnetic marbles and oiled beads into a shaken jar of water: water molecules push oiled beads tightly together so water can keep hydrogen-bonding freely.",
        },
        links: [
          {
            label: "Fold Proteins in Water vs Lipid Toy",
            description: "Tap H/P residues live and watch hydrophobic collapse or heat unfolding.",
            kind: "sandbox",
            action: { tab: "fold-lab" },
          },
          {
            label: "Survey Amino Acid Families in Atlas",
            description: "Inspect nonpolar, polar, acidic, and basic roles side by side.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "amino" },
          },
        ],
      },
      {
        id: "bc1-families",
        heading: "2. The 4 Functional Amino Acid Personalities",
        body: "| Group | Signature Side Chains | Typical Fold Zone | Signature Biological Role |\n| :--- | :--- | :---: | :--- |\n| **Hydrophobic / Greasy** | Val, Leu, Ile, Phe, Trp | Buried Core | Structural core glue & drug pocket van der Waals |\n| **Polar Uncharged** | Ser, Thr, Asn, Gln, Tyr | Surface / Active Site | H-bonding networks & phosphorylation targets |\n| **Acidic (Negative @ pH 7)** | Asp, Glu | Surface / Metal Pocket | Salt bridges & nucleophilic/general-acid catalysis |\n| **Basic (Positive @ pH 7)** | Lys, Arg, His (`pKa ~6`) | Surface / DNA Binding | Clamp negative phosphates & pH-sensitive buffers |",
      },
      {
        id: "bc1-traps",
        heading: "3. Folding Failures & Clinical Consequences",
        body: "- **Disrupting surface charge:** Replacing exposed negative Glutamate with greasy Valine glues hemoglobin chains into rigid sickle fibers under low $O_2$.\n- **pH swings denature active sites:** Histidine flips between neutral and positive near blood `pH ~6.0–7.4`—fever or acidosis alters active-site charges quickly!",
        links: [
          {
            label: "Trigger Sickle-Cell Glu → Val Flip",
            description: "Watch one surface polarity swap warp hemoglobin!",
            kind: "sandbox",
            action: { tab: "codon-lab", mutationPreset: "sickle_missense" },
          },
        ],
      },
    ],
  },
  {
    id: "bc-ch-2",
    unitId: "bc-u2",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Michaelis–Menten Kinetics & Drug Inhibition",
    subtitle: "Competitive vs. Non-Competitive vs. Uncompetitive Blockers",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Flooding a cell with natural substrate can outmuscle Ibuprofen completely—yet pouring in infinite substrate fails to rescue an enzyme jammed at an allosteric side switch.",
    keyTakeaway:
      "Michaelis constant Km gauges how fast an enzyme hits Vmax/2. Competitive inhibitors fight directly for the active pocket (raising apparent Km while ceiling Vmax stays intact), whereas non-competitive drugs lock a remote switch (cutting Vmax cleanly).",
    labId: "bc-lab-1",
    labTitle: "Lab 1: Enzyme Kinetics & Drugs",
    featuredDemoId: "biochem-enzyme",
    featuredDemoLabel: "Race Drug Blockers Live",
    sections: [
      {
        id: "bc2-curves",
        heading: "1. Active-Pocket Rivals vs Allosteric Switches",
        body: "Follow $v_0 = \\frac{V_{\\max}[S]}{K_m\\alpha + [S]\\alpha'}$. A **Competitive** drug battles substrate straight inside the main catalytic pocket: high natural substrate (`[S] >> Km`) still outcompetes it cleanly! An **allosteric Non-Competitive** inhibitor binds at a distinct control pocket—crippling turnover speed regardless of substrate flood.\n\n**Worked Numbers (`Vmax = 100`, `Km = 20`, `[I] = 30`, `Ki = 15`, `α = 1 + [I]/Ki = 3.0`):**\n- **Competitive:** Apparent `Km` triples from `20 -> 60`, yet `Vmax` remains `100`.\n- **Non-Competitive:** Apparent `Km` stays `20`, while ceiling `Vmax` collapses from `100 -> 33.3`.",
        callout: {
          kind: "analogy",
          title: "Musical Chairs vs Jammed Motor Switch",
          body: "Competitive inhibition adds rival guests grabbing chairs (win by sending more players); non-competitive flips a dimmer on the engine itself.",
        },
        links: [
          {
            label: "Watch Animated Show Me: Drug Blockers",
            description: "Compare Competitive, Non-Competitive, and Uncompetitive curves live.",
            kind: "demo",
            demoId: "biochem-enzyme",
          },
        ],
      },
      {
        id: "bc2-table",
        heading: "2. Diagnostic Kinetics Signatures ($V_{\\max}$ vs $K_m$)",
        body: "| Inhibitor Mode | Binding Target | Apparent $V_{\\max}$ | Apparent $K_m$ | Outcompeted by High $[S]$? |\n| :--- | :--- | :---: | :---: | :---: |\n| **Competitive** | Free Enzyme `$E$` (Active site) | Unchanged | **Increases** ($\\alpha K_m$) | **Yes** |\n| **Pure Non-Competitive** | Both `$E$` and `$ES$` equally | **Decreases** ($V_{\\max}/\\alpha'$) | Unchanged | No |\n| **Uncompetitive** | `$ES$` complex only | **Decreases** | **Decreases** (parallel lines) | No |",
      },
      {
        id: "bc2-traps",
        heading: "3. Drug Design Implications & Traps",
        body: "- **Pathway buildup breaks competitive drugs:** If blocking Enzyme A causes cell substrate `[S]` to accumulate 50× higher, competitive inhibitors lose potency—making **uncompetitive/non-competitive** drugs prized in metabolic therapy.\n- **Low $K_i$ means tighter binding:** A smaller inhibition constant $K_i$ requires far fewer nanomoles of drug cleanly.",
        links: [
          {
            label: "Test Competitive Blocker (Ibuprofen-Style)",
            description: "Raise substrate concentration and watch Vmax recover.",
            kind: "sandbox",
            action: { tab: "enzyme-lab", kineticsPreset: { vmax: 100, km: 20, inhibitor_type: "competitive", inhibitor_conc: 30, ki: 15 } },
          },
          {
            label: "Open Guided Lab 1",
            description: "Step through all three reversible drug mechanisms.",
            kind: "lab",
            action: { tab: "labs", labId: "bc-lab-1" },
          },
        ],
      },
    ],
  },
  {
    id: "bc-ch-3",
    unitId: "bc-u3",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "DNA → mRNA → Protein & Mutation Impact",
    subtitle: "Wobble Silence, Sickle-Cell Missense, Nonsense & Frameshifts",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "A 3-letter genetic cipher with 64 codons encodes just 20 amino acids—so changing the 3rd nucleotide often does nothing, while deleting 1 base scrambles everything downstream.",
    keyTakeaway:
      "Ribosomes read mRNA in strict non-overlapping triplets starting at AUG (Met). Synonymous wobble mutations leave proteins untouched, missense swaps rewrite one residue (like sickle-cell Glu6Val), nonsense hits early STOP, and non-3x indels trigger catastrophic frameshifts.",
    labId: "bc-lab-2",
    labTitle: "Lab 2: DNA & Sickle-Cell",
    featuredDemoId: "biochem-codon",
    featuredDemoLabel: "Flip DNA Letters Live",
    sections: [
      {
        id: "bc3-sickle",
        heading: "1. Why One Single A → T Base Swap Causes Sickle-Cell",
        body: "Normal hemoglobin position 7 reads DNA `GAG` → polar negative Glutamate. One `A → T` point swap yields `GTG` → greasy Valine, creating a sticky hydrophobic patch that glues neighboring hemoglobin tetramers into rigid fibers inside red blood cells.",
        links: [
          {
            label: "Watch Animated Show Me: Sickle-Cell & BBB",
            description: "Compare Silent Wobble vs Missense vs Frameshift mutations live.",
            kind: "demo",
            demoId: "biochem-codon",
          },
          {
            label: "Load Sickle-Cell Missense Preset",
            description: "Trace GAG → GTG through mRNA codons straight into Valine.",
            kind: "sandbox",
            action: { tab: "codon-lab", mutationPreset: "sickle_missense" },
          },
        ],
      },
      {
        id: "bc3-frame",
        heading: "2. Four Mutation Outcomes at a Glance",
        body: "Think of `THE BIG CAT ATE` with one `B` erased: `THE IGC ATA TE...`—every downstream triplet shifts phase cleanly!\n\n| Mutation Type | Sequence Change | Downstream Impact |\n| :--- | :--- | :--- |\n| **Silent (Wobble)** | 3rd base swap (`GAA` -> `GAG`) | Identical amino acid (`Glu`), zero structural effect |\n| **Missense** | Codon flips identity (`GAG` -> `GTG`) | 1 altered residue (mild to severe depending on polarity) |\n| **Nonsense** | Coding codon turns into `UAA/UAG/UGA` | Premature protein cutoff; mRNA often degraded |\n| **Frameshift Indel** | Insert/Delete non-multiple of `3` | Scrambles every remaining amino acid until early STOP |",
      },
      {
        id: "bc3-traps",
        heading: "3. Reading Strand Polarity Without Reversing Errors",
        body: "- **Always read mRNA `5' → 3'`:** Don't look up DNA template `3' → 5'` codons directly on the genetic code table—transcribe complement (`A↔U`, `G↔C`) and flip direction cleanly.\n- **3-base indels preserve frame:** Deleting `3` bases drops 1 whole amino acid (like Cystic Fibrosis `ΔF508`) while keeping downstream reading phase intact.",
        links: [
          {
            label: "Trigger 1-Base Frameshift Deletion",
            description: "Inspect every altered downstream codon live.",
            kind: "sandbox",
            action: { tab: "codon-lab", mutationPreset: "frameshift" },
          },
        ],
      },
    ],
  },
  {
    id: "bc-ch-4",
    unitId: "bc-u4",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "ATP Energetics & Coupled Cellular Reactions",
    subtitle: "How Phosphate Handoffs Power Uphill Chemistry",
    accent: "#10b981",
    readMinutes: 5,
    hook: "Cells cannot simply crank up the furnace to force difficult chemical reactions forward—they pay with energized ATP phosphate transfers instead.",
    keyTakeaway:
      "ATP hydrolysis yields −30.5 kJ/mol cleanly, yet enzymes rarely just dump that energy as heat. Instead they transfer ATP's terminal phosphate directly onto reactants, forging high-energy intermediates so previously uphill reactions flow spontaneously downhill.",
    labId: "bc-lab-5",
    labTitle: "Lab 5: Cellular ATP Math",
    sections: [
      {
        id: "bc4-coupling",
        heading: "1. Phosphate Coupling Turns Uphill ΔG Downhill",
        body: "Building glutamine from glutamate costs `+14.2 kJ/mol` ($\\Delta G > 0$, impossible alone). By transferring ATP's terminal $\\gamma$-phosphate onto glutamate first (using `−30.5 kJ/mol` ATP potential), net coupled reaction drops cleanly to **`−16.3 kJ/mol` spontaneous**!",
        callout: {
          kind: "analogy",
          title: "Spring-Loaded Intermediate, Not Heat Explosion",
          body: "Just burning ATP gives off useless heat; **phosphorylating** the reactant snaps a mechanical spring onto it ready for ammonia to click into place.",
        },
      },
      {
        id: "bc4-atp",
        heading: "2. Glucose Oxidation Ledger (~30–32 ATP)",
        body: "| Stage | Cell Location | Direct ATP/GTP | Reduced Carriers Harvested |\n| :--- | :--- | :---: | :--- |\n| **Glycolysis** | Cytosol | `2` net ATP | `2 NADH` |\n| **PDH + Citric Acid Cycle** | Mitochondrial Matrix | `2 GTP (ATP)` | `8 NADH` + `2 FADH2` |\n| **Electron Transport / OxPhos** | Inner Membrane Gradient | `~26–28 ATP` | Powered by proton ($H^+$) rotor turbine |",
        links: [
          {
            label: "Inspect Pathway Yield Atlas",
            description: "Compare ATP + NADH outputs from glycolysis to OxPhos.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "bioenergetics" },
          },
        ],
      },
      {
        id: "bc4-traps",
        heading: "3. Anaerobic Backup & Proton-Gradient Uncouplers",
        body: "- **Why muscle ferments glucose into lactate:** When $O_2$ runs short, regenerating **$NAD^+$** cleanly lets glycolysis keep producing 2 emergency ATP per glucose.\n- **Uncouplers (DNP / brown fat UCP1):** Poke proton leaks in the inner membrane—turning chemical gradient straight into **body heat** while dropping ATP output!",
        links: [
          {
            label: "Drill Bioenergetics Flashcards",
            description: "Test ΔG coupling and proton gradient intuition.",
            kind: "refresh",
            action: { tab: "drills", unitId: "bc-u4" },
          },
        ],
      },
    ],
  },
  {
    id: "bc-ch-5",
    unitId: "bc-u5",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Membrane Transport & Receptor Signaling",
    subtitle: "GPCR Cascades, Second Messengers & Nerve Pumps",
    accent: "#0ea5e9",
    readMinutes: 5,
    hook: "A single drop of adrenaline never steps foot inside a heart cell—yet docking on an outer GPCR switches millions of internal enzymes into overdrive.",
    keyTakeaway:
      "Lipid bilayers block ions and large polar hormones cold. Cells wire 7-helix GPCR receptors across membranes to trigger G-proteins and flood cyclic AMP (cAMP) second messengers inside, multiplying a single external whisper into massive amplification.",
    sections: [
      {
        id: "bc5-gpcr",
        heading: "1. Why One Extracellular Molecule Sparks Millions Inside",
        body: "Hydrophobic membranes repel charged hormones like epinephrine (`cLogP < 0`). Binding to a **7-transmembrane GPCR** shifts its inner helices cleanly: **1 receptor** activates ~100 **G-proteins** -> activates **Adenylyl Cyclase** -> churns out thousands of **cAMP** second messengers -> fires **PKA kinase** cascades!\n\nMeanwhile, morning **Caffeine** (`TPSA = 61.8 Å²`) crosses into the brain effortlessly as a silent **competitive antagonist**: it shares adenosine's purine core cleanly enough to park inside neural sleep-pressure receptors without flipping the activation switch!",
        callout: {
          kind: "analogy",
          title: "One Ring of the Town Bell",
          body: "Instead of the messenger running into every house individually, pulling one bell rope wakes 1,000 workers simultaneously via internal cascade relays.",
        },
      },
      {
        id: "bc5-transport",
        heading: "2. Passive Channels vs ATP-Driven Active Pumps",
        body: "| Transport Class | Energy Source | Direction vs Gradient | Classic Example |\n| :--- | :---: | :---: | :--- |\n| **Simple / Facilitated Channel** | None (thermal) | Downhill only | Aquaporins, voltage-gated $Na^+$ channels |\n| **Primary Active Pump** | Direct **ATP** | **Uphill** | $Na^+/K^+$ ATPase (`3 Na+ out, 2 K+ in`) |\n| **Secondary Symporter** | Coupled ion gradient | Uphill cargo riding downhill $Na^+$ | SGLT1 intestinal glucose absorption |",
      },
      {
        id: "bc5-traps",
        heading: "3. Receptor Desensitization & Signal Termination",
        body: "- **Intrinsic GTPase off-switch:** G-alpha proteins slowly hydrolyze `GTP → GDP` to shut signals down automatically; **cholera toxin** locks $G_\\alpha$ permanently ON in gut cells!\n- **Receptor internalization:** Continuous hormone flood triggers arrestin tagging so cells dial sensitivity down rather than burning out.",
        links: [
          {
            label: "Explore Epinephrine in Bio-Molecule Lab",
            description: "Inspect Epinephrine's polar structure and low BBB passive crossing.",
            kind: "sandbox",
            action: { tab: "codon-lab", smiles: "CNC[C@H](O)c1ccc(O)c(O)c1" },
          },
        ],
      },
    ],
  },
  {
    id: "bc-ch-6",
    unitId: "bc-u6",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Medicinal Chemistry: Lipinski & the Blood–Brain Barrier",
    subtitle: "Why Caffeine Enters the Brain Easily While Dopamine Pills Fail",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "Hand someone pure Dopamine in a pill and almost none reaches brain neurons—yet tweak it subtly into L-DOPA and the brain's own nutrient ferries pull it straight inside.",
    keyTakeaway:
      "Oral drugs target Lipinski's Rule of 5 (MW ≤ 500, cLogP ≤ 5, HBD ≤ 5, HBA ≤ 10), while passive blood–brain barrier entry demands much stricter compactness: Polar Surface Area (TPSA ≤ 90 Å²) and low H-bond donors (≤ 3)—or else a clever prodrug transporter disguise.",
    labId: "bc-lab-3",
    labTitle: "Lab 3: BBB & Lipinski Drug Hunting",
    featuredDemoId: "biochem-codon",
    featuredDemoLabel: "Test Caffeine's BBB Entry",
    sections: [
      {
        id: "bc6-bbb",
        heading: "1. Why Caffeine Breezes Past Tightly Zipped Brain Capillaries",
        body: "Caffeine packs three methyl caps and **zero** exposed `N–H` or `O–H` donors, keeping Topological Polar Surface Area crisp at `TPSA ≈ 61.8 Å²`. That nonpolar smoothness lets it slip passively across tight endothelial lipid membranes straight into adenosine brain receptors.",
        links: [
          {
            label: "Audit Caffeine via Live RDKit",
            description: "Check Caffeine's 2D structure, Lipinski checks, and BBB Pass badge.",
            kind: "sandbox",
            action: { tab: "codon-lab", smiles: "Cn1cnc2c1c(=O)n(c(=O)n2C)C" },
          },
          {
            label: "Contrast Polar D-Glucose (BBB Blocked)",
            description: "See 5 hydroxyl donors push TPSA past 90 Å².",
            kind: "sandbox",
            action: { tab: "codon-lab", smiles: "OC[C@H]1OC(O)[C@H](O)[C@@H](O)[C@@H]1O" },
          },
        ],
      },
      {
        id: "bc6-rules",
        heading: "2. Oral Lipinski Rule of 5 vs Stricter CNS/BBB Gate",
        body: "| Property | Oral Drug Guideline (**Lipinski Ro5**) | Passive Brain Entry (**CNS / BBB**) |\n| :--- | :---: | :---: |\n| **Molecular Weight (MW)** | `<= 500 Da` | Typically **`<= 400–450 Da`** |\n| **Lipophilicity (`cLogP`)** | `<= 5.0` | Sweet spot **`1.5 – 3.5`** |\n| **H-Bond Donors (HBD)** | `<= 5` | **`<= 3`** (every OH/NH carries water shells!) |\n| **Polar Area (`TPSA`)** | `<= 140 Å²` | **`<= 90 Å²`** (ideally `< 60–75 Å²`) |",
      },
      {
        id: "bc6-prodrug",
        heading: "3. Hijacking Transporters & Prodrug Disguises",
        body: "- **L-DOPA for Parkinson's:** Disguises polar dopamine as a harmless amino acid so brain **LAT1** amino-acid ferries smuggle it across, where brain decarboxylase unmasks active dopamine on-site!\n- **Beware P-gp Efflux Pumps:** Even small greasy molecules get kicked right back out into blood unless medicinal chemists tune basicity cleanly.",
        links: [
          {
            label: "Open Guided Lab 3",
            description: "Compare oral vs brain permeability rules interactively.",
            kind: "lab",
            action: { tab: "labs", labId: "bc-lab-3" },
          },
        ],
      },
    ],
  },
];
