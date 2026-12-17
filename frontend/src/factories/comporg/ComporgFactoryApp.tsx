import { useCallback, useEffect, useMemo, useState } from "react";
import { Binary, BookMarked, BookOpen, CircuitBoard, Compass, Layers, Map, Zap } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { COMPORG_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
import { LoreCodexTab } from "../../core/components/LoreCodexTab";
import { LoreTabBar } from "../../core/components/LoreTabBar";
import { ToyShowMeOverlay } from "../../core/components/ToyShowMeOverlay";
import { LoreAtlasCoachTab } from "../../core/components/lore/LoreAtlasCoachTab";
import { LoreExploreMapTab } from "../../core/components/lore/LoreExploreMapTab";
import { LoreGuidedLabsTab } from "../../core/components/lore/LoreGuidedLabsTab";
import { LorePracticeTab } from "../../core/components/lore/LorePracticeTab";
import { LORE_FACTORY_CURIOSITY, recordDiscovery } from "../../core/loreCuriosity";
import { useFactoryTab } from "../../core/navigation";
import { getDemoForTab, TOY_DEMOS } from "../../core/toyDemos";
import type { ComporgCurriculum, ComporgLabAction, FactoryInfo } from "../../core/types";
import { COMPORG_CODEX_CHAPTERS } from "./codexData";
import { Alu4BitLab } from "./components/Alu4BitLab";
import { CmosGatesLab } from "./components/CmosGatesLab";
import { RiscPipelineLab } from "./components/RiscPipelineLab";

type ComporgTab = "overview" | "codex" | "labs" | "gates-lab" | "alu-lab" | "pipeline-lab" | "drills" | "atlas";
const VALID_TABS: ComporgTab[] = ["overview", "codex", "labs", "gates-lab", "alu-lab", "pipeline-lab", "drills", "atlas"];
const TAB_LABELS: Record<ComporgTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "gates-lab": "CMOS & NAND Gates",
  "alu-lab": "4-Bit ALU",
  "pipeline-lab": "5-Stage Pipeline",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, ComporgTab> = {
  "co1-silicon": "gates-lab",
  "co2-boolean": "gates-lab",
  "co3-alu": "alu-lab",
  "co4-sequential": "alu-lab",
  "co5-pipeline": "pipeline-lab",
  "co6-memory-ilp": "pipeline-lab",
};

export function ComporgFactoryApp({
  factory,
  showHomeButton,
  initialTour = false,
  initialTab,
  initialDemo,
  onGoHome,
  onOpenAiSettings,
}: {
  factory: FactoryInfo;
  showHomeButton: boolean;
  initialTour?: boolean;
  initialTab?: string;
  initialDemo?: string;
  onGoHome: () => void;
  onOpenAiSettings: () => void;
}) {
  const accent = factory.accent_color || "#818cf8";
  const [curriculum, setCurriculum] = useState<ComporgCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<ComporgTab>({
    factoryId: "comporg",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "comporg" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("specs");

  const [gate, setGate] = useState("NAND");
  const [gateA, setGateA] = useState(1);
  const [gateB, setGateB] = useState(1);
  const [vdd, setVdd] = useState(1.0);
  const [aluA, setAluA] = useState(7);
  const [aluB, setAluB] = useState(1);
  const [aluOp, setAluOp] = useState("ADD");
  const [signedMode, setSignedMode] = useState(true);
  const [programId, setProgramId] = useState("raw_alu");
  const [forwarding, setForwarding] = useState(true);
  const [branchPredictor, setBranchPredictor] = useState("dynamic");

  const [tutorTopic, setTutorTopic] = useState("Digital Logic, Silicon & Computer Architecture");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getComporgCurriculum(), cogworksApi.getLabProgress("comporg")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.comporg?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `comporg-tab-${activeTab}`,
      factoryId: "comporg",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: ComporgLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.gate !== undefined) setGate(action.gate);
      if (action.a !== undefined) {
        if (action.tab === "alu-lab") setAluA(action.a);
        else setGateA(action.a);
      }
      if (action.b !== undefined) {
        if (action.tab === "alu-lab") setAluB(action.b);
        else setGateB(action.b);
      }
      if (action.vdd !== undefined) setVdd(action.vdd);
      if (action.op !== undefined) setAluOp(action.op);
      if (action.signedMode !== undefined) setSignedMode(action.signedMode);
      if (action.programId !== undefined) setProgramId(action.programId);
      if (action.forwarding !== undefined) setForwarding(action.forwarding);
      if (action.branchPredictor !== undefined) setBranchPredictor(action.branchPredictor);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = COMPORG_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action);
    },
    [handleNavigate]
  );

  const handleAskTutor = useCallback(
    (nextTopic: string, prompt: string) => {
      setTutorTopic(nextTopic);
      setPendingPrompt(prompt);
      setActiveTab("atlas");
    },
    [setActiveTab]
  );

  const handleStartDemo = useCallback(
    (demoId: string) => {
      const demo = TOY_DEMOS[demoId];
      if (!demo) return;
      setActiveTab(demo.tab as ComporgTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as ComporgTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as ComporgTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as ComporgTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "gates-lab" as ComporgTab, label: "CMOS & NAND Gates", icon: <Zap className="h-4 w-4" />, tagline: "PMOS/NMOS & P = αCV²f", badge: "Play · Silicon" },
    { id: "alu-lab" as ComporgTab, label: "4-Bit ALU", icon: <Binary className="h-4 w-4" />, tagline: "Ripple carry & Z/N/C/V", badge: "Play · Logic" },
    { id: "pipeline-lab" as ComporgTab, label: "5-Stage Pipeline", icon: <CircuitBoard className="h-4 w-4" />, tagline: "Hazards, bypass & BTB", badge: "Play · CPU" },
    { id: "drills" as ComporgTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as ComporgTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.comporg?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("comporg", activeTab);

  const labsByUnitId = useMemo(() => {
    if (!curriculum) return {};
    const map: Record<string, { id: string; title: string; doneCount: number }> = {};
    for (const l of curriculum.labs) {
      map[l.unit_id] = { id: l.id, title: l.title, doneCount: l.steps.filter((s) => completedSteps[s.id]).length };
    }
    return map;
  }, [curriculum, completedSteps]);

  const atlasSections = useMemo(() => {
    if (!curriculum) return [];
    return [
      {
        id: "specs",
        label: `Hardware Specs (${curriculum.hardware_specs.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.hardware_specs.map((sp) => (
              <div key={sp.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{sp.name}</div>
                <div className="font-mono text-[11px] text-indigo-300">{sp.value}</div>
                <div className="text-slate-300">{sp.meaning}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "paradoxes",
        label: `Architecture Paradoxes (${curriculum.paradoxes.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.paradoxes.map((p) => (
              <div key={p.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{p.title}</div>
                <div className="text-amber-300">{p.paradox}</div>
                <div className="text-slate-300">{p.resolution}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "pioneers",
        label: `Pioneers (${curriculum.pioneers.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.pioneers.map((pi) => (
              <div key={pi.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="flex justify-between font-bold text-white"><span>{pi.name}</span><span className="text-[11px] text-indigo-300">{pi.era}</span></div>
                <div className="text-[11px] text-cyan-300">{pi.tradition}</div>
                <div className="text-slate-300">{pi.core_idea}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "library",
        label: `Reading List (${curriculum.library.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.library.map((bk) => (
              <div key={bk.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{bk.title}</div>
                <div className="text-[11px] text-indigo-300">{bk.author} · {bk.category}</div>
                <div className="text-slate-300">{bk.why}</div>
              </div>
            ))}
          </div>
        ),
      },
    ];
  }, [curriculum]);

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <FactorySwitcher
        factory={factory}
        showHomeButton={showHomeButton}
        onGoHome={onGoHome}
        onStartTour={() => {
          setTourActive(true);
          handleTourStep(0);
        }}
        onOpenAiSettings={onOpenAiSettings}
      />
      <div className="mx-auto max-w-[1680px] space-y-5 px-4 py-5 sm:px-6 lg:px-8">
        <LoreTabBar
          tabs={navTabs}
          activeTab={activeTab}
          onSelectTab={(id) => {
            setActiveTab(id);
            if (activeDemo && activeDemo.tab !== id) setActiveDemoId(null);
          }}
          accentColor={accent}
          showMe={{
            visible: Boolean(tabDemo && !activeDemoId),
            label: tabDemo ? `Show Me: ${tabDemo.title}` : "Show Me",
            onClick: () => tabDemo && setActiveDemoId(tabDemo.id),
          }}
        />
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={COMPORG_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as ComporgLabAction)} onClose={() => setActiveDemoId(null)} />}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Digital Logic, Silicon &amp; Computer Architecture...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="CS & Cyber · From Doped Silicon to 5-Stage Pipelined RISC CPUs"
                headline="Wire Universal NAND Gates, Trigger Signed ALU Flags & Eliminate Pipeline Hazards"
                description="Bridge the abstraction gap completely: watch CMOS switches dissipate P = αCV²f, synthesize XOR from pure NANDs, inspect ripple-carry overflow V = c3 ⊕ c4 & bypass RAW stalls live."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Run 5-Stage Pipeline Bypass", subtitle: "Toggle EX→EX forwarding & inspect Load-Use stalls", highlight: true, onClick: () => setActiveTab("pipeline-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "gates-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="comporg" factoryName={factory.name} factoryAccent={accent} chapters={COMPORG_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="comporg" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "gates-lab" && <CmosGatesLab initialGate={gate} initialA={gateA} initialB={gateB} initialVdd={vdd} />}
            {activeTab === "alu-lab" && <Alu4BitLab initialA={aluA} initialB={aluB} initialOp={aluOp} initialSigned={signedMode} />}
            {activeTab === "pipeline-lab" && <RiscPipelineLab initialProgramId={programId} initialForwarding={forwarding} initialBranchPredictor={branchPredictor} />}
            {activeTab === "drills" && <LorePracticeTab factoryId="comporg" accentColor={accent} quizTitle="Digital Logic & Computer Architecture Diagnostics" rubricTitle="Open-Ended Silicon, ALU & Pipeline Grader" rubricPlaceholder="Explain Dennard scaling vs αCV²f, signed overflow c3⊕c4, EX→EX forwarding vs Load-Use bubbles, or Amdahl's Law..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="comporg" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter CMOS, Two's Complement, Pipeline Forwarding, Cache Associativity & Amdahl..." tutorContextKey="comporg-atlas" tutorTopic={tutorTopic} tutorContext="Digital Logic, Silicon & Computer Architecture: MOSFET CMOS power αCV²f, Universal NAND, Two's Complement 4-bit ALU, Edge-triggered Flip-Flops, 5-Stage RISC Pipeline hazards & forwarding, Caches & Amdahl's Law" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
