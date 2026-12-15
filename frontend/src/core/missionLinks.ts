export interface MissionTag {
  missionId: "mcat" | "cissp";
  badge: string;
  sectionCode: string;
  targetTab: string;
  targetDemo: string;
  accent: string;
  reason: string;
}

const MCAT_CPBS: Omit<MissionTag, "reason"> = {
  missionId: "mcat",
  badge: "MCAT · CPBS High-Yield",
  sectionCode: "CPBS",
  targetTab: "exam",
  targetDemo: "cpbs",
  accent: "#14b8a6",
};

const MCAT_CARS: Omit<MissionTag, "reason"> = {
  missionId: "mcat",
  badge: "MCAT · CARS High-Yield",
  sectionCode: "CARS",
  targetTab: "exam",
  targetDemo: "cars",
  accent: "#a855f7",
};

const MCAT_BBLS: Omit<MissionTag, "reason"> = {
  missionId: "mcat",
  badge: "MCAT · BBLS High-Yield",
  sectionCode: "BBLS",
  targetTab: "exam",
  targetDemo: "bbls",
  accent: "#10b981",
};

const MCAT_PSBB: Omit<MissionTag, "reason"> = {
  missionId: "mcat",
  badge: "MCAT · PSBB High-Yield",
  sectionCode: "PSBB",
  targetTab: "exam",
  targetDemo: "psbb",
  accent: "#f59e0b",
};

