import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookMarked,
  BookOpen,
  Compass,
  Film,
  Globe,
  Layers,
  Map,
  Mountain,
  PictureInPicture2,
  Wind,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GEOSCIENCE_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
  GeoscienceCurriculum,
  GeoscienceLabAction,
  StudioVideoItem,
} from "../../core/types";
import { useVideoStudio } from "../../core/VideoStudioContext";
import { GEOSCIENCE_CODEX_CHAPTERS } from "./codexData";
import { CarbonThermohalineLab } from "./components/CarbonThermohalineLab";
import { CoriolisWeatherLab } from "./components/CoriolisWeatherLab";
import { PlateTectonicsLab } from "./components/PlateTectonicsLab";
import { SeismicWavesLab } from "./components/SeismicWavesLab";

type GeoscienceTab =
  | "overview"
  | "codex"
  | "labs"
  | "plate-lab"
  | "seismic-lab"
  | "atmosphere-lab"
  | "climate-lab"
  | "drills"
  | "atlas";

const VALID_TABS: GeoscienceTab[] = [
  "overview",
  "codex",
  "labs",
  "plate-lab",
  "seismic-lab",
  "atmosphere-lab",
  "climate-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<GeoscienceTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "plate-lab": "Plate Tectonics",
  "seismic-lab": "Seismic & Core",
  "atmosphere-lab": "Coriolis & Storms",
  "climate-lab": "Carbon & AMOC",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, GeoscienceTab> = {
  "geo_e1-earth-layers": "plate-lab",
  "geo_e2-seismic-waves": "seismic-lab",
  "geo_e3-rock-cycle": "plate-lab",
  "geo_e4-coriolis-winds": "atmosphere-lab",
  "geo_e5-weather-storms": "atmosphere-lab",
  "geo_e6-oceans-carbon": "climate-lab",
};

export function GeoscienceFactoryApp({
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

  const [curriculum, setCurriculum] = useState<GeoscienceCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pinnedVideos, setPinnedVideos] = useState<StudioVideoItem[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<GeoscienceTab>({
    factoryId: "geoscience",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "geoscience" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("landmarks");

  const [platePreset, setPlatePreset] = useState<string>("mariana_subduction");
  const [seismicPreset, setSeismicPreset] = useState<string>("regional_m7_station");
  const [atmospherePreset, setAtmospherePreset] = useState<string>("cascades_rain_shadow");
  const [climatePreset, setClimatePreset] = useState<string>("holocene_preindustrial");

  const [tutorTopic, setTutorTopic] = useState<string>(
    "Plate Tectonics, P/S Core Tomography, Coriolis Rain Shadows & Carbon–AMOC Climate"
  );
  const [pendingPrompt, setPendingPrompt] = useState<string>("");

  const refreshPins = useCallback(() => {
    cogworksApi.listVideos({ factory_id: "geoscience" }).then((r) => setPinnedVideos(r.videos || [])).catch(() => {});
  }, []);

  useEffect(() => {
    cogworksApi
      .getGeoscienceCurriculum()
      .then((c) => {
        setCurriculum(c);
        if (c.labs[0]) setActiveLabId(c.labs[0].id);
      })
      .catch(() => {});
    cogworksApi.getLabProgress("geoscience").then((r) => setCompletedSteps(r.completed_steps || {})).catch(() => {});
    refreshPins();
    const onVideosChanged = () => refreshPins();
    window.addEventListener("cogworks:videos-changed", onVideosChanged);
    return () => window.removeEventListener("cogworks:videos-changed", onVideosChanged);
  }, [refreshPins]);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.geoscience?.sandboxLabels?.[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `geoscience-${activeTab}`,
      factoryId: "geoscience",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, GEOSCIENCE_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = GEOSCIENCE_TOUR_STEPS[clamped];
      const act = step?.action;
      if (act?.platePreset) setPlatePreset(act.platePreset);
      if (act?.seismicPreset) setSeismicPreset(act.seismicPreset);
      if (act?.atmospherePreset) setAtmospherePreset(act.atmospherePreset);
      if (act?.climatePreset) setClimatePreset(act.climatePreset);
      if (act?.tab && VALID_TABS.includes(act.tab as GeoscienceTab)) setActiveTab(act.tab as GeoscienceTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: GeoscienceLabAction) => {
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
      if (action.platePreset) setPlatePreset(action.platePreset);
      if (action.seismicPreset) setSeismicPreset(action.seismicPreset);
      if (action.atmospherePreset) setAtmospherePreset(action.atmospherePreset);
      if (action.climatePreset) setClimatePreset(action.climatePreset);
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
      setActiveTab(demo.tab as GeoscienceTab);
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
          factoryId: "geoscience",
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
    (videos: GeoscienceCurriculum["related_videos"]) => (
      <div className="rounded-2xl border border-orange-500/25 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-orange-400 inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Companion Video Library · Tectonics, Seismic Waves, Coriolis &amp; Ocean Belts
            </div>
            <h3 className="text-sm font-bold text-white">
              IRIS Seismic Animations, Veritasium Coriolis Physics &amp; Thermohaline Circulation
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openVideoStudio({
                factoryId: "geoscience",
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
    { id: "overview" as GeoscienceTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as GeoscienceTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as GeoscienceTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "plate-lab" as GeoscienceTab,
      label: "Plate Tectonics",
      icon: <Mountain className="h-4 w-4" />,
      tagline: "Trenches vs Mountains",
      badge: "Play · Plates",
    },
    {
      id: "seismic-lab" as GeoscienceTab,
      label: "Seismic & Core",
      icon: <Activity className="h-4 w-4" />,
      tagline: "P-S Lag & 104° Shadow",
      badge: "Play · Quake",
    },
    {
      id: "atmosphere-lab" as GeoscienceTab,
      label: "Coriolis & Storms",
      icon: <Wind className="h-4 w-4" />,
      tagline: "2Ω sin φ & Rain Shadow",
      badge: "Play · Air",
    },
    {
      id: "climate-lab" as GeoscienceTab,
      label: "Carbon & AMOC",
      icon: <Globe className="h-4 w-4" />,
      tagline: "CO₂, Albedo & Sv Pump",
      badge: "Play · Earth",
    },
    { id: "drills" as GeoscienceTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as GeoscienceTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.geoscience?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("geoscience", activeTab);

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
        label: `Earth Science Milestones (${curriculum.landmarks.length})`,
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
            steps={GEOSCIENCE_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleNavigate(a as GeoscienceLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading Earth Science, Geology &amp; Weather Systems...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-5">
                <LoreExploreMapTab
                  accentColor={accent}
                  eyebrowIcon={<Globe className="h-3.5 w-3.5" />}
                  eyebrow="Lore · Earth & Atmosphere · Plates, Core Tomography, Coriolis & AMOC"
                  headline="Decode Earth's Shifting Crust, Liquid Core, Storms & Ocean Conveyors"
                  description="Contrast deep subduction trenches against Himalayan uplift, prove a molten outer core from 104° S-wave shadows, steer Coriolis wind belts & rain shadows across coastal peaks, and balance planetary carbon vs AMOC circulation."
                  exploredCount={exploredCount}
                  heroActions={[
                    {
                      title: "Launch Plate Tectonics & Subduction Simulator",
                      subtitle: "Test Subduction, Collisions, Seafloor Spreading & Transform Quakes",
                      highlight: true,
                      onClick: () => setActiveTab("plate-lab"),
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
                  onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "plate-lab" })}
                />
                {curriculum.related_videos.length > 0 && renderFrontierTalksGrid(curriculum.related_videos)}
              </div>
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="geoscience"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={GEOSCIENCE_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="geoscience"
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

            {activeTab === "plate-lab" && (
              <PlateTectonicsLab presets={curriculum.plate_presets} initialPreset={platePreset} />
            )}

            {activeTab === "seismic-lab" && (
              <SeismicWavesLab presets={curriculum.seismic_presets} initialPreset={seismicPreset} />
            )}

            {activeTab === "atmosphere-lab" && (
              <CoriolisWeatherLab presets={curriculum.atmosphere_presets} initialPreset={atmospherePreset} />
            )}

            {activeTab === "climate-lab" && (
              <CarbonThermohalineLab presets={curriculum.climate_presets} initialPreset={climatePreset} />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="geoscience"
                accentColor={accent}
                quizTitle="Tectonics, S-Wave Core Shadows, Coriolis Rain Shadows & AMOC Checks"
                rubricTitle="Open-Ended Planetary Interior, Atmosphere & Carbon Cycle Synthesis"
                rubricPlaceholder="Explain why shear S-waves vanish past 104°, why mountains bake leeward valleys dry, or how meltwater caps suppress North Atlantic AMOC sinking..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="geoscience"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter Subduction, S-Wave Shadow, Coriolis, Rain Shadow, Foehn, Albedo, AMOC, Thermohaline..."
                tutorContextKey="geoscience-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Earth Science, Geology & Weather Systems: Subduction vs Himalayan uplift, P vs S seismic shadow zones proving liquid outer core, Coriolis 2Ω sin φ spin & equatorial doldrums, wet -6.5 vs dry +9.8 °C/km rain shadows, 5.35 ln(CO2/280), ice-albedo feedback & AMOC Sverdrup collapse"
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
