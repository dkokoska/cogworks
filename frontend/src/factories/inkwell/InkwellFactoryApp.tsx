import { useCallback, useEffect, useState } from "react";
import { BarChart3, BookOpen, ListChecks, PenTool } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { useFactoryTab } from "../../core/navigation";
import { ConceptText } from "../../core/components/ConceptPopover";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, INKWELL_TOUR_STEPS } from "../../core/components/GuidedTour";
import { SocraticTutorPanel } from "../../core/components/SocraticTutorPanel";
import { folderTabClass } from "../../core/components/StudioTabs";
import type {
  FactoryInfo,
  InkwellAssignment,
  InkwellCurriculum,
  InkwellRubric,
  InkwellSubmission,
} from "../../core/types";
import { GraderTab } from "./tabs/GraderTab";
import { HistoryInsightsTab } from "./tabs/HistoryInsightsTab";
import { RubricsAssignmentsTab } from "./tabs/RubricsAssignmentsTab";

export type InkwellReviewHandoff = {
  unreviewedOnly?: boolean;
  assignmentId?: string;
  focusSubmissionId?: number;
};

type InkwellTab = "grader" | "rubrics" | "history" | "coach";
const VALID_INKWELL_TABS: InkwellTab[] = ["grader", "history", "rubrics", "coach"];
const INKWELL_TAB_LABELS: Record<InkwellTab, string> = {
  grader: "Essay Grader",
  history: "Review Queue",
  rubrics: "Rubrics & Assignments",
  coach: "Rhetoric & Coach",
};

