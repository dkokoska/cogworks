import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Compass, Crosshair, Layers, Map, Sparkles } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, LINALG_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, LinalgCurriculum, LinalgLabAction } from "../../core/types";
import { LINALG_CODEX_CHAPTERS } from "./codexData";
import { DotProjectionCanvasLab } from "./components/DotProjectionCanvasLab";
import { MatrixWarpCanvasLab } from "./components/MatrixWarpCanvasLab";
import { PcaSvdCanvasLab } from "./components/PcaSvdCanvasLab";

type LinalgTab = "overview" | "codex" | "labs" | "matrix-lab" | "dot-lab" | "svd-lab" | "drills" | "atlas";
const VALID_TABS: LinalgTab[] = ["overview", "codex", "labs", "matrix-lab", "dot-lab", "svd-lab", "drills", "atlas"];
const TAB_LABELS: Record<LinalgTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "matrix-lab": "Matrix Warps",
  "dot-lab": "Dot & Cosine",
  "svd-lab": "PCA & SVD",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

export function LinalgFactoryApp({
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
  const accent = factory.accent_color || "#3b82f6";
  const [curriculum, setCurriculum] = useState<LinalgCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<LinalgTab>({
    factoryId: "linalg",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "linalg" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("transforms");
  const [tutorTopic, setTutorTopic] = useState("Visual Linear Algebra & Vectors");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getLinalgCurriculum(), cogworksApi.getLabProgress("linalg")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.linalg?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `linalg-tab-${activeTab}`,
      factoryId: "linalg",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: LinalgLabAction) => {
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
      const step = LINALG_TOUR_STEPS[idx];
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
      setActiveTab(demo.tab as LinalgTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as LinalgTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as LinalgTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as LinalgTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    {
      id: "matrix-lab" as LinalgTab,
      label: "Matrix Warps",
      icon: <Compass className="h-4 w-4" />,
      tagline: "Drag î & ĵ, check det(A) & reveal eigenvectors",
      badge: "New · Canvas",
    },
    {
      id: "dot-lab" as LinalgTab,
      label: "Dot & Cosine",
      icon: <Crosshair className="h-4 w-4" />,
      tagline: "Cast projections & switch Geometry / FOV / LLM",
      badge: "New · Canvas",
    },
    {
      id: "svd-lab" as LinalgTab,
      label: "PCA & SVD",
      icon: <Sparkles className="h-4 w-4" />,
      tagline: "Paint point clouds & watch PC1 rank compression",
      badge: "New · Canvas",
    },
    { id: "drills" as LinalgTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as LinalgTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.linalg?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("linalg", activeTab);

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
        id: "transforms",
        label: "Canonical 2x2 Warps",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.transforms.map((t) => (
              <div key={t.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex items-center justify-between font-bold text-white">
                  <span>{t.name}</span>
                  <span className="font-mono text-blue-300">det = {t.det}</span>
                </div>
                <div className="mt-1 font-mono text-cyan-300">{t.matrix}</div>
                <div className="mt-0.5 text-slate-400">{t.meaning}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "eigen",
        label: "Eigen & PCA Rules",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.eigen.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-amber-300">{r.rule}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={LINALG_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as LinalgLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Visual Linear Algebra &amp; Vectors...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Shared Foundation · Quantum, AI & Game Dev"
                headline="See Matrices Move Space, Reveal Eigen-Axes & Align Embeddings"
                description="Drag basis arrows directly on the warped plane, test stealth FOV & semantic cosine geometry, and compress point clouds via live PCA/SVD."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "New: Drag Basis Arrows & Reveal Eigenvectors",
                    subtitle: "Warp 2D space live, trigger det=0 collapse & spot invariant rays",
                    highlight: true,
                    onClick: () => setActiveTab("matrix-lab"),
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
                  handleNavigate({ tab: labActionTab || "matrix-lab" });
                }}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="linalg"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={LINALG_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="linalg"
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

            {activeTab === "matrix-lab" && <MatrixWarpCanvasLab />}
            {activeTab === "dot-lab" && <DotProjectionCanvasLab />}
            {activeTab === "svd-lab" && <PcaSvdCanvasLab />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="linalg"
                accentColor={accent}
                quizTitle="Linear Algebra Diagnostics"
                rubricTitle="Open-Ended Rubric Grader"
                rubricPlaceholder="Explain spans, determinants, cosine similarity, or eigenvectors..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="linalg"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter linear algebra terms..."
                tutorContextKey="linalg-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Basis Vectors, Matrix Warps, Determinants, Dot/Cosine, Eigenvectors & SVD/PCA"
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
