import { useState } from "react";
import { CheckCircle2, ClipboardCheck, HelpCircle, Wand2, XCircle } from "lucide-react";
import { cogworksApi } from "../../api";
import type { CustomDrillQuestion, RubricGradeResult } from "../../types";
import { SrsDeckPanel } from "../SrsDeckPanel";

export interface LorePracticeUnit {
  id: string;
  code: string;
  title: string;
  key_concepts?: string[];
}

export interface LoreQuizQuestion {
  id: string;
  unit_id: string;
  question: string;
  options: string[];
  correct_index?: number;
}

export interface LoreRubricChallenge {
  id: string;
  topic: string;
  prompt: string;
  rubric_criteria: string[];
  model_answer: string;
}

export function LorePracticeTab({
  factoryId,
  accentColor,
  quizTitle,
  rubricTitle,
  rubricPlaceholder,
  units,
  quizQuestions,
  rubricChallenges,
  selectedUnitId,
  onSelectUnit,
}: {
  factoryId: string;
  accentColor: string;
  quizTitle: string;
  rubricTitle: string;
  rubricPlaceholder: string;
  units: LorePracticeUnit[];
  quizQuestions: LoreQuizQuestion[];
  rubricChallenges: LoreRubricChallenge[];
  selectedUnitId: string;
  onSelectUnit: (unitId: string) => void;
}) {
  const normalizedUnit = selectedUnitId || "ALL";

  const [quizAnswers, setQuizAnswers] = useState<
    Record<string, { selected: number; correct: boolean; explanation: string; correct_index?: number }>
  >({});
  const [aiDrill, setAiDrill] = useState<CustomDrillQuestion | null>(null);
  const [aiDrillPick, setAiDrillPick] = useState<number | null>(null);

  const [rubricIdx, setRubricIdx] = useState(0);
  const [userEssay, setUserEssay] = useState("");
  const [gradeResult, setGradeResult] = useState<RubricGradeResult | null>(null);

  const filteredQuestions = quizQuestions.filter(
    (q) => normalizedUnit === "ALL" || q.unit_id === normalizedUnit
  );
  const activeRubric = rubricChallenges[rubricIdx] || rubricChallenges[0];

  return (
    <div className="space-y-6">
      <SrsDeckPanel
        factoryId={factoryId}
        units={units.map((u) => ({ id: u.id, code: u.code, title: u.title }))}
        selectedUnitId={normalizedUnit}
        onSelectUnit={(id) => onSelectUnit(id || "ALL")}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
              style={{ color: accentColor }}
            >
              <HelpCircle className="h-4 w-4" />
              {quizTitle} ({filteredQuestions.length})
            </span>
            <button
              onClick={async () => {
                const u = units.find((x) => x.id === normalizedUnit) || units[0];
                if (!u) return;
                setAiDrillPick(null);
                const generated = await cogworksApi.generateDrill({
                  factory_id: factoryId,
                  unit_title: u.title,
                  topic: u.key_concepts?.[0] || u.title,
                });
                setAiDrill(generated);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
            >
              <Wand2 className="h-3.5 w-3.5" />
              AI Custom Question
            </button>
          </div>

          {aiDrill && (
            <div className="rounded-xl border border-indigo-500/40 bg-indigo-950/20 p-3 text-xs space-y-2">
              <div className="font-semibold text-white">{aiDrill.question}</div>
              <div className="grid grid-cols-1 gap-1.5">
                {aiDrill.options.map((opt, oi) => (
                  <button
                    key={oi}
                    onClick={() => setAiDrillPick(oi)}
                    className={`rounded-lg border px-2.5 py-1.5 text-left ${
                      aiDrillPick === null
                        ? "border-slate-800 bg-slate-950 text-slate-300"
                        : oi === aiDrill.correct_index
                        ? "border-emerald-500 bg-emerald-500/20 text-emerald-100"
                        : aiDrillPick === oi
                        ? "border-rose-500 bg-rose-500/20 text-rose-100"
                        : "border-slate-800 bg-slate-950 text-slate-400"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {aiDrillPick !== null && <p className="text-slate-300">{aiDrill.explanation}</p>}
            </div>
          )}

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {filteredQuestions.map((q) => {
              const ans = quizAnswers[q.id];
              const rightIdx = ans?.correct_index ?? q.correct_index;
              return (
                <div key={q.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2 text-xs">
                  <div className="font-semibold text-white">{q.question}</div>
                  {q.options.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={async () => {
                        const res = await cogworksApi.submitQuiz(q.id, idx, factoryId);
                        setQuizAnswers((p) => ({ ...p, [q.id]: { selected: idx, ...res } }));
                      }}
                      className={`block w-full rounded-lg border px-2.5 py-1.5 text-left ${
                        !ans
                          ? "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700"
                          : idx === rightIdx
                          ? "border-emerald-500 bg-emerald-500/15 text-emerald-100"
                          : ans.selected === idx
                          ? "border-rose-500 bg-rose-500/15 text-rose-100"
                          : "border-slate-800 text-slate-400"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                  {ans && (
                    <div
                      className={`flex items-start gap-1.5 pt-1 ${
                        ans.correct ? "text-emerald-300" : "text-rose-300"
                      }`}
                    >
                      {ans.correct ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      )}
                      <span>{ans.explanation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {activeRubric && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-indigo-300">
                <ClipboardCheck className="h-4 w-4" />
                {rubricTitle}
              </span>
              <select
                value={rubricIdx}
                onChange={(e) => {
                  setRubricIdx(Number(e.target.value));
                  setGradeResult(null);
                  setUserEssay("");
                }}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
              >
                {rubricChallenges.map((r, i) => (
                  <option key={r.id} value={i}>
                    {r.topic}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-sm font-medium text-white">{activeRubric.prompt}</p>
            <textarea
              rows={4}
              value={userEssay}
              onChange={(e) => setUserEssay(e.target.value)}
              placeholder={rubricPlaceholder}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white"
            />
            <button
              onClick={async () => {
                const res = await cogworksApi.gradeAnswer({
                  factory_id: factoryId,
                  topic: activeRubric.topic,
                  prompt: activeRubric.prompt,
                  rubric_criteria: activeRubric.rubric_criteria,
                  model_answer: activeRubric.model_answer,
                  user_answer: userEssay,
                });
                setGradeResult(res);
              }}
              disabled={!userEssay.trim()}
              style={{ backgroundColor: accentColor }}
              className="rounded-xl px-4 py-2 text-xs font-bold text-slate-950 hover:brightness-110 disabled:opacity-40"
            >
              Grade My Explanation
            </button>

            {gradeResult && (
              <div className="rounded-xl border border-indigo-500/35 bg-slate-950 p-3.5 text-xs space-y-2">
                <div className="font-bold text-white">
                  Score: <span className="text-emerald-300">{gradeResult.score}/100</span> —{" "}
                  {gradeResult.verdict}
                </div>
                {gradeResult.criteria_scores.map((cs, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    {cs.met ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                    )}
                    <span className={cs.met ? "text-emerald-200" : "text-amber-200"}>
                      {cs.criterion}
                    </span>
                  </div>
                ))}
                {gradeResult.model_answer && (
                  <div className="rounded bg-slate-900 p-2 text-slate-300">
                    <strong>Reference:</strong> {gradeResult.model_answer}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
