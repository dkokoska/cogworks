import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Compass, Layers, Map, Scale, Sparkles, TrendingUp } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { ALGEBRA_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { AlgebraCurriculum, AlgebraLabAction, FactoryInfo } from "../../core/types";
import { ALGEBRA_CODEX_CHAPTERS } from "./codexData";
import { ExpLogCanvasLab } from "./components/ExpLogCanvasLab";
import { LineSystemCanvasLab } from "./components/LineSystemCanvasLab";
import { ParabolaCanvasLab } from "./components/ParabolaCanvasLab";

type AlgebraTab = "overview" | "codex" | "labs" | "balance-lab" | "exp-log-lab" | "parabola-lab" | "drills" | "atlas";
const VALID_TABS: AlgebraTab[] = ["overview", "codex", "labs", "balance-lab", "exp-log-lab", "parabola-lab", "drills", "atlas"];
const TAB_LABELS: Record<AlgebraTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "balance-lab": "Lines & Systems",
  "exp-log-lab": "Powers & Logs",
  "parabola-lab": "Parabola Vertex",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, AlgebraTab> = {
  "alg1-ratios": "balance-lab",
  "alg2-lines": "balance-lab",
  "alg3-systems": "balance-lab",
  "alg4-exponents": "exp-log-lab",
  "alg5-logs": "exp-log-lab",
  "alg6-quadratics": "parabola-lab",
};

export function AlgebraFactoryApp({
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
  const accent = factory.accent_color || "#14b8a6";
  const [curriculum, setCurriculum] = useState<AlgebraCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<AlgebraTab>({
    factoryId: "algebra",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "algebra" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("linear_exp");
  const [tutorTopic, setTutorTopic] = useState("Visual Algebra, Ratios & Logarithms");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getAlgebraCurriculum(), cogworksApi.getLabProgress("algebra")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.algebra?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `algebra-tab-${activeTab}`,
      factoryId: "algebra",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: AlgebraLabAction) => {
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
      const step = ALGEBRA_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as AlgebraLabAction);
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
      setActiveTab(demo.tab as AlgebraTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as AlgebraTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as AlgebraTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as AlgebraTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    {
      id: "balance-lab" as AlgebraTab,
      label: "Lines & Systems",
      icon: <Scale className="h-4 w-4" />,
      tagline: "Intersect lines, test 90° slopes & trigger parallel locks",
      badge: "New · Canvas",
    },
    {
      id: "exp-log-lab" as AlgebraTab,
      label: "Powers & Logs",
      icon: <TrendingUp className="h-4 w-4" />,
      tagline: "Explore b⁻ⁿ fractions, pH log scales & log-axis lenses",
      badge: "New · Canvas",
    },
    {
      id: "parabola-lab" as AlgebraTab,
      label: "Parabola Vertex",
      icon: <Compass className="h-4 w-4" />,
      tagline: "Move (h, k) vertex directly & sweep 2 -> 1 -> 0 roots",
      badge: "New · Canvas",
    },
    { id: "drills" as AlgebraTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as AlgebraTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.algebra?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("algebra", activeTab);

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
        id: "linear_exp",
        label: "Lines, Parabolas & Powers",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.linear_exp.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-teal-300">{r.rule}</div>
                <div className="mt-0.5 text-slate-400">{r.intuition}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "logs",
        label: "Logarithms & Science Scales",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.logs.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-purple-300">{r.rule}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={ALGEBRA_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as AlgebraLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Visual Algebra, Ratios &amp; Logarithms...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Shared Tier 0 Foundation · Gateway Into Chemistry, Physics & AI"
                headline="See Ratios Balance, Slopes Intersect & Logarithms Zoom Huge Numbers"
                description="Turn symbolic algebra into visual sliders—solving systems by intersections, seeing negative powers divide cleanly, and steering parabolas by vertex."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "Intersect Lines & Trigger Parallel Deadlocks",
                    subtitle: "Watch slopes meet at 90°, lock parallel zero-solutions & link straight into Matrices",
                    highlight: true,
                    onClick: () => setActiveTab("balance-lab"),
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
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "balance-lab" })}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="algebra"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={ALGEBRA_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="algebra"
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

            {activeTab === "balance-lab" && <LineSystemCanvasLab />}
            {activeTab === "exp-log-lab" && <ExpLogCanvasLab />}
            {activeTab === "parabola-lab" && <ParabolaCanvasLab />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="algebra"
                accentColor={accent}
                quizTitle="Visual Algebra Diagnostics"
                rubricTitle="Open-Ended Algebra Rubric Grader"
                rubricPlaceholder="Explain % factor reversal, 90° slopes, parallel deadlocks, or log pH scaling..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="algebra"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter algebra & log terms..."
                tutorContextKey="algebra-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Ratios, Slopes & Systems, Exponents, Logarithms (pH/dB/bits) & Vertex Parabolas"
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
