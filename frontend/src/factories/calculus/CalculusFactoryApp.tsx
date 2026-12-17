import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookMarked, BookOpen, Compass, Layers, Map, Sparkles } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { CALCULUS_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { CalculusCurriculum, CalculusLabAction, FactoryInfo } from "../../core/types";
import { CALCULUS_CODEX_CHAPTERS } from "./codexData";
import { GradientHillCanvasLab } from "./components/GradientHillCanvasLab";
import { RiemannAreaCanvasLab } from "./components/RiemannAreaCanvasLab";
import { SlopeTangentCanvasLab } from "./components/SlopeTangentCanvasLab";

type CalculusTab = "overview" | "codex" | "labs" | "slope-lab" | "area-lab" | "gradient-lab" | "drills" | "atlas";
const VALID_TABS: CalculusTab[] = ["overview", "codex", "labs", "slope-lab", "area-lab", "gradient-lab", "drills", "atlas"];
const TAB_LABELS: Record<CalculusTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "slope-lab": "Slope & Tangents",
  "area-lab": "Riemann Integrals",
  "gradient-lab": "2D Gradients ∇f",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, CalculusTab> = {
  "calc1-limits": "slope-lab",
  "calc2-derivatives": "slope-lab",
  "calc3-chain": "slope-lab",
  "calc4-integrals": "area-lab",
  "calc5-ftc": "area-lab",
  "calc6-gradients": "gradient-lab",
};

export function CalculusFactoryApp({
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
  const accent = factory.accent_color || "#6366f1";
  const [curriculum, setCurriculum] = useState<CalculusCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<CalculusTab>({
    factoryId: "calculus",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "calculus" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("rules");
  const [tutorTopic, setTutorTopic] = useState("Visual Calculus & Change");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getCalculusCurriculum(), cogworksApi.getLabProgress("calculus")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.calculus?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `calculus-tab-${activeTab}`,
      factoryId: "calculus",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: CalculusLabAction) => {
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
      const step = CALCULUS_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as CalculusLabAction);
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
      setActiveTab(demo.tab as CalculusTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as CalculusTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as CalculusTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as CalculusTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    {
      id: "slope-lab" as CalculusTab,
      label: "Slope & Tangents",
      icon: <Activity className="h-4 w-4" />,
      tagline: "Shrink secants Δx -> 0 & watch f'(x) cross zero at peaks",
      badge: "New · Canvas",
    },
    {
      id: "area-lab" as CalculusTab,
      label: "Riemann Integrals",
      icon: <Layers className="h-4 w-4" />,
      tagline: "Pack N rectangles & cancel positive/negative signed area",
      badge: "New · Canvas",
    },
    {
      id: "gradient-lab" as CalculusTab,
      label: "2D Gradients ∇f",
      icon: <Compass className="h-4 w-4" />,
      tagline: "Drop hikers on contours & follow -∇f downhill past saddles",
      badge: "New · Canvas",
    },
    { id: "drills" as CalculusTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as CalculusTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.calculus?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("calculus", activeTab);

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
        id: "rules",
        label: "Derivatives & Chain Rules",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.rules.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-indigo-300">{r.rule}</div>
                <div className="mt-0.5 text-slate-400">{r.intuition}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "integrals",
        label: "Integrals & Gradient Descent",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.integrals.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-emerald-300">{r.rule}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={CALCULUS_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as CalculusLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Visual Calculus &amp; Change...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Shared Math Foundation · Physics, ML & Probability"
                headline="Shrink Δx to Flat Tangents, Pack Riemann Areas & Follow -∇f Downhill"
                description="See derivatives, integrals, and multivariable gradients visually—connecting secant zooming straight to backpropagation and orbital velocities."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "Shrink Secant Δx -> 0 on Interactive Curves",
                    subtitle: "Scrub tangents live, trace f'(x) crossing zero & inspect cubic extrema",
                    highlight: true,
                    onClick: () => setActiveTab("slope-lab"),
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
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "slope-lab" })}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="calculus"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={CALCULUS_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="calculus"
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

            {activeTab === "slope-lab" && <SlopeTangentCanvasLab />}
            {activeTab === "area-lab" && <RiemannAreaCanvasLab />}
            {activeTab === "gradient-lab" && <GradientHillCanvasLab />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="calculus"
                accentColor={accent}
                quizTitle="Visual Calculus Diagnostics"
                rubricTitle="Open-Ended Calculus Rubric Grader"
                rubricPlaceholder="Explain secant limits, Chain Rule gears, signed area, FTC, or -∇f steepest descent..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="calculus"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter calculus terms..."
                tutorContextKey="calculus-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Limits & Local Linearity, Derivatives, Chain Rule Backprop, Riemann Integrals, FTC & 2D Gradients"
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
