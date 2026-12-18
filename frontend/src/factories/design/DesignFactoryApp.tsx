import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Aperture,
  BookMarked,
  BookOpen,
  Compass,
  Film,
  Layers,
  LayoutGrid,
  Map,
  Palette,
  PictureInPicture2,
  Type,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { DESIGN_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { DesignCurriculum, DesignLabAction, FactoryInfo, StudioVideoItem } from "../../core/types";
import { useVideoStudio } from "../../core/VideoStudioContext";
import { DESIGN_CODEX_CHAPTERS } from "./codexData";
import { CameraOpticsLab } from "./components/CameraOpticsLab";
import { ColorContrastLab } from "./components/ColorContrastLab";
import { GestaltHierarchyLab } from "./components/GestaltHierarchyLab";
import { TypographyGridLab } from "./components/TypographyGridLab";

type DesignTab =
  | "overview"
  | "codex"
  | "labs"
  | "color-lab"
  | "type-lab"
  | "gestalt-lab"
  | "optics-lab"
  | "drills"
  | "atlas";

const VALID_TABS: DesignTab[] = [
  "overview",
  "codex",
  "labs",
  "color-lab",
  "type-lab",
  "gestalt-lab",
  "optics-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<DesignTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "color-lab": "Color & WCAG",
  "type-lab": "Type & Grid",
  "gestalt-lab": "Gestalt Pop-Out",
  "optics-lab": "Camera Optics",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, DesignTab> = {
  "des1-color-perceptual": "color-lab",
  "des2-contrast-wcag": "color-lab",
  "des3-type-scale": "type-lab",
  "des4-optical-grid": "type-lab",
  "des5-gestalt-hierarchy": "gestalt-lab",
  "des6-camera-optics": "optics-lab",
};

export function DesignFactoryApp({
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
  const accent = factory.accent_color || "#f472b6";
  const { openPiP, openVideoStudio } = useVideoStudio();

  const [curriculum, setCurriculum] = useState<DesignCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pinnedVideos, setPinnedVideos] = useState<StudioVideoItem[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<DesignTab>({
    factoryId: "design",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "design" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("landmarks");

  const [colorPreset, setColorPreset] = useState<string>("hsl_blue_vs_yellow_trap");
  const [typePreset, setTypePreset] = useState<string>("editorial_major_third");
  const [gestaltPreset, setGestaltPreset] = useState<string>("crisp_proximity_clusters");
  const [opticsPreset, setOpticsPreset] = useState<string>("portrait_85mm_bokeh");

  const [tutorTopic, setTutorTopic] = useState<string>(
    "OKLCH Perceptual Color, Modular Type Grids, Gestalt Hierarchy & Camera Optics"
  );
  const [pendingPrompt, setPendingPrompt] = useState<string>("");

  const refreshPins = useCallback(() => {
    cogworksApi.listVideos({ factory_id: "design" }).then((r) => setPinnedVideos(r.videos || [])).catch(() => {});
  }, []);

  useEffect(() => {
    cogworksApi
      .getDesignCurriculum()
      .then((c) => {
        setCurriculum(c);
        if (c.labs[0]) setActiveLabId(c.labs[0].id);
      })
      .catch(() => {});
    cogworksApi.getLabProgress("design").then((r) => setCompletedSteps(r.completed_steps || {})).catch(() => {});
    refreshPins();
    const onVideosChanged = () => refreshPins();
    window.addEventListener("cogworks:videos-changed", onVideosChanged);
    return () => window.removeEventListener("cogworks:videos-changed", onVideosChanged);
  }, [refreshPins]);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.design?.sandboxLabels?.[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `design-${activeTab}`,
      factoryId: "design",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, DESIGN_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = DESIGN_TOUR_STEPS[clamped];
      const act = step?.action;
      if (act?.colorPreset) setColorPreset(act.colorPreset);
      if (act?.typePreset) setTypePreset(act.typePreset);
      if (act?.gestaltPreset) setGestaltPreset(act.gestaltPreset);
      if (act?.opticsPreset) setOpticsPreset(act.opticsPreset);
      if (act?.tab && VALID_TABS.includes(act.tab as DesignTab)) setActiveTab(act.tab as DesignTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: DesignLabAction) => {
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
      if (action.colorPreset) setColorPreset(action.colorPreset);
      if (action.typePreset) setTypePreset(action.typePreset);
      if (action.gestaltPreset) setGestaltPreset(action.gestaltPreset);
      if (action.opticsPreset) setOpticsPreset(action.opticsPreset);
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
      setActiveTab(demo.tab as DesignTab);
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
          factoryId: "design",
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
    (videos: DesignCurriculum["related_videos"]) => (
      <div className="rounded-2xl border border-pink-500/25 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-pink-400 inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Companion Video Library · Color Science, Type, Composition &amp; Lens Optics
            </div>
            <h3 className="text-sm font-bold text-white">
              OKLCH Perceptual Color, Typographic Hierarchy, Layout Craft &amp; Camera Aperture Physics
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openVideoStudio({
                factoryId: "design",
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
    { id: "overview" as DesignTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as DesignTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as DesignTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "color-lab" as DesignTab,
      label: "Color & WCAG",
      icon: <Palette className="h-4 w-4" />,
      tagline: "OKLCH vs HSL Sweep",
      badge: "Play · Color",
    },
    {
      id: "type-lab" as DesignTab,
      label: "Type & Grid",
      icon: <Type className="h-4 w-4" />,
      tagline: "Measure & 8px Rhythm",
      badge: "Play · Type",
    },
    {
      id: "gestalt-lab" as DesignTab,
      label: "Gestalt Pop-Out",
      icon: <LayoutGrid className="h-4 w-4" />,
      tagline: "Proximity & Salience",
      badge: "Play · Layout",
    },
    {
      id: "optics-lab" as DesignTab,
      label: "Camera Optics",
      icon: <Aperture className="h-4 w-4" />,
      tagline: "DoF & Hyperfocal Blur",
      badge: "Play · Lens",
    },
    { id: "drills" as DesignTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as DesignTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.design?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("design", activeTab);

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
        label: `Color, Type & Optical Milestones (${curriculum.landmarks.length})`,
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
            steps={DESIGN_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleNavigate(a as DesignLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading Visual Design, Typography &amp; Color Science...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-5">
                <LoreExploreMapTab
                  accentColor={accent}
                  eyebrowIcon={<Palette className="h-3.5 w-3.5" />}
                  eyebrow="Lore · Visual Design & Optics · OKLCH, Typography, Gestalt & DoF"
                  headline="Calibrate Light, Rhythm, Hierarchy & Focus So Eyes Read Effortlessly"
                  description="Expose HSL's yellow-vs-blue luminance trap with perceptual OKLCH & WCAG contrast, snap modular typographic hierarchies onto 8px baselines across 45–75 ch columns, measure Gestalt whitespace pop-out & solve razor bokeh vs hyperfocal infinity."
                  exploredCount={exploredCount}
                  heroActions={[
                    {
                      title: "Launch OKLCH vs HSL & WCAG Contrast Lab",
                      subtitle: "Sweep 12 hues at fixed L and test AAA legibility live",
                      highlight: true,
                      onClick: () => setActiveTab("color-lab"),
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
                  onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "color-lab" })}
                />
                {curriculum.related_videos.length > 0 && renderFrontierTalksGrid(curriculum.related_videos)}
              </div>
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="design"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={DESIGN_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="design"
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

            {activeTab === "color-lab" && (
              <ColorContrastLab presets={curriculum.color_presets} initialPreset={colorPreset} />
            )}

            {activeTab === "type-lab" && (
              <TypographyGridLab presets={curriculum.type_presets} initialPreset={typePreset} />
            )}

            {activeTab === "gestalt-lab" && (
              <GestaltHierarchyLab presets={curriculum.gestalt_presets} initialPreset={gestaltPreset} />
            )}

            {activeTab === "optics-lab" && (
              <CameraOpticsLab presets={curriculum.optics_presets} initialPreset={opticsPreset} />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="design"
                accentColor={accent}
                quizTitle="OKLCH Contrast, Modular Scales, Optical Grids & Thin-Lens Checks"
                rubricTitle="Open-Ended Perceptual Design, Typography & Optics Synthesis"
                rubricPlaceholder="Explain why HSL yellow/blue fails uniform palettes, how +2% overshoot rescues 'O' heights, or why hyperfocal focusing keeps near and infinity sharp..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="design"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter OKLCH, WCAG, Gamma, Modular Scale, Measure, Overshoot, 8px Grid, Gestalt Proximity, Hyperfocal, CoC, Bokeh..."
                tutorContextKey="design-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Visual Design, Typography & Color Science: sRGB gamma vs OKLCH perceptual uniformity & WCAG 2.1 contrast, Modular type scales, Bringhurst 45-75ch measure & +2% optical overshoot, Gestalt proximity/common-region/pop-out hierarchy, Thin-lens f/N entrance pupil bokeh & hyperfocal DoF"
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
