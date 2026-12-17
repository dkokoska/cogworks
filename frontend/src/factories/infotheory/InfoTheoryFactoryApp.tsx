import { useCallback, useEffect, useMemo, useState } from "react";
import { Binary, BookMarked, BookOpen, Compass, Layers, Map, RadioTower, Sparkles } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, INFOTHEORY_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, InfoTheoryCurriculum, InfoTheoryLabAction } from "../../core/types";
import { INFOTHEORY_CODEX_CHAPTERS } from "./codexData";
import { ChannelHammingLab } from "./components/ChannelHammingLab";
import { KlPerplexityLab } from "./components/KlPerplexityLab";
import { ShannonHuffmanLab } from "./components/ShannonHuffmanLab";

type InfoTab = "overview" | "codex" | "labs" | "entropy-lab" | "kl-lab" | "channel-lab" | "drills" | "atlas";
const VALID_TABS: InfoTab[] = ["overview", "codex", "labs", "entropy-lab", "kl-lab", "channel-lab", "drills", "atlas"];
const TAB_LABELS: Record<InfoTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "entropy-lab": "Entropy & Huffman",
  "kl-lab": "KL & Perplexity",
  "channel-lab": "Channel & Hamming",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, InfoTab> = {
  "info1-entropy": "entropy-lab",
  "info2-compression": "entropy-lab",
  "info3-divergence": "kl-lab",
  "info4-channel": "channel-lab",
  "info5-combinatorics": "channel-lab",
  "info6-modular-crypto": "entropy-lab",
};

export function InfoTheoryFactoryApp({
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
  const accent = factory.accent_color || "#10b981";
  const [curriculum, setCurriculum] = useState<InfoTheoryCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<InfoTab>({
    factoryId: "infotheory",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "infotheory" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("identities");

  const [sampleText, setSampleText] = useState("AAAABBBCCD");
  const [pWeights, setPWeights] = useState<number[]>([0.7, 0.2, 0.08, 0.02]);
  const [qWeights, setQWeights] = useState<number[]>([0.4, 0.3, 0.2, 0.1]);
  const [dataBits, setDataBits] = useState("1011");
  const [flipPos, setFlipPos] = useState(3);
  const [bscP, setBscP] = useState(0.05);

  const [tutorTopic, setTutorTopic] = useState("Information Theory & Discrete Math");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getInfoTheoryCurriculum(), cogworksApi.getLabProgress("infotheory")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.infotheory?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `infotheory-tab-${activeTab}`,
      factoryId: "infotheory",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: InfoTheoryLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.sampleText !== undefined) setSampleText(action.sampleText);
      if (action.pWeights !== undefined) setPWeights(action.pWeights);
      if (action.qWeights !== undefined) setQWeights(action.qWeights);
      if (action.dataBits !== undefined) setDataBits(action.dataBits);
      if (action.flipPos !== undefined) setFlipPos(action.flipPos);
      if (action.bscP !== undefined) setBscP(action.bscP);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = INFOTHEORY_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as InfoTheoryLabAction);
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
      setActiveTab(demo.tab as InfoTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as InfoTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as InfoTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as InfoTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "entropy-lab" as InfoTab, label: "Entropy & Huffman", icon: <Binary className="h-4 w-4" />, tagline: "H(X) & prefix bit trees", badge: "Play · Compress" },
    { id: "kl-lab" as InfoTab, label: "KL & Perplexity", icon: <Sparkles className="h-4 w-4" />, tagline: "Cross-entropy & LLM 2^H", badge: "Play · AI Math" },
    { id: "channel-lab" as InfoTab, label: "Channel & Hamming", icon: <RadioTower className="h-4 w-4" />, tagline: "Capacity C & (7,4) repair", badge: "Play · ECC" },
    { id: "drills" as InfoTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as InfoTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.infotheory?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("infotheory", activeTab);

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
        id: "identities",
        label: `Core Identities (${curriculum.identities.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.identities.map((idn) => (
              <div key={idn.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{idn.name}</div>
                <div className="font-mono text-[11px] text-emerald-300">{idn.formula}</div>
                <div className="text-slate-300">{idn.meaning}</div>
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
        id: "thinkers",
        label: `Thinkers (${curriculum.thinkers.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.thinkers.map((th) => (
              <div key={th.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="flex justify-between font-bold text-white"><span>{th.name}</span><span className="text-[11px] text-emerald-300">{th.era}</span></div>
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
                <div className="text-[11px] text-emerald-300">{bk.author} · {bk.category}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={INFOTHEORY_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as InfoTheoryLabAction)} onClose={() => setActiveDemoId(null)} />}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Information Theory &amp; Discrete Math...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Mathematics · Bits, Compression, AI Loss & Parity Geometry"
                headline="Quantify Surprise H(X), Train With KL Divergence & Self-Heal Wires Using Hamming Syndromes"
                description="Turn abstract probability into the universal substrate uniting lossless compression, Transformer Perplexity, wireless noise ceilings, Birthday hash bounds & Fermat cryptography."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Build Prefix Huffman Trees Live", subtitle: "Compress skewed text down toward Shannon bound H(X)", highlight: true, onClick: () => setActiveTab("entropy-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "entropy-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="infotheory" factoryName={factory.name} factoryAccent={accent} chapters={INFOTHEORY_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="infotheory" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "entropy-lab" && <ShannonHuffmanLab initialText={sampleText} />}
            {activeTab === "kl-lab" && <KlPerplexityLab initialP={pWeights} initialQ={qWeights} />}
            {activeTab === "channel-lab" && <ChannelHammingLab initialDataBits={dataBits} initialFlipPos={flipPos} initialBscP={bscP} />}
            {activeTab === "drills" && <LorePracticeTab factoryId="infotheory" accentColor={accent} quizTitle="Information Theory & Discrete Math Diagnostics" rubricTitle="Open-Ended Entropy, KL & ECC Grader" rubricPlaceholder="Explain Huffman bounds vs H(X), Forward vs Reverse KL asymmetry, Hamming (7,4) syndromes, or Birthday scaling..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="infotheory" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter Shannon H(X), Huffman, KL, Hamming, Birthday & Fermat..." tutorContextKey="infotheory-atlas" tutorTopic={tutorTopic} tutorContext="Information Theory & Discrete Math: Shannon Entropy, Prefix Huffman Trees, Cross-Entropy, Forward/Reverse KL, Perplexity 2^H, Shannon-Hartley, Hamming (7,4) & Combinatorics" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
