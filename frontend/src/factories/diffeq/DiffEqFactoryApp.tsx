import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookMarked, BookOpen, ChartSpline, Compass, Flame, Layers, Map } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { DIFFEQ_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { DiffEqCurriculum, DiffEqLabAction, FactoryInfo } from "../../core/types";
import { DIFFEQ_CODEX_CHAPTERS } from "./codexData";
import { ChaosAttractorLab } from "./components/ChaosAttractorLab";
import { CoupledSystemsLab } from "./components/CoupledSystemsLab";
import { PhasePortraitLab } from "./components/PhasePortraitLab";

type DiffEqTab = "overview" | "codex" | "labs" | "phase-lab" | "coupled-lab" | "chaos-lab" | "drills" | "atlas";
const VALID_TABS: DiffEqTab[] = ["overview", "codex", "labs", "phase-lab", "coupled-lab", "chaos-lab", "drills", "atlas"];
const TAB_LABELS: Record<DiffEqTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "phase-lab": "Phase Portraits",
  "coupled-lab": "SIR & Predator-Prey",
  "chaos-lab": "Bifurcations & Chaos",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, DiffEqTab> = {
  "diffeq1-flows": "phase-lab",
  "diffeq2-phase": "phase-lab",
  "diffeq3-coupled": "coupled-lab",
  "diffeq4-bifurcations": "chaos-lab",
  "diffeq5-chaos": "chaos-lab",
  "diffeq6-emergence": "coupled-lab",
};

export function DiffEqFactoryApp({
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
  const accent = factory.accent_color || "#f97316";
  const [curriculum, setCurriculum] = useState<DiffEqCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<DiffEqTab>({
    factoryId: "diffeq",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "diffeq" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("ode_systems");

  const [phasePreset, setPhasePreset] = useState("underdamped");
  const [dampingC, setDampingC] = useState(0.4);
  const [stiffnessK, setStiffnessK] = useState(2.0);
  const [coupledMode, setCoupledMode] = useState<"sir" | "lotka">("sir");
  const [beta, setBeta] = useState(0.45);
  const [gamma, setGamma] = useState(0.15);
  const [vaccinationPct, setVaccinationPct] = useState(0);
  const [chaosMode, setChaosMode] = useState<"logistic" | "lorenz">("logistic");
  const [r, setR] = useState(3.75);
  const [rho, setRho] = useState(28.0);

  const [tutorTopic, setTutorTopic] = useState("Differential Equations, Chaos & Complex Systems");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getDiffEqCurriculum(), cogworksApi.getLabProgress("diffeq")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.diffeq?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `diffeq-tab-${activeTab}`,
      factoryId: "diffeq",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: DiffEqLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.preset !== undefined) setPhasePreset(action.preset);
      if (action.dampingC !== undefined) setDampingC(action.dampingC);
      if (action.stiffnessK !== undefined) setStiffnessK(action.stiffnessK);
      if (action.coupledMode !== undefined) setCoupledMode(action.coupledMode);
      if (action.beta !== undefined) setBeta(action.beta);
      if (action.gamma !== undefined) setGamma(action.gamma);
      if (action.vaccinationPct !== undefined) setVaccinationPct(action.vaccinationPct);
      if (action.chaosMode !== undefined) setChaosMode(action.chaosMode);
      if (action.r !== undefined) setR(action.r);
      if (action.rho !== undefined) setRho(action.rho);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = DIFFEQ_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as DiffEqLabAction);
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
      setActiveTab(demo.tab as DiffEqTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as DiffEqTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as DiffEqTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as DiffEqTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "phase-lab" as DiffEqTab, label: "Phase Portraits", icon: <ChartSpline className="h-4 w-4" />, tagline: "Vector fields & Trace-Det plane", badge: "Play · 2D ODE" },
    { id: "coupled-lab" as DiffEqTab, label: "SIR & Predator-Prey", icon: <Activity className="h-4 w-4" />, tagline: "R₀ herd immunity & Volterra", badge: "Play · Coupled" },
    { id: "chaos-lab" as DiffEqTab, label: "Bifurcations & Chaos", icon: <Flame className="h-4 w-4" />, tagline: "Feigenbaum tree & Lorenz 3D", badge: "Play · Chaos" },
    { id: "drills" as DiffEqTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as DiffEqTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.diffeq?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("diffeq", activeTab);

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
        id: "ode_systems",
        label: `ODE Systems (${curriculum.ode_systems.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.ode_systems.map((o) => (
              <div key={o.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="flex justify-between font-bold text-white"><span>{o.name}</span><span className="text-[11px] text-orange-300">{o.domain}</span></div>
                <div className="font-mono text-[11px] text-cyan-300">{o.equation}</div>
                <div className="text-slate-300">{o.signature}</div>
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
        id: "thinkers",
        label: `Thinkers (${curriculum.thinkers.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.thinkers.map((th) => (
              <div key={th.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="flex justify-between font-bold text-white"><span>{th.name}</span><span className="text-[11px] text-orange-300">{th.era}</span></div>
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
                <div className="text-[11px] text-orange-300">{bk.author} · {bk.category}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={DIFFEQ_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as DiffEqLabAction)} onClose={() => setActiveDemoId(null)} />}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Differential Equations, Chaos &amp; Complex Systems...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Mathematics · Dynamical Systems, Bifurcations & Chaos"
                headline="See Vector Fields Flow, Flatten Epidemic Waves & Enter the Lorenz Butterfly"
                description="Turn calculus into time-evolving reality: classify springs and circuits on the Trace-Determinant plane, derive herd immunity 1 − 1/R₀, explore Volterra's paradox, and see deterministic chaos explode past r = 3.57."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Sweep the Trace-Determinant Phase Plane", subtitle: "Watch spirals turn critically damped or flip into unstable saddles", highlight: true, onClick: () => setActiveTab("phase-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "phase-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="diffeq" factoryName={factory.name} factoryAccent={accent} chapters={DIFFEQ_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="diffeq" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "phase-lab" && <PhasePortraitLab initialPreset={phasePreset} initialC={dampingC} initialK={stiffnessK} />}
            {activeTab === "coupled-lab" && <CoupledSystemsLab initialMode={coupledMode} initialBeta={beta} initialGamma={gamma} initialVax={vaccinationPct} />}
            {activeTab === "chaos-lab" && <ChaosAttractorLab initialMode={chaosMode} initialR={r} initialRho={rho} />}
            {activeTab === "drills" && <LorePracticeTab factoryId="diffeq" accentColor={accent} quizTitle="Dynamical Systems & Chaos Diagnostics" rubricTitle="Open-Ended Dynamics & Bifurcation Grader" rubricPlaceholder="Explain Trace-Determinant eigenvalues, derive SIR Herd Immunity 1 - 1/R0, or contrast chaos vs stochastic noise..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="diffeq" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter eigenvalues, saddles, SIR, bifurcations & chaos..." tutorContextKey="diffeq-atlas" tutorTopic={tutorTopic} tutorContext="Differential Equations, Phase Portraits, Trace-Determinant Plane, SIR Herd Immunity, Lotka-Volterra Cycles, Hysteresis, Feigenbaum Chaos & Lorenz Attractor" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
