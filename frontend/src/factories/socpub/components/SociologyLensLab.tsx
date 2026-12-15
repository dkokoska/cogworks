import { useEffect, useState } from "react";
import { CheckCircle2, HeartHandshake, Scale, ShieldCheck, Users, XCircle } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { SocpubCaseCheckResult, SocpubCurriculum, SocpubLensResult } from "../../../core/types";

interface SociologyLensLabProps {
  socCases: SocpubCurriculum["soc_cases"];
  devCases: SocpubCurriculum["dev_cases"];
  initialMode?: "sdoh" | "cases";
  initialCaseId?: string;
  initialParadigm?: "functionalism" | "conflict" | "symbolic" | "constructionism";
}

const PARADIGM_META: { id: "functionalism" | "conflict" | "symbolic" | "constructionism"; label: string; scope: string }[] = [
  { id: "functionalism", label: "Functionalism", scope: "Macro · Sick Role" },
  { id: "conflict", label: "Conflict Theory", scope: "Macro · Power & Equity" },
  { id: "symbolic", label: "Symbolic Interactionism", scope: "Micro · Stigma & Meaning" },
  { id: "constructionism", label: "Social Constructionism", scope: "Medicalization" },
];

export function SociologyLensLab({
  socCases,
  devCases,
  initialMode = "sdoh",
  initialCaseId,
  initialParadigm = "conflict",
}: SociologyLensLabProps) {
  const [mode, setMode] = useState<"sdoh" | "cases">(initialMode);
  const [caseId, setCaseId] = useState(initialCaseId || socCases[0]?.id || "uncontrolled_asthma");
  const [paradigm, setParadigm] = useState<"functionalism" | "conflict" | "symbolic" | "constructionism">(initialParadigm);
  const [incomeSupport, setIncomeSupport] = useState(50);
  const [clinicAccess, setClinicAccess] = useState(50);
  const [neighborhoodSafety, setNeighborhoodSafety] = useState(50);
  const [healthLiteracy, setHealthLiteracy] = useState(50);
  const [lensResult, setLensResult] = useState<SocpubLensResult | null>(null);

  const [caseAnswers, setCaseAnswers] = useState<Record<string, { selected: number; result: SocpubCaseCheckResult }>>({});

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialCaseId) setCaseId(initialCaseId);
  }, [initialCaseId]);

  useEffect(() => {
    if (initialParadigm) setParadigm(initialParadigm);
  }, [initialParadigm]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateSocpubLens({
        case_id: caseId,
        paradigm,
        income_support: incomeSupport,
        clinic_access: clinicAccess,
        neighborhood_safety: neighborhoodSafety,
        health_literacy: healthLiteracy,
      })
      .then((res) => {
        if (!cancelled) setLensResult(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [caseId, paradigm, incomeSupport, clinicAccess, neighborhoodSafety, healthLiteracy]);

  const handleCheckDevCase = async (id: string, idx: number) => {
    try {
      const res = await cogworksApi.checkSocpubCase({ case_id: id, selected_index: idx });
      setCaseAnswers((prev) => ({ ...prev, [id]: { selected: idx, result: res } }));
    } catch {
      // ignore offline
    }
  };

  const solvedCount = Object.values(caseAnswers).filter((v) => v.result.is_correct).length;

  return (
    <div className="space-y-4">
      {/* Header & Mode Switch */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-violet-400">
              Sociological Paradigms, SDOH Equity &amp; DSM-5 Clinical Lab
            </div>
            <h2 className="text-base font-bold text-white">Reframe Care Gaps &amp; Solve Lifespan / DSM-5 Vignettes</h2>
          </div>
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
            <button
              type="button"
              onClick={() => setMode("sdoh")}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 font-semibold transition ${
                mode === "sdoh" ? "bg-violet-500/25 text-violet-100" : "text-slate-400 hover:text-white"
              }`}
            >
              Sociology &amp; SDOH Levers
            </button>
            <button
              type="button"
              onClick={() => setMode("cases")}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 font-semibold transition ${
                mode === "cases" ? "bg-pink-500/25 text-pink-100" : "text-slate-400 hover:text-white"
              }`}
            >
              Development &amp; DSM-5 Cases ({devCases.length})
            </button>
          </div>
        </div>
      </div>

      {mode === "sdoh" ? (
        <div className="space-y-4">
          {/* Vignette Selector + Paradigm Cards */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {socCases.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setCaseId(sc.id)}
                  className={`min-h-[36px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    caseId === sc.id
                      ? "border-violet-400/70 bg-violet-500/20 text-violet-100"
                      : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  {sc.title}
                </button>
              ))}
            </div>

            {lensResult && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-200">
                <strong className="text-violet-300">Patient Context:</strong> {lensResult.patient_context}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PARADIGM_META.map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setParadigm(pm.id)}
                  className={`min-h-[44px] rounded-xl border p-2.5 text-left transition ${
                    paradigm === pm.id
                      ? "border-violet-400 bg-violet-500/20 text-white"
                      : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <div className="text-xs font-bold">{pm.label}</div>
                  <div className="text-[10px] text-slate-400">{pm.scope}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 2-Column Lens Diagnosis & SDOH Sliders */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {lensResult && (
              <div className="min-w-0 space-y-3 lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-xs">
                <div className="flex items-center gap-2 font-bold text-violet-300 uppercase tracking-wider">
                  <Scale className="h-4 w-4" />
                  <span>{lensResult.lens.lens_title}</span>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Core Question</div>
                  <div className="mt-0.5 text-slate-100 font-medium">{lensResult.lens.core_question}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Mechanism</div>
                  <div className="mt-0.5 text-slate-200 leading-relaxed">{lensResult.lens.mechanism}</div>
                </div>
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                  <div className="text-[10px] font-bold uppercase text-emerald-300">Targeted Policy Move</div>
                  <div className="mt-0.5 text-emerald-100">{lensResult.lens.policy_intervention}</div>
                </div>
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                  <div className="text-[10px] font-bold uppercase text-amber-300">Blindspot of This Lens Alone</div>
                  <div className="mt-0.5 text-amber-100">{lensResult.lens.blindspot}</div>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {lensResult.mcat_key_terms.map((t) => (
                    <span key={t} className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-[10px] text-slate-300">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="min-w-0 space-y-4 lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-bold uppercase tracking-wider text-amber-300">
                  <HeartHandshake className="h-4 w-4" />
                  5-Domain SDOH Intervention Simulator
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIncomeSupport(50);
                    setClinicAccess(50);
                    setNeighborhoodSafety(50);
                    setHealthLiteracy(50);
                  }}
                  className="min-h-[32px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white"
                >
                  Reset Baseline
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <label className="space-y-1">
                  <div className="flex justify-between text-slate-300"><span>Economic / Leave Support</span><span className="font-mono text-amber-300">{incomeSupport}%</span></div>
                  <input type="range" min={0} max={100} value={incomeSupport} onChange={(e) => setIncomeSupport(Number(e.target.value))} className="w-full accent-amber-400" />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between text-slate-300"><span>Clinic &amp; Transit Access</span><span className="font-mono text-cyan-300">{clinicAccess}%</span></div>
                  <input type="range" min={0} max={100} value={clinicAccess} onChange={(e) => setClinicAccess(Number(e.target.value))} className="w-full accent-cyan-400" />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between text-slate-300"><span>Housing &amp; Neighborhood Air</span><span className="font-mono text-emerald-300">{neighborhoodSafety}%</span></div>
                  <input type="range" min={0} max={100} value={neighborhoodSafety} onChange={(e) => setNeighborhoodSafety(Number(e.target.value))} className="w-full accent-emerald-400" />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between text-slate-300"><span>Health Literacy &amp; Teach-Back</span><span className="font-mono text-violet-300">{healthLiteracy}%</span></div>
                  <input type="range" min={0} max={100} value={healthLiteracy} onChange={(e) => setHealthLiteracy(Number(e.target.value))} className="w-full accent-violet-400" />
                </label>
              </div>

              {lensResult && (
                <>
                  {/* 5-Domain SDOH Bars */}
                  <div className="space-y-2 pt-1">
                    {(
                      [
                        ["Economic Stability", lensResult.sdoh_scores.economic, "#f59e0b"],
                        ["Education & Literacy", lensResult.sdoh_scores.education, "#a78bfa"],
                        ["Healthcare Access", lensResult.sdoh_scores.healthcare, "#22d3ee"],
                        ["Neighborhood Environment", lensResult.sdoh_scores.neighborhood, "#10b981"],
                        ["Social & Community", lensResult.sdoh_scores.social_community, "#f472b6"],
                      ] as const
                    ).map(([label, score, color]) => (
                      <div key={label} className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-300">{label}</span>
                          <span className="font-mono font-semibold text-white">{score}/100</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-950">
                          <div className="h-full rounded-full transition-all" style={{ width: `${score}%`, backgroundColor: color }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Clinical Projection KPIs */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
                      <div className="text-[10px] text-slate-400 uppercase">SDOH Index</div>
                      <div className="font-mono text-base font-bold text-cyan-300">{lensResult.composite_sdoh_index}</div>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
                      <div className="text-[10px] text-slate-400 uppercase">30d Readmission</div>
                      <div className="font-mono text-base font-bold text-rose-300">{lensResult.projected_readmission_risk_pct}%</div>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
                      <div className="text-[10px] text-slate-400 uppercase">Longevity Shift</div>
                      <div className="font-mono text-base font-bold text-emerald-300">
                        {lensResult.life_expectancy_delta_yrs >= 0 ? `+${lensResult.life_expectancy_delta_yrs}` : lensResult.life_expectancy_delta_yrs} yr
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Lifespan Development, Social Psych & DSM-5 Vignettes */
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-2.5 text-xs">
            <span className="flex items-center gap-2 font-semibold text-pink-200">
              <Users className="h-4 w-4 text-pink-400" />
              MCAT PSBB Clinical Vignette Trainer (Piaget · Erikson · Kohlberg · Attribution · DSM-5)
            </span>
            <span className="font-mono font-bold text-emerald-300">
              {solvedCount} / {devCases.length} Solved
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {devCases.map((vc) => {
              const ans = caseAnswers[vc.id];
              return (
                <div key={vc.id} className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-pink-500/35 bg-pink-500/15 px-2.5 py-0.5 text-[10px] font-bold text-pink-200">
                      {vc.tag}
                    </span>
                    {ans && (
                      ans.result.is_correct ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-rose-300">
                          <XCircle className="h-3.5 w-3.5" /> Review Trap
                        </span>
                      )
                    )}
                  </div>
                  <p className="text-slate-100 leading-relaxed font-medium">{vc.prompt}</p>
                  <div className="space-y-1.5">
                    {vc.options.map((opt, idx) => {
                      const picked = ans?.selected === idx;
                      const isTrue = ans?.result.correct_index === idx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleCheckDevCase(vc.id, idx)}
                          className={`min-h-[36px] w-full rounded-xl border px-3 py-2 text-left text-xs transition ${
                            ans
                              ? isTrue
                                ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-100 font-semibold"
                                : picked
                                  ? "border-rose-500/60 bg-rose-500/15 text-rose-100"
                                  : "border-slate-800 bg-slate-950/60 text-slate-400"
                              : "border-slate-800 bg-slate-950/70 text-slate-200 hover:border-pink-400/50 hover:text-white"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {ans && (
                    <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 space-y-1 text-[11px]">
                      <div className="text-slate-200">
                        <strong className="text-emerald-300 flex items-center gap-1 inline-flex">
                          <ShieldCheck className="h-3.5 w-3.5" /> Key Mechanism:
                        </strong>{" "}
                        {ans.result.explanation}
                      </div>
                      <div className="text-amber-300">MCAT Distractor Trap: {ans.result.mcat_trap}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
