import { useState } from "react";
import type { InkwellDualJudgeReport } from "../../../core/types";

interface Props {
  report?: InkwellDualJudgeReport | null;
  onRun?: () => Promise<void>;
}

export default function DualJudgeCard({ report, onRun }: Props) {
  const [running, setRunning] = useState(false);

  const handleRun = async () => {
    if (!onRun || running) return;
    setRunning(true);
    try {
      await onRun();
    } finally {
      setRunning(false);
    }
  };

  if (!report || !report.criteria_diffs?.length) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-slate-200">Dual-Judge Calibration</div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Compare local Ollama rubric scoring against Gemini cloud scoring to flag criterion drift &gt;10%.
          </p>
        </div>
        {onRun && (
          <button
            onClick={handleRun}
            disabled={running}
            className="text-xs px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-200 font-medium disabled:opacity-50"
          >
            {running ? "Calibrating…" : "Run Dual-Judge Calibration"}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Dual-Judge Calibration
            </span>
            <span
              className={`text-[11px] px-2 py-0.5 rounded border font-semibold ${
                report.needs_review
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
              }`}
            >
              {report.needs_review ? `${report.flagged_count} Criterion Drift >10%` : "Calibrated (<10% Drift)"}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 font-mono">
            Local ({report.local_model}): {report.local_overall_pct}% · Cloud ({report.cloud_model}): {report.cloud_overall_pct}% · Delta:{" "}
            {report.overall_diff_pct}%
          </div>
        </div>
        {onRun && (
          <button
            onClick={handleRun}
            disabled={running}
            className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 disabled:opacity-50"
          >
            {running ? "Re-running…" : "Re-calibrate"}
          </button>
        )}
      </div>

      <div className="space-y-2">
        {report.criteria_diffs.map((c, idx) => (
          <div
            key={idx}
            className={`p-2.5 rounded-lg border text-xs ${
              c.flagged
                ? "bg-amber-950/25 border-amber-500/35"
                : "bg-slate-950/70 border-slate-800"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-200">{c.name}</span>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span className="text-sky-300">
                  Local: {c.local_score}/{c.max_points}
                </span>
                <span className="text-violet-300">
                  Cloud: {c.cloud_score}/{c.max_points}
                </span>
                <span className={c.flagged ? "text-amber-300 font-semibold" : "text-slate-400"}>
                  Δ {c.diff_pct}%
                </span>
              </div>
            </div>
            {(c.local_feedback || c.cloud_feedback) && (
              <div className="grid sm:grid-cols-2 gap-2 mt-1.5 text-[11px] text-slate-400">
                {c.local_feedback && (
                  <div className="p-1.5 rounded bg-slate-900/70 border border-slate-800/80">
                    <span className="text-sky-400 font-semibold">Local: </span>
                    {c.local_feedback}
                  </div>
                )}
                {c.cloud_feedback && (
                  <div className="p-1.5 rounded bg-slate-900/70 border border-slate-800/80">
                    <span className="text-violet-400 font-semibold">Cloud: </span>
                    {c.cloud_feedback}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
