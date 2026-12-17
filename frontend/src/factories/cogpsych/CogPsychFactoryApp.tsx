import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Brain, Compass, Layers, Map, Sparkles } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { COGPSYCH_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { CogPsychCurriculum, CogPsychLabAction, FactoryInfo } from "../../core/types";
import { COGPSYCH_CODEX_CHAPTERS } from "./codexData";
import { CognitiveBiasArenaLab } from "./components/CognitiveBiasArenaLab";
import { ForgettingCurveCanvasLab } from "./components/ForgettingCurveCanvasLab";
import { WorkingMemoryChunkLab } from "./components/WorkingMemoryChunkLab";

type CogPsychTab = "overview" | "codex" | "labs" | "forgetting-lab" | "chunking-lab" | "bias-lab" | "drills" | "atlas";
const VALID_TABS: CogPsychTab[] = ["overview", "codex", "labs", "forgetting-lab", "chunking-lab", "bias-lab", "drills", "atlas"];
const TAB_LABELS: Record<CogPsychTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "forgetting-lab": "Forgetting & SM-2",
  "chunking-lab": "Memory & Chunking",
  "bias-lab": "Bias & Framing",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, CogPsychTab> = {
  "psy1-workingmem": "chunking-lab",
  "psy2-retrieval": "forgetting-lab",
  "psy3-attention": "chunking-lab",
  "psy4-dualprocess": "bias-lab",
  "psy5-biases": "bias-lab",
  "psy6-habits": "forgetting-lab",
};

export function CogPsychFactoryApp({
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
  const accent = factory.accent_color || "#8b5cf6";
  const [curriculum, setCurriculum] = useState<CogPsychCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<CogPsychTab>({
    factoryId: "cogpsych",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "cogpsych" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("memory");
  const [tutorTopic, setTutorTopic] = useState("Cognitive Psych, Memory & Decision Science");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getCogPsychCurriculum(), cogworksApi.getLabProgress("cogpsych")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.cogpsych?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `cogpsych-tab-${activeTab}`,
      factoryId: "cogpsych",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: CogPsychLabAction) => {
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
      const step = COGPSYCH_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as CogPsychLabAction);
    },
    [handleNavigate]
  );

  const handleAskTutor = useCallback((nextTopic: string, prompt: string) => {
    setTutorTopic(nextTopic);
    setPendingPrompt(prompt);
    setActiveTab("atlas");
  }, [setActiveTab]);

  const handleStartDemo = useCallback((demoId: string) => {
    const demo = TOY_DEMOS[demoId];
    if (!demo) return;
    setActiveTab(demo.tab as CogPsychTab);
    setActiveDemoId(demoId);
  }, [setActiveTab]);

  const navTabs = [
    { id: "overview" as CogPsychTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as CogPsychTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as CogPsychTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "forgetting-lab" as CogPsychTab, label: "Forgetting & SM-2", icon: <Brain className="h-4 w-4" />, tagline: "Compare cramming decay vs SM-2 spacing", badge: "New · Canvas" },
    { id: "chunking-lab" as CogPsychTab, label: "Memory & Chunking", icon: <Layers className="h-4 w-4" />, tagline: "Fit 12 digits into ~4 slots & spot switch costs", badge: "New · Lab" },
    { id: "bias-lab" as CogPsychTab, label: "Bias & Framing", icon: <Sparkles className="h-4 w-4" />, tagline: "Flip high anchors & Prospect loss frames", badge: "New · Arena" },
    { id: "drills" as CogPsychTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as CogPsychTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.cogpsych?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("cogpsych", activeTab);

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
        label: "Working Memory & SM-2",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.memory.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-purple-300">{r.spec}</div>
                <div className="mt-0.5 text-slate-400">{r.intuition}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "biases",
        label: "Biases, Framing & Focus",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.biases.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-orange-300">{r.spec}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={COGPSYCH_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as CogPsychLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Cognitive Psych, Memory &amp; Decision Science...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Core Ideas · How Brains Learn, Remember & Decide (Why CogWorks Works)"
                headline="Break 4-Slot Memory Ceilings, Beat Forgetting Curves & Spot Cognitive Biases"
                description="Understand Working Memory chunking, why CogWorks' own SM-2 flashcards crush cramming, attention residue costs, and System 1/2 framing traps."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Compare 1-Night Cramming vs SM-2 Spaced Reviews", subtitle: "Watch Day 30 recall hold >80% with 4 quick reviews vs crashing under 15%", highlight: true, onClick: () => setActiveTab("forgetting-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "forgetting-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="cogpsych" factoryName={factory.name} factoryAccent={accent} chapters={COGPSYCH_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="cogpsych" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "forgetting-lab" && <ForgettingCurveCanvasLab />}
            {activeTab === "chunking-lab" && <WorkingMemoryChunkLab />}
            {activeTab === "bias-lab" && <CognitiveBiasArenaLab />}
            {activeTab === "drills" && <LorePracticeTab factoryId="cogpsych" accentColor={accent} quizTitle="Cognitive Science Diagnostics" rubricTitle="Open-Ended Memory & Decision Grader" rubricPlaceholder="Explain Cowan's chunking, fluency illusions, attention residue, or anchoring guards..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="cogpsych" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter cognitive psych terms..." tutorContextKey="cogpsych-atlas" tutorTopic={tutorTopic} tutorContext="Working Memory Chunking, SM-2 Spacing, Sleep Replay, System 1/2 & Cognitive Biases" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
