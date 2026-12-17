import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Compass, GitBranch, Languages, Layers, Map, Palette } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, LINGART_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, LingartCurriculum, LingartLabAction } from "../../core/types";
import { LINGART_CODEX_CHAPTERS } from "./codexData";
import { PhoneticsShiftLab } from "./components/PhoneticsShiftLab";
import { SyntaxTreeLab } from "./components/SyntaxTreeLab";
import { VisualArchLab } from "./components/VisualArchLab";

type LingartTab = "overview" | "codex" | "labs" | "phonetics-lab" | "syntax-lab" | "visual-lab" | "drills" | "atlas";
const VALID_TABS: LingartTab[] = ["overview", "codex", "labs", "phonetics-lab", "syntax-lab", "visual-lab", "drills", "atlas"];
const TAB_LABELS: Record<LingartTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "phonetics-lab": "IPA Phonetics & Grimm",
  "syntax-lab": "Syntax Parse Trees",
  "visual-lab": "Perspective & Arch Statics",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, LingartTab> = {
  "la1-phonetics": "phonetics-lab",
  "la2-syntax": "syntax-lab",
  "la3-evolution": "phonetics-lab",
  "la4-pragmatics": "syntax-lab",
  "la5-visual": "visual-lab",
  "la6-architecture": "visual-lab",
};

export function LingartFactoryApp({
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
  const accent = factory.accent_color || "#2dd4bf";
  const [curriculum, setCurriculum] = useState<LingartCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<LingartTab>({
    factoryId: "lingart",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "lingart" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("canons");

  const [f1Hz, setF1Hz] = useState(300);
  const [f2Hz, setF2Hz] = useState(2250);
  const [rounded, setRounded] = useState(false);
  const [cognateId, setCognateId] = useState("pater");
  const [sentenceId, setSentenceId] = useState("telescope");
  const [interpretation, setInterpretation] = useState<"A" | "B">("A");
  const [visMode, setVisMode] = useState<"arch" | "perspective">("arch");
  const [structureType, setStructureType] = useState<"lintel" | "semicircular_arch" | "pointed_gothic" | "catenary_dome">("pointed_gothic");
  const [spanM, setSpanM] = useState(16);
  const [riseM, setRiseM] = useState(8);
  const [harmony, setHarmony] = useState("complementary");

  const [tutorTopic, setTutorTopic] = useState("Linguistics, Language & Visual Architecture");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getLingartCurriculum(), cogworksApi.getLabProgress("lingart")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.lingart?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `lingart-tab-${activeTab}`,
      factoryId: "lingart",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: LingartLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.f1Hz !== undefined) setF1Hz(action.f1Hz);
      if (action.f2Hz !== undefined) setF2Hz(action.f2Hz);
      if (action.rounded !== undefined) setRounded(action.rounded);
      if (action.cognateId !== undefined) setCognateId(action.cognateId);
      if (action.sentenceId !== undefined) setSentenceId(action.sentenceId);
      if (action.interpretation !== undefined) setInterpretation(action.interpretation);
      if (action.mode !== undefined) setVisMode(action.mode);
      if (action.structureType !== undefined) setStructureType(action.structureType);
      if (action.spanM !== undefined) setSpanM(action.spanM);
      if (action.riseM !== undefined) setRiseM(action.riseM);
      if (action.harmony !== undefined) setHarmony(action.harmony);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = LINGART_TOUR_STEPS[idx];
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
      setActiveTab(demo.tab as LingartTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as LingartTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as LingartTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as LingartTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "phonetics-lab" as LingartTab, label: "IPA Phonetics & Grimm", icon: <Languages className="h-4 w-4" />, tagline: "F1/F2 & sound laws", badge: "Play · Sound" },
    { id: "syntax-lab" as LingartTab, label: "Syntax Parse Trees", icon: <GitBranch className="h-4 w-4" />, tagline: "Ambiguity & Merge", badge: "Play · Grammar" },
    { id: "visual-lab" as LingartTab, label: "Perspective & Arch Statics", icon: <Palette className="h-4 w-4" />, tagline: "Thrust H & φ space", badge: "Play · Form" },
    { id: "drills" as LingartTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as LingartTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.lingart?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("lingart", activeTab);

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
        id: "canons",
        label: `Canons & Landmarks (${curriculum.canons.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.canons.map((cn) => (
              <div key={cn.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{cn.name}</div>
                <div className="font-mono text-[11px] text-teal-300">{cn.value}</div>
                <div className="text-slate-300">{cn.meaning}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "paradoxes",
        label: `Paradoxes (${curriculum.paradoxes.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.paradoxes.map((p) => (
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
        id: "pioneers",
        label: `Pioneers (${curriculum.pioneers.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.pioneers.map((pi) => (
              <div key={pi.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="flex justify-between font-bold text-white"><span>{pi.name}</span><span className="text-[11px] text-teal-300">{pi.era}</span></div>
                <div className="text-[11px] text-cyan-300">{pi.tradition}</div>
                <div className="text-slate-300">{pi.core_idea}</div>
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
                <div className="text-[11px] text-teal-300">{bk.author} · {bk.category}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={LINGART_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as LingartLabAction)} onClose={() => setActiveDemoId(null)} />}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Linguistics, Language &amp; Visual Architecture...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Society & Arts · Spoken Language Acoustics, Generative Trees & Stone Compression"
                headline="Plot F1/F2 Vowel Formants, Rewire Syntax Ambiguity & Shape Gothic Pointed Vaults"
                description="See the invisible mathematics inside human expression: acoustic vowel formants, Grimm's Law shifts, hierarchical syntax trees, Brunelleschi perspective & stone catenary compression."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Rewire Hierarchical Syntax Ambiguity", subtitle: "Toggle VP-instrument vs NP-modifier parse trees live", highlight: true, onClick: () => setActiveTab("syntax-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "phonetics-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="lingart" factoryName={factory.name} factoryAccent={accent} chapters={LINGART_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="lingart" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "phonetics-lab" && <PhoneticsShiftLab initialF1={f1Hz} initialF2={f2Hz} initialRounded={rounded} initialCognate={cognateId} />}
            {activeTab === "syntax-lab" && <SyntaxTreeLab initialSentenceId={sentenceId} initialInterpretation={interpretation} />}
            {activeTab === "visual-lab" && <VisualArchLab initialMode={visMode} initialStructure={structureType} initialSpan={spanM} initialRise={riseM} initialHarmony={harmony} />}
            {activeTab === "drills" && <LorePracticeTab factoryId="lingart" accentColor={accent} quizTitle="Linguistics & Visual Architecture Diagnostics" rubricTitle="Open-Ended Phonetics, Syntax & Statics Grader" rubricPlaceholder="Explain F1/F2 acoustics, Grimm's Law shifts, constituency attachment trees, or Gothic arch thrust H = wL²/(8h)..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="lingart" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter Formants, Grimm's Law, Constituency Tree, Implicature & Catenary..." tutorContextKey="lingart-atlas" tutorTopic={tutorTopic} tutorContext="Linguistics, Language & Visual Architecture: IPA Formants F1/F2, Grimm's Law, Hierarchical Constituency Syntax, Gricean Pragmatics, Brunelleschi 1-Point Perspective & Gothic/Catenary Structural Statics" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
