import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, RefreshCw, Scale, Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { useLearningMode } from "../../../core/LearningModeContext";
import type { PhilosophyEquilibriumResult, PhilosophyThoughtExperiment } from "../../../core/types";

const PRESETS: Record<"mixed" | "utilitarian" | "kantian" | "buddhist", Record<string, string>> = {
  mixed: {
    trolley_switch: "pull_switch",
    transplant_surgeon: "refuse_harvest",
    experience_machine: "stay_unplugged",
    ship_of_theseus: "no_deep_self",
    newcomb_box: "one_box",
    marys_room: "new_qualia_fact",
    chinese_room: "system_understands",
    zhuangs_butterfly: "cogito_foundation",
  },
  utilitarian: {
    trolley_switch: "pull_switch",
    transplant_surgeon: "approve_harvest",
    experience_machine: "plug_in",
    ship_of_theseus: "no_deep_self",
    newcomb_box: "one_box",
    marys_room: "ability_only",
    chinese_room: "system_understands",
    zhuangs_butterfly: "pramana_pragmatic",
  },
  kantian: {
    trolley_switch: "do_not_pull",
    transplant_surgeon: "refuse_harvest",
    experience_machine: "stay_unplugged",
    ship_of_theseus: "original_only",
    newcomb_box: "two_box",
    marys_room: "new_qualia_fact",
    chinese_room: "syntax_not_semantics",
    zhuangs_butterfly: "cogito_foundation",
  },
  buddhist: {
    trolley_switch: "pull_switch",
    transplant_surgeon: "refuse_harvest",
    experience_machine: "stay_unplugged",
    ship_of_theseus: "both_perspectives",
    newcomb_box: "one_box",
    marys_room: "new_qualia_fact",
    chinese_room: "system_understands",
    zhuangs_butterfly: "perspectival_pivot",
  },
};

export function IntuitionEquilibriumLab({
  experiments,
  initialPreset,
  onAskTutor,
}: {
  experiments: PhilosophyThoughtExperiment[];
  initialPreset?: "mixed" | "utilitarian" | "kantian" | "buddhist";
  onAskTutor?: (topic: string, prompt: string) => void;
}) {
  const { learningMode } = useLearningMode();
  const [choices, setChoices] = useState<Record<string, string>>(PRESETS[initialPreset || "mixed"]);
  const [result, setResult] = useState<PhilosophyEquilibriumResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialPreset && PRESETS[initialPreset]) {
      setChoices(PRESETS[initialPreset]);
    }
  }, [initialPreset]);

  const runAnalysis = useCallback(async (nextChoices: Record<string, string>) => {
    setLoading(true);
    try {
      const res = await cogworksApi.analyzePhilosophyEquilibrium(nextChoices);
      setResult(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runAnalysis(choices);
  }, [choices, runAnalysis]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-purple-300">Play Lab 1 · Reflective Equilibrium Engine</div>
            <h2 className="mt-0.5 text-lg font-bold text-white">8 East–West Thought Experiments &amp; Coherence Detector</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["mixed", "Everyday Mixed (Detects Splits)"],
                ["utilitarian", "Pure Consequentialist"],
                ["kantian", "Kantian / Rights"],
                ["buddhist", "Buddhist-Parfit Process"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setChoices(PRESETS[key])}
                className="rounded-lg border border-purple-500/35 bg-purple-500/10 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-500/20"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {learningMode && (
          <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-100">
            <strong>John Rawls&apos; Method:</strong> Philosophy isn&apos;t memorizing slogans—it&apos;s auditing whether your gut verdict in{" "}
            <em>Trolley</em> secretly contradicts your verdict in <em>Transplant</em>, or whether your stand on <em>Mary&apos;s Room</em> clashes with the <em>Chinese Room</em>.
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          {experiments.map((exp) => {
            const current = choices[exp.id] || exp.choices[0]?.id;
            return (
              <div key={exp.id} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-white">{exp.title}</h3>
                  <span className="text-[11px] text-slate-400">{exp.origin}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{exp.prompt}</p>
                <div className="mt-2.5 text-xs font-semibold text-purple-200">{exp.question}</div>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {exp.choices.map((ch) => {
                    const active = current === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setChoices((prev) => ({ ...prev, [exp.id]: ch.id }))}
                        className={`rounded-xl border p-2.5 text-left text-xs transition ${
                          active
                            ? "border-purple-400/70 bg-purple-500/15 text-white"
                            : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700"
                        }`}
                      >
                        {ch.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-4 lg:col-span-5">
          {result ? (
            <>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Scale className="h-4 w-4 text-purple-300" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Equilibrium Coherence</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {loading && <RefreshCw className="h-3.5 w-3.5 animate-spin text-purple-300" />}
                    <span className="rounded-full border border-purple-500/40 bg-purple-500/15 px-3 py-0.5 text-sm font-bold text-purple-200">
                      {result.equilibrium_score}%
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">Primary Philosophical Fingerprint</div>
                  <div className="mt-1 text-base font-bold text-white">{result.top_school.name}</div>
                  <div className="text-[11px] text-purple-300">{result.top_school.tradition}</div>
                  <p className="mt-1.5 text-xs text-slate-300">{result.top_school.summary}</p>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Global School Alignment</div>
                  {result.schools.map((s) => (
                    <div key={s.id} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-medium text-slate-200">{s.name}</span>
                        <span className="font-mono text-slate-300">{s.alignment_pct}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div className="h-full rounded-full transition-all" style={{ width: `${s.alignment_pct}%`, backgroundColor: s.accent }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                    {result.tensions.length > 0 ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                    <span>Detected Intuition Tensions ({result.tension_count})</span>
                  </div>
                  {onAskTutor && (
                    <button
                      type="button"
                      onClick={() =>
                        onAskTutor(
                          "Reflective Equilibrium Critique",
                          `Challenge my thought experiment profile (${result.top_school.name}, equilibrium ${result.equilibrium_score}%, ${result.tension_count} tension(s): ${result.tensions.map((t) => t.title).join("; ") || "none"}). Push me with one Socratic counterexample!`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-purple-500/35 bg-purple-500/10 px-2.5 py-1 text-[11px] font-semibold text-purple-200 hover:bg-purple-500/20"
                    >
                      <Sparkles className="h-3 w-3" /> Grill Me in Tutor
                    </button>
                  )}
                </div>

                {result.tensions.length === 0 ? (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-100">
                    Zero structural contradictions flagged! Your answers sit in narrow Reflective Equilibrium—now inspect the East–West trade-offs your school commits to.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {result.tensions.map((ten) => (
                      <div key={ten.id} className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2 font-bold text-amber-200">
                          <span>{ten.title}</span>
                          <span className="text-[10px] uppercase text-amber-300/80">{ten.severity}</span>
                        </div>
                        <p className="text-slate-200">{ten.explanation}</p>
                        <div className="text-[11px] text-emerald-300">
                          <strong>Possible Fix:</strong> {ten.reconciliation}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">
                  <strong className="text-purple-200">East–West Bridge:</strong> {result.east_west_bridge}
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
