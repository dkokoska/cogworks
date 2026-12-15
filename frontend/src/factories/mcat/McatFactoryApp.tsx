import { useCallback, useEffect, useState } from "react";
import { BookOpen, FlaskConical, Highlighter, Layers, Scale, Stethoscope } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, MCAT_TOUR_STEPS } from "../../core/components/GuidedTour";
import { LoreCodexTab } from "../../core/components/LoreCodexTab";
import { useFactoryTab } from "../../core/navigation";
import type { FactoryInfo, McatCurriculum, McatReadinessResponse } from "../../core/types";
import { MCAT_CODEX_CHAPTERS, type McatLabAction } from "./mcatCodex";
import { McatCarsTab } from "./tabs/McatCarsTab";
import { McatExamTab } from "./tabs/McatExamTab";
import { McatLabsTab } from "./tabs/McatLabsTab";
import { McatMmiTab } from "./tabs/McatMmiTab";
import { McatRecallTab } from "./tabs/McatRecallTab";

type McatTab = "exam" | "cars" | "labs" | "mmi" | "codex" | "recall";
const VALID_MCAT_TABS: McatTab[] = ["exam", "cars", "labs", "mmi", "codex", "recall"];
const MCAT_TAB_LABELS: Record<McatTab, string> = {
  exam: "4-Section Exam & Radar",
  cars: "CARS Passage Trainer",
  labs: "Peptide pI & Kinetics Labs",
  mmi: "Bioethics & MMI",
  codex: "4-Section Codex",
  recall: "32 Flashcards & Coach",
};

export function McatFactoryApp({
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
  const [curriculum, setCurriculum] = useState<McatCurriculum | null>(null);
  const [readiness, setReadiness] = useState<McatReadinessResponse | null>(null);
  const [activeTab, setActiveTab] = useFactoryTab<McatTab>({
    factoryId: "mcat",
    validTabs: VALID_MCAT_TABS,
    defaultTab: "exam",
    initialTab,
    tabLabels: MCAT_TAB_LABELS,
    onGoHome,
  });

  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);
  const [sectionFilter, setSectionFilter] = useState<string | undefined>(
    initialDemo && ["cpbs", "cars", "bbls", "psbb"].includes(initialDemo) ? initialDemo : undefined
  );
  const [labSubTab, setLabSubTab] = useState<"biochem-buffer" | "kinetics-physio" | "equations" | "mental-math" | undefined>(undefined);
  const [tutorTopic, setTutorTopic] = useState("MCAT High-Yield Strategy");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    if (initialDemo && ["cpbs", "cars", "bbls", "psbb"].includes(initialDemo)) {
      setSectionFilter(initialDemo);
    }
  }, [initialDemo]);

  const refreshData = useCallback(async () => {
    const [curr, ready] = await Promise.all([
      cogworksApi.getMcatCurriculum(),
      cogworksApi.getMcatReadiness(),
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
      const step = MCAT_TOUR_STEPS[idx];
      if (step?.action?.tab) setActiveTab(step.action.tab);
    },
    [setActiveTab]
  );

  const handleNavigateAction = (action: McatLabAction) => {
    if (action.sectionFilter) setSectionFilter(action.sectionFilter);
    if (action.labSubTab) setLabSubTab(action.labSubTab);
    if (action.tutorTopic) setTutorTopic(action.tutorTopic);
    if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    setActiveTab(action.tab);
  };

  const handleAskCoach = (topic: string, prompt: string, _contextText: string) => {
    setTutorTopic(topic);
    setPendingPrompt(prompt);
    setActiveTab("recall");
  };

  const navTabs: { id: McatTab; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    {
      id: "exam",
      label: "4-Section Exam & Radar",
      icon: <Stethoscope className="h-4 w-4" />,
      badge: readiness && readiness.projected_score > 0 ? `${readiness.projected_score}` : "472–528",
    },
    { id: "cars", label: "CARS Passage Trainer", icon: <Highlighter className="h-4 w-4" />, badge: curriculum?.cars_passages.length },
    { id: "labs", label: "Peptide pI, Kinetics & Math", icon: <FlaskConical className="h-4 w-4" /> },
    { id: "mmi", label: "Bioethics & MMI", icon: <Scale className="h-4 w-4" />, badge: curriculum?.mmi_cases?.length },
    { id: "codex", label: "4-Section Codex", icon: <BookOpen className="h-4 w-4" />, badge: 4 },
    { id: "recall", label: "Flashcards & Coach", icon: <Layers className="h-4 w-4" />, badge: curriculum?.srs_count },
  ];

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <FactorySwitcher
        factory={factory}
        showHomeButton={showHomeButton}
        onGoHome={onGoHome}
        onStartTour={() => {
          setTourIndex(0);
          setTourActive(true);
        }}
        onOpenAiSettings={onOpenAiSettings}
      />

      <main className="mx-auto max-w-[1680px] px-4 py-6 sm:px-6">
        {tourActive && (
          <GuidedTour
            stepIndex={tourIndex}
            steps={MCAT_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-slate-800/80 pb-4">
          {navTabs.map((t) => (
            <button
              key={t.id}
              data-mcat-tab={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === t.id
                  ? "border-teal-400/60 bg-teal-500/15 text-teal-100"
                  : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-white"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.badge !== undefined && (
                <span className="rounded-md bg-slate-950/80 px-1.5 py-0.5 font-mono text-[10px] text-teal-300">
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {activeTab === "exam" && (
          <McatExamTab
            curriculum={curriculum}
            readiness={readiness}
            initialSectionFilter={sectionFilter}
            onClearInitialSection={() => setSectionFilter(undefined)}
            onSessionUpdated={refreshData}
          />
        )}
        {activeTab === "cars" && <McatCarsTab curriculum={curriculum} />}
        {activeTab === "labs" && <McatLabsTab curriculum={curriculum} initialSubTab={labSubTab} />}
        {activeTab === "mmi" && <McatMmiTab curriculum={curriculum} />}
        {activeTab === "codex" && (
          <LoreCodexTab
            factoryId="mcat"
            factoryName={factory.name}
            factoryAccent={factory.accent_color}
            chapters={MCAT_CODEX_CHAPTERS}
            onNavigate={handleNavigateAction}
            onStartDemo={() => setActiveTab("labs")}
            onAskTutor={handleAskCoach}
          />
        )}
        {activeTab === "recall" && (
          <McatRecallTab
            curriculum={curriculum}
            tutorTopic={tutorTopic}
            pendingPrompt={pendingPrompt}
            onConsumedPrompt={() => setPendingPrompt("")}
            onSummaryChange={refreshData}
          />
        )}
      </main>
    </div>
  );
}
