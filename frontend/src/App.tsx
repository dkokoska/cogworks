import { lazy, Suspense, useEffect, useState, type ComponentType } from "react";
import { cogworksApi, IS_STANDALONE } from "./core/api";
import { flushOfflineReviewQueue } from "./core/offlineTravel";
import { type AthenaDrawerRequest } from "./core/athenaDrawer";
import { AboutSelfHostModal } from "./core/components/AboutSelfHostModal";
import { AiSettingsModal } from "./core/components/AiSettingsModal";
import { AthenaDrawer } from "./core/components/AthenaDrawer";
import { AudioBriefingProvider } from "./core/components/AudioBriefingModal";
import { ChalkboardProvider } from "./core/components/ChalkboardModal";
import { ConceptBridgesModal } from "./core/components/ConceptBridgesModal";
import { PythonSandboxProvider } from "./core/components/PythonSandboxModal";
import { SelectionExplainLayer } from "./core/components/ConceptPopover";
import { CurriculumMapModal } from "./core/components/CurriculumMapModal";
import { DailySparkModal, loadSparkStreak } from "./core/components/DailySparkBanner";
import { MobileBottomNav } from "./core/components/MobileBottomNav";
import { ServerControlProvider } from "./core/components/ServerControlModal";
import { VideoPipPlayer } from "./core/components/VideoPipPlayer";
import { VideoStudioDrawer } from "./core/components/VideoStudioDrawer";
import { LearningModeProvider } from "./core/LearningModeContext";
import { VideoStudioProvider } from "./core/VideoStudioContext";
import { ThemeProvider } from "./core/ThemeContext";
import { buildHubHash, markInternalNavigation, NavigationProvider, writeHubFilter } from "./core/navigation";
import { SuiteHomePage } from "./core/pages/SuiteHomePage";
import type { FactoryInfo } from "./core/types";

export interface FactoryAppComponentProps {
  factory: FactoryInfo;
  showHomeButton: boolean;
  initialTour?: boolean;
  initialTab?: string;
  initialDemo?: string;
  onGoHome: () => void;
  onOpenAiSettings: () => void;
}

type LazyFactoryComponent = ComponentType<FactoryAppComponentProps>;

const QuickJumpModal = lazy(() =>
  import("./core/components/QuickJumpModal").then((m) => ({ default: m.QuickJumpModal }))
);

