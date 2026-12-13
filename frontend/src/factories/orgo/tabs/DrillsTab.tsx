import { useEffect, useState } from "react";
import { CheckCircle2, ClipboardCheck, HelpCircle, Sparkles, Wand2, XCircle } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { SrsDeckPanel } from "../../../core/components/SrsDeckPanel";
import type {
  CustomDrillQuestion,
  OrgoCurriculum,
  RubricGradeResult,
  SrsSummary,
} from "../../../core/types";

export function DrillsTab({
  curriculum,
  initialUnitId = "ALL",
  onSummaryChange,
}: {
  curriculum: OrgoCurriculum;
  initialUnitId?: string;
  onSummaryChange?: (summary: SrsSummary) => void;
}) {
  const [unitFilter, setUnitFilter] = useState(initialUnitId);

  // Quick Quiz state
  const [quizUnit, setQuizUnit] = useState(initialUnitId === "ALL" ? "ALL" : initialUnitId);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, { selected: number; correct: boolean; explanation: string }>>({});

  // Rubric Grader state
  const [rubricIdx, setRubricIdx] = useState(0);
  const [userEssay, setUserEssay] = useState("");
  const [gradeResult, setGradeResult] = useState<RubricGradeResult | null>(null);
  const [grading, setGrading] = useState(false);

  // AI Fresh Drill state
  const [aiDrill, setAiDrill] = useState<CustomDrillQuestion | null>(null);
  const [aiDrillSelected, setAiDrillSelected] = useState<number | null>(null);
  const [generatingDrill, setGeneratingDrill] = useState(false);

  useEffect(() => {
    setUnitFilter(initialUnitId);
    setQuizUnit(initialUnitId);
    const matchingRubric = curriculum.rubric_challenges.findIndex((r) => r.unit_id === initialUnitId);
    if (matchingRubric >= 0) {
      setRubricIdx(matchingRubric);
      setGradeResult(null);
    }
  }, [initialUnitId, curriculum.rubric_challenges]);

  const activeRubric = curriculum.rubric_challenges[rubricIdx] || curriculum.rubric_challenges[0];
  const visibleQuestions =
    quizUnit === "ALL"
      ? curriculum.quiz_questions
      : curriculum.quiz_questions.filter((q) => q.unit_id === quizUnit);

  const handleQuizClick = async (questionId: string, optionIdx: number) => {
    const res = await cogworksApi.submitQuiz(questionId, optionIdx);
    setQuizAnswers((prev) => ({
      ...prev,
      [questionId]: { selected: optionIdx, correct: res.correct, explanation: res.explanation },
    }));
  };

  const handleGradeRubric = async () => {
    if (!activeRubric || !userEssay.trim()) return;
    setGrading(true);
    try {
      const res = await cogworksApi.gradeAnswer({
        factory_id: "orgo",
        topic: activeRubric.topic,
        prompt: activeRubric.prompt,
        rubric_criteria: activeRubric.rubric_criteria,
        model_answer: activeRubric.model_answer,
        user_answer: userEssay,
      });
      setGradeResult(res);
    } finally {
      setGrading(false);
    }
  };

  const handleGenerateAiDrill = async () => {
    setGeneratingDrill(true);
    setAiDrillSelected(null);
    try {
      const targetUnit =
        curriculum.units.find((u) => u.id === unitFilter) ||
        curriculum.units[Math.floor(Math.random() * curriculum.units.length)];
      const res = await cogworksApi.generateDrill({
        factory_id: "orgo",
        unit_title: targetUnit.title,
        topic: targetUnit.key_concepts[0] || targetUnit.subtitle,
        difficulty: "intermediate",
      });
      setAiDrill(res);
    } finally {
      setGeneratingDrill(false);
    }
  };

  return (
    <div className="space-y-6">
      <SrsDeckPanel
        factoryId="orgo"
        units={curriculum.units}
        selectedUnitId={unitFilter}
        onSelectUnit={setUnitFilter}
        onSummaryChange={onSummaryChange}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Open-Ended Rubric Explanation Grader */}
        {activeRubric && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
                <ClipboardCheck className="h-4 w-4" />
                <span>Explain-the-Mechanism Rubric Grader</span>
              </div>
              <select
                value={rubricIdx}
                onChange={(e) => {
                  setRubricIdx(Number(e.target.value));
                  setGradeResult(null);
                  setUserEssay("");
                }}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200"
              >
                {curriculum.rubric_challenges.map((r, i) => (
                  <option key={r.id} value={i}>
                    {r.topic}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-sm font-medium leading-relaxed text-white">{activeRubric.prompt}</p>
            <div className="text-xs text-amber-200/80">Hint: {activeRubric.hint}</div>

            <textarea
              rows={4}
              value={userEssay}
              onChange={(e) => setUserEssay(e.target.value)}
              placeholder="Write your mechanistic explanation here (e.g. mention conjugate base stability, resonance, sterics, solvent, or 1H NMR symmetry)..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white placeholder:text-slate-500"
            />

            <button
              onClick={handleGradeRubric}
              disabled={grading || !userEssay.trim()}
              className="rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-400 disabled:opacity-40"
            >
              {grading ? "Grading with AI Rubric..." : "Grade My Explanation"}
            </button>

            {gradeResult && (
              <div className="space-y-2.5 rounded-xl border border-indigo-500/35 bg-slate-950/90 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">
                    Score: <span className="text-emerald-300">{gradeResult.score}/100</span> — {gradeResult.verdict}
                  </span>
                  <span className="text-[11px] text-slate-400">{gradeResult.model_used}</span>
                </div>
                <div className="space-y-1">
                  {gradeResult.criteria_scores.map((cs, idx) => (
                    <div key={idx} className="flex items-start gap-1.5">
                      {cs.met ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      ) : (
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                      )}
                      <span className={cs.met ? "text-slate-200" : "text-slate-400"}>{cs.criterion}</span>
                    </div>
                  ))}
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5 text-slate-300">
                  <strong>Reference Answer:</strong> {gradeResult.model_answer}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quick Concept Quiz + AI Fresh Drill Generator */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <HelpCircle className="h-4 w-4" />
              <span>Concept Check Quiz &amp; AI Generator</span>
            </div>
            <button
              onClick={handleGenerateAiDrill}
              disabled={generatingDrill}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-40"
            >
              <Wand2 className="h-3.5 w-3.5" />
              {generatingDrill ? "Generating..." : "AI Fresh Drill"}
            </button>
          </div>

          {aiDrill && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-3.5 text-xs space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-300">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  Fresh Drill: {aiDrill.unit_title}
                </span>
                <span>{aiDrill.model_used}</span>
              </div>
              <div className="font-medium text-white">{aiDrill.question}</div>
              <div className="space-y-1.5">
                {aiDrill.options.map((opt, idx) => {
                  const chosen = aiDrillSelected === idx;
                  const isRight = idx === aiDrill.correct_index;
                  return (
                    <button
                      key={idx}
                      onClick={() => setAiDrillSelected(idx)}
                      className={`w-full rounded-lg border px-2.5 py-1.5 text-left transition ${
                        aiDrillSelected === null
                          ? "border-slate-700 bg-slate-950 text-slate-200 hover:border-slate-500"
                          : isRight
                          ? "border-emerald-500 bg-emerald-500/20 text-emerald-100"
                          : chosen
                          ? "border-rose-500 bg-rose-500/20 text-rose-100"
                          : "border-slate-800 bg-slate-950 text-slate-500"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {aiDrillSelected !== null && (
                <div className="text-slate-300">
                  <strong>Explanation:</strong> {aiDrill.explanation}
                </div>
              )}
            </div>
          )}

          <div className="max-h-[430px] space-y-3 overflow-y-auto pr-1">
            {visibleQuestions.map((q) => {
              const state = quizAnswers[q.id];
              return (
                <div key={q.id} className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs space-y-2">
                  <div className="font-medium text-white">{q.question}</div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {q.options.map((opt, idx) => {
                      const chosen = state?.selected === idx;
                      const style = !state
                        ? "border-slate-800 bg-slate-900 text-slate-200 hover:border-slate-600"
                        : chosen && state.correct
                        ? "border-emerald-500 bg-emerald-500/20 text-emerald-100"
                        : chosen && !state.correct
                        ? "border-rose-500 bg-rose-500/20 text-rose-100"
                        : "border-slate-800 bg-slate-900/60 text-slate-400";
                      return (
                        <button
                          key={idx}
                          onClick={() => handleQuizClick(q.id, idx)}
                          className={`rounded-lg border px-2.5 py-1.5 text-left transition ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {state && (
                    <div className={state.correct ? "text-emerald-300" : "text-amber-200"}>
                      {state.correct ? "Correct — " : "Check reasoning — "}
                      {state.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