export function InkwellFactoryApp({
  factory,
  showHomeButton,
  initialTour = false,
  initialTab,
  onGoHome,
  onOpenAiSettings,
}: {
  factory: FactoryInfo;
  showHomeButton: boolean;
  initialTour?: boolean;
  initialTab?: string;
  onGoHome: () => void;
  onOpenAiSettings: () => void;
}) {
  const [curriculum, setCurriculum] = useState<InkwellCurriculum | null>(null);
  const [rubrics, setRubrics] = useState<InkwellRubric[]>([]);
  const [assignments, setAssignments] = useState<InkwellAssignment[]>([]);
  const [submissions, setSubmissions] = useState<InkwellSubmission[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<InkwellTab>({
    factoryId: "inkwell",
    validTabs: VALID_INKWELL_TABS,
    defaultTab: "grader",
    initialTab,
    tabLabels: INKWELL_TAB_LABELS,
    onGoHome,
  });
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [draftSeed, setDraftSeed] = useState<{
    title: string;
    grade_level: string;
    rubric_id: string;
    prompt_text: string;
    essay_text: string;
  } | null>(null);
  const [atlasSection, setAtlasSection] = useState<"moves" | "transitions" | "fallacies" | "glossary">("moves");
  const tutorTopic = "Writing & Rhetoric";
  const [pendingPrompt, setPendingPrompt] = useState("");
  const [reviewHandoff, setReviewHandoff] = useState<InkwellReviewHandoff | null>(null);

  const refreshInkwellData = useCallback(async () => {
    const [curr, rubs, asgns, subs] = await Promise.all([
      cogworksApi.getInkwellCurriculum(),
      cogworksApi.listInkwellRubrics(),
      cogworksApi.listInkwellAssignments(),
      cogworksApi.listInkwellSubmissions(),
    ]);
    setCurriculum(curr);
    setRubrics(rubs);
    setAssignments(asgns);
    setSubmissions(subs);
  }, []);

  useEffect(() => {
    refreshInkwellData();
  }, [refreshInkwellData]);

  const handleTourStep = useCallback((idx: number) => {
    setTourIndex(idx);
    const step = INKWELL_TOUR_STEPS[idx];
    if (step?.action?.tab) setActiveTab(step.action.tab);
  }, []);

  const unreviewedCount = submissions.filter((s) => !s.is_reviewed).length;
  const navTabs: {
    id: InkwellTab;
    label: string;
    icon: React.ReactNode;
    badgeText?: string;
    badgeTone?: "amber" | "purple";
  }[] = [
    { id: "grader", label: "Essay Grader", icon: <PenTool className="h-4 w-4" /> },
    {
      id: "history",
      label: "Review Queue",
      icon: <BarChart3 className="h-4 w-4" />,
      badgeText: unreviewedCount > 0 ? `${unreviewedCount} to review` : submissions.length > 0 ? String(submissions.length) : undefined,
      badgeTone: unreviewedCount > 0 ? "amber" : "purple",
    },
    {
      id: "rubrics",
      label: "Rubrics & Assignments",
      icon: <ListChecks className="h-4 w-4" />,
      badgeText: rubrics.length > 0 ? String(rubrics.length) : undefined,
      badgeTone: "purple",
    },
    { id: "coach", label: "Rhetoric & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <FactorySwitcher
        factory={factory}
        showHomeButton={showHomeButton}
        onGoHome={onGoHome}
        onStartTour={() => { setTourActive(true); handleTourStep(0); }}
        onOpenAiSettings={onOpenAiSettings}
      />

      <div className="mx-auto max-w-[1680px] px-4 py-5 sm:px-6">
        <nav className="mb-5 flex flex-wrap items-end gap-1 border-b border-slate-800/90">
          {navTabs.map((t) => (
            <button
              key={t.id}
              data-inkwell-tab={t.id}
              onClick={() => setActiveTab(t.id)}
              className={folderTabClass(activeTab === t.id, "purple")}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.badgeText && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    t.badgeTone === "amber"
                      ? "bg-amber-500/20 text-amber-200 border border-amber-400/40"
                      : "bg-purple-500/20 text-purple-200"
                  }`}
                >
                  {t.badgeText}
                </span>
              )}
            </button>
          ))}
        </nav>

        {tourActive && <GuidedTour stepIndex={tourIndex} steps={INKWELL_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Inkwell Writing Lab...</div>
        ) : (
          <>
            {activeTab === "grader" && (
              <GraderTab
                curriculum={curriculum}
                rubrics={rubrics}
                assignments={assignments}
                draftSeed={draftSeed}
                onDraftConsumed={() => setDraftSeed(null)}
                onSubmissionCreated={refreshInkwellData}
                onOpenReviewQueue={(handoff) => {
                  setReviewHandoff(handoff);
                  setActiveTab("history");
                }}
              />
            )}

            {activeTab === "history" && (
              <HistoryInsightsTab
                submissions={submissions}
                assignments={assignments}
                onRefresh={refreshInkwellData}
                reviewHandoff={reviewHandoff}
                onReviewHandoffConsumed={() => setReviewHandoff(null)}
                onReviseDraft={(sub) => {
                  setDraftSeed({
                    title: sub.title,
                    grade_level: sub.grade_level,
                    rubric_id: sub.rubric_id,
                    prompt_text: sub.prompt_text || "",
                    essay_text: sub.essay_text || "",
                  });
                  setActiveTab("grader");
                }}
              />
            )}

            {activeTab === "rubrics" && (
              <RubricsAssignmentsTab
                rubrics={rubrics}
                assignments={assignments}
                onRefresh={refreshInkwellData}
                onUseAssignment={(a) => {
                  setDraftSeed({
                    title: `${a.name} Draft`,
                    grade_level: a.grade_level,
                    rubric_id: a.rubric_id,
                    prompt_text: a.prompt_text,
                    essay_text: "",
                  });
                  setActiveTab("grader");
                }}
              />
            )}

            {activeTab === "coach" && (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="min-w-0 space-y-4 lg:col-span-7">
                  <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-slate-900/90 p-1.5">
                    {[
                      { id: "moves", label: "Rhetorical Moves" },
                      { id: "transitions", label: "High-Precision Transitions" },
                      { id: "fallacies", label: "Logical Fallacies" },
                      { id: "glossary", label: `Glossary (${curriculum.glossary.length})` },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setAtlasSection(s.id as any)}
                        className={`min-h-[34px] rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                          atlasSection === s.id
                            ? "border-purple-400/55 bg-purple-500/20 text-purple-100 shadow-sm"
                            : "border-transparent text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  {atlasSection === "moves" && (
                    <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
                      {curriculum.atlas.moves.map((m) => (
                        <div key={m.move} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                          <div className="font-bold text-white">{m.move}</div>
                          <code className="mt-1 block rounded bg-slate-900 p-2 text-purple-300">{m.template}</code>
                          <div className="mt-1 text-slate-400">
                            <ConceptText text={m.why} factoryId="rhetoric" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {atlasSection === "transitions" && (
                    <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
                      {curriculum.atlas.transitions.map((t) => (
                        <div key={t.function} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                          <div className="font-bold text-white">{t.function}</div>
                          <div className="mt-1 text-rose-300/80">Weak: {t.weak}</div>
                          <div className="text-emerald-300">Sharp: {t.strong}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {atlasSection === "fallacies" && (
                    <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
                      {curriculum.atlas.fallacies.map((f) => (
                        <div key={f.fallacy} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                          <div className="font-bold text-amber-300">{f.fallacy}</div>
                          <div className="mt-1 text-slate-300">
                            Spot: <ConceptText text={f.spot} factoryId="logic" />
                          </div>
                          <div className="text-emerald-300">
                            Fix: <ConceptText text={f.fix} factoryId="logic" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {atlasSection === "glossary" && (
                    <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs max-h-[500px] overflow-y-auto">
                      {curriculum.glossary.map((g) => (
                        <div key={g.term} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                          <div className="font-bold text-white">{g.term} <span className="ml-1 text-[10px] text-purple-300">{g.category}</span></div>
                          <p className="mt-1 text-slate-300">
                            <ConceptText text={g.intuition} factoryId="rhetoric" />
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="min-w-0 lg:col-span-5">
                  <SocraticTutorPanel factoryId="inkwell" contextKey="inkwell-coach" topic={tutorTopic} contextText="Thesis Tension, Toulmin Warrants, Sentence Burstiness & Revision" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