const LAZY_FACTORY_APPS: Record<string, LazyFactoryComponent> = {
  orgo: lazy(() => import("./factories/orgo/OrgoFactoryApp").then((m) => ({ default: m.OrgoFactoryApp }))),
  genchem: lazy(() => import("./factories/genchem/GenChemFactoryApp").then((m) => ({ default: m.GenChemFactoryApp }))),
  biochem: lazy(() => import("./factories/biochem/BiochemFactoryApp").then((m) => ({ default: m.BiochemFactoryApp }))),
  culinary: lazy(() => import("./factories/culinary/CulinaryFactoryApp").then((m) => ({ default: m.CulinaryFactoryApp }))),
  quantum: lazy(() => import("./factories/quantum/QuantumFactoryApp").then((m) => ({ default: m.QuantumFactoryApp }))),
  cyber: lazy(() => import("./factories/cyber/CyberFactoryApp").then((m) => ({ default: m.CyberFactoryApp }))),
  ml: lazy(() => import("./factories/ml/MlFactoryApp").then((m) => ({ default: m.MlFactoryApp }))),
  llm: lazy(() => import("./factories/llm/LlmFactoryApp").then((m) => ({ default: m.LlmFactoryApp }))),
  agents: lazy(() => import("./factories/agents/AgentsFactoryApp").then((m) => ({ default: m.AgentsFactoryApp }))),
  gamedesign: lazy(() => import("./factories/gamedesign/GameDesignFactoryApp").then((m) => ({ default: m.GameDesignFactoryApp }))),
  gameeng: lazy(() => import("./factories/gameeng/GameEngFactoryApp").then((m) => ({ default: m.GameEngFactoryApp }))),
  linalg: lazy(() => import("./factories/linalg/LinalgFactoryApp").then((m) => ({ default: m.LinalgFactoryApp }))),
  probstats: lazy(() => import("./factories/probstats/ProbStatsFactoryApp").then((m) => ({ default: m.ProbStatsFactoryApp }))),
  networking: lazy(() => import("./factories/networking/NetworkingFactoryApp").then((m) => ({ default: m.NetworkingFactoryApp }))),
  physics: lazy(() => import("./factories/physics/PhysicsFactoryApp").then((m) => ({ default: m.PhysicsFactoryApp }))),
  algebra: lazy(() => import("./factories/algebra/AlgebraFactoryApp").then((m) => ({ default: m.AlgebraFactoryApp }))),
  calculus: lazy(() => import("./factories/calculus/CalculusFactoryApp").then((m) => ({ default: m.CalculusFactoryApp }))),
  systems: lazy(() => import("./factories/systems/SystemsFactoryApp").then((m) => ({ default: m.SystemsFactoryApp }))),
  cellbio: lazy(() => import("./factories/cellbio/CellBioFactoryApp").then((m) => ({ default: m.CellBioFactoryApp }))),
  algorithms: lazy(() => import("./factories/algorithms/AlgorithmsFactoryApp").then((m) => ({ default: m.AlgorithmsFactoryApp }))),
  economics: lazy(() => import("./factories/economics/EconomicsFactoryApp").then((m) => ({ default: m.EconomicsFactoryApp }))),
  finlit: lazy(() => import("./factories/finlit/FinlitFactoryApp").then((m) => ({ default: m.FinlitFactoryApp }))),
  systhink: lazy(() => import("./factories/systhink/SysthinkFactoryApp").then((m) => ({ default: m.SysthinkFactoryApp }))),
  socpub: lazy(() => import("./factories/socpub/SocpubFactoryApp").then((m) => ({ default: m.SocpubFactoryApp }))),
  molbio: lazy(() => import("./factories/molbio/MolbioFactoryApp").then((m) => ({ default: m.MolbioFactoryApp }))),
  pchem: lazy(() => import("./factories/pchem/PchemFactoryApp").then((m) => ({ default: m.PchemFactoryApp }))),
  inorg: lazy(() => import("./factories/inorg/InorgFactoryApp").then((m) => ({ default: m.InorgFactoryApp }))),
  analyt: lazy(() => import("./factories/analyt/AnalytFactoryApp").then((m) => ({ default: m.AnalytFactoryApp }))),
  rhetoric: lazy(() => import("./factories/rhetoric/RhetoricFactoryApp").then((m) => ({ default: m.RhetoricFactoryApp }))),
  cogpsych: lazy(() => import("./factories/cogpsych/CogPsychFactoryApp").then((m) => ({ default: m.CogPsychFactoryApp }))),
  logic: lazy(() => import("./factories/logic/LogicFactoryApp").then((m) => ({ default: m.LogicFactoryApp }))),
  music: lazy(() => import("./factories/music/MusicFactoryApp").then((m) => ({ default: m.MusicFactoryApp }))),
  astro: lazy(() => import("./factories/astro/AstroFactoryApp").then((m) => ({ default: m.AstroFactoryApp }))),
  alife: lazy(() => import("./factories/alife/AlifeFactoryApp").then((m) => ({ default: m.AlifeFactoryApp }))),
  signals: lazy(() => import("./factories/signals/SignalsFactoryApp").then((m) => ({ default: m.SignalsFactoryApp }))),
  control: lazy(() => import("./factories/control/ControlFactoryApp").then((m) => ({ default: m.ControlFactoryApp }))),
  networks: lazy(() => import("./factories/networks/NetworksFactoryApp").then((m) => ({ default: m.NetworksFactoryApp }))),
  bayesian: lazy(() => import("./factories/bayesian/BayesianFactoryApp").then((m) => ({ default: m.BayesianFactoryApp }))),
  topology: lazy(() => import("./factories/topology/TopologyFactoryApp").then((m) => ({ default: m.TopologyFactoryApp }))),
  qcomp: lazy(() => import("./factories/qcomp/QcompFactoryApp").then((m) => ({ default: m.QcompFactoryApp }))),
  rlworld: lazy(() => import("./factories/rlworld/RlworldFactoryApp").then((m) => ({ default: m.RlworldFactoryApp }))),
  zkcrypto: lazy(() => import("./factories/zkcrypto/ZkcryptoFactoryApp").then((m) => ({ default: m.ZkcryptoFactoryApp }))),
  architecture: lazy(() => import("./factories/architecture/ArchitectureFactoryApp").then((m) => ({ default: m.ArchitectureFactoryApp }))),
  pharma: lazy(() => import("./factories/pharma/PharmaFactoryApp").then((m) => ({ default: m.PharmaFactoryApp }))),
  design: lazy(() => import("./factories/design/DesignFactoryApp").then((m) => ({ default: m.DesignFactoryApp }))),
  geometry: lazy(() => import("./factories/geometry/GeometryFactoryApp").then((m) => ({ default: m.GeometryFactoryApp }))),
  coding: lazy(() => import("./factories/coding/CodingFactoryApp").then((m) => ({ default: m.CodingFactoryApp }))),
  geoscience: lazy(() => import("./factories/geoscience/GeoscienceFactoryApp").then((m) => ({ default: m.GeoscienceFactoryApp }))),
  geopolitics: lazy(() => import("./factories/geopolitics/GeopoliticsFactoryApp").then((m) => ({ default: m.GeopoliticsFactoryApp }))),
  religion: lazy(() => import("./factories/religion/ReligionFactoryApp").then((m) => ({ default: m.ReligionFactoryApp }))),
  philosophy: lazy(() => import("./factories/philosophy/PhilosophyFactoryApp").then((m) => ({ default: m.PhilosophyFactoryApp }))),
  em: lazy(() => import("./factories/em/EmFactoryApp").then((m) => ({ default: m.EmFactoryApp }))),
  relativity: lazy(() => import("./factories/relativity/RelativityFactoryApp").then((m) => ({ default: m.RelativityFactoryApp }))),
  physiology: lazy(() => import("./factories/physiology/PhysiologyFactoryApp").then((m) => ({ default: m.PhysiologyFactoryApp }))),
  neuro: lazy(() => import("./factories/neuro/NeuroFactoryApp").then((m) => ({ default: m.NeuroFactoryApp }))),
  diffeq: lazy(() => import("./factories/diffeq/DiffEqFactoryApp").then((m) => ({ default: m.DiffEqFactoryApp }))),
  infotheory: lazy(() => import("./factories/infotheory/InfoTheoryFactoryApp").then((m) => ({ default: m.InfoTheoryFactoryApp }))),
  comporg: lazy(() => import("./factories/comporg/ComporgFactoryApp").then((m) => ({ default: m.ComporgFactoryApp }))),
  earthlife: lazy(() => import("./factories/earthlife/EarthlifeFactoryApp").then((m) => ({ default: m.EarthlifeFactoryApp }))),
  lawhist: lazy(() => import("./factories/lawhist/LawhistFactoryApp").then((m) => ({ default: m.LawhistFactoryApp }))),
  lingart: lazy(() => import("./factories/lingart/LingartFactoryApp").then((m) => ({ default: m.LingartFactoryApp }))),
  quantfin: lazy(() => import("./factories/quantfin/QuantfinFactoryApp").then((m) => ({ default: m.QuantfinFactoryApp }))),
  matfluid: lazy(() => import("./factories/matfluid/MatfluidFactoryApp").then((m) => ({ default: m.MatfluidFactoryApp }))),
  distsys: lazy(() => import("./factories/distsys/DistsysFactoryApp").then((m) => ({ default: m.DistsysFactoryApp }))),
  inkwell: lazy(() => import("./factories/inkwell/InkwellFactoryApp").then((m) => ({ default: m.InkwellFactoryApp }))),
  scoop: lazy(() => import("./factories/scoop/ScoopFactoryApp").then((m) => ({ default: m.ScoopFactoryApp }))),
  cissp: lazy(() => import("./factories/cissp/CisspFactoryApp").then((m) => ({ default: m.CisspFactoryApp }))),
  mcat: lazy(() => import("./factories/mcat/McatFactoryApp").then((m) => ({ default: m.McatFactoryApp }))),
  lsat: lazy(() => import("./factories/lsat/LsatFactoryApp").then((m) => ({ default: m.LsatFactoryApp }))),
  chemqual: lazy(() => import("./factories/chemqual/ChemQualFactoryApp").then((m) => ({ default: m.ChemQualFactoryApp }))),
  deepdive: lazy(() => import("./factories/deepdive/DeepDiveFactoryApp").then((m) => ({ default: m.DeepDiveFactoryApp }))),
  distiller: lazy(() => import("./factories/distiller/DistillerFactoryApp").then((m) => ({ default: m.DistillerFactoryApp }))),
  decision: lazy(() => import("./factories/decision/DecisionFactoryApp").then((m) => ({ default: m.DecisionFactoryApp }))),
  mathlab: lazy(() => import("./factories/mathlab/MathLabFactoryApp").then((m) => ({ default: m.MathLabFactoryApp }))),
  feynman: lazy(() => import("./factories/feynman/FeynmanFactoryApp").then((m) => ({ default: m.FeynmanFactoryApp }))),
};

