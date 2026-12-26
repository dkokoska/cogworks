import { useEffect, useState } from "react";
import { CheckCircle2, ClipboardCheck, HelpCircle, Layers, RotateCcw, Sparkles, Wand2, XCircle } from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../../api";
import { useNavigation, clearPendingPracticeUnit, getPendingPracticeUnit } from "../../navigation";
import type { ProvingShowMeItem } from "../../provingShowMe";
import type { CustomDrillQuestion, MistakeReplayResponse, RubricGradeResult } from "../../types";
import { ProvingShowMeModal } from "../ProvingShowMeModal";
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

type PracticeMode = "flashcards" | "quiz" | "rubric" | "mistakes";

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

  const [mode, setMode] = useState<PracticeMode>("flashcards");
  const [quizAnswers, setQuizAnswers] = useState<
    Record<string, { selected: number; correct: boolean; explanation: string; correct_index?: number }>
  >({});
  const [aiDrill, setAiDrill] = useState<CustomDrillQuestion | null>(null);
  const [aiDrillPick, setAiDrillPick] = useState<number | null>(null);

  const [rubricIdx, setRubricIdx] = useState(0);
  const [userEssay, setUserEssay] = useState("");
  const [gradeResult, setGradeResult] = useState<RubricGradeResult | null>(null);
  const [showMeItem, setShowMeItem] = useState<ProvingShowMeItem | null>(null);
  const [mistakes, setMistakes] = useState<MistakeReplayResponse>({ total: 0, drill_mistakes: [], lapsed_cards: [] });
  const { openAthena } = useNavigation();

  useEffect(() => {
    if (IS_STANDALONE) return;
    cogworksApi
      .getMistakeReplay(factoryId, 20)
      .then(setMistakes)
      .catch(() => setMistakes({ total: 0, drill_mistakes: [], lapsed_cards: [] }));
  }, [factoryId, mode]);

  useEffect(() => {
    const pending = getPendingPracticeUnit(factoryId);
    if (pending) {
      clearPendingPracticeUnit(factoryId);
      onSelectUnit(pending);
    }
    const onSelect = (ev: Event) => {
      const detail = (ev as CustomEvent<{ factoryId?: string; unitId?: string }>).detail;
      if (detail?.factoryId === factoryId && detail.unitId) {
        clearPendingPracticeUnit(factoryId);
        onSelectUnit(detail.unitId);
      }
    };
    window.addEventListener("cogworks:practice-select-unit", onSelect);
    return () => window.removeEventListener("cogworks:practice-select-unit", onSelect);
  }, [factoryId, onSelectUnit]);

  const filteredQuestions = quizQuestions.filter(
    (q) => normalizedUnit === "ALL" || q.unit_id === normalizedUnit
  );
  const answeredCount = filteredQuestions.filter((q) => Boolean(quizAnswers[q.id])).length;
  const correctCount = filteredQuestions.filter((q) => quizAnswers[q.id]?.correct).length;
  const hasRubric = rubricChallenges.length > 0;
  const activeRubric = rubricChallenges[rubricIdx] || rubricChallenges[0];

  const modeCards: {
    id: PracticeMode;
    label: string;
    detail: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "flashcards",
      label: "Flashcards",
      detail: "Jot or recall, flip & rate 1–4",
      icon: <Layers className="h-4 w-4" />,
    },
    {
      id: "quiz",
      label: "Quick Quiz",
      detail: `${filteredQuestions.length} questions · instant feedback`,
      icon: <HelpCircle className="h-4 w-4" />,
    },
    ...(hasRubric
      ? [
          {
            id: "rubric" as PracticeMode,
            label: "Written Challenge",
            detail: `${rubricChallenges.length} prompts · AI rubric feedback`,
            icon: <ClipboardCheck className="h-4 w-4" />,
          },
        ]
      : []),
    ...(!IS_STANDALONE && mistakes.total > 0
      ? [
          {
            id: "mistakes" as PracticeMode,
            label: "Mistake Replay",
            detail: `${mistakes.total} missed / lapsed items`,
            icon: <RotateCcw className="h-4 w-4" />,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-5">
      {/* Orientation & Mode Switcher */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div
              className="text-[11px] font-bold uppercase tracking-wider"
              style={{ color: accentColor }}
            >
              Proving Grounds · Self-Paced Recall
            </div>
            <h2 className="mt-0.5 text-lg font-bold text-white">Pick One Way to Practice</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Zero grades — flip quick flashcards, run a short multiple-choice check, or write an open-ended synthesis.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-300">
            <span className="text-[11px] font-semibold text-slate-400">Unit:</span>
            <select
              value={normalizedUnit}
              onChange={(e) => onSelectUnit(e.target.value)}
              aria-label="Filter practice by unit"
              className="bg-transparent font-semibold text-white focus:outline-none"
            >
              <option value="ALL" className="bg-slate-950 text-white">
                All Units ({units.length})
              </option>
              {units.map((u) => (
                <option key={u.id} value={u.id} className="bg-slate-950 text-white">
                  {u.code}: {u.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div
          className={`grid grid-cols-1 gap-2.5 ${
            modeCards.length >= 4
              ? "sm:grid-cols-2 lg:grid-cols-4"
              : modeCards.length === 3
              ? "sm:grid-cols-3"
              : "sm:grid-cols-2"
          }`}
        >
          {modeCards.map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-practice-mode={item.id}
                onClick={() => setMode(item.id)}
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
                  active
                    ? "bg-[#141c2f] border-slate-700/80 border-b-2 border-b-cyan-400 text-white shadow-sm"
                    : "border-slate-800/75 bg-slate-950/45 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                    active
                      ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                      : "border-slate-800 bg-slate-900 text-slate-400"
                  }`}
                >
                  {item.icon}
                </span>
                <div className="min-w-0">
                  <div className={`text-xs font-bold ${active ? "text-cyan-100" : "text-slate-200"}`}>
                    {item.label}
                  </div>
                  <div className="truncate text-[11px] text-slate-400">{item.detail}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Single Active Practice Workspace */}
      {mode === "flashcards" && (
        <SrsDeckPanel
          factoryId={factoryId}
          units={units.map((u) => ({ id: u.id, code: u.code, title: u.title }))}
          selectedUnitId={normalizedUnit}
          onSelectUnit={(id) => onSelectUnit(id || "ALL")}
          hideUnitSelector
          compactHeader
        />
      )}

      {mode === "quiz" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
                  style={{ color: accentColor }}
                >
                  <HelpCircle className="h-4 w-4" />
                  {quizTitle} ({filteredQuestions.length})
                </span>
                <span className="rounded-full border border-slate-800 bg-slate-950 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                  Answered {answeredCount} / {filteredQuestions.length}
                  {answeredCount > 0 ? ` · ${correctCount} correct` : ""}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {answeredCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuizAnswers({})}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    Reset Quiz
                  </button>
                )}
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
            </div>
            <p className="text-[11px] text-slate-400">
              Click any option on a card below for instant feedback &amp; explanations — zero grades recorded.
            </p>
          </div>

          {aiDrill && (
            <div className="rounded-xl border border-indigo-500/40 bg-indigo-950/20 p-3.5 text-xs space-y-2">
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
              {aiDrillPick !== null && (
                <div className="space-y-2 pt-1">
                  <p className="text-slate-300">{aiDrill.explanation}</p>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setShowMeItem({
                          id: `ai-drill-${factoryId}-${normalizedUnit}`,
                          source: "quiz",
                          factoryId,
                          unitId: normalizedUnit !== "ALL" ? normalizedUnit : undefined,
                          topic: aiDrill.question.slice(0, 60),
                          question: aiDrill.question,
                          answer: `${aiDrill.options[aiDrill.correct_index] || ""} — ${aiDrill.explanation}`,
                          userAttempt: aiDrill.options[aiDrillPick],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/12 px-2 py-0.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                    >
                      <Sparkles className="h-3 w-3" />
                      Show Me
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredQuestions.map((q) => {
              const ans = quizAnswers[q.id];
              const rightIdx = ans?.correct_index ?? q.correct_index;
              return (
                <div key={q.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2 text-xs">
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
                    <div className="space-y-1.5 pt-1">
                      <div
                        className={`flex items-start gap-1.5 ${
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
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            const unitTitle = units.find((u) => u.id === q.unit_id)?.title;
                            const correctOpt = rightIdx !== undefined ? q.options[rightIdx] || "" : "";
                            setShowMeItem({
                              id: q.id,
                              source: "quiz",
                              factoryId,
                              unitId: q.unit_id,
                              topic: unitTitle || q.question.slice(0, 60),
                              question: q.question,
                              answer: correctOpt ? `${correctOpt} — ${ans.explanation}` : ans.explanation,
                              userAttempt: q.options[ans.selected],
                            });
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/12 px-2 py-0.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                        >
                          <Sparkles className="h-3 w-3" />
                          Show Me
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {mode === "rubric" && activeRubric && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 text-xs">
          <div className="space-y-1.5">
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
            <p className="text-[11px] text-slate-400">
              Write a 3–5 sentence explanation in your own words, then click Grade My Explanation to check it against the rubric criteria.
            </p>
          </div>

          <p className="text-sm font-medium text-white">{activeRubric.prompt}</p>
          <textarea
            rows={5}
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-white">
                  Score: <span className="text-emerald-300">{gradeResult.score}/100</span> —{" "}
                  {gradeResult.verdict}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setShowMeItem({
                      id: activeRubric.id,
                      source: "rubric",
                      factoryId,
                      unitId: normalizedUnit !== "ALL" ? normalizedUnit : undefined,
                      topic: activeRubric.topic,
                      question: activeRubric.prompt,
                      answer: gradeResult.model_answer || activeRubric.model_answer,
                      userAttempt: userEssay.trim() || undefined,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/12 px-2 py-0.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                >
                  <Sparkles className="h-3 w-3" />
                  Show Me
                </button>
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

      {mode === "mistakes" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Mistake Replay Queue
              </div>
              <p className="text-xs text-slate-400">
                Targeted practice for previously missed drills and lapsed flashcards.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMode("flashcards")}
              className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
            >
              Open Flashcard Deck
            </button>
          </div>

          {mistakes.lapsed_cards.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Lapsed / Learning Cards ({mistakes.lapsed_cards.length})
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {mistakes.lapsed_cards.map((c) => (
                  <div key={c.id} className="rounded-xl border border-rose-500/30 bg-slate-950/75 p-3 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{c.topic || c.unit_id}</span>
                      <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-mono text-rose-200">
                        {c.lapses} lapse{c.lapses === 1 ? "" : "s"}
                      </span>
                    </div>
                    <div className="line-clamp-2 text-slate-300">{c.front}</div>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setShowMeItem({
                            id: c.id,
                            source: "flashcard",
                            factoryId,
                            unitId: c.unit_id,
                            topic: c.topic,
                            question: c.front,
                            answer: c.back,
                            hint: c.hint,
                            formulaOrSmiles: c.formula_or_smiles,
                          })
                        }
                        className="rounded-lg border border-cyan-500/35 bg-cyan-500/15 px-2 py-1 text-[10px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                      >
                        Show Me
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openAthena({
                            factoryId,
                            topic: c.topic,
                            prompt: `I lapsed on this card: "${c.front}". Coach me on the intuition behind the answer without just giving a slogan.`,
                            revealAnswer: false,
                          })
                        }
                        className="rounded-lg border border-indigo-500/35 bg-indigo-500/15 px-2 py-1 text-[10px] font-semibold text-indigo-200 hover:bg-indigo-500/25"
                      >
                        Ask Athena
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mistakes.drill_mistakes.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Missed Written / Quiz Drills ({mistakes.drill_mistakes.length})
              </div>
              <div className="space-y-2">
                {mistakes.drill_mistakes.map((d) => (
                  <div key={d.id} className="rounded-xl border border-amber-500/30 bg-slate-950/75 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{d.topic || d.drill_type}</span>
                      <span className="font-mono text-[10px] text-amber-200">
                        score {Math.round(d.score * 100)}%
                      </span>
                    </div>
                    <div className="line-clamp-2 text-slate-300">{d.prompt}</div>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setMode("quiz")}
                        className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-slate-200 hover:bg-slate-800"
                      >
                        Jump to Quiz
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openAthena({
                            factoryId,
                            topic: d.topic || "Drill Review",
                            prompt: `I struggled on: "${d.prompt}" (my answer: "${d.user_answer}"). Walk me through the missing mental model.`,
                            revealAnswer: true,
                          })
                        }
                        className="rounded-lg border border-indigo-500/35 bg-indigo-500/15 px-2 py-1 text-[10px] font-semibold text-indigo-200 hover:bg-indigo-500/25"
                      >
                        Ask Athena
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <ProvingShowMeModal item={showMeItem} onClose={() => setShowMeItem(null)} />
    </div>
  );
}
