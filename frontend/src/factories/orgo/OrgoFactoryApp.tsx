import { useCallback, useEffect, useState } from "react";
import { BookMarked, BookOpen, FlaskConical, GitBranch, Layers, Map, Microscope, Sparkles, TrendingUp } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { useFactoryTab } from "../../core/navigation";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, ORGO_TOUR_STEPS } from "../../core/components/GuidedTour";
import { LoreCodexTab } from "../../core/components/LoreCodexTab";
import { LoreTabBar } from "../../core/components/LoreTabBar";
import { ToyShowMeOverlay } from "../../core/components/ToyShowMeOverlay";
import { LORE_FACTORY_CURIOSITY, recordDiscovery } from "../../core/loreCuriosity";
import { getDemoForTab, TOY_DEMOS } from "../../core/toyDemos";
import type { FactoryInfo, OrgoCurriculum, OrgoLabAction } from "../../core/types";
import { ORGO_CODEX_CHAPTERS } from "./codexData";
import { RetrosynthesisPuzzleLab } from "./components/RetrosynthesisPuzzleLab";
import { PhysOrgLab } from "./components/PhysOrgLab";
import { AtlasTutorTab } from "./tabs/AtlasTutorTab";
import { DrillsTab } from "./tabs/DrillsTab";
import { LabsTab } from "./tabs/LabsTab";
import { OverviewTab } from "./tabs/OverviewTab";
import { ReactionLabTab } from "./tabs/ReactionLabTab";
import { SpectroscopyTab } from "./tabs/SpectroscopyTab";

type OrgoTab = "overview" | "codex" | "labs" | "reaction-lab" | "spectroscopy" | "physorg-lab" | "retro-lab" | "drills" | "atlas";

const ORGO_TAB_LABELS: Record<OrgoTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "reaction-lab": "Reaction Lab",
  spectroscopy: "Spectroscopy",
  "physorg-lab": "PhysOrg & Pericyclics",
  "retro-lab": "Retrosynthesis Builder",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const VALID_ORGO_TABS: OrgoTab[] = ["overview", "codex", "labs", "reaction-lab", "spectroscopy", "physorg-lab", "retro-lab", "drills", "atlas"];

