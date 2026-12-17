import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Compass, Gavel, Landmark, Layers, Map, Scale } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, LAWHIST_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, LawhistCurriculum, LawhistLabAction } from "../../core/types";
import { LAWHIST_CODEX_CHAPTERS } from "./codexData";
import { ConstitutionalChecksLab } from "./components/ConstitutionalChecksLab";
import { InstitutionsCoaseLab } from "./components/InstitutionsCoaseLab";
import { VotingParadoxLab } from "./components/VotingParadoxLab";

type LawhistTab = "overview" | "codex" | "labs" | "voting-lab" | "checks-lab" | "institutions-lab" | "drills" | "atlas";
const VALID_TABS: LawhistTab[] = ["overview", "codex", "labs", "voting-lab", "checks-lab", "institutions-lab", "drills", "atlas"];
const TAB_LABELS: Record<LawhistTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "voting-lab": "Voting & Arrow",
  "checks-lab": "Constitutional Checks",
  "institutions-lab": "Coase & Institutions",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, LawhistTab> = {
  "lh1-ruleoflaw": "checks-lab",
  "lh2-constitutions": "checks-lab",
  "lh3-voting": "voting-lab",
  "lh4-law-econ": "institutions-lab",
  "lh5-institutions": "institutions-lab",
  "lh6-intl-law": "checks-lab",
};

export function LawhistFactoryApp({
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
  const accent = factory.accent_color || "#f43f5e";
  const [curriculum, setCurriculum] = useState<LawhistCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<LawhistTab>({
    factoryId: "lawhist",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "lawhist" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("codes");

  const [votingPreset, setVotingPreset] = useState("spoiler_effect");
  const [systemType, setSystemType] = useState<"presidential" | "parliamentary" | "autocracy">("presidential");
  const [billType, setBillType] = useState<"ordinary_budget" | "rights_curtailment" | "court_packing" | "emergency_tax">("rights_curtailment");
  const [bicameral, setBicameral] = useState(true);
  const [judiciary, setJudiciary] = useState(true);
  const [instMode, setInstMode] = useState<"coase" | "institutions">("coase");
  const [txCost, setTxCost] = useState(0);
  const [entitlement, setEntitlement] = useState<"polluter_right" | "victim_right">("polluter_right");
  const [propSec, setPropSec] = useState(0.85);
  const [broadAcc, setBroadAcc] = useState(0.85);
  const [eliteExt, setEliteExt] = useState(0.15);

  const [tutorTopic, setTutorTopic] = useState("World History, Law & Institutions");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getLawhistCurriculum(), cogworksApi.getLabProgress("lawhist")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.lawhist?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `lawhist-tab-${activeTab}`,
      factoryId: "lawhist",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: LawhistLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.preset !== undefined) setVotingPreset(action.preset);
      if (action.systemType !== undefined) setSystemType(action.systemType);
      if (action.billType !== undefined) setBillType(action.billType);
      if (action.bicameral !== undefined) setBicameral(action.bicameral);
      if (action.judiciary !== undefined) setJudiciary(action.judiciary);
      if (action.mode !== undefined) setInstMode(action.mode);
      if (action.txCost !== undefined) setTxCost(action.txCost);
      if (action.entitlement !== undefined) setEntitlement(action.entitlement);
      if (action.propSec !== undefined) setPropSec(action.propSec);
      if (action.broadAcc !== undefined) setBroadAcc(action.broadAcc);
      if (action.eliteExt !== undefined) setEliteExt(action.eliteExt);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = LAWHIST_TOUR_STEPS[idx];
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
      setActiveTab(demo.tab as LawhistTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as LawhistTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as LawhistTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as LawhistTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "voting-lab" as LawhistTab, label: "Voting & Arrow", icon: <Scale className="h-4 w-4" />, tagline: "Condorcet & Spoilers", badge: "Play · Choice" },
    { id: "checks-lab" as LawhistTab, label: "Constitutional Checks", icon: <Gavel className="h-4 w-4" />, tagline: "Veto gates & courts", badge: "Play · Law" },
    { id: "institutions-lab" as LawhistTab, label: "Coase & Institutions", icon: <Landmark className="h-4 w-4" />, tagline: "Tx cost & 100-yr GDP", badge: "Play · History" },
    { id: "drills" as LawhistTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as LawhistTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.lawhist?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("lawhist", activeTab);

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
        id: "codes",
        label: `Landmark Codes (${curriculum.codes.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.codes.map((cd) => (
              <div key={cd.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{cd.name}</div>
                <div className="font-mono text-[11px] text-rose-300">{cd.value}</div>
                <div className="text-slate-300">{cd.meaning}</div>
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
                <div className="flex justify-between font-bold text-white"><span>{pi.name}</span><span className="text-[11px] text-rose-300">{pi.era}</span></div>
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
                <div className="text-[11px] text-rose-300">{bk.author} · {bk.category}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={LAWHIST_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as LawhistLabAction)} onClose={() => setActiveDemoId(null)} />}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading World History, Law &amp; Institutions...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Society & Arts · Rule of Law, Democratic Social Choice & Prosperity"
                headline="Expose Condorcet Voting Cycles, Test Constitutional Veto Gates & Prove Coase Bargaining"
                description="Turn institutional history into testable mechanics: run ballots across 4 electoral systems, watch courts strike down rights abuses & see how inclusive property rules compound across centuries."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Trigger Condorcet Paradox & Spoiler Splits", subtitle: "Compare Plurality, IRV, Borda & Pairwise Condorcet live", highlight: true, onClick: () => setActiveTab("voting-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "voting-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="lawhist" factoryName={factory.name} factoryAccent={accent} chapters={LAWHIST_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="lawhist" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "voting-lab" && <VotingParadoxLab initialPreset={votingPreset} />}
            {activeTab === "checks-lab" && <ConstitutionalChecksLab initialSystem={systemType} initialBill={billType} initialBicameral={bicameral} initialJudiciary={judiciary} />}
            {activeTab === "institutions-lab" && <InstitutionsCoaseLab initialMode={instMode} initialTxCost={txCost} initialEntitlement={entitlement} initialPropSec={propSec} initialBroadAcc={broadAcc} initialEliteExt={eliteExt} />}
            {activeTab === "drills" && <LorePracticeTab factoryId="lawhist" accentColor={accent} quizTitle="World History, Law & Institutions Diagnostics" rubricTitle="Open-Ended Constitutional, Voting & Coase Grader" rubricPlaceholder="Explain Arrow's Impossibility Theorem, Coase transaction costs, Madisonian veto players, or Inclusive vs Extractive growth..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="lawhist" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter Rule of Law, Condorcet Winner, Arrow's Theorem, Coase & Jus Cogens..." tutorContextKey="lawhist-atlas" tutorTopic={tutorTopic} tutorContext="World History, Law & Institutions: Rule of Law, Magna Carta, Separation of Powers, Marbury Judicial Review, Condorcet/Arrow Social Choice, Coase Theorem & Inclusive vs Extractive Institutions" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
