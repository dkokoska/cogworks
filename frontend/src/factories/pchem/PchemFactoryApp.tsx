import { useCallback, useEffect, useMemo, useState } from "react";
import { Atom, BookMarked, BookOpen, Compass, Flame, GitMerge, Layers, Map } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, PCHEM_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, PchemCurriculum, PchemLabAction } from "../../core/types";
import { PCHEM_CODEX_CHAPTERS } from "./codexData";
import { PhaseDynamicsLab } from "./components/PhaseDynamicsLab";
import { QuantumMoLab } from "./components/QuantumMoLab";
import { StatMechLab } from "./components/StatMechLab";

type PchemTab =
  | "overview"
  | "codex"
  | "labs"
  | "statmech-lab"
  | "quantum-mo-lab"
  | "phase-kinetics-lab"
  | "drills"
  | "atlas";

const VALID_TABS: PchemTab[] = [
  "overview",
  "codex",
  "labs",
  "statmech-lab",
  "quantum-mo-lab",
  "phase-kinetics-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<PchemTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "statmech-lab": "Stat Mech & Eyring",
  "quantum-mo-lab": "Hückel MOs & Morse",
  "phase-kinetics-lab": "Phase & Marcus",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, PchemTab> = {
  "u1-thermo-potentials": "statmech-lab",
  "u2-phase-equilibria": "phase-kinetics-lab",
  "u3-stat-mech": "statmech-lab",
  "u4-quantum-mo": "quantum-mo-lab",
  "u5-spectroscopy": "quantum-mo-lab",
  "u6-kinetics-dynamics": "phase-kinetics-lab",
};

export function PchemFactoryApp({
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
  const [curriculum, setCurriculum] = useState<PchemCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<PchemTab>({
    factoryId: "pchem",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "pchem" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("equations");
  const [tutorTopic, setTutorTopic] = useState("Physical Chemistry: Stat Mech, Quantum MOs & Dynamics");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [moleculeId, setMoleculeId] = useState("n2");
  const [tempK, setTempK] = useState(300);
  const [quantumMode, setQuantumMode] = useState<"huckel" | "morse">("huckel");
  const [systemId, setSystemId] = useState("benzene");
  const [phaseMode, setPhaseMode] = useState<"phase" | "marcus">("phase");
  const [phaseSystem, setPhaseSystem] = useState("eutectic_sn_pb");

  useEffect(() => {
    Promise.all([cogworksApi.getPchemCurriculum(), cogworksApi.getLabProgress("pchem")]).then(
      ([curr, labRes]) => {
        setCurriculum(curr);
        setActiveLabId(curr.labs[0]?.id || "");
        setCompletedSteps(labRes.completed_steps || {});
      }
    );
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.pchem?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `pchem-tab-${activeTab}`,
      factoryId: "pchem",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: PchemLabAction) => {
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
      if (action.moleculeId) setMoleculeId(action.moleculeId);
      if (action.tempK !== undefined) setTempK(action.tempK);
      if (action.quantumMode) setQuantumMode(action.quantumMode);
      if (action.systemId) setSystemId(action.systemId);
      if (action.phaseMode) setPhaseMode(action.phaseMode);
      if (action.phaseSystem) setPhaseSystem(action.phaseSystem);
      if (action.tab && VALID_TABS.includes(action.tab)) setActiveTab(action.tab);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, PCHEM_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = PCHEM_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as PchemTab)) setActiveTab(tab as PchemTab);
    },
    [setActiveTab]
  );

  const handleStartDemo = useCallback(
    (demoId: string) => {
      const demo = TOY_DEMOS[demoId];
      if (!demo) return;
      setActiveTab(demo.tab as PchemTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const handleAskTutor = useCallback(
    (topic: string, prompt: string) => {
      setTutorTopic(topic);
      setPendingPrompt(prompt);
      setActiveTab("atlas");
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as PchemTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as PchemTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as PchemTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "statmech-lab" as PchemTab, label: "Stat Mech & Eyring", icon: <Flame className="h-4 w-4" />, tagline: "Q(T) Freeze-Out + TST", badge: "Play · Stat Mech" },
    { id: "quantum-mo-lab" as PchemTab, label: "Hückel MOs & Morse", icon: <Atom className="h-4 w-4" />, tagline: "Frost Circles + FC", badge: "Play · Quantum" },
    { id: "phase-kinetics-lab" as PchemTab, label: "Phase & Marcus", icon: <GitMerge className="h-4 w-4" />, tagline: "Lever Rule + Inverted", badge: "Play · Dynamics" },
    { id: "drills" as PchemTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as PchemTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.pchem?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("pchem", activeTab);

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
        id: "equations",
        label: `Equations & Traps (${curriculum.equations.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.equations.map((eq) => (
              <div key={eq.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white">{eq.name}</span>
                  <span className="text-[10px] text-orange-300">{eq.section}</span>
                </div>
                <div className="font-mono text-[11px] text-cyan-300">{eq.formula}</div>
                <div className="text-amber-200/90">{eq.trap}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "thinkers",
        label: `Foundational Minds (${curriculum.thinkers.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.thinkers.map((t) => (
              <div key={t.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{t.name}</div>
                <div className="text-[11px] text-orange-300">{t.era}</div>
                <div className="text-slate-300">{t.contribution}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "library",
        label: `PhD Reading List (${curriculum.library.length})`,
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={PCHEM_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as PchemLabAction)} onClose={() => setActiveDemoId(null)} />
        )}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Physical Chemistry Studio...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Lore · Chem & Bio · Stat Mech, Quantum MOs & Phase Dynamics"
                headline="Think Like a Physical Chemist"
                description="Connect single-molecule quantum spectra directly to bulk entropy and quantum Cv freeze-out, solve cyclic vs open-chain Huckel Frost circles, walk binary phase lever-rule tie-lines, and cross into the Marcus Inverted Region."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Sweep N2 & CO2 Quantum Freeze-Out", subtitle: "Watch vibrational Cv collapse below Theta_vib and jump at high T", highlight: true, onClick: () => setActiveTab("statmech-lab") },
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
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "statmech-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="pchem" factoryName={factory.name} factoryAccent={accent} chapters={PCHEM_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="pchem" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "statmech-lab" && <StatMechLab initialMoleculeId={moleculeId} initialTempK={tempK} />}
            {activeTab === "quantum-mo-lab" && <QuantumMoLab initialMode={quantumMode} initialSystemId={systemId} />}
            {activeTab === "phase-kinetics-lab" && <PhaseDynamicsLab initialMode={phaseMode} initialSystemId={phaseSystem} />}
            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="pchem"
                accentColor={accent}
                quizTitle="Physical Chemistry Qual & ACS Diagnostics"
                rubricTitle="Open-Ended Derivations & Qual Committee Grader"
                rubricPlaceholder="Derive Cv freeze-out from q_vib, contrast benzene vs cyclobutadiene on a Frost circle, or explain Marcus Inverted Region crossings..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="pchem" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter Partition Function, Frost Circle, Morse, Franck-Condon, Eyring, Marcus, Lever Rule..." tutorContextKey="pchem-atlas" tutorTopic={tutorTopic} tutorContext="Physical Chemistry: Thermodynamics & Maxwell Relations, Binary Phase Lever Rule, Partition Functions, Huckel pi-MOs, Morse & Franck-Condon Spectroscopy, Eyring TST & Marcus Theory" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
