import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookMarked,
  BookOpen,
  Compass,
  Crosshair,
  Film,
  Gauge,
  Layers,
  Map,
  PictureInPicture2,
  Sparkles,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, CONTROL_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { ControlCurriculum, ControlLabAction, FactoryInfo, StudioVideoItem } from "../../core/types";
import { useVideoStudio } from "../../core/VideoStudioContext";
import { CONTROL_CODEX_CHAPTERS } from "./codexData";
import { KalmanFusionLab } from "./components/KalmanFusionLab";
import { PidPendulumLab } from "./components/PidPendulumLab";
import { RoboticsIkLqrLab } from "./components/RoboticsIkLqrLab";
import { RootLocusStabilityLab } from "./components/RootLocusStabilityLab";

type ControlTab =
  | "overview"
  | "codex"
  | "labs"
  | "pid-lab"
  | "locus-lab"
  | "kalman-lab"
  | "robotics-lab"
  | "drills"
  | "atlas";

const VALID_TABS: ControlTab[] = [
  "overview",
  "codex",
  "labs",
  "pid-lab",
  "locus-lab",
  "kalman-lab",
  "robotics-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<ControlTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "pid-lab": "PID & Pendulum",
  "locus-lab": "s-Plane Root Locus",
  "kalman-lab": "Kalman Fusion",
  "robotics-lab": "2-Link IK & LQR",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, ControlTab> = {
  "ctl1-feedback": "pid-lab",
  "ctl2-pid": "pid-lab",
  "ctl3-splane": "locus-lab",
  "ctl4-state-lqr": "robotics-lab",
  "ctl5-kalman": "kalman-lab",
  "ctl6-robotics": "robotics-lab",
};

export function ControlFactoryApp({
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
  const accent = factory.accent_color || "#f59e0b";
  const { openPiP, openVideoStudio } = useVideoStudio();

  const [curriculum, setCurriculum] = useState<ControlCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pinnedVideos, setPinnedVideos] = useState<StudioVideoItem[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<ControlTab>({
    factoryId: "control",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "control" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("landmarks");
  const [tutorTopic, setTutorTopic] = useState("Control Theory, Cybernetics & Robotics");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [pidPreset, setPidPreset] = useState<string>("well_damped");
  const [locusPreset, setLocusPreset] = useState<string>("three_pole_breakaway");
  const [kalmanPreset, setKalmanPreset] = useState<string>("balanced_fusion");
  const [roboticsPreset, setRoboticsPreset] = useState<string>("agile_reach");

  useEffect(() => {
    Promise.all([
      cogworksApi.getControlCurriculum(),
      cogworksApi.getLabProgress("control"),
      cogworksApi.listVideos().catch(() => ({ videos: [], total: 0, counts_by_factory: {} })),
    ]).then(([curr, labRes, vidRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
      setPinnedVideos(vidRes.videos || []);
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.control?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `control-tab-${activeTab}`,
      factoryId: "control",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, CONTROL_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = CONTROL_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as ControlTab)) setActiveTab(tab as ControlTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: ControlLabAction) => {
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
      if (action.pidPreset) setPidPreset(action.pidPreset);
      if (action.locusPreset) setLocusPreset(action.locusPreset);
      if (action.kalmanPreset) setKalmanPreset(action.kalmanPreset);
      if (action.roboticsPreset) setRoboticsPreset(action.roboticsPreset);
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
      setActiveTab(demo.tab as ControlTab);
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
          factoryId: "control",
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
    (videos: ControlCurriculum["related_videos"]) => (
      <div className="rounded-2xl border border-amber-500/25 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400 inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Companion Video Library · Control &amp; Robotics Talks
            </div>
            <h3 className="text-sm font-bold text-white">
              Steve Brunton Control Bootcamp &amp; Brian Douglas Classic Control Series
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openVideoStudio({
                factoryId: "control",
                factoryName: factory.name,
                factoryAccent: accent,
                initialTab: "curated",
                libraryMode: true,
              })
            }
            className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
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
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-left transition hover:border-amber-500/45 hover:bg-slate-900"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-bold text-white leading-snug">{v.title}</div>
                  <div className="text-[11px] text-amber-300">
                    {v.channel} · {v.focus}
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10.5px] font-semibold text-slate-200">
                  <PictureInPicture2 className="h-3 w-3 text-amber-300" />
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
    { id: "overview" as ControlTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as ControlTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as ControlTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "pid-lab" as ControlTab,
      label: "PID & Pendulum",
      icon: <Gauge className="h-4 w-4" />,
      tagline: "Hover + Windup",
      badge: "Play · PID",
    },
    {
      id: "locus-lab" as ControlTab,
      label: "Root Locus",
      icon: <Activity className="h-4 w-4" />,
      tagline: "s-Plane + Delay",
      badge: "Play · Poles",
    },
    {
      id: "kalman-lab" as ControlTab,
      label: "Kalman Fusion",
      icon: <Crosshair className="h-4 w-4" />,
      tagline: "GPS + IMU 2σ",
      badge: "Play · Bayes",
    },
    {
      id: "robotics-lab" as ControlTab,
      label: "Robotics IK/LQR",
      icon: <Compass className="h-4 w-4" />,
      tagline: "Arm + Riccati",
      badge: "Play · Arm",
    },
    { id: "drills" as ControlTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as ControlTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.control?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("control", activeTab);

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
        label: `Control Landmarks (${curriculum.landmarks.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.landmarks.map((lm) => (
              <div key={lm.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{lm.title}</div>
                <div className="text-amber-300">{lm.finding}</div>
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
                <div className="text-[11px] text-amber-300">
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
            steps={CONTROL_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleNavigate(a as ControlLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading Control Theory, Cybernetics &amp; Robotics...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-5">
                <LoreExploreMapTab
                  accentColor={accent}
                  eyebrowIcon={<Sparkles className="h-3.5 w-3.5" />}
                  eyebrow="Lore · Physics & Space · PID, s-Plane, Kalman & Robotics"
                  headline="Close Every Feedback Loop From Rockets to Autonomous Arms"
                  description="Tame rocket hover gravity droop and upright inverted pendulums live, push s-plane poles across Nyquist delay margins, fuse noisy GPS + drifting IMU through Kalman blackouts, and steer a 2-link arm into optimal CARE LQR trajectories."
                  exploredCount={exploredCount}
                  heroActions={[
                    {
                      title: "Launch PID Rocket & Pendulum Rig",
                      subtitle: "Fire wind gusts, expose integral windup, and balance upright poles",
                      highlight: true,
                      onClick: () => setActiveTab("pid-lab"),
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
                  onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "pid-lab" })}
                />
                {curriculum.related_videos.length > 0 && renderFrontierTalksGrid(curriculum.related_videos)}
              </div>
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="control"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={CONTROL_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="control"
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

            {activeTab === "pid-lab" && (
              <PidPendulumLab
                presets={curriculum.pid_presets}
                initialPreset={pidPreset}
              />
            )}

            {activeTab === "locus-lab" && (
              <RootLocusStabilityLab
                presets={curriculum.locus_presets}
                initialPreset={locusPreset}
              />
            )}

            {activeTab === "kalman-lab" && (
              <KalmanFusionLab
                presets={curriculum.kalman_presets}
                initialPreset={kalmanPreset}
              />
            )}

            {activeTab === "robotics-lab" && (
              <RoboticsIkLqrLab
                presets={curriculum.robotics_presets}
                initialPreset={roboticsPreset}
              />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="control"
                accentColor={accent}
                quizTitle="Control Theory, Stability & Robotics Recall Checks"
                rubricTitle="Open-Ended PID, Root Locus, Kalman & Kinematics Synthesis"
                rubricPlaceholder="Explain why integral windup spikes overshoot under actuator saturation, how transport delays collapse Phase Margin, or why 2-link arm singularities blow up J⁻¹..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="control"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter PID, Windup, Root Locus, Phase Margin, LQR, Kalman, Jacobian, Singularity..."
                tutorContextKey="control-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Control Theory, Cybernetics & Robotics: sensitivity S+T=1, PID hover & inverted pendulums with anti-windup, s-plane Root Locus & transport delay margins, CARE LQR state feedback (Q vs R), recursive Kalman sensor fusion & 2-link manipulator inverse kinematics"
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
