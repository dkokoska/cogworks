import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookMarked, BookOpen, Globe, Layers, Map, Network, Sparkles } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, NETWORKING_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, NetworkingCurriculum, NetworkingLabAction } from "../../core/types";
import { NETWORKING_CODEX_CHAPTERS } from "./codexData";
import { CidrSubnetCanvasLab } from "./components/CidrSubnetCanvasLab";
import { DnsHttpTraceCanvasLab } from "./components/DnsHttpTraceCanvasLab";
import { TcpCongestionCanvasLab } from "./components/TcpCongestionCanvasLab";

type NetworkingTab = "overview" | "codex" | "labs" | "handshake-lab" | "dns-lab" | "subnet-lab" | "drills" | "atlas";
const VALID_TABS: NetworkingTab[] = ["overview", "codex", "labs", "handshake-lab", "dns-lab", "subnet-lab", "drills", "atlas"];
const TAB_LABELS: Record<NetworkingTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "handshake-lab": "TCP & AIMD",
  "dns-lab": "DNS & HTTP/2",
  "subnet-lab": "CIDR & Routing",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

export function NetworkingFactoryApp({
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
  const [curriculum, setCurriculum] = useState<NetworkingCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<NetworkingTab>({
    factoryId: "networking",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "networking" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("layers");
  const [tutorTopic, setTutorTopic] = useState("Networking & Internet Internals");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getNetworkingCurriculum(), cogworksApi.getLabProgress("networking")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.networking?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `networking-tab-${activeTab}`,
      factoryId: "networking",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: NetworkingLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = NETWORKING_TOUR_STEPS[idx];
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
      setActiveTab(demo.tab as NetworkingTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as NetworkingTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as NetworkingTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as NetworkingTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    {
      id: "handshake-lab" as NetworkingTab,
      label: "TCP & AIMD",
      icon: <Activity className="h-4 w-4" />,
      tagline: "Watch SYN-ACK setup & drop packets on AIMD cwnd",
      badge: "New · Canvas",
    },
    {
      id: "dns-lab" as NetworkingTab,
      label: "DNS & HTTP/2",
      icon: <Globe className="h-4 w-4" />,
      tagline: "Trace Root -> TLD -> Auth vs Cache & multiplexed streams",
      badge: "New · Canvas",
    },
    {
      id: "subnet-lab" as NetworkingTab,
      label: "CIDR & Routing",
      icon: <Network className="h-4 w-4" />,
      tagline: "Slice `/16–/30` binary masks & Longest-Prefix Match",
      badge: "New · Canvas",
    },
    { id: "drills" as NetworkingTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as NetworkingTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.networking?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("networking", activeTab);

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
        id: "layers",
        label: "Internet Layers & PDUs",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.layers.map((l) => (
              <div key={l.layer} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex items-center justify-between font-bold text-white">
                  <span>{l.layer}</span>
                  <span className="font-mono text-emerald-300">{l.unit}</span>
                </div>
                <div className="mt-1 text-cyan-300">{l.examples}</div>
                <div className="mt-0.5 text-slate-400">{l.job}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "ports",
        label: "Core Ports Reference",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.ports.map((p) => (
              <div key={p.port} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex items-center justify-between font-bold text-white">
                  <span>{p.service}</span>
                  <span className="font-mono text-amber-300">{p.port}</span>
                </div>
                <div className="mt-1 text-slate-400">{p.note}</div>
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

      <div className="mx-auto max-w-[1680px] px-4 py-5 sm:px-6">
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
          <GuidedTour stepIndex={tourIndex} steps={NETWORKING_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as NetworkingLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Networking &amp; Internet Internals...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Shared Foundation · Cyber, CISSP & Agent Systems"
                headline="See Packets Cross Routers, Drop TCP Windows & Trace DNS Hops"
                description="Drop congestion packets onto TCP's AIMD sawtooth, compare HTTP/1.1 vs HTTP/2 multiplexing, and slice live IPv4 binary CIDR masks."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "New: TCP 3-Way Handshake & AIMD Congestion",
                    subtitle: "Watch packets traverse Router -> Server and drop a packet to halve cwnd",
                    highlight: true,
                    onClick: () => setActiveTab("handshake-lab"),
                  },
                  ...rabbitHoles.map((rh) => ({
                    title: rh.title,
                    subtitle: rh.why,
                    onClick: () => handleStartDemo(rh.demoId),
                  })),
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
                onOpenSandboxUnit={(uid) => {
                  const labActionTab = curriculum.labs.find((l) => l.unit_id === uid)?.steps.find((s) => s.action)?.action?.tab;
                  handleNavigate({ tab: labActionTab || "handshake-lab" });
                }}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="networking"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={NETWORKING_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="networking"
                factoryName={factory.name}
                accentColor={accent}
                labs={curriculum.labs}
                activeLabId={activeLabId}
                onSelectLab={setActiveLabId}
                completedSteps={completedSteps}
                onStepsUpdated={setCompletedSteps}
                onNavigate={handleNavigate}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
              />
            )}

            {activeTab === "handshake-lab" && <TcpCongestionCanvasLab />}
            {activeTab === "dns-lab" && <DnsHttpTraceCanvasLab />}
            {activeTab === "subnet-lab" && <CidrSubnetCanvasLab />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="networking"
                accentColor={accent}
                quizTitle="Networking & Systems Diagnostics"
                rubricTitle="Open-Ended Rubric Grader"
                rubricPlaceholder="Explain CIDR masks, Longest-Prefix Match, TCP AIMD, or DNS resolution..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="networking"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter networking terms..."
                tutorContextKey="networking-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Encapsulation, IPv4 CIDR, Longest-Prefix Match, TCP AIMD, Recursive DNS & HTTP/2–3"
                pendingPrompt={pendingPrompt}
                onConsumedPrompt={() => setPendingPrompt("")}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
