import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AudioWaveform,
  BookMarked,
  BookOpen,
  Compass,
  Film,
  Grid2x2,
  Layers,
  Map,
  PictureInPicture2,
  Radio,
  Sparkles,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, SIGNALS_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, SignalsCurriculum, SignalsLabAction, StudioVideoItem } from "../../core/types";
import { useVideoStudio } from "../../core/VideoStudioContext";
import { SIGNALS_CODEX_CHAPTERS } from "./codexData";
import { Fft2dImageLab } from "./components/Fft2dImageLab";
import { FourierSpectrogramLab } from "./components/FourierSpectrogramLab";
import { NyquistAliasingLab } from "./components/NyquistAliasingLab";
import { ZPlaneFilterLab } from "./components/ZPlaneFilterLab";

type SignalsTab =
  | "overview"
  | "codex"
  | "labs"
  | "fourier-lab"
  | "nyquist-lab"
  | "zplane-lab"
  | "fft2d-lab"
  | "drills"
  | "atlas";

const VALID_TABS: SignalsTab[] = [
  "overview",
  "codex",
  "labs",
  "fourier-lab",
  "nyquist-lab",
  "zplane-lab",
  "fft2d-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<SignalsTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "fourier-lab": "Fourier & Spectrogram",
  "nyquist-lab": "Nyquist & Windows",
  "zplane-lab": "Z-Plane Filter",
  "fft2d-lab": "2D FFT k-Space",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, SignalsTab> = {
  "sig1-fourier": "fourier-lab",
  "sig2-dft-fft": "fourier-lab",
  "sig3-nyquist": "nyquist-lab",
  "sig4-lti-conv": "zplane-lab",
  "sig5-zplane": "zplane-lab",
  "sig6-2d-stft": "fft2d-lab",
};

export function SignalsFactoryApp({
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
  const accent = factory.accent_color || "#22d3ee";
  const { openPiP, openVideoStudio } = useVideoStudio();

  const [curriculum, setCurriculum] = useState<SignalsCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pinnedVideos, setPinnedVideos] = useState<StudioVideoItem[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<SignalsTab>({
    factoryId: "signals",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "signals" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("landmarks");
  const [tutorTopic, setTutorTopic] = useState("Signal Processing, DSP & Acoustics");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [fourierPreset, setFourierPreset] = useState<string>("square_wave");
  const [nyquistPreset, setNyquistPreset] = useState<string>("wagon_wheel_alias");
  const [filterPreset, setFilterPreset] = useState<string>("notch_60hz");
  const [fft2dPreset, setFft2dPreset] = useState<string>("rings_scanlines");
  const [fft2dMask, setFft2dMask] = useState<string>("notch_stripes");

  useEffect(() => {
    Promise.all([
      cogworksApi.getSignalsCurriculum(),
      cogworksApi.getLabProgress("signals"),
      cogworksApi.listVideos().catch(() => ({ videos: [], total: 0, counts_by_factory: {} })),
    ]).then(([curr, labRes, vidRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
      setPinnedVideos(vidRes.videos || []);
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.signals?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `signals-tab-${activeTab}`,
      factoryId: "signals",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, SIGNALS_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = SIGNALS_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as SignalsTab)) setActiveTab(tab as SignalsTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: SignalsLabAction) => {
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
      if (action.fourierPreset) setFourierPreset(action.fourierPreset);
      if (action.nyquistPreset) setNyquistPreset(action.nyquistPreset);
      if (action.filterPreset) setFilterPreset(action.filterPreset);
      if (action.fft2dPreset) setFft2dPreset(action.fft2dPreset);
      if (action.fft2dMask) setFft2dMask(action.fft2dMask);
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
      setActiveTab(demo.tab as SignalsTab);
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
          factoryId: "signals",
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
    (videos: SignalsCurriculum["related_videos"]) => (
      <div className="rounded-2xl border border-cyan-500/25 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Companion Video Library · Signal &amp; Wave Talks
            </div>
            <h3 className="text-sm font-bold text-white">
              Reducible FFT, Adam Neely Harmonics, 3Blue1Brown &amp; Steve Brunton
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openVideoStudio({
                factoryId: "signals",
                factoryName: factory.name,
                factoryAccent: accent,
                initialTab: "curated",
                libraryMode: true,
              })
            }
            className="rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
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
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-left transition hover:border-cyan-500/45 hover:bg-slate-900"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-bold text-white leading-snug">{v.title}</div>
                  <div className="text-[11px] text-cyan-300">
                    {v.channel} · {v.focus}
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10.5px] font-semibold text-slate-200">
                  <PictureInPicture2 className="h-3 w-3 text-cyan-300" />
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
    { id: "overview" as SignalsTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as SignalsTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as SignalsTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "fourier-lab" as SignalsTab,
      label: "Fourier & Audio",
      icon: <AudioWaveform className="h-4 w-4" />,
      tagline: "Synth + Waterfall",
      badge: "Play · FFT",
    },
    {
      id: "nyquist-lab" as SignalsTab,
      label: "Nyquist & Windows",
      icon: <Radio className="h-4 w-4" />,
      tagline: "Alias + Leakage",
      badge: "Play · Sample",
    },
    {
      id: "zplane-lab" as SignalsTab,
      label: "Z-Plane Filter",
      icon: <Activity className="h-4 w-4" />,
      tagline: "Poles + Bode",
      badge: "Play · IIR/FIR",
    },
    {
      id: "fft2d-lab" as SignalsTab,
      label: "2D FFT k-Space",
      icon: <Grid2x2 className="h-4 w-4" />,
      tagline: "Paintable Mask",
      badge: "Play · 2D",
    },
    { id: "drills" as SignalsTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as SignalsTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.signals?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("signals", activeTab);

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
        label: `DSP Landmarks (${curriculum.landmarks.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.landmarks.map((lm) => (
              <div key={lm.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{lm.title}</div>
                <div className="text-cyan-300">{lm.finding}</div>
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
                <div className="text-[11px] text-cyan-300">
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
            steps={SIGNALS_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleNavigate(a as SignalsLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading Signal Processing, DSP &amp; Acoustics...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-5">
                <LoreExploreMapTab
                  accentColor={accent}
                  eyebrowIcon={<Sparkles className="h-3.5 w-3.5" />}
                  eyebrow="Lore · Physics & Space · Fourier, Sampling, Filters & 2D k-Space"
                  headline="See Every Wave, Echo & Image Through Frequency Geometry"
                  description="Synthesize harmonics with live WebAudio & FFT waterfalls, break Nyquist sampling into backward phantom aliases, sculpt surgical 60 Hz notches on the complex Z-plane, and erase periodic stripes directly in 2D image k-space."
                  exploredCount={exploredCount}
                  heroActions={[
                    {
                      title: "Launch Fourier Synth & Waterfall Spectrogram",
                      subtitle: "Sculpt 8 harmonics live with optional muted-by-default WebAudio",
                      highlight: true,
                      onClick: () => setActiveTab("fourier-lab"),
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
                  onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "fourier-lab" })}
                />
                {curriculum.related_videos.length > 0 && renderFrontierTalksGrid(curriculum.related_videos)}
              </div>
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="signals"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={SIGNALS_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="signals"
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

            {activeTab === "fourier-lab" && (
              <FourierSpectrogramLab
                presets={curriculum.fourier_presets}
                initialPreset={fourierPreset}
              />
            )}

            {activeTab === "nyquist-lab" && (
              <NyquistAliasingLab
                presets={curriculum.nyquist_presets}
                initialPreset={nyquistPreset}
              />
            )}

            {activeTab === "zplane-lab" && (
              <ZPlaneFilterLab
                presets={curriculum.filter_presets}
                initialPreset={filterPreset}
              />
            )}

            {activeTab === "fft2d-lab" && (
              <Fft2dImageLab
                presets={curriculum.fft2d_presets}
                initialPreset={fft2dPreset}
                initialMask={fft2dMask}
              />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="signals"
                accentColor={accent}
                quizTitle="DSP, Fourier & Acoustics Recall Checks"
                rubricTitle="Open-Ended Nyquist, Convolution & Z-Plane Synthesis"
                rubricPlaceholder="Explain why analog anti-aliasing precedes ADC sampling, how Z-plane unit-circle zeros notch 60 Hz hum cleanly, or why 2D k-space isolates periodic stripes..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="signals"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter FFT, Parseval, Nyquist, Aliasing, Hann, BIBO, Z-Plane, Gabor, k-Space..."
                tutorContextKey="signals-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Signal Processing, DSP & Acoustics: Fourier orthogonality & Gibbs, Cooley–Tukey O(N log N) FFT, Nyquist–Shannon sampling & Hann/Blackman window leakage, LTI impulse responses & BIBO stability, Z-plane pole–zero biquad filters & 2D k-space image surgery"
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
