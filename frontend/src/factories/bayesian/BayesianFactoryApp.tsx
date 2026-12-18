import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookMarked,
  BookOpen,
  Compass,
  Film,
  GitBranch,
  Layers,
  Map,
  PictureInPicture2,
  Sparkles,
  Target,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, BAYESIAN_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { BayesianCurriculum, BayesianLabAction, FactoryInfo, StudioVideoItem } from "../../core/types";
import { useVideoStudio } from "../../core/VideoStudioContext";
import { BAYESIAN_CODEX_CHAPTERS } from "./codexData";
import { ActiveInferenceLab } from "./components/ActiveInferenceLab";
import { BanditThompsonLab } from "./components/BanditThompsonLab";
import { CausalSurgeryLab } from "./components/CausalSurgeryLab";
import { McmcSamplerLab } from "./components/McmcSamplerLab";

type BayesianTab =
  | "overview"
  | "codex"
  | "labs"
  | "mcmc-lab"
  | "causal-lab"
  | "activeinf-lab"
  | "bandits-lab"
  | "drills"
  | "atlas";

const VALID_TABS: BayesianTab[] = [
  "overview",
  "codex",
  "labs",
  "mcmc-lab",
  "causal-lab",
  "activeinf-lab",
  "bandits-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<BayesianTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "mcmc-lab": "MCMC & HMC",
  "causal-lab": "Causal Surgery",
  "activeinf-lab": "Active Inference",
  "bandits-lab": "Thompson Bandits",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, BayesianTab> = {
  "bay1-conjugate": "bandits-lab",
  "bay2-mcmc-hmc": "mcmc-lab",
  "bay3-variational": "activeinf-lab",
  "bay4-causal-do": "causal-lab",
  "bay5-active-inf": "activeinf-lab",
  "bay6-bandits": "bandits-lab",
};

export function BayesianFactoryApp({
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
  const accent = factory.accent_color || "#818cf8";
  const { openPiP, openVideoStudio } = useVideoStudio();

  const [curriculum, setCurriculum] = useState<BayesianCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pinnedVideos, setPinnedVideos] = useState<StudioVideoItem[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<BayesianTab>({
    factoryId: "bayesian",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "bayesian" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("landmarks");
  const [tutorTopic, setTutorTopic] = useState("Active Inference, Bayesian MCMC & Causal Discovery");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [mcmcPreset, setMcmcPreset] = useState<string>("banana_hmc");
  const [causalPreset, setCausalPreset] = useState<string>("confounder_simpson");
  const [activeInfPreset, setActiveInfPreset] = useState<string>("active_epistemic_cue");
  const [banditPreset, setBanditPreset] = useState<string>("thompson_optimal");

  useEffect(() => {
    Promise.all([
      cogworksApi.getBayesianCurriculum(),
      cogworksApi.getLabProgress("bayesian"),
      cogworksApi.listVideos().catch(() => ({ videos: [], total: 0, counts_by_factory: {} })),
    ]).then(([curr, labRes, vidRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
      setPinnedVideos(vidRes.videos || []);
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.bayesian?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `bayesian-tab-${activeTab}`,
      factoryId: "bayesian",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, BAYESIAN_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = BAYESIAN_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as BayesianTab)) setActiveTab(tab as BayesianTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: BayesianLabAction) => {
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
      if (action.mcmcPreset) setMcmcPreset(action.mcmcPreset);
      if (action.causalPreset) setCausalPreset(action.causalPreset);
      if (action.activeInfPreset) setActiveInfPreset(action.activeInfPreset);
      if (action.banditPreset) setBanditPreset(action.banditPreset);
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
      setActiveTab(demo.tab as BayesianTab);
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
          factoryId: "bayesian",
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
    (videos: BayesianCurriculum["related_videos"]) => (
      <div className="rounded-2xl border border-indigo-500/25 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Companion Video Library · Bayesian &amp; Predictive Minds Talks
            </div>
            <h3 className="text-sm font-bold text-white">
              3Blue1Brown Bayes Geometry, Ritvikmath MCMC &amp; Joscha Bach Predictive Processing
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openVideoStudio({
                factoryId: "bayesian",
                factoryName: factory.name,
                factoryAccent: accent,
                initialTab: "curated",
                libraryMode: true,
              })
            }
            className="rounded-xl border border-indigo-500/35 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/20"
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
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-left transition hover:border-indigo-500/45 hover:bg-slate-900"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-bold text-white leading-snug">{v.title}</div>
                  <div className="text-[11px] text-indigo-300">
                    {v.channel} · {v.focus}
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10.5px] font-semibold text-slate-200">
                  <PictureInPicture2 className="h-3 w-3 text-indigo-300" />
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
    { id: "overview" as BayesianTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as BayesianTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as BayesianTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "mcmc-lab" as BayesianTab,
      label: "MCMC & HMC",
      icon: <Activity className="h-4 w-4" />,
      tagline: "MH vs Leapfrog",
      badge: "Play · Sample",
    },
    {
      id: "causal-lab" as BayesianTab,
      label: "Causal Surgery",
      icon: <GitBranch className="h-4 w-4" />,
      tagline: "do(X) + Collider",
      badge: "Play · DAG",
    },
    {
      id: "activeinf-lab" as BayesianTab,
      label: "Active Inference",
      icon: <Sparkles className="h-4 w-4" />,
      tagline: "EFE T-Maze",
      badge: "Play · FEP",
    },
    {
      id: "bandits-lab" as BayesianTab,
      label: "Thompson Bandits",
      icon: <Target className="h-4 w-4" />,
      tagline: "Regret + Drift",
      badge: "Play · Bandit",
    },
    { id: "drills" as BayesianTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as BayesianTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.bayesian?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("bayesian", activeTab);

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
        label: `Bayesian Landmarks (${curriculum.landmarks.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.landmarks.map((lm) => (
              <div key={lm.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{lm.title}</div>
                <div className="text-indigo-300">{lm.finding}</div>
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
                <div className="text-[11px] text-indigo-300">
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
            steps={BAYESIAN_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleNavigate(a as BayesianLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading Active Inference, Bayesian MCMC &amp; Causal Discovery...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-5">
                <LoreExploreMapTab
                  accentColor={accent}
                  eyebrowIcon={<Sparkles className="h-3.5 w-3.5" />}
                  eyebrow="Lore · AI Stack & Uncertainty · HMC, Causal DAGs & Active Inference"
                  headline="Reason, Intervene & Explore Under Uncertainty Like a Scientist"
                  description="Watch Hamiltonian Monte Carlo surf curved banana ridges where random walks stall, cut confounding arrows via Pearl do(X) surgery, let Active Inference curiosity check cues before harvesting, and race Thompson Sampling bandits."
                  exploredCount={exploredCount}
                  heroActions={[
                    {
                      title: "Launch Leapfrog HMC vs MH Workbench",
                      subtitle: "Surf curved probability ridges and compare Effective Sample Size",
                      highlight: true,
                      onClick: () => setActiveTab("mcmc-lab"),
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
                  onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "mcmc-lab" })}
                />
                {curriculum.related_videos.length > 0 && renderFrontierTalksGrid(curriculum.related_videos)}
              </div>
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="bayesian"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={BAYESIAN_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="bayesian"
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

            {activeTab === "mcmc-lab" && (
              <McmcSamplerLab
                presets={curriculum.mcmc_presets}
                initialPreset={mcmcPreset}
              />
            )}

            {activeTab === "causal-lab" && (
              <CausalSurgeryLab
                presets={curriculum.causal_presets}
                initialPreset={causalPreset}
              />
            )}

            {activeTab === "activeinf-lab" && (
              <ActiveInferenceLab
                presets={curriculum.activeinf_presets}
                initialPreset={activeInfPreset}
              />
            )}

            {activeTab === "bandits-lab" && (
              <BanditThompsonLab
                presets={curriculum.bandit_presets}
                initialPreset={banditPreset}
              />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="bayesian"
                accentColor={accent}
                quizTitle="Bayesian Inference, Causality & Bandits Recall Checks"
                rubricTitle="Open-Ended HMC, ELBO, Collider & Free Energy Synthesis"
                rubricPlaceholder="Explain why HMC beats isotropic random walks on banana ridges, how conditioning on a collider fabricates bias, or why Expected Free Energy drives cue exploration..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="bayesian"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter Conjugate, HMC, ELBO, KL, do-Calculus, Collider, Free Energy, Thompson..."
                tutorContextKey="bayesian-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Active Inference, Bayesian MCMC & Causal Discovery: conjugate Beta updates, Metropolis vs Leapfrog HMC on curved typical sets, Variational ELBO & reverse KL mode-seeking, Pearl do(X) surgery & collider traps, Friston Active Inference Expected Free Energy & Thompson Sampling"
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
