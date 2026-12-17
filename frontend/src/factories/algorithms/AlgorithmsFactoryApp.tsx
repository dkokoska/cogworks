import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Compass, GitBranch, Layers, Map, Search, TrendingUp } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { ALGORITHMS_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { AlgorithmsCurriculum, AlgorithmsLabAction, FactoryInfo } from "../../core/types";
import { ALGORITHMS_CODEX_CHAPTERS } from "./codexData";
import { BigORaceCanvasLab } from "./components/BigORaceCanvasLab";
import { DpRecursionCanvasLab } from "./components/DpRecursionCanvasLab";
import { SearchSortCanvasLab } from "./components/SearchSortCanvasLab";

type AlgorithmsTab = "overview" | "codex" | "labs" | "bigo-lab" | "search-sort-lab" | "dp-tree-lab" | "drills" | "atlas";
const VALID_TABS: AlgorithmsTab[] = ["overview", "codex", "labs", "bigo-lab", "search-sort-lab", "dp-tree-lab", "drills", "atlas"];
const TAB_LABELS: Record<AlgorithmsTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "bigo-lab": "Big-O Race",
  "search-sort-lab": "Search & Hash",
  "dp-tree-lab": "Recursion & DP",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, AlgorithmsTab> = {
  "algo1-bigo": "bigo-lab",
  "algo2-hashing": "search-sort-lab",
  "algo3-twoptr": "search-sort-lab",
  "algo4-sorting": "bigo-lab",
  "algo5-graphs": "dp-tree-lab",
  "algo6-dp": "dp-tree-lab",
};

export function AlgorithmsFactoryApp({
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
  const accent = factory.accent_color || "#06b6d4";
  const [curriculum, setCurriculum] = useState<AlgorithmsCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<AlgorithmsTab>({
    factoryId: "algorithms",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "algorithms" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("patterns");
  const [tutorTopic, setTutorTopic] = useState("Algorithms & Data Structures");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getAlgorithmsCurriculum(), cogworksApi.getLabProgress("algorithms")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.algorithms?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `algorithms-tab-${activeTab}`,
      factoryId: "algorithms",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: AlgorithmsLabAction) => {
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
      const step = ALGORITHMS_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as AlgorithmsLabAction);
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
    setActiveTab(demo.tab as AlgorithmsTab);
    setActiveDemoId(demoId);
  }, [setActiveTab]);

  const navTabs = [
    { id: "overview" as AlgorithmsTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as AlgorithmsTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as AlgorithmsTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "bigo-lab" as AlgorithmsTab, label: "Big-O Race", icon: <TrendingUp className="h-4 w-4" />, tagline: "Sweep N to compare scaling curves", badge: "New · Canvas" },
    { id: "search-sort-lab" as AlgorithmsTab, label: "Search & Hash", icon: <Search className="h-4 w-4" />, tagline: "Step Binary halving vs Hash O(1)", badge: "New · Canvas" },
    { id: "dp-tree-lab" as AlgorithmsTab, label: "Recursion & DP", icon: <GitBranch className="h-4 w-4" />, tagline: "Prune duplicate trees with Memo Cache", badge: "New · Canvas" },
    { id: "drills" as AlgorithmsTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as AlgorithmsTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.algorithms?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("algorithms", activeTab);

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
        id: "patterns",
        label: "Core Algorithm Patterns",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.patterns.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-cyan-300">{r.spec}</div>
                <div className="mt-0.5 text-slate-400">{r.intuition}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "complexity",
        label: "Complexity Order Reference",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.complexity.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-emerald-300">{r.spec}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={ALGORITHMS_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as AlgorithmsLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Algorithms &amp; Data Structures...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Core Computing & Patterns · Connects Math, Systems, Game Eng & AI"
                headline="See Scaling Curves Bend, Binary Probes Halve & Memoization Collapse Trees"
                description="Build lifelong pattern recognition for Big-O growth, Hash space-time tradeoffs, sorted halving, BFS/DFS graphs, and Dynamic Programming."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Race Big-O Curves From N=4 to N=128", subtitle: "Watch O(2ⁿ) explode past O(N log N) and flip on Log10 compression", highlight: true, onClick: () => setActiveTab("bigo-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "bigo-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="algorithms" factoryName={factory.name} factoryAccent={accent} chapters={ALGORITHMS_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="algorithms" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "bigo-lab" && <BigORaceCanvasLab />}
            {activeTab === "search-sort-lab" && <SearchSortCanvasLab />}
            {activeTab === "dp-tree-lab" && <DpRecursionCanvasLab />}
            {activeTab === "drills" && <LorePracticeTab factoryId="algorithms" accentColor={accent} quizTitle="Algorithms Diagnostics" rubricTitle="Open-Ended Algorithm Design Grader" rubricPlaceholder="Explain Time-Space tradeoffs, Binary halving monotonicity, or DP caching..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="algorithms" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter algorithm terms..." tutorContextKey="algorithms-atlas" tutorTopic={tutorTopic} tutorContext="Big-O Curves, Hash Maps, Binary Search, Sorting Bounds, Graphs & Dynamic Programming" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
