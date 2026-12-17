import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookMarked, BookOpen, Compass, Layers, Map, ShieldCheck, Wallet } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { FINLIT_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, FinlitCurriculum, FinlitLabAction } from "../../core/types";
import { FINLIT_CODEX_CHAPTERS } from "./codexData";
import { EquityScreenerLab } from "./components/EquityScreenerLab";
import { SizingCompoundingLab } from "./components/SizingCompoundingLab";
import { TechnicalFilingsLab } from "./components/TechnicalFilingsLab";

type FinlitTab = "overview" | "codex" | "labs" | "screener-lab" | "technicals-lab" | "sizing-lab" | "drills" | "atlas";
const VALID_TABS: FinlitTab[] = ["overview", "codex", "labs", "screener-lab", "technicals-lab", "sizing-lab", "drills", "atlas"];
const TAB_LABELS: Record<FinlitTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "screener-lab": "Equity Screener",
  "technicals-lab": "Technicals & Filings",
  "sizing-lab": "Sizing & Wealth",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, FinlitTab> = {
  "fl1-wealth": "sizing-lab",
  "fl2-multiples": "screener-lab",
  "fl3-factors": "screener-lab",
  "fl4-technicals": "technicals-lab",
  "fl5-filings": "technicals-lab",
  "fl6-sizing": "sizing-lab",
};

export function FinlitFactoryApp({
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
  const accent = factory.accent_color || "#22c55e";
  const [curriculum, setCurriculum] = useState<FinlitCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<FinlitTab>({
    factoryId: "finlit",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "finlit" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("ratios");
  const [tutorTopic, setTutorTopic] = useState("Financial Literacy, Markets & Equity Analysis");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [preset, setPreset] = useState<"quality_compounder" | "deep_value" | "value_trap" | "hypergrowth_bubble" | "custom">("quality_compounder");
  const [regime, setRegime] = useState<"breakout_accumulation" | "capitulation_reversal" | "dead_cat_trap" | "range_bound">("breakout_accumulation");
  const [sizingMode, setSizingMode] = useState<"sizing" | "compounding">("sizing");

  useEffect(() => {
    Promise.all([cogworksApi.getFinlitCurriculum(), cogworksApi.getLabProgress("finlit")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.finlit?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `finlit-tab-${activeTab}`,
      factoryId: "finlit",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, FINLIT_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = FINLIT_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as FinlitTab)) setActiveTab(tab as FinlitTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: FinlitLabAction) => {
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
      if (action.preset !== undefined) setPreset(action.preset);
      if (action.regime !== undefined) setRegime(action.regime);
      if (action.mode !== undefined) setSizingMode(action.mode);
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
      setActiveTab(demo.tab as FinlitTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as FinlitTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as FinlitTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as FinlitTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "screener-lab" as FinlitTab, label: "Equity Screener", icon: <Wallet className="h-4 w-4" />, tagline: "Value vs Quality traps", badge: "Play · Factors" },
    { id: "technicals-lab" as FinlitTab, label: "Technicals & Filings", icon: <Activity className="h-4 w-4" />, tagline: "OHLCV & SEC Form 4", badge: "Play · Tape" },
    { id: "sizing-lab" as FinlitTab, label: "Sizing & Wealth", icon: <ShieldCheck className="h-4 w-4" />, tagline: "Tranches & fee drag", badge: "Play · Risk" },
    { id: "drills" as FinlitTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as FinlitTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.finlit?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("finlit", activeTab);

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
        id: "ratios",
        label: `Key Ratios & Sizing Rules (${curriculum.ratios.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.ratios.map((r) => (
              <div key={r.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{r.name}</div>
                <div className="font-mono text-[11px] text-emerald-300">{r.value}</div>
                <div className="text-slate-300">{r.meaning}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "paradoxes",
        label: `Market Paradoxes (${curriculum.paradoxes.length})`,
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={FINLIT_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as FinlitLabAction)} onClose={() => setActiveDemoId(null)} />
        )}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Financial Literacy, Markets &amp; Equity Analysis...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Lore · Society & Arts · Practical Markets, Multi-Factor Screening & Capital Preservation"
                headline="Screen ROIC Compounders vs Value Traps, Decode SEC Form 4s & Master Position Sizing"
                description="Build everyday equity analysis intuition bridging personal wealth compounding, valuation multiples, OHLCV support/resistance, EDGAR insider filings & risk budgeting."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Run Multi-Factor Equity Screener", subtitle: "Compare Quality Compounder scores vs 6.5× Value Traps live", highlight: true, onClick: () => setActiveTab("screener-lab") },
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
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "screener-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="finlit" factoryName={factory.name} factoryAccent={accent} chapters={FINLIT_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="finlit" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "screener-lab" && <EquityScreenerLab initialPreset={preset} />}
            {activeTab === "technicals-lab" && <TechnicalFilingsLab initialRegime={regime} />}
            {activeTab === "sizing-lab" && <SizingCompoundingLab initialMode={sizingMode} />}
            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="finlit"
                accentColor={accent}
                quizTitle="Financial Literacy & Equity Analysis Diagnostics"
                rubricTitle="Open-Ended Market & Risk Grader"
                rubricPlaceholder="Explain why low P/E with 4% ROIC is a Value Trap, why 10b5-1 sales differ from Form 4 Cluster Buys, or how stop sizing works..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="finlit" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter ROIC, Value Trap, Form 4, 10b5-1, Drawdown, Expectancy..." tutorContextKey="finlit-atlas" tutorTopic={tutorTopic} tutorContext="Financial Literacy, Markets & Equity Analysis: Tax Wrappers, Fee Drag, PEG & ROIC Valuation, Multi-Factor Screens, OHLCV S/R Tape, SEC Form 4 Filings & Stop-Based Position Sizing" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
