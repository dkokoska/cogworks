import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, BrainCircuit, Compass, Eye, Layers, Map, Sparkles, Zap } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, NEURO_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, NeuroCurriculum, NeuroLabAction } from "../../core/types";
import { NEURO_CODEX_CHAPTERS } from "./codexData";
import { HodgkinHuxleyLab } from "./components/HodgkinHuxleyLab";
import { SensoryCircuitsLab } from "./components/SensoryCircuitsLab";
import { SynapseLtpLab } from "./components/SynapseLtpLab";

type NeuroTab = "overview" | "codex" | "labs" | "neuron-lab" | "synapse-lab" | "circuits-lab" | "drills" | "atlas";
const VALID_TABS: NeuroTab[] = ["overview", "codex", "labs", "neuron-lab", "synapse-lab", "circuits-lab", "drills", "atlas"];
const TAB_LABELS: Record<NeuroTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "neuron-lab": "Hodgkin-Huxley",
  "synapse-lab": "Synapse & LTP",
  "circuits-lab": "Sensory & Circuits",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, NeuroTab> = {
  "neuro1-membrane": "neuron-lab",
  "neuro2-action-potential": "neuron-lab",
  "neuro3-synapses-ltp": "synapse-lab",
  "neuro4-sensory": "circuits-lab",
  "neuro5-circuits-sleep": "circuits-lab",
  "neuro6-neuropharm-ai": "synapse-lab",
};

