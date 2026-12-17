import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookMarked, BookOpen, Cpu, Layers, Map, Sparkles } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, SYSTEMS_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, SystemsCurriculum, SystemsLabAction } from "../../core/types";
import { SYSTEMS_CODEX_CHAPTERS } from "./codexData";
import { CacheLocalityCanvasLab } from "./components/CacheLocalityCanvasLab";
import { GcFramePacingCanvasLab } from "./components/GcFramePacingCanvasLab";
import { StackHeapCanvasLab } from "./components/StackHeapCanvasLab";

type SystemsTab = "overview" | "codex" | "labs" | "memory-lab" | "cache-lab" | "gc-lab" | "drills" | "atlas";
const VALID_TABS: SystemsTab[] = ["overview", "codex", "labs", "memory-lab", "cache-lab", "gc-lab", "drills", "atlas"];
const TAB_LABELS: Record<SystemsTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "memory-lab": "Stack & Heap",
  "cache-lab": "L1 Cache Race",
  "gc-lab": "RAII vs GC 60fps",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, SystemsTab> = {
  "sys1-bits": "memory-lab",
  "sys2-stack-heap": "memory-lab",
  "sys3-pointers": "memory-lab",
  "sys4-cache": "cache-lab",
  "sys5-gc-raii": "gc-lab",
  "sys6-concurrency": "atlas",
};

export function SystemsFactoryApp({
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
  const accent = factory.accent_color || "#06b6d4";
  const [curriculum, setCurriculum] = useState<SystemsCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<SystemsTab>({
    factoryId: "systems",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "systems" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("memory");
  const [tutorTopic, setTutorTopic] = useState("Systems, Memory & C++ Architecture");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getSystemsCurriculum(), cogworksApi.getLabProgress("systems")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.systems?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `systems-tab-${activeTab}`,
      factoryId: "systems",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: SystemsLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = SYSTEMS_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as SystemsLabAction);
    },
    [handleNavigate]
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
      setActiveTab(demo.tab as SystemsTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as SystemsTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as SystemsTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as SystemsTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    {
      id: "memory-lab" as SystemsTab,
      label: "Stack & Heap",
      icon: <Layers className="h-4 w-4" />,
      tagline: "Push frames, malloc blocks & catch dangling pointer bugs",
      badge: "New · Canvas",
    },
    {
      id: "cache-lab" as SystemsTab,
      label: "L1 Cache Race",
      icon: <Cpu className="h-4 w-4" />,
      tagline: "Race contiguous Row-Major vs thrashing Column-Major loops",
      badge: "New · Canvas",
    },
    {
      id: "gc-lab" as SystemsTab,
      label: "RAII vs GC 60fps",
      icon: <Activity className="h-4 w-4" />,
      tagline: "Inspect 16.6ms vsync budget & Stop-the-World GC pause spikes",
      badge: "New · Canvas",
    },
    { id: "drills" as SystemsTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as SystemsTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.systems?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("systems", activeTab);

  const labsByUnitId = useMemo(() => {
    if (!curriculum) return {};
    const map: Record<string, { id: string; title: string; doneCount: number }> = {};
    for (const l of curriculum.labs) {
      map[l.unit_id] = { id: l.id, title: l.title, doneCount: l.steps.filter((s) => completedSteps[s.id]).length };
    }
    return map;
  }, [curriculum, completedSteps]);

  const atlasSections = useMemo(() => {
    if (!curriculum) return [];
    return [
      {
        id: "memory",
        label: "Bits, Stack & Heap",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.memory.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-cyan-300">{r.spec}</div>
                <div className="mt-0.5 text-slate-400">{r.intuition}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "performance",
        label: "Cache Lines, RAII & Threads",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.performance.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-emerald-300">{r.spec}</div>
                <div className="mt-0.5 text-slate-400">{r.intuition}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={SYSTEMS_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as SystemsLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Systems, Memory &amp; C++ Architecture...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Shared Systems Foundation · Game Engines, Cyber & AI Inference"
                headline="See Stack Frames, Spot Dangling Pointers & Race L1 Cache Lines"
                description="Understand how RAM addresses, cache locality, C++ RAII lifetimes, and multi-core locks decide speed and security across games and AI!"
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "Push Stack Frames, Leak Heap & Catch Dangling Pointers",
                    subtitle: "Trigger real Use-After-Free warnings & orphaned Heap blocks visually",
                    highlight: true,
                    onClick: () => setActiveTab("memory-lab"),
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
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "memory-lab" })}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="systems"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={SYSTEMS_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="systems"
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

            {activeTab === "memory-lab" && <StackHeapCanvasLab />}
            {activeTab === "cache-lab" && <CacheLocalityCanvasLab />}
            {activeTab === "gc-lab" && <GcFramePacingCanvasLab />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="systems"
                accentColor={accent}
                quizTitle="Systems & C++ Diagnostics"
                rubricTitle="Open-Ended Systems Rubric Grader"
                rubricPlaceholder="Explain Two's Complement, Use-After-Free, L1 cache lines, RAII, or false sharing..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="systems"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter systems & memory terms..."
                tutorContextKey="systems-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Two's Complement, Stack vs Heap, Dangling Pointers, 64B L1 Cache Lines, RAII vs GC & Threads"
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
