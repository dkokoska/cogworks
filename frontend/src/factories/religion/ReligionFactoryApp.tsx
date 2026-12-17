import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookMarked, BookOpen, Compass, GitBranch, Layers, Map, Scale } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, RELIGION_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, ReligionCurriculum, ReligionLabAction } from "../../core/types";
import { RELIGION_CODEX_CHAPTERS } from "./codexData";
import { FrameworkDilemmaLab } from "./components/FrameworkDilemmaLab";
import { LineageSchismLab } from "./components/LineageSchismLab";
import { MindTechPresetState, MindTechSynchronyLab } from "./components/MindTechSynchronyLab";
import { BooksAndInfluencersPanel, PhilosophyOfReligionPanel, WorldviewsAtlasPanel } from "./components/ReligionAtlasPanels";

type ReligionTab = "overview" | "codex" | "labs" | "lineage-lab" | "framework-lab" | "mindtech-lab" | "drills" | "atlas";
const VALID_TABS: ReligionTab[] = ["overview", "codex", "labs", "lineage-lab", "framework-lab", "mindtech-lab", "drills", "atlas"];
const TAB_LABELS: Record<ReligionTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "lineage-lab": "Lineage & Schisms",
  "framework-lab": "Dilemma Arena",
  "mindtech-lab": "Mind-Tech & Synchrony",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, ReligionTab> = {
  "rel1-lineage": "lineage-lab",
  "rel2-metaphysics": "framework-lab",
  "rel3-canon": "framework-lab",
  "rel4-ethics": "framework-lab",
  "rel5-gametheory": "mindtech-lab",
  "rel6-mindtech": "mindtech-lab",
  "rel7-philosophy": "atlas",
};