const CHAPTER_MISSION_MAP: Record<string, MissionTag[]> = {
  // MCAT — GenChem
  "genchem:gc-ch-4": [{ ...MCAT_CPBS, reason: "Phase diagrams & triple-point thermodynamics tested in CPBS." }],
  "genchem:gc-ch-5": [{ ...MCAT_CPBS, reason: "ΔG = ΔH − TΔS, equilibrium & electrochemistry in CPBS." }],
  "genchem:gc-ch-6": [{ ...MCAT_CPBS, reason: "Henderson-Hasselbalch buffers, pKa±1 zones & titrations." }],

  // MCAT — Orgo
  "orgo:orgo-ch-1": [{ ...MCAT_CPBS, reason: "pKa extraction separations, ARIO & acid-base reactivity." }],
  "orgo:orgo-ch-2": [{ ...MCAT_BBLS, reason: "R/S stereocenters, diastereomers & chiral enzyme binding." }],
  "orgo:orgo-ch-6": [{ ...MCAT_CPBS, reason: "IR carbonyl/hydroxyl bands & ¹H NMR structure puzzles." }],

  // MCAT — Biochem
  "biochem:bc-ch-1": [{ ...MCAT_BBLS, reason: "20 Amino Acids side-chain pKa, peptide pI & gel migration." }],
  "biochem:bc-ch-2": [{ ...MCAT_BBLS, reason: "Michaelis-Menten & Lineweaver-Burk inhibition signatures." }],
  "biochem:bc-ch-3": [{ ...MCAT_BBLS, reason: "Central dogma, missense/nonsense mutations & replication." }],
  "biochem:bc-ch-4": [{ ...MCAT_BBLS, reason: "ATP coupling, glycolysis/PPP shunts & metabolic control." }],

  // MCAT — Cell Bio
  "cellbio:bio-ch-1": [{ ...MCAT_BBLS, reason: "Organelles, protein sorting & endogenous MHC I immunity." }],
  "cellbio:bio-ch-2": [{ ...MCAT_BBLS, reason: "Osmolarity, Na+/K+ ATPase, nephron transport & osmosis." }],
  "cellbio:bio-ch-3": [{ ...MCAT_BBLS, reason: "Chemiosmotic proton gradient & ETC ATP output." }],
  "cellbio:bio-ch-4": [{ ...MCAT_BBLS, reason: "Lac operon, DNA semiconservative copy & Hardy-Weinberg." }],

  // MCAT — Physics & EM
  "physics:phys-ch-3": [{ ...MCAT_CPBS, reason: "Work-energy, fluids & Poiseuille r⁴ vascular flow." }],
  "em:em-ch3-circuits": [{ ...MCAT_CPBS, reason: "RC membrane τ = RC constants & series/parallel loops." }],
  "em:em-ch6-optics": [{ ...MCAT_CPBS, reason: "Thin-lens P = 1/f diopters, myopia & Snell TIR." }],

  // MCAT — Psych, Logic, Rhetoric & Philosophy
  "cogpsych:psy-ch-2": [{ ...MCAT_PSBB, reason: "SM-2 spacing, operant schedules & experimental validity." }],
  "cogpsych:psy-ch-4": [{ ...MCAT_PSBB, reason: "Signal detection, heuristic biases & memory dissociation." }],
  "logic:log-ch-1": [{ ...MCAT_CARS, reason: "Conditional contrapositives (~Q -> ~P) on CARS logic stems." }],
  "logic:log-ch-2": [{ ...MCAT_CARS, reason: "Validity vs soundness & equivocation argument flaws." }],
  "rhetoric:rhet-ch-1": [{ ...MCAT_CARS, reason: "Theses, logical warrants & unstated passage premises." }],
  "rhetoric:rhet-ch-2": [{ ...MCAT_CARS, reason: "Authorial attitude, concessions & contrastive pivots." }],
  "philosophy:phil-ch3-ethics": [{ ...MCAT_CARS, reason: "Ethical reasoning & counterarguments in CARS humanities passages." }],

  // MCAT — Human Physiology & Neuroscience
  "physiology:physio-ch2-cardio": [{ ...MCAT_BBLS, reason: "Frank-Starling PV loops, CO = HR × SV & Poiseuille r⁴ flow." }],
  "physiology:physio-ch3-respiratory": [{ ...MCAT_BBLS, reason: "Bohr O₂-Hb CADET right shift, HbF & bicarbonate chloride shift." }],
  "physiology:physio-ch4-renal": [{ ...MCAT_BBLS, reason: "Loop of Henle countercurrent gradient, ADH/Aldosterone & Winter's ABG." }],
  "physiology:physio-ch5-endocrine": [{ ...MCAT_BBLS, reason: "FLAT PEG, HPA cortisol cascade, peptide vs steroid & GLUT4 loops." }],
  "physiology:physio-ch6-immune": [{ ...MCAT_BBLS, reason: "MHC I (CD8) vs MHC II (CD4) Rule of 8 & IgG secondary anamnesis." }],
  "neuro:neuro-ch1-membrane": [{ ...MCAT_PSBB, reason: "Nernst potential, Na⁺/K⁺ 3-out 2-in pump & GHK resting −70 mV." }],
  "neuro:neuro-ch2-ap": [{ ...MCAT_BBLS, reason: "All-or-none −55 mV spikes, refractory h-gates & saltatory myelination." }],
  "neuro:neuro-ch3-synapses": [{ ...MCAT_PSBB, reason: "Ca²⁺ SNARE release, EPSP/IPSP hillock summation & NMDA LTP." }],
  "neuro:neuro-ch5-circuits": [{ ...MCAT_PSBB, reason: "Patient H.M. memory dissociation, basal ganglia & N3/REM sleep EEG." }],

  // MCAT — Sociology, Behavior & Public Health
  "socpub:socpub-ch1-biostats": [{ ...MCAT_PSBB, reason: "Sensitivity/Specificity, prevalence-driven PPV, Odds Ratios & NNT evidence." }],
  "socpub:socpub-ch2-epi": [{ ...MCAT_PSBB, reason: "RCT/Cohort/Case-Control design, confounding, lead-time bias & survival curves." }],
  "socpub:socpub-ch3-sociology": [{ ...MCAT_PSBB, reason: "Functionalism (Sick Role), Conflict Theory, Symbolic Interactionism & Medicalization." }],
  "socpub:socpub-ch4-sdoh": [{ ...MCAT_PSBB, reason: "SDOH disparities, Intersectionality, SES Whitehall gradient & Demographic Transition." }],
  "socpub:socpub-ch5-development": [{ ...MCAT_PSBB, reason: "Piaget, Erikson, Kohlberg, Fundamental Attribution Error, Asch & Stereotype Threat." }],
  "socpub:socpub-ch6-clinical": [{ ...MCAT_PSBB, reason: "Biopsychosocial/Diathesis-Stress, DSM-5 Clusters A/B/C & Bipolar I vs II." }],

  // MCAT — Molecular Genetics, Lab Methods & Microbiology
  "molbio:molbio-ch1-assays": [{ ...MCAT_BBLS, reason: "Native vs Non-Reducing/Reducing SDS-PAGE, SNoW DRoP blots & Chromatography." }],
  "molbio:molbio-ch2-pcr": [{ ...MCAT_BBLS, reason: "Circular vs linear restriction fragments, RT-qPCR 2^(−ΔΔCt), Sanger & CRISPR." }],
  "molbio:molbio-ch3-regulation": [{ ...MCAT_BBLS, reason: "Lac operon CAP-cAMP + merodiploids, HAT/HDAC chromatin & siRNA/miRNA." }],
  "molbio:molbio-ch4-pedigrees": [{ ...MCAT_BBLS, reason: "Pedigree rule-outs (XLR, XLD, Mito), linkage recombination (cM) & epistasis." }],
  "molbio:molbio-ch5-micro": [{ ...MCAT_BBLS, reason: "Gram+/− envelopes, Vancomycin porin exclusion, Hfr & ribosomal drugs." }],
  "molbio:molbio-ch6-virology": [{ ...MCAT_BBLS, reason: "+ssRNA vs −ssRNA RdRp, Retrovirus RT/Integrase/Protease & PrP^Sc prions." }],

  // CISSP — Cyber, Networking & Systems
  "cyber:cyber-ch-1": [{ missionId: "cissp", badge: "CISSP · D1/D3 Threat Modeling", sectionCode: "D1", targetTab: "cat", targetDemo: "d1-risk", accent: "#f59e0b", reason: "Defense in depth & risk governance." }],
  "cyber:cyber-ch-2": [{ missionId: "cissp", badge: "CISSP · Domain 4 Network Sec", sectionCode: "D4", targetTab: "cat", targetDemo: "d4-network", accent: "#f59e0b", reason: "TLS 1.3 handshake, PFS & PKI identity verification." }],
  "cyber:cyber-ch-3": [{ missionId: "cissp", badge: "CISSP · Domain 3 Cryptography", sectionCode: "D3", targetTab: "cat", targetDemo: "d3-arch", accent: "#f59e0b", reason: "AEAD, key lifecycle & token signing primitives." }],
  "cyber:cyber-ch-4": [{ missionId: "cissp", badge: "CISSP · Domain 8 AppSec", sectionCode: "D8", targetTab: "cat", targetDemo: "d8-sdlc", accent: "#f59e0b", reason: "OWASP Top 10 & SDLC security remediation." }],
  "cyber:cyber-ch-5": [{ missionId: "cissp", badge: "CISSP · Domain 5 IAM & Zero Trust", sectionCode: "D5", targetTab: "cat", targetDemo: "d5-iam", accent: "#f59e0b", reason: "Federation, Kerberos, OAuth & least privilege." }],
  "networking:nw-ch-1": [{ missionId: "cissp", badge: "CISSP · Domain 4 OSI Layers", sectionCode: "D4", targetTab: "cat", targetDemo: "d4-network", accent: "#f59e0b", reason: "OSI encapsulation boundaries & perimeter controls." }],
  "networking:nw-ch-2": [{ missionId: "cissp", badge: "CISSP · Domain 4 CIDR & NAT", sectionCode: "D4", targetTab: "cat", targetDemo: "d4-network", accent: "#f59e0b", reason: "Subnet segmentation & firewall boundary design." }],
  "networking:nw-ch-3": [{ missionId: "cissp", badge: "CISSP · Domain 4 BGP & Routing", sectionCode: "D4", targetTab: "cat", targetDemo: "d4-network", accent: "#f59e0b", reason: "Route filtering & network plane resilience." }],
  "networking:nw-ch-4": [{ missionId: "cissp", badge: "CISSP · Domain 4 TCP Security", sectionCode: "D4", targetTab: "cat", targetDemo: "d4-network", accent: "#f59e0b", reason: "SYN flood defense & transport availability." }],
  "systems:sys-ch-3": [{ missionId: "cissp", badge: "CISSP · Domain 3/8 Memory Safety", sectionCode: "D3", targetTab: "cat", targetDemo: "d3-arch", accent: "#f59e0b", reason: "Use-after-free, bounds isolation & ring security." }],
};

export function getChapterMissionTags(factoryId: string, chapterId: string): MissionTag[] {
  return CHAPTER_MISSION_MAP[`${factoryId}:${chapterId}`] || [];
}
