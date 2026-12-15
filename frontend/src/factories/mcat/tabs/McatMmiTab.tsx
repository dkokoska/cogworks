import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { McatCurriculum, McatMmiCase, McatMmiEvalResult } from "../../../core/types";

const FOUR_PILLARS = [
  {
    name: "Autonomy",
    note: "Respecting informed patient agency, capacity, confidentiality & right of refusal.",
  },
  {
    name: "Beneficence",
    note: "Acting affirmatively for the patient's clinical & psychosocial welfare.",
  },
  {
    name: "Non-Maleficence",
    note: "Preventing avoidable clinical, emotional, or confidentiality harm ('do no harm').",
  },
  {
    name: "Justice",
    note: "Fair resource allocation, equitable access & structural non-discrimination.",
  },
];

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function McatMmiTab({ curriculum }: { curriculum: McatCurriculum | null }) {
  const cases: McatMmiCase[] = useMemo(() => curriculum?.mmi_cases || [], [curriculum?.mmi_cases]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [phase, setPhase] = useState<"prep" | "response">("response");
  const [secondsLeft, setSecondsLeft] = useState<number>(480);
  const [running, setRunning] = useState(false);
  const [responseText, setResponseText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<McatMmiEvalResult | null>(null);
  const [showFramework, setShowFramework] = useState(false);

  const activeCase = useMemo(() => {
    if (cases.length === 0) return null;
    return cases.find((c) => c.id === selectedId) || cases[0];
  }, [cases, selectedId]);

  useEffect(() => {
    if (!selectedId && cases.length > 0) {
      setSelectedId(cases[0].id);
    }
  }, [cases, selectedId]);

  useEffect(() => {
    if (!running) return;
    const handle = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(handle);
  }, [running]);

  const selectStation = (c: McatMmiCase) => {
    setSelectedId(c.id);
    setRunning(false);
    setPhase("response");
    setSecondsLeft(480);
    setResult(null);
    setShowFramework(false);
    setErr("");
  };

  const startTimerMode = (mode: "prep" | "response") => {
    setPhase(mode);
    setSecondsLeft(mode === "prep" ? 120 : 480);
    setRunning(true);
  };

  const evaluateResponse = async (useAi: boolean) => {
    if (!activeCase || responseText.trim().length < 20) {
      setErr("Draft at least a couple of sentences addressing the station dilemma before scoring.");
      return;
    }
    setErr("");
    setBusy(true);
    try {
      const res = await cogworksApi.evaluateMcatMmi(activeCase.id, responseText, useAi);
      setResult(res);
      setRunning(false);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to evaluate MMI response.");
    } finally {
      setBusy(false);
    }
  };

  const wordCount = useMemo(
    () => responseText.trim().split(/\s+/).filter(Boolean).length,
    [responseText]
  );

  if (cases.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6 text-sm text-slate-400">
        Loading AAMC / MMI clinical bioethics stations...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Station Selector + 4 Pillars Header */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-300">
              <Scale className="h-3.5 w-3.5" />
              AAMC PREview / Medical School MMI Simulator
            </span>
            <h2 className="mt-1 text-lg font-bold text-white">
              8-Minute Clinical Bioethics Station ({cases.length} Cases)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl border px-3 py-1.5 font-mono text-sm font-bold ${
                secondsLeft <= 60
                  ? "border-rose-500/50 bg-rose-500/15 text-rose-200"
                  : "border-teal-500/40 bg-slate-950 text-teal-200"
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>{formatTimer(secondsLeft)}</span>
              <span className="text-[10px] font-sans uppercase text-slate-400">
                {phase === "prep" ? "2m Read" : "8m Station"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => startTimerMode("prep")}
              className="min-h-[36px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400"
            >
              2:00 Read
            </button>
            <button
              type="button"
              onClick={() => startTimerMode("response")}
              className="min-h-[36px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-teal-400"
            >
              8:00 Station
            </button>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-teal-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-teal-400"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {running ? "Pause" : "Start"}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(phase === "prep" ? 120 : 480);
              }}
              aria-label="Reset station timer"
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {cases.map((c, idx) => {
            const active = activeCase?.id === c.id;
            return (
              <button
                key={c.id}
                type="button"
                data-mcat-mmi-case={c.id}
                onClick={() => selectStation(c)}
                className={`min-w-0 rounded-xl border p-3 text-left transition ${
                  active
                    ? "border-teal-400 bg-teal-500/15"
                    : "border-slate-800 bg-slate-950/75 hover:border-slate-600"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase text-teal-300">
                  <span>Station {idx + 1}</span>
                  <span className="truncate text-slate-400">{c.pillar_focus.join(" · ")}</span>
                </div>
                <div className="mt-1 truncate text-xs font-bold text-white">{c.title}</div>
              </button>
            );
          })}
        </div>

        {/* Beauchamp & Childress 4 Pillars Quick Strip */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {FOUR_PILLARS.map((p) => {
            const covered = result?.pillars_covered.includes(p.name);
            const focused = activeCase?.pillar_focus.includes(p.name);
            return (
              <div
                key={p.name}
                className={`rounded-xl border p-2.5 text-[11px] ${
                  covered
                    ? "border-emerald-500/50 bg-emerald-500/10"
                    : focused
                    ? "border-amber-500/40 bg-amber-500/10"
                    : "border-slate-800 bg-slate-950/70"
                }`}
              >
                <div className="flex items-center justify-between gap-1 font-bold text-white">
                  <span>{p.name}</span>
                  {covered && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                  {!covered && focused && (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] text-amber-200">
                      Core
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-slate-400 leading-snug">{p.note}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Case Prompt & Response Editor */}
      {activeCase && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Station Prompt
              </div>
              <h3 className="mt-1 text-base font-bold text-white">{activeCase.title}</h3>
            </div>
            <p className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 text-sm leading-relaxed text-slate-200">
              {activeCase.station_prompt}
            </p>
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                <Users className="h-3.5 w-3.5" /> Key Stakeholders
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeCase.key_stakeholders.map((s) => (
                  <span
                    key={s}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-300"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
              <button
                type="button"
                onClick={() => setShowFramework((v) => !v)}
                className="flex w-full items-center justify-between text-xs font-semibold text-teal-300"
              >
                <span>Reveal Structured Model Framework</span>
                {showFramework ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
              {showFramework && (
                <div className="mt-3 space-y-2.5 border-t border-slate-800 pt-3 text-xs text-slate-200">
                  <p className="leading-relaxed">{activeCase.model_framework}</p>
                  <div>
                    <div className="font-bold text-emerald-300">Expected Moves:</div>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-300">
                      {activeCase.expected_elements.map((el) => (
                        <li key={el}>{el}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="font-bold text-rose-300">Common Admissions Red Flags:</div>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-rose-200/80">
                      {activeCase.red_flags.map((rf) => (
                        <li key={rf}>{rf}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Your Spoken / Written Station Response
              </label>
              <span className="font-mono text-xs text-slate-400">{wordCount} words</span>
            </div>

            <textarea
              rows={8}
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              data-mcat-mmi-textarea="true"
              placeholder="1) Gather facts non-judgmentally & check capacity/privacy... 2) Weigh Autonomy vs Beneficence / Non-Maleficence / Justice... 3) Explore competing stakeholder perspectives... 4) State a clear, empathetic clinical action & escalation path..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm leading-relaxed text-white placeholder:text-slate-600 focus:border-teal-400 focus:outline-none"
            />

            {err && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                {err}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400">
                Strong MMI stance = gather context + name competing pillars + empathetic step-by-step action.
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => evaluateResponse(false)}
                  data-mcat-mmi-submit="local"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-teal-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400 disabled:opacity-50"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Score Response (Local)
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => evaluateResponse(true)}
                  data-mcat-mmi-submit="ai"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-amber-500/45 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {busy ? "Evaluating..." : "AI MMI Coach Review"}
                </button>
              </div>
            </div>

            {result && (
              <div className="rounded-2xl border border-slate-700 bg-slate-950 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-2xl font-extrabold text-teal-300">
                      {result.score_100}/100
                    </span>
                    <div>
                      <div className="text-xs font-bold text-white">{result.band}</div>
                      <div className="text-[11px] text-slate-400">
                        Pillars surfaced: {result.pillars_covered.join(", ") || "General reasoning"}
                      </div>
                    </div>
                  </div>
                  {result.ai_enriched && (
                    <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
                      AI Coach Enriched
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 space-y-1">
                    <div className="font-bold text-emerald-300">Strengths Observed</div>
                    <ul className="list-disc space-y-1 pl-4 text-slate-200">
                      {result.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 space-y-1">
                    <div className="font-bold text-amber-300">Missing Elements / Next Level</div>
                    <ul className="list-disc space-y-1 pl-4 text-slate-200">
                      {result.missing_elements.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-900 p-3 text-xs text-slate-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                  <p className="leading-relaxed">{result.coaching_note}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
