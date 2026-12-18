import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookMarked,
  BookOpen,
  Compass,
  Film,
  Infinity as InfinityIcon,
  Layers,
  Map,
  Network,
  Orbit,
  PictureInPicture2,
  Shapes,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, TOPOLOGY_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, StudioVideoItem, TopologyCurriculum, TopologyLabAction } from "../../core/types";
import { useVideoStudio } from "../../core/VideoStudioContext";
import { TOPOLOGY_CODEX_CHAPTERS } from "./codexData";
import { EulerGaussBonnetLab } from "./components/EulerGaussBonnetLab";
import { HolonomyGeodesicLab } from "./components/HolonomyGeodesicLab";
import { KnotInvariantLab } from "./components/KnotInvariantLab";
import { PersistentHomologyLab } from "./components/PersistentHomologyLab";

type TopologyTab =
  | "overview"
  | "codex"
  | "labs"
  | "euler-lab"
  | "holonomy-lab"
  | "knots-lab"
  | "tda-lab"
  | "drills"
  | "atlas";

const VALID_TABS: TopologyTab[] = [
  "overview",
  "codex",
  "labs",
  "euler-lab",
  "holonomy-lab",
  "knots-lab",
  "tda-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<TopologyTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "euler-lab": "Euler & Gauss–Bonnet",
  "holonomy-lab": "Geodesic Holonomy",
  "knots-lab": "Knot Invariants",
  "tda-lab": "Persistent Homology",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, TopologyTab> = {
  "top1-invariants": "euler-lab",
  "top2-curvature": "euler-lab",
  "top3-geodesics": "holonomy-lab",
  "top4-knots": "knots-lab",
  "top5-homotopy": "tda-lab",
  "top6-tda": "tda-lab",
};

export function TopologyFactoryApp({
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
  const accent = factory.accent_color || "#c084fc";
  const { openPiP, openVideoStudio } = useVideoStudio();

  const [curriculum, setCurriculum] = useState<TopologyCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pinnedVideos, setPinnedVideos] = useState<StudioVideoItem[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<TopologyTab>({
    factoryId: "topology",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "topology" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("landmarks");

  const [eulerPreset, setEulerPreset] = useState<string>("sphere_dented");
  const [holonomyPreset, setHolonomyPreset] = useState<string>("sphere_octant_90");
  const [knotPreset, setKnotPreset] = useState<string>("trefoil_chiral");
  const [tdaPreset, setTdaPreset] = useState<string>("noisy_ring_h1");

  const [tutorTopic, setTutorTopic] = useState<string>("Euler, Gauss–Bonnet, Holonomy & Jones Polynomials");
  const [pendingPrompt, setPendingPrompt] = useState<string>("");

  const refreshPins = useCallback(() => {
    cogworksApi.listVideos({ factory_id: "topology" }).then((r) => setPinnedVideos(r.videos || [])).catch(() => {});
  }, []);

  useEffect(() => {
    cogworksApi
      .getTopologyCurriculum()
      .then((c) => {
        setCurriculum(c);
        if (c.labs[0]) setActiveLabId(c.labs[0].id);
      })
      .catch(() => {});
    cogworksApi.getLabProgress("topology").then((r) => setCompletedSteps(r.completed_steps || {})).catch(() => {});
    refreshPins();
    const onVideosChanged = () => refreshPins();
    window.addEventListener("cogworks:videos-changed", onVideosChanged);
    return () => window.removeEventListener("cogworks:videos-changed", onVideosChanged);
  }, [refreshPins]);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.topology?.sandboxLabels?.[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `topology-${activeTab}`,
      factoryId: "topology",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, TOPOLOGY_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = TOPOLOGY_TOUR_STEPS[clamped];
      const act = step?.action;
      if (act?.eulerPreset) setEulerPreset(act.eulerPreset);
      if (act?.holonomyPreset) setHolonomyPreset(act.holonomyPreset);
      if (act?.knotPreset) setKnotPreset(act.knotPreset);
      if (act?.tdaPreset) setTdaPreset(act.tdaPreset);
      if (act?.tab && VALID_TABS.includes(act.tab as TopologyTab)) setActiveTab(act.tab as TopologyTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: TopologyLabAction) => {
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
      if (action.eulerPreset) setEulerPreset(action.eulerPreset);
      if (action.holonomyPreset) setHolonomyPreset(action.holonomyPreset);
      if (action.knotPreset) setKnotPreset(action.knotPreset);
      if (action.tdaPreset) setTdaPreset(action.tdaPreset);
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
      setActiveTab(demo.tab as TopologyTab);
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
          factoryId: "topology",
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
    (videos: TopologyCurriculum["related_videos"]) => (
      <div className="rounded-2xl border border-purple-500/25 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400 inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Companion Video Library · Geometry, Topology &amp; Knot Theory Talks
            </div>
            <h3 className="text-sm font-bold text-white">
              3Blue1Brown Topology, Borsuk–Ulam, Winding Numbers &amp; Veritasium Knots
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openVideoStudio({
                factoryId: "topology",
                factoryName: factory.name,
                factoryAccent: accent,
                initialTab: "curated",
                libraryMode: true,
              })
            }
            className="rounded-xl border border-purple-500/35 bg-purple-500/10 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-500/20"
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
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-left transition hover:border-purple-500/45 hover:bg-slate-900"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-bold text-white leading-snug">{v.title}</div>
                  <div className="text-[11px] text-purple-300">
                    {v.channel} · {v.focus}
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10.5px] font-semibold text-slate-200">
                  <PictureInPicture2 className="h-3 w-3 text-purple-300" />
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
    { id: "overview" as TopologyTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as TopologyTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as TopologyTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "euler-lab" as TopologyTab,
      label: "Euler & Gauss–Bonnet",
      icon: <Shapes className="h-4 w-4" />,
      tagline: "V−E+F & ∬K dA",
      badge: "Play · Surface",
    },
    {
      id: "holonomy-lab" as TopologyTab,
      label: "Geodesic Holonomy",
      icon: <Orbit className="h-4 w-4" />,
      tagline: "Sphere vs Disk",
      badge: "Play · Curve",
    },
    {
      id: "knots-lab" as TopologyTab,
      label: "Knot Invariants",
      icon: <InfinityIcon className="h-4 w-4" />,
      tagline: "Jones V(t) & R1",
      badge: "Play · Knot",
    },
    {
      id: "tda-lab" as TopologyTab,
      label: "Persistent Homology",
      icon: <Network className="h-4 w-4" />,
      tagline: "Rips β₀ & β₁",
      badge: "Play · TDA",
    },
    { id: "drills" as TopologyTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as TopologyTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.topology?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("topology", activeTab);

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
        label: `Geometric Landmarks (${curriculum.landmarks.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.landmarks.map((lm) => (
              <div key={lm.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{lm.title}</div>
                <div className="text-purple-300">{lm.finding}</div>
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
                <div className="text-[11px] text-purple-300">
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
            steps={TOPOLOGY_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleNavigate(a as TopologyLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading Topology, Differential Geometry &amp; Knot Theory...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-5">
                <LoreExploreMapTab
                  accentColor={accent}
                  eyebrowIcon={<Orbit className="h-3.5 w-3.5" />}
                  eyebrow="Lore · Math & Geometry · Gauss–Bonnet, Holonomy & Knot Theory"
                  headline="See Why Curvature, Twists & Holes Govern Everything From DNA to Spacetime"
                  description="Deform polyhedral surfaces to verify Euler V−E+F and Gauss–Bonnet conservation, walk geodesics around spherical vs Poincaré hyperbolic loops, catch knot chirality via Jones polynomials, and extract Betti numbers with Persistent Homology."
                  exploredCount={exploredCount}
                  heroActions={[
                    {
                      title: "Launch Euler & Gauss–Bonnet 3D Surface Rig",
                      subtitle: "Dent spheres, refine triangles & test curvature conservation live",
                      highlight: true,
                      onClick: () => setActiveTab("euler-lab"),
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
                  onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "euler-lab" })}
                />
                {curriculum.related_videos.length > 0 && renderFrontierTalksGrid(curriculum.related_videos)}
              </div>
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="topology"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={TOPOLOGY_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="topology"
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

            {activeTab === "euler-lab" && (
              <EulerGaussBonnetLab
                presets={curriculum.euler_presets}
                initialPreset={eulerPreset}
              />
            )}

            {activeTab === "holonomy-lab" && (
              <HolonomyGeodesicLab
                presets={curriculum.holonomy_presets}
                initialPreset={holonomyPreset}
              />
            )}

            {activeTab === "knots-lab" && (
              <KnotInvariantLab
                presets={curriculum.knot_presets}
                initialPreset={knotPreset}
              />
            )}

            {activeTab === "tda-lab" && (
              <PersistentHomologyLab
                presets={curriculum.tda_presets}
                initialPreset={tdaPreset}
              />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="topology"
                accentColor={accent}
                quizTitle="Topology, Curvature & Knot Theory Recall Checks"
                rubricTitle="Open-Ended Gauss–Bonnet, Holonomy, Jones & TDA Synthesis"
                rubricPlaceholder="Explain why folding pizza stiffening works via Theorema Egregium, why R1 twists keep Jones V_K(t) invariant, or how Vietoris–Rips tracks β₁..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="topology"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter Homeomorphism, Euler χ, Gauss–Bonnet, Holonomy, Jones, Reidemeister, Betti, Rips..."
                tutorContextKey="topology-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Topology, Differential Geometry & Knot Theory: Euler V−E+F=2−2g, Möbius orientability, Theorema Egregium K=κ₁κ₂ & Gauss–Bonnet ∬K dA=2πχ, Spherical vs Poincaré hyperbolic holonomy, Fox 3-coloring & Jones polynomial V_K(t), Hairy Ball / Borsuk–Ulam & GF(2) Vietoris–Rips Persistent Homology"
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
