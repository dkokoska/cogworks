import { useState } from "react";
import type { InkwellAiCheck } from "../../../core/types";

interface Props {
  aiCheck?: InkwellAiCheck | null;
  aiRiskLevel?: string;
  aiRiskScore?: number;
  onRerun?: () => Promise<void>;
}

const RISK_STYLES: Record<string, string> = {
  High: "bg-rose-500/20 text-rose-300 border-rose-500/40",
  Elevated: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  Moderate: "bg-sky-500/20 text-sky-300 border-sky-500/40",
  Low: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
};

export default function AiUsageOddsCard({ aiCheck, aiRiskLevel, aiRiskScore, onRerun }: Props) {
  const [rerunning, setRerunning] = useState(false);

  const riskLevel = aiCheck?.risk_level || aiRiskLevel || "Low";
  const score = Math.round(aiCheck?.score ?? aiRiskScore ?? 0);
  const badgeClass = RISK_STYLES[riskLevel] || RISK_STYLES.Low;
  const stylo = aiCheck?.stylometrics;

  const handleRerun = async () => {
    if (!onRerun || rerunning) return;
    setRerunning(true);
    try {
      await onRerun();
    } finally {
      setRerunning(false);
    }
  };

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              AI Usage Odds & Stylometrics
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400">
              Teacher Internal Only
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Advisory heuristic (excluded from student feedback exports & printed handouts). Use verification questions before drawing conclusions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`px-2.5 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1.5 ${badgeClass}`}>
            <span>{riskLevel}</span>
            <span className="font-mono">{score}%</span>
          </div>
          {onRerun && (
            <button
              onClick={handleRerun}
              disabled={rerunning}
              className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 disabled:opacity-50"
            >
              {rerunning ? "Checking…" : "Re-run AI Odds"}
            </button>
          )}
        </div>
      </div>

      {/* Probability bar */}
      <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
        <div
          className={`h-full transition-all ${
            score >= 70
              ? "bg-rose-500"
              : score >= 45
              ? "bg-amber-500"
              : score >= 25
              ? "bg-sky-500"
              : "bg-emerald-500"
          }`}
          style={{ width: `${Math.min(100, Math.max(4, score))}%` }}
        />
      </div>

      {aiCheck?.summary && <p className="text-xs text-slate-200 leading-relaxed">{aiCheck.summary}</p>}

      {stylo?.grade_mismatch_note && (
        <div className="text-xs px-3 py-2 rounded-lg bg-amber-950/40 border border-amber-500/30 text-amber-200">
          {stylo.grade_mismatch_note}
        </div>
      )}

      {stylo && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
          <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800/80">
            <div className="text-[10px] text-slate-500 uppercase">Reading Grade</div>
            <div className="font-mono font-semibold text-slate-200">{stylo.reading_grade_level}</div>
          </div>
          <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800/80">
            <div className="text-[10px] text-slate-500 uppercase">Avg Sentence</div>
            <div className="font-mono font-semibold text-slate-200">{stylo.avg_sentence_length}w</div>
          </div>
          <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800/80">
            <div className="text-[10px] text-slate-500 uppercase">Sentence SD</div>
            <div className="font-mono font-semibold text-slate-200">{stylo.sentence_length_std}w</div>
          </div>
          <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800/80">
            <div className="text-[10px] text-slate-500 uppercase">Burstiness</div>
            <div className="font-medium text-slate-200 truncate" title={stylo.burstiness_label}>
              {stylo.burstiness_label}
            </div>
          </div>
          <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800/80">
            <div className="text-[10px] text-slate-500 uppercase">Vocab TTR</div>
            <div className="font-mono font-semibold text-slate-200">{stylo.vocab_diversity}</div>
          </div>
          <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800/80">
            <div className="text-[10px] text-slate-500 uppercase">AI Cliché Hits</div>
            <div className="font-mono font-semibold text-slate-200">{stylo.ai_phrase_hits?.length || 0}</div>
          </div>
        </div>
      )}

      {stylo?.ai_phrase_hits && stylo.ai_phrase_hits.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] text-slate-500 uppercase mr-1">Matched clichés:</span>
          {stylo.ai_phrase_hits.map((hit, i) => (
            <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/30 text-amber-300">
              "{hit}"
            </span>
          ))}
        </div>
      )}

      {aiCheck?.signals && aiCheck.signals.length > 0 && (
        <div className="space-y-1">
          <div className="text-[10px] uppercase tracking-wider text-slate-500">Observed Signals</div>
          <ul className="space-y-1">
            {aiCheck.signals.map((sig, i) => (
              <li key={i} className="text-xs text-slate-300 flex gap-2">
                <span className="text-slate-500">•</span>
                <span>{sig}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {aiCheck?.flagged_excerpts && aiCheck.flagged_excerpts.length > 0 && (
        <div className="space-y-1">
          <div className="text-[10px] uppercase tracking-wider text-amber-400">Flagged Excerpts</div>
          <div className="space-y-1.5">
            {aiCheck.flagged_excerpts.map((ex, i) => (
              <div key={i} className="text-xs p-2 rounded-lg bg-rose-950/25 border border-rose-500/25 text-rose-200/90 italic">
                "{ex}"
              </div>
            ))}
          </div>
        </div>
      )}

      {aiCheck?.verification_questions && aiCheck.verification_questions.length > 0 && (
        <div className="space-y-1 pt-1 border-t border-slate-800/80">
          <div className="text-[10px] uppercase tracking-wider text-cyan-400">
            Student Conference Verification Questions
          </div>
          <ul className="space-y-1">
            {aiCheck.verification_questions.map((q, i) => (
              <li key={i} className="text-xs text-cyan-100/90">
                {i + 1}. {q}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
