import { useCallback, useEffect, useMemo, useState } from "react";
import { Anchor, BookMarked, BookOpen, Compass, Layers, Map, ShieldAlert, TrendingDown } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GEOPOLITICS_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, GeopoliticsCurriculum, GeopoliticsLabAction } from "../../core/types";
import { GEOPOLITICS_CODEX_CHAPTERS } from "./codexData";
import { ChokepointTradeLab } from "./components/ChokepointTradeLab";
import { DeterrenceStabilityLab } from "./components/DeterrenceStabilityLab";
import { ImperialOverstretchLab } from "./components/ImperialOverstretchLab";

type GeoTab = "overview" | "codex" | "labs" | "trade-lab" | "empire-lab" | "deterrence-lab" | "drills" | "atlas";
const VALID_TABS: GeoTab[] = ["overview", "codex", "labs", "trade-lab", "empire-lab", "deterrence-lab", "drills", "atlas"];
const TAB_LABELS: Record<GeoTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "trade-lab": "Chokepoints & Trade",
  "empire-lab": "Imperial Overstretch",
  "deterrence-lab": "Deterrence & Traps",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, GeoTab> = {
  "geo1-chokepoints": "trade-lab",
  "geo2-trade": "trade-lab",
  "geo3-empires": "empire-lab",
  "geo4-alliances": "deterrence-lab",
  "geo5-deterrence": "deterrence-lab",
  "geo6-supply": "trade-lab",
};

export function GeopoliticsFactoryApp({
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
  const accent = factory.accent_color || "#fb923c";
  const [curriculum, setCurriculum] = useState<GeopoliticsCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<GeoTab>({
    factoryId: "geopolitics",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "geopolitics" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("chokepoints");
  const [blockedPoints, setBlockedPoints] = useState<string[]>([]);
  const [tariffPct, setTariffPct] = useState(5);
  const [empirePreset, setEmpirePreset] = useState<{ radius_scale: number; tax_rate_pct: number; frontier_threat: number } | undefined>(undefined);
  const [deterrencePreset, setDeterrencePreset] = useState<"1914" | "1962" | "balanced">("balanced");
  const [tutorTopic, setTutorTopic] = useState("History of Systems, Trade & Geopolitics");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getGeopoliticsCurriculum(), cogworksApi.getLabProgress("geopolitics")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.geopolitics?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `geopolitics-tab-${activeTab}`,
      factoryId: "geopolitics",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: GeopoliticsLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.blockedPoints) setBlockedPoints(action.blockedPoints);
      if (action.tariffPct !== undefined) setTariffPct(action.tariffPct);
      if (action.empirePreset) setEmpirePreset(action.empirePreset);
      if (action.deterrencePreset) setDeterrencePreset(action.deterrencePreset);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = GEOPOLITICS_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as GeopoliticsLabAction);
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
      setActiveTab(demo.tab as GeoTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as GeoTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as GeoTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as GeoTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "trade-lab" as GeoTab, label: "Chokepoints & Trade", icon: <Anchor className="h-4 w-4" />, tagline: "Close Suez/Malacca & track freight detours", badge: "Play · Straits" },
    { id: "empire-lab" as GeoTab, label: "Imperial Overstretch", icon: <TrendingDown className="h-4 w-4" />, tagline: "Watch logistics outrun core taxes", badge: "Play · Curve" },
    { id: "deterrence-lab" as GeoTab, label: "Deterrence & Traps", icon: <ShieldAlert className="h-4 w-4" />, tagline: "1914 vs 1962 Security Dilemma", badge: "Play · Crisis" },
    { id: "drills" as GeoTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as GeoTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.geopolitics?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("geopolitics", activeTab);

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
        id: "chokepoints",
        label: "Maritime Chokepoints",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.chokepoints.map((c) => (
              <div key={c.strait} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-bold text-white"><span>{c.strait}</span><span className="font-mono text-orange-300">{c.share}</span></div>
                <div className="mt-0.5 text-slate-400">Reroute: {c.detour}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "cycles",
        label: "Historical Cycles",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.cycles.map((cy) => (
              <div key={cy.era} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{cy.era}</div>
                <div className="mt-0.5 text-amber-200">{cy.trigger}</div>
                <div className="mt-0.5 text-slate-400">Lesson: {cy.lesson}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "strategy",
        label: "Stability Levers",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.strategy.map((st) => (
              <div key={st.lever} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{st.lever}</div>
                <div className="mt-0.5 text-cyan-200">{st.role}</div>
                <div className="mt-0.5 text-slate-400">Cost: {st.cost}</div>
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

        {tourActive && (
          <GuidedTour stepIndex={tourIndex} steps={GEOPOLITICS_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as GeopoliticsLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading History of Systems, Trade &amp; Geopolitics...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Core Ideas & Culture · Logistics, Power & Alliances"
                headline="Trace Global Trade Chokepoints, Imperial Overstretch Cliffs & Deterrence Math"
                description="Examine history not as random dates, but as recurring systems constraints: sea freight bottlenecks, frontier logistics curves, and crisis signaling."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Close Suez & Malacca Live in Trade Lab", subtitle: "Watch Cape detours and global supply resilience respond instantly", highlight: true, onClick: () => setActiveTab("trade-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "trade-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="geopolitics" factoryName={factory.name} factoryAccent={accent} chapters={GEOPOLITICS_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="geopolitics" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "trade-lab" && <ChokepointTradeLab initialBlocked={blockedPoints} initialTariff={tariffPct} />}
            {activeTab === "empire-lab" && <ImperialOverstretchLab initialPreset={empirePreset} />}
            {activeTab === "deterrence-lab" && <DeterrenceStabilityLab initialPreset={deterrencePreset} />}
            {activeTab === "drills" && <LorePracticeTab factoryId="geopolitics" accentColor={accent} quizTitle="Systems History & Geopolitics Diagnostics" rubricTitle="Open-Ended Systems Strategy Grader" rubricPlaceholder="Analyze Suez reroutes, Paul Kennedy's Overstretch curve, or 1962 vs 1914 signaling..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="geopolitics" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter geopolitics & systems terms..." tutorContextKey="geopolitics-atlas" tutorTopic={tutorTopic} tutorContext="Maritime Chokepoints, Comparative Advantage, Imperial Overstretch, Alliance Cascades, Security Dilemma & Semiconductor Supply" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
