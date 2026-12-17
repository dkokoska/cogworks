import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Bug, Layers, Map, Search, ShieldAlert, Sparkles } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { AGENTS_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { AgentsCurriculum, AgentsLabAction, FactoryInfo } from "../../core/types";
import { AGENTS_CODEX_CHAPTERS } from "./codexData";
import { AgentTraceAndEvalLab } from "./components/AgentTraceAndEvalLab";
import { InjectionArenaLab } from "./components/InjectionArenaLab";
import { RagSandboxLab } from "./components/RagSandboxLab";

type AgentsTab = "overview" | "codex" | "labs" | "rag-lab" | "eval-lab" | "injection-lab" | "drills" | "atlas";
const VALID_AGENTS_TABS: AgentsTab[] = ["overview", "codex", "labs", "rag-lab", "eval-lab", "injection-lab", "drills", "atlas"];
const AGENTS_TAB_LABELS: Record<AgentsTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "rag-lab": "RAG & Retrieval",
  "eval-lab": "Traces & Evals",
  "injection-lab": "Injection Red-Team",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

export function AgentsFactoryApp({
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
  const accent = factory.accent_color || "#14b8a6";
  const [curriculum, setCurriculum] = useState<AgentsCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<AgentsTab>({
    factoryId: "agents",
    validTabs: VALID_AGENTS_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: AGENTS_TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "agents" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [ragPreset, setRagPreset] = useState<AgentsLabAction["ragPreset"]>();
  const [traceIdPreset, setTraceIdPreset] = useState<string | undefined>();
  const [evalPreset, setEvalPreset] = useState<AgentsLabAction["evalPreset"]>();
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("rag");
  const [tutorTopic, setTutorTopic] = useState("Agentic AI, RAG & Evals");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getAgentsCurriculum(), cogworksApi.getLabProgress("agents")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.agents?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `agents-tab-${activeTab}`,
      factoryId: "agents",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: AgentsLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.ragPreset) setRagPreset(action.ragPreset);
      if (action.traceId) setTraceIdPreset(action.traceId);
      if (action.evalPreset) setEvalPreset(action.evalPreset);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = AGENTS_TOUR_STEPS[idx];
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
      setActiveTab(demo.tab as AgentsTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as AgentsTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as AgentsTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as AgentsTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    { id: "rag-lab" as AgentsTab, label: "RAG & Retrieval", icon: <Search className="h-4 w-4" />, tagline: "Hybrid BM25 + Dense RRF fusion sandbox" },
    { id: "eval-lab" as AgentsTab, label: "Agent Traces & Evals", icon: <Bug className="h-4 w-4" />, tagline: "Inspect tool loops & judge calibration" },
    {
      id: "injection-lab" as AgentsTab,
      label: "Injection Red-Team",
      icon: <ShieldAlert className="h-4 w-4" />,
      tagline: "Craft hostile RAG payloads & arm defense gates",
      badge: "New · Canvas",
    },
    { id: "drills" as AgentsTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as AgentsTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.agents?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("agents", activeTab);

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
        id: "rag",
        label: "RAG Patterns",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.rag.map((r) => (
              <div key={r.pattern} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{r.pattern}</div>
                <div className="mt-1 text-emerald-300">Best for: {r.best_for}</div>
                <div className="text-amber-300">Watchout: {r.weakness}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "failures",
        label: "Failure Taxonomy",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.failures.map((f) => (
              <div key={f.mode} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-rose-300">{f.mode}</div>
                <div className="mt-1 text-slate-400">Signal: {f.signal}</div>
                <div className="text-emerald-300">Fix: {f.fix}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "evals",
        label: "Eval Anti-Patterns",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.evals.map((e) => (
              <div key={e.anti_pattern} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-amber-300">{e.anti_pattern}</div>
                <div className="mt-1 text-slate-400">Consequence: {e.consequence}</div>
                <div className="text-emerald-300">Fix: {e.fix}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={AGENTS_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as AgentsLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Agentic AI, RAG &amp; Evals...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Production AI Systems Engineering"
                headline="Reliable Harnesses Around Probabilistic Models"
                description="Build hybrid BM25+Dense RRF retrieval pipelines, stop runaway tool retries and indirect injections, and calibrate golden eval suites without judge illusions."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "New: Indirect Injection Red-Team Arena",
                    subtitle: "Trace poison packets from retrieved text into tool-policy defense gates",
                    highlight: true,
                    onClick: () => setActiveTab("injection-lab"),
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
                  handleNavigate({ tab: labActionTab || "rag-lab" });
                }}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="agents"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={AGENTS_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="agents"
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

            {activeTab === "rag-lab" && <RagSandboxLab ragPreset={ragPreset} />}
            {activeTab === "eval-lab" && (
              <AgentTraceAndEvalLab traceScenarios={curriculum.trace_scenarios} traceIdPreset={traceIdPreset} evalPreset={evalPreset} />
            )}
            {activeTab === "injection-lab" && <InjectionArenaLab />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="agents"
                accentColor={accent}
                quizTitle="Agentic Systems Diagnostics"
                rubricTitle="Open-Ended Rubric Grader"
                rubricPlaceholder="Explain hybrid RAG fusion, indirect injection boundaries, or eval calibration..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="agents"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter RAG & Agent terms..."
                tutorContextKey="agents-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Hybrid RRF RAG, Context Engineering, Agent Loops & Eval Calibration"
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
