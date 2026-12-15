import { useCallback, useEffect, useState } from "react";
import { BookOpen, Calculator, Layers, Shield, Target } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { CISSP_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
import { LoreCodexTab } from "../../core/components/LoreCodexTab";
import { useFactoryTab } from "../../core/navigation";
import type { CisspCurriculum, CisspReadinessResponse, FactoryInfo } from "../../core/types";
import { CISSP_CODEX_CHAPTERS, type CisspLabAction } from "./cisspCodex";
import { CatExamTab } from "./tabs/CatExamTab";
import { CisspLabsTab } from "./tabs/CisspLabsTab";
import { CisspRecallTab } from "./tabs/CisspRecallTab";
import { ManagerArenaTab } from "./tabs/ManagerArenaTab";

type CisspTab = "cat" | "dilemmas" | "labs" | "codex" | "recall";
const VALID_CISSP_TABS: CisspTab[] = ["cat", "dilemmas", "labs", "codex", "recall"];
const CISSP_TAB_LABELS: Record<CisspTab, string> = {
  cat: "CAT Simulator",
  dilemmas: "Manager Arena",
  labs: "Risk & Security Labs",
  codex: "8-Domain Codex",
  recall: "Flashcards & CISO Coach",
};

export function CisspFactoryApp({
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
  const [curriculum, setCurriculum] = useState<CisspCurriculum | null>(null);
  const [readiness, setReadiness] = useState<CisspReadinessResponse | null>(null);
  const [activeTab, setActiveTab] = useFactoryTab<CisspTab>({
    factoryId: "cissp",
    validTabs: VALID_CISSP_TABS,
    defaultTab: "cat",
    initialTab,
    tabLabels: CISSP_TAB_LABELS,
    onGoHome,
  });

  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [catDomainFilter, setCatDomainFilter] = useState<string | undefined>(
    initialDemo && initialDemo.startsWith("d") ? initialDemo : undefined
  );

  useEffect(() => {
    if (initialDemo && initialDemo.startsWith("d")) {
      setCatDomainFilter(initialDemo);
    }
  }, [initialDemo]);
  const [dilemmaId, setDilemmaId] = useState<string | undefined>(undefined);
  const [labSection, setLabSection] = useState<"risk-bcp" | "security-models" | "matrices">("risk-bcp");
  const [securityModelPreset, setSecurityModelPreset] = useState<CisspLabAction["securityModelPreset"]>(undefined);
  const [tutorTopic, setTutorTopic] = useState("CISSP Manager Mindset");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const refreshData = useCallback(async () => {
    const [curr, ready] = await Promise.all([
      cogworksApi.getCisspCurriculum(),
      cogworksApi.getCisspReadiness(),
    ]);
    setCurriculum(curr);
    setReadiness(ready);
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = CISSP_TOUR_STEPS[idx];
      if (step?.action?.tab) setActiveTab(step.action.tab);
    },
    [setActiveTab]
  );

  const handleNavigateAction = (action: CisspLabAction) => {
    if (action.catDomainId) setCatDomainFilter(action.catDomainId);
    if (action.dilemmaId) setDilemmaId(action.dilemmaId);
    if (action.labSection) setLabSection(action.labSection);
    if (action.securityModelPreset) setSecurityModelPreset(action.securityModelPreset);
    if (action.tutorTopic) setTutorTopic(action.tutorTopic);
    if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    setActiveTab(action.tab);
  };

  const handleAskCoach = (topic: string, prompt: string, _contextText: string) => {
    setTutorTopic(topic);
    setPendingPrompt(prompt);
    setActiveTab("recall");
  };

  const navTabs: { id: CisspTab; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    {
      id: "cat",
      label: "CAT Simulator & Radar",
      icon: <Target className="h-4 w-4" />,
      badge: readiness && readiness.readiness_score > 0 ? `${readiness.readiness_score}` : undefined,
    },
    {
      id: "dilemmas",
      label: "Manager Arena",
      icon: <Shield className="h-4 w-4" />,
      badge: curriculum?.dilemmas.length,
    },
    { id: "labs", label: "Risk & Security Labs", icon: <Calculator className="h-4 w-4" /> },
    { id: "codex", label: "8-Domain Codex", icon: <BookOpen className="h-4 w-4" />, badge: 8 },
    { id: "recall", label: "Flashcards & CISO Coach", icon: <Layers className="h-4 w-4" />, badge: curriculum?.srs_count },
  ];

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
        <nav className="mb-5 flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
          {navTabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === t.id
                  ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
                  : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.badge !== undefined && t.badge !== 0 && (
                <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        {tourActive && (
          <GuidedTour
            stepIndex={tourIndex}
            steps={CISSP_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading CISSP Mastery Studio...</div>
        ) : (
          <>
            {activeTab === "cat" && (
              <CatExamTab
                curriculum={curriculum}
                readiness={readiness}
                initialDomainFilter={catDomainFilter}
                onClearInitialDomain={() => setCatDomainFilter(undefined)}
                onSessionChanged={refreshData}
                onAskCoach={handleAskCoach}
              />
            )}

            {activeTab === "dilemmas" && (
              <ManagerArenaTab
                curriculum={curriculum}
                initialDilemmaId={dilemmaId}
                onDebateWithCoach={handleAskCoach}
              />
            )}

            {activeTab === "labs" && (
              <CisspLabsTab
                curriculum={curriculum}
                initialSection={labSection}
                initialModelPreset={securityModelPreset}
                onClearPresets={() => setSecurityModelPreset(undefined)}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="cissp"
                factoryName="CISSP Mastery Studio"
                factoryAccent="#f59e0b"
                chapters={CISSP_CODEX_CHAPTERS}
                onNavigate={handleNavigateAction}
                onStartDemo={() => setActiveTab("labs")}
                onAskTutor={handleAskCoach}
              />
            )}

            {activeTab === "recall" && (
              <CisspRecallTab
                curriculum={curriculum}
                tutorTopic={tutorTopic}
                pendingPrompt={pendingPrompt}
                onConsumedPrompt={() => setPendingPrompt("")}
                onSummaryChange={refreshData}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
