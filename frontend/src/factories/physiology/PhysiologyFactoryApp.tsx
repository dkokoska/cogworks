import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Compass, Droplets, Flame, HeartPulse, Layers, Map } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, PHYSIOLOGY_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, PhysiologyCurriculum, PhysiologyLabAction } from "../../core/types";
import { PHYSIOLOGY_CODEX_CHAPTERS } from "./codexData";
import { CardioHemodynamicsLab } from "./components/CardioHemodynamicsLab";
import { EndoImmuneLab } from "./components/EndoImmuneLab";
import { RespRenalAcidBaseLab } from "./components/RespRenalAcidBaseLab";

type PhysiologyTab = "overview" | "codex" | "labs" | "cardio-lab" | "resp-renal-lab" | "endo-immune-lab" | "drills" | "atlas";
const VALID_TABS: PhysiologyTab[] = ["overview", "codex", "labs", "cardio-lab", "resp-renal-lab", "endo-immune-lab", "drills", "atlas"];
const TAB_LABELS: Record<PhysiologyTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "cardio-lab": "Cardio & PV Loops",
  "resp-renal-lab": "Bohr O₂ & Nephron",
  "endo-immune-lab": "Endocrine & Immune",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, PhysiologyTab> = {
  "physio1-homeostasis": "cardio-lab",
  "physio2-cardio": "cardio-lab",
  "physio3-respiratory": "resp-renal-lab",
  "physio4-renal": "resp-renal-lab",
  "physio5-endocrine": "endo-immune-lab",
  "physio6-immune": "endo-immune-lab",
};

