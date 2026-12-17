import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookMarked,
  BookOpen,
  Compass,
  GitBranch,
  Layers,
  Map,
  TrendingUp,
  Workflow,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, SYSTHINK_TOUR_STEPS } from "../../core/components/GuidedTour";
import { LoreCodexTab } from "../../core/components/LoreCodexTab";
import { LoreTabBar } from "../../core/components/LoreTabBar";
import { ToyShowMeOverlay } from "../../core/components/ToyShowMeOverlay";
import { LoreAtlasCoachTab } from "../../core/components/lore/LoreAtlasCoachTab";
import { LoreExploreMapTab } from "../../core/components/lore/LoreExploreMapTab";
import { LoreGuidedLabsTab } from "../../core/components/lore/LoreGuidedLabsTab";
import { LorePracticeTab } from "../../core/components/lore/LorePracticeTab";
import { LORE_FACTORY_CURIOSITY, recordDiscovery } from "../../core/loreCuriosity";
import { useFactoryTab } from "../../core/navigation";
import { consumePendingSysthinkRipple } from "../../core/thinkingHandoffs";
import { getDemoForTab, TOY_DEMOS } from "../../core/toyDemos";
import type { FactoryInfo, SysthinkCurriculum, SysthinkLabAction } from "../../core/types";
import { SYSTHINK_CODEX_CHAPTERS } from "./codexData";
import { CausalArchetypeLab } from "./components/CausalArchetypeLab";
import { LeveragePointsLab } from "./components/LeveragePointsLab";
import { RippleMapperLab } from "./components/RippleMapperLab";
import { StocksFlowsLab } from "./components/StocksFlowsLab";

type SysthinkTab =
  | "overview"
  | "codex"
  | "labs"
  | "stocks-lab"
  | "archetype-lab"
  | "leverage-lab"
  | "ripples-lab"
  | "drills"
  | "atlas";

