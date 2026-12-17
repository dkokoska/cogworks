import { useCallback, useEffect, useMemo, useState } from "react";
import { Atom, BookMarked, BookOpen, Compass, Layers, Map, RefreshCw, Shapes } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, INORG_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, InorgCurriculum, InorgLabAction } from "../../core/types";
import { INORG_CODEX_CHAPTERS } from "./codexData";
import { CrystalFieldLab } from "./components/CrystalFieldLab";
import { OrganometallicLab } from "./components/OrganometallicLab";
import { SymmetryLab } from "./components/SymmetryLab";

type InorgTab =
  | "overview"
  | "codex"
  | "labs"
  | "symmetry-lab"
  | "cft-lab"
  | "organomet-lab"
  | "drills"
  | "atlas";

const VALID_TABS: InorgTab[] = [
  "overview",
  "codex",
  "labs",
  "symmetry-lab",
  "cft-lab",
  "organomet-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<InorgTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "symmetry-lab": "Symmetry & CT",
  "cft-lab": "Crystal Field & Spin",
  "organomet-lab": "18e⁻ & Catalysis",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, InorgTab> = {
  "u1-symmetry": "symmetry-lab",
  "u2-hsab-bonding": "cft-lab",
  "u3-cft-lft": "cft-lab",
  "u4-electronic-spec": "cft-lab",
  "u5-organometallics": "organomet-lab",
  "u6-solid-bioinorg": "cft-lab",
};

export function InorgFactoryApp({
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
  const accent = factory.accent_color || "#06b6d4";
  const [curriculum, setCurriculum] = useState<InorgCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<InorgTab>({
    factoryId: "inorg",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "inorg" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("equations");
  const [tutorTopic, setTutorTopic] = useState("Inorganic, Symmetry & Organometallic Chemistry");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [symMolId, setSymMolId] = useState("h2o");
  const [dCount, setDCount] = useState(6);
  const [geometry, setGeometry] = useState<"octahedral" | "tetrahedral" | "square_planar">("octahedral");
  const [ligandId, setLigandId] = useState("cn");
  const [omMode, setOmMode] = useState<"count" | "cycle">("count");
  const [omPreset, setOmPreset] = useState("wilkinson");
  const [cycleId, setCycleId] = useState("suzuki");

  useEffect(() => {
    Promise.all([cogworksApi.getInorgCurriculum(), cogworksApi.getLabProgress("inorg")]).then(
      ([curr, labRes]) => {
        setCurriculum(curr);
        setActiveLabId(curr.labs[0]?.id || "");
        setCompletedSteps(labRes.completed_steps || {});
      }
    );
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.inorg?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `inorg-tab-${activeTab}`,
      factoryId: "inorg",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: InorgLabAction) => {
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
      if (action.symMolId) setSymMolId(action.symMolId);
      if (action.dCount !== undefined) setDCount(action.dCount);
      if (action.geometry) setGeometry(action.geometry);
      if (action.ligandId) setLigandId(action.ligandId);
      if (action.omMode) setOmMode(action.omMode);
      if (action.omPreset) setOmPreset(action.omPreset);
      if (action.cycleId) setCycleId(action.cycleId);
      if (action.tab && VALID_TABS.includes(action.tab)) setActiveTab(action.tab);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, INORG_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = INORG_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as InorgTab)) setActiveTab(tab as InorgTab);
    },
    [setActiveTab]
  );

  const handleStartDemo = useCallback(
    (demoId: string) => {
      const demo = TOY_DEMOS[demoId];
      if (!demo) return;
      setActiveTab(demo.tab as InorgTab);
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
    { id: "overview" as InorgTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as InorgTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as InorgTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "symmetry-lab" as InorgTab, label: "Symmetry & CT", icon: <Shapes className="h-4 w-4" />, tagline: "Point Groups + IR/Raman", badge: "Play · Group" },
    { id: "cft-lab" as InorgTab, label: "Crystal Field & Spin", icon: <Atom className="h-4 w-4" />, tagline: "CFSE + Magnetism + Color", badge: "Play · LFT" },
    { id: "organomet-lab" as InorgTab, label: "18e⁻ & Catalysis", icon: <RefreshCw className="h-4 w-4" />, tagline: "Counter + Cycles", badge: "Play · Cat" },
    { id: "drills" as InorgTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as InorgTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.inorg?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("inorg", activeTab);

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
        label: `Inorganic Rules & Traps (${curriculum.equations.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.equations.map((eq) => (
              <div key={eq.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white">{eq.name}</span>
                  <span className="text-[10px] text-cyan-300">{eq.section}</span>
                </div>
                <div className="font-mono text-[11px] text-emerald-300">{eq.formula}</div>
                <div className="text-amber-200/90">{eq.trap}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "thinkers",
        label: `Key Pioneers (${curriculum.thinkers.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.thinkers.map((t) => (
              <div key={t.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{t.name}</div>
                <div className="text-[11px] text-cyan-300">{t.era}</div>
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
                <div className="text-[11px] text-cyan-300">{bk.author} · {bk.category}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={INORG_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as InorgLabAction)} onClose={() => setActiveDemoId(null)} />
        )}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Inorganic Chemistry Studio...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Lore · Chem & Bio · Group Theory, Ligand Fields & Catalysis"
                headline="Think Like an Inorganic & Organometallic Chemist"
                description="Classify molecular point groups and verify IR/Raman Mutual Exclusion, predict spin crossover, Jahn-Teller distortions and colors along the Spectrochemical Series, and track 18-electron counts through catalytic loops."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Classify Point Groups & Character Tables", subtitle: "Diagnose XeF4 (D4h), NH3 (C3v), SF6 (Oh) & IR/Raman Mutual Exclusion", highlight: true, onClick: () => setActiveTab("symmetry-lab") },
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
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "symmetry-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="inorg" factoryName={factory.name} factoryAccent={accent} chapters={INORG_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="inorg" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "symmetry-lab" && <SymmetryLab initialMoleculeId={symMolId} />}
            {activeTab === "cft-lab" && <CrystalFieldLab initialDCount={dCount} initialGeometry={geometry} initialLigandId={ligandId} />}
            {activeTab === "organomet-lab" && <OrganometallicLab initialMode={omMode} initialPreset={omPreset} initialCycleId={cycleId} />}
            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="inorg"
                accentColor={accent}
                quizTitle="Inorganic Qual & Organometallic Diagnostics"
                rubricTitle="Symmetry, CFT & Catalytic Cycle Grader"
                rubricPlaceholder="Prove C2h vs C2v via Mutual Exclusion, compare [Fe(H2O)6]2+ vs [Fe(CN)6]4-, or walk Suzuki Pd(0)/Pd(II)..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="inorg" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter Point Group, Mutual Exclusion, CFSE, Jahn-Teller, 18-Electron, Suzuki, LMCT..." tutorContextKey="inorg-atlas" tutorTopic={tutorTopic} tutorContext="Inorganic Chemistry: Point Groups & Character Tables, HSAB, Crystal/Ligand Field Theory, Magnetism & Color, 18-Electron Organometallics & Catalytic Cycles" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
