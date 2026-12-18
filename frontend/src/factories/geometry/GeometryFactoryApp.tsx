import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookMarked,
  BookOpen,
  Box,
  Compass,
  Film,
  Layers,
  Map,
  Orbit,
  PictureInPicture2,
  Triangle,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GEOMETRY_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type {
  FactoryInfo,
  GeometryCurriculum,
  GeometryLabAction,
  StudioVideoItem,
} from "../../core/types";
import { useVideoStudio } from "../../core/VideoStudioContext";
import { GEOMETRY_CODEX_CHAPTERS } from "./codexData";
import { ConicSectionsLab } from "./components/ConicSectionsLab";
import { Spatial3DLab } from "./components/Spatial3DLab";
import { TriangleSolverLab } from "./components/TriangleSolverLab";
import { UnitCircleLab } from "./components/UnitCircleLab";

type GeometryTab =
  | "overview"
  | "codex"
  | "labs"
  | "unit-circle-lab"
  | "triangle-lab"
  | "conics-lab"
  | "spatial-lab"
  | "drills"
  | "atlas";

const VALID_TABS: GeometryTab[] = [
  "overview",
  "codex",
  "labs",
  "unit-circle-lab",
  "triangle-lab",
  "conics-lab",
  "spatial-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<GeometryTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "unit-circle-lab": "Unit Circle & Waves",
  "triangle-lab": "Triangles & Cosines",
  "conics-lab": "Conic Orbits",
  "spatial-lab": "3D Square–Cube",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, GeometryTab> = {
  "geo1-angles-triangles": "triangle-lab",
  "geo2-pythagoras-cosines": "triangle-lab",
  "geo3-unit-circle": "unit-circle-lab",
  "geo4-trig-waves": "unit-circle-lab",
  "geo5-conics-foci": "conics-lab",
  "geo6-spatial-3d": "spatial-lab",
};

export function GeometryFactoryApp({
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
  const accent = factory.accent_color || "#38bdf8";
  const { openPiP, openVideoStudio } = useVideoStudio();

  const [curriculum, setCurriculum] = useState<GeometryCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pinnedVideos, setPinnedVideos] = useState<StudioVideoItem[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<GeometryTab>({
    factoryId: "geometry",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "geometry" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("landmarks");

  const [unitCirclePreset, setUnitCirclePreset] = useState<string>("special_30_deg");
  const [trianglePreset, setTrianglePreset] = useState<string>("pythagorean_345");
  const [conicPreset, setConicPreset] = useState<string>("kepler_ellipse");
  const [spatialPreset, setSpatialPreset] = useState<string>("double_cube_8x_volume");

  const [tutorTopic, setTutorTopic] = useState<string>(
    "Euclidean Proofs, Unit Circle Trigonometry, Conic Sections & 3D Square–Cube Scaling"
  );
  const [pendingPrompt, setPendingPrompt] = useState<string>("");

  const refreshPins = useCallback(() => {
    cogworksApi.listVideos({ factory_id: "geometry" }).then((r) => setPinnedVideos(r.videos || [])).catch(() => {});
  }, []);

  useEffect(() => {
    cogworksApi
      .getGeometryCurriculum()
      .then((c) => {
        setCurriculum(c);
        if (c.labs[0]) setActiveLabId(c.labs[0].id);
      })
      .catch(() => {});
    cogworksApi.getLabProgress("geometry").then((r) => setCompletedSteps(r.completed_steps || {})).catch(() => {});
    refreshPins();
    const onVideosChanged = () => refreshPins();
    window.addEventListener("cogworks:videos-changed", onVideosChanged);
    return () => window.removeEventListener("cogworks:videos-changed", onVideosChanged);
  }, [refreshPins]);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.geometry?.sandboxLabels?.[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `geometry-${activeTab}`,
      factoryId: "geometry",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, GEOMETRY_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = GEOMETRY_TOUR_STEPS[clamped];
      const act = step?.action;
      if (act?.unitCirclePreset) setUnitCirclePreset(act.unitCirclePreset);
      if (act?.trianglePreset) setTrianglePreset(act.trianglePreset);
      if (act?.conicPreset) setConicPreset(act.conicPreset);
      if (act?.spatialPreset) setSpatialPreset(act.spatialPreset);
      if (act?.tab && VALID_TABS.includes(act.tab as GeometryTab)) setActiveTab(act.tab as GeometryTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: GeometryLabAction) => {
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
      if (action.unitCirclePreset) setUnitCirclePreset(action.unitCirclePreset);
      if (action.trianglePreset) setTrianglePreset(action.trianglePreset);
      if (action.conicPreset) setConicPreset(action.conicPreset);
      if (action.spatialPreset) setSpatialPreset(action.spatialPreset);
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
      setActiveTab(demo.tab as GeometryTab);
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
          factoryId: "geometry",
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
    (videos: GeometryCurriculum["related_videos"]) => (
      <div className="rounded-2xl border border-sky-500/25 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400 inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Companion Video Library · Triangles, Unit Circle &amp; Kepler Geometry
            </div>
            <h3 className="text-sm font-bold text-white">
              3Blue1Brown Visual Trigonometry, Pythagorean Lattices &amp; Conic Section Intuition
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openVideoStudio({
                factoryId: "geometry",
                factoryName: factory.name,
                factoryAccent: accent,
                initialTab: "curated",
                libraryMode: true,
              })
            }
            className="rounded-xl border border-sky-500/35 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/20"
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
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-left transition hover:border-sky-500/45 hover:bg-slate-900"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-bold text-white leading-snug">{v.title}</div>
                  <div className="text-[11px] text-sky-300">
                    {v.channel} · {v.focus}
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10.5px] font-semibold text-slate-200">
                  <PictureInPicture2 className="h-3 w-3 text-sky-300" />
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
    { id: "overview" as GeometryTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as GeometryTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as GeometryTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "unit-circle-lab" as GeometryTab,
      label: "Unit Circle & Waves",
      icon: <Compass className="h-4 w-4" />,
      tagline: "Radians, ASTC & Sine",
      badge: "Play · Trig",
    },
    {
      id: "triangle-lab" as GeometryTab,
      label: "Triangles & Cosines",
      icon: <Triangle className="h-4 w-4" />,
      tagline: "a² + b² − 2ab cos C",
      badge: "Play · Tri",
    },
    {
      id: "conics-lab" as GeometryTab,
      label: "Conic Orbits",
      icon: <Orbit className="h-4 w-4" />,
      tagline: "Eccentricity e=0..2.2",
      badge: "Play · Orbit",
    },
    {
      id: "spatial-lab" as GeometryTab,
      label: "3D Square–Cube",
      icon: <Box className="h-4 w-4" />,
      tagline: "k² Area vs k³ Vol",
      badge: "Play · 3D",
    },
    { id: "drills" as GeometryTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as GeometryTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.geometry?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("geometry", activeTab);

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
        label: `Geometric Milestones (${curriculum.landmarks.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.landmarks.map((lm) => (
              <div key={lm.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{lm.title}</div>
                <div className="text-sky-300">{lm.finding}</div>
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
                <div className="text-[11px] text-sky-300">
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
            steps={GEOMETRY_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleNavigate(a as GeometryLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading Visual Geometry, Trigonometry &amp; Spatial Intuition...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-5">
                <LoreExploreMapTab
                  accentColor={accent}
                  eyebrowIcon={<Compass className="h-3.5 w-3.5" />}
                  eyebrow="Lore · Math Foundations · Triangles, Unit Circle, Conics & 3D Scaling"
                  headline="See Why Space, Angles, Waves & Orbits Obey Visual Symmetry"
                  description="Connect Euclidean proofs & Law of Cosines straight into Unit Circle coordinates, watch rotating dots unroll into sine waves, sweep polar eccentricity across parabolic escape, and test Galileo's k² vs k³ scaling live in 3D."
                  exploredCount={exploredCount}
                  heroActions={[
                    {
                      title: "Launch Unit Circle & Unrolled Waves Lab",
                      subtitle: "Spin angles across ASTC quadrants & trigger tan(90°)",
                      highlight: true,
                      onClick: () => setActiveTab("unit-circle-lab"),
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
                  onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "unit-circle-lab" })}
                />
                {curriculum.related_videos.length > 0 && renderFrontierTalksGrid(curriculum.related_videos)}
              </div>
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="geometry"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={GEOMETRY_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="geometry"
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

            {activeTab === "unit-circle-lab" && (
              <UnitCircleLab presets={curriculum.unit_circle_presets} initialPreset={unitCirclePreset} />
            )}

            {activeTab === "triangle-lab" && (
              <TriangleSolverLab presets={curriculum.triangle_presets} initialPreset={trianglePreset} />
            )}

            {activeTab === "conics-lab" && (
              <ConicSectionsLab presets={curriculum.conics_presets} initialPreset={conicPreset} />
            )}

            {activeTab === "spatial-lab" && (
              <Spatial3DLab presets={curriculum.spatial_presets} initialPreset={spatialPreset} />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="geometry"
                accentColor={accent}
                quizTitle="Triangle Proofs, Unit Circle Signs, Conics & 3D Square–Cube Checks"
                rubricTitle="Open-Ended Geometric Proof, Trig & Spatial Intuition Synthesis"
                rubricPlaceholder="Prove why triangle interior angles sum to 180°, derive cos(C) < 0 widening obtuse c², or explain why doubling scale k halves surface-to-volume ratio..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="geometry"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter Triangle Inequality, Law of Cosines, Radian, ASTC, Tangent Asymptote, Eccentricity, Square-Cube Law..."
                tutorContextKey="geometry-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Visual Geometry, Trigonometry & Spatial Intuition: Euclidean triangle proofs & rigidity, Law of Cosines c²=a²+b²-2ab cos C, Unit Circle radians & ASTC signs, Sinusoidal wave unrolling, Polar conics r=p/(1+e cos θ), Galileo Square-Cube k² vs k³ scaling & 3D orthographic rotations"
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
