import { useState } from "react";
import { BookOpen, CheckCircle2, Eye, Highlighter, Sparkles, XCircle } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { McatCarsCheckResult, McatCurriculum } from "../../../core/types";

export function McatCarsTab({ curriculum }: { curriculum: McatCurriculum | null }) {
  const passages = curriculum?.cars_passages || [];
  const [selectedId, setSelectedId] = useState<string>("cars-p1");
  const [highlights, setHighlights] = useState<Record<string, Set<number>>>({});
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [results, setResults] = useState<Record<string, McatCarsCheckResult>>({});
  const [revealGuide, setRevealGuide] = useState(false);
  const [busy, setBusy] = useState(false);

  const active = passages.find((p) => p.id === selectedId) || passages[0] || null;
  if (!active) {
    return <div className="text-sm text-slate-400">Loading CARS passages...</div>;
  }

  const curHighlights = highlights[active.id] || new Set<number>();
  const curAnswers = answers[active.id] || [-1, -1, -1];
  const curResult = results[active.id] || null;

  const toggleParagraphHighlight = (idx: number) => {
    setHighlights((prev) => {
      const nextSet = new Set(prev[active.id] || []);
      if (nextSet.has(idx)) nextSet.delete(idx);
      else nextSet.add(idx);
      return { ...prev, [active.id]: nextSet };
    });
  };

  const pickOption = (qIdx: number, optIdx: number) => {
    setAnswers((prev) => {
      const nextArr = [...(prev[active.id] || [-1, -1, -1])];
      nextArr[qIdx] = optIdx;
      return { ...prev, [active.id]: nextArr };
    });
  };

  const handleGrade = async () => {
    if (curAnswers.some((a) => a < 0)) return;
    setBusy(true);
    try {
      const res = await cogworksApi.checkMcatCars(active.id, curAnswers);
      setResults((prev) => ({ ...prev, [active.id]: res }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Passage Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="flex flex-wrap gap-2">
          {passages.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedId(p.id);
                setRevealGuide(false);
              }}
              className={`rounded-xl border px-3.5 py-2 text-left text-xs transition ${
                active.id === p.id
                  ? "border-purple-400/70 bg-purple-500/15 text-purple-100"
                  : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-600"
              }`}
            >
              <div className="font-bold">Passage {idx + 1}: {p.title}</div>
              <div className="text-[10px] text-slate-400">{p.discipline} · {p.read_time_min} min read</div>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setRevealGuide((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
        >
          <Eye className="h-3.5 w-3.5" />
          {revealGuide ? "Hide Main Idea & Tone" : "Peek Main Idea & Tone"}
        </button>
      </div>

      {revealGuide && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-amber-500/35 bg-amber-950/20 p-4 text-xs md:grid-cols-2">
          <div>
            <div className="font-bold uppercase tracking-wider text-amber-300">Authorial Main Idea</div>
            <p className="mt-1 text-slate-200 leading-relaxed">{active.main_idea}</p>
          </div>
          <div>
            <div className="font-bold uppercase tracking-wider text-purple-300">Attitude / Tone</div>
            <p className="mt-1 text-slate-200 leading-relaxed">{active.author_tone}</p>
          </div>
        </div>
      )}

      {/* Split Screen: Click-to-Highlight Passage vs 3 Reasoning Questions */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-3 lg:col-span-6">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <BookOpen className="h-4 w-4 text-purple-400" />
              <span>{active.title}</span>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-300">
              <Highlighter className="h-3.5 w-3.5" /> Click paragraph to highlight
            </span>
          </div>

          <div className="space-y-3">
            {active.paragraphs.map((para, idx) => {
              const lit = curHighlights.has(idx);
              return (
                <div
                  key={idx}
                  onClick={() => toggleParagraphHighlight(idx)}
                  className={`cursor-pointer rounded-xl border p-3.5 text-sm leading-relaxed transition ${
                    lit
                      ? "border-amber-400/60 bg-amber-500/15 text-amber-50"
                      : "border-slate-800/80 bg-slate-950/70 text-slate-200 hover:border-slate-700"
                  }`}
                >
                  <span className="mr-2 font-mono text-[11px] font-bold text-slate-400">[P{idx + 1}]</span>
                  {para}
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-6">
          {active.questions.map((q, qIdx) => {
            const graded = curResult?.items[qIdx];
            return (
              <div key={q.id} className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-purple-500/40 bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-purple-200">
                    Q{qIdx + 1} · {q.skill}
                  </span>
                  {graded && (
                    graded.is_correct ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-300">
                        <XCircle className="h-3.5 w-3.5" /> Answer: {String.fromCharCode(65 + graded.correct_index)}
                      </span>
                    )
                  )}
                </div>

                <p className="text-sm font-semibold text-white">{q.stem}</p>

                <div className="space-y-1.5">
                  {q.options.map((opt, optIdx) => {
                    const picked = curAnswers[qIdx] === optIdx;
                    const isRight = graded && graded.correct_index === optIdx;
                    const isWrong = graded && graded.selected_index === optIdx && !graded.is_correct;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => pickOption(qIdx, optIdx)}
                        className={`flex w-full items-start gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                          isRight
                            ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-100"
                            : isWrong
                            ? "border-rose-500/60 bg-rose-500/15 text-rose-100"
                            : picked
                            ? "border-purple-400 bg-purple-500/20 text-white"
                            : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-600"
                        }`}
                      >
                        <span className="font-mono font-bold text-slate-400">{String.fromCharCode(65 + optIdx)}.</span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {graded && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs space-y-1">
                    <p className="text-slate-200">{graded.explanation}</p>
                    <p className="text-amber-300"><strong>Trap Pattern:</strong> {graded.trap_pattern}</p>
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3">
            {curResult && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  Score: <strong>{curResult.correct_count}/{curResult.total_count}</strong> ({curResult.accuracy_pct}%)
                </span>
              </div>
            )}
            <button
              type="button"
              disabled={busy || curAnswers.some((a) => a < 0)}
              onClick={handleGrade}
              data-mcat-cars-submit="true"
              className="ml-auto rounded-xl bg-purple-500 px-4 py-2 text-xs font-bold text-white hover:bg-purple-400 disabled:opacity-45"
            >
              {busy ? "Checking..." : "Grade 3 CARS Questions"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