export function OrgoFactoryApp({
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
  const [curriculum, setCurriculum] = useState<OrgoCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<OrgoTab>({
    factoryId: "orgo",
    validTabs: VALID_ORGO_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: ORGO_TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "orgo" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  // Cross-tab deep-link state
  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [labId, setLabId] = useState<string | undefined>(undefined);
  const [reactionSubtab, setReactionSubtab] = useState<"mechanisms" | "simulator">("mechanisms");
  const [mechanismId, setMechanismId] = useState<string | undefined>(undefined);
  const [stepIdx, setStepIdx] = useState<number | undefined>(undefined);
  const [smiles, setSmiles] = useState<string | undefined>(undefined);
  const [snePreset, setSnePreset] = useState<
    { substrate: string; reagent: string; solvent: string; temperature: string } | undefined
  >(undefined);
  const [mysteryId, setMysteryId] = useState<string | undefined>(undefined);
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<"pka" | "spec" | "carbonyls" | "glossary">("pka");
  const [tutorTopic, setTutorTopic] = useState("Organic Chemistry");
  const [tutorContext, setTutorContext] = useState("ARIO, Stereochemistry, Reaction Mechanisms & Spectroscopy");
  const [pendingTutorPrompt, setPendingTutorPrompt] = useState("");

  useEffect(() => {
    Promise.all([
      cogworksApi.getOrgoCurriculum(),
      cogworksApi.getLabProgress("orgo"),
    ]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.orgo?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `orgo-tab-${activeTab}`,
      factoryId: "orgo",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleActionNavigate = useCallback((action: OrgoLabAction) => {
    setActiveTab(action.tab);
    if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
    if (action.labId) setLabId(action.labId);
    if (action.subtab) setReactionSubtab(action.subtab);
    if (action.mechanismId) setMechanismId(action.mechanismId);
    if (typeof action.stepIdx === "number") setStepIdx(action.stepIdx);
    if (action.smiles) setSmiles(action.smiles);
    if (action.snePreset) setSnePreset(action.snePreset);
    if (action.mysteryId) setMysteryId(action.mysteryId);
    if (action.unitId) setDrillUnitId(action.unitId);
    if (action.atlasSection && ["pka", "spec", "carbonyls", "glossary"].includes(action.atlasSection)) {
      setAtlasSection(action.atlasSection as any);
    }
    if (action.tutorTopic) setTutorTopic(action.tutorTopic);
    if (action.tutorPrompt) setPendingTutorPrompt(action.tutorPrompt);
  }, []);

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = ORGO_TOUR_STEPS[idx];
      if (step?.action) {
        handleActionNavigate(step.action);
      }
    },
    [handleActionNavigate]
  );

  const handleToggleStep = async (targetLabId: string, stepId: string, completed: boolean) => {
    const res = await cogworksApi.toggleLabProgress({
      factory_id: "orgo",
      lab_id: targetLabId,
      step_id: stepId,
      completed,
    });
    setCompletedSteps(res.completed_steps);
    if (completed) {
      const lab = curriculum?.labs.find((l) => l.id === targetLabId);
      const step = lab?.steps.find((s) => s.id === stepId);
      if (step) {
        recordDiscovery({
          id: `orgo-lab-${stepId}`,
          factoryId: "orgo",
          factoryName: factory.name,
          title: step.title,
          detail: lab ? `Guided Lab: ${lab.title}` : "Completed interactive Orgo lab step",
          accent: factory.accent_color,
          tab: "labs",
        });
      }
    }
  };

  const handleAskTutor = (topic: string, prompt: string, contextText: string) => {
    setTutorTopic(topic);
    setTutorContext(contextText);
    setPendingTutorPrompt(prompt);
    setActiveTab("atlas");
  };

  const navTabs: { id: OrgoTab; label: string; icon: React.ReactNode; tagline?: string; badge?: string }[] = [
    { id: "overview", label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex", label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs", label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    { id: "reaction-lab", label: "Reaction Lab", icon: <FlaskConical className="h-4 w-4" />, tagline: "Push curved arrows & test stereochemistry" },
    { id: "spectroscopy", label: "Spectroscopy", icon: <Microscope className="h-4 w-4" />, tagline: "Crack IR + NMR spectra & solve unknowns" },
    {
      id: "physorg-lab",
      label: "PhysOrg & Pericyclics",
      icon: <TrendingUp className="h-4 w-4" />,
      tagline: "Hammett rho/sigma+, Woodward-Hoffmann & KIE",
      badge: "PhD · PhysOrg",
    },
    {
      id: "retro-lab",
      label: "Retrosynthesis Builder",
      icon: <GitBranch className="h-4 w-4" />,
      tagline: "Wire backward disconnections without competing reactivity",
      badge: "New · Canvas",
    },
    { id: "drills", label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas", label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("orgo", activeTab);

  const handleStartDemo = useCallback((demoId: string) => {
    const demo = TOY_DEMOS[demoId];
    if (!demo) return;
    setActiveTab(demo.tab as OrgoTab);
    setActiveDemoId(demoId);
  }, []);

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
        {/* Sub-navigation bar */}
        <LoreTabBar
          tabs={navTabs}
          activeTab={activeTab}
          onSelectTab={(id) => {
            setActiveTab(id);
            if (activeDemo && activeDemo.tab !== id) setActiveDemoId(null);
          }}
          accentColor={factory.accent_color || "#10b981"}
          showMe={{
            visible: Boolean(tabDemo && !activeDemoId),
            label: tabDemo ? `Show Me: ${tabDemo.title}` : "Show Me",
            onClick: () => tabDemo && setActiveDemoId(tabDemo.id),
          }}
        />

        {tourActive && (
          <GuidedTour
            stepIndex={tourIndex}
            steps={ORGO_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleActionNavigate(a as OrgoLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Organic Chemistry Knowledge Factory...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <OverviewTab
                curriculum={curriculum}
                completedSteps={completedSteps}
                onNavigate={handleActionNavigate}
                onStartDemo={handleStartDemo}
              />
            )}
            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="orgo"
                factoryName={factory.name}
                factoryAccent={factory.accent_color}
                chapters={ORGO_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleActionNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}
            {activeTab === "labs" && (
              <LabsTab
                curriculum={curriculum}
                completedSteps={completedSteps}
                initialLabId={labId}
                onToggleStep={handleToggleStep}
                onNavigate={handleActionNavigate}
              />
            )}
            {activeTab === "reaction-lab" && (
              <ReactionLabTab
                curriculum={curriculum}
                initialSubtab={reactionSubtab}
                initialMechanismId={mechanismId}
                initialStepIdx={stepIdx}
                initialSmiles={smiles}
                initialSnePreset={snePreset}
                onAskTutor={handleAskTutor}
              />
            )}
            {activeTab === "spectroscopy" && (
              <SpectroscopyTab
                curriculum={curriculum}
                initialMysteryId={mysteryId}
                onAskTutor={handleAskTutor}
              />
            )}
            {activeTab === "retro-lab" && <RetrosynthesisPuzzleLab />}
            {activeTab === "physorg-lab" && <PhysOrgLab />}
            {activeTab === "drills" && (
              <DrillsTab
                curriculum={curriculum}
                initialUnitId={drillUnitId}
              />
            )}
            {activeTab === "atlas" && (
              <AtlasTutorTab
                curriculum={curriculum}
                initialSection={atlasSection}
                tutorTopic={tutorTopic}
                tutorContext={tutorContext}
                pendingPrompt={pendingTutorPrompt}
                onConsumedPrompt={() => setPendingTutorPrompt("")}
                onNavigate={handleActionNavigate}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
