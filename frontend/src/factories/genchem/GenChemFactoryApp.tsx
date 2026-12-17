import { useCallback, useEffect, useMemo, useState } from "react";
import { Atom, Beaker, BookMarked, BookOpen, Gauge, Layers, Map, Sparkles } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GENCHEM_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, GenChemCurriculum, GenChemLabAction } from "../../core/types";
import { GENCHEM_CODEX_CHAPTERS } from "./codexData";
import { GasPistonCanvasLab } from "./components/GasPistonCanvasLab";
import { PeriodicTrendsCanvasLab } from "./components/PeriodicTrendsCanvasLab";
import { ShapePhaseLab } from "./components/ShapePhaseLab";
import { TitrationEquilibLab } from "./components/TitrationEquilibLab";

type GenChemTab = "overview" | "codex" | "labs" | "shape-lab" | "titration-lab" | "gas-lab" | "periodic-lab" | "drills" | "atlas";
const VALID_TABS: GenChemTab[] = ["overview", "codex", "labs", "shape-lab", "titration-lab", "gas-lab", "periodic-lab", "drills", "atlas"];
const TAB_LABELS: Record<GenChemTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "shape-lab": "VSEPR & Phase Lab",
  "titration-lab": "Titration & Equilibrium",
  "gas-lab": "Gas Laws Piston",
  "periodic-lab": "Periodic Trends",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

export function GenChemFactoryApp({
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
  const accent = factory.accent_color || "#0ea5e9";
  const [curriculum, setCurriculum] = useState<GenChemCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<GenChemTab>({
    factoryId: "genchem",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "genchem" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [vseprId, setVseprId] = useState<string | undefined>("h2o");
  const [phasePreset, setPhasePreset] = useState<GenChemLabAction["phasePreset"]>();
  const [titrationPreset, setTitrationPreset] = useState<GenChemLabAction["titrationPreset"]>();
  const [equilibPreset, setEquilibPreset] = useState<GenChemLabAction["equilibPreset"]>();
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("vsepr");
  const [tutorTopic, setTutorTopic] = useState("General & Physical Chemistry");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getGenChemCurriculum(), cogworksApi.getLabProgress("genchem")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.genchem?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `genchem-tab-${activeTab}`,
      factoryId: "genchem",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: GenChemLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.vseprId) setVseprId(action.vseprId);
      if (action.phasePreset) setPhasePreset(action.phasePreset);
      if (action.titrationPreset) setTitrationPreset(action.titrationPreset);
      if (action.equilibPreset) setEquilibPreset(action.equilibPreset);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = GENCHEM_TOUR_STEPS[idx];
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
      setActiveTab(demo.tab as GenChemTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as GenChemTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as GenChemTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as GenChemTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    { id: "shape-lab" as GenChemTab, label: "VSEPR & Phase Lab", icon: <Atom className="h-4 w-4" />, tagline: "3D shapes, lone pairs & phase curves" },
    { id: "titration-lab" as GenChemTab, label: "Titration & Equilibrium", icon: <Beaker className="h-4 w-4" />, tagline: "Buffers, pH curves & Le Chatelier shifts" },
    {
      id: "gas-lab" as GenChemTab,
      label: "Gas Laws Piston",
      icon: <Gauge className="h-4 w-4" />,
      tagline: "Drag piston, add heat & count wall impacts",
      badge: "New · Canvas",
    },
    {
      id: "periodic-lab" as GenChemTab,
      label: "Periodic Shells",
      icon: <Sparkles className="h-4 w-4" />,
      tagline: "Compare valence shells, EN & O vs S polarizability",
      badge: "New · Canvas",
    },
    { id: "drills" as GenChemTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as GenChemTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.genchem?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("genchem", activeTab);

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
        id: "vsepr",
        label: "VSEPR Geometries",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.vsepr.map((v) => (
              <div key={v.formula} className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong className="text-white">{v.formula}</strong> <span className="text-slate-400">({v.regions})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sky-300 font-semibold">
                    {v.shape} ({v.angle})
                  </span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-200">{v.polarity}</span>
                </div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "trends",
        label: "Periodic Trends",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.trends.map((t) => (
              <div key={t.trend} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{t.trend}</div>
                <div className="mt-1 text-sky-300">
                  Across row → {t.across} • Down group ↓ {t.down}
                </div>
                <div className="mt-1 text-slate-300">{t.why}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={GENCHEM_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as GenChemLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading General &amp; Physical Chemistry...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Physical Chemistry Foundations"
                headline="3D Shapes, Phase Transitions, Buffers & Equilibrium"
                description="See why invisible lone pairs govern water's boiling point, drive CO₂ into a supercritical coffee extractor, and watch acid–base buffers resist strong pH swings."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "New: Gas Laws Piston Particle Toy",
                    subtitle: "Drag piston volume, boost T or add N to watch PV = nRT wall impacts live",
                    highlight: true,
                    onClick: () => setActiveTab("gas-lab"),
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
                  handleNavigate({ tab: labActionTab || "shape-lab" });
                }}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="genchem"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={GENCHEM_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="genchem"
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

            {activeTab === "shape-lab" && <ShapePhaseLab vseprId={vseprId} phasePreset={phasePreset} />}
            {activeTab === "titration-lab" && <TitrationEquilibLab titrationPreset={titrationPreset} equilibPreset={equilibPreset} />}
            {activeTab === "gas-lab" && <GasPistonCanvasLab />}
            {activeTab === "periodic-lab" && <PeriodicTrendsCanvasLab />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="genchem"
                accentColor={accent}
                quizTitle="GenChem Quick Diagnostics"
                rubricTitle="Open-Ended Rubric Grader"
                rubricPlaceholder="Explain lone pairs, dipoles, buffers, or Le Chatelier shifts..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="genchem"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter chemistry terms..."
                tutorContextKey="genchem-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Periodic Trends, VSEPR Shapes, Phase Diagrams, Buffers & Equilibrium"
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
