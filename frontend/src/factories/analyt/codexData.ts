import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { AnalytLabAction } from "../../core/types";

export const ANALYT_CODEX_CHAPTERS: CodexChapter<AnalytLabAction>[] = [
  {
    id: "analyt-ch1-calib",
    unitId: "u1-error-calib",
    chapterNum: 1,
    code: "Chapter 1 · Calibration & Outliers",
    title: "Error Propagation, LOD / LOQ & Statistical Outlier Control",
    subtitle: "Why Matrix Suppression Fools External Curves and How Standard Addition + Grubbs G Save Your Data",
    accent: "#ec4899",
    readMinutes: 5,
    hook: "A trace drug concentration reads 40% lower in patient serum than in clean methanol—even when R^2 is 0.9999. More replicate solvent standards won't fix a matrix slope error, and dropping an annoying replicate without a statistical test invites committee rejection.",
    keyTakeaway:
      "Regression-based $\\text{LOD} = 3.3\\,s_{y/x}/m$ and $\\text{LOQ} = 10\\,s_{y/x}/m$ guard the quantitative floor; **Standard Addition** cancels multiplicative matrix suppression; and the **Grubbs $G$-test** ($G = |x_{\\text{suspect}} - \\bar{x}|/s$, computed *with* the suspect point included) prevents biased data trimming.",
    featuredDemoId: "analyt-cv",
    featuredDemoLabel: "Run Calibration LOD & Grubbs Test",
    labId: "cv-lab",
    labTitle: "Lab 3: CV & Calibration Outlier Lab",
    sections: [
      {
        id: "an-1-ols",
        heading: "1. Calibration Sensitivity, LOD/LOQ & Standard Addition",
        body: "When propagating uncertainty across dilutions $z = x\\cdot y / w$, **relative** variances add in quadrature: $(s_z/z)^2 = (s_x/x)^2 + (s_y/y)^2 + (s_w/w)^2$. In real biological or environmental matrices, co-eluting salts/proteins suppress ESI signal multiplicatively; spiking known analyte aliquots straight into the sample matrix measures slope $m$ inside the exact native matrix.",
        links: [
          {
            label: "Trigger Suspect Outlier in Grubbs Lab",
            description: "Compare OLS LOD/LOQ and watch G_calc cross G_crit (95%)",
            kind: "sandbox",
            action: { tab: "cv-lab", cvMode: "calib", cvInjectOutlier: true },
          },
        ],
      },
    ],
  },
  {
    id: "analyt-ch2-2dnmr",
    unitId: "u2-2d-nmr",
    chapterNum: 2,
    code: "Chapter 2 · 2D FT-NMR Elucidation",
    title: "DEPT-135, COSY, HSQC, HMBC & NOESY Structure Solving",
    subtitle: "Crossing Quaternary Carbon & Heteroatom Barriers Where Proton COSY Goes Dark",
    accent: "#a855f7",
    readMinutes: 7,
    hook: "Methyl benzoate and phenyl acetate share C8H8O2, nearly identical aromatic rings, and two unsplit singlets—zero proton-proton COSY coupling exists across the ester oxygen or carbonyl. How does 2D NMR nail the regioisomer in one experiment?",
    keyTakeaway:
      "**HSQC** maps 1-bond $^1J_{\\text{CH}}$ pairs cleanly (leaving quaternary carbons blank), while **HMBC** bridges 2–3 covalent bonds ($^{2\\text{–}3}J_{\\text{CH}}$) straight through quaternary $C=O$ and $-O-$ heteroatoms so you tell Ar-$\\text{COOCH}_3$ from Ar-$\\text{OCOCH}_3$ instantly.",
    featuredDemoId: "analyt-spec",
    featuredDemoLabel: "Launch Unknown Structure Detective",
    labId: "spec-lab",
    labTitle: "Lab 1: 2D NMR & HRMS Unknown Detective",
    sections: [
      {
        id: "an-2-workflow",
        heading: "1. The Orthogonal 2D NMR Checklist",
        body: "Always follow a disciplined sequence: **(1) Broadband $^{13}\\text{C}$ + DEPT-135** to separate $\\text{CH}_3/\\text{CH}$ (up), $\\text{CH}_2$ (down), and quaternary $C_q$ (absent); **(2) HSQC** to tether every $^1\\text{H}$ multiplet to its direct carbon; **(3) COSY** to assemble continuous proton spin systems; **(4) HMBC** to bolt spin fragments together across carbonyls/O/N; **(5) NOESY** + **Karplus $^3J_{\\text{HH}}$** for 3D stereochemistry.",
        links: [
          {
            label: "Solve Unknown #4: Ester vs Aryl OCH3 HMBC",
            description: "Distinguish Methyl 4-methoxybenzoate via HMBC into 166.9 vs 163.4 ppm",
            kind: "sandbox",
            action: { tab: "spec-lab", specMode: "unknown", specUnknownId: "methyl_4_methoxybenzoate" },
          },
          {
            label: "Inspect Unknown #1: Ethyl Benzoate",
            description: "Track COSY ethyl spin pair + dual HMBC to ester C=O",
            kind: "sandbox",
            action: { tab: "spec-lab", specMode: "unknown", specUnknownId: "ethyl_benzoate" },
          },
        ],
      },
    ],
  },
  {
    id: "analyt-ch3-hrms",
    unitId: "u3-mass-spec",
    chapterNum: 3,
    code: "Chapter 3 · High-Resolution MS",
    title: "Exact Mass Defect, IHD, Nitrogen Rule & Halogen Envelopes",
    subtitle: "Extracting Molecular Formulas Before Touching an NMR Spectrum",
    accent: "#f43f5e",
    readMinutes: 6,
    hook: "A qualifying exam gives only $m/z = 197.97$ and $199.97$ at 100 : 98 intensity plus one IR band at $1685\\text{ cm}^{-1}$. Before writing a single structural guess, exact mass defect and Pascal halogen envelopes lock down the exact atom counts.",
    keyTakeaway:
      "**Nitrogen Rule parity** flips with odd vs even N count on neutral $[\\text{M}]^{+\\bullet}$ ions (remember ESI $[\\text{M}+\\text{H}]^+$ shifts parity by $+1\\,\\text{Da}$!), while $^{35}\\text{Cl}/^{37}\\text{Cl}$ ($3:1$) and $^{79}\\text{Br}/^{81}\\text{Br}$ ($1:1$) generate unmistakable $M+2/M+4$ Pascal signatures.",
    featuredDemoId: "analyt-spec",
    featuredDemoLabel: "Simulate Cl/Br Isotope Envelopes",
    labId: "spec-lab",
    labTitle: "Lab 1: HRMS & Isotope Calculator",
    sections: [
      {
        id: "an-3-iso",
        heading: "1. Binomial Halogen Patterns & Sub-5 ppm Exact Mass",
        body: "On an Orbitrap or Q-TOF analyzer, $^1\\text{H}$ carries positive mass defect ($+0.007825\\text{ Da}$) while $^{16}\\text{O}$ ($-0.005085$) and $^{35}\\text{Cl}$ ($-0.031147$) carry negative defect—separating isobaric candidates by hundreds of ppm. Combine with $\\text{IHD} = C + 1 - (H + X - N)/2$.",
        links: [
          {
            label: "Detect Unknown #3 (Odd Mass + 3:1 Cl)",
            description: "Notice odd M+ 127 Da + 3:1 Chlorine doublet in 4-Chloroaniline",
            kind: "sandbox",
            action: { tab: "spec-lab", specMode: "unknown", specUnknownId: "4_chloroaniline" },
          },
          {
            label: "Run C6H4ClBr 3:4:1 Isotope Mix",
            description: "Convolve 1 Cl (3:1) and 1 Br (1:1) inside live HRMS calculator",
            kind: "sandbox",
            action: { tab: "spec-lab", specMode: "hrms", specC: 6, specH: 4, specN: 0, specO: 0, specCl: 1, specBr: 1 },
          },
        ],
      },
    ],
  },
  {
    id: "analyt-ch4-chrom",
    unitId: "u4-chromatography",
    chapterNum: 4,
    code: "Chapter 4 · Separations & Van Deemter",
    title: "Van Deemter Plate Height, Sub-2 um UHPLC & Purnell Resolution",
    subtitle: "Why Doubling Selectivity Alpha Easily Beats Quadrupling Column Length",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "A student tries to separate two co-eluting pharmaceuticals ($R_s = 0.75$) by cranking flow velocity up to finish sooner—making resolution collapse further. Another doubles column length and doubles analysis time only to crawl to $R_s = 1.06$. What physically controls plate height?",
    keyTakeaway:
      "In $H(u) = A + B/u + C\\,u$, longitudinal diffusion $B/u$ blurs slow runs while mass-transfer resistance $C \\propto d_p^2$ ruins fast packed runs—which is why shrinking packing from $5\\,\\mu\\text{m}$ to $1.7\\,\\mu\\text{m}$ cuts $C$-term loss $\\sim 9\\times$. Meanwhile **Purnell $R_s$** rewards tuning chemical selectivity $\\alpha$ linearly rather than $\\sqrt{N}$.",
    featuredDemoId: "analyt-chrom",
    featuredDemoLabel: "Optimize Van Deemter Curve Live",
    labId: "chrom-lab",
    labTitle: "Lab 2: Chromatography & Van Deemter Lab",
    sections: [
      {
        id: "an-4-purnell",
        heading: "1. $A/B/C$ Physics vs Open-Tubular WCOT GC",
        body: "Capillary WCOT GC columns contain no packed spheres ($A = 0$!), allowing razor-sharp hundreds-of-thousands of plates $N$. In RP-HPLC ($\\text{C}_{18}$), remember polar solutes elute FIRST and increasing $\\text{H}_2\\text{O}$ slows hydrophobic elution ($k'$ climbs).",
        links: [
          {
            label: "Compare 5 um HPLC vs 1.7 um UHPLC",
            description: "Watch the C*u mass-transfer slope flatten on sub-2 um particles",
            kind: "sandbox",
            action: { tab: "chrom-lab", chromColumn: "uhplc_1_7um", chromFlow: 0.75, chromAlpha: 1.2, chromK2: 4.0 },
          },
        ],
      },
    ],
  },
  {
    id: "analyt-ch5-cv",
    unitId: "u5-electrochem",
    chapterNum: 5,
    code: "Chapter 5 · Electroanalytical Chemistry",
    title: "Cyclic Voltammetry Duck Curves, Randles-Sevcik & Kinetics",
    subtitle: "Reading Electron Count, Diffusion vs Adsorption & Follow-Up Reactions from Peak Shapes",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Sweep electrode potential up and back down in a cyclic voltammogram: a clean Nernstian 'duck' wave separates its forward and reverse peaks by $59.2/n\\text{ mV}$. Why do those peaks pull wide apart at faster scan rates, and how do you tell slow interfacial $k^0$ from an unstable follow-up chemical reaction?",
    keyTakeaway:
      "For a freely diffusing couple, Randles-Sevcik gives $i_p \\propto n^{3/2} \\nu^{1/2}$ (adsorbed monolayers scale linearly as $\\nu^1$!). If $|i_{pc}/i_{pa}| = 1$ stays constant as $\\Delta E_p$ grows with scan rate $\\nu$, suspect slow **Nicholson $k^0$** quasi-reversibility or uncompensated $iR$—not a destructive EC follow-up reaction.",
    featuredDemoId: "analyt-cv",
    featuredDemoLabel: "Sweep CV Duck Curve Scan Rate",
    labId: "cv-lab",
    labTitle: "Lab 3: Cyclic Voltammetry Duck Curve",
    sections: [
      {
        id: "an-5-cv",
        heading: "1. Diagnosing E, EC & Quasi-Reversible Regimes",
        body: "Keep three diagnostics razor-sharp for doctoral qualifying exams: **(a) $\\Delta E_p = 59.2/n\\text{ mV}$** at $298\\text{ K}$; **(b) slope of $\\log i_p$ vs $\\log \\nu = 0.5$** for diffusion vs $1.0$ for surface adsorption; **(c) $|i_{pc}/i_{pa}| < 1$ at slow $\\nu$** that recovers toward $1$ at fast $\\nu$ signals a chemical EC reaction consuming the product!",
        links: [
          {
            label: "Drive Quasi-Reversible CV (Low k0, High nu)",
            description: "Watch Nicholson psi drop and peak separation widen past 59 mV",
            kind: "sandbox",
            action: { tab: "cv-lab", cvMode: "cv", cvN: 1, cvScanRate: 300, cvK0: 0.002 },
          },
        ],
      },
    ],
  },
  {
    id: "analyt-ch6-xray-optical",
    unitId: "u6-xray-optical",
    chapterNum: 6,
    code: "Chapter 6 · Optical, ICP-MS & X-Ray",
    title: "FT-IR Interferometry, ICP-MS Collision Cells, XPS & Bragg XRD",
    subtitle: "Instrumental Throughput Advantages & Core-Level / Lattice Diagnostics",
    accent: "#f59e0b",
    readMinutes: 5,
    hook: "How can an ICP-MS measure parts-per-trillion Uranium alongside toxic parts-per-billion Arsenic in seawater—unless $^{40}\\text{Ar}^{35}\\text{Cl}^+$ masquerades as $^{75}\\text{As}^+$ at the exact same integer mass?",
    keyTakeaway:
      "**Fellgett multiplexing** + **Jacquinot slitless throughput** power FT-IR's SNR jump; **He KED collision cells** filter larger polyatomic isobars like $^{40}\\text{Ar}^{35}\\text{Cl}^+$ off $^{75}\\text{As}^+$; **XPS binding energy** climbs cleanly with metal oxidation state; and **Bragg's Law** $n\\lambda = 2d\\sin\\theta$ converts diffraction $2\\theta$ into lattice $d$-spacings.",
    sections: [
      {
        id: "an-6-summary",
        heading: "1. Choosing the Right Detector for the Analytical Question",
        body: "Always match the probe to length/energy scale: **Orbitrap HRMS** for molecular formulas ($<3\\text{ ppm}$); **2D NMR** for atomic connectivity and stereochemistry; **ICP-MS (w/ KED or $\\text{O}_2$ reaction)** for ppt trace metals; **XPS** for surface ($\\sim 5\\text{ nm}$) oxidation states; and **single-crystal XRD** for definitive 3D heavy-atom coordinates.",
      },
    ],
  },
];