const VALID_TABS: SysthinkTab[] = [
  "overview",
  "codex",
  "labs",
  "stocks-lab",
  "archetype-lab",
  "leverage-lab",
  "ripples-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<SysthinkTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "stocks-lab": "Stocks & Delays",
  "archetype-lab": "Loops & Archetypes",
  "leverage-lab": "12 Leverage Points",
  "ripples-lab": "Ripple Mapper",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, SysthinkTab> = {
  "st1-stocks": "stocks-lab",
  "st2-loops": "archetype-lab",
  "st3-archetypes": "archetype-lab",
  "st4-leverage": "leverage-lab",
  "st5-ripples": "ripples-lab",
  "st6-models": "ripples-lab",
};

export function SysthinkFactoryApp({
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
  const accent = factory.accent_color || "#14b8a6";
  const [curriculum, setCurriculum] = useState<SysthinkCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<SysthinkTab>({
    factoryId: "systhink",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "systhink" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("laws");
  const [tutorTopic, setTutorTopic] = useState("Systems Thinking & Mental Models");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [stocksPreset, setStocksPreset] = useState<
    "supply_bullwhip" | "tech_debt" | "sleep_burnout" | "fishery_commons"
  >("supply_bullwhip");
  const [archetypeKind, setArchetypeKind] = useState<
    "shifting_burden" | "limits_growth" | "tragedy_commons" | "cobra_effect"
  >("shifting_burden");
  const [archetypeMode, setArchetypeMode] = useState<"presets" | "builder">("presets");
  const [leverageScenario, setLeverageScenario] = useState("product_team");
  const [leverageLevel, setLeverageLevel] = useState(12);
  const [rippleScenario, setRippleScenario] = useState("cobra_bounty");
  const [pendingRippleAction, setPendingRippleAction] = useState<string | undefined>(undefined);
  const [pendingRippleDomain, setPendingRippleDomain] = useState<string | undefined>(undefined);

  useEffect(() => {
    const incomingRipple = consumePendingSysthinkRipple();
    if (incomingRipple) {
      setPendingRippleAction(incomingRipple.action);
      setPendingRippleDomain(incomingRipple.domain);
      setActiveTab("ripples-lab");
    }
    Promise.all([cogworksApi.getSysthinkCurriculum(), cogworksApi.getLabProgress("systhink")]).then(
      ([curr, labRes]) => {
        setCurriculum(curr);
        setActiveLabId(curr.labs[0]?.id || "");
        setCompletedSteps(labRes.completed_steps || {});
      }
    );
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.systhink?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `systhink-tab-${activeTab}`,
      factoryId: "systhink",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, SYSTHINK_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = SYSTHINK_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as SysthinkTab)) setActiveTab(tab as SysthinkTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: SysthinkLabAction) => {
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
      if (action.preset !== undefined) setStocksPreset(action.preset);
      if (action.archetype !== undefined) {
        setArchetypeKind(action.archetype);
        setArchetypeMode("presets");
      }
      if (action.mode !== undefined) setArchetypeMode(action.mode);
      if (action.scenario !== undefined) {
        if (action.tab === "ripples-lab") {
          setPendingRippleAction(undefined);
          setRippleScenario(action.scenario);
        } else {
          setLeverageScenario(action.scenario);
        }
      }
      if (action.level !== undefined) setLeverageLevel(action.level);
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
      setActiveTab(demo.tab as SysthinkTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as SysthinkTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as SysthinkTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as SysthinkTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "stocks-lab" as SysthinkTab, label: "Stocks & Delays", icon: <Activity className="h-4 w-4" />, tagline: "Bullwhip swings", badge: "Play · Bathtubs" },
    { id: "archetype-lab" as SysthinkTab, label: "Loops & Archetypes", icon: <Workflow className="h-4 w-4" />, tagline: "4 traps + builder", badge: "Play · CLD" },
    { id: "leverage-lab" as SysthinkTab, label: "12 Leverage Points", icon: <TrendingUp className="h-4 w-4" />, tagline: "Meadows ladder", badge: "Play · Levers" },
    { id: "ripples-lab" as SysthinkTab, label: "Ripple Mapper", icon: <GitBranch className="h-4 w-4" />, tagline: "2nd/3rd-order", badge: "Play · Ripples" },
    { id: "drills" as SysthinkTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as SysthinkTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.systhink?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("systhink", activeTab);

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
        id: "laws",
        label: `Systems Laws (${curriculum.laws.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.laws.map((r) => (
              <div key={r.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{r.name}</div>
                <div className="font-mono text-[11px] text-teal-300">{r.formula}</div>
                <div className="text-slate-300">{r.meaning}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "paradoxes",
        label: `Systemic Paradoxes (${curriculum.paradoxes.length})`,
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
                <div className="flex justify-between font-bold text-white"><span>{pi.name}</span><span className="text-[11px] text-teal-300">{pi.era}</span></div>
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
                <div className="text-[11px] text-teal-300">{bk.author} · {bk.category}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={SYSTHINK_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as SysthinkLabAction)} onClose={() => setActiveDemoId(null)} />
        )}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Systems Thinking &amp; Mental Models...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Lore · Core Ideas · Stocks, Loops, Leverage Points & Second-Order Thinking"
                headline="See Whole Feedback Loops Instead of Isolated Snapshots"
                description="Expose delay-driven bullwhips, diagnose Shifting the Burden & Commons traps or build custom causal loops, climb Meadows' 12 Leverage Points, and stress-test 2nd/3rd-order ripples across CogWorks."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Run Stocks & Bullwhip Simulator", subtitle: "Watch delayed perception destabilize inventory, tech debt & sleep", highlight: true, onClick: () => setActiveTab("stocks-lab") },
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
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "stocks-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="systhink" factoryName={factory.name} factoryAccent={accent} chapters={SYSTHINK_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="systhink" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "stocks-lab" && <StocksFlowsLab initialPreset={stocksPreset} />}
            {activeTab === "archetype-lab" && <CausalArchetypeLab initialArchetype={archetypeKind} initialMode={archetypeMode} />}
            {activeTab === "leverage-lab" && <LeveragePointsLab initialScenario={leverageScenario} initialLevel={leverageLevel} />}
            {activeTab === "ripples-lab" && <RippleMapperLab initialScenario={rippleScenario} pendingCustomAction={pendingRippleAction} pendingCustomDomain={pendingRippleDomain} />}
            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="systhink"
                accentColor={accent}
                quizTitle="Systems Thinking & Mental Models Diagnostics"
                rubricTitle="Open-Ended Loops, Leverage & Ripple Grader"
                rubricPlaceholder="Explain why delays create bullwhips, how to break Shifting the Burden, or predict 2nd/3rd-order Goodhart gaming..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="systhink" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter Stock, Flow, Bullwhip, Goodhart, Chesterton's Fence, Ashby..." tutorContextKey="systhink-atlas" tutorTopic={tutorTopic} tutorContext="Systems Thinking & Mental Models: Stocks & Delays, Reinforcing vs Balancing Loops, System Archetypes, Meadows' 12 Leverage Points, Second/Third-Order Consequences & Requisite Variety" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
