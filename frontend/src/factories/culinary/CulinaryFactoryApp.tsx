import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Flame, Layers, Map, Sparkles, UtensilsCrossed } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { CULINARY_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { CulinaryCurriculum, CulinaryLabAction, FactoryInfo } from "../../core/types";
import { CULINARY_CODEX_CHAPTERS } from "./codexData";
import { FlavorMoleculeLab } from "./components/FlavorMoleculeLab";
import { MaillardEmulsionLab } from "./components/MaillardEmulsionLab";
import { SteakHeatSimLab } from "./components/SteakHeatSimLab";

type CulinaryTab = "overview" | "codex" | "labs" | "steak-lab" | "heat-lab" | "flavor-lab" | "drills" | "atlas";
const VALID_TABS: CulinaryTab[] = ["overview", "codex", "labs", "steak-lab", "heat-lab", "flavor-lab", "drills", "atlas"];
const TAB_LABELS: Record<CulinaryTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "steak-lab": "Steak & Pan Heat Sim",
  "heat-lab": "Maillard & Emulsions",
  "flavor-lab": "Flavor Explorer",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

export function CulinaryFactoryApp({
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
  const accent = factory.accent_color || "#f97316";
  const [curriculum, setCurriculum] = useState<CulinaryCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<CulinaryTab>({
    factoryId: "culinary",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "culinary" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [maillardPreset, setMaillardPreset] = useState<CulinaryLabAction["maillardPreset"]>();
  const [emulsionPreset, setEmulsionPreset] = useState<CulinaryLabAction["emulsionPreset"]>();
  const [smiles, setSmiles] = useState<string | undefined>();
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("temps");
  const [tutorTopic, setTutorTopic] = useState("Kitchen & Flavor Chemistry");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getCulinaryCurriculum(), cogworksApi.getLabProgress("culinary")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.culinary?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `culinary-tab-${activeTab}`,
      factoryId: "culinary",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: CulinaryLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.maillardPreset) setMaillardPreset(action.maillardPreset);
      if (action.emulsionPreset) setEmulsionPreset(action.emulsionPreset);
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
      const step = CULINARY_TOUR_STEPS[idx];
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
      setActiveTab(demo.tab as CulinaryTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as CulinaryTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as CulinaryTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as CulinaryTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    { id: "steak-lab" as CulinaryTab, label: "Steak & Pan Heat Sim", badge: "New · Canvas", tagline: "2D heat diffusion, flipping & carryover rest", icon: <Flame className="h-4 w-4" /> },
    { id: "heat-lab" as CulinaryTab, label: "Maillard & Emulsions", tagline: "Browning kinetics & lecithin sauce stability", icon: <Flame className="h-4 w-4" /> },
    { id: "flavor-lab" as CulinaryTab, label: "Flavor Explorer", tagline: "3D aroma compounds & spice pairings", icon: <UtensilsCrossed className="h-4 w-4" /> },
    { id: "drills" as CulinaryTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as CulinaryTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.culinary?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("culinary", activeTab);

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
        id: "temps",
        label: "Temperature Guide",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.temps.map((t) => (
              <div key={t.temp} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-bold text-white">
                  <span>{t.event}</span>
                  <span className="text-orange-300">{t.temp}</span>
                </div>
                <div className="mt-1 text-slate-300">{t.chemistry}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "pairings",
        label: "Flavor Pairings",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.pairings.map((p) => (
              <div key={p.pair} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{p.pair}</div>
                <div className="mt-1 text-emerald-300">{p.why}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={CULINARY_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as CulinaryLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Kitchen &amp; Flavor Chemistry...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Everyday Kitchen Chemistry"
                headline="Crust Physics, Silky Sauces & Flavor Molecules"
                description="Cook with first principles—simulate steak heat diffusion & carryover rest live, break the 100°C steam barrier, and hold creamy emulsions."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "2D Steak & Pan Heat Sim",
                    subtitle: "Beat the 100°C steam stall & watch carryover heat",
                    highlight: true,
                    onClick: () => handleNavigate({ tab: "steak-lab" }),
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
                  handleNavigate({ tab: labActionTab || "steak-lab" });
                }}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="culinary"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={CULINARY_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="culinary"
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

            {activeTab === "steak-lab" && <SteakHeatSimLab />}
            {activeTab === "heat-lab" && <MaillardEmulsionLab maillardPreset={maillardPreset} emulsionPreset={emulsionPreset} />}
            {activeTab === "flavor-lab" && <FlavorMoleculeLab presets={curriculum.presets} initialSmiles={smiles} />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="culinary"
                accentColor={accent}
                quizTitle="Kitchen Diagnostics"
                rubricTitle="Open-Ended Rubric Grader"
                rubricPlaceholder="Explain searing heat, pH crust boosts, or fat-soluble flavor blooming..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="culinary"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter kitchen chemistry terms..."
                tutorContextKey="culinary-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Maillard Reaction, Emulsions, Meat Proteins, Flavor Receptors & Fermentation"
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