const SINGLE_APP = (import.meta.env.VITE_SINGLE_APP || "").trim();

const FALLBACK_FACTORIES: Record<string, FactoryInfo> = {
  orgo: { id: "orgo", name: "Organic Chemistry", subtitle: "Mechanisms, Stereochemistry, Synthesis & Spectroscopy", domain: "Chemistry", description: "", accent_color: "#10b981", icon: "flask", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  genchem: { id: "genchem", name: "General & Physical Chemistry", subtitle: "VSEPR 3D Shapes, Phase Diagrams, Equilibrium & Live Titration", domain: "Chemistry · Physical Foundations", description: "", accent_color: "#0ea5e9", icon: "beaker", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  biochem: { id: "biochem", name: "Biochemistry & Molecular Medicine", subtitle: "Enzymes, Drug Inhibitors, DNA→Protein Mutations & BBB Design", domain: "Chemistry · Life Sciences", description: "", accent_color: "#8b5cf6", icon: "dna", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  culinary: { id: "culinary", name: "Kitchen & Flavor Chemistry", subtitle: "Maillard Crusts, Emulsions, Flavor Receptors & Fermentation", domain: "Applied Craft · Everyday Cooking", description: "", accent_color: "#f97316", icon: "flame", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  quantum: { id: "quantum", name: "Quantum Mechanics", subtitle: "Wavefunctions, Tunneling, Bloch Sphere & Entanglement", domain: "Physics", description: "", accent_color: "#06b6d4", icon: "atom", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  cyber: { id: "cyber", name: "Cybersecurity", subtitle: "TLS 1.3, Crypto, JWT, OWASP Patching & SOC Triage", domain: "Security", description: "", accent_color: "#f59e0b", icon: "shield", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  ml: { id: "ml", name: "ML & Deep Learning Foundations", subtitle: "Optimizers, Gradient Flow, Generalization & Representation Geometry", domain: "AI · Fundamentals", description: "", accent_color: "#ec4899", icon: "brain", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  llm: { id: "llm", name: "Transformers & LLMs", subtitle: "Tokenization, Self-Attention, Sampling, KV Cache & Quantization", domain: "AI · Foundation Models", description: "", accent_color: "#6366f1", icon: "cpu", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  agents: { id: "agents", name: "Agentic AI, RAG & Evals", subtitle: "Hybrid Retrieval, Context Engineering, Trace Debugging & Calibrated Evals", domain: "AI · Systems", description: "", accent_color: "#14b8a6", icon: "bot", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  gamedesign: { id: "gamedesign", name: "Game Design, Feel & UE5 Gameplay", subtitle: "Coyote Time, Hitstop Juice, Combat TTK, UE5 GAS Stacking & Pity Economy", domain: "Game Dev · Design", description: "", accent_color: "#f43f5e", icon: "gamepad", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  gameeng: { id: "gameeng", name: "Game Engineering & UE5 Systems", subtitle: "3D Math, A* NavMesh Pathfinding, Stealth Raycasts, PCG Worlds & Netcode Rewind", domain: "Game Dev · Systems", description: "", accent_color: "#38bdf8", icon: "boxes", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  linalg: { id: "linalg", name: "Visual Linear Algebra & Vectors", subtitle: "Matrix Warps, Eigenvectors, Dot Projections & SVD Geometry", domain: "Foundations · Math", description: "", accent_color: "#3b82f6", icon: "compass", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  probstats: { id: "probstats", name: "Probability, Statistics & Monte Carlo", subtitle: "Bayes Base Rates, Central Limit Theorem & Simulation Intuition", domain: "Foundations · Math & Data", description: "", accent_color: "#a855f7", icon: "bar-chart", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  networking: { id: "networking", name: "Networking & Internet Internals", subtitle: "TCP Congestion, DNS Resolution, HTTP/2 Streams & CIDR Routing", domain: "Foundations · Systems", description: "", accent_color: "#22c55e", icon: "network", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  physics: { id: "physics", name: "Classical Physics & Thermodynamics", subtitle: "Kinematics, Newton's Laws, Energy & Momentum, Waves/Harmonics & Heat Flow", domain: "Physics · Core Mechanics & Thermo", description: "", accent_color: "#eab308", icon: "zap", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  algebra: { id: "algebra", name: "Visual Algebra, Ratios & Logarithms", subtitle: "Proportions, Intersecting Lines, Exponents, pH Logs & Parabolas", domain: "Foundations · Math Base", description: "", accent_color: "#14b8a6", icon: "sigma", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  calculus: { id: "calculus", name: "Visual Calculus & Change", subtitle: "Secant -> Tangent Limits, Riemann Accumulation & 2D Gradient Hills", domain: "Foundations · Math Base", description: "", accent_color: "#6366f1", icon: "trending-up", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  systems: { id: "systems", name: "Systems, Memory & C++ Architecture", subtitle: "Stack vs Heap Pointers, CPU Cache Lines, Data-Oriented Structs & GC Hitches", domain: "Foundations · Systems", description: "", accent_color: "#06b6d4", icon: "cpu", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  cellbio: { id: "cellbio", name: "Cell Biology & Genetics", subtitle: "Organelles, Membrane Osmosis, Mitochondrial ATP Turbines, DNA & Punnett Crosses", domain: "Chemistry & Life · Bio Base", description: "", accent_color: "#22c55e", icon: "dna", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  algorithms: { id: "algorithms", name: "Algorithms & Data Structures", subtitle: "Big-O Scaling Curves, Hash Maps, Binary Search, Graphs & Dynamic Programming", domain: "Foundations · Computing & Patterns", description: "", accent_color: "#06b6d4", icon: "git-branch", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  economics: { id: "economics", name: "Economics & Game Theory", subtitle: "Opportunity Cost, Market Equilibrium, Incentives, Nash Equilibria & Real Yield", domain: "Core Ideas · Incentives & Strategy", description: "", accent_color: "#eab308", icon: "scale", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  finlit: { id: "finlit", name: "Financial Literacy, Markets & Equity Analysis", subtitle: "Multi-Factor Quality/Value Screening, OHLCV & SEC Form 4 Filings, Risk Sizing & Fee Drag", domain: "Society & Arts · Markets & Literacy", description: "", accent_color: "#22c55e", icon: "wallet", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  systhink: { id: "systhink", name: "Systems Thinking & Mental Models", subtitle: "Stocks & Delays, Causal Loop Builder, 12 Leverage Points & 2nd/3rd-Order Ripples", domain: "Core Ideas · Systems & Strategy", description: "", accent_color: "#14b8a6", icon: "workflow", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  socpub: { id: "socpub", name: "Sociology, Behavior & Public Health", subtitle: "Biostatistics, Epidemiology, Social Determinants, Development & Clinical Psych", domain: "Society, Health & Clinical Evidence", description: "", accent_color: "#06b6d4", icon: "heart-pulse", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  molbio: { id: "molbio", name: "Molecular Genetics, Lab Methods & Microbiology", subtitle: "SDS-PAGE & Blots, PCR/CRISPR, Pedigrees & Linkage, Operons & Viral/Microbial Mechanisms", domain: "Chem & Bio · Molecular & Micro", description: "", accent_color: "#14b8a6", icon: "dna", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  pchem: { id: "pchem", name: "Physical Chemistry: Stat Mech, Quantum MOs & Dynamics", subtitle: "Partition Functions & Freeze-Out, Huckel pi-MOs & Frost Circles, Morse Spectroscopy, Phase Lever Rules & Marcus Theory", domain: "Chem & Bio · Physical Chemistry", description: "", accent_color: "#f97316", icon: "flame", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  inorg: { id: "inorg", name: "Inorganic, Symmetry & Organometallic Chemistry", subtitle: "Point Groups & Character Tables, Crystal/Ligand Field Splitting & Magnetism, 18-Electron Counting & Catalytic Cycles", domain: "Chem & Bio · Inorganic & Catalysis", description: "", accent_color: "#06b6d4", icon: "atom", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  analyt: { id: "analyt", name: "Analytical Chemistry & Structure Elucidation", subtitle: "2D NMR (COSY/HSQC/HMBC), HRMS Isotopes, Van Deemter Chromatography & Cyclic Voltammetry", domain: "Chem & Bio · Analytical & Spec", description: "", accent_color: "#ec4899", icon: "beaker", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  alife: { id: "alife", name: "Artificial Life, Morphogenesis & Emergence", subtitle: "Lenia Automata, Turing Patterns, Bioelectric Regeneration & Open-Ended Evolution", domain: "Life & Emergence · Frontier Science", description: "", accent_color: "#34d399", icon: "sprout", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  signals: { id: "signals", name: "Signal Processing, DSP & Acoustics", subtitle: "Fourier Spectra, Nyquist Sampling, Z-Plane Poles & Zeros & 2D k-Space Denoising", domain: "Physics & Space · Frontier Science", description: "", accent_color: "#22d3ee", icon: "radio", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  control: { id: "control", name: "Control Theory, Cybernetics & Robotics", subtitle: "PID Hover & Pendulums, s-Plane Root Locus, Kalman Sensor Fusion & 2-Link LQR Robotics", domain: "Physics & Space · Control & Robotics", description: "", accent_color: "#f59e0b", icon: "compass", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  networks: { id: "networks", name: "Network Science, Percolation & Synchronization", subtitle: "Small Worlds, Scale-Free Hub Attacks, 2D Percolation Thresholds, Kuramoto Sync & PageRank", domain: "Math · Networks & Phase Transitions", description: "", accent_color: "#ec4899", icon: "share-2", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  bayesian: { id: "bayesian", name: "Active Inference, Bayesian MCMC & Causal Discovery", subtitle: "Hamiltonian Monte Carlo, Variational Free Energy, Pearl do(X) Surgery & Thompson Bandits", domain: "AI & Math · Probabilistic Inference", description: "", accent_color: "#818cf8", icon: "sparkles", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  topology: { id: "topology", name: "Topology, Differential Geometry & Knot Theory", subtitle: "Euler Characteristic, Gauss–Bonnet Curvature, Parallel-Transport Holonomy, Jones Polynomials & Persistent Homology", domain: "Math · Topology & Geometry", description: "", accent_color: "#c084fc", icon: "orbit", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  qcomp: { id: "qcomp", name: "Quantum Computing, Circuits & Error Correction", subtitle: "Bell Entanglement & CHSH Nonlocality, Grover Search, QFT & Shor Factoring, Stabilizer QEC & BB84 Crypto", domain: "CS & Cyber · Quantum Computation", description: "", accent_color: "#2dd4bf", icon: "cpu", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  rlworld: { id: "rlworld", name: "Reinforcement Learning, Control Games & World Models", subtitle: "MDPs & Bellman Optimality, TD vs. Q-Learning Cliffs, AlphaZero MCTS PUCT, World Models & RLHF Goodhart Alignment", domain: "AI · Control, Games & Alignment", description: "", accent_color: "#f97316", icon: "gamepad-2", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  zkcrypto: { id: "zkcrypto", name: "Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices", subtitle: "Elliptic Curve ECDH, Shamir Secret Sharing, Zero-Knowledge 3-Coloring & Schnorr Proofs, and LWE Lattice Crypto", domain: "CS & Cyber · Cryptography & Zero-Knowledge", description: "", accent_color: "#e879f9", icon: "shield", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  architecture: { id: "architecture", name: "Architecture, Structures & Urban Systems", subtitle: "2D Truss Stress Solver, Braess's Paradox Traffic Equilibrium, Passive Solar Thermal Envelope & Seismic Tuned Mass Dampers", domain: "Applied Craft · Structures & Urban Engineering", description: "", accent_color: "#fbbf24", icon: "compass", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  pharma: { id: "pharma", name: "Pharmacology, Dosing & Immunology", subtitle: "PK/PD Therapeutic Window & Loading Doses, Hill Agonist/Antagonist Curves, Adaptive Clonal Immunity & Antibiotic Resistance", domain: "Chem & Bio · Pharmacology & Immunology", description: "", accent_color: "#14b8a6", icon: "heart-pulse", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  design: { id: "design", name: "Visual Design, Typography & Color Science", subtitle: "OKLCH vs. HSL Perceptual Luminance & WCAG Contrast, Modular Typographic Grids, Gestalt Grouping & Thin-Lens Camera Optics", domain: "Society & Arts · Visual Design & Optics", description: "", accent_color: "#f472b6", icon: "palette", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  geometry: { id: "geometry", name: "Visual Geometry, Trigonometry & Spatial Intuition", subtitle: "Unit Circle & Radians, Law of Cosines & Triangle Proofs, Conic Sections & Eccentricity, and 3D Square–Cube Scaling", domain: "Math · Geometry & Spatial Thinking", description: "", accent_color: "#38bdf8", icon: "compass", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  coding: { id: "coding", name: "Programming Foundations & How Code Runs", subtitle: "Execution Traces, Reference Aliasing, Call Stack Frames, Short-Circuit Logic & Collection Big-O Intuition", domain: "Foundations · CS Base", description: "", accent_color: "#10b981", icon: "binary", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  geoscience: { id: "geoscience", name: "Earth Science, Geology & Weather Systems", subtitle: "Plate Tectonics & Subduction, P/S Seismic Shadow Tomography, Coriolis Winds & Rain Shadows, and Carbon–AMOC Climate", domain: "Physics & Space · Earth & Atmosphere", description: "", accent_color: "#f97316", icon: "globe", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  rhetoric: { id: "rhetoric", name: "Writing, Rhetoric & Argument Lab", subtitle: "Contestable Theses, Steelmanning, Logical Warrants, Clarity Cuts & Burstiness", domain: "Applied Craft · Rhetoric", description: "", accent_color: "#ec4899", icon: "feather", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  cogpsych: { id: "cogpsych", name: "Cognitive Psych, Memory & Decision Science", subtitle: "4-Slot Working Memory Chunking, SM-2 Forgetting Curves, Attention & Biases", domain: "Core Ideas · Mind & Learning", description: "", accent_color: "#8b5cf6", icon: "lightbulb", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  logic: { id: "logic", name: "Formal Logic, Causal Reasoning & Critical Thinking", subtitle: "Truth Tables, Contrapositives, Causal DAG Colliders, Simpson's Paradox & Calibration", domain: "Core Ideas · Logic & Causality", description: "", accent_color: "#10b981", icon: "git-merge", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  music: { id: "music", name: "Music Theory, Acoustics & Sound Synthesis", subtitle: "Harmonic Series, Just vs. 12-TET Ratios, Voice Leading & Euclidean Polyrhythms", domain: "Core Ideas & Culture", description: "", accent_color: "#d946ef", icon: "music", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  astro: { id: "astro", name: "Astronomy, Orbits & Astrophysics", subtitle: "Keplerian Slingshots, Stellar H–R Lifecycles, Redshift & Black-Hole Relativity", domain: "Physics, Space & Cyber", description: "", accent_color: "#818cf8", icon: "orbit", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  geopolitics: { id: "geopolitics", name: "History of Systems, Trade & Geopolitics", subtitle: "Maritime Chokepoints, Imperial Overstretch Curves, Alliance Cascades & Deterrence", domain: "Core Ideas & Culture", description: "", accent_color: "#fb923c", icon: "globe", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  religion: { id: "religion", name: "Comparative Religion & World Traditions", subtitle: "Axial Lineages, Axiomatic Ethics, Dialectical Thinkers & Mind-Tech", domain: "Core Ideas & Culture", description: "", accent_color: "#fbbf24", icon: "landmark", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  philosophy: { id: "philosophy", name: "Global Philosophy: Epistemology, Ethics & Mind", subtitle: "Reflective Equilibrium, Belief-Webs, Veil of Ignorance, Qualia & East–West Canons", domain: "Core Ideas & Mind", description: "", accent_color: "#c084fc", icon: "scroll", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  em: { id: "em", name: "Electromagnetism, Circuits & Optics", subtitle: "Coulomb Fields, Gauss Flux, RC/RLC Impedance, Faraday AC & Fiber-Optic TIR", domain: "Physics · EM & Optics", description: "", accent_color: "#38bdf8", icon: "magnet", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  relativity: { id: "relativity", name: "Relativity, Spacetime & Particle Physics", subtitle: "Minkowski Cones, Twin Paradox, GPS Clock Drift, Lensing, Fe-56 & Standard Model", domain: "Physics · Relativity & Matter", description: "", accent_color: "#f472b6", icon: "clock", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  inkwell: { id: "inkwell", name: "Inkwell Writing Studio", subtitle: "Analytic Rubric Grading, AI Usage Odds & Dual-Judge Coaching", domain: "Writing", description: "", accent_color: "#8b5cf6", icon: "pen", wing: "press", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  scoop: { id: "scoop", name: "Scoop Publishing Studio", subtitle: "Turn Inkwell Essays & Stories into Newspapers, Magazines & Newsletters", domain: "Publishing · Editorial Desk", description: "", accent_color: "#f59e0b", icon: "newspaper", wing: "press", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  cissp: { id: "cissp", name: "CISSP Mastery Studio", subtitle: "8-Domain Adaptive CAT Exam, Manager Lens Arena & Security Model Labs", domain: "Security Leadership · ISC2 Cert", description: "", accent_color: "#f59e0b", icon: "shield-check", wing: "missions", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  mcat: { id: "mcat", name: "MCAT Mastery Studio", subtitle: "4-Section AAMC Exam (472–528), CARS Passage Trainer, Peptide pI & Kinetics Labs", domain: "Pre-Med · AAMC Mission", description: "", accent_color: "#14b8a6", icon: "stethoscope", wing: "missions", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  lsat: { id: "lsat", name: "LSAT Mastery Studio", subtitle: "120–180 Logical Reasoning Simulator, Comparative RC & Contrapositive / Negation Labs", domain: "Law & Reasoning · LSAC Mission", description: "", accent_color: "#e11d48", icon: "book-check", wing: "missions", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  chemqual: { id: "chemqual", name: "Chem PhD Quals & Oral Defense", subtitle: "4-Division Written Quals, 2nd-Year Oral Committee Arena, Chalk-Talks & JACS/GRFP Link", domain: "Chem PhD · Qualifying Mission", description: "", accent_color: "#f97316", icon: "flask", wing: "missions", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  physiology: { id: "physiology", name: "Human Physiology & Organ Systems", subtitle: "Cardio PV Loops, Poiseuille Flow, Bohr O₂ Curves, Nephron Countercurrent & Immunity", domain: "Chem & Bio · Organ Systems", description: "", accent_color: "#f43f5e", icon: "heart-pulse", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  neuro: { id: "neuro", name: "Neuroscience & Brain Circuits", subtitle: "Nernst Batteries, Hodgkin-Huxley Spikes, NMDA LTP, Sensory Edges & Sleep Circuits", domain: "Philosophy & Mind · Brain", description: "", accent_color: "#06b6d4", icon: "brain-circuit", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  diffeq: { id: "diffeq", name: "Differential Equations, Chaos & Complex Systems", subtitle: "Phase Portraits, Trace-Determinant Bifurcations, SIR / Lotka-Volterra & Lorenz Chaos", domain: "Math · Dynamics & Chaos", description: "", accent_color: "#f97316", icon: "spline", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  infotheory: { id: "infotheory", name: "Information Theory & Discrete Math", subtitle: "Shannon Entropy, Huffman Prefix Trees, KL Divergence, Perplexity & Hamming (7,4)", domain: "Math · Bits & Discrete", description: "", accent_color: "#10b981", icon: "binary", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  comporg: { id: "comporg", name: "Digital Logic, Silicon & Computer Architecture", subtitle: "MOSFET Switches, Universal NAND, 4-Bit Ripple ALU & 5-Stage RISC Pipelined CPUs", domain: "CS & Cyber · Architecture", description: "", accent_color: "#818cf8", icon: "circuit-board", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  earthlife: { id: "earthlife", name: "Evolution, Ecology & Earth Systems", subtitle: "Population Genetics, Wright–Fisher Drift, Hawk–Dove ESS, Trophic Cascades & Climate EBM", domain: "Chem & Bio · Life & Earth", description: "", accent_color: "#84cc16", icon: "sprout", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  lawhist: { id: "lawhist", name: "World History, Law & Institutions", subtitle: "Rule of Law, Constitutional Veto Checks, Voting Paradoxes, Coase Theorem & Institutions", domain: "Society & Arts · Law & History", description: "", accent_color: "#f43f5e", icon: "gavel", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  lingart: { id: "lingart", name: "Linguistics, Language & Visual Architecture", subtitle: "IPA F1/F2 Vowels, Grimm's Consonant Shift, Syntax Parse Trees, Perspective & Arch Statics", domain: "Society & Arts · Language & Form", description: "", accent_color: "#2dd4bf", icon: "languages", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  quantfin: { id: "quantfin", name: "Quantitative Finance & Accounting Mechanics", subtitle: "3-Statement DCF Waterfall, Black-Scholes Option Greeks & Markowitz Efficient Frontier", domain: "Applied Craft · Finance & Valuation", description: "", accent_color: "#10b981", icon: "candlestick", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  matfluid: { id: "matfluid", name: "Materials Science & Fluid/Aero Mechanics", subtitle: "Stress-Strain Yield Curves, Bernoulli Lift/Drag Airfoils & Carnot/Otto Heat Engines", domain: "Applied Craft · Materials & Aero", description: "", accent_color: "#38bdf8", icon: "wind", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  distsys: { id: "distsys", name: "Systems Design & Distributed Architecture", subtitle: "Raft Leader Consensus, Consistent Hash Ring Rebalancing & Little's Law Backpressure", domain: "Applied Craft · Distributed Systems", description: "", accent_color: "#a855f7", icon: "server-cog", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  deepdive: { id: "deepdive", name: "Target Deep Dive Zone", subtitle: "9 Flagship Frontiers (Riemann, P vs NP, Folding, QEC, Consciousness, Life, Fusion, AI Interp & Aging)", domain: "Frontier Research · Living Dossiers", description: "", accent_color: "#06b6d4", icon: "target", wing: "missions", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  distiller: { id: "distiller", name: "Source Distiller Studio", subtitle: "Ingest Papers & Photos -> Study Briefs, Formula Lab & One-Click SRS Minting", domain: "Knowledge Synthesis · Applied Studio", description: "", accent_color: "#14b8a6", icon: "file-search", wing: "forge", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  decision: { id: "decision", name: "Decision & Argument Forge", subtitle: "Steelman Both Sides, Bias Radar, Pre-Mortems & Bayesian EV Matrix", domain: "Critical Thinking · Applied Studio", description: "", accent_color: "#f43f5e", icon: "scale", wing: "forge", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  mathlab: { id: "mathlab", name: "Formula & Graph Workbench", subtitle: "1D Curves & Derivatives, 2D Contours + Gradient Vectors & Local SymPy Tutor", domain: "Mathematics · Applied Studio", description: "", accent_color: "#6366f1", icon: "sigma", wing: "forge", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  feynman: { id: "feynman", name: "Feynman Teach-Back Studio", subtitle: "Explain Concepts in Plain Words -> Spot Hand-Waving, Hidden Assumptions & Lore Jumps", domain: "Pure Learning · Applied Studio", description: "", accent_color: "#10b981", icon: "speech", wing: "forge", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
};

function parseHashState(): { factoryId: string | null; tour: boolean; tab?: string; demo?: string } {
  const hash = (window.location.hash || "").trim();
  const match = hash.match(/^#\/factory\/([^/?]+)(?:\?([^#]*))?/);
  const searchParams = new URLSearchParams(window.location.search);
  const queryTour = searchParams.get("tour") === "1";
  const queryTab = searchParams.get("tab") || undefined;
  const queryDemo = searchParams.get("demo") || undefined;
  if (!match) {
    return { factoryId: null, tour: queryTour, tab: queryTab, demo: queryDemo };
  }
  const params = new URLSearchParams(match[2] || "");
  return {
    factoryId: decodeURIComponent(match[1]),
    tour: params.get("tour") === "1" || queryTour,
    tab: params.get("tab") || queryTab,
    demo: params.get("demo") || queryDemo,
  };
}

export function App() {
  const [navState, setNavState] = useState<{ factoryId: string | null; tour: boolean; tab?: string; demo?: string; nonce?: number }>(() => {
    const parsed = parseHashState();
    return SINGLE_APP ? { factoryId: SINGLE_APP, tour: parsed.tour, tab: parsed.tab, demo: parsed.demo } : parsed;
  });
  const [factories, setFactories] = useState<FactoryInfo[]>(Object.values(FALLBACK_FACTORIES));
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [quickJumpOpen, setQuickJumpOpen] = useState(false);
  const [sparkOpen, setSparkOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [bridgesOpen, setBridgesOpen] = useState(false);
  const [bridgesSeedFactoryId, setBridgesSeedFactoryId] = useState<string | undefined>(undefined);
  const [athenaOpen, setAthenaOpen] = useState(false);
  const [athenaRequest, setAthenaRequest] = useState<AthenaDrawerRequest | null>(null);
  const [seedReady, setSeedReady] = useState(!IS_STANDALONE);

  useEffect(() => {
    if (!IS_STANDALONE) return;
    let cancelled = false;
    cogworksApi
      .ensureReady()
      .then(() => {
        if (!cancelled) setSeedReady(true);
      })
      .catch(() => {
        if (!cancelled) setSeedReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (IS_STANDALONE || typeof window === "undefined") return;
    const syncQueue = () => {
      flushOfflineReviewQueue((cardId, rating) => cogworksApi.reviewSrsCard(cardId, rating)).catch(() => {});
    };
    syncQueue();
    window.addEventListener("online", syncQueue);
    return () => window.removeEventListener("online", syncQueue);
  }, []);
  const [sparkStreak, setSparkStreak] = useState(loadSparkStreak);

  useEffect(() => {
    const onStreakChange = () => setSparkStreak(loadSparkStreak());
    window.addEventListener("cogworks:spark-streak-change", onStreakChange);
    return () => window.removeEventListener("cogworks:spark-streak-change", onStreakChange);
  }, []);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickJumpOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, []);

  useEffect(() => {
    if (!seedReady) return;
    cogworksApi
      .getSuiteInfo()
      .then((info) => {
        if (info?.factories?.length) setFactories(info.factories);
      })
      .catch(() => {});
  }, [seedReady]);

  useEffect(() => {
    if (SINGLE_APP) return;
    const onHashChange = () => setNavState(parseHashState());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const launchFactory = (factoryId: string, startTour = false, initialTab?: string, initialDemo?: string) => {
    markInternalNavigation();
    const params = new URLSearchParams();
    if (startTour) params.set("tour", "1");
    if (initialTab) params.set("tab", initialTab);
    if (initialDemo) params.set("demo", initialDemo);
    const qs = params.toString();
    window.location.hash = qs
      ? `#/factory/${encodeURIComponent(factoryId)}?${qs}`
      : `#/factory/${encodeURIComponent(factoryId)}`;
    setNavState((prev) => ({
      factoryId,
      tour: startTour,
      tab: initialTab,
      demo: initialDemo,
      nonce: startTour || initialDemo ? (prev.nonce || 0) + 1 : prev.nonce,
    }));
  };

  const goHome = () => {
    if (SINGLE_APP) return;
    markInternalNavigation();
    const target = { wing: "lore" as const, domain: "all" as const };
    writeHubFilter(target);
    window.location.hash = buildHubHash(target);
    setNavState({ factoryId: null, tour: false, tab: undefined, demo: undefined });
  };

  const fid = navState.factoryId;
  const activeFactory = (fid && factories.find((f) => f.id === fid)) || (fid && FALLBACK_FACTORIES[fid]) || FALLBACK_FACTORIES.orgo;
  const ActiveFactoryApp = fid ? LAZY_FACTORY_APPS[fid] : undefined;

  if (IS_STANDALONE && !seedReady) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#090d16] px-6 text-center text-slate-200">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-cyan-500/25 border-t-cyan-400" />
        <p className="text-sm font-semibold tracking-tight text-white">CogWorks Curiosity Factory</p>
        <p className="text-xs text-slate-400">Loading 75 interactive studios…</p>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <ServerControlProvider>
        <NavigationProvider
        factories={factories}
        activeFactoryId={fid}
        onLaunchFactory={launchFactory}
        onOpenQuickJump={() => setQuickJumpOpen(true)}
        onOpenDailySpark={() => setSparkOpen(true)}
        onOpenCurriculumMap={() => setMapOpen(true)}
        onOpenConceptBridges={(seedId) => {
          setBridgesSeedFactoryId(seedId || fid || undefined);
          setBridgesOpen(true);
        }}
        onOpenAthena={(req) => {
          setAthenaRequest(req ?? null);
          setAthenaOpen(true);
        }}
        onOpenAiSettings={() => setAiModalOpen(true)}
        onOpenAboutSelfHost={() => setAboutModalOpen(true)}
        sparkStreak={sparkStreak}
      >
        <LearningModeProvider>
          <VideoStudioProvider>
          <ChalkboardProvider>
          <AudioBriefingProvider>
          <PythonSandboxProvider>
          <div className="min-h-screen pb-16 md:pb-0">
          {ActiveFactoryApp && fid ? (
            <Suspense
              fallback={
                <div className="flex min-h-screen items-center justify-center bg-[#090d16] text-sm text-slate-400">
                  Loading {activeFactory.name}...
                </div>
              }
            >
              <ActiveFactoryApp
                key={`${fid}-${navState.nonce || 0}`}
                factory={activeFactory}
                showHomeButton={!SINGLE_APP}
                initialTour={navState.tour}
                initialTab={navState.tab}
                initialDemo={navState.demo}
                onGoHome={goHome}
                onOpenAiSettings={() => setAiModalOpen(true)}
              />
            </Suspense>
          ) : (
            <SuiteHomePage onLaunchFactory={launchFactory} onOpenAiSettings={() => setAiModalOpen(true)} />
          )}
          </div>
          <AiSettingsModal open={aiModalOpen} onClose={() => setAiModalOpen(false)} />
          <AboutSelfHostModal
            open={aboutModalOpen}
            onClose={() => setAboutModalOpen(false)}
            onOpenAiSettings={() => setAiModalOpen(true)}
          />
          {quickJumpOpen && (
            <Suspense fallback={null}>
              <QuickJumpModal open={quickJumpOpen} onClose={() => setQuickJumpOpen(false)} />
            </Suspense>
          )}
          <DailySparkModal
            open={sparkOpen}
            onClose={() => setSparkOpen(false)}
            onStreakChange={setSparkStreak}
            onJumpFactory={(factoryId, tab) => {
              setSparkOpen(false);
              launchFactory(factoryId, false, tab);
            }}
          />
          <CurriculumMapModal
            open={mapOpen}
            onClose={() => setMapOpen(false)}
            onLaunchFactory={(factoryId, tab) => {
              setMapOpen(false);
              launchFactory(factoryId, false, tab);
            }}
          />
          <ConceptBridgesModal
            open={bridgesOpen}
            initialFactoryA={bridgesSeedFactoryId}
            factories={factories}
            onClose={() => setBridgesOpen(false)}
            onLaunchFactory={(factoryId, tab) => {
              setBridgesOpen(false);
              launchFactory(factoryId, false, tab);
            }}
          />
          <SelectionExplainLayer />
          <AthenaDrawer
            open={athenaOpen}
            request={athenaRequest}
            activeFactory={fid ? activeFactory : null}
            onClearRequestPrompt={() =>
              setAthenaRequest((prev) => (prev ? { ...prev, prompt: undefined } : null))
            }
            onClose={() => setAthenaOpen(false)}
          />
          <VideoStudioDrawer />
          <VideoPipPlayer />
          {!SINGLE_APP && (
            <MobileBottomNav
              isHome={!fid}
              searchOpen={quickJumpOpen}
              athenaOpen={athenaOpen}
              mapOpen={mapOpen}
              onGoHome={goHome}
              onOpenSearch={() => setQuickJumpOpen(true)}
              onToggleAthena={() => setAthenaOpen((prev) => !prev)}
              onToggleMap={() => setMapOpen((prev) => !prev)}
            />
          )}
          </PythonSandboxProvider>
          </AudioBriefingProvider>
          </ChalkboardProvider>
          </VideoStudioProvider>
        </LearningModeProvider>
      </NavigationProvider>
      </ServerControlProvider>
    </ThemeProvider>
  );
}

export default App;