export function PhysiologyFactoryApp({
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
  const accent = factory.accent_color || "#f43f5e";
  const [curriculum, setCurriculum] = useState<PhysiologyCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<PhysiologyTab>({
    factoryId: "physiology",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "physiology" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("organ_systems");

  // Lab parameters synced with Guided Labs / Show Me
  const [hr, setHr] = useState(72);
  const [edv, setEdv] = useState(120);
  const [afterload, setAfterload] = useState(90);
  const [contractility, setContractility] = useState(1.0);
  const [radius, setRadius] = useState(1.0);

  const [hbType, setHbType] = useState("adult");
  const [ph, setPh] = useState(7.4);
  const [paco2, setPaco2] = useState(40);
  const [hco3, setHco3] = useState(24);
  const [temp, setTemp] = useState(37);
  const [bpg, setBpg] = useState(1.0);

  const [endoMode, setEndoMode] = useState<"glucose" | "immune">("glucose");
  const [carbs, setCarbs] = useState(75);
  const [sensitivity, setSensitivity] = useState(1.0);
  const [beta, setBeta] = useState(1.0);
  const [exposure, setExposure] = useState<"primary" | "secondary">("primary");

  const [tutorTopic, setTutorTopic] = useState("Human Physiology & Organ Systems");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getPhysiologyCurriculum(), cogworksApi.getLabProgress("physiology")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.physiology?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `physiology-tab-${activeTab}`,
      factoryId: "physiology",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: PhysiologyLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.heartRateBpm !== undefined) setHr(action.heartRateBpm);
      if (action.preloadEdvMl !== undefined) setEdv(action.preloadEdvMl);
      if (action.afterloadMmhg !== undefined) setAfterload(action.afterloadMmhg);
      if (action.contractility !== undefined) setContractility(action.contractility);
      if (action.arterioleRadiusFactor !== undefined) setRadius(action.arterioleRadiusFactor);
      if (action.hbType !== undefined) setHbType(action.hbType);
      if (action.ph !== undefined) setPh(action.ph);
      if (action.paco2Mmhg !== undefined) setPaco2(action.paco2Mmhg);
      if (action.hco3Meq !== undefined) setHco3(action.hco3Meq);
      if (action.tempC !== undefined) setTemp(action.tempC);
      if (action.bpgFactor !== undefined) setBpg(action.bpgFactor);
      if (action.endoMode !== undefined) setEndoMode(action.endoMode);
      if (action.carbLoadG !== undefined) setCarbs(action.carbLoadG);
      if (action.insulinSensitivity !== undefined) setSensitivity(action.insulinSensitivity);
      if (action.betaCellCapacity !== undefined) setBeta(action.betaCellCapacity);
      if (action.exposureType !== undefined) setExposure(action.exposureType);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = PHYSIOLOGY_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as PhysiologyLabAction);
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
      setActiveTab(demo.tab as PhysiologyTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as PhysiologyTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as PhysiologyTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as PhysiologyTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "cardio-lab" as PhysiologyTab, label: "Cardio & PV Loops", icon: <HeartPulse className="h-4 w-4" />, tagline: "Frank-Starling & Poiseuille r⁴", badge: "Play · Cardio" },
    { id: "resp-renal-lab" as PhysiologyTab, label: "Bohr O₂ & Nephron", icon: <Droplets className="h-4 w-4" />, tagline: "Hill curve & Winter's ABG", badge: "Play · Lung/Kidney" },
    { id: "endo-immune-lab" as PhysiologyTab, label: "Endocrine & Immune", icon: <Flame className="h-4 w-4" />, tagline: "Insulin/Glucagon & IgG Memory", badge: "Play · Systems" },
    { id: "drills" as PhysiologyTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as PhysiologyTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.physiology?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("physiology", activeTab);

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
        id: "organ_systems",
        label: `Organ Physics (${curriculum.organ_systems.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.organ_systems.map((s) => (
              <div key={s.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{s.name}</div>
                <div className="font-mono text-[11px] text-rose-300">{s.flow_or_metric}</div>
                <div className="text-slate-300">{s.key_physics}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "paradoxes",
        label: `Clinical Paradoxes (${curriculum.clinical_paradoxes.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.clinical_paradoxes.map((p) => (
              <div key={p.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{p.title}</div>
                <div className="text-amber-300">{p.paradox}</div>
                <div className="text-slate-300">{p.resolution}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "thinkers",
        label: `Thinkers (${curriculum.thinkers.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.thinkers.map((th) => (
              <div key={th.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="flex justify-between font-bold text-white"><span>{th.name}</span><span className="text-[11px] text-rose-300">{th.era}</span></div>
                <div className="text-[11px] text-cyan-300">{th.tradition}</div>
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
                <div className="text-[11px] text-rose-300">{bk.author} · {bk.category}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={PHYSIOLOGY_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as PhysiologyLabAction)} onClose={() => setActiveDemoId(null)} />}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Human Physiology &amp; Organ Systems...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Life Sciences · Organ Systems, Fluid Physics & Immunity"
                headline="Pump LV Pressure-Volume Loops, Drive the Bohr O₂ Shift & Master Renal/Endocrine Control"
                description="Bridge molecular biochemistry up to whole-body physiology: trace Poiseuille r⁴ blood pressure control, Loop of Henle countercurrent gradients, insulin vs glucagon homeostasis, and IgG immune memory."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Pump PV Loops & Test Poiseuille r⁴", subtitle: "See how halving arteriole radius spikes TPR 16x and watch Frank-Starling preload adapt", highlight: true, onClick: () => setActiveTab("cardio-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "cardio-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="physiology" factoryName={factory.name} factoryAccent={accent} chapters={PHYSIOLOGY_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="physiology" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "cardio-lab" && <CardioHemodynamicsLab initialHr={hr} initialEdv={edv} initialAfterload={afterload} initialContractility={contractility} initialRadius={radius} />}
            {activeTab === "resp-renal-lab" && <RespRenalAcidBaseLab initialHbType={hbType} initialPh={ph} initialPaco2={paco2} initialHco3={hco3} initialTemp={temp} initialBpg={bpg} />}
            {activeTab === "endo-immune-lab" && <EndoImmuneLab initialMode={endoMode} initialCarbs={carbs} initialSensitivity={sensitivity} initialBeta={beta} initialExposure={exposure} />}
            {activeTab === "drills" && <LorePracticeTab factoryId="physiology" accentColor={accent} quizTitle="Physiology & Organ Systems Diagnostics" rubricTitle="Open-Ended Organ Integration Grader" rubricPlaceholder="Trace Frank-Starling vs Poiseuille hemorrhage reflex, Bohr working-muscle shift, countercurrent multiplier + ADH, or MHC Rule of 8..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="physiology" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter cardio, Bohr O₂, renal, endocrine & immune terms..." tutorContextKey="physiology-atlas" tutorTopic={tutorTopic} tutorContext="Human Physiology: Homeostasis, Starling Capillary Forces, LV PV Loops, Poiseuille r4, Bohr O2-Hb Curve, Loop of Henle Countercurrent, Winter's ABG, Insulin/Glucagon & MHC I/II Immunity" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
