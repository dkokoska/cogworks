import { useCallback, useEffect, useMemo, useState } from "react";
import { BarChart3, BookMarked, BookOpen, Grid3X3, Layers, Map, Sparkles, Target } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, PROBSTATS_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, ProbStatsCurriculum, ProbStatsLabAction } from "../../core/types";
import { PROBSTATS_CODEX_CHAPTERS } from "./codexData";
import { BayesGridCanvasLab } from "./components/BayesGridCanvasLab";
import { CltGaltonCanvasLab } from "./components/CltGaltonCanvasLab";
import { MonteCarloCanvasLab } from "./components/MonteCarloCanvasLab";

type ProbStatsTab = "overview" | "codex" | "labs" | "bayes-lab" | "clt-lab" | "montecarlo-lab" | "drills" | "atlas";
const VALID_TABS: ProbStatsTab[] = ["overview", "codex", "labs", "bayes-lab", "clt-lab", "montecarlo-lab", "drills", "atlas"];
const TAB_LABELS: Record<ProbStatsTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "bayes-lab": "Bayes Icon Grid",
  "clt-lab": "Central Limit Lab",
  "montecarlo-lab": "Monte Carlo π",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

export function ProbStatsFactoryApp({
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
  const accent = factory.accent_color || "#a855f7";
  const [curriculum, setCurriculum] = useState<ProbStatsCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<ProbStatsTab>({
    factoryId: "probstats",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "probstats" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("bayes");
  const [tutorTopic, setTutorTopic] = useState("Probability, Statistics & Monte Carlo");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getProbStatsCurriculum(), cogworksApi.getLabProgress("probstats")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.probstats?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `probstats-tab-${activeTab}`,
      factoryId: "probstats",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: ProbStatsLabAction) => {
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
      const step = PROBSTATS_TOUR_STEPS[idx];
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
      setActiveTab(demo.tab as ProbStatsTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as ProbStatsTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as ProbStatsTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as ProbStatsTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    {
      id: "bayes-lab" as ProbStatsTab,
      label: "Bayes Icon Grid",
      icon: <Grid3X3 className="h-4 w-4" />,
      tagline: "Count 1,000 dots to conquer base-rate traps",
      badge: "New · Canvas",
    },
    {
      id: "clt-lab" as ProbStatsTab,
      label: "Central Limit Lab",
      icon: <BarChart3 className="h-4 w-4" />,
      tagline: "Watch skewed & bimodal parents morph into bell curves",
      badge: "New · Canvas",
    },
    {
      id: "montecarlo-lab" as ProbStatsTab,
      label: "Monte Carlo π",
      icon: <Target className="h-4 w-4" />,
      tagline: "Throw live π darts & bust Gambler's Fallacy runs",
      badge: "New · Canvas",
    },
    { id: "drills" as ProbStatsTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as ProbStatsTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.probstats?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("probstats", activeTab);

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
        id: "bayes",
        label: "Bayes & SE Laws",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.bayes.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-purple-300">{r.formula}</div>
                <div className="mt-0.5 text-slate-400">{r.intuition}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "distributions",
        label: "Core Distributions",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.distributions.map((d) => (
              <div key={d.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex items-center justify-between font-bold text-white">
                  <span>{d.name}</span>
                  <span className="font-mono text-cyan-300">{d.domain}</span>
                </div>
                <div className="mt-1 font-mono text-emerald-300">{d.mean_var}</div>
                <div className="mt-0.5 text-slate-400">{d.when}</div>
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

      <div className="mx-auto max-w-[1680px] px-4 py-5 sm:px-6">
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
          <GuidedTour stepIndex={tourIndex} steps={PROBSTATS_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as ProbStatsLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Probability, Statistics &amp; Monte Carlo...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Shared Foundation · ML, LLMs, Quantum & Game Economies"
                headline="See Bayes Base Rates, Watch Bell Curves Emerge & Throw Monte Carlo Darts"
                description="Visualize 1,000 icons to defeat false-positive illusions, test the Central Limit Theorem across skewed shapes, and converge onto π live."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "New: 1,000-Dot Bayes Base-Rate Grid",
                    subtitle: "Watch false alarms across healthy crowds swamp rare 1% detections",
                    highlight: true,
                    onClick: () => setActiveTab("bayes-lab"),
                  },
                  ...rabbitHoles.map((rh) => ({
                    title: rh.title,
                    subtitle: rh.why,
                    onClick: () => handleStartDemo(rh.demoId),
                  })),
                ]}
                units={curriculum.units.map((u) => ({
                  id: u.id,
                  code: u.code,
                  title: u.title,
                  subtitle: u.subtitle,
                  description: u.description,
                  accent: u.accent,
                  durationMin: u.duration_min,
                  keyConcepts: u.key_concepts,
                }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => {
                  const labActionTab = curriculum.labs.find((l) => l.unit_id === uid)?.steps.find((s) => s.action)?.action?.tab;
                  handleNavigate({ tab: labActionTab || "bayes-lab" });
                }}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="probstats"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={PROBSTATS_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="probstats"
                factoryName={factory.name}
                accentColor={accent}
                labs={curriculum.labs}
                activeLabId={activeLabId}
                onSelectLab={setActiveLabId}
                completedSteps={completedSteps}
                onStepsUpdated={setCompletedSteps}
                onNavigate={handleNavigate}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
              />
            )}

            {activeTab === "bayes-lab" && <BayesGridCanvasLab />}
            {activeTab === "clt-lab" && <CltGaltonCanvasLab />}
            {activeTab === "montecarlo-lab" && <MonteCarloCanvasLab />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="probstats"
                accentColor={accent}
                quizTitle="Probability & Stats Diagnostics"
                rubricTitle="Open-Ended Rubric Grader"
                rubricPlaceholder="Explain Bayes base rates, Central Limit scaling, or Gambler's Fallacy..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="probstats"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter probability & stats terms..."
                tutorContextKey="probstats-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Bayes Base Rates, Expected Value, Variance/Skew, Central Limit Theorem & Monte Carlo"
                pendingPrompt={pendingPrompt}
                onConsumedPrompt={() => setPendingPrompt("")}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
