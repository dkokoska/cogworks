import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookMarked, BookOpen, Compass, GitBranch, Layers, Map, ServerCog } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { DISTSYS_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { DistsysCurriculum, DistsysLabAction, FactoryInfo } from "../../core/types";
import { DISTSYS_CODEX_CHAPTERS } from "./codexData";
import { ConsistentHashLab } from "./components/ConsistentHashLab";
import { QueueBackpressureLab } from "./components/QueueBackpressureLab";
import { RaftConsensusLab } from "./components/RaftConsensusLab";

type DistsysTab = "overview" | "codex" | "labs" | "raft-lab" | "sharding-lab" | "queue-lab" | "drills" | "atlas";
const VALID_TABS: DistsysTab[] = ["overview", "codex", "labs", "raft-lab", "sharding-lab", "queue-lab", "drills", "atlas"];
const TAB_LABELS: Record<DistsysTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "raft-lab": "Raft Quorum & CAP",
  "sharding-lab": "Consistent Hashing",
  "queue-lab": "Queues & Backpressure",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, DistsysTab> = {
  "ds1-fallacies": "raft-lab",
  "ds2-cap-pacelc": "raft-lab",
  "ds3-raft-consensus": "raft-lab",
  "ds4-sharding-ring": "sharding-lab",
  "ds5-queues-tail": "queue-lab",
  "ds6-observability": "queue-lab",
};

export function DistsysFactoryApp({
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
  const accent = factory.accent_color || "#a855f7";
  const [curriculum, setCurriculum] = useState<DistsysCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<DistsysTab>({
    factoryId: "distsys",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "distsys" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("laws");
  const [tutorTopic, setTutorTopic] = useState("Systems Design & Distributed Architecture");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [scenario, setScenario] = useState<"healthy" | "leader_crash" | "split_3_2" | "split_2_2_1">("healthy");
  const [capMode, setCapMode] = useState<"cp" | "ap">("cp");
  const [numServers, setNumServers] = useState(4);
  const [vnodes, setVnodes] = useState(16);
  const [arrivalRps, setArrivalRps] = useState(80);
  const [fanoutK, setFanoutK] = useState(5);
  const [backpressure, setBackpressure] = useState(false);

  useEffect(() => {
    Promise.all([cogworksApi.getDistsysCurriculum(), cogworksApi.getLabProgress("distsys")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.distsys?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `distsys-tab-${activeTab}`,
      factoryId: "distsys",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, DISTSYS_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = DISTSYS_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as DistsysTab)) setActiveTab(tab as DistsysTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: DistsysLabAction & { labId?: string; codexUnitId?: string }) => {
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
      if (action.scenario !== undefined) setScenario(action.scenario);
      if (action.capMode !== undefined) setCapMode(action.capMode);
      if (action.numServers !== undefined) setNumServers(action.numServers);
      if (action.vnodes !== undefined) setVnodes(action.vnodes);
      if (action.arrivalRps !== undefined) setArrivalRps(action.arrivalRps);
      if (action.fanoutK !== undefined) setFanoutK(action.fanoutK);
      if (action.backpressure !== undefined) setBackpressure(action.backpressure);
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
      setActiveTab(demo.tab as DistsysTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as DistsysTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as DistsysTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as DistsysTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "raft-lab" as DistsysTab, label: "Raft Quorum & CAP", icon: <ServerCog className="h-4 w-4" />, tagline: "Partitions & split-brain", badge: "Play · Consensus" },
    { id: "sharding-lab" as DistsysTab, label: "Consistent Hashing", icon: <GitBranch className="h-4 w-4" />, tagline: "Virtual node balance", badge: "Play · Sharding" },
    { id: "queue-lab" as DistsysTab, label: "Queues & Backpressure", icon: <Activity className="h-4 w-4" />, tagline: "Little's Law & p99", badge: "Play · Scale" },
    { id: "drills" as DistsysTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as DistsysTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.distsys?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("distsys", activeTab);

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
        label: `Systems Laws & Bounds (${curriculum.laws.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.laws.map((lw) => (
              <div key={lw.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{lw.name}</div>
                <div className="font-mono text-[11px] text-purple-300">{lw.value}</div>
                <div className="text-slate-300">{lw.meaning}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "paradoxes",
        label: `Systems Paradoxes (${curriculum.paradoxes.length})`,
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
                <div className="flex justify-between font-bold text-white"><span>{pi.name}</span><span className="text-[11px] text-purple-300">{pi.era}</span></div>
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
                <div className="text-[11px] text-purple-300">{bk.author} · {bk.category}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={DISTSYS_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as DistsysLabAction)} onClose={() => setActiveDemoId(null)} />
        )}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Systems Design &amp; Distributed Architecture...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Forge · Applied Craft · Raft Consensus, Consistent Hashing & Tail Latency Engineering"
                headline="Partition 5-Node Raft Quorums, Rebalance Consistent Rings & Tame Queueing Tail Explosions"
                description="Turn CAP/PACELC tradeoffs, virtual-node hashing variance, Little's Law queueing curves, and Saga reliability patterns into muscle memory."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Inject a 2–2–1 Raft Quorum Partition", subtitle: "Compare CP safety freeze vs AP split-brain log divergence", highlight: true, onClick: () => setActiveTab("raft-lab") },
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
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "raft-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="distsys" factoryName={factory.name} factoryAccent={accent} chapters={DISTSYS_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="distsys" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "raft-lab" && <RaftConsensusLab initialScenario={scenario} initialCapMode={capMode} />}
            {activeTab === "sharding-lab" && <ConsistentHashLab initialServers={numServers} initialVnodes={vnodes} />}
            {activeTab === "queue-lab" && <QueueBackpressureLab initialArrival={arrivalRps} initialFanout={fanoutK} initialBackpressure={backpressure} />}
            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="distsys"
                accentColor={accent}
                quizTitle="Distributed Systems Architecture Diagnostics"
                rubricTitle="Open-Ended System Design Grader"
                rubricPlaceholder="Explain Raft split-brain protection, why vnodes slash shard CV%, or how load shedding rescues M/M/1 latency..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="distsys" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter Raft, CAP, Vnodes, Little's Law, Outbox, Saga..." tutorContextKey="distsys-atlas" tutorTopic={tutorTopic} tutorContext="Systems Design & Distributed Architecture: Raft Consensus, CAP/PACELC, Consistent Hashing Vnodes, M/M/1 Queueing, Fan-Out Tail Latency, Transactional Outbox & Sagas" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
