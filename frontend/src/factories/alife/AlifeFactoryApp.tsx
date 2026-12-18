import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookMarked,
  BookOpen,
  Compass,
  Dna,
  Film,
  Layers,
  Map,
  PictureInPicture2,
  Sparkles,
  Sprout,
  Zap,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { ALIFE_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { AlifeCurriculum, AlifeLabAction, FactoryInfo, StudioVideoItem } from "../../core/types";
import { useVideoStudio } from "../../core/VideoStudioContext";
import { ALIFE_CODEX_CHAPTERS } from "./codexData";
import { BioelectricMorphospaceLab } from "./components/BioelectricMorphospaceLab";
import { EvolutionLandscapeLab } from "./components/EvolutionLandscapeLab";
import { LifeLeniaLab } from "./components/LifeLeniaLab";
import { TuringMorphogenesisLab } from "./components/TuringMorphogenesisLab";

type AlifeTab =
  | "overview"
  | "codex"
  | "labs"
  | "lenia-lab"
  | "turing-lab"
  | "bioelectric-lab"
  | "evolution-lab"
  | "drills"
  | "atlas";

const VALID_TABS: AlifeTab[] = [
  "overview",
  "codex",
  "labs",
  "lenia-lab",
  "turing-lab",
  "bioelectric-lab",
  "evolution-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<AlifeTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "lenia-lab": "Life & Lenia",
  "turing-lab": "Turing Morphogenesis",
  "bioelectric-lab": "Bioelectric Morphospace",
  "evolution-lab": "Open-Ended Evolution",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, AlifeTab> = {
  "al1-ca-rules": "lenia-lab",
  "al2-lenia": "lenia-lab",
  "al3-turing": "turing-lab",
  "al4-bioelectric": "bioelectric-lab",
  "al5-evolution": "evolution-lab",
  "al6-basal-cognition": "bioelectric-lab",
};

export function AlifeFactoryApp({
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
  const accent = factory.accent_color || "#34d399";
  const { openPiP, openVideoStudio } = useVideoStudio();

  const [curriculum, setCurriculum] = useState<AlifeCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pinnedVideos, setPinnedVideos] = useState<StudioVideoItem[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<AlifeTab>({
    factoryId: "alife",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "alife" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("landmarks");
  const [tutorTopic, setTutorTopic] = useState("Artificial Life, Morphogenesis & Emergence");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [caMode, setCaMode] = useState<"conway" | "lenia">("lenia");
  const [leniaPreset, setLeniaPreset] = useState<string>("lenia_orbium");
  const [turingPreset, setTuringPreset] = useState<string>("mitosis");
  const [bioPreset, setBioPreset] = useState<string>("wild_type");
  const [evoPreset, setEvoPreset] = useState<string>("novelty_breakthrough");

  useEffect(() => {
    Promise.all([
      cogworksApi.getAlifeCurriculum(),
      cogworksApi.getLabProgress("alife"),
      cogworksApi.listVideos().catch(() => ({ videos: [], total: 0, counts_by_factory: {} })),
    ]).then(([curr, labRes, vidRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
      setPinnedVideos(vidRes.videos || []);
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.alife?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `alife-tab-${activeTab}`,
      factoryId: "alife",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, ALIFE_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = ALIFE_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as AlifeTab)) setActiveTab(tab as AlifeTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: AlifeLabAction) => {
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
      if (action.caMode) setCaMode(action.caMode);
      if (action.leniaPreset) setLeniaPreset(action.leniaPreset);
      if (action.turingPreset) setTuringPreset(action.turingPreset);
      if (action.bioPreset) setBioPreset(action.bioPreset);
      if (action.evoPreset) setEvoPreset(action.evoPreset);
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
      setActiveTab(demo.tab as AlifeTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const pinnedByYoutubeId = useMemo(() => {
    const map = new globalThis.Map<string, StudioVideoItem>();
    for (const v of pinnedVideos) {
      if (v.youtube_id) map.set(v.youtube_id, v);
    }
    return map;
  }, [pinnedVideos]);

  const handleWatchFrontierTalk = useCallback(
    (youtubeId: string) => {
      const pinned = pinnedByYoutubeId.get(youtubeId);
      if (pinned) {
        openPiP(pinned, pinned.start_seconds || 0, { dockLeft: true });
      } else {
        openVideoStudio({
          factoryId: "alife",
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
    (videos: AlifeCurriculum["related_videos"]) => (
      <div className="rounded-2xl border border-emerald-500/25 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Companion Video Library · Frontier Talks
            </div>
            <h3 className="text-sm font-bold text-white">
              Michael Levin, Santa Fe Institute &amp; Origin-of-Life Companions
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openVideoStudio({
                factoryId: "alife",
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
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-left transition hover:border-emerald-500/45 hover:bg-slate-900"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-bold text-white leading-snug">{v.title}</div>
                  <div className="text-[11px] text-emerald-300">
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
    { id: "overview" as AlifeTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as AlifeTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as AlifeTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "lenia-lab" as AlifeTab,
      label: "Life & Lenia",
      icon: <Sprout className="h-4 w-4" />,
      tagline: "Conway + Orbium",
      badge: "Play · CA",
    },
    {
      id: "turing-lab" as AlifeTab,
      label: "Turing Patterns",
      icon: <Activity className="h-4 w-4" />,
      tagline: "Gray–Scott PDE",
      badge: "Play · Morph",
    },
    {
      id: "bioelectric-lab" as AlifeTab,
      label: "Bioelectric Planaria",
      icon: <Zap className="h-4 w-4" />,
      tagline: "V_mem Memory",
      badge: "Play · Bio",
    },
    {
      id: "evolution-lab" as AlifeTab,
      label: "Evolution & Novelty",
      icon: <Dna className="h-4 w-4" />,
      tagline: "Fitness vs Novelty",
      badge: "Play · Evo",
    },
    { id: "drills" as AlifeTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as AlifeTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.alife?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("alife", activeTab);

  const labsByUnitId = useMemo(() => {
    if (!curriculum) return {};
    const map: Record<string, { id: string; title: string; doneCount: number }> = {};
    for (const l of curriculum.labs) {
      map[l.unit_id] = {
        id: l.id,
        title: l.title,
        doneCount: l.steps.filter((s) => completedSteps[s.id]).length,
      };
    }
    return map;
  }, [curriculum, completedSteps]);

  const atlasSections = useMemo(() => {
    if (!curriculum) return [];
    return [
      {
        id: "landmarks",
        label: `Landmark Breakthroughs (${curriculum.landmarks.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.landmarks.map((lm) => (
              <div key={lm.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{lm.title}</div>
                <div className="text-emerald-300">{lm.finding}</div>
                <div className="text-slate-300">{lm.lesson}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "videos",
        label: `Frontier Talks (${curriculum.related_videos.length})`,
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
                <div className="text-[11px] text-emerald-300">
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
            steps={ALIFE_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleNavigate(a as AlifeLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading Artificial Life, Morphogenesis &amp; Emergence...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-5">
                <LoreExploreMapTab
                  accentColor={accent}
                  eyebrowIcon={<Sparkles className="h-3.5 w-3.5" />}
                  eyebrow="Lore · Frontier Life & Emergence · Local Rules -> Living Form"
                  headline="How Life-Like Order, Form & Intelligence Emerge Without Blueprints"
                  description="Pilot continuous Lenia Orbium solitons, grow Gray–Scott Turing mitosis & zebra stripes from uniform chemistry, rewire 18-segment bioelectric planarian memory with 0% DNA edits, and escape deceptive evolutionary traps with Novelty Search."
                  exploredCount={exploredCount}
                  heroActions={[
                    {
                      title: "Launch Continuous Lenia Orbium & Conway Dish",
                      subtitle: "Tune μ/σ growth rings or paint self-repairing solitons live",
                      highlight: true,
                      onClick: () => setActiveTab("lenia-lab"),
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
                  onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "lenia-lab" })}
                />
                {curriculum.related_videos.length > 0 && renderFrontierTalksGrid(curriculum.related_videos)}
              </div>
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="alife"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={ALIFE_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="alife"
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

            {activeTab === "lenia-lab" && (
              <LifeLeniaLab
                presets={curriculum.lenia_presets}
                initialMode={caMode}
                initialPreset={leniaPreset}
              />
            )}

            {activeTab === "turing-lab" && (
              <TuringMorphogenesisLab
                presets={curriculum.turing_presets}
                initialPreset={turingPreset}
              />
            )}

            {activeTab === "bioelectric-lab" && (
              <BioelectricMorphospaceLab
                presets={curriculum.bioelectric_presets}
                initialPreset={bioPreset}
              />
            )}

            {activeTab === "evolution-lab" && (
              <EvolutionLandscapeLab
                presets={curriculum.evolution_presets}
                initialPreset={evoPreset}
              />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="alife"
                accentColor={accent}
                quizTitle="Artificial Life & Morphogenesis Recall Checks"
                rubricTitle="Open-Ended Emergence, Turing & Bioelectric Synthesis"
                rubricPlaceholder="Explain why fast-diffusing inhibitors break symmetry, how bioelectric V_mem stores 2-headed anatomy without DNA edits, or why Novelty Search escapes local fitness traps..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="alife"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter Lenia, Turing Instability, Gray–Scott, V_mem, Gap Junction, Novelty Search, Xenobot..."
                tutorContextKey="alife-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Artificial Life, Morphogenesis & Emergence: Conway B3/S23, Langton λ, Continuous Lenia solitons, Gray–Scott Turing patterns, Bioelectric planarian regeneration, Lehman–Stanley Novelty Search, MAP-Elites & Xenobot basal cognition"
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
