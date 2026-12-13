import { useEffect, useState } from "react";
import { Bot, CheckCircle2, Shield, Sparkles, XCircle } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { CisspCurriculum, CisspDilemmaCheckResult } from "../../../core/types";

export function ManagerArenaTab({
  curriculum,
  initialDilemmaId,
  onDebateWithCoach,
}: {
  curriculum: CisspCurriculum;
  initialDilemmaId?: string;
  onDebateWithCoach: (topic: string, prompt: string, contextText: string) => void;
}) {
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const filtered = curriculum.dilemmas.filter((d) => domainFilter === "all" || d.domain_id === domainFilter);
  const [activeId, setActiveId] = useState<string>(initialDilemmaId || curriculum.dilemmas[0]?.id || "");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [result, setResult] = useState<CisspDilemmaCheckResult | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (initialDilemmaId && curriculum.dilemmas.some((d) => d.id === initialDilemmaId)) {
      setActiveId(initialDilemmaId);
      setSelectedIdx(null);
      setResult(null);
    }
  }, [initialDilemmaId, curriculum.dilemmas]);

  const active = filtered.find((d) => d.id === activeId) || filtered[0] || curriculum.dilemmas[0];
  const domainMeta = curriculum.domains.find((dom) => dom.id === active?.domain_id);

  const handleSelectDilemma = (id: string) => {
    setActiveId(id);
    setSelectedIdx(null);
    setResult(null);
  };

  const handleCheck = async (idx: number) => {
    if (!active || checking) return;
    setSelectedIdx(idx);
    setChecking(true);
    try {
      const res = await cogworksApi.checkCisspDilemma(active.id, idx);
      setResult(res);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-r from-amber-950/35 via-slate-900 to-slate-900 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <Shield className="h-3.5 w-3.5" />
            Think Like a Manager Arena
          </div>
          <h2 className="text-lg font-bold text-white">ISC2 Priority Ladder: Governance Over Technician Reflexes</h2>
          <p className="text-xs text-slate-300">
            1. Human Life Safety &amp; Canon 1 → 2. Law / Ethics / Signed RoE → 3. Risk &amp; BIA → 4. Formal Process (CAB) → 5. Tech Fix
          </p>
        </div>

        <select
          aria-label="Filter dilemmas by domain"
          value={domainFilter}
          onChange={(e) => {
            setDomainFilter(e.target.value);
            setSelectedIdx(null);
            setResult(null);
          }}
          className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        >
          <option value="all">All 8 Domains ({curriculum.dilemmas.length} Dilemmas)</option>
          {curriculum.domains.map((dom) => (
            <option key={dom.id} value={dom.id}>
              {dom.code}: {dom.title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left List of Dilemmas */}
        <div className="space-y-2 lg:col-span-4 max-h-[580px] overflow-y-auto pr-1">
          {filtered.map((d, idx) => {
            const dMeta = curriculum.domains.find((x) => x.id === d.domain_id);
            const isSel = active?.id === d.id;
            return (
              <button
                key={d.id}
                onClick={() => handleSelectDilemma(d.id)}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  isSel
                    ? "border-amber-400 bg-amber-500/15 text-white"
                    : "border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                  <span style={{ color: dMeta?.accent || "#f59e0b" }}>
                    #{idx + 1} · {dMeta?.code || d.domain_id}
                  </span>
                  <span className="rounded bg-slate-950 px-1.5 py-0.5 text-amber-300">{d.keyword}</span>
                </div>
                <div className="mt-1 text-sm font-semibold text-white">{d.title}</div>
              </button>
            );
          })}
        </div>

        {/* Right Active Dilemma Workbench */}
        {active && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <span
                  className="rounded-full border px-2.5 py-0.5 font-semibold"
                  style={{
                    borderColor: `${domainMeta?.accent || "#f59e0b"}66`,
                    backgroundColor: `${domainMeta?.accent || "#f59e0b"}18`,
                    color: domainMeta?.accent || "#f59e0b",
                  }}
                >
                  {domainMeta?.code}: {domainMeta?.title}
                </span>
                <span className="rounded-md bg-amber-500/20 px-2 py-0.5 font-bold text-amber-200">
                  Keyword: {active.keyword}
                </span>
              </div>

              <button
                onClick={() =>
                  onDebateWithCoach(
                    `CISSP Dilemma: ${active.title}`,
                    active.coach_prompt,
                    `${active.prompt}\n\nDomain Mantra: ${domainMeta?.manager_mantra || ""}`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
              >
                <Bot className="h-3.5 w-3.5" />
                Debate with CISO Coach
              </button>
            </div>

            <h3 className="text-lg font-bold text-white">{active.title}</h3>
            <p className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 text-sm leading-relaxed text-slate-200">
              {active.prompt}
            </p>

            <div className="space-y-2.5">
              {active.options.map((opt, idx) => {
                const answered = result !== null;
                const isCorrect = answered && idx === result.correct_index;
                const isPicked = idx === selectedIdx;
                const archetype = answered ? result.option_archetypes[idx] : "";
                return (
                  <button
                    key={idx}
                    disabled={checking}
                    onClick={() => handleCheck(idx)}
                    className={`w-full rounded-xl border p-3.5 text-left text-sm transition ${
                      !answered
                        ? "border-slate-800 bg-slate-950/70 text-slate-200 hover:border-amber-400/60"
                        : isCorrect
                        ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-50"
                        : isPicked
                        ? "border-rose-500/60 bg-rose-500/15 text-rose-100"
                        : "border-slate-800 bg-slate-950/50 text-slate-400"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-xs font-bold">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="leading-relaxed">{opt}</span>
                      </div>
                      {answered && archetype && (
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            isCorrect
                              ? "bg-emerald-500/25 text-emerald-200"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          {archetype}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {result && (
              <div
                className={`rounded-2xl border p-4 space-y-3 text-xs ${
                  result.correct
                    ? "border-emerald-500/40 bg-emerald-950/25"
                    : "border-rose-500/40 bg-rose-950/25"
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold">
                  {result.correct ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span className="text-emerald-200">Manager Choice Locked In ({result.selected_archetype})</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-rose-400" />
                      <span className="text-rose-200">Caught by Trap: {result.selected_archetype}</span>
                    </>
                  )}
                </div>

                <p className="text-slate-200 leading-relaxed">{result.debrief}</p>

                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
                  <div className="mb-1.5 inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-amber-300 text-[11px]">
                    <Sparkles className="h-3.5 w-3.5" />
                    ISC2 Decision Priority Ladder
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.priority_ladder.map((step) => (
                      <span key={step} className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-200">
                        {step}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
