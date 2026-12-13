import { useEffect, useState } from "react";
import { cogworksApi } from "./core/api";
import { AiSettingsModal } from "./core/components/AiSettingsModal";
import { ConceptBridgesModal } from "./core/components/ConceptBridgesModal";
import { SelectionExplainLayer } from "./core/components/ConceptPopover";
import { CurriculumMapModal } from "./core/components/CurriculumMapModal";
import { DailySparkModal, loadSparkStreak } from "./core/components/DailySparkBanner";
import { QuickJumpModal } from "./core/components/QuickJumpModal";
import { ServerControlProvider } from "./core/components/ServerControlModal";
import { LearningModeProvider } from "./core/LearningModeContext";
import { ThemeProvider } from "./core/ThemeContext";
import { buildHubHash, markInternalNavigation, NavigationProvider, readHubFilter } from "./core/navigation";
import { SuiteHomePage } from "./core/pages/SuiteHomePage";
import type { FactoryInfo } from "./core/types";
import { AgentsFactoryApp } from "./factories/agents/AgentsFactoryApp";
import { AlgebraFactoryApp } from "./factories/algebra/AlgebraFactoryApp";
import { AlgorithmsFactoryApp } from "./factories/algorithms/AlgorithmsFactoryApp";
import { AstroFactoryApp } from "./factories/astro/AstroFactoryApp";
import { BiochemFactoryApp } from "./factories/biochem/BiochemFactoryApp";
import { CalculusFactoryApp } from "./factories/calculus/CalculusFactoryApp";
import { CellBioFactoryApp } from "./factories/cellbio/CellBioFactoryApp";
import { CisspFactoryApp } from "./factories/cissp/CisspFactoryApp";
import { CogPsychFactoryApp } from "./factories/cogpsych/CogPsychFactoryApp";
import { CulinaryFactoryApp } from "./factories/culinary/CulinaryFactoryApp";
import { DecisionFactoryApp } from "./factories/decision/DecisionFactoryApp";
import { DeepDiveFactoryApp } from "./factories/deepdive/DeepDiveFactoryApp";
import { DistillerFactoryApp } from "./factories/distiller/DistillerFactoryApp";
import { GameDesignFactoryApp } from "./factories/gamedesign/GameDesignFactoryApp";
import { GameEngFactoryApp } from "./factories/gameeng/GameEngFactoryApp";
import { CyberFactoryApp } from "./factories/cyber/CyberFactoryApp";
import { EconomicsFactoryApp } from "./factories/economics/EconomicsFactoryApp";
import { FeynmanFactoryApp } from "./factories/feynman/FeynmanFactoryApp";
import { GenChemFactoryApp } from "./factories/genchem/GenChemFactoryApp";
import { GeopoliticsFactoryApp } from "./factories/geopolitics/GeopoliticsFactoryApp";
import { InkwellFactoryApp } from "./factories/inkwell/InkwellFactoryApp";
import { LinalgFactoryApp } from "./factories/linalg/LinalgFactoryApp";
import { LlmFactoryApp } from "./factories/llm/LlmFactoryApp";
import { LogicFactoryApp } from "./factories/logic/LogicFactoryApp";
import { MathLabFactoryApp } from "./factories/mathlab/MathLabFactoryApp";
import { MlFactoryApp } from "./factories/ml/MlFactoryApp";
import { MusicFactoryApp } from "./factories/music/MusicFactoryApp";
import { NetworkingFactoryApp } from "./factories/networking/NetworkingFactoryApp";
import { OrgoFactoryApp } from "./factories/orgo/OrgoFactoryApp";
import { PhysicsFactoryApp } from "./factories/physics/PhysicsFactoryApp";
import { ProbStatsFactoryApp } from "./factories/probstats/ProbStatsFactoryApp";
import { QuantumFactoryApp } from "./factories/quantum/QuantumFactoryApp";
import { ReligionFactoryApp } from "./factories/religion/ReligionFactoryApp";
import { RhetoricFactoryApp } from "./factories/rhetoric/RhetoricFactoryApp";
import { SystemsFactoryApp } from "./factories/systems/SystemsFactoryApp";

const SINGLE_APP = (import.meta.env.VITE_SINGLE_APP || "").trim();

