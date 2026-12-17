import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Compass, Layers, Magnet, Map, Sparkles, Zap } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { EM_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { EmCurriculum, EmLabAction, FactoryInfo } from "../../core/types";
import { EM_CODEX_CHAPTERS } from "./codexData";
import { CircuitFaradayLab } from "./components/CircuitFaradayLab";
import { ElectricFieldLab } from "./components/ElectricFieldLab";
import { OpticsBenchLab } from "./components/OpticsBenchLab";

type EmTab = "overview" | "codex" | "labs" | "field-lab" | "circuit-lab" | "optics-lab" | "drills" | "atlas";
const VALID_TABS: EmTab[] = ["overview", "codex", "labs", "field-lab", "circuit-lab", "optics-lab", "drills", "atlas"];
const TAB_LABELS: Record<EmTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "field-lab": "Electric Fields",
  "circuit-lab": "Circuits & Faraday",
  "optics-lab": "Optics Bench",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, EmTab> = {
  "em1-electrostatics": "field-lab",
  "em2-gauss-potential": "field-lab",
  "em3-circuits-rc": "circuit-lab",
  "em4-magnetism-faraday": "circuit-lab",
  "em5-maxwell-waves": "optics-lab",
  "em6-optics": "optics-lab",
};

export function EmFactoryApp({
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
  const accent = factory.accent_color || "#38bdf8";
  const [curriculum, setCurriculum] = useState<EmCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<EmTab>({
    factoryId: "em",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "em" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("experiments");
  const [fieldPreset, setFieldPreset] = useState<"dipole" | "like_repel" | "custom">("dipole");
  const [circuitMode, setCircuitMode] = useState<"circuit_rc" | "faraday">("circuit_rc");
  const [opticsMode, setOpticsMode] = useState<"snell" | "lens" | "thin_film">("snell");
  const [tutorTopic, setTutorTopic] = useState("Electromagnetism, Circuits & Optics");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getEmCurriculum(), cogworksApi.getLabProgress("em")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.em?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `em-tab-${activeTab}`,
      factoryId: "em",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: EmLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.preset) setFieldPreset(action.preset);
      if (action.circuitMode) setCircuitMode(action.circuitMode);
      if (action.opticsMode) setOpticsMode(action.opticsMode);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = EM_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as EmLabAction);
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
      setActiveTab(demo.tab as EmTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as EmTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as EmTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as EmTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "field-lab" as EmTab, label: "Electric Fields", icon: <Magnet className="h-4 w-4" />, tagline: "2D Coulomb fields & Gauss flux", badge: "Play · Field" },
    { id: "circuit-lab" as EmTab, label: "Circuits & Faraday", icon: <Zap className="h-4 w-4" />, tagline: "RC/RLC + AC coil EMF", badge: "Play · Sim" },
    { id: "optics-lab" as EmTab, label: "Optics Bench", icon: <Sparkles className="h-4 w-4" />, tagline: "Snell TIR, Lenses & Thin Films", badge: "Play · Light" },
    { id: "drills" as EmTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as EmTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.em?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("em", activeTab);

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
        id: "experiments",
        label: `Experiments (${curriculum.experiments.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.experiments.map((ex) => (
              <div key={ex.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{ex.name}</div>
                <div className="mt-1 text-slate-300">{ex.breakthrough}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "thinkers",
        label: `Thinkers (${curriculum.thinkers.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.thinkers.map((th) => (
              <div key={th.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="flex justify-between font-bold text-white"><span>{th.name}</span><span className="text-[11px] text-sky-300">{th.era}</span></div>
                <div className="text-[11px] text-emerald-300">{th.tradition}</div>
                <div className="text-slate-300">{th.core_idea}</div>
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
                <div className="text-[11px] text-sky-300">{bk.author} · {bk.category}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={EM_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as EmLabAction)} onClose={() => setActiveDemoId(null)} />}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Electromagnetism, Circuits &amp; Optics...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Physics II · Fields, Circuits, Maxwell & Light"
                headline="Map 2D Electric Fields, Tune RLC Resonance & Trap Lasers via Total Internal Reflection"
                description="Bridge static Coulomb arrows and Faraday's AC coils straight to Maxwell's displacement light waves and nanometer optical coatings."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Map 2D Dipoles & Gauss Flux", subtitle: "Place positive/negative charges and test where E cancels while V stays positive", highlight: true, onClick: () => setActiveTab("field-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "field-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="em" factoryName={factory.name} factoryAccent={accent} chapters={EM_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="em" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "field-lab" && <ElectricFieldLab initialPreset={fieldPreset} />}
            {activeTab === "circuit-lab" && <CircuitFaradayLab initialMode={circuitMode} />}
            {activeTab === "optics-lab" && <OpticsBenchLab initialMode={opticsMode} />}
            {activeTab === "drills" && <LorePracticeTab factoryId="em" accentColor={accent} quizTitle="Electromagnetism & Optics Diagnostics" rubricTitle="Open-Ended Fields & Optics Grader" rubricPlaceholder="Explain Gauss symmetry, why AC EMF peaks at zero flux, or Fiber-Optic TIR vs AR thin films..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="em" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter EM, circuit & optics terms..." tutorContextKey="em-atlas" tutorTopic={tutorTopic} tutorContext="Coulomb Fields, Gauss Law, Faraday Cage, RC/RLC Impedance, Faraday AC Induction, Maxwell Displacement Current, Fiber TIR & Thin-Film Optics" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
