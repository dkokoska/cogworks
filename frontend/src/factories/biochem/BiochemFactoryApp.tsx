import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookMarked, BookOpen, Dna, Layers, Map, Sparkles, Workflow } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { BIOCHEM_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { BiochemCurriculum, BiochemLabAction, FactoryInfo } from "../../core/types";
import { BIOCHEM_CODEX_CHAPTERS } from "./codexData";
import { CodonMoleculeLab } from "./components/CodonMoleculeLab";
import { EnzymeDrugLab } from "./components/EnzymeDrugLab";
import { ProteinFolderCanvasLab } from "./components/ProteinFolderCanvasLab";

type BiochemTab = "overview" | "codex" | "labs" | "enzyme-lab" | "codon-lab" | "fold-lab" | "drills" | "atlas";
const VALID_TABS: BiochemTab[] = ["overview", "codex", "labs", "enzyme-lab", "codon-lab", "fold-lab", "drills", "atlas"];
const TAB_LABELS: Record<BiochemTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "enzyme-lab": "Enzyme & Drugs",
  "codon-lab": "DNA & Bio-Molecules",
  "fold-lab": "Protein Folder Toy",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

export function BiochemFactoryApp({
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
  const [curriculum, setCurriculum] = useState<BiochemCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<BiochemTab>({
    factoryId: "biochem",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "biochem" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [kineticsPreset, setKineticsPreset] = useState<BiochemLabAction["kineticsPreset"]>();
  const [mutationPreset, setMutationPreset] = useState<string | undefined>("sickle_missense");
  const [smiles, setSmiles] = useState<string | undefined>();
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("amino");
  const [tutorTopic, setTutorTopic] = useState("Biochemistry & Molecular Medicine");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getBiochemCurriculum(), cogworksApi.getLabProgress("biochem")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.biochem?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `biochem-tab-${activeTab}`,
      factoryId: "biochem",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: BiochemLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.kineticsPreset) setKineticsPreset(action.kineticsPreset);
      if (action.mutationPreset) setMutationPreset(action.mutationPreset);
      if (action.smiles) setSmiles(action.smiles);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = BIOCHEM_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action);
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
      setActiveTab(demo.tab as BiochemTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as BiochemTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as BiochemTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as BiochemTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    { id: "enzyme-lab" as BiochemTab, label: "Enzyme & Drugs", icon: <Activity className="h-4 w-4" />, tagline: "Michaelis-Menten curves & BBB potency" },
    { id: "codon-lab" as BiochemTab, label: "DNA & Bio-Molecules", icon: <Dna className="h-4 w-4" />, tagline: "Mutate codons & inspect biomolecule ligands" },
    {
      id: "fold-lab" as BiochemTab,
      label: "Protein Folder Toy",
      icon: <Workflow className="h-4 w-4" />,
      tagline: "Click HP residues, turn heat up & bury hydrophobic cores",
      badge: "New · Canvas",
    },
    { id: "drills" as BiochemTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as BiochemTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.biochem?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("biochem", activeTab);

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
        id: "amino",
        label: "Amino Acids",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.amino.map((a) => (
              <div key={a.group} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-bold text-white">
                  <span>{a.group}</span>
                  <span className="text-violet-300">{a.examples}</span>
                </div>
                <div className="mt-1 text-slate-300">{a.role}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "bioenergetics",
        label: "Bioenergetics & ATP",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.bioenergetics.map((b) => (
              <div key={b.pathway} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-bold text-white">
                  <span>{b.pathway}</span>
                  <span className="text-emerald-300">{b.yield}</span>
                </div>
                <div className="mt-1 text-slate-300">{b.intuition}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={BIOCHEM_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as BiochemLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Biochemistry &amp; Molecular Medicine...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Molecular Medicine & Life"
                headline="Enzymes, Drug Curves, Genetic Codons & Brain Barriers"
                description="Compare competitive vs allosteric medicines on live kinetics plots, flip single DNA letters inside Hemoglobin β, and audit real drugs with RDKit BBB rules."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "New: Hydrophobic Core Protein Folder",
                    subtitle: "Flip H/P beads, raise temperature & watch amphipathic folding physics",
                    highlight: true,
                    onClick: () => setActiveTab("fold-lab"),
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
                onOpenSandboxUnit={(uid) => {
                  const labActionTab = curriculum.labs.find((l) => l.unit_id === uid)?.steps.find((s) => s.action)?.action?.tab;
                  handleNavigate({ tab: labActionTab || "enzyme-lab" });
                }}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="biochem"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={BIOCHEM_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="biochem"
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

            {activeTab === "enzyme-lab" && <EnzymeDrugLab kineticsPreset={kineticsPreset} />}
            {activeTab === "codon-lab" && <CodonMoleculeLab presets={curriculum.presets} mutationPreset={mutationPreset} initialSmiles={smiles} />}
            {activeTab === "fold-lab" && <ProteinFolderCanvasLab />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="biochem"
                accentColor={accent}
                quizTitle="Biochem Diagnostics"
                rubricTitle="Open-Ended Rubric Grader"
                rubricPlaceholder="Explain enzyme inhibition, codon swaps, or prodrug BBB design..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="biochem"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter biochemistry terms..."
                tutorContextKey="biochem-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Proteins, Michaelis–Menten Kinetics, Codon Mutations, ATP & BBB Drugs"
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