export function ReligionFactoryApp({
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
  const accent = factory.accent_color || "#fbbf24";
  const [curriculum, setCurriculum] = useState<ReligionCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<ReligionTab>({
    factoryId: "religion",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "religion" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("traditions");
  const [eraYear, setEraYear] = useState<number>(2026);
  const [focusTrunk, setFocusTrunk] = useState<string>("all");
  const [dilemmaId, setDilemmaId] = useState<string>("first_cause");
  const [traditions, setTraditions] = useState<string[]>(["judaism", "buddhism", "effective_altruism"]);
  const [mindtechPreset, setMindtechPreset] = useState<MindTechPresetState | undefined>(undefined);
  const [tutorTopic, setTutorTopic] = useState("Comparative Religion & Dialectical Philosophy");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getReligionCurriculum(), cogworksApi.getLabProgress("religion")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.religion?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `religion-tab-${activeTab}`,
      factoryId: "religion",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: ReligionLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.eraYear !== undefined) setEraYear(action.eraYear);
      if (action.focusTrunk) setFocusTrunk(action.focusTrunk);
      if (action.dilemmaId) setDilemmaId(action.dilemmaId);
      if (action.traditions) setTraditions(action.traditions);
      if (action.mindtechPreset) setMindtechPreset(action.mindtechPreset);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = RELIGION_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as ReligionLabAction);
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
      setActiveTab(demo.tab as ReligionTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as ReligionTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as ReligionTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as ReligionTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "lineage-lab" as ReligionTab, label: "Lineage & Schisms", icon: <GitBranch className="h-4 w-4" />, tagline: "Scrub 4,000 yrs of splits & syntheses", badge: "Play · Tree" },
    { id: "framework-lab" as ReligionTab, label: "Dilemma Arena", icon: <Scale className="h-4 w-4" />, tagline: "6-Axis Radar + Dialectical Thinkers", badge: "Play · 16 Matrix" },
    { id: "mindtech-lab" as ReligionTab, label: "Mind-Tech & Synchrony", icon: <Activity className="h-4 w-4" />, tagline: "Kuramoto rituals & 0.1Hz DMN state-space", badge: "Play · Sim" },
    { id: "drills" as ReligionTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as ReligionTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.religion?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("religion", activeTab);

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
        id: "traditions",
        label: `16 Worldviews Matrix (${curriculum.atlas.traditions.length})`,
        render: () => (
          <WorldviewsAtlasPanel
            traditions={curriculum.atlas.traditions}
            onNavigate={handleNavigate}
            onAskTutor={handleAskTutor}
          />
        ),
      },
      {
        id: "philosophy",
        label: `Philosophy of Religion (${curriculum.atlas.philosophy_of_religion?.length || 6})`,
        render: () => (
          <PhilosophyOfReligionPanel
            arenas={curriculum.atlas.philosophy_of_religion || []}
            onAskTutor={handleAskTutor}
          />
        ),
      },
      {
        id: "library",
        label: "Books & Influencers",
        render: () => (
          <BooksAndInfluencersPanel
            traditions={curriculum.atlas.traditions}
            library={curriculum.atlas.library || []}
            onAskTutor={handleAskTutor}
          />
        ),
      },
      {
        id: "thinkers",
        label: `Dialectical Thinkers (${curriculum.atlas.thinkers.length})`,
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.thinkers.map((th) => (
              <div key={th.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-white">
                  <span>{th.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-amber-300">{th.tradition}</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleAskTutor(
                          th.name,
                          `Challenge ${th.name} directly in dialogue: state their strongest deduction ("${th.thesis}"), then press them with their sharpest critique ("${th.counter}").`
                        )
                      }
                      className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-500/20"
                    >
                      Challenge in Tutor
                    </button>
                  </div>
                </div>
                <div className="text-slate-200"><span className="font-semibold text-emerald-300">Thesis: </span>{th.thesis}</div>
                <div className="text-slate-400"><span className="font-semibold text-rose-300">Counter: </span>{th.counter}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "mechanisms",
        label: "Rational Mechanisms",
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.mechanisms.map((mc) => (
              <div key={mc.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{mc.name}</div>
                <div className="font-mono text-[11px] text-amber-300">{mc.formula}</div>
                <div className="text-slate-300">{mc.role}</div>
              </div>
            ))}
          </div>
        ),
      },
    ];
  }, [curriculum, handleNavigate, handleAskTutor]);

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
          <GuidedTour stepIndex={tourIndex} steps={RELIGION_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as ReligionLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Comparative Religion &amp; World Traditions...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Core Ideas & Culture · 16-Worldview Matrix & Philosophy of Religion"
                headline="Examine World Religions Through Phylogeny, Logic, Costly Signaling & Mind-Tech"
                description="Contrast Aquinas, Nāgārjuna, Joseph Smith, Al-Ghazālī & Hume head-to-head while testing Vedic oral checksums, Free-Rider rituals, and 0.1 Hz contemplative dynamics."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Pit Aquinas vs. Nāgārjuna in the Dilemma Arena", subtitle: "Compare 16 worldviews across 6 topology axes & 9 ethical dilemmas", highlight: true, onClick: () => setActiveTab("framework-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                  { title: "Philosophy of Religion · 6 Argument Arenas", subtitle: "Log credence sliders on Cosmological, Ontological, Evil & Hiddenness proofs", onClick: () => handleNavigate({ tab: "atlas", atlasSection: "philosophy" }) },
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) =>
                  handleNavigate(
                    uid === "rel7-philosophy"
                      ? { tab: "atlas", atlasSection: "philosophy" }
                      : { tab: UNIT_TO_LAB_TAB[uid] || "framework-lab" }
                  )
                }
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="religion" factoryName={factory.name} factoryAccent={accent} chapters={RELIGION_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="religion" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "lineage-lab" && <LineageSchismLab initialEraYear={eraYear} initialTrunk={focusTrunk} onAskTutor={handleAskTutor} />}
            {activeTab === "framework-lab" && <FrameworkDilemmaLab initialDilemmaId={dilemmaId} initialTraditions={traditions} onAskTutor={handleAskTutor} />}
            {activeTab === "mindtech-lab" && <MindTechSynchronyLab initialPreset={mindtechPreset} />}
            {activeTab === "drills" && <LorePracticeTab factoryId="religion" accentColor={accent} quizTitle="Comparative Religion & Dialectics Diagnostics" rubricTitle="Open-Ended Dialectical & Systems Grader" rubricPlaceholder="Debate Aquinas vs Nāgārjuna, Vedic oral checksums, Costly Signaling, or 0.1 Hz Kuramoto synchrony..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="religion" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter religious philosophy, philology & mind-tech terms..." tutorContextKey="religion-atlas" tutorTopic={tutorTopic} tutorContext="Global 16-Worldview Matrix, Axial Phylogeny, Joseph Smith & Restorationism, Aquinas vs Nagarjuna, Two-Books, CREDs & Mind-Tech" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