const FALLBACK_FACTORIES: Record<string, FactoryInfo> = {
  orgo: { id: "orgo", name: "Organic Chemistry", subtitle: "Mechanisms, Stereochemistry, Synthesis & Spectroscopy", domain: "Chemistry", description: "", accent_color: "#10b981", icon: "flask", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  genchem: { id: "genchem", name: "General & Physical Chemistry", subtitle: "VSEPR 3D Shapes, Phase Diagrams, Equilibrium & Live Titration", domain: "Chemistry · Physical Foundations", description: "", accent_color: "#0ea5e9", icon: "beaker", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  biochem: { id: "biochem", name: "Biochemistry & Molecular Medicine", subtitle: "Enzymes, Drug Inhibitors, DNA→Protein Mutations & BBB Design", domain: "Chemistry · Life Sciences", description: "", accent_color: "#8b5cf6", icon: "dna", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  culinary: { id: "culinary", name: "Kitchen & Flavor Chemistry", subtitle: "Maillard Crusts, Emulsions, Flavor Receptors & Fermentation", domain: "Chemistry · Everyday Cooking", description: "", accent_color: "#f97316", icon: "flame", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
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
  rhetoric: { id: "rhetoric", name: "Writing, Rhetoric & Argument Lab", subtitle: "Contestable Theses, Steelmanning, Logical Warrants, Clarity Cuts & Burstiness", domain: "Core Ideas · Rhetoric & Craft", description: "", accent_color: "#ec4899", icon: "feather", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  cogpsych: { id: "cogpsych", name: "Cognitive Psych, Memory & Decision Science", subtitle: "4-Slot Working Memory Chunking, SM-2 Forgetting Curves, Attention & Biases", domain: "Core Ideas · Mind & Learning", description: "", accent_color: "#8b5cf6", icon: "lightbulb", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  logic: { id: "logic", name: "Formal Logic, Causal Reasoning & Critical Thinking", subtitle: "Truth Tables, Contrapositives, Causal DAG Colliders, Simpson's Paradox & Calibration", domain: "Core Ideas · Logic & Causality", description: "", accent_color: "#10b981", icon: "git-merge", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  music: { id: "music", name: "Music Theory, Acoustics & Sound Synthesis", subtitle: "Harmonic Series, Just vs. 12-TET Ratios, Voice Leading & Euclidean Polyrhythms", domain: "Core Ideas & Culture", description: "", accent_color: "#d946ef", icon: "music", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  astro: { id: "astro", name: "Astronomy, Orbits & Astrophysics", subtitle: "Keplerian Slingshots, Stellar H–R Lifecycles, Redshift & Black-Hole Relativity", domain: "Physics, Space & Cyber", description: "", accent_color: "#818cf8", icon: "orbit", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  geopolitics: { id: "geopolitics", name: "History of Systems, Trade & Geopolitics", subtitle: "Maritime Chokepoints, Imperial Overstretch Curves, Alliance Cascades & Deterrence", domain: "Core Ideas & Culture", description: "", accent_color: "#fb923c", icon: "globe", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  religion: { id: "religion", name: "Comparative Religion & World Traditions", subtitle: "Axial Lineages, Axiomatic Ethics, Dialectical Thinkers & Mind-Tech", domain: "Core Ideas & Culture", description: "", accent_color: "#fbbf24", icon: "landmark", wing: "lore", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  inkwell: { id: "inkwell", name: "Inkwell Writing Studio", subtitle: "Analytic Rubric Grading, AI Usage Odds & Dual-Judge Coaching", domain: "Writing", description: "", accent_color: "#8b5cf6", icon: "pen", wing: "wield", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  cissp: { id: "cissp", name: "CISSP Mastery Studio", subtitle: "8-Domain Adaptive CAT Exam, Manager Lens Arena & Security Model Labs", domain: "Security Leadership · ISC2 Cert", description: "", accent_color: "#f59e0b", icon: "shield-check", wing: "wield", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  deepdive: { id: "deepdive", name: "Target Deep Dive Zone", subtitle: "4 Flagship Frontiers (Riemann, P vs NP, Protein Folding, QEC/Shor) + Custom Topic Briefs", domain: "Frontier Research · Living Dossiers", description: "", accent_color: "#06b6d4", icon: "target", wing: "wield", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  distiller: { id: "distiller", name: "Source Distiller Studio", subtitle: "Ingest Papers & Photos -> Study Briefs, Formula Lab & One-Click SRS Minting", domain: "Knowledge Synthesis · Applied Studio", description: "", accent_color: "#14b8a6", icon: "file-search", wing: "wield", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  decision: { id: "decision", name: "Decision & Argument Forge", subtitle: "Steelman Both Sides, Bias Radar, Pre-Mortems & Bayesian EV Matrix", domain: "Critical Thinking · Applied Studio", description: "", accent_color: "#f43f5e", icon: "scale", wing: "wield", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  mathlab: { id: "mathlab", name: "Formula & Graph Workbench", subtitle: "1D Curves & Derivatives, 2D Contours + Gradient Vectors & Local SymPy Tutor", domain: "Mathematics · Applied Studio", description: "", accent_color: "#6366f1", icon: "sigma", wing: "wield", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
  feynman: { id: "feynman", name: "Feynman Teach-Back Studio", subtitle: "Explain Concepts in Plain Words -> Spot Hand-Waving, Hidden Assumptions & Lore Jumps", domain: "Pure Learning · Applied Studio", description: "", accent_color: "#10b981", icon: "speech", wing: "wield", status: "active", tags: [], highlights: [], has_playbook: true, has_portable: true, metrics: {} },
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
  const [quickJumpOpen, setQuickJumpOpen] = useState(false);
  const [sparkOpen, setSparkOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [bridgesOpen, setBridgesOpen] = useState(false);
  const [bridgesSeedFactoryId, setBridgesSeedFactoryId] = useState<string | undefined>(undefined);
  const [sparkStreak, setSparkStreak] = useState(loadSparkStreak);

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
    cogworksApi
      .getSuiteInfo()
      .then((info) => {
        if (info?.factories?.length) setFactories(info.factories);
      })
      .catch(() => {});
  }, []);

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
    window.location.hash = buildHubHash(readHubFilter());
    setNavState({ factoryId: null, tour: false, tab: undefined, demo: undefined });
  };

  const fid = navState.factoryId;
  const activeFactory = (fid && factories.find((f) => f.id === fid)) || (fid && FALLBACK_FACTORIES[fid]) || FALLBACK_FACTORIES.orgo;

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
        sparkStreak={sparkStreak}
      >
        <LearningModeProvider>
          {fid === "orgo" ? (
            <OrgoFactoryApp key="orgo" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "genchem" ? (
            <GenChemFactoryApp key="genchem" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "biochem" ? (
            <BiochemFactoryApp key="biochem" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "culinary" ? (
            <CulinaryFactoryApp key="culinary" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "quantum" ? (
            <QuantumFactoryApp key="quantum" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "cyber" ? (
            <CyberFactoryApp key="cyber" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "ml" ? (
            <MlFactoryApp key="ml" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "llm" ? (
            <LlmFactoryApp key="llm" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "agents" ? (
            <AgentsFactoryApp key="agents" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "gamedesign" ? (
            <GameDesignFactoryApp key="gamedesign" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "gameeng" ? (
            <GameEngFactoryApp key="gameeng" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "linalg" ? (
            <LinalgFactoryApp key="linalg" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "probstats" ? (
            <ProbStatsFactoryApp key="probstats" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "networking" ? (
            <NetworkingFactoryApp key="networking" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "physics" ? (
            <PhysicsFactoryApp key="physics" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "algebra" ? (
            <AlgebraFactoryApp key="algebra" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "calculus" ? (
            <CalculusFactoryApp key="calculus" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "systems" ? (
            <SystemsFactoryApp key="systems" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "cellbio" ? (
            <CellBioFactoryApp key="cellbio" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "algorithms" ? (
            <AlgorithmsFactoryApp key="algorithms" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "economics" ? (
            <EconomicsFactoryApp key="economics" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "rhetoric" ? (
            <RhetoricFactoryApp key="rhetoric" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "cogpsych" ? (
            <CogPsychFactoryApp key="cogpsych" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "logic" ? (
            <LogicFactoryApp key="logic" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "music" ? (
            <MusicFactoryApp key="music" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "astro" ? (
            <AstroFactoryApp key="astro" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "geopolitics" ? (
            <GeopoliticsFactoryApp key="geopolitics" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "religion" ? (
            <ReligionFactoryApp key="religion" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "inkwell" ? (
            <InkwellFactoryApp key="inkwell" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "cissp" ? (
            <CisspFactoryApp key="cissp" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "deepdive" ? (
            <DeepDiveFactoryApp key="deepdive" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "distiller" ? (
            <DistillerFactoryApp key="distiller" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "decision" ? (
            <DecisionFactoryApp key="decision" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "mathlab" ? (
            <MathLabFactoryApp key="mathlab" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : fid === "feynman" ? (
            <FeynmanFactoryApp key="feynman" factory={activeFactory} showHomeButton={!SINGLE_APP} initialTour={navState.tour} initialTab={navState.tab} initialDemo={navState.demo} onGoHome={goHome} onOpenAiSettings={() => setAiModalOpen(true)} />
          ) : (
            <SuiteHomePage onLaunchFactory={launchFactory} onOpenAiSettings={() => setAiModalOpen(true)} />
          )}
          <AiSettingsModal open={aiModalOpen} onClose={() => setAiModalOpen(false)} />
          <QuickJumpModal open={quickJumpOpen} onClose={() => setQuickJumpOpen(false)} />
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
        </LearningModeProvider>
      </NavigationProvider>
      </ServerControlProvider>
    </ThemeProvider>
  );
}

export default App;
