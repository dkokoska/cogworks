import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { InorgLabAction } from "../../core/types";

export const INORG_CODEX_CHAPTERS: CodexChapter<InorgLabAction>[] = [
  {
    id: "inorg-ch1-symmetry",
    unitId: "u1-symmetry",
    chapterNum: 1,
    code: "Chapter 1 · Point Groups & Character Tables",
    title: "Molecular Symmetry, Selection Rules & Mutual Exclusion",
    subtitle: "How One Inversion Center Cuts Overlapping IR/Raman Fundamentals to Zero",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "Both cis-N2F2 and trans-N2F2 have exact mass N2F2 and planar geometry—so how can a chemist inspect one overlay of an IR and Raman spectrum and tell the isomers apart in five seconds?",
    keyTakeaway:
      "Centrosymmetric groups (possessing inversion $i$, like $C_{2h}$, $D_{4h}$, $D_{6h}$, $O_h$) obey the **Rule of Mutual Exclusion**: IR dipole transitions are *ungerade* ($u$) while Raman polarizability transitions are *gerade* ($g$), forbidding any wavenumber overlap.",
    featuredDemoId: "inorg-symmetry",
    featuredDemoLabel: "Classify Point Groups & Character Tables",
    labId: "symmetry-lab",
    labTitle: "Lab 1: Point Group Classifier",
    sections: [
      {
        id: "inorg-1-flow",
        heading: "1. Flow-Tree Point Group Assignment & Chirality",
        body: "Always test principal $C_n$ axis first, then check $n$ perpendicular $C_2$ axes ($D$ vs $C$ families), then look for $\\sigma_h$, $\\sigma_v$, or $\\sigma_d$. A molecule is optically **chiral** if and only if it lacks all improper axes $S_n$ (including mirror planes $S_1 = \\sigma$ and inversion $S_2 = i$).",
        links: [
          {
            label: "Compare XeF4 (D4h) vs NH3 (C3v)",
            description: "Inspect full Character Tables, polarity & Mutual Exclusion",
            kind: "sandbox",
            action: { tab: "symmetry-lab", symMolId: "xef4" },
          },
          {
            label: "Inspect Octahedral SF6 (Oh)",
            description: "Notice T1u IR vs A1g/Eg/T2g Raman parity separation",
            kind: "sandbox",
            action: { tab: "symmetry-lab", symMolId: "sf6" },
          },
        ],
      },
    ],
  },
  {
    id: "inorg-ch2-hsab",
    unitId: "u2-hsab-bonding",
    chapterNum: 2,
    code: "Chapter 2 · HSAB, Chelation & pi-Acceptors",
    title: "Pearson Hard-Soft Acid-Base Matching & Synergistic Carbonyls",
    subtitle: "Why Carbon Monoxide Grips Electron-Rich Metals While Red-Shifting nu(CO)",
    accent: "#0ea5e9",
    readMinutes: 6,
    hook: "Carbon monoxide has an almost nonexistent permanent dipole (~0.11 D)—so why does it bind transition metals tightly enough to poison hemoglobin yet drop its own C=O IR stretch from 2143 cm⁻¹ down toward 1850 cm⁻¹?",
    keyTakeaway:
      "Soft acids and soft bases share diffuse, polarizable **frontier MOs** rather than raw charge density. On low-valent metals, **$\\pi$-backbonding** donates filled $d_\\pi$ density into CO $\\pi^*$ antibonding orbitals—strengthening M–C while weakening C≡O.",
    labId: "cft-lab",
    labTitle: "Lab 2: Spectrochemical Series",
    sections: [
      {
        id: "inorg-2-series",
        heading: "1. Origin of the Spectrochemical Series",
        body: "$\\pi$-Donor halides ($\\text{I}^- < \\text{Br}^- < \\text{Cl}^- < \\text{F}^-$) push $t_{2g}$ orbitals UP in energy, shrinking $\\Delta_o$. Pure $\\sigma$-donors ($\\text{NH}_3 < \\text{en}$) sit in the middle, and $\\pi$-acceptors ($\\text{CO}, \\text{CN}^-$) pull $t_{2g}$ DOWN cleanly, maximizing $\\Delta_o$.",
        links: [
          {
            label: "Sweep Weak Cl⁻ vs Strong CN⁻ Ligands",
            description: "Watch Delta_o jump from 8,800 to 28,500 cm^-1 live",
            kind: "sandbox",
            action: { tab: "cft-lab", dCount: 6, geometry: "octahedral", ligandId: "cl" },
          },
        ],
      },
    ],
  },
  {
    id: "inorg-ch3-cft",
    unitId: "u3-cft-lft",
    chapterNum: 3,
    code: "Chapter 3 · Crystal Field & Magnetism",
    title: "Octahedral, Tetrahedral & Square-Planar d-Splitting, Spin & Jahn-Teller",
    subtitle: "Balancing Delta vs Pairing Energy P, Magnetic Moments mu_eff & d9 Axial Elongation",
    accent: "#a855f7",
    readMinutes: 7,
    hook: "[Fe(H2O)6]2+ and [Fe(CN)6]4- both hold d6 Fe(II) at coordination number 6—why does water make iron strongly paramagnetic (4.90 BM) while cyanide shuts off magnetism completely?",
    keyTakeaway:
      "When ligand field splitting exceeds pairing energy ($\\Delta_o > P$), electrons pair in low-lying $t_{2g}$ orbitals (**Low-Spin**, large negative CFSE). Unequal occupancy of high $\\sigma^*$ $e_g$ orbitals ($d^9$, HS $d^4$) forces strong **Jahn-Teller distortion**.",
    featuredDemoId: "inorg-cft",
    featuredDemoLabel: "Trigger High-Spin vs Low-Spin Crossover",
    labId: "cft-lab",
    labTitle: "Lab 2: CFT / LFT & Magnetism",
    sections: [
      {
        id: "inorg-3-geom",
        heading: "1. Tetrahedral 4/9 Delta_o vs Square Planar d8",
        body: "Tetrahedral ligands invert ($e$ below $t_2$) with $\\Delta_t = \\frac{4}{9}\\Delta_o$, keeping every homoleptic tetrahedral complex **high-spin**. Conversely, strong-field $d^8$ metals ($\\text{Pd}^{2+}, \\text{Pt}^{2+}, \\text{Rh}^+$) gain huge stabilization in **square planar** geometry by leaving high $d_{x^2-y^2}$ empty.",
        links: [
          {
            label: "Compare d6 Low-Spin [Fe(CN)6]4- vs d8 Square Planar",
            description: "Inspect orbital levels, CFSE & spin-only magnetic moments",
            kind: "sandbox",
            action: { tab: "cft-lab", dCount: 6, geometry: "octahedral", ligandId: "cn" },
          },
        ],
      },
    ],
  },
  {
    id: "inorg-ch4-spec",
    unitId: "u4-electronic-spec",
    chapterNum: 4,
    code: "Chapter 4 · Selection Rules & Color",
    title: "Laporte Rule, Tanabe-Sugano Diagrams & Charge-Transfer Bands",
    subtitle: "Why d0 Permanganate Is Intense Violet While High-Spin d5 [Mn(H2O)6]2+ Looks Colorless",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "High-spin $d^5$ manganese(II) has five d electrons yet looks pale, barely tinted pink—whereas $d^0$ $\\text{MnO}_4^-$ with ZERO d electrons stains water deep electric purple. What gives?",
    keyTakeaway:
      "Octahedral $d \\to d$ transitions violate the **Laporte rule** ($g \\not\\to g$), and high-spin $d^5$ cannot promote an electron without flipping spin (**Spin-forbidden**). Tetrahedral $\\text{MnO}_4^-$ shines via **LMCT** ($\\text{O}\\,2p \\to \\text{Mn}\\,3d$) which satisfies both selection rules.",
    labId: "cft-lab",
    labTitle: "Lab 2: Absorbed vs Observed Color",
    sections: [
      {
        id: "inorg-4-color",
        heading: "1. Absorbed Wavelengths vs Observed Complement",
        body: "Increasing $\\Delta_o$ along the Spectrochemical Series shifts $\\lambda_{\\text{abs}} \\approx 10^7 / \\Delta$ from long red wavelengths (looking green/blue) toward blue/violet wavelengths (looking yellow/orange).",
        links: [
          {
            label: "Explore Ligand Color Swatch Shifts",
            description: "Swap weak halides, H2O, NH3, and CN- and watch color shift",
            kind: "sandbox",
            action: { tab: "cft-lab", dCount: 7, geometry: "tetrahedral", ligandId: "cl" },
          },
        ],
      },
    ],
  },
  {
    id: "inorg-ch5-organomet",
    unitId: "u5-organometallics",
    chapterNum: 5,
    code: "Chapter 5 · 18-Electron Rule & Catalysis",
    title: "Organometallic Counting, Oxidative Addition & Catalytic Loops",
    subtitle: "Why Reactive Cross-Coupling Catalysts Prefer 14e⁻ / 16e⁻ Over Closed 18e⁻ Shells",
    accent: "#10b981",
    readMinutes: 7,
    hook: "Eighteen electrons means rock-solid stability like Ferrocene and $\\text{Cr(CO)}_6$—yet if you feed an inert $18e^-$ precatalyst straight to a flask without ligand loss, catalysis stalls dead.",
    keyTakeaway:
      "Count valence electrons cleanly via $\\text{VE} = (\\text{Group} - \\text{Ox}) + 2L + 2X + 6\\text{Cp}$. Active late-metal catalysts cycle between $14e^-$ / $16e^-$ and $16e^-$ / $18e^-$ through **Oxidative Addition**, **Transmetallation**, **Migratory Insertion**, and **Reductive Elimination**.",
    featuredDemoId: "inorg-organomet",
    featuredDemoLabel: "Step Through Suzuki & Wilkinson Cycles",
    labId: "organomet-lab",
    labTitle: "Lab 3: Electron Counter & Cycles",
    sections: [
      {
        id: "inorg-5-cycles",
        heading: "1. Elementary Organometallic Moves",
        body: "**Oxidative Addition** adds $+2$ to oxidation state, $+2$ coordination number, and $+2e^-$. **1,1-Migratory Insertion** and **Transmetallation** change electron count/coordination without changing formal oxidation state. Beware fast $\\beta$-hydride elimination whenever syn $\\beta$-H + cis vacancy coexist!",
        links: [
          {
            label: "Walk Suzuki-Miyaura Cross-Coupling",
            description: "Track Pd(0) <-> Pd(II) oxidation state & 14e-/16e- count step by step",
            kind: "sandbox",
            action: { tab: "organomet-lab", omMode: "cycle", cycleId: "suzuki" },
          },
          {
            label: "Open 18-Electron Counter & Custom Metal Mixer",
            description: "Test Ferrocene, Cr(CO)6, Vaska's Ir(I) & Wilkinson's Catalyst",
            kind: "sandbox",
            action: { tab: "organomet-lab", omMode: "count", omPreset: "wilkinson" },
          },
        ],
      },
    ],
  },
  {
    id: "inorg-ch6-solid",
    unitId: "u6-solid-bioinorg",
    chapterNum: 6,
    code: "Chapter 6 · Solid State & Bioinorganic",
    title: "Crystal Lattice Packing, Band Theory & Metalloenzyme Active Sites",
    subtitle: "How Ionic Radius Ratios Fill Holes & Why Hemoglobin Snaps Planar on Oxygenation",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "Why does oxygen binding in hemoglobin trigger a conformational protein wave across all four globin subunits—powered purely by high-spin vs low-spin $d^6$ ionic radius physics?",
    keyTakeaway:
      "In CCP/FCC lattices with $N$ anions, $N$ **octahedral** and $2N$ **tetrahedral holes** host cations per ionic radius ratio; **Born-Landé** lattice energy scales with $z_+ z_- / r_0$. In biology, converting deoxy HS $d^6$ Fe(II) to LS $d^6$ removes antibonding $e_g^*$ electrons, shrinking iron cleanly into the heme ring!",
    labId: "cft-lab",
    labTitle: "Lab 2: Fe(II) Spin-Crossover Physics",
    sections: [
      {
        id: "inorg-6-hb",
        heading: "1. Heme Spin Crossover & Cooperativity",
        body: "Emptying the two $\\sigma$-antibonding $e_g$ ($d_{x^2-y^2}, d_{z^2}$) orbitals contracts Fe–N bond lengths, pulling proximal His-F8 by ~0.4 Å to shift quaternary T-state toward high-affinity R-state!",
        links: [
          {
            label: "Inspect High-Spin vs Low-Spin d6 Radius Effect",
            description: "Compare t2g^4 eg^2 vs zero-antibonding t2g^6 eg^0 occupancy",
            kind: "sandbox",
            action: { tab: "cft-lab", dCount: 6, geometry: "octahedral", ligandId: "h2o" },
          },
        ],
      },
    ],
  },
];
