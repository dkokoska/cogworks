import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Compass, GitCommit, Layers, Map, Network, Split } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, LOGIC_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, LogicCurriculum, LogicLabAction } from "../../core/types";
import { LOGIC_CODEX_CHAPTERS } from "./codexData";
import { CausalDagLab } from "./components/CausalDagLab";
import { SimpsonParadoxCanvasLab } from "./components/SimpsonParadoxCanvasLab";
import { TruthTableGateLab } from "./components/TruthTableGateLab";

type LogicTab = "overview" | "codex" | "labs" | "truth-lab" | "simpson-lab" | "causal-lab" | "drills" | "atlas";
const VALID_TABS: LogicTab[] = ["overview", "codex", "labs", "truth-lab", "simpson-lab", "causal-lab", "drills", "atlas"];
const TAB_LABELS: Record<LogicTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "truth-lab": "Truth & Contra",
  "simpson-lab": "Simpson Paradox",
  "causal-lab": "Causal DAGs",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, LogicTab> = {
  "log1-propositions": "truth-lab",
  "log2-fallacies": "truth-lab",
  "log3-causation": "causal-lab",
  "log4-simpson": "simpson-lab",
  "log5-falsify": "simpson-lab",
  "log6-calibration": "causal-lab",
};

export function LogicFactoryApp({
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
  const accent = factory.accent_color || "#10b981";
  const [curriculum, setCurriculum] = useState<LogicCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<LogicTab>({
    factoryId: "logic",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "logic" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("formal");
  const [tutorTopic, setTutorTopic] = useState("Formal Logic, Causal Reasoning & Critical Thinking");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getLogicCurriculum(), cogworksApi.getLabProgress("logic")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.logic?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `logic-tab-${activeTab}`,
      factoryId: "logic",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: LogicLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = LOGIC_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as LogicLabAction);
    },
    [handleNavigate]
  );

  const handleAskTutor = useCallback((nextTopic: string, prompt: string) => {
    setTutorTopic(nextTopic);
    setPendingPrompt(prompt);
    setActiveTab("atlas");
  }, [setActiveTab]);

  const handleStartDemo = useCallback((demoId: string) => {
    const demo = TOY_DEMOS[demoId];
    if (!demo) return;
    setActiveTab(demo.tab as LogicTab);
    setActiveDemoId(demoId);
  }, [setActiveTab]);

  const navTabs = [
    { id: "overview" as LogicTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as LogicTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as LogicTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "truth-lab" as LogicTab, label: "Truth & Contra", icon: <GitCommit className="h-4 w-4" />, tagline: "Test P->Q, Converse traps & De Morgan", badge: "New · Table" },
    { id: "simpson-lab" as LogicTab, label: "Simpson Paradox", icon: <Split className="h-4 w-4" />, tagline: "Flip pooled winners via subgroup severity", badge: "New · Lab" },
    { id: "causal-lab" as LogicTab, label: "Causal DAGs", icon: <Network className="h-4 w-4" />, tagline: "Compare Fork Confounders vs Colliders", badge: "New · DAG" },
    { id: "drills" as LogicTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as LogicTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.logic?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("logic", activeTab);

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
        id: "formal",
        label: "Propositional & Validity Rules",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.formal.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-emerald-300">{r.spec}</div>
                <div className="mt-0.5 text-slate-400">{r.intuition}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "causality",
        label: "Causal DAGs & Paradoxes",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.causality.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-purple-300">{r.spec}</div>
                <div className="mt-0.5 text-slate-400">{r.intuition}</div>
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

        {tourActive && (
          <GuidedTour stepIndex={tourIndex} steps={LOGIC_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as LogicLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Formal Logic, Causal Reasoning &amp; Critical Thinking...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Core Ideas · Structural Thinking, Causation & Calibration"
                headline="Prove Contrapositives, Untangle Causal DAGs & Spot Simpson's Paradoxes"
                description="Combine Boolean equivalence, Judea Pearl's Fork vs Collider DAG traps, Simpson subgroup weights, and calibrated probability judgment."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Trigger & Solve Simpson's Paradox Live", subtitle: "See Clinic B beat Clinic A inside every subgroup yet invert the pooled average", highlight: true, onClick: () => setActiveTab("simpson-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "simpson-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="logic" factoryName={factory.name} factoryAccent={accent} chapters={LOGIC_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="logic" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "truth-lab" && <TruthTableGateLab />}
            {activeTab === "simpson-lab" && <SimpsonParadoxCanvasLab />}
            {activeTab === "causal-lab" && <CausalDagLab />}
            {activeTab === "drills" && <LorePracticeTab factoryId="logic" accentColor={accent} quizTitle="Logic & Causal Reasoning Diagnostics" rubricTitle="Open-Ended Critical Thinking Grader" rubricPlaceholder="Expose Converse Fallacies, distinguish Validity vs Soundness, or diagnose Collider bias..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="logic" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter logic & causality terms..." tutorContextKey="logic-atlas" tutorTopic={tutorTopic} tutorContext="Truth Tables, Validity vs Soundness, Causal DAGs, Simpson's Paradox, Falsifiability & Calibration" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
