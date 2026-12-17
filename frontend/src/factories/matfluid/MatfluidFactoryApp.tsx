import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Compass, Flame, Gauge, Layers, Map, Wind } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, MATFLUID_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, MatfluidCurriculum, MatfluidLabAction } from "../../core/types";
import { MATFLUID_CODEX_CHAPTERS } from "./codexData";
import { AirfoilFluidLab } from "./components/AirfoilFluidLab";
import { HeatEngineLab } from "./components/HeatEngineLab";
import { StressStrainLab } from "./components/StressStrainLab";

type MatfluidTab = "overview" | "codex" | "labs" | "stress-lab" | "aero-lab" | "engine-lab" | "drills" | "atlas";
const VALID_TABS: MatfluidTab[] = ["overview", "codex", "labs", "stress-lab", "aero-lab", "engine-lab", "drills", "atlas"];
const TAB_LABELS: Record<MatfluidTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "stress-lab": "Stress–Strain Tensile",
  "aero-lab": "Airfoil & Reynolds",
  "engine-lab": "Heat Engine P-V",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, MatfluidTab> = {
  "mf1-crystals": "stress-lab",
  "mf2-stress-fracture": "stress-lab",
  "mf3-alloys-composites": "stress-lab",
  "mf4-fluid-reynolds": "aero-lab",
  "mf5-airfoils-drag": "aero-lab",
  "mf6-heat-engines": "engine-lab",
};

export function MatfluidFactoryApp({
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
  const [curriculum, setCurriculum] = useState<MatfluidCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<MatfluidTab>({
    factoryId: "matfluid",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "matfluid" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("specs");
  const [tutorTopic, setTutorTopic] = useState("Materials Science & Fluid/Aero Mechanics");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [material, setMaterial] = useState("steel_1045");
  const [strainPct, setStrainPct] = useState(0.5);
  const [airspeed, setAirspeed] = useState(55);
  const [aoa, setAoa] = useState(6);
  const [fluid, setFluid] = useState<"air" | "water">("air");
  const [cycle, setCycle] = useState<"otto" | "brayton" | "rankine" | "carnot">("brayton");
  const [tHot, setTHot] = useState(1500);
  const [compRatio, setCompRatio] = useState(12);

  useEffect(() => {
    Promise.all([cogworksApi.getMatfluidCurriculum(), cogworksApi.getLabProgress("matfluid")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.matfluid?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `matfluid-tab-${activeTab}`,
      factoryId: "matfluid",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, MATFLUID_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = MATFLUID_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as MatfluidTab)) setActiveTab(tab as MatfluidTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: MatfluidLabAction & { labId?: string; codexUnitId?: string }) => {
      if (action.codexUnitId) {
        setCodexUnitId(action.codexUnitId);
        setActiveTab("codex");
        return;
      }
      if (action.labId) {
        setActiveLabId(action.labId);
        setActiveTab("labs");
        return;
      }
      if (action.material !== undefined) setMaterial(action.material);
      if (action.strainPct !== undefined) setStrainPct(action.strainPct);
      if (action.airspeed !== undefined) setAirspeed(action.airspeed);
      if (action.aoa !== undefined) setAoa(action.aoa);
      else if (action.aoaDeg !== undefined) setAoa(action.aoaDeg);
      if (action.fluid !== undefined) setFluid(action.fluid);
      if (action.cycle !== undefined) setCycle(action.cycle);
      if (action.tHot !== undefined) setTHot(action.tHot);
      if (action.compRatio !== undefined) setCompRatio(action.compRatio);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.tab && VALID_TABS.includes(action.tab)) setActiveTab(action.tab);
    },
    [setActiveTab]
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
      setActiveTab(demo.tab as MatfluidTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as MatfluidTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as MatfluidTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as MatfluidTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "stress-lab" as MatfluidTab, label: "Stress–Strain Tensile", icon: <Gauge className="h-4 w-4" />, tagline: "Yield & fracture", badge: "Play · Solids" },
    { id: "aero-lab" as MatfluidTab, label: "Airfoil & Reynolds", icon: <Wind className="h-4 w-4" />, tagline: "Lift/drag & stall", badge: "Play · Fluids" },
    { id: "engine-lab" as MatfluidTab, label: "Heat Engine P-V", icon: <Flame className="h-4 w-4" />, tagline: "Carnot & Brayton", badge: "Play · Thermo" },
    { id: "drills" as MatfluidTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as MatfluidTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.matfluid?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("matfluid", activeTab);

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
        id: "specs",
        label: `Material & Aero Specs (${curriculum.specs.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.specs.map((sp) => (
              <div key={sp.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{sp.name}</div>
                <div className="font-mono text-[11px] text-sky-300">{sp.value}</div>
                <div className="text-slate-300">{sp.meaning}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "paradoxes",
        label: `Mechanics Paradoxes (${curriculum.paradoxes.length})`,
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
                <div className="flex justify-between font-bold text-white"><span>{pi.name}</span><span className="text-[11px] text-sky-300">{pi.era}</span></div>
                <div className="text-[11px] text-emerald-300">{pi.tradition}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={MATFLUID_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as MatfluidLabAction)} onClose={() => setActiveDemoId(null)} />
        )}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Materials Science &amp; Fluid/Aero Mechanics...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Forge · Applied Craft · Crystal Dislocations, Airfoil Boundary Layers & Turbine Cycles"
                headline="Test Steel vs. Ceramic Fracture, Stall Airfoils Past 14.5° & Push Carnot Engine Limits"
                description="Connect atomic lattice slip, continuum stress–strain toughness, Reynolds boundary separation, and jet turbine thermodynamics cleanly."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Pull Stress–Strain Tensile Curve", subtitle: "Compare Steel ductile work hardening vs. Borosilicate brittle shatter", highlight: true, onClick: () => setActiveTab("stress-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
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
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "stress-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="matfluid" factoryName={factory.name} factoryAccent={accent} chapters={MATFLUID_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="matfluid" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "stress-lab" && <StressStrainLab initialMaterial={material} initialStrainPct={strainPct} />}
            {activeTab === "aero-lab" && <AirfoilFluidLab initialAirspeed={airspeed} initialAoa={aoa} initialFluid={fluid} />}
            {activeTab === "engine-lab" && <HeatEngineLab initialCycle={cycle} initialTHot={tHot} initialCompRatio={compRatio} />}
            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="matfluid"
                accentColor={accent}
                quizTitle="Materials, Fluids & Propulsion Diagnostics"
                rubricTitle="Open-Ended Failure & Flow Grader"
                rubricPlaceholder="Explain why golf ball dimples delay boundary separation, why ceramics shatter brittlely, or why Brayton efficiency needs hotter T_hot..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="matfluid" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter Dislocations, Griffith, Reynolds, Stall, Carnot..." tutorContextKey="matfluid-atlas" tutorTopic={tutorTopic} tutorContext="Materials Science & Fluid/Aero Mechanics: Crystal Slip, Toughness, CFRP Composites, Reynolds Boundary Layers, Airfoil Stall & Carnot/Brayton Heat Engines" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
