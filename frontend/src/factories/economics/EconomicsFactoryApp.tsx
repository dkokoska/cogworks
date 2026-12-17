import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Compass, Handshake, Layers, Map, Scale, TrendingUp } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { ECONOMICS_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { EconomicsCurriculum, EconomicsLabAction, FactoryInfo } from "../../core/types";
import { ECONOMICS_CODEX_CHAPTERS } from "./codexData";
import { CompoundInflationCanvasLab } from "./components/CompoundInflationCanvasLab";
import { GameTheoryArenaLab } from "./components/GameTheoryArenaLab";
import { SupplyDemandCanvasLab } from "./components/SupplyDemandCanvasLab";

type EconomicsTab = "overview" | "codex" | "labs" | "market-lab" | "gametheory-lab" | "compound-lab" | "drills" | "atlas";
const VALID_TABS: EconomicsTab[] = ["overview", "codex", "labs", "market-lab", "gametheory-lab", "compound-lab", "drills", "atlas"];
const TAB_LABELS: Record<EconomicsTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "market-lab": "Supply & Demand",
  "gametheory-lab": "Game Theory",
  "compound-lab": "Real Compounding",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, EconomicsTab> = {
  "econ1-scarcity": "market-lab",
  "econ2-markets": "market-lab",
  "econ3-incentives": "gametheory-lab",
  "econ4-gametheory": "gametheory-lab",
  "econ5-compounding": "compound-lab",
  "econ6-macro": "compound-lab",
};

export function EconomicsFactoryApp({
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
  const accent = factory.accent_color || "#eab308";
  const [curriculum, setCurriculum] = useState<EconomicsCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<EconomicsTab>({
    factoryId: "economics",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "economics" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("micro");
  const [tutorTopic, setTutorTopic] = useState("Economics & Game Theory");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getEconomicsCurriculum(), cogworksApi.getLabProgress("economics")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.economics?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `economics-tab-${activeTab}`,
      factoryId: "economics",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: EconomicsLabAction) => {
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
      const step = ECONOMICS_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as EconomicsLabAction);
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
    setActiveTab(demo.tab as EconomicsTab);
    setActiveDemoId(demoId);
  }, [setActiveTab]);

  const navTabs = [
    { id: "overview" as EconomicsTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as EconomicsTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as EconomicsTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "market-lab" as EconomicsTab, label: "Supply & Demand", icon: <Scale className="h-4 w-4" />, tagline: "Shift curves & trigger shortages", badge: "New · Canvas" },
    { id: "gametheory-lab" as EconomicsTab, label: "Game Theory", icon: <Handshake className="h-4 w-4" />, tagline: "Pit Tit-for-Tat vs Always Defect", badge: "New · Arena" },
    { id: "compound-lab" as EconomicsTab, label: "Real Compounding", icon: <TrendingUp className="h-4 w-4" />, tagline: "Nominal vs Inflation real purchasing power", badge: "New · Canvas" },
    { id: "drills" as EconomicsTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as EconomicsTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.economics?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("economics", activeTab);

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
        id: "micro",
        label: "Micro, Tradeoffs & Yield",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.micro.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-yellow-300">{r.spec}</div>
                <div className="mt-0.5 text-slate-400">{r.intuition}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "strategy",
        label: "Game Theory & Incentives",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.strategy.map((r) => (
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
          <GuidedTour stepIndex={tourIndex} steps={ECONOMICS_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as EconomicsLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Economics &amp; Game Theory...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Core Ideas · Incentives, Tradeoffs & Strategic Patterns"
                headline="See Prices Clear Scarcity, Games Unlock Trust & Compounding Outrun Inflation"
                description="Turn economics from dry graphs into clear life patterns—diagnosing sunk costs, price ceilings, Goodhart traps, Tit-for-Tat strategies, and real wealth."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Battle Strategies in Iterated Prisoner's Dilemma", subtitle: "See how repeated shadow-of-the-future rounds turn betrayal into Tit-for-Tat cooperation", highlight: true, onClick: () => setActiveTab("gametheory-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "market-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="economics" factoryName={factory.name} factoryAccent={accent} chapters={ECONOMICS_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="economics" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "market-lab" && <SupplyDemandCanvasLab />}
            {activeTab === "gametheory-lab" && <GameTheoryArenaLab />}
            {activeTab === "compound-lab" && <CompoundInflationCanvasLab />}
            {activeTab === "drills" && <LorePracticeTab factoryId="economics" accentColor={accent} quizTitle="Economics Diagnostics" rubricTitle="Open-Ended Tradeoff & Game Grader" rubricPlaceholder="Explain opportunity cost, binding shortages, Goodhart's Law, or Tit-for-Tat..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="economics" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter econ & game theory terms..." tutorContextKey="economics-atlas" tutorTopic={tutorTopic} tutorContext="Opportunity Cost, Market Equilibrium, Incentives, Prisoner's Dilemma, Compounding & Macro Feedback" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