export function NeuroFactoryApp({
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
  const [curriculum, setCurriculum] = useState<NeuroCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<NeuroTab>({
    factoryId: "neuro",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "neuro" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("neurotransmitters");

  // Interactive Lab Params
  const [stimUa, setStimUa] = useState(12);
  const [kOutMm, setKOutMm] = useState(4.0);
  const [ttxBlock, setTtxBlock] = useState(0);
  const [teaBlock, setTeaBlock] = useState(0);
  const [myelinated, setMyelinated] = useState(true);

  const [epspCount, setEpspCount] = useState(3);
  const [ipspCount, setIpspCount] = useState(1);
  const [isiMs, setIsiMs] = useState(8);
  const [pairedPostDepol, setPairedPostDepol] = useState(true);
  const [drug, setDrug] = useState("none");

  const [circuitId, setCircuitId] = useState("hippocampus_memory");
  const [lesionNode, setLesionNode] = useState("none");
  const [sleepStage, setSleepStage] = useState("rem");
  const [stimCenter, setStimCenter] = useState(1.0);
  const [stimSurround, setStimSurround] = useState(0.0);

  const [tutorTopic, setTutorTopic] = useState("Neuroscience & Brain Circuits");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getNeuroCurriculum(), cogworksApi.getLabProgress("neuro")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.neuro?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `neuro-tab-${activeTab}`,
      factoryId: "neuro",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: NeuroLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.stimUa !== undefined) setStimUa(action.stimUa);
      if (action.kOutMm !== undefined) setKOutMm(action.kOutMm);
      if (action.ttxBlock !== undefined) setTtxBlock(action.ttxBlock);
      if (action.teaBlock !== undefined) setTeaBlock(action.teaBlock);
      if (action.myelinated !== undefined) setMyelinated(action.myelinated);
      if (action.epspCount !== undefined) setEpspCount(action.epspCount);
      if (action.ipspCount !== undefined) setIpspCount(action.ipspCount);
      if (action.isiMs !== undefined) setIsiMs(action.isiMs);
      if (action.pairedPostDepol !== undefined) setPairedPostDepol(action.pairedPostDepol);
      if (action.drug !== undefined) setDrug(action.drug);
      if (action.circuitId !== undefined) setCircuitId(action.circuitId);
      if (action.lesionNode !== undefined) setLesionNode(action.lesionNode);
      if (action.sleepStage !== undefined) setSleepStage(action.sleepStage);
      if (action.stimulusCenter !== undefined) setStimCenter(action.stimulusCenter);
      if (action.stimulusSurround !== undefined) setStimSurround(action.stimulusSurround);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = NEURO_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as NeuroLabAction);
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
      setActiveTab(demo.tab as NeuroTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as NeuroTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as NeuroTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as NeuroTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "neuron-lab" as NeuroTab, label: "Hodgkin-Huxley", icon: <Zap className="h-4 w-4" />, tagline: "Nernst rest, TTX/TEA & Myelin", badge: "Play · Axon" },
    { id: "synapse-lab" as NeuroTab, label: "Synapse & LTP", icon: <Sparkles className="h-4 w-4" />, tagline: "NMDA Mg²⁺ & Pharmacology", badge: "Play · LTP" },
    { id: "circuits-lab" as NeuroTab, label: "Sensory & Circuits", icon: <Eye className="h-4 w-4" />, tagline: "Retinal edges, H.M. & Sleep EEG", badge: "Play · Brain" },
    { id: "drills" as NeuroTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as NeuroTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.neuro?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("neuro", activeTab);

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
        id: "neurotransmitters",
        label: `Neurotransmitters (${curriculum.neurotransmitters.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.neurotransmitters.map((n) => (
              <div key={n.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="flex justify-between font-bold text-white"><span>{n.name}</span><span className="text-[11px] text-cyan-300">{n.family}</span></div>
                <div className="text-[11px] text-purple-300">Receptors: {n.receptors} · {n.clearance}</div>
                <div className="text-slate-300">{n.role}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "case_studies",
        label: `Lesion Cases (${curriculum.case_studies.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.case_studies.map((c) => (
              <div key={c.patient} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{c.patient}</div>
                <div className="text-[11px] text-amber-300">{c.lesion}</div>
                <div className="text-slate-300">{c.insight}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "thinkers",
        label: `Pioneers (${curriculum.thinkers.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.thinkers.map((th) => (
              <div key={th.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="flex justify-between font-bold text-white"><span>{th.name}</span><span className="text-[11px] text-cyan-300">{th.era}</span></div>
                <div className="text-[11px] text-emerald-300">{th.tradition}</div>
                <div className="text-slate-300">{th.core_idea}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "library",
        label: `Reading List (${curriculum.library.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.library.map((bk) => (
              <div key={bk.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{bk.title}</div>
                <div className="text-[11px] text-cyan-300">{bk.author} · {bk.category}</div>
                <div className="text-slate-300">{bk.why}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={NEURO_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as NeuroLabAction)} onClose={() => setActiveDemoId(null)} />}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Neuroscience &amp; Brain Circuits...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Mind & Biology · Hodgkin-Huxley Spikes, LTP & Brain Circuits"
                headline="Fire Action Potentials, Unlock NMDA Plasticity & Map Consciousness to Hardware"
                description="Step directly from Nernst ion batteries and 4-ODE Hodgkin-Huxley spikes up to Hebbian synaptic LTP, neuropharmacology, retinal edge detection, Patient H.M. memory systems, and 20-watt cortex vs silicon AI."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Drive Live Hodgkin-Huxley Spikes", subtitle: "Inject current, test TTX/TEA toxins, or trigger hyperkalemic h-gate block", highlight: true, onClick: () => setActiveTab("neuron-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "neuron-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="neuro" factoryName={factory.name} factoryAccent={accent} chapters={NEURO_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="neuro" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "neuron-lab" && <HodgkinHuxleyLab initialStimUa={stimUa} initialKOutMm={kOutMm} initialTtxBlock={ttxBlock} initialTeaBlock={teaBlock} initialMyelinated={myelinated} />}
            {activeTab === "synapse-lab" && <SynapseLtpLab initialEpsp={epspCount} initialIpsp={ipspCount} initialIsi={isiMs} initialPaired={pairedPostDepol} initialDrug={drug} />}
            {activeTab === "circuits-lab" && <SensoryCircuitsLab initialCircuitId={circuitId} initialLesionNode={lesionNode} initialSleepStage={sleepStage} initialCenter={stimCenter} initialSurround={stimSurround} />}
            {activeTab === "drills" && <LorePracticeTab factoryId="neuro" accentColor={accent} quizTitle="Neuroscience & Biophysics Diagnostics" rubricTitle="Open-Ended Synaptic & Circuit Grader" rubricPlaceholder="Explain m/h/n AP choreography, NMDA Mg2+ coincidence detection, Patient H.M. dissociation, or 20W brain STDP vs backprop..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="neuro" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter Hodgkin-Huxley, Nernst, NMDA, lesions & pharmacology terms..." tutorContextKey="neuro-atlas" tutorTopic={tutorTopic} tutorContext="Neuroscience & Brain Circuits: Nernst/GHK, Hodgkin-Huxley RK4, Cable Theory Myelin, NMDA LTP, Neuropharmacology, Retinal Lateral Inhibition, Patient H.M. & Sleep EEG" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
