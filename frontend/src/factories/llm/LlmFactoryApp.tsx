import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Cpu, Grid3X3, Layers, Map, Sliders, Sparkles } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, LLM_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, LlmCurriculum, LlmLabAction } from "../../core/types";
import { LLM_CODEX_CHAPTERS } from "./codexData";
import { AttentionAndEmbeddingLab } from "./components/AttentionAndEmbeddingLab";
import { BpeTokenizerCanvasLab } from "./components/BpeTokenizerCanvasLab";
import { SamplingAndVramLab } from "./components/SamplingAndVramLab";

type LlmTab = "overview" | "codex" | "labs" | "attn-lab" | "samp-lab" | "bpe-lab" | "drills" | "atlas";
const VALID_LLM_TABS: LlmTab[] = ["overview", "codex", "labs", "attn-lab", "samp-lab", "bpe-lab", "drills", "atlas"];
const LLM_TAB_LABELS: Record<LlmTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "attn-lab": "Attention & Embeddings",
  "samp-lab": "Sampling & VRAM",
  "bpe-lab": "BPE Tokenizer & KV",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

export function LlmFactoryApp({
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
  const accent = factory.accent_color || "#6366f1";
  const [curriculum, setCurriculum] = useState<LlmCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<LlmTab>({
    factoryId: "llm",
    validTabs: VALID_LLM_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: LLM_TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "llm" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [headModePreset, setHeadModePreset] = useState<string | undefined>();
  const [causalMaskPreset, setCausalMaskPreset] = useState<boolean | undefined>();
  const [queryWordPreset, setQueryWordPreset] = useState<string | undefined>();
  const [samplingPreset, setSamplingPreset] = useState<LlmLabAction["samplingPreset"]>();
  const [vramPreset, setVramPreset] = useState<LlmLabAction["vramPreset"]>();
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("quant");
  const [tutorTopic, setTutorTopic] = useState("Transformers & LLMs");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getLlmCurriculum(), cogworksApi.getLabProgress("llm")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.llm?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `llm-tab-${activeTab}`,
      factoryId: "llm",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: LlmLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.headMode) setHeadModePreset(action.headMode);
      if (action.causalMask !== undefined) setCausalMaskPreset(action.causalMask);
      if (action.queryWord) setQueryWordPreset(action.queryWord);
      if (action.samplingPreset) setSamplingPreset(action.samplingPreset);
      if (action.vramPreset) setVramPreset(action.vramPreset);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = LLM_TOUR_STEPS[idx];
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
      setActiveTab(demo.tab as LlmTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as LlmTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as LlmTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as LlmTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    { id: "attn-lab" as LlmTab, label: "Attention & Embeddings", icon: <Grid3X3 className="h-4 w-4" />, tagline: "QKᵀ attention heatmaps & vector geometry" },
    { id: "samp-lab" as LlmTab, label: "Sampling & VRAM", icon: <Sliders className="h-4 w-4" />, tagline: "Top-P nucleus & Q4/KV VRAM budgeter" },
    {
      id: "bpe-lab" as LlmTab,
      label: "BPE Tokenizer & KV",
      icon: <Cpu className="h-4 w-4" />,
      tagline: "Watch BPE merges collapse tokens & fill KV cache",
      badge: "New · Canvas",
    },
    { id: "drills" as LlmTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as LlmTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.llm?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("llm", activeTab);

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
        id: "quant",
        label: "Quantization Table",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.quant.map((q) => (
              <div key={q.format} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-bold text-white">
                  <span>
                    {q.format} ({q.bytes_per_param})
                  </span>
                  <code className="text-indigo-300">8B: {q["8b_size"]}</code>
                </div>
                <div className="mt-1 text-slate-300">{q.notes}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "decoding",
        label: "Decoding Knobs",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.decoding.map((d) => (
              <div key={d.knob} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-bold text-white">
                  <span>{d.knob}</span>
                  <code className="text-amber-300">{d.typical}</code>
                </div>
                <div className="mt-1 text-slate-300">{d.effect}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={LLM_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as LlmLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Transformers &amp; LLMs...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Transformer Internals & Local Inference Physics"
                headline="See Inside Attention Heads, Logits & KV Memory"
                description="Inspect QKᵀ routing weights, semantic cosine offsets, Top-P nucleus cutoffs, and Q4_K_M + Q8_0 KV-cache VRAM budgets."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "New: BPE Tokenizer & KV Timeline",
                    subtitle: "Step through greedy pair merges & watch live KV cache growth per token",
                    highlight: true,
                    onClick: () => setActiveTab("bpe-lab"),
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
                  handleNavigate({ tab: labActionTab || "attn-lab" });
                }}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="llm"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={LLM_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="llm"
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

            {activeTab === "attn-lab" && (
              <AttentionAndEmbeddingLab headModePreset={headModePreset} causalMaskPreset={causalMaskPreset} queryWordPreset={queryWordPreset} />
            )}
            {activeTab === "samp-lab" && <SamplingAndVramLab samplingPreset={samplingPreset} vramPreset={vramPreset} />}
            {activeTab === "bpe-lab" && <BpeTokenizerCanvasLab />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="llm"
                accentColor={accent}
                quizTitle="LLM Internals Diagnostics"
                rubricTitle="Open-Ended Rubric Grader"
                rubricPlaceholder="Explain attention scaling, prefill/decode hardware limits, or quantization..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="llm"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter Transformer terms..."
                tutorContextKey="llm-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Self-Attention, Embeddings, KV Cache, Sampling & Quantization"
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
