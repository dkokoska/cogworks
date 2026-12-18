import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookMarked,
  BookOpen,
  Compass,
  Film,
  Grid2x2,
  Layers,
  Map,
  PictureInPicture2,
  Share2,
  Sparkles,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, NETWORKS_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, NetworksCurriculum, NetworksLabAction, StudioVideoItem } from "../../core/types";
import { useVideoStudio } from "../../core/VideoStudioContext";
import { NETWORKS_CODEX_CHAPTERS } from "./codexData";
import { IsingPageRankLab } from "./components/IsingPageRankLab";
import { KuramotoSyncLab } from "./components/KuramotoSyncLab";
import { PercolationEpidemicLab } from "./components/PercolationEpidemicLab";
import { TopologyForgeLab } from "./components/TopologyForgeLab";

type NetworksTab =
  | "overview"
  | "codex"
  | "labs"
  | "topology-lab"
  | "percolation-lab"
  | "kuramoto-lab"
  | "ising-lab"
  | "drills"
  | "atlas";

const VALID_TABS: NetworksTab[] = [
  "overview",
  "codex",
  "labs",
  "topology-lab",
  "percolation-lab",
  "kuramoto-lab",
  "ising-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<NetworksTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "topology-lab": "Topology & Hubs",
  "percolation-lab": "Percolation & SIR",
  "kuramoto-lab": "Kuramoto Sync",
  "ising-lab": "Ising & PageRank",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, NetworksTab> = {
  "net1-smallworld": "topology-lab",
  "net2-scalefree": "topology-lab",
  "net3-percolation": "percolation-lab",
  "net4-epidemics": "percolation-lab",
  "net5-kuramoto": "kuramoto-lab",
  "net6-ising-pagerank": "ising-lab",
};

export function NetworksFactoryApp({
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
  const { openPiP, openVideoStudio } = useVideoStudio();

  const [curriculum, setCurriculum] = useState<NetworksCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pinnedVideos, setPinnedVideos] = useState<StudioVideoItem[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<NetworksTab>({
    factoryId: "networks",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "networks" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("landmarks");
  const [tutorTopic, setTutorTopic] = useState("Network Science, Percolation & Synchronization");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [topologyPreset, setTopologyPreset] = useState<string>("small_world_sweetspot");
  const [percolationPreset, setPercolationPreset] = useState<string>("critical_threshold");
  const [kuramotoPreset, setKuramotoPreset] = useState<string>("locked_fireflies");
  const [isingPreset, setIsingPreset] = useState<string>("ising_critical_tc");

  useEffect(() => {
    Promise.all([
      cogworksApi.getNetworksCurriculum(),
      cogworksApi.getLabProgress("networks"),
      cogworksApi.listVideos().catch(() => ({ videos: [], total: 0, counts_by_factory: {} })),
    ]).then(([curr, labRes, vidRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
      setPinnedVideos(vidRes.videos || []);
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.networks?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `networks-tab-${activeTab}`,
      factoryId: "networks",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, NETWORKS_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = NETWORKS_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as NetworksTab)) setActiveTab(tab as NetworksTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: NetworksLabAction) => {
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
      if (action.topologyPreset) setTopologyPreset(action.topologyPreset);
      if (action.percolationPreset) setPercolationPreset(action.percolationPreset);
      if (action.kuramotoPreset) setKuramotoPreset(action.kuramotoPreset);
      if (action.isingPreset) setIsingPreset(action.isingPreset);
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
      setActiveTab(demo.tab as NetworksTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const pinnedByYoutubeId = useMemo(() => {
    const m = new globalThis.Map<string, StudioVideoItem>();
    for (const v of pinnedVideos) {
      if (v.youtube_id) m.set(v.youtube_id, v);
    }
    return m;
  }, [pinnedVideos]);

  const handleWatchFrontierTalk = useCallback(
    (youtubeId: string) => {
      const pinned = pinnedByYoutubeId.get(youtubeId);
      if (pinned) {
        openPiP(pinned, pinned.start_seconds || 0, { dockLeft: true });
      } else {
        openVideoStudio({
          factoryId: "networks",
          factoryName: factory.name,
          factoryAccent: accent,
          initialTab: "curated",
          libraryMode: true,
        });
      }
    },
    [pinnedByYoutubeId, openPiP, openVideoStudio, factory.name, accent]
  );

  const renderFrontierTalksGrid = useCallback(
    (videos: NetworksCurriculum["related_videos"]) => (
      <div className="rounded-2xl border border-pink-500/25 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-pink-400 inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Companion Video Library · Network &amp; Complexity Talks
            </div>
            <h3 className="text-sm font-bold text-white">
              Steven Strogatz Sync, Veritasium Six Degrees, Reducible PageRank &amp; Melanie Mitchell
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openVideoStudio({
                factoryId: "networks",
                factoryName: factory.name,
                factoryAccent: accent,
                initialTab: "curated",
                libraryMode: true,
              })
            }
            className="rounded-xl border border-pink-500/35 bg-pink-500/10 px-3 py-1.5 text-xs font-semibold text-pink-200 hover:bg-pink-500/20"
          >
            Open Frontier Picks
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {videos.map((v) => {
            const pinned = pinnedByYoutubeId.get(v.youtube_id);
            return (
              <button
                key={v.youtube_id}
                type="button"
                onClick={() => handleWatchFrontierTalk(v.youtube_id)}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-left transition hover:border-pink-500/45 hover:bg-slate-900"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-bold text-white leading-snug">{v.title}</div>
                  <div className="text-[11px] text-pink-300">
                    {v.channel} · {v.focus}
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10.5px] font-semibold text-slate-200">
                  <PictureInPicture2 className="h-3 w-3 text-pink-300" />
                  {pinned ? "Watch PiP" : "Pin Talk"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    ),
    [pinnedByYoutubeId, handleWatchFrontierTalk, openVideoStudio, factory.name, accent]
  );

  const navTabs = [
    { id: "overview" as NetworksTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as NetworksTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as NetworksTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "topology-lab" as NetworksTab,
      label: "Topology & Hubs",
      icon: <Share2 className="h-4 w-4" />,
      tagline: "WS + Hub Attacks",
      badge: "Play · Graphs",
    },
    {
      id: "percolation-lab" as NetworksTab,
      label: "Percolation & SIR",
      icon: <Grid2x2 className="h-4 w-4" />,
      tagline: "p_c + Herd Shield",
      badge: "Play · Tipping",
    },
    {
      id: "kuramoto-lab" as NetworksTab,
      label: "Kuramoto Sync",
      icon: <Activity className="h-4 w-4" />,
      tagline: "Fireflies + Kc",
      badge: "Play · Sync",
    },
    {
      id: "ising-lab" as NetworksTab,
      label: "Ising & PageRank",
      icon: <Sparkles className="h-4 w-4" />,
      tagline: "Tc + Eigenvector",
      badge: "Play · Spin",
    },
    { id: "drills" as NetworksTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as NetworksTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.networks?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("networks", activeTab);

  const labsByUnitId = useMemo(() => {
    if (!curriculum) return {};
    const m: Record<string, { id: string; title: string; doneCount: number }> = {};
    for (const l of curriculum.labs) {
      m[l.unit_id] = {
        id: l.id,
        title: l.title,
        doneCount: l.steps.filter((s) => completedSteps[s.id]).length,
      };
    }
    return m;
  }, [curriculum, completedSteps]);

  const atlasSections = useMemo(() => {
    if (!curriculum) return [];
    return [
      {
        id: "landmarks",
        label: `Network Landmarks (${curriculum.landmarks.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.landmarks.map((lm) => (
              <div key={lm.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{lm.title}</div>
                <div className="text-pink-300">{lm.finding}</div>
                <div className="text-slate-300">{lm.lesson}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "videos",
        label: `Companion Talks (${curriculum.related_videos.length})`,
        render: () => renderFrontierTalksGrid(curriculum.related_videos),
      },
      {
        id: "library",
        label: `Reading List (${curriculum.library.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.library.map((bk) => (
              <div key={bk.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{bk.title}</div>
                <div className="text-[11px] text-pink-300">
                  {bk.author} · {bk.category}
                </div>
                <div className="text-slate-300">{bk.why}</div>
              </div>
            ))}
          </div>
        ),
      },
    ];
  }, [curriculum, renderFrontierTalksGrid]);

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
          <GuidedTour
            stepIndex={tourIndex}
            steps={NETWORKS_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleNavigate(a as NetworksLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading Network Science, Percolation &amp; Synchronization...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-5">
                <LoreExploreMapTab
                  accentColor={accent}
                  eyebrowIcon={<Sparkles className="h-3.5 w-3.5" />}
                  eyebrow="Lore · Math & Complex Networks · Phase Transitions & Sync"
                  headline="See How Local Ties Spark Global Tipping Points & Synchronization"
                  description="Rewire lattices into Six-Degree Small Worlds, shatter Barabási–Albert hubs under targeted attack, cross 2D percolation criticality at p_c ≈ 0.593, watch Kuramoto fireflies lock spontaneously, and melt Ising magnets into PageRank spectral flows."
                  exploredCount={exploredCount}
                  heroActions={[
                    {
                      title: "Launch Kuramoto Firefly Sync Swarm",
                      subtitle: "Pull diverse phase clocks past Kc = √(8/π)σ_ω live",
                      highlight: true,
                      onClick: () => setActiveTab("kuramoto-lab"),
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
                  onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "topology-lab" })}
                />
                {curriculum.related_videos.length > 0 && renderFrontierTalksGrid(curriculum.related_videos)}
              </div>
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="networks"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={NETWORKS_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="networks"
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

            {activeTab === "topology-lab" && (
              <TopologyForgeLab
                presets={curriculum.topology_presets}
                initialPreset={topologyPreset}
              />
            )}

            {activeTab === "percolation-lab" && (
              <PercolationEpidemicLab
                presets={curriculum.percolation_presets}
                initialPreset={percolationPreset}
              />
            )}

            {activeTab === "kuramoto-lab" && (
              <KuramotoSyncLab
                presets={curriculum.kuramoto_presets}
                initialPreset={kuramotoPreset}
              />
            )}

            {activeTab === "ising-lab" && (
              <IsingPageRankLab
                presets={curriculum.ising_pagerank_presets}
                initialPreset={isingPreset}
              />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="networks"
                accentColor={accent}
                quizTitle="Networks, Percolation & Sync Recall Checks"
                rubricTitle="Open-Ended Topology, Contagion & Criticality Synthesis"
                rubricPlaceholder="Explain why Small-World shortcuts slash paths without erasing triangles, why hubs survive random crashes yet fail under targeted attacks, or how Kuramoto order r transitions past Kc..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="networks"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter Small World, Scale-Free, Hub Attack, Percolation, Kuramoto, Ising, PageRank..."
                tutorContextKey="networks-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Network Science, Percolation & Synchronization: Watts–Strogatz small-world clustering/path trade-offs, Barabási–Albert P(k)~k⁻³ preferential attachment & targeted hub fragility, 2D site percolation pc=0.5927, Friendship Paradox hub immunization, Kuramoto coupled phase locking past Kc, and 2D Ising Tc=2.269 / spectral PageRank"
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
