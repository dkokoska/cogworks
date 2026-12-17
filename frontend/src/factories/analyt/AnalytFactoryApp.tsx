import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BarChart3, BookMarked, BookOpen, Compass, Layers, Map, Search } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { ANALYT_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { AnalytCurriculum, AnalytLabAction, FactoryInfo } from "../../core/types";
import { ANALYT_CODEX_CHAPTERS } from "./codexData";
import { ChromatographyLab } from "./components/ChromatographyLab";
import { ElectroCalibLab } from "./components/ElectroCalibLab";
import { SpecElucidationLab } from "./components/SpecElucidationLab";

type AnalytTab =
  | "overview"
  | "codex"
  | "labs"
  | "spec-lab"
  | "chrom-lab"
  | "cv-lab"
  | "drills"
  | "atlas";

const VALID_TABS: AnalytTab[] = [
  "overview",
  "codex",
  "labs",
  "spec-lab",
  "chrom-lab",
  "cv-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<AnalytTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "spec-lab": "2D NMR & HRMS",
  "chrom-lab": "Chromatography",
  "cv-lab": "CV & Calibration",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, AnalytTab> = {
  "u1-error-calib": "cv-lab",
  "u2-2d-nmr": "spec-lab",
  "u3-mass-spec": "spec-lab",
  "u4-chromatography": "chrom-lab",
  "u5-electrochem": "cv-lab",
  "u6-xray-optical": "spec-lab",
};

export function AnalytFactoryApp({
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
  const [curriculum, setCurriculum] = useState<AnalytCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<AnalytTab>({
    factoryId: "analyt",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "analyt" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("equations");
  const [tutorTopic, setTutorTopic] = useState("Analytical Chemistry & Structure Elucidation");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [specMode, setSpecMode] = useState<"unknown" | "hrms">("unknown");
  const [specUnknownId, setSpecUnknownId] = useState("4_bromoacetophenone");
  const [specCounts, setSpecCounts] = useState({ c: 8, h: 7, n: 0, o: 1, cl: 0, br: 1 });
  const [chromCol, setChromCol] = useState("hplc_5um");
  const [chromFlow, setChromFlow] = useState(1.0);
  const [chromAlpha, setChromAlpha] = useState(1.2);
  const [chromK2, setChromK2] = useState(4.0);
  const [cvMode, setCvMode] = useState<"cv" | "calib">("cv");
  const [cvN, setCvN] = useState(1);
  const [cvScanRate, setCvScanRate] = useState(100);
  const [cvK0, setCvK0] = useState(0.05);
  const [cvInjectOutlier, setCvInjectOutlier] = useState(false);

  useEffect(() => {
    Promise.all([cogworksApi.getAnalytCurriculum(), cogworksApi.getLabProgress("analyt")]).then(
      ([curr, labRes]) => {
        setCurriculum(curr);
        setActiveLabId(curr.labs[0]?.id || "");
        setCompletedSteps(labRes.completed_steps || {});
      }
    );
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.analyt?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `analyt-tab-${activeTab}`,
      factoryId: "analyt",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: AnalytLabAction) => {
      if (action.codexUnitId) {
        setCodexUnitId(action.codexUnitId);
        setActiveTab("codex");
        return;
      }
      if (action.specMode) setSpecMode(action.specMode);
      if (action.specUnknownId) setSpecUnknownId(action.specUnknownId);
      if (
        action.specC !== undefined ||
        action.specH !== undefined ||
        action.specCl !== undefined ||
        action.specBr !== undefined
      ) {
        setSpecCounts({
          c: action.specC ?? 6,
          h: action.specH ?? 4,
          n: action.specN ?? 0,
          o: action.specO ?? 0,
          cl: action.specCl ?? 1,
          br: action.specBr ?? 1,
        });
      }
      if (action.chromColumn) setChromCol(action.chromColumn);
      if (action.chromFlow !== undefined) setChromFlow(action.chromFlow);
      if (action.chromAlpha !== undefined) setChromAlpha(action.chromAlpha);
      if (action.chromK2 !== undefined) setChromK2(action.chromK2);
      if (action.cvMode) setCvMode(action.cvMode);
      if (action.cvN !== undefined) setCvN(action.cvN);
      if (action.cvScanRate !== undefined) setCvScanRate(action.cvScanRate);
      if (action.cvK0 !== undefined) setCvK0(action.cvK0);
      if (action.cvInjectOutlier !== undefined) setCvInjectOutlier(action.cvInjectOutlier);
      if (action.tab && VALID_TABS.includes(action.tab)) setActiveTab(action.tab);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, ANALYT_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = ANALYT_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as AnalytTab)) setActiveTab(tab as AnalytTab);
    },
    [setActiveTab]
  );

  const handleStartDemo = useCallback(
    (demoId: string) => {
      const demo = TOY_DEMOS[demoId];
      if (!demo) return;
      setActiveTab(demo.tab as AnalytTab);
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
    { id: "overview" as AnalytTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as AnalytTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as AnalytTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "spec-lab" as AnalytTab, label: "2D NMR & HRMS", icon: <Search className="h-4 w-4" />, tagline: "Unknowns + Isotopes", badge: "Play · Spec" },
    { id: "chrom-lab" as AnalytTab, label: "Chromatography", icon: <BarChart3 className="h-4 w-4" />, tagline: "Van Deemter + Purnell", badge: "Play · HPLC" },
    { id: "cv-lab" as AnalytTab, label: "CV & Calibration", icon: <Activity className="h-4 w-4" />, tagline: "Duck Curve + Grubbs", badge: "Play · Stats" },
    { id: "drills" as AnalytTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as AnalytTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.analyt?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("analyt", activeTab);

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
        label: `Analytical Equations & Traps (${curriculum.equations.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.equations.map((eq) => (
              <div key={eq.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{eq.name}</div>
                <div className="font-mono text-[11px] text-pink-300">{eq.formula}</div>
                <div className="text-amber-200/90">{eq.trap}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "thinkers",
        label: `Instrumental Pioneers (${curriculum.thinkers.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.thinkers.map((t) => (
              <div key={t.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{t.name}</div>
                <div className="text-[11px] text-pink-300">{t.era}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={ANALYT_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as AnalytLabAction)} onClose={() => setActiveDemoId(null)} />
        )}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Analytical Chemistry Studio...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Lore · Chem & Bio · Structure Elucidation & Instrumentation"
                headline="Solve Unknown Molecules & Master Analytical Hardware"
                description="Combine 2D NMR (COSY, HSQC, HMBC, NOESY) with HRMS monoisotopic masses and binomial Cl/Br envelopes, optimize Van Deemter chromatography across HPLC/UHPLC/GC, and inspect Cyclic Voltammetry duck curves alongside OLS LOD & Grubbs statistics."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Solve 2D NMR & HRMS Unknowns", subtitle: "Crack 6 structural puzzles with Cl/Br M+2 bars & guarded RDKit 2D reveals", highlight: true, onClick: () => setActiveTab("spec-lab") },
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
                onOpenLab={(lid) => {
                  setActiveLabId(lid);
                  setActiveTab("labs");
                }}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "spec-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="analyt" factoryName={factory.name} factoryAccent={accent} chapters={ANALYT_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="analyt" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "spec-lab" && (
              <SpecElucidationLab
                initialMode={specMode}
                initialUnknownId={specUnknownId}
                initialC={specCounts.c}
                initialH={specCounts.h}
                initialN={specCounts.n}
                initialO={specCounts.o}
                initialCl={specCounts.cl}
                initialBr={specCounts.br}
              />
            )}
            {activeTab === "chrom-lab" && <ChromatographyLab initialColumn={chromCol} initialFlow={chromFlow} initialAlpha={chromAlpha} initialK2={chromK2} />}
            {activeTab === "cv-lab" && <ElectroCalibLab initialMode={cvMode} initialN={cvN} initialScanRate={cvScanRate} initialK0={cvK0} initialInjectOutlier={cvInjectOutlier} />}
            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="analyt"
                accentColor={accent}
                quizTitle="Analytical Qual & Instrumentation Diagnostics"
                rubricTitle="2D NMR, Separations & Voltammetry Grader"
                rubricPlaceholder="Layout HSQC+HMBC proof for regioisomers, contrast EI vs ESI Nitrogen Rule parity, or diagnose quasi-reversible CV..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="analyt" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter HSQC, HMBC, Nitrogen Rule, Van Deemter, Purnell, Randles-Sevcik, Grubbs, ICP-MS..." tutorContextKey="analyt-atlas" tutorTopic={tutorTopic} tutorContext="Analytical Chemistry: Error Propagation & Grubbs Outliers, 2D NMR (COSY/HSQC/HMBC/NOESY), HRMS & Isotopes, Van Deemter & Purnell Chromatography, Cyclic Voltammetry & X-Ray/ICP-MS" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
