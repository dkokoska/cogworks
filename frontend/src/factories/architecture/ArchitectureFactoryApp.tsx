import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookMarked,
  BookOpen,
  Compass,
  Film,
  GitFork,
  Layers,
  Map,
  PictureInPicture2,
  Sun,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { ARCHITECTURE_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { ArchitectureCurriculum, ArchitectureLabAction, FactoryInfo, StudioVideoItem } from "../../core/types";
import { useVideoStudio } from "../../core/VideoStudioContext";
import { ARCHITECTURE_CODEX_CHAPTERS } from "./codexData";
import { BraessTrafficLab } from "./components/BraessTrafficLab";
import { PassiveSolarLab } from "./components/PassiveSolarLab";
import { SeismicDamperLab } from "./components/SeismicDamperLab";
import { TrussStressLab } from "./components/TrussStressLab";

type ArchitectureTab =
  | "overview"
  | "codex"
  | "labs"
  | "truss-lab"
  | "braess-lab"
  | "solar-lab"
  | "seismic-lab"
  | "drills"
  | "atlas";

const VALID_TABS: ArchitectureTab[] = [
  "overview",
  "codex",
  "labs",
  "truss-lab",
  "braess-lab",
  "solar-lab",
  "seismic-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<ArchitectureTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "truss-lab": "Truss Statics",
  "braess-lab": "Braess Traffic",
  "solar-lab": "Passive Solar",
  "seismic-lab": "Seismic TMD",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, ArchitectureTab> = {
  "arch1-truss-statics": "truss-lab",
  "arch2-arches-beams": "truss-lab",
  "arch3-urban-braess": "braess-lab",
  "arch4-solar-envelope": "solar-lab",
  "arch5-seismic-dampers": "seismic-lab",
  "arch6-urban-ecology": "braess-lab",
};

export function ArchitectureFactoryApp({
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
  const accent = factory.accent_color || "#fbbf24";
  const { openPiP, openVideoStudio } = useVideoStudio();

  const [curriculum, setCurriculum] = useState<ArchitectureCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pinnedVideos, setPinnedVideos] = useState<StudioVideoItem[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<ArchitectureTab>({
    factoryId: "architecture",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "architecture" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("landmarks");

  const [trussPreset, setTrussPreset] = useState<string>("balanced_warren_center");
  const [braessPreset, setBraessPreset] = useState<string>("braess_shortcut_paradox");
  const [solarPreset, setSolarPreset] = useState<string>("passive_winter_harvest");
  const [seismicPreset, setSeismicPreset] = useState<string>("taipei_tmd_tuned");

  const [tutorTopic, setTutorTopic] = useState<string>("Truss Statics, Braess's Paradox, Passive Solar & Seismic TMD");
  const [pendingPrompt, setPendingPrompt] = useState<string>("");

  const refreshPins = useCallback(() => {
    cogworksApi.listVideos({ factory_id: "architecture" }).then((r) => setPinnedVideos(r.videos || [])).catch(() => {});
  }, []);

  useEffect(() => {
    cogworksApi
      .getArchitectureCurriculum()
      .then((c) => {
        setCurriculum(c);
        if (c.labs[0]) setActiveLabId(c.labs[0].id);
      })
      .catch(() => {});
    cogworksApi.getLabProgress("architecture").then((r) => setCompletedSteps(r.completed_steps || {})).catch(() => {});
    refreshPins();
    const onVideosChanged = () => refreshPins();
    window.addEventListener("cogworks:videos-changed", onVideosChanged);
    return () => window.removeEventListener("cogworks:videos-changed", onVideosChanged);
  }, [refreshPins]);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.architecture?.sandboxLabels?.[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `architecture-${activeTab}`,
      factoryId: "architecture",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, ARCHITECTURE_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = ARCHITECTURE_TOUR_STEPS[clamped];
      const act = step?.action;
      if (act?.trussPreset) setTrussPreset(act.trussPreset);
      if (act?.braessPreset) setBraessPreset(act.braessPreset);
      if (act?.solarPreset) setSolarPreset(act.solarPreset);
      if (act?.seismicPreset) setSeismicPreset(act.seismicPreset);
      if (act?.tab && VALID_TABS.includes(act.tab as ArchitectureTab)) setActiveTab(act.tab as ArchitectureTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: ArchitectureLabAction) => {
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
      if (action.trussPreset) setTrussPreset(action.trussPreset);
      if (action.braessPreset) setBraessPreset(action.braessPreset);
      if (action.solarPreset) setSolarPreset(action.solarPreset);
      if (action.seismicPreset) setSeismicPreset(action.seismicPreset);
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
      setActiveTab(demo.tab as ArchitectureTab);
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
          factoryId: "architecture",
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
    (videos: ArchitectureCurriculum["related_videos"]) => (
      <div className="rounded-2xl border border-amber-500/25 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400 inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Companion Video Library · Practical Engineering &amp; Urban Networks
            </div>
            <h3 className="text-sm font-bold text-white">
              Bridges &amp; Load Paths, Braess&apos;s Paradox, Taipei 101 TMD &amp; Earthquake Base Isolation
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openVideoStudio({
                factoryId: "architecture",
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
    { id: "overview" as ArchitectureTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as ArchitectureTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as ArchitectureTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "truss-lab" as ArchitectureTab,
      label: "Truss Statics",
      icon: <Compass className="h-4 w-4" />,
      tagline: "11-Bar Tension/Comp",
      badge: "Play · Truss",
    },
    {
      id: "braess-lab" as ArchitectureTab,
      label: "Braess Traffic",
      icon: <GitFork className="h-4 w-4" />,
      tagline: "Wardrop Nash Paradox",
      badge: "Play · Urban",
    },
    {
      id: "solar-lab" as ArchitectureTab,
      label: "Passive Solar",
      icon: <Sun className="h-4 w-4" />,
      tagline: "Eaves & Thermal Mass",
      badge: "Play · Solar",
    },
    {
      id: "seismic-lab" as ArchitectureTab,
      label: "Seismic TMD",
      icon: <Activity className="h-4 w-4" />,
      tagline: "Pendulum & Isolation",
      badge: "Play · Modal",
    },
    { id: "drills" as ArchitectureTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as ArchitectureTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.architecture?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("architecture", activeTab);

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
        label: `Structural Milestones (${curriculum.landmarks.length})`,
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
            steps={ARCHITECTURE_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleNavigate(a as ArchitectureLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading Architecture, Structures &amp; Urban Systems...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-5">
                <LoreExploreMapTab
                  accentColor={accent}
                  eyebrowIcon={<Compass className="h-3.5 w-3.5" />}
                  eyebrow="Lore · Applied Structures & Cities · Trusses, Braess, Solar & Seismic TMD"
                  headline="Shape Steel, Streets & Thermal Mass So Physics Works For You"
                  description="Solve 11-member Warren bridge trusses live, close one highway link to speed every commuter in Braess's Paradox, calibrate roof overhangs across 73° vs 27° solstices, and tame 25x skyscraper sway via Tuned Mass Dampers."
                  exploredCount={exploredCount}
                  heroActions={[
                    {
                      title: "Launch 2D Warren Truss Solver",
                      subtitle: "Trace tension vs compression struts & watch shallow spans overload",
                      highlight: true,
                      onClick: () => setActiveTab("truss-lab"),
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
                  onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "truss-lab" })}
                />
                {curriculum.related_videos.length > 0 && renderFrontierTalksGrid(curriculum.related_videos)}
              </div>
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="architecture"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={ARCHITECTURE_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="architecture"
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

            {activeTab === "truss-lab" && (
              <TrussStressLab
                presets={curriculum.truss_presets}
                initialPreset={trussPreset}
              />
            )}

            {activeTab === "braess-lab" && (
              <BraessTrafficLab
                presets={curriculum.braess_presets}
                initialPreset={braessPreset}
              />
            )}

            {activeTab === "solar-lab" && (
              <PassiveSolarLab
                presets={curriculum.solar_presets}
                initialPreset={solarPreset}
              />
            )}

            {activeTab === "seismic-lab" && (
              <SeismicDamperLab
                presets={curriculum.seismic_presets}
                initialPreset={seismicPreset}
              />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="architecture"
                accentColor={accent}
                quizTitle="Trusses, Braess Traffic, Passive Solar & Seismic TMD Checks"
                rubricTitle="Open-Ended Structural Geometry & Urban Systems Synthesis"
                rubricPlaceholder="Explain why deepening a bridge cuts chord forces, how road closure solves Braess's Paradox, or how Taipei 101's TMD splits resonant peaks..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="architecture"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter Warren Truss, Euler Buckling, Catenary, Braess Paradox, Wardrop, Pigouvian Toll, Thermal Mass, Tuned Mass Damper..."
                tutorContextKey="architecture-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Architecture, Structures & Urban Systems: Method of Joints 2D Warren Trusses, Hooke Inverted Catenaries & Euler Column Buckling, Braess's Paradox Wardrop Traffic & Pigouvian Tolls, 73°/27° Solstice Passive Solar Eaves & Concrete Thermal Flywheels, Den Hartog Seismic Tuned Mass Dampers & Elastomeric Base Isolation"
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
