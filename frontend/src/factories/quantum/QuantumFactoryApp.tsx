import { useCallback, useEffect, useMemo, useState } from "react";
import { Atom, BookMarked, BookOpen, Cpu, Layers, Map, Sparkles, Waves } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, QUANTUM_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, QuantumCurriculum, QuantumLabAction } from "../../core/types";
import { QUANTUM_CODEX_CHAPTERS } from "./codexData";
import { BlochAndCircuitView } from "./components/BlochAndCircuitView";
import { DoubleSlitCanvasLab } from "./components/DoubleSlitCanvasLab";
import { WavefunctionPlot } from "./components/WavefunctionPlot";

type QuantumTab = "overview" | "codex" | "labs" | "wave-lab" | "circuit-lab" | "double-slit" | "drills" | "atlas";
const VALID_QUANTUM_TABS: QuantumTab[] = ["overview", "codex", "labs", "double-slit", "wave-lab", "circuit-lab", "drills", "atlas"];
const QUANTUM_TAB_LABELS: Record<QuantumTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "double-slit": "Double-Slit Photons",
  "wave-lab": "Waves & Tunneling",
  "circuit-lab": "Bloch & Circuits",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

export function QuantumFactoryApp({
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
  const [curriculum, setCurriculum] = useState<QuantumCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<QuantumTab>({
    factoryId: "quantum",
    validTabs: VALID_QUANTUM_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: QUANTUM_TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "quantum" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [wavePreset, setWavePreset] = useState<QuantumLabAction["wavePreset"]>();
  const [tunnelPreset, setTunnelPreset] = useState<QuantumLabAction["tunnelPreset"]>();
  const [blochGates, setBlochGates] = useState<string[] | undefined>();
  const [circuitPresetId, setCircuitPresetId] = useState<string | undefined>();
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("gates");
  const [tutorTopic, setTutorTopic] = useState("Quantum Mechanics");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getQuantumCurriculum(), cogworksApi.getLabProgress("quantum")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.quantum?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `quantum-tab-${activeTab}`,
      factoryId: "quantum",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: QuantumLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.wavePreset) setWavePreset(action.wavePreset);
      if (action.tunnelPreset) setTunnelPreset(action.tunnelPreset);
      if (action.blochGates) setBlochGates(action.blochGates);
      if (action.circuitPresetId) setCircuitPresetId(action.circuitPresetId);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = QUANTUM_TOUR_STEPS[idx];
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
      setActiveTab(demo.tab as QuantumTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as QuantumTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as QuantumTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as QuantumTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    { id: "double-slit" as QuantumTab, label: "Double-Slit Photons", badge: "New · Canvas", tagline: "Fire single photons & collapse interference", icon: <Atom className="h-4 w-4" /> },
    { id: "wave-lab" as QuantumTab, label: "Wave & Tunneling", tagline: "Standing wavefunctions & energy barriers", icon: <Waves className="h-4 w-4" /> },
    { id: "circuit-lab" as QuantumTab, label: "Bloch & Circuits", tagline: "Qubit rotations & Bell entanglement", icon: <Cpu className="h-4 w-4" /> },
    { id: "drills" as QuantumTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as QuantumTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.quantum?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("quantum", activeTab);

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
        id: "gates",
        label: "Quantum Gates",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.gates.map((g) => (
              <div key={g.gate} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex flex-wrap justify-between font-semibold text-white">
                  <span>{g.gate}</span>
                  <code className="text-cyan-300">{g.matrix}</code>
                </div>
                <div className="mt-1 text-slate-400">
                  {g.bloch} — {g.effect}
                </div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "dirac",
        label: "Dirac Bra-Ket",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.dirac.map((d) => (
              <div key={d.notation} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-semibold">
                  <code className="text-cyan-300">{d.notation}</code>
                  <span className="text-white">{d.meaning}</span>
                </div>
                <div className="mt-1 text-slate-400">{d.math}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "scaling",
        label: "Energy Ladders",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.scaling.map((s) => (
              <div key={s.system} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-semibold text-white">
                  <span>{s.system}</span>
                  <code className="text-emerald-300">{s.formula}</code>
                </div>
                <div className="mt-1 text-slate-400">
                  {s.spacing} • {s.ground}
                </div>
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
          <GuidedTour stepIndex={tourIndex} steps={QUANTUM_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as QuantumLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Quantum Mechanics Knowledge Factory...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrowIcon={<Atom className="h-4 w-4" />}
                eyebrow="Quantum Playground & Intuition Path"
                headline="See Amplitudes, Tunneling & Entanglement Visually"
                description="Explore 1D standing waves and barrier tunneling, rotate qubits across the 3D Bloch sphere, fire single photons through slits, and verify Bell entanglement."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "Single-Photon Double-Slit",
                    subtitle: "Fire photons & toggle the Which-Path observer",
                    highlight: true,
                    onClick: () => handleNavigate({ tab: "double-slit" }),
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
                  durationMin: u.estimated_minutes,
                  keyConcepts: u.key_concepts,
                }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => {
                  const labActionTab = curriculum.labs.find((l) => l.unit_id === uid)?.steps.find((s) => s.action)?.action?.tab;
                  handleNavigate({ tab: labActionTab || "double-slit" });
                }}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="quantum"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={QUANTUM_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="quantum"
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

            {activeTab === "double-slit" && <DoubleSlitCanvasLab />}
            {activeTab === "wave-lab" && <WavefunctionPlot initialWavePreset={wavePreset} initialTunnelPreset={tunnelPreset} />}
            {activeTab === "circuit-lab" && <BlochAndCircuitView curriculum={curriculum} initialBlochGates={blochGates} initialCircuitPresetId={circuitPresetId} />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="quantum"
                accentColor={accent}
                quizTitle="Quantum Quiz & AI Generator"
                rubricTitle="Derivation & Concept Rubric"
                rubricPlaceholder="Write your physical explanation..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="quantum"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Search quantum concepts..."
                onGlossaryAction={(act) => handleNavigate(act as QuantumLabAction)}
                tutorContextKey="quantum-general"
                tutorTopic={tutorTopic}
                tutorContext="Wavefunctions, Tunneling, Dirac Operators, Bloch Sphere & Bell Entanglement"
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
