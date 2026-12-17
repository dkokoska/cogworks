import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, ArrowRightLeft, BookMarked, BookOpen, Flame, Layers, Map, Rocket, Sparkles, Zap } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, PHYSICS_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, PhysicsCurriculum, PhysicsLabAction } from "../../core/types";
import { PHYSICS_CODEX_CHAPTERS } from "./codexData";
import { ProjectileCanvasLab } from "./components/ProjectileCanvasLab";
import { PhysicsEmLab } from "./components/PhysicsEmLab";
import { PhysicsMechanicsLab } from "./components/PhysicsMechanicsLab";
import { ThermoHeatCanvasLab } from "./components/ThermoHeatCanvasLab";
import { WaveTankCanvasLab } from "./components/WaveTankCanvasLab";

type PhysicsTab = "overview" | "codex" | "labs" | "projectile-lab" | "mechanics-lab" | "waves-lab" | "thermo-lab" | "em-lab" | "drills" | "atlas";
const VALID_TABS: PhysicsTab[] = ["overview", "codex", "labs", "projectile-lab", "mechanics-lab", "waves-lab", "thermo-lab", "em-lab", "drills", "atlas"];
const TAB_LABELS: Record<PhysicsTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "projectile-lab": "Projectile Worlds",
  "mechanics-lab": "Forces & Collisions",
  "waves-lab": "Waves & Harmonics",
  "thermo-lab": "Thermo Heat Race",
  "em-lab": "Circuits & Induction",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, PhysicsTab> = {
  "phys1-kinematics": "projectile-lab",
  "phys2-newton": "mechanics-lab",
  "phys3-energy": "mechanics-lab",
  "phys4-waves": "waves-lab",
  "phys5-thermo": "thermo-lab",
  "phys6-em": "em-lab",
};

export function PhysicsFactoryApp({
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
  const accent = factory.accent_color || "#eab308";
  const [curriculum, setCurriculum] = useState<PhysicsCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<PhysicsTab>({
    factoryId: "physics",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "physics" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("mechanics");
  const [tutorTopic, setTutorTopic] = useState("Classical Physics & Thermodynamics");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getPhysicsCurriculum(), cogworksApi.getLabProgress("physics")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.physics?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `physics-tab-${activeTab}`,
      factoryId: "physics",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: PhysicsLabAction) => {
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
      const step = PHYSICS_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as PhysicsLabAction);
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
      setActiveTab(demo.tab as PhysicsTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as PhysicsTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as PhysicsTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as PhysicsTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    {
      id: "projectile-lab" as PhysicsTab,
      label: "Projectile Worlds",
      icon: <Rocket className="h-4 w-4" />,
      tagline: "Launch Earth vs Moon arcs with vx/vy split & air drag",
      badge: "Play · Canvas",
    },
    {
      id: "mechanics-lab" as PhysicsTab,
      label: "Forces & Collisions",
      icon: <ArrowRightLeft className="h-4 w-4" />,
      tagline: "Collisions, incline FBD friction & rollercoaster KE/PE",
      badge: "New · Sim",
    },
    {
      id: "waves-lab" as PhysicsTab,
      label: "Waves & Harmonics",
      icon: <Activity className="h-4 w-4" />,
      tagline: "Test 180° cancellation, acoustic beats & standing string nodes",
      badge: "Play · Canvas",
    },
    {
      id: "thermo-lab" as PhysicsTab,
      label: "Thermo Heat Race",
      icon: <Flame className="h-4 w-4" />,
      tagline: "Race copper vs cast iron bars & check Carnot ceiling",
      badge: "Play · Canvas",
    },
    {
      id: "em-lab" as PhysicsTab,
      label: "Circuits & Induction",
      icon: <Zap className="h-4 w-4" />,
      tagline: "Series vs parallel Ohm loops & spinning-coil Faraday EMF",
      badge: "New · Sim",
    },
    { id: "drills" as PhysicsTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as PhysicsTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.physics?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("physics", activeTab);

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
        id: "mechanics",
        label: "Mechanics & Energy",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.mechanics.map((m) => (
              <div key={m.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{m.name}</div>
                <div className="mt-1 font-mono text-yellow-300">{m.formula}</div>
                <div className="mt-0.5 text-slate-400">{m.intuition}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "thermo",
        label: "Fourier Heat & Carnot",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.thermo.map((t) => (
              <div key={t.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{t.name}</div>
                <div className="mt-1 font-mono text-orange-300">{t.formula}</div>
                <div className="mt-0.5 text-slate-400">{t.intuition}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "waves_em",
        label: "Waves & EM Fields",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.waves_em.map((w) => (
              <div key={w.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{w.name}</div>
                <div className="mt-1 font-mono text-cyan-300">{w.formula}</div>
                <div className="mt-0.5 text-slate-400">{w.intuition}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "experiments",
        label: `Experiments (${curriculum.atlas.experiments?.length || 0})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {(curriculum.atlas.experiments || []).map((ex) => (
              <div key={ex.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{ex.name}</div>
                <div className="mt-1 text-slate-300">{ex.breakthrough}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "thinkers",
        label: `Thinkers (${curriculum.atlas.thinkers?.length || 0})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {(curriculum.atlas.thinkers || []).map((th) => (
              <div key={th.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-bold text-white">
                  <span>{th.name}</span>
                  <span className="text-[11px] text-yellow-300">{th.era}</span>
                </div>
                <div className="mt-1 text-slate-300">{th.contribution}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={PHYSICS_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as PhysicsLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Classical Physics &amp; Thermodynamics...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Physics & Cyber Core · Relearn Force, Waves & Heat"
                headline="See Forces Split, Waves Cancel & Heat Race Across Copper vs Iron"
                description="Rebuild classical mechanics, energy conservation, standing harmonics, Fourier heat flow, and electromagnetic induction through visual simulation before equations."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "Launch Projectiles: Earth vs Moon & Air Drag",
                    subtitle: "Decouple constant horizontal vx from vertical freefall & inspect velocity arrows",
                    highlight: true,
                    onClick: () => setActiveTab("projectile-lab"),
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
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "projectile-lab" })}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="physics"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={PHYSICS_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="physics"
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

            {activeTab === "projectile-lab" && <ProjectileCanvasLab />}
            {activeTab === "mechanics-lab" && <PhysicsMechanicsLab />}
            {activeTab === "waves-lab" && <WaveTankCanvasLab />}
            {activeTab === "thermo-lab" && <ThermoHeatCanvasLab />}
            {activeTab === "em-lab" && <PhysicsEmLab />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="physics"
                accentColor={accent}
                quizTitle="Classical Physics & Thermo Diagnostics"
                rubricTitle="Open-Ended Physics Rubric Grader"
                rubricPlaceholder="Explain projectile independence, Newton 3 pairs, beats, Fourier conduction, or Faraday flux..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="physics"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter physics & thermodynamics terms..."
                tutorContextKey="physics-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Kinematics, Newton's Laws, Energy & Momentum, Standing Waves, Fourier Heat & Carnot Limits, EM Induction"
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
