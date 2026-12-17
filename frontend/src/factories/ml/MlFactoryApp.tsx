import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookMarked, BookOpen, Layers, Map, Sliders, Sparkles } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, ML_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, MlCurriculum, MlLabAction } from "../../core/types";
import { ML_CODEX_CHAPTERS } from "./codexData";
import { GeneralizationLab } from "./components/GeneralizationLab";
import { NeuralNetPlaygroundLab } from "./components/NeuralNetPlaygroundLab";
import { OptimizationLab } from "./components/OptimizationLab";

type MlTab = "overview" | "codex" | "labs" | "nn-playground" | "opt-lab" | "gen-lab" | "drills" | "atlas";
const VALID_ML_TABS: MlTab[] = ["overview", "codex", "labs", "nn-playground", "opt-lab", "gen-lab", "drills", "atlas"];
const ML_TAB_LABELS: Record<MlTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "nn-playground": "Neural Net Painter",
  "opt-lab": "Optimizer & Backprop",
  "gen-lab": "Bias-Variance & Metrics",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

export function MlFactoryApp({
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
  const accent = factory.accent_color || "#ec4899";
  const [curriculum, setCurriculum] = useState<MlCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<MlTab>({
    factoryId: "ml",
    validTabs: VALID_ML_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: ML_TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "ml" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [optimizerPreset, setOptimizerPreset] = useState<MlLabAction["optimizerPreset"]>();
  const [backpropPreset, setBackpropPreset] = useState<MlLabAction["backpropPreset"]>();
  const [bvPreset, setBvPreset] = useState<MlLabAction["bvPreset"]>();
  const [threshPreset, setThreshPreset] = useState<MlLabAction["threshPreset"]>();
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("optimizers");
  const [tutorTopic, setTutorTopic] = useState("ML & Deep Learning Foundations");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getMlCurriculum(), cogworksApi.getLabProgress("ml")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.ml?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `ml-tab-${activeTab}`,
      factoryId: "ml",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: MlLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.optimizerPreset) setOptimizerPreset(action.optimizerPreset);
      if (action.backpropPreset) setBackpropPreset(action.backpropPreset);
      if (action.bvPreset) setBvPreset(action.bvPreset);
      if (action.threshPreset) setThreshPreset(action.threshPreset);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = ML_TOUR_STEPS[idx];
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
      setActiveTab(demo.tab as MlTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as MlTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as MlTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as MlTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    { id: "nn-playground" as MlTab, label: "Neural Net Painter", badge: "New · Canvas", tagline: "Paint 2D points & bend decision boundaries", icon: <Sparkles className="h-4 w-4" /> },
    { id: "opt-lab" as MlTab, label: "Optimizer & Backprop", tagline: "SGD vs. Adam valleys & vanishing gradients", icon: <Activity className="h-4 w-4" /> },
    { id: "gen-lab" as MlTab, label: "Bias-Variance & Metrics", tagline: "Overfitting curves & PR-AUC trade-offs", icon: <Sliders className="h-4 w-4" /> },
    { id: "drills" as MlTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as MlTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.ml?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("ml", activeTab);

  const labsByUnitId = useMemo(() => {
    if (!curriculum) return {};
    const map: Record<string, { id: string; title: string; doneCount: number }> = {};
    for (const l of curriculum.labs) {
      map[l.unit_id] = {
        id: l.id,
        title: l.title,
        doneCount: l.steps.filter((s) => completedSteps[s.id]).length,
      };
    }
    return map;
  }, [curriculum, completedSteps]);

  const atlasSections = useMemo(() => {
    if (!curriculum) return [];
    return [
      {
        id: "optimizers",
        label: "Optimizers",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.optimizers.map((o) => (
              <div key={o.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-bold text-white">
                  <span>{o.name}</span>
                  <code className="text-pink-300">{o.update}</code>
                </div>
                <div className="mt-1 text-emerald-300">+ {o.strength}</div>
                <div className="text-amber-300">! {o.pitfall}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "activations",
        label: "Activations & Norms",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.activations.map((a) => (
              <div key={a.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-bold text-white">
                  <span>
                    {a.name} ({a.max_deriv})
                  </span>
                  <code className="text-cyan-300">{a.formula}</code>
                </div>
                <div className="mt-1 text-slate-300">{a.use_case}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "metrics",
        label: "Metrics & Loss",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.metrics.map((m) => (
              <div key={m.metric} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-bold text-white">
                  <span>{m.metric}</span>
                  <code className="text-purple-300">{m.formula}</code>
                </div>
                <div className="mt-1 text-slate-300">{m.when}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={ML_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as MlLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading ML &amp; Deep Learning Foundations...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Mathematical Deep Learning Intuition"
                headline="Stop Guessing Hyperparameters — See the Geometry"
                description="Paint 2D decision boundaries live, explore optimizer ravines, vanishing Jacobians, polynomial variance curves, boosting residuals, and PR-AUC trade-offs."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "2D Neural Net Painter",
                    subtitle: "Paint points & crack XOR with ReLU vs. Linear",
                    highlight: true,
                    onClick: () => handleNavigate({ tab: "nn-playground" }),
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
                  handleNavigate({ tab: labActionTab || "nn-playground" });
                }}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="ml"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={ML_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="ml"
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

            {activeTab === "nn-playground" && <NeuralNetPlaygroundLab />}
            {activeTab === "opt-lab" && <OptimizationLab optimizerPreset={optimizerPreset} backpropPreset={backpropPreset} />}
            {activeTab === "gen-lab" && <GeneralizationLab bvPreset={bvPreset} threshPreset={threshPreset} />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="ml"
                accentColor={accent}
                quizTitle="ML Foundations Diagnostics"
                rubricTitle="Open-Ended Rubric Grader"
                rubricPlaceholder="Explain gradient flow, regularization, or PR-AUC intuition..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="ml"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter ML terms..."
                tutorContextKey="ml-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Optimization Landscapes, Backpropagation, Regularization & Metrics"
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
