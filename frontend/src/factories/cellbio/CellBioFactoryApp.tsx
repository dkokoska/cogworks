import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Compass, Dna, Droplets, Flame, Layers, Map } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { CELLBIO_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { CellBioCurriculum, CellBioLabAction, FactoryInfo } from "../../core/types";
import { CELLBIO_CODEX_CHAPTERS } from "./codexData";
import { AtpRespirationCanvasLab } from "./components/AtpRespirationCanvasLab";
import { MembraneOsmosisCanvasLab } from "./components/MembraneOsmosisCanvasLab";
import { PunnettGeneticsCanvasLab } from "./components/PunnettGeneticsCanvasLab";

type CellBioTab = "overview" | "codex" | "labs" | "membrane-lab" | "atp-lab" | "punnett-lab" | "drills" | "atlas";
const VALID_TABS: CellBioTab[] = ["overview", "codex", "labs", "membrane-lab", "atp-lab", "punnett-lab", "drills", "atlas"];
const TAB_LABELS: Record<CellBioTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "membrane-lab": "Osmosis Lab",
  "atp-lab": "ATP Turbine",
  "punnett-lab": "Punnett Cross",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, CellBioTab> = {
  "bio1-organelles": "membrane-lab",
  "bio2-membranes": "membrane-lab",
  "bio3-atp": "atp-lab",
  "bio4-dna": "punnett-lab",
  "bio5-expression": "punnett-lab",
  "bio6-genetics": "punnett-lab",
};

export function CellBioFactoryApp({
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
  const accent = factory.accent_color || "#22c55e";
  const [curriculum, setCurriculum] = useState<CellBioCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<CellBioTab>({
    factoryId: "cellbio",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "cellbio" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("cell");
  const [tutorTopic, setTutorTopic] = useState("Cell Biology & Genetics");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getCellBioCurriculum(), cogworksApi.getLabProgress("cellbio")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.cellbio?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `cellbio-tab-${activeTab}`,
      factoryId: "cellbio",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback((action: CellBioLabAction) => {
    const target = (action.tab as CellBioTab) || "overview";
    setActiveTab(target);
    if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
    if (action.labId) setActiveLabId(action.labId);
    if (action.unitId) setDrillUnitId(action.unitId);
    if (action.atlasSection) setAtlasSection(action.atlasSection);
  }, [setActiveTab]);

  const handleStartDemo = useCallback(
    (demoId: string) => {
      const demo = TOY_DEMOS[demoId];
      if (!demo) return;
      handleNavigate({ tab: demo.tab as CellBioTab });
      setActiveDemoId(demoId);
    },
    [handleNavigate]
  );

  const handleAskTutor = useCallback((topic: string, prompt: string) => {
    setTutorTopic(topic);
    setPendingPrompt(prompt);
    setActiveTab("atlas");
  }, [setActiveTab]);

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = CELLBIO_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as CellBioLabAction);
    },
    [handleNavigate]
  );

  const tabs = [
    { id: "overview" as CellBioTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as CellBioTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as CellBioTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "membrane-lab" as CellBioTab,
      label: "Osmosis Lab",
      icon: <Droplets className="h-4 w-4" />,
      tagline: "Watch Hypotonic swelling, Isotonic saline & Hypertonic crenation",
      badge: "New · Canvas",
    },
    {
      id: "atp-lab" as CellBioTab,
      label: "ATP Turbine",
      icon: <Flame className="h-4 w-4" />,
      tagline: "Spin ATP Synthase with O₂ (~32 ATP) vs anaerobic sprint (2 ATP)",
      badge: "New · Canvas",
    },
    {
      id: "punnett-lab" as CellBioTab,
      label: "Punnett Cross",
      icon: <Dna className="h-4 w-4" />,
      tagline: "Cross Aa × Aa alleles & simulate 100 Mendelian offspring",
      badge: "New · Canvas",
    },
    { id: "drills" as CellBioTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as CellBioTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.cellbio?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("cellbio", activeTab);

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
        id: "cell",
        label: "Cell & Energy Engines",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.cell.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-emerald-300">{r.spec}</div>
                <div className="mt-0.5 text-slate-400">{r.intuition}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "genetics",
        label: "DNA, Dogma & Genetics",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.genetics.map((r) => (
              <div key={r.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.concept}</div>
                <div className="mt-1 font-mono text-cyan-300">{r.spec}</div>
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
          tabs={tabs}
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
          <GuidedTour stepIndex={tourIndex} steps={CELLBIO_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as CellBioLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Cell Biology &amp; Genetics...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Biology Gateway · Prepares Biochemistry & Genetics Intuition"
                headline="See Osmosis Swell Cells, Proton Turbines Spin ATP & Punnett Crosses Roll"
                description="Bridge general chemistry and biochemistry through living cells—watching bilayer tonicity, O₂ ATP yield, DNA base pairing, and Mendelian genetics come alive."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "Watch Hypotonic vs Hypertonic Osmosis",
                    subtitle: "See water chase salt across lipid bilayers and why 0.9% IV saline protects blood cells",
                    highlight: true,
                    onClick: () => setActiveTab("membrane-lab"),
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
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "membrane-lab" })}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="cellbio"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={CELLBIO_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="cellbio"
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

            {activeTab === "membrane-lab" && <MembraneOsmosisCanvasLab />}
            {activeTab === "atp-lab" && <AtpRespirationCanvasLab />}
            {activeTab === "punnett-lab" && <PunnettGeneticsCanvasLab />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="cellbio"
                accentColor={accent}
                quizTitle="Cell Bio & Genetics Diagnostics"
                rubricTitle="Open-Ended Biology Rubric Grader"
                rubricPlaceholder="Explain tonicity osmosis, O₂ ATP Synthase, DNA repair symmetry, or Aa × Aa carrier odds..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="cellbio"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter cell bio & genetics terms..."
                tutorContextKey="cellbio-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Organelles, Bilayers & Osmosis, Mitochondrial ATP, DNA Replication, Central Dogma & Mendelian Punnett Genetics"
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
