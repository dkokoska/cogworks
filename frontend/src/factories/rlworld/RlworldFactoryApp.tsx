import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookMarked,
  BookOpen,
  Compass,
  Film,
  Footprints,
  Gamepad2,
  GitBranch,
  Layers,
  Map,
  PictureInPicture2,
  ShieldAlert,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, RLWORLD_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, RlworldCurriculum, RlworldLabAction, StudioVideoItem } from "../../core/types";
import { useVideoStudio } from "../../core/VideoStudioContext";
import { RLWORLD_CODEX_CHAPTERS } from "./codexData";
import { BellmanMdpLab } from "./components/BellmanMdpLab";
import { CliffTdLab } from "./components/CliffTdLab";
import { MctsPuctLab } from "./components/MctsPuctLab";
import { RewardHackingLab } from "./components/RewardHackingLab";

type RlworldTab =
  | "overview"
  | "codex"
  | "labs"
  | "mdp-lab"
  | "cliff-lab"
  | "mcts-lab"
  | "align-lab"
  | "drills"
  | "atlas";

const VALID_TABS: RlworldTab[] = [
  "overview",
  "codex",
  "labs",
  "mdp-lab",
  "cliff-lab",
  "mcts-lab",
  "align-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<RlworldTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "mdp-lab": "Bellman MDP",
  "cliff-lab": "Q vs. SARSA",
  "mcts-lab": "AlphaZero PUCT",
  "align-lab": "Goodhart & RLHF",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, RlworldTab> = {
  "rl1-mdp-bellman": "mdp-lab",
  "rl2-td-qlearning": "cliff-lab",
  "rl3-policy-grad": "mcts-lab",
  "rl4-mcts-selfplay": "mcts-lab",
  "rl5-world-models": "mdp-lab",
  "rl6-rlhf-alignment": "align-lab",
};

export function RlworldFactoryApp({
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
  const accent = factory.accent_color || "#f97316";
  const { openPiP, openVideoStudio } = useVideoStudio();

  const [curriculum, setCurriculum] = useState<RlworldCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pinnedVideos, setPinnedVideos] = useState<StudioVideoItem[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<RlworldTab>({
    factoryId: "rlworld",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "rlworld" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("landmarks");

  const [mdpPreset, setMdpPreset] = useState<string>("deterministic_shortcut");
  const [cliffPreset, setCliffPreset] = useState<string>("sarsa_safe_rim");
  const [mctsPreset, setMctsPreset] = useState<string>("puct_escapes_trap");
  const [alignPreset, setAlignPreset] = useState<string>("goodhart_boat_hack");

  const [tutorTopic, setTutorTopic] = useState<string>("Bellman MDPs, SARSA, AlphaZero MCTS & RLHF");
  const [pendingPrompt, setPendingPrompt] = useState<string>("");

  const refreshPins = useCallback(() => {
    cogworksApi.listVideos({ factory_id: "rlworld" }).then((r) => setPinnedVideos(r.videos || [])).catch(() => {});
  }, []);

  useEffect(() => {
    cogworksApi
      .getRlworldCurriculum()
      .then((c) => {
        setCurriculum(c);
        if (c.labs[0]) setActiveLabId(c.labs[0].id);
      })
      .catch(() => {});
    cogworksApi.getLabProgress("rlworld").then((r) => setCompletedSteps(r.completed_steps || {})).catch(() => {});
    refreshPins();
    const onVideosChanged = () => refreshPins();
    window.addEventListener("cogworks:videos-changed", onVideosChanged);
    return () => window.removeEventListener("cogworks:videos-changed", onVideosChanged);
  }, [refreshPins]);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.rlworld?.sandboxLabels?.[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `rlworld-${activeTab}`,
      factoryId: "rlworld",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, RLWORLD_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = RLWORLD_TOUR_STEPS[clamped];
      const act = step?.action;
      if (act?.mdpPreset) setMdpPreset(act.mdpPreset);
      if (act?.cliffPreset) setCliffPreset(act.cliffPreset);
      if (act?.mctsPreset) setMctsPreset(act.mctsPreset);
      if (act?.alignPreset) setAlignPreset(act.alignPreset);
      if (act?.tab && VALID_TABS.includes(act.tab as RlworldTab)) setActiveTab(act.tab as RlworldTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: RlworldLabAction) => {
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
      if (action.mdpPreset) setMdpPreset(action.mdpPreset);
      if (action.cliffPreset) setCliffPreset(action.cliffPreset);
      if (action.mctsPreset) setMctsPreset(action.mctsPreset);
      if (action.alignPreset) setAlignPreset(action.alignPreset);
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
      setActiveTab(demo.tab as RlworldTab);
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
          factoryId: "rlworld",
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
    (videos: RlworldCurriculum["related_videos"]) => (
      <div className="rounded-2xl border border-orange-500/25 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-orange-400 inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Companion Video Library · DeepMind RL, AlphaGo &amp; Alignment Talks
            </div>
            <h3 className="text-sm font-bold text-white">
              David Silver UCL Lectures, AlphaGo Documentary &amp; Rob Miles Alignment Hazards
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openVideoStudio({
                factoryId: "rlworld",
                factoryName: factory.name,
                factoryAccent: accent,
                initialTab: "curated",
                libraryMode: true,
              })
            }
            className="rounded-xl border border-orange-500/35 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-200 hover:bg-orange-500/20"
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
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-left transition hover:border-orange-500/45 hover:bg-slate-900"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-bold text-white leading-snug">{v.title}</div>
                  <div className="text-[11px] text-orange-300">
                    {v.channel} · {v.focus}
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10.5px] font-semibold text-slate-200">
                  <PictureInPicture2 className="h-3 w-3 text-orange-300" />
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
    { id: "overview" as RlworldTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as RlworldTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as RlworldTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "mdp-lab" as RlworldTab,
      label: "Bellman MDP",
      icon: <Gamepad2 className="h-4 w-4" />,
      tagline: "Slip & γ Detours",
      badge: "Play · VI",
    },
    {
      id: "cliff-lab" as RlworldTab,
      label: "Q vs. SARSA",
      icon: <Footprints className="h-4 w-4" />,
      tagline: "Cliff Walking",
      badge: "Play · TD",
    },
    {
      id: "mcts-lab" as RlworldTab,
      label: "AlphaZero PUCT",
      icon: <GitBranch className="h-4 w-4" />,
      tagline: "Tree Lookahead",
      badge: "Play · MCTS",
    },
    {
      id: "align-lab" as RlworldTab,
      label: "Goodhart & RLHF",
      icon: <ShieldAlert className="h-4 w-4" />,
      tagline: "KL Penalty β",
      badge: "Play · Align",
    },
    { id: "drills" as RlworldTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as RlworldTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.rlworld?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("rlworld", activeTab);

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
        label: `RL Milestones (${curriculum.landmarks.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.landmarks.map((lm) => (
              <div key={lm.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{lm.title}</div>
                <div className="text-orange-300">{lm.finding}</div>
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
                <div className="text-[11px] text-orange-300">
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
            steps={RLWORLD_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleNavigate(a as RlworldLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading Reinforcement Learning, Control Games &amp; World Models...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-5">
                <LoreExploreMapTab
                  accentColor={accent}
                  eyebrowIcon={<Gamepad2 className="h-3.5 w-3.5" />}
                  eyebrow="Lore · AI Stack · MDPs, Temporal Difference, Self-Play & Alignment"
                  headline="Master Trial-and-Error Agents From Bellman Grids to RLHF Safety"
                  description="See how stochastic slip drives Value Iteration onto safe detours, why SARSA beats Q-Learning online during Cliff Walking, how AlphaZero PUCT overrides deceptive policy priors, and why Goodhart's Law breaks unconstrained proxies unless KL-anchored."
                  exploredCount={exploredCount}
                  heroActions={[
                    {
                      title: "Launch Bellman MDP Lava-Bridge Solver",
                      subtitle: "Sweep slip noise, discount γ & living cost across optimal paths",
                      highlight: true,
                      onClick: () => setActiveTab("mdp-lab"),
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
                  onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "mdp-lab" })}
                />
                {curriculum.related_videos.length > 0 && renderFrontierTalksGrid(curriculum.related_videos)}
              </div>
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="rlworld"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={RLWORLD_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="rlworld"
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

            {activeTab === "mdp-lab" && (
              <BellmanMdpLab
                presets={curriculum.mdp_presets}
                initialPreset={mdpPreset}
              />
            )}

            {activeTab === "cliff-lab" && (
              <CliffTdLab
                presets={curriculum.cliff_presets}
                initialPreset={cliffPreset}
              />
            )}

            {activeTab === "mcts-lab" && (
              <MctsPuctLab
                presets={curriculum.mcts_presets}
                initialPreset={mctsPreset}
              />
            )}

            {activeTab === "align-lab" && (
              <RewardHackingLab
                presets={curriculum.align_presets}
                initialPreset={alignPreset}
              />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="rlworld"
                accentColor={accent}
                quizTitle="Bellman, TD/SARSA, MCTS & RLHF Recall Checks"
                rubricTitle="Open-Ended Off-Policy Safety, PUCT Search & Goodhart Synthesis"
                rubricPlaceholder="Explain why SARSA takes a safer Cliff Walking route than Q-Learning, how PUCT refutes high-prior traps, or why RLHF requires KL penalties..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="rlworld"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter Bellman, Discount γ, TD Error, Q-Learning, SARSA, PPO, PUCT, World Model, Goodhart, RLHF..."
                tutorContextKey="rlworld-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Reinforcement Learning, Control Games & World Models: stochastic Bellman Value Iteration, Off-Policy Q-Learning vs On-Policy SARSA Cliff Walking, REINFORCE Advantage & PPO trust regions, AlphaZero PUCT self-play lookahead, Latent Dreamer World Models & KL-regularized Goodhart RLHF alignment"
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
