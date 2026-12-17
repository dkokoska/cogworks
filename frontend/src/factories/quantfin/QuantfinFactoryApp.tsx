import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, ChartCandlestick, Compass, Layers, Map, Sigma, TrendingUp } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, QUANTFIN_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, QuantfinCurriculum, QuantfinLabAction } from "../../core/types";
import { QUANTFIN_CODEX_CHAPTERS } from "./codexData";
import { BlackScholesLab } from "./components/BlackScholesLab";
import { DcfStatementsLab } from "./components/DcfStatementsLab";
import { MarkowitzPortfolioLab } from "./components/MarkowitzPortfolioLab";

type QuantfinTab = "overview" | "codex" | "labs" | "dcf-lab" | "options-lab" | "portfolio-lab" | "drills" | "atlas";
const VALID_TABS: QuantfinTab[] = ["overview", "codex", "labs", "dcf-lab", "options-lab", "portfolio-lab", "drills", "atlas"];
const TAB_LABELS: Record<QuantfinTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "dcf-lab": "3-Statement DCF",
  "options-lab": "Black–Scholes Greeks",
  "portfolio-lab": "Markowitz Frontier",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, QuantfinTab> = {
  "qf1-statements": "dcf-lab",
  "qf2-tvm-dcf": "dcf-lab",
  "qf3-capm-wacc": "portfolio-lab",
  "qf4-options-bs": "options-lab",
  "qf5-portfolio-risk": "portfolio-lab",
  "qf6-credit-macros": "options-lab",
};

export function QuantfinFactoryApp({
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
  const accent = factory.accent_color || "#10b981";
  const [curriculum, setCurriculum] = useState<QuantfinCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<QuantfinTab>({
    factoryId: "quantfin",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "quantfin" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("formulas");
  const [tutorTopic, setTutorTopic] = useState("Quantitative Finance & Accounting Mechanics");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [growthPct, setGrowthPct] = useState(12);
  const [waccPct, setWaccPct] = useState(9.5);
  const [spot, setSpot] = useState(100);
  const [strike, setStrike] = useState(100);
  const [volPct, setVolPct] = useState(25);
  const [corr, setCorr] = useState(0);
  const [weightA, setWeightA] = useState(0.5);

  useEffect(() => {
    Promise.all([cogworksApi.getQuantfinCurriculum(), cogworksApi.getLabProgress("quantfin")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.quantfin?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `quantfin-tab-${activeTab}`,
      factoryId: "quantfin",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, QUANTFIN_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = QUANTFIN_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as QuantfinTab)) setActiveTab(tab as QuantfinTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: QuantfinLabAction & { labId?: string; codexUnitId?: string }) => {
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
      if (action.growthPct !== undefined) setGrowthPct(action.growthPct);
      if (action.waccPct !== undefined) setWaccPct(action.waccPct);
      if (action.spot !== undefined) setSpot(action.spot);
      if (action.strike !== undefined) setStrike(action.strike);
      if (action.volPct !== undefined) setVolPct(action.volPct);
      if (action.corr !== undefined) setCorr(action.corr);
      if (action.weightA !== undefined) setWeightA(action.weightA);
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
      setActiveTab(demo.tab as QuantfinTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as QuantfinTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as QuantfinTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as QuantfinTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "dcf-lab" as QuantfinTab, label: "3-Statement DCF", icon: <ChartCandlestick className="h-4 w-4" />, tagline: "Cash bridge & EV", badge: "Play · Valuation" },
    { id: "options-lab" as QuantfinTab, label: "Black–Scholes Greeks", icon: <Sigma className="h-4 w-4" />, tagline: "Delta, Vega & Theta", badge: "Play · Convexity" },
    { id: "portfolio-lab" as QuantfinTab, label: "Markowitz Frontier", icon: <TrendingUp className="h-4 w-4" />, tagline: "Covariance & Sharpe", badge: "Play · Risk" },
    { id: "drills" as QuantfinTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as QuantfinTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.quantfin?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("quantfin", activeTab);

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
        id: "formulas",
        label: `Core Equations (${curriculum.formulas.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.formulas.map((f) => (
              <div key={f.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{f.name}</div>
                <div className="font-mono text-[11px] text-emerald-300">{f.value}</div>
                <div className="text-slate-300">{f.meaning}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "paradoxes",
        label: `Financial Paradoxes (${curriculum.paradoxes.length})`,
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
                <div className="flex justify-between font-bold text-white"><span>{pi.name}</span><span className="text-[11px] text-emerald-300">{pi.era}</span></div>
                <div className="text-[11px] text-sky-300">{pi.tradition}</div>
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
                <div className="text-[11px] text-emerald-300">{bk.author} · {bk.category}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={QUANTFIN_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as QuantfinLabAction)} onClose={() => setActiveDemoId(null)} />
        )}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Quantitative Finance &amp; Accounting Mechanics...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Forge · Applied Craft · 3-Statement Cash Flows, Option Convexity & Risk Geometry"
                headline="Bridge GAAP Profits to Free Cash Flow, Hedge Black–Scholes Greeks & Solve the Frontier"
                description="Turn accounting identities, WACC rate shocks, stochastic option replication, and Markowitz portfolio diversification into living intuition."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Run Live 3-Statement DCF Waterfall", subtitle: "Shock WACC & Growth to watch Enterprise Value & Share Price respond", highlight: true, onClick: () => setActiveTab("dcf-lab") },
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
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "dcf-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="quantfin" factoryName={factory.name} factoryAccent={accent} chapters={QUANTFIN_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="quantfin" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "dcf-lab" && <DcfStatementsLab initialGrowth={growthPct} initialWacc={waccPct} />}
            {activeTab === "options-lab" && <BlackScholesLab initialSpot={spot} initialStrike={strike} initialVol={volPct} />}
            {activeTab === "portfolio-lab" && <MarkowitzPortfolioLab initialCorr={corr} initialWeightA={weightA} />}
            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="quantfin"
                accentColor={accent}
                quizTitle="Quantitative Finance & Accounting Diagnostics"
                rubricTitle="Open-Ended Valuation & Risk Grader"
                rubricPlaceholder="Explain why CapEx leaves Net Income untouched Day 1, why Vega > 0 for Puts, or why ρ < 1 saves variance..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="quantfin" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter WACC, Enterprise Value, Delta, Convexity, Sharpe..." tutorContextKey="quantfin-atlas" tutorTopic={tutorTopic} tutorContext="Quantitative Finance & Accounting Mechanics: 3-Statement Cash Bridges, WACC & Terminal Value, CAPM Beta, Black–Scholes Option Greeks, Markowitz Efficient Frontier & Merton Credit" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
