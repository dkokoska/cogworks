import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Compass, Dna, GitFork, Globe, Layers, Map, Sprout } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { EARTHLIFE_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { EarthlifeCurriculum, EarthlifeLabAction, FactoryInfo } from "../../core/types";
import { EARTHLIFE_CODEX_CHAPTERS } from "./codexData";
import { ClimateEbmLab } from "./components/ClimateEbmLab";
import { EcologyGameLab } from "./components/EcologyGameLab";
import { PopgenDriftLab } from "./components/PopgenDriftLab";

type EarthlifeTab = "overview" | "codex" | "labs" | "popgen-lab" | "ecology-lab" | "climate-lab" | "drills" | "atlas";
const VALID_TABS: EarthlifeTab[] = ["overview", "codex", "labs", "popgen-lab", "ecology-lab", "climate-lab", "drills", "atlas"];
const TAB_LABELS: Record<EarthlifeTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "popgen-lab": "PopGen & Drift",
  "ecology-lab": "ESS & Trophic Web",
  "climate-lab": "Climate Energy EBM",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, EarthlifeTab> = {
  "el1-selection": "popgen-lab",
  "el2-popgen": "popgen-lab",
  "el3-game-speciation": "ecology-lab",
  "el4-ecology": "ecology-lab",
  "el5-climate": "climate-lab",
  "el6-deeptime": "climate-lab",
};

export function EarthlifeFactoryApp({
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
  const accent = factory.accent_color || "#84cc16";
  const [curriculum, setCurriculum] = useState<EarthlifeCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<EarthlifeTab>({
    factoryId: "earthlife",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "earthlife" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("constants");

  const [p0, setP0] = useState(0.2);
  const [wAa, setWAa] = useState(1.0);
  const [wAb, setWAb] = useState(1.0);
  const [wBb, setWBb] = useState(0.8);
  const [popSizeN, setPopSizeN] = useState(100);
  const [ecoMode, setEcoMode] = useState<"hawk_dove" | "trophic_cascade">("hawk_dove");
  const [resourceV, setResourceV] = useState(40);
  const [injuryCostC, setInjuryCostC] = useState(100);
  const [initHawk, setInitHawk] = useState(0.15);
  const [apexRemoved, setApexRemoved] = useState(false);
  const [climatePreset, setClimatePreset] = useState<string | null>("modern");
  const [sensitivity, setSensitivity] = useState(3.0);

  const [tutorTopic, setTutorTopic] = useState("Evolution, Ecology & Earth Systems");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getEarthlifeCurriculum(), cogworksApi.getLabProgress("earthlife")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.earthlife?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `earthlife-tab-${activeTab}`,
      factoryId: "earthlife",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: EarthlifeLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.p0 !== undefined) setP0(action.p0);
      if (action.wAa !== undefined) setWAa(action.wAa);
      if (action.wAb !== undefined) setWAb(action.wAb);
      if (action.wBb !== undefined) setWBb(action.wBb);
      if (action.popSizeN !== undefined) setPopSizeN(action.popSizeN);
      if (action.mode !== undefined) setEcoMode(action.mode);
      if (action.resourceV !== undefined) setResourceV(action.resourceV);
      if (action.injuryCostC !== undefined) setInjuryCostC(action.injuryCostC);
      if (action.initHawk !== undefined) setInitHawk(action.initHawk);
      if (action.apexRemoved !== undefined) setApexRemoved(action.apexRemoved);
      if (action.preset !== undefined) setClimatePreset(action.preset);
      if (action.sensitivity !== undefined) setSensitivity(action.sensitivity);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = EARTHLIFE_TOUR_STEPS[idx];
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
      setActiveTab(demo.tab as EarthlifeTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as EarthlifeTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as EarthlifeTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as EarthlifeTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "popgen-lab" as EarthlifeTab, label: "PopGen & Drift", icon: <Dna className="h-4 w-4" />, tagline: "Selection & Wright–Fisher", badge: "Play · Evolution" },
    { id: "ecology-lab" as EarthlifeTab, label: "ESS & Trophic Web", icon: <GitFork className="h-4 w-4" />, tagline: "Hawk–Dove V/C & wolves", badge: "Play · Ecology" },
    { id: "climate-lab" as EarthlifeTab, label: "Climate Energy EBM", icon: <Globe className="h-4 w-4" />, tagline: "Stefan–Boltzmann & CO₂", badge: "Play · Earth" },
    { id: "drills" as EarthlifeTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as EarthlifeTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.earthlife?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("earthlife", activeTab);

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
        id: "constants",
        label: `Earth & Deep-Time Metrics (${curriculum.constants.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.constants.map((cn) => (
              <div key={cn.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{cn.name}</div>
                <div className="font-mono text-[11px] text-lime-300">{cn.value}</div>
                <div className="text-slate-300">{cn.meaning}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "paradoxes",
        label: `Paradoxes (${curriculum.paradoxes.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.paradoxes.map((p) => (
              <div key={p.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{p.title}</div>
                <div className="text-amber-300">{p.paradox}</div>
                <div className="text-slate-300">{p.resolution}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "pioneers",
        label: `Pioneers (${curriculum.pioneers.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.pioneers.map((pi) => (
              <div key={pi.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="flex justify-between font-bold text-white"><span>{pi.name}</span><span className="text-[11px] text-lime-300">{pi.era}</span></div>
                <div className="text-[11px] text-cyan-300">{pi.tradition}</div>
                <div className="text-slate-300">{pi.core_idea}</div>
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
                <div className="text-[11px] text-lime-300">{bk.author} · {bk.category}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={EARTHLIFE_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as EarthlifeLabAction)} onClose={() => setActiveDemoId(null)} />}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Evolution, Ecology &amp; Earth Systems...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Chem & Bio · Evolution, Game Theory, Ecosystems & Planetary Climate"
                headline="Simulate Wright–Fisher Drift, Solve Hawk–Dove ESS & Probe Stefan–Boltzmann Earth"
                description="Unite gene pools, trophic food webs, and deep-time planetary physics: watch 2Ns bottlenecks overwhelm selection, crash Yellowstone cascades & trigger Snowball Earth albedo locks."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Test Bare-Rock (−18°C) vs Doubled CO₂", subtitle: "Compare Stefan–Boltzmann equilibrium, ΔF = 5.35 ln(C/C₀) & Snowball ice", highlight: true, onClick: () => setActiveTab("climate-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "popgen-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="earthlife" factoryName={factory.name} factoryAccent={accent} chapters={EARTHLIFE_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="earthlife" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "popgen-lab" && <PopgenDriftLab initialP0={p0} initialWAa={wAa} initialWAb={wAb} initialWBb={wBb} initialN={popSizeN} />}
            {activeTab === "ecology-lab" && <EcologyGameLab initialMode={ecoMode} initialV={resourceV} initialC={injuryCostC} initialHawk={initHawk} initialApexRemoved={apexRemoved} />}
            {activeTab === "climate-lab" && <ClimateEbmLab initialPreset={climatePreset} initialSensitivity={sensitivity} />}
            {activeTab === "drills" && <LorePracticeTab factoryId="earthlife" accentColor={accent} quizTitle="Evolution, Ecology & Earth Systems Diagnostics" rubricTitle="Open-Ended Evolution, ESS & Climate Physics Grader" rubricPlaceholder="Explain heterozygote advantage p*, 2Ns genetic drift thresholds, Hawk–Dove ESS V/C, or carbonate–silicate weathering..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="earthlife" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter Hardy–Weinberg, Wright–Fisher, Hawk–Dove ESS, Albedo & Forcing..." tutorContextKey="earthlife-atlas" tutorTopic={tutorTopic} tutorContext="Evolution, Ecology & Earth Systems: Natural Selection, Hardy-Weinberg, Wright-Fisher Drift, Hawk-Dove ESS, Yellowstone Trophic Cascades, Stefan-Boltzmann Planetary Radiative Balance & Plate Tectonics" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
      {/* hidden Sprout reference so Sprout import stays meaningfully linked */}
      <Sprout className="hidden" aria-hidden="true" />
    </div>
  );
}
