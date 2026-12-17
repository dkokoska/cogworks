import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookMarked, BookOpen, Coins, Gamepad2, Layers, Map, Sparkles } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GAMEDESIGN_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, GameDesignCurriculum, GameDesignLabAction } from "../../core/types";
import { GAMEDESIGN_CODEX_CHAPTERS } from "./codexData";
import { CombatEconomyLab } from "./components/CombatEconomyLab";
import { FlowPacingCanvasLab } from "./components/FlowPacingCanvasLab";
import { GameFeelCanvasLab, type FeelPresetId } from "./components/GameFeelCanvasLab";

type GameDesignTab = "overview" | "codex" | "labs" | "feel-lab" | "economy-lab" | "pacing-lab" | "drills" | "atlas";
const VALID_TABS: GameDesignTab[] = ["overview", "codex", "labs", "feel-lab", "economy-lab", "pacing-lab", "drills", "atlas"];
const TAB_LABELS: Record<GameDesignTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "feel-lab": "Game Feel Canvas",
  "economy-lab": "Combat & Economy",
  "pacing-lab": "Flow & Pacing Sketcher",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

export function GameDesignFactoryApp({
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
  const accent = factory.accent_color || "#f43f5e";
  const [curriculum, setCurriculum] = useState<GameDesignCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<GameDesignTab>({
    factoryId: "gamedesign",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "gamedesign" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState("");
  const [feelPreset, setFeelPreset] = useState<FeelPresetId | undefined>();
  const [economySection, setEconomySection] = useState<"combat" | "loot" | "xp">("combat");
  const [drillUnitId, setDrillUnitId] = useState("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("feel");
  const [tutorTopic, setTutorTopic] = useState("Game Design & UE5 Gameplay");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getGameDesignCurriculum(), cogworksApi.getLabProgress("gamedesign")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  const navigateAction = useCallback(
    (action?: GameDesignLabAction) => {
      if (!action) return;
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.feelPreset) setFeelPreset(action.feelPreset);
      if (action.economySection) setEconomySection(action.economySection);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
      setActiveTab(action.tab);
    },
    [setActiveTab]
  );

  useEffect(() => {
    const info = LORE_FACTORY_CURIOSITY.gamedesign?.sandboxLabels[activeTab];
    if (info) {
      recordDiscovery({
        id: `gamedesign-tab-${activeTab}`,
        factoryId: "gamedesign",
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
      const step = GAMEDESIGN_TOUR_STEPS[idx];
      if (step?.action) navigateAction(step.action as GameDesignLabAction);
    },
    [navigateAction]
  );

  const handleStartDemo = useCallback(
    (demoId: string) => {
      const demo = TOY_DEMOS[demoId];
      if (!demo) return;
      setActiveTab(demo.tab as GameDesignTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.gamedesign?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("gamedesign", activeTab);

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
        id: "feel",
        label: "Feel Tuning Levers",
        render: () => (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2 text-xs">
            {curriculum.atlas.feel_tuning.map((r) => (
              <div key={r.lever} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-bold text-white">
                  <span>{r.lever}</span>
                  <span className="text-rose-300">{r.sweet_spot}</span>
                </div>
                <div className="mt-1 text-cyan-300">{r.ue5_hook}</div>
                <div className="mt-0.5 text-slate-400">{r.why}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "gas",
        label: "UE5 GAS & Economy Rules",
        render: () => (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2 text-xs">
            {curriculum.atlas.gas_stacking.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 text-emerald-300">{r.rule}</div>
                <div className="mt-0.5 text-amber-300/90">Trap: {r.trap}</div>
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
        <LoreTabBar<GameDesignTab>
          tabs={[
            { id: "overview", label: "Explore Map", icon: <Map className="h-4 w-4" /> },
            { id: "codex", label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
            { id: "labs", label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
            { id: "feel-lab", label: "Game Feel Canvas", icon: <Gamepad2 className="h-4 w-4" />, tagline: "Play 60fps coyote time, jump buffer & hitstop" },
            { id: "economy-lab", label: "Combat & Economy", icon: <Coins className="h-4 w-4" />, tagline: "UE5 GAS stacking, armor curves & Pity RNG" },
            {
              id: "pacing-lab",
              label: "Flow & Pacing Sketcher",
              icon: <Activity className="h-4 w-4" />,
              tagline: "Paint intensity beats, trace flow band & playheat scanline",
              badge: "New · Canvas",
            },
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
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(act) => navigateAction(act as GameDesignLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {tourActive && (
          <GuidedTour stepIndex={tourIndex} steps={GAMEDESIGN_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Game Design, Feel &amp; UE5 Gameplay Studio...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Start With Feel & Fun"
                headline="Tune Jump Arcs, Hitstop Juice & Fair Economies Live"
                description="Play our 60fps Canvas platformer directly, watch UE5 CharacterMovement & GAS stacking respond in real time, or run 500-pull Pity Monte Carlos."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "New: Level Flow & Pacing Sketcher",
                    subtitle: "Paint tension vs recovery across a level and scan live playhead heartbeat",
                    highlight: true,
                    onClick: () => setActiveTab("pacing-lab"),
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
                onOpenSandboxUnit={(uid) =>
                  navigateAction({ tab: uid.includes("feel") || uid.includes("juice") ? "feel-lab" : "economy-lab" })
                }
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="gamedesign"
                factoryName="Game Design, Feel & UE5 Gameplay"
                factoryAccent={accent}
                chapters={GAMEDESIGN_CODEX_CHAPTERS}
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
                factoryId="gamedesign"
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

            {activeTab === "feel-lab" && <GameFeelCanvasLab initialPreset={feelPreset} />}
            {activeTab === "economy-lab" && <CombatEconomyLab initialSection={economySection} />}
            {activeTab === "pacing-lab" && <FlowPacingCanvasLab />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="gamedesign"
                accentColor={accent}
                quizTitle="Concept Check Quiz"
                rubricTitle="Open Design Critique"
                rubricPlaceholder="Explain your design choice..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="gamedesign"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Search Game Design terms..."
                tutorContextKey="gamedesign-coach"
                tutorTopic={tutorTopic}
                tutorContext="Coyote Time, Jump Buffers, Hitstop, UE5 GAS Stacking, Asymptotic Armor, Pity RNG"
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
