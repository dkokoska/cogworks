import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Binary,
  BookMarked,
  BookOpen,
  Compass,
  Database,
  Film,
  GitBranch,
  Layers,
  Map,
  PictureInPicture2,
  Terminal,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { CODING_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
  CodingCurriculum,
  CodingLabAction,
  FactoryInfo,
  StudioVideoItem,
} from "../../core/types";
import { useVideoStudio } from "../../core/VideoStudioContext";
import { CODING_CODEX_CHAPTERS } from "./codexData";
import { BooleanBranchLab } from "./components/BooleanBranchLab";
import { CallStackLab } from "./components/CallStackLab";
import { CollectionsLab } from "./components/CollectionsLab";
import { ExecTraceLab } from "./components/ExecTraceLab";

type CodingTab =
  | "overview"
  | "codex"
  | "labs"
  | "exec-lab"
  | "stack-lab"
  | "logic-lab"
  | "collections-lab"
  | "drills"
  | "atlas";

const VALID_TABS: CodingTab[] = [
  "overview",
  "codex",
  "labs",
  "exec-lab",
  "stack-lab",
  "logic-lab",
  "collections-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<CodingTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "exec-lab": "Execution Trace",
  "stack-lab": "Call Stack & Memo",
  "logic-lab": "Short-Circuit Logic",
  "collections-lab": "Arrays & HashMaps",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, CodingTab> = {
  "code1-variables-state": "exec-lab",
  "code2-control-flow": "logic-lab",
  "code3-functions-stack": "stack-lab",
  "code4-recursion-base": "stack-lab",
  "code5-data-collections": "collections-lab",
  "code6-bugs-testing": "exec-lab",
};

export function CodingFactoryApp({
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
  const accent = factory.accent_color || "#10b981";
  const { openPiP, openVideoStudio } = useVideoStudio();

  const [curriculum, setCurriculum] = useState<CodingCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pinnedVideos, setPinnedVideos] = useState<StudioVideoItem[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<CodingTab>({
    factoryId: "coding",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "coding" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("landmarks");

  const [execPreset, setExecPreset] = useState<string>("sum_loop_5");
  const [stackPreset, setStackPreset] = useState<string>("fact_5_unwind");
  const [logicPreset, setLogicPreset] = useState<string>("null_guard_safe");
  const [collectionsPreset, setCollectionsPreset] = useState<string>("hash_o1_key");

  const [tutorTopic, setTutorTopic] = useState<string>(
    "Execution Traces, Reference Aliasing, Call Stack Frames, Short-Circuit Logic & Collections"
  );
  const [pendingPrompt, setPendingPrompt] = useState<string>("");

  const refreshPins = useCallback(() => {
    cogworksApi.listVideos({ factory_id: "coding" }).then((r) => setPinnedVideos(r.videos || [])).catch(() => {});
  }, []);

  useEffect(() => {
    cogworksApi
      .getCodingCurriculum()
      .then((c) => {
        setCurriculum(c);
        if (c.labs[0]) setActiveLabId(c.labs[0].id);
      })
      .catch(() => {});
    cogworksApi.getLabProgress("coding").then((r) => setCompletedSteps(r.completed_steps || {})).catch(() => {});
    refreshPins();
    const onVideosChanged = () => refreshPins();
    window.addEventListener("cogworks:videos-changed", onVideosChanged);
    return () => window.removeEventListener("cogworks:videos-changed", onVideosChanged);
  }, [refreshPins]);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.coding?.sandboxLabels?.[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `coding-${activeTab}`,
      factoryId: "coding",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, CODING_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = CODING_TOUR_STEPS[clamped];
      const act = step?.action;
      if (act?.execPreset) setExecPreset(act.execPreset);
      if (act?.stackPreset) setStackPreset(act.stackPreset);
      if (act?.logicPreset) setLogicPreset(act.logicPreset);
      if (act?.collectionsPreset) setCollectionsPreset(act.collectionsPreset);
      if (act?.tab && VALID_TABS.includes(act.tab as CodingTab)) setActiveTab(act.tab as CodingTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: CodingLabAction) => {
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
      if (action.execPreset) setExecPreset(action.execPreset);
      if (action.stackPreset) setStackPreset(action.stackPreset);
      if (action.logicPreset) setLogicPreset(action.logicPreset);
      if (action.collectionsPreset) setCollectionsPreset(action.collectionsPreset);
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
      setActiveTab(demo.tab as CodingTab);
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
          factoryId: "coding",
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
    (videos: CodingCurriculum["related_videos"]) => (
      <div className="rounded-2xl border border-emerald-500/25 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Companion Video Library · Stacks, Recursion &amp; Execution Models
            </div>
            <h3 className="text-sm font-bold text-white">
              CS50 Call Stacks &amp; Computerphile Deep Dives on Loops vs Recursion
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openVideoStudio({
                factoryId: "coding",
                factoryName: factory.name,
                factoryAccent: accent,
                initialTab: "curated",
                libraryMode: true,
              })
            }
            className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20"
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
                  <PictureInPicture2 className="h-3 w-3 text-emerald-300" />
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
    { id: "overview" as CodingTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as CodingTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as CodingTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "exec-lab" as CodingTab,
      label: "Execution Trace",
      icon: <Terminal className="h-4 w-4" />,
      tagline: "Line State & Aliasing",
      badge: "Play · Trace",
    },
    {
      id: "stack-lab" as CodingTab,
      label: "Call Stack & Memo",
      icon: <Layers className="h-4 w-4" />,
      tagline: "LIFO Frames & Cache",
      badge: "Play · Stack",
    },
    {
      id: "logic-lab" as CodingTab,
      label: "Short-Circuit Logic",
      icon: <GitBranch className="h-4 w-4" />,
      tagline: "&& Guard & De Morgan",
      badge: "Play · Logic",
    },
    {
      id: "collections-lab" as CodingTab,
      label: "Arrays & HashMaps",
      icon: <Database className="h-4 w-4" />,
      tagline: "O(1) Hash vs O(n)",
      badge: "Play · Data",
    },
    { id: "drills" as CodingTab, label: "Proving Grounds", icon: <Binary className="h-4 w-4" /> },
    { id: "atlas" as CodingTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.coding?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("coding", activeTab);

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
        label: `Programming Foundations Milestones (${curriculum.landmarks.length})`,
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
            steps={CODING_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleNavigate(a as CodingLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading Programming Foundations &amp; How Code Runs...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-5">
                <LoreExploreMapTab
                  accentColor={accent}
                  eyebrowIcon={<Binary className="h-3.5 w-3.5" />}
                  eyebrow="Lore · CS Foundations · Traces, Stack Frames, Short-Circuit Logic & Collections"
                  headline="See Inside Executing Programs Before Writing a Single Complex Line"
                  description="Watch mutable list references alias across heap arrows, push & unwind LIFO call stacks, fix exponential recursion via memoization, protect code with short-circuit guards & trade O(n) scans for O(1) hash buckets."
                  exploredCount={exploredCount}
                  heroActions={[
                    {
                      title: "Launch Step-by-Step Execution Trace Lab",
                      subtitle: "Scrub loops & catch the b=a shared reference mutation bug",
                      highlight: true,
                      onClick: () => setActiveTab("exec-lab"),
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
                  onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "exec-lab" })}
                />
                {curriculum.related_videos.length > 0 && renderFrontierTalksGrid(curriculum.related_videos)}
              </div>
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="coding"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={CODING_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="coding"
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

            {activeTab === "exec-lab" && (
              <ExecTraceLab presets={curriculum.exec_presets} initialPreset={execPreset} />
            )}

            {activeTab === "stack-lab" && (
              <CallStackLab presets={curriculum.stack_presets} initialPreset={stackPreset} />
            )}

            {activeTab === "logic-lab" && (
              <BooleanBranchLab presets={curriculum.logic_presets} initialPreset={logicPreset} />
            )}

            {activeTab === "collections-lab" && (
              <CollectionsLab presets={curriculum.collections_presets} initialPreset={collectionsPreset} />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="coding"
                accentColor={accent}
                quizTitle="Reference Aliasing, Call Stack Frames, Short-Circuit Logic & Collections Checks"
                rubricTitle="Open-Ended Code Tracing, Recursion & Big-O Tradeoff Synthesis"
                rubricPlaceholder="Explain why b=a shares mutations on lists, why memoization collapses fib(n) calls from O(2^n) to O(n), or why Arrays index in O(1) while HashMaps beat scans..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="coding"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter Execution Trace, Aliasing, Short-Circuit, De Morgan, Call Stack, Memoization, Hash Bucket, Fencepost..."
                tutorContextKey="coding-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Programming Foundations & How Code Runs: Step-by-step execution traces, heap reference aliasing vs shallow copy, short-circuit null guards & De Morgan laws, LIFO call stacks, base cases, memoization, contiguous arrays vs linked lists vs O(1) hash maps, and scientific edge-case debugging"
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
