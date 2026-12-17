import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Compass, Cpu, Layers, Map, Network, Scale } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, PHILOSOPHY_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, PhilosophyCurriculum, PhilosophyLabAction } from "../../core/types";
import { PHILOSOPHY_CODEX_CHAPTERS } from "./codexData";
import { ContractMindLab } from "./components/ContractMindLab";
import { EpistemologyWebLab } from "./components/EpistemologyWebLab";
import { IntuitionEquilibriumLab } from "./components/IntuitionEquilibriumLab";
import {
  PhilosophyLibraryPanel,
  PhilosophyLineagePanel,
  PhilosophyOpenProblemsPanel,
  PhilosophyThinkersPanel,
} from "./components/PhilosophyAtlasPanels";

type PhilosophyTab =
  | "overview"
  | "codex"
  | "labs"
  | "intuition-lab"
  | "epistemology-lab"
  | "contract-mind-lab"
  | "drills"
  | "atlas";

const VALID_TABS: PhilosophyTab[] = [
  "overview",
  "codex",
  "labs",
  "intuition-lab",
  "epistemology-lab",
  "contract-mind-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<PhilosophyTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "intuition-lab": "Intuition Engine",
  "epistemology-lab": "Belief Web & Science",
  "contract-mind-lab": "Veil & Mind Matrix",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, PhilosophyTab> = {
  "phil1-epistemology": "epistemology-lab",
  "phil2-metaphysics": "intuition-lab",
  "phil3-ethics": "intuition-lab",
  "phil4-political": "contract-mind-lab",
  "phil5-mind-ai": "contract-mind-lab",
  "phil6-freewill-science": "epistemology-lab",
  "phil7-east-west": "atlas",
};

export function PhilosophyFactoryApp({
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
  const [curriculum, setCurriculum] = useState<PhilosophyCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<PhilosophyTab>({
    factoryId: "philosophy",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "philosophy" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("lineage");
  const [thinkerFilter, setThinkerFilter] = useState<string>("");

  const [preset, setPreset] = useState<"mixed" | "utilitarian" | "kantian" | "buddhist">("mixed");
  const [epiMode, setEpiMode] = useState<"trilemma_web" | "science_shift">("trilemma_web");
  const [architecture, setArchitecture] = useState<string>("coherentism");
  const [shockNodeId, setShockNodeId] = useState<string>("sense_data");
  const [cmMode, setCmMode] = useState<"veil" | "mind_freewill">("veil");

  const [tutorTopic, setTutorTopic] = useState("Global Philosophy & East–West Synthesis");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getPhilosophyCurriculum(), cogworksApi.getLabProgress("philosophy")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.philosophy?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `philosophy-tab-${activeTab}`,
      factoryId: "philosophy",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: PhilosophyLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.preset) setPreset(action.preset);
      if (action.epiMode) setEpiMode(action.epiMode);
      if (action.architecture) setArchitecture(action.architecture);
      if (action.shockNodeId) setShockNodeId(action.shockNodeId);
      if (action.cmMode) setCmMode(action.cmMode);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = PHILOSOPHY_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as PhilosophyLabAction);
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
      setActiveTab(demo.tab as PhilosophyTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as PhilosophyTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as PhilosophyTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as PhilosophyTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "intuition-lab" as PhilosophyTab, label: "Intuition Engine", icon: <Scale className="h-4 w-4" />, tagline: "8 dilemmas & contradiction detector", badge: "Play · Ethics" },
    { id: "epistemology-lab" as PhilosophyTab, label: "Belief Web & Science", icon: <Network className="h-4 w-4" />, tagline: "Quine Web + Popper/Kuhn/Bayes", badge: "Play · Web" },
    { id: "contract-mind-lab" as PhilosophyTab, label: "Veil & Mind Matrix", icon: <Cpu className="h-4 w-4" />, tagline: "Rawls Veil + AI/Qualia/Free Will", badge: "Play · Mind" },
    { id: "drills" as PhilosophyTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as PhilosophyTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.philosophy?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("philosophy", activeTab);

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
        id: "lineage",
        label: `Global Lineage (${curriculum.lineage_nodes.length})`,
        render: () => (
          <PhilosophyLineagePanel
            nodes={curriculum.lineage_nodes}
            edges={curriculum.lineage_edges}
            onAskTutor={handleAskTutor}
          />
        ),
      },
      {
        id: "problems",
        label: `Open Problems (${curriculum.open_problems.length})`,
        render: () => (
          <PhilosophyOpenProblemsPanel
            problems={curriculum.open_problems}
            onAskTutor={handleAskTutor}
          />
        ),
      },
      {
        id: "thinkers",
        label: `Thinkers (${curriculum.thinkers.length})`,
        render: () => (
          <PhilosophyThinkersPanel
            thinkers={curriculum.thinkers}
            onSelectThinkerForBooks={(tid) => {
              setThinkerFilter(tid);
              setAtlasSection("library");
            }}
            onAskTutor={handleAskTutor}
          />
        ),
      },
      {
        id: "library",
        label: `Reading List (${curriculum.library.length})`,
        render: () => (
          <PhilosophyLibraryPanel
            books={curriculum.library}
            thinkerFilter={thinkerFilter}
            onClearThinkerFilter={() => setThinkerFilter("")}
            onAskTutor={handleAskTutor}
          />
        ),
      },
    ];
  }, [curriculum, thinkerFilter, handleAskTutor]);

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
          <GuidedTour stepIndex={tourIndex} steps={PHILOSOPHY_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as PhilosophyLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Global Philosophy: Epistemology, Ethics &amp; Mind...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Philosophy & Mind · Global East–West Matrix"
                headline="Test Your Intuitions Across Epistemology, Ethics, Political Justice & Machine Minds"
                description="Put Descartes, Nāgārjuna, Zhuangzi, Kant, Rawls, Amartya Sen & David Chalmers in one workspace—exposing hidden moral contradictions, shocking Quinean webs of belief, and tuning societies behind the Veil of Ignorance."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Audit Your Moral & Mind Coherence", subtitle: "Spot hidden contradictions across Trolley, Transplant & Chinese Room", highlight: true, onClick: () => setActiveTab("intuition-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                  { title: "Log Credence on 8 Open Problems", subtitle: "Compare your views against PhilPapers baselines & East–West parallels", onClick: () => handleNavigate({ tab: "atlas", atlasSection: "problems" }) },
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) =>
                  handleNavigate(
                    uid === "phil7-east-west"
                      ? { tab: "atlas", atlasSection: "lineage" }
                      : { tab: UNIT_TO_LAB_TAB[uid] || "intuition-lab" }
                  )
                }
              />
            )}
            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="philosophy"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={PHILOSOPHY_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}
            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="philosophy"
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
            {activeTab === "intuition-lab" && (
              <IntuitionEquilibriumLab
                experiments={curriculum.thought_experiments}
                initialPreset={preset}
                onAskTutor={handleAskTutor}
              />
            )}
            {activeTab === "epistemology-lab" && (
              <EpistemologyWebLab
                initialMode={epiMode}
                initialArchitecture={architecture}
                initialShockNodeId={shockNodeId}
              />
            )}
            {activeTab === "contract-mind-lab" && (
              <ContractMindLab initialMode={cmMode} />
            )}
            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="philosophy"
                accentColor={accent}
                quizTitle="Global Philosophy Diagnostics"
                rubricTitle="Open-Ended East–West & Analytic Grader"
                rubricPlaceholder="Reconcile Trolley vs Transplant, compare Quine & Nyaya, evaluate AI in the Chinese Room, or critique Rawls via Sen..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}
            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="philosophy"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter epistemology, ethics, East–West & philosophy of mind terms..."
                tutorContextKey="philosophy-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Global Philosophy: Epistemology (Gettier, Quine, Nyaya), Metaphysics (Relation R, Nagarjuna Sunyata), Ethics (Kant, Mill, Mozi), Political (Rawls, Nozick, Sen, Ubuntu), Mind/AI (Mary's Room, Chinese Room), Science (Popper, Kuhn), Existentialism (Beauvoir, Zhuangzi, Nishida)"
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
