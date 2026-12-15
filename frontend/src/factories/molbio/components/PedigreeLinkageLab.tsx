import { useEffect, useState } from "react";
import { CheckCircle2, GitBranch, Users, XCircle } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { MolbioCurriculum, MolbioPedigreeResult } from "../../../core/types";

interface PedigreeLinkageLabProps {
  cases: MolbioCurriculum["pedigree_cases"];
  initialMode?: "pedigree" | "linkage";
}

const PATTERN_OPTIONS = [
  { id: "autosomal_recessive", label: "Autosomal Recessive" },
  { id: "autosomal_dominant", label: "Autosomal Dominant" },
  { id: "x_linked_recessive", label: "X-Linked Recessive" },
  { id: "x_linked_dominant", label: "X-Linked Dominant" },
  { id: "mitochondrial", label: "Mitochondrial (Maternal)" },
];

export function PedigreeLinkageLab({ cases, initialMode = "pedigree" }: PedigreeLinkageLabProps) {
  const [mode, setMode] = useState<"pedigree" | "linkage">(initialMode);
  const [caseId, setCaseId] = useState(cases[0]?.id || "cystic_fibrosis_ar");
  const [guess, setGuess] = useState<string>("");

  const [parental, setParental] = useState(760);
  const [recomAb, setRecomAb] = useState(120);
  const [recomBc, setRecomBc] = useState(50);
  const [recomAc, setRecomAc] = useState(70);

  const [result, setResult] = useState<MolbioPedigreeResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateMolbioPedigree({
        mode,
        case_id: caseId,
        guessed_pattern: guess,
        parental_count: parental,
        recom_ab: recomAb,
        recom_bc: recomBc,
        recom_ac: recomAc,
      })
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, caseId, guess, parental, recomAb, recomBc, recomAc]);

  const activeCase = result?.case || cases.find((c) => c.id === caseId) || cases[0];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Clinical Pedigree Solver &amp; Chromosome Linkage Map
          </div>
          <h2 className="text-base font-bold text-white">Rule Out Inheritance Modes Fast &amp; Order Linked Loci (cM)</h2>
        </div>
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode("pedigree")}
            className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
              mode === "pedigree" ? "bg-amber-500/25 text-amber-100" : "text-slate-400 hover:text-white"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Pedigree Solver ({cases.length})
          </button>
          <button
            type="button"
            onClick={() => setMode("linkage")}
            className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
              mode === "linkage" ? "bg-cyan-500/25 text-cyan-100" : "text-slate-400 hover:text-white"
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" />
            Linkage &amp; cM Map
          </button>
        </div>
      </div>

      {mode === "pedigree" && activeCase ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {cases.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCaseId(c.id);
                  setGuess("");
                }}
                className={`min-h-[36px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  caseId === c.id
                    ? "border-amber-400 bg-amber-500/20 text-amber-100"
                    : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                }`}
              >
                {c.title.split("·")[0].trim()}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* 3-Generation SVG Pedigree */}
            <div className="min-w-0 lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
              <div className="text-xs font-bold text-white">{activeCase.title}</div>
              <p className="text-xs text-slate-300">{activeCase.phenotype_summary}</p>
              <svg viewBox="0 0 360 220" className="w-full rounded-xl border border-slate-800 bg-[#050811]">
                {activeCase.generations.map((gen, gIdx) => {
                  const y = 38 + gIdx * 72;
                  const roman = gIdx === 0 ? "I" : gIdx === 1 ? "II" : "III";
                  const stepX = 280 / Math.max(1, gen.length);
                  return (
                    <g key={roman}>
                      <text x="12" y={y + 5} fill="#94a3b8" fontSize="11" fontWeight="bold">{roman}</text>
                      {gIdx > 0 && (
                        <line x1="80" y1={y - 36} x2="290" y2={y - 36} stroke="#475569" strokeWidth="1.5" />
                      )}
                      {gen.map((node, nIdx) => {
                        const cx = 75 + nIdx * stepX;
                        const fill = node.affected ? "#f59e0b" : "#0f172a";
                        const stroke = node.affected ? "#fbbf24" : "#94a3b8";
                        return (
                          <g key={node.id}>
                            {gIdx > 0 && <line x1={cx} y1={y - 36} x2={cx} y2={y - 14} stroke="#475569" strokeWidth="1.3" />}
                            {node.sex === "M" ? (
                              <rect x={cx - 12} y={y - 12} width="24" height="24" rx="3" fill={fill} stroke={stroke} strokeWidth="2" />
                            ) : (
                              <circle cx={cx} cy={y} r="13" fill={fill} stroke={stroke} strokeWidth="2" />
                            )}
                            <text x={cx} y={y + 26} textAnchor="middle" fill="#cbd5e1" fontSize="9">{node.id}</text>
                          </g>
                        );
                      })}
                    </g>
                  );
                })}
              </svg>
              <div className="flex flex-wrap gap-4 text-[11px] text-slate-400">
                <span>□ Male · ○ Female</span>
                <span className="text-amber-300">■ Filled = Affected</span>
              </div>
            </div>

            {/* Pattern Guesser & Rule-Out Proof */}
            <div className="min-w-0 lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3 text-xs">
              <div className="font-bold uppercase tracking-wider text-slate-300">Diagnose Inheritance Pattern</div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PATTERN_OPTIONS.map((opt) => {
                  const picked = guess === opt.id;
                  const isCorrect = result?.checked && result.correct_pattern === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGuess(opt.id)}
                      className={`min-h-[38px] rounded-xl border px-3 py-2 text-left font-semibold transition ${
                        result?.checked
                          ? isCorrect
                            ? "border-emerald-500 bg-emerald-500/20 text-emerald-100"
                            : picked
                              ? "border-rose-500 bg-rose-500/20 text-rose-100"
                              : "border-slate-800 bg-slate-950/60 text-slate-400"
                          : "border-slate-800 bg-slate-950 text-slate-200 hover:border-amber-400/60"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {result?.checked && (
                <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
                  <div className="flex items-center gap-2 font-bold">
                    {result.is_correct ? (
                      <span className="inline-flex items-center gap-1 text-emerald-300"><CheckCircle2 className="h-4 w-4" /> Confirmed: {result.pattern_label}</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-300"><XCircle className="h-4 w-4" /> Pattern is {result.pattern_label}</span>
                    )}
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-200">
                    {(result.rule_outs || []).map((r) => <li key={r}>{r}</li>)}
                  </ul>
                  <div className="text-amber-300 font-medium">Recurrence Risk: {result.recurrence_risk}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* 3-Point Linkage Mapper */
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="min-w-0 space-y-3 lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-xs">
            <div className="font-bold uppercase tracking-wider text-cyan-300">Testcross Progeny Counts</div>
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300"><span>Parental Progeny (Non-Recombinant)</span><span className="font-mono text-white">{parental}</span></div>
              <input type="range" min={300} max={1500} step={10} value={parental} onChange={(e) => setParental(Number(e.target.value))} className="w-full accent-slate-400" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300"><span>Recombinants A–B</span><span className="font-mono text-cyan-300">{recomAb}</span></div>
              <input type="range" min={10} max={400} step={5} value={recomAb} onChange={(e) => setRecomAb(Number(e.target.value))} className="w-full accent-cyan-400" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300"><span>Recombinants B–C</span><span className="font-mono text-emerald-300">{recomBc}</span></div>
              <input type="range" min={10} max={400} step={5} value={recomBc} onChange={(e) => setRecomBc(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300"><span>Recombinants A–C</span><span className="font-mono text-amber-300">{recomAc}</span></div>
              <input type="range" min={10} max={400} step={5} value={recomAc} onChange={(e) => setRecomAc(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>
          </div>

          {result && (
            <div className="min-w-0 space-y-4 lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-white">Linear Chromosome Map (`1% RF = 1 cM`)</span>
                <span className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 font-mono font-bold text-cyan-200">
                  Order: {result.gene_order}
                </span>
              </div>

              <svg viewBox="0 0 420 96" className="w-full rounded-xl border border-slate-800 bg-[#050811]">
                <line x1="42" y1="48" x2="378" y2="48" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
                <circle cx="42" cy="48" r="8" fill="#22d3ee" />
                <text x="42" y="26" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="bold">{result.outer_genes?.[0] || "A"}</text>
                <circle cx={42 + ((result.mid_pos_pct ?? 50) / 100) * 336} cy="48" r="8" fill="#fbbf24" />
                <text x={42 + ((result.mid_pos_pct ?? 50) / 100) * 336} y="26" textAnchor="middle" fill="#fde68a" fontSize="13" fontWeight="bold">{result.middle_gene || "C"}</text>
                <circle cx="378" cy="48" r="8" fill="#22d3ee" />
                <text x="378" y="26" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="bold">{result.outer_genes?.[1] || "B"}</text>
                <text x="210" y="78" textAnchor="middle" fill="#94a3b8" fontSize="11">Total Outer Span ≈ {result.max_cm} cM (Total N = {result.total_progeny})</text>
              </svg>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
                  <div className="text-[10px] text-slate-400">A–B Distance</div>
                  <div className="font-mono text-base font-bold text-cyan-300">{result.rf_ab_pct} cM</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
                  <div className="text-[10px] text-slate-400">B–C Distance</div>
                  <div className="font-mono text-base font-bold text-emerald-300">{result.rf_bc_pct} cM</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
                  <div className="text-[10px] text-slate-400">A–C Distance</div>
                  <div className="font-mono text-base font-bold text-amber-300">{result.rf_ac_pct} cM</div>
                </div>
              </div>

              <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3 text-cyan-100">
                {result.takeaway}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
