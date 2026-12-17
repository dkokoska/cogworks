import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookMarked, BookOpen, Compass, Feather, Layers, Map, Scissors } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, RHETORIC_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, RhetoricCurriculum, RhetoricLabAction } from "../../core/types";
import { RHETORIC_CODEX_CHAPTERS } from "./codexData";
import { ArgumentBlueprintLab } from "./components/ArgumentBlueprintLab";
import { ClarityCutLab } from "./components/ClarityCutLab";
import { SentenceRhythmCanvasLab } from "./components/SentenceRhythmCanvasLab";

type RhetoricTab = "overview" | "codex" | "labs" | "argument-lab" | "clarity-lab" | "rhythm-lab" | "drills" | "atlas";
const VALID_TABS: RhetoricTab[] = ["overview", "codex", "labs", "argument-lab", "clarity-lab", "rhythm-lab", "drills", "atlas"];
const TAB_LABELS: Record<RhetoricTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "argument-lab": "Argument Builder",
  "clarity-lab": "Clarity Cuts",
  "rhythm-lab": "Rhythm & Burstiness",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, RhetoricTab> = {
  "rhet1-thesis": "argument-lab",
  "rhet2-steelman": "argument-lab",
  "rhet3-evidence": "argument-lab",
  "rhet4-clarity": "clarity-lab",
  "rhet5-rhythm": "rhythm-lab",
  "rhet6-revision": "clarity-lab",
};

export function RhetoricFactoryApp({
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
  const accent = factory.accent_color || "#ec4899";
  const [curriculum, setCurriculum] = useState<RhetoricCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<RhetoricTab>({
    factoryId: "rhetoric",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "rhetoric" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("structure");
  const [tutorTopic, setTutorTopic] = useState("Writing, Rhetoric & Argument Lab");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getRhetoricCurriculum(), cogworksApi.getLabProgress("rhetoric")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.rhetoric?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `rhetoric-tab-${activeTab}`,
      factoryId: "rhetoric",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: RhetoricLabAction) => {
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
      const step = RHETORIC_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as RhetoricLabAction);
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
    setActiveTab(demo.tab as RhetoricTab);
    setActiveDemoId(demoId);
  }, [setActiveTab]);

  const navTabs = [
    { id: "overview" as RhetoricTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as RhetoricTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as RhetoricTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "argument-lab" as RhetoricTab, label: "Argument Builder", icon: <Feather className="h-4 w-4" />, tagline: "Assemble Claim, Evidence, Warrant & Steelman", badge: "New · Builder" },
    { id: "clarity-lab" as RhetoricTab, label: "Clarity Cuts", icon: <Scissors className="h-4 w-4" />, tagline: "Cut zombie nouns & bloat past 60%", badge: "New · Lab" },
    { id: "rhythm-lab" as RhetoricTab, label: "Rhythm & Burstiness", icon: <Activity className="h-4 w-4" />, tagline: "Contrast robotic vs lively cadence waves", badge: "New · Canvas" },
    { id: "drills" as RhetoricTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as RhetoricTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.rhetoric?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("rhetoric", activeTab);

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
        id: "structure",
        label: "Argument & Steelman Rules",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.structure.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-pink-300">{r.spec}</div>
                <div className="mt-0.5 text-slate-400">{r.intuition}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "craft",
        label: "Clarity & Cadence Craft",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.craft.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-amber-300">{r.spec}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={RHETORIC_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as RhetoricLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Writing, Rhetoric &amp; Argument Lab...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Core Ideas · Lore Companion Feeding Inkwell Writing Studio"
                headline="Build Steelman Arguments, Cut Clutter Cleanly & Craft Authentic Rhythm"
                description="Master contestable theses, explicit warrants, Zinsser clarity trimming, and burstiness prose music—then carry essays directly into Inkwell Studio."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Assemble a 100/100 Steelman Argument Blueprint", subtitle: "Connect Claim, Concrete Evidence, Warrant & Steelman Rebuttal interactively", highlight: true, onClick: () => setActiveTab("argument-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "argument-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="rhetoric" factoryName={factory.name} factoryAccent={accent} chapters={RHETORIC_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="rhetoric" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "argument-lab" && <ArgumentBlueprintLab />}
            {activeTab === "clarity-lab" && <ClarityCutLab />}
            {activeTab === "rhythm-lab" && <SentenceRhythmCanvasLab />}
            {activeTab === "drills" && <LorePracticeTab factoryId="rhetoric" accentColor={accent} quizTitle="Rhetoric & Composition Diagnostics" rubricTitle="Open-Ended Rhetoric & Editing Grader" rubricPlaceholder="Upgrade weak theses, craft Steelman pivots, or trim zombie nominalizations..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="rhetoric" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter rhetoric & craft terms..." tutorContextKey="rhetoric-atlas" tutorTopic={tutorTopic} tutorContext="Contestable Theses, Toulmin Warrants, Steelmanning, Clarity Cuts, Sentence Burstiness & Revision" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
