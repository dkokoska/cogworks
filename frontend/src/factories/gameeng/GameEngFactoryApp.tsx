import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Boxes, Globe, Layers, Map, Sparkles, Waypoints } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GAMEENG_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, GameEngCurriculum, GameEngLabAction } from "../../core/types";
import { GAMEENG_CODEX_CHAPTERS } from "./codexData";
import { AiPathfindingArenaLab } from "./components/AiPathfindingArenaLab";
import { ProcgenNetcodeLab } from "./components/ProcgenNetcodeLab";
import { QuadtreeCollisionLab } from "./components/QuadtreeCollisionLab";

type GameEngTab = "overview" | "codex" | "labs" | "quadtree-lab" | "ai-lab" | "world-net-lab" | "drills" | "atlas";
const VALID_TABS: GameEngTab[] = ["overview", "codex", "labs", "quadtree-lab", "ai-lab", "world-net-lab", "drills", "atlas"];
const TAB_LABELS: Record<GameEngTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "quadtree-lab": "Quadtree Collisions",
  "ai-lab": "AI & Pathfinding",
  "world-net-lab": "World & Netcode",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

export function GameEngFactoryApp({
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
  const [curriculum, setCurriculum] = useState<GameEngCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<GameEngTab>({
    factoryId: "gameeng",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "gameeng" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState("");
  const [algo, setAlgo] = useState<"bfs" | "dijkstra" | "astar" | undefined>();
  const [focusStealth, setFocusStealth] = useState(false);
  const [procgenAlgo, setProcgenAlgo] = useState<"cellular_caves" | "bsp_dungeon" | "perlin_biomes" | undefined>();
  const [netMode, setNetMode] = useState<"naive" | "prediction_reconciliation" | "lag_comp_rewind" | undefined>();
  const [pingMs, setPingMs] = useState<number | undefined>();
  const [drillUnitId, setDrillUnitId] = useState("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("ue5");
  const [tutorTopic, setTutorTopic] = useState("Game Engineering & UE5 Systems");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getGameEngCurriculum(), cogworksApi.getLabProgress("gameeng")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  const navigateAction = useCallback(
    (action?: GameEngLabAction) => {
      if (!action) return;
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.algo) setAlgo(action.algo);
      if (typeof action.focusStealth === "boolean") setFocusStealth(action.focusStealth);
      if (action.procgenAlgo) setProcgenAlgo(action.procgenAlgo);
      if (action.netMode) setNetMode(action.netMode);
      if (typeof action.pingMs === "number") setPingMs(action.pingMs);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
      setActiveTab(action.tab);
    },
    [setActiveTab]
  );

  useEffect(() => {
    const info = LORE_FACTORY_CURIOSITY.gameeng?.sandboxLabels[activeTab];
    if (info) {
      recordDiscovery({
        id: `gameeng-tab-${activeTab}`,
        factoryId: "gameeng",
        factoryName: factory.name,
        title: info.title,
        detail: info.detail,
        accent: factory.accent_color,
        tab: activeTab,
      });
    }
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = GAMEENG_TOUR_STEPS[idx];
      if (step?.action) navigateAction(step.action as GameEngLabAction);
    },
    [navigateAction]
  );

  const handleStartDemo = useCallback(
    (demoId: string) => {
      const demo = TOY_DEMOS[demoId];
      if (!demo) return;
      setActiveTab(demo.tab as GameEngTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.gameeng?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("gameeng", activeTab);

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
        id: "ue5",
        label: "UE5 Systems Patterns",
        render: () => (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2 text-xs">
            {curriculum.atlas.ue5_patterns.map((r) => (
              <div key={r.system} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.system}</div>
                <div className="mt-1 text-sky-300">{r.pattern}</div>
                <div className="mt-0.5 text-slate-400">When to use: {r.use_when}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "vectors",
        label: "3D Math & Vector Cheats",
        render: () => (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2 text-xs">
            {curriculum.atlas.vector_cheats.map((r) => (
              <div key={r.math} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold font-mono text-sky-300">{r.math}</div>
                <div className="mt-1 text-slate-200">{r.meaning}</div>
                <div className="mt-0.5 text-emerald-300/90">Game use: {r.game_use}</div>
              </div>
            ))}
          </div>
        ),
      },
    ];
  }, [curriculum]);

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

      <div className="mx-auto max-w-[1680px] px-4 py-5 sm:px-6">
        <LoreTabBar<GameEngTab>
          tabs={[
            { id: "overview", label: "Explore Map", icon: <Map className="h-4 w-4" /> },
            { id: "codex", label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
            { id: "labs", label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
            { id: "quadtree-lab", label: "Quadtree Collisions", badge: "New · Canvas", tagline: "Watch O(n²) drop 15× with spatial trees", icon: <Boxes className="h-4 w-4" /> },
            { id: "ai-lab", label: "AI & Pathfinding", tagline: "Paint mud walls for A* & stealth sight cones", icon: <Waypoints className="h-4 w-4" /> },
            { id: "world-net-lab", label: "World & Netcode", tagline: "Procedural seeds & 180ms lag rewind", icon: <Globe className="h-4 w-4" /> },
            { id: "drills", label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
            { id: "atlas", label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
          ]}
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

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(act) => navigateAction(act as GameEngLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {tourActive && (
          <GuidedTour stepIndex={tourIndex} steps={GAMEENG_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Game Engineering &amp; UE5 Systems Studio...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Start With Real-Time Systems"
                headline="Race A* Through Mud, Outsmart Raycast Guards & Rewind Netcode"
                description="Watch Quadtree spatial trees slash O(n²) collisions, paint weighted terrain for A*, outwit dot-product sight cones, grow seeded worlds, and debug 180ms rewind."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "Quadtree Collisions Lab",
                    subtitle: "Slash O(n²) collision checks 15× live",
                    highlight: true,
                    onClick: () => setActiveTab("quadtree-lab"),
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
                onOpenCodexUnit={(uid) => navigateAction({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => navigateAction({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => {
                  const sandboxTab: GameEngTab =
                    uid === "ge4-procgen" || uid === "ge6-netcode"
                      ? "world-net-lab"
                      : uid === "ge1-math" || uid === "ge3-ai"
                      ? "ai-lab"
                      : "quadtree-lab";
                  navigateAction({ tab: sandboxTab });
                }}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="gameeng"
                factoryName="Game Engineering & UE5 Systems"
                factoryAccent={accent}
                chapters={GAMEENG_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={navigateAction}
                onStartDemo={handleStartDemo}
                onAskTutor={(topic, prompt) => {
                  setTutorTopic(topic);
                  setPendingPrompt(prompt);
                  setActiveTab("atlas");
                }}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="gameeng"
                factoryName={factory.name}
                accentColor={accent}
                labs={curriculum.labs}
                activeLabId={activeLabId}
                onSelectLab={setActiveLabId}
                completedSteps={completedSteps}
                onStepsUpdated={setCompletedSteps}
                onNavigate={navigateAction}
                onOpenCodexUnit={(uid) => navigateAction({ tab: "codex", codexUnitId: uid })}
              />
            )}

            {activeTab === "quadtree-lab" && <QuadtreeCollisionLab />}
            {activeTab === "ai-lab" && <AiPathfindingArenaLab initialAlgo={algo} focusStealth={focusStealth} />}
            {activeTab === "world-net-lab" && (
              <ProcgenNetcodeLab initialProcgenAlgo={procgenAlgo} initialNetMode={netMode} initialPingMs={pingMs} />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="gameeng"
                accentColor={accent}
                quizTitle="Concept Check Quiz"
                rubricTitle="Systems Architecture Critique"
                rubricPlaceholder="Explain the math, AI, or netcode solution..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="gameeng"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Search Game Engineering terms..."
                tutorContextKey="gameeng-coach"
                tutorTopic={tutorTopic}
                tutorContext="3D Vectors Dot/Cross, Quaternions, Fixed Timestep Accumulator, A* Heuristics, Cellular/BSP/Perlin PCG, UE5 Replication & Hitbox Rewind"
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
