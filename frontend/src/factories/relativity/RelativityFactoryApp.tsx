import { useCallback, useEffect, useMemo, useState } from "react";
import { Atom, BookMarked, BookOpen, Clock, Compass, Globe, Layers, Map } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, RELATIVITY_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, RelativityCurriculum, RelativityLabAction } from "../../core/types";
import { RELATIVITY_CODEX_CHAPTERS } from "./codexData";
import { GravityGpsLab } from "./components/GravityGpsLab";
import { MinkowskiSpacetimeLab } from "./components/MinkowskiSpacetimeLab";
import { NuclearStandardModelLab } from "./components/NuclearStandardModelLab";

type RelativityTab = "overview" | "codex" | "labs" | "spacetime-lab" | "gravity-lab" | "particles-lab" | "drills" | "atlas";
const VALID_TABS: RelativityTab[] = ["overview", "codex", "labs", "spacetime-lab", "gravity-lab", "particles-lab", "drills", "atlas"];
const TAB_LABELS: Record<RelativityTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "spacetime-lab": "Minkowski & Twins",
  "gravity-lab": "GPS & Gravity",
  "particles-lab": "Nuclear & Particles",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, RelativityTab> = {
  "relat1-special-relativity": "spacetime-lab",
  "relat2-minkowski-twins": "spacetime-lab",
  "relat3-energy-momentum": "spacetime-lab",
  "relat4-general-relativity": "gravity-lab",
  "relat5-nuclear-binding": "particles-lab",
  "relat6-standard-model": "particles-lab",
};

export function RelativityFactoryApp({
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
  const accent = factory.accent_color || "#f472b6";
  const [curriculum, setCurriculum] = useState<RelativityCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<RelativityTab>({
    factoryId: "relativity",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "relativity" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("experiments");
  const [beta, setBeta] = useState<number>(0.6);
  const [altitudeKm, setAltitudeKm] = useState<number>(20200);
  const [reactionId, setReactionId] = useState<string>("dt_fusion");
  const [tutorTopic, setTutorTopic] = useState("Relativity, Spacetime & Particle Physics");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getRelativityCurriculum(), cogworksApi.getLabProgress("relativity")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.relativity?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `relativity-tab-${activeTab}`,
      factoryId: "relativity",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: RelativityLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.beta !== undefined) setBeta(action.beta);
      if (action.altitudeKm !== undefined) setAltitudeKm(action.altitudeKm);
      if (action.reactionId) setReactionId(action.reactionId);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = RELATIVITY_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as RelativityLabAction);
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
      setActiveTab(demo.tab as RelativityTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as RelativityTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as RelativityTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as RelativityTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "spacetime-lab" as RelativityTab, label: "Minkowski & Twins", icon: <Clock className="h-4 w-4" />, tagline: "Light cones, β→0.98c & simultaneity", badge: "Play · SR" },
    { id: "gravity-lab" as RelativityTab, label: "GPS & Gravity", icon: <Globe className="h-4 w-4" />, tagline: "+38.7 μs/d clock drift & lensing", badge: "Play · GR" },
    { id: "particles-lab" as RelativityTab, label: "Nuclear & Particles", icon: <Atom className="h-4 w-4" />, tagline: "Fe-56 binding & 17 SM fields", badge: "Play · Matter" },
    { id: "drills" as RelativityTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as RelativityTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.relativity?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("relativity", activeTab);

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
                <div className="flex justify-between font-bold text-white"><span>{th.name}</span><span className="text-[11px] text-pink-300">{th.era}</span></div>
                <div className="text-[11px] text-cyan-300">{th.tradition}</div>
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
                <div className="text-[11px] text-pink-300">{bk.author} · {bk.category}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={RELATIVITY_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as RelativityLabAction)} onClose={() => setActiveDemoId(null)} />}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Relativity, Spacetime &amp; Particle Physics...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Modern Physics · Spacetime Geometry, GPS & Quarks"
                headline="Tilt Minkowski Light Cones, Calibrate GPS Clocks & Climb the Fe-56 Binding Peak"
                description="Turn Einstein's train paradoxes, daily GPS satellite time offsets, Schwarzschild starlight lensing, and the 17 Standard Model quantum fields into visual intuition."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Bend Light Cones & Break Twin Symmetry", subtitle: "Sweep β toward 0.98c and watch simultaneity jump across Earth years", highlight: true, onClick: () => setActiveTab("spacetime-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "spacetime-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="relativity" factoryName={factory.name} factoryAccent={accent} chapters={RELATIVITY_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="relativity" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "spacetime-lab" && <MinkowskiSpacetimeLab initialBeta={beta} />}
            {activeTab === "gravity-lab" && <GravityGpsLab initialAltitudeKm={altitudeKm} />}
            {activeTab === "particles-lab" && <NuclearStandardModelLab initialReactionId={reactionId} />}
            {activeTab === "drills" && <LorePracticeTab factoryId="relativity" accentColor={accent} quizTitle="Relativity & Particle Physics Diagnostics" rubricTitle="Open-Ended Spacetime & QCD Grader" rubricPlaceholder="Resolve Twin Paradox symmetry, balance GPS SR vs GR drift, or explain why gluons give protons ~99% of their mass..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="relativity" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter relativity, GR, nuclear & Standard Model terms..." tutorContextKey="relativity-atlas" tutorTopic={tutorTopic} tutorContext="Special & General Relativity, Minkowski Cones, Twin Paradox, GPS +38.7 us/d Drift, Schwarzschild Lensing, Fe-56 Binding & 17 Standard Model Fields" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
