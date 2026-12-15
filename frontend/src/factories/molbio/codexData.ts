import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { MolbioLabAction } from "../../core/types";

export const MOLBIO_CODEX_CHAPTERS: CodexChapter<MolbioLabAction>[] = [
  {
    id: "molbio-ch1-assays",
    unitId: "mb1-assays",
    chapterNum: 1,
    code: "Chapter 1 · Gels, Blots & Columns",
    title: "SDS-PAGE (Reducing vs Non-Reducing), SNoW DRoP & Chromatography",
    subtitle: "Why DTT Splits Disulfides While SDS Alone Already Breaks Non-Covalent Dimers",
    accent: "#14b8a6",
    readMinutes: 6,
    hook: "You run an unknown 120 kDa dimer on SDS-PAGE WITHOUT β-mercaptoethanol and get one 60 kDa band—did the subunits share a disulfide bridge or only hydrophobic/hydrogen contacts?",
    keyTakeaway:
      "**SDS** denatures 3D folds and breaks **non-covalent** subunit contacts cleanly; ONLY **β-ME / DTT** cleaves covalent **disulfide (S−S)** bridges. On blots use **SNoW DRoP**: Southern->DNA, Northern->RNA, Western->Protein.",
    featuredDemoId: "molbio-gel",
    featuredDemoLabel: "Run SDS-PAGE Gel Comparison",
    labId: "mb-lab-1",
    labTitle: "Lab 1: Native vs SDS-PAGE",
    sections: [
      {
        id: "molbio-1-sds",
        heading: "1. Native vs Non-Reducing SDS vs Reducing SDS",
        body: "Native PAGE separates intact complexes by both mass and native charge/shape. Non-Reducing SDS linearizes chains by MW (~1.4 g SDS per g protein) leaving S−S cystines intact. Adding DTT/β-ME cuts every cystine down to monomers.",
        links: [
          {
            label: "Split IgG Heterotetramer (150 -> 50 + 25 kDa)",
            description: "Compare Non-Reducing SDS (150 kDa) vs Reducing (+DTT) vs Western Blot",
            kind: "sandbox",
            action: { tab: "gel-lab", gelMode: "protein", proteinPreset: "igg_antibody" },
          },
          {
            label: "Compare Non-Covalent Dimer (120 -> 60 kDa)",
            description: "Watch SDS dissociate non-covalent subunits WITHOUT DTT",
            kind: "sandbox",
            action: { tab: "gel-lab", gelMode: "protein", proteinPreset: "noncovalent_homodimer" },
          },
        ],
      },
    ],
  },
  {
    id: "molbio-ch2-pcr",
    unitId: "mb2-pcr-crispr",
    chapterNum: 2,
    code: "Chapter 2 · PCR, Maps & CRISPR",
    title: "Circular Plasmids, RT-qPCR 2^(−ΔΔCt), Sanger & CRISPR-Cas9",
    subtitle: "Counting Restriction Fragments Cleanly & Turning Early Ct Shifts into Fold Expression",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "If EcoRI cuts both a circular plasmid AND a linear PCR strand twice, why does one show 2 gel bands and the other show 3?",
    keyTakeaway:
      "`k` cuts in a **circle** yield **`k` bands**; `k` cuts in **linear DNA** yield **`k + 1` bands**. In RT-qPCR, a LOWER cycle threshold `Ct` means MORE starting mRNA (`Fold = 2^(−ΔΔCt)`). Cas9 requires a **5'-NGG-3' PAM** before NHEJ knockout or HDR templated repair.",
    labId: "mb-lab-2",
    labTitle: "Lab 2: Restriction Maps & RT-qPCR",
    sections: [
      {
        id: "molbio-2-dna",
        heading: "1. Restriction Fragment Counting & qPCR Fold Math",
        body: "Always note circular vs linear topology BEFORE counting bands. In Sanger sequencing, trace 2',3'-ddNTPs terminate strands lacking a 3'-OH nucleophile, reading from smallest fast-migrating fragments (`5'`) up to longest (`3'`).",
        links: [
          {
            label: "Run Circular Plasmid vs Linear Restriction Gel",
            description: "Toggle EcoRI/BamHI/HindIII cuts + RT-qPCR ΔΔCt slider",
            kind: "sandbox",
            action: { tab: "gel-lab", gelMode: "dna" },
          },
        ],
      },
    ],
  },
  {
    id: "molbio-ch3-regulation",
    unitId: "mb3-regulation",
    chapterNum: 3,
    code: "Chapter 3 · Operons & Epigenetics",
    title: "Lac & Trp Operons, Histone Acetylation & RNA Interference",
    subtitle: "Why High Glucose + High Lactose Gives Weak Basal Transcription Until cAMP Climbs",
    accent: "#8b5cf6",
    readMinutes: 6,
    hook: "When E. coli floats in BOTH high glucose AND high lactose, allolactose kicks the LacI repressor off—so why does lacZ transcription still stay barely above zero?",
    keyTakeaway:
      "**Lac Operon** needs **two** switches: Lactose removes the LacI brake (`−` negative control) AND Low Glucose elevates **cAMP -> CAP activator** (`+` positive control). In eukaryotes, **HAT acetylation opens euchromatin** while **HDAC & CpG methylation silence genes**.",
    labId: "mb-lab-3",
    labTitle: "Lab 3: Lac Operon Switchboard",
    sections: [
      {
        id: "molbio-3-lac",
        heading: "1. Cis vs Trans Control & CAP-cAMP Activation",
        body: "Diffusible proteins (`LacI`) act in *trans* on every copy in a merodiploid cell, whereas DNA sequences (`Promoter P`, `Operator O^c`) act strictly in *cis* on adjacent genes.",
        links: [
          {
            label: "Flip Live Lac Operon Switches",
            description: "Compare Glucose, Lactose, lacI−, O^c & Super-Repressor phenotypes",
            kind: "sandbox",
            action: { tab: "micro-lab", microMode: "operon" },
          },
        ],
      },
    ],
  },
  {
    id: "molbio-ch4-pedigrees",
    unitId: "mb4-pedigrees",
    chapterNum: 4,
    code: "Chapter 4 · Pedigrees & Linkage",
    title: "5-Second Pedigree Rule-Outs & Chromosome Mapping (cM)",
    subtitle: "Destroying Impossible Modes Fast via Father->Son & Daughter Checks",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "Never assign genotypes to 15 squares when ONE father-to-son edge or ONE affected daughter of an unaffected dad narrows 5 inheritance patterns down to 1.",
    keyTakeaway:
      "**Father -> Son** eliminates X-linked & Mitochondrial immediately. **Affected Daughter + Unaffected Dad** eliminates X-Linked Recessive. **Affected Mother -> 100% of ALL kids + 0% paternal transmission** = Mitochondrial. `1% RF = 1 cM` (capping at 50% independent assortment).",
    featuredDemoId: "molbio-pedigree",
    featuredDemoLabel: "Solve 3-Gen Clinical Pedigrees",
    labId: "mb-lab-4",
    labTitle: "Lab 4: Pedigree & cM Linkage Lab",
    sections: [
      {
        id: "molbio-4-ped",
        heading: "1. Pattern Rule-Outs & 3-Point Linkage Order",
        body: "To order 3 linked genes (`A`, `B`, `C`), find the LARGEST recombination frequency (`A–B = 12%`); those two sit on the flanks with `C` sitting between them.",
        links: [
          {
            label: "Solve 5 Clinical Pedigrees",
            description: "Practice AR, AD, X-Linked Recessive/Dominant & Mitochondrial rule-outs",
            kind: "sandbox",
            action: { tab: "pedigree-lab", pedMode: "pedigree" },
          },
          {
            label: "Map Linked Genes (cM)",
            description: "Compute recombination distances and linear chromosome order",
            kind: "sandbox",
            action: { tab: "pedigree-lab", pedMode: "linkage" },
          },
        ],
      },
    ],
  },
  {
    id: "molbio-ch5-micro",
    unitId: "mb5-micro",
    chapterNum: 5,
    code: "Chapter 5 · Bacteria & Antibiotics",
    title: "Gram+ Peptidoglycan, Gram− Outer LPS & Horizontal Transfer",
    subtitle: "Why Vancomycin Kills MRSA Yet Bounces Off Gram-Negative Outer Porins",
    accent: "#22c55e",
    readMinutes: 5,
    hook: "Both Gram-positive and Gram-negative bacteria crosslink D-Ala–D-Ala in their cell walls—so why is Gram− E. coli completely immune to Vancomycin?",
    keyTakeaway:
      "**Gram− bacteria** guard thin peptidoglycan behind an **outer LPS Lipid-A membrane** whose tiny porins exclude bulky glycopeptides like **Vancomycin**. Horizontal gene transfer happens via **Transformation** (naked DNA), **Transduction** (phage), or **Conjugation** (`F+/Hfr` sex pilus).",
    featuredDemoId: "molbio-micro",
    featuredDemoLabel: "Match Antibiotics vs Envelopes",
    labId: "mb-lab-5",
    labTitle: "Lab 5: Envelopes & Antibiotics",
    sections: [
      {
        id: "molbio-5-drugs",
        heading: "1. Selective Bacterial Pharmacology",
        body: "Human cytosolic ribosomes are `80S` (`40S+60S`), whereas bacteria run `70S` (`30S+50S` — mnemonic `Buy AT 30, CCEL at 50`). Fluoroquinolones target prokaryotic DNA Gyrase; Rifampin blocks prokaryotic RNA Polymerase.",
        links: [
          {
            label: "Test Vancomycin vs E. coli & S. aureus",
            description: "Compare intrinsic outer-membrane resistance against Gram+ efficacy",
            kind: "sandbox",
            action: { tab: "micro-lab", microMode: "pathogen", organismId: "e_coli", drugId: "vancomycin" },
          },
        ],
      },
    ],
  },
  {
    id: "molbio-ch6-virology",
    unitId: "mb6-virology",
    chapterNum: 6,
    code: "Chapter 6 · Viruses & Prions",
    title: "Positive vs Negative ssRNA, Retroviruses, Phages & Prions",
    subtitle: "Why HIV Packs 3 Signature Enzymes and Prions Replicate Without Nucleic Acid",
    accent: "#f43f5e",
    readMinutes: 6,
    hook: "How can purifying RNA from a Poliovirus or Coronavirus start infection inside a host cell, whereas purifying RNA from Influenza or Rabies yields zero viral protein?",
    keyTakeaway:
      "**(+)ssRNA** acts immediately as host mRNA; **(−)ssRNA** MUST package viral **RdRp** inside the virion to synthesize `+mRNA` first. **Retroviruses (HIV)** carry **Reverse Transcriptase**, **Integrase**, and **Protease**. **Prions** autocatalytically refold `PrP^C (α)` into insoluble `PrP^Sc (β)`.",
    labId: "mb-lab-6",
    labTitle: "Lab 6: Antivirals & Baltimore Classes",
    sections: [
      {
        id: "molbio-6-viral",
        heading: "1. Antiviral Chokepoints & Phage Lysogeny",
        body: "Because host enzymes cannot proofread HIV Reverse Transcriptase (`no 3'->5' exonuclease`), monotherapy breeds resistance rapidly—solved by **HAART** combining NRTIs + Integrase + Protease inhibitors.",
        links: [
          {
            label: "Simulate HIV + AZT & Influenza + Oseltamivir",
            description: "Pinpoint the exact replication step each antiviral blocks",
            kind: "sandbox",
            action: { tab: "micro-lab", microMode: "pathogen", organismId: "hiv_retrovirus", drugId: "azt_nrti" },
          },
        ],
      },
    ],
  },
];
