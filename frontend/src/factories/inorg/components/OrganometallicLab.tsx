import { useCallback, useEffect, useState } from "react";
import { Calculator, RefreshCw } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { IntuitionCallout } from "../../../core/LearningModeContext";
import type { InorgOrganometResult } from "../../../core/types";

const PRESETS = [
  { id: "wilkinson", label: "Wilkinson RhCl(PPh₃)₃" },
  { id: "ferrocene", label: "Ferrocene Fe(Cp)₂" },
  { id: "cr_co6", label: "Cr(CO)₆" },
  { id: "fe_co5", label: "Fe(CO)₅" },
  { id: "vaska", label: "Vaska's IrCl(CO)(PPh₃)₂" },
  { id: "pd_pph3_4", label: "Pd(PPh₃)₄" },
  { id: "ticl4", label: "TiCl₄ (d⁰)" },
  { id: "custom", label: "Custom Complex" },
];

const CYCLES = [
  { id: "suzuki", label: "Suzuki-Miyaura (Pd)" },
  { id: "wilkinson", label: "Wilkinson Hydrogenation (Rh)" },
  { id: "grubbs", label: "Grubbs Olefin Metathesis (Ru)" },
  { id: "monsanto", label: "Monsanto Acetic Acid (Rh/I)" },
];

export function OrganometallicLab({
  initialMode = "count",
  initialPreset = "wilkinson",
  initialCycleId = "suzuki",
}: {
  initialMode?: "count" | "cycle";
  initialPreset?: string;
  initialCycleId?: string;
}) {
  const [mode, setMode] = useState<"count" | "cycle">(initialMode);
  const [presetId, setPresetId] = useState(initialPreset);
  const [metalGroup, setMetalGroup] = useState(9);
  const [oxState, setOxState] = useState(1);
  const [lCount, setLCount] = useState(3);
  const [xCount, setXCount] = useState(1);
  const [cpCount, setCpCount] = useState(0);
  const [cycleId, setCycleId] = useState(initialCycleId);
  const [stepIndex, setStepIndex] = useState(0);
  const [result, setResult] = useState<InorgOrganometResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setPresetId(initialPreset);
  }, [initialPreset]);

  useEffect(() => {
    setCycleId(initialCycleId);
    setStepIndex(0);
  }, [initialCycleId]);

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzeInorgOrganometallic({
      mode,
      preset_id: presetId,
      metal_group: metalGroup,
      oxidation_state: oxState,
      l_ligands: lCount,
      x_ligands: xCount,
      cp_ligands: cpCount,
      cycle_id: cycleId,
      step_index: stepIndex,
    });
    setResult(res);
  }, [mode, presetId, metalGroup, oxState, lCount, xCount, cpCount, cycleId, stepIndex]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("count")}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            mode === "count" ? "bg-emerald-500 text-slate-950" : "border border-slate-800 bg-slate-900 text-slate-300"
          }`}
        >
          <Calculator className="h-3.5 w-3.5" />
          18-Electron Counter &amp; Backbonding
        </button>
        <button
          type="button"
          onClick={() => setMode("cycle")}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            mode === "cycle" ? "bg-cyan-500 text-slate-950" : "border border-slate-800 bg-slate-900 text-slate-300"
          }`}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Catalytic Cycle Stepper
        </button>
      </div>

      {mode === "count" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPresetId(p.id)}
                  className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    presetId === p.id
                      ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                      : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {presetId === "custom" && (
              <div className="space-y-2.5 border-t border-slate-800 pt-3 text-xs">
                <div>
                  <div className="flex justify-between"><span>Metal Group (3–12)</span><span className="font-mono text-emerald-300">{metalGroup}</span></div>
                  <input type="range" min={3} max={12} step={1} value={metalGroup} onChange={(e) => setMetalGroup(Number(e.target.value))} className="w-full accent-emerald-400" />
                </div>
                <div>
                  <div className="flex justify-between"><span>Formal Ox State</span><span className="font-mono text-cyan-300">{oxState >= 0 ? `+${oxState}` : oxState}</span></div>
                  <input type="range" min={-2} max={6} step={1} value={oxState} onChange={(e) => setOxState(Number(e.target.value))} className="w-full accent-cyan-400" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <div className="text-[10px] text-slate-400">L (2e⁻): {lCount}</div>
                    <input type="range" min={0} max={6} step={1} value={lCount} onChange={(e) => setLCount(Number(e.target.value))} className="w-full accent-amber-400" />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">X⁻ (2e⁻): {xCount}</div>
                    <input type="range" min={0} max={6} step={1} value={xCount} onChange={(e) => setXCount(Number(e.target.value))} className="w-full accent-amber-400" />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">η⁵-Cp⁻ (6e⁻): {cpCount}</div>
                    <input type="range" min={0} max={2} step={1} value={cpCount} onChange={(e) => setCpCount(Number(e.target.value))} className="w-full accent-amber-400" />
                  </div>
                </div>
              </div>
            )}

            {result?.mode === "count" && (
              <IntuitionCallout title={result.complex_name || "Organometallic Analysis"}>
                {result.intuition}
              </IntuitionCallout>
            )}
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
            {result?.mode === "count" && (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-center">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Total Valence e⁻</div>
                    <div className="font-mono text-2xl font-extrabold text-emerald-300">{result.total_ve} e⁻</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Metal d-Count</div>
                    <div className="font-mono text-lg font-bold text-cyan-300">d^{result.d_count}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Oxidation State</div>
                    <div className="font-mono text-lg font-bold text-amber-300">
                      {Number(result.oxidation_state) >= 0 ? `+${result.oxidation_state}` : result.oxidation_state}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Ligands (L · X · Cp)</div>
                    <div className="font-mono text-sm font-bold text-white mt-1">
                      {result.l_ligands} · {result.x_ligands} · {result.cp_ligands}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
                  <div className="font-bold text-white">{result.stability_class}</div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all ${
                        result.total_ve === 18
                          ? "bg-emerald-400"
                          : result.total_ve === 16 || result.total_ve === 14
                          ? "bg-cyan-400"
                          : "bg-amber-400"
                      }`}
                      style={{ width: `${Math.min(100, ((result.total_ve || 0) / 20) * 100)}%` }}
                    />
                  </div>
                  <div className="text-slate-300">{result.co_ir_shift_note}</div>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
            <div className="flex flex-wrap gap-1.5">
              {CYCLES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCycleId(c.id);
                    setStepIndex(0);
                  }}
                  className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    cycleId === c.id
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                      : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {result?.mode === "cycle" && result.steps && (
              <div className="space-y-2">
                {result.steps.map((st, idx) => (
                  <button
                    key={st.step_num}
                    type="button"
                    onClick={() => setStepIndex(idx)}
                    className={`w-full rounded-xl border p-3 text-left text-xs transition ${
                      idx === (result.step_index ?? 0)
                        ? "border-cyan-400 bg-cyan-500/15"
                        : "border-slate-800 bg-slate-950 hover:border-slate-600"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white">
                        Step {st.step_num}. {st.title}
                      </span>
                      <span className="font-mono text-[10px] text-cyan-300">{st.ve_count}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
            {result?.mode === "cycle" && result.active_step && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                      {result.cycle_name}
                    </div>
                    <h3 className="text-base font-bold text-white mt-0.5">
                      Step {result.active_step.step_num}: {result.active_step.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStepIndex((prev) => (prev + 1) % Math.max(1, result.total_steps || 1))}
                    className="min-h-[36px] rounded-xl bg-cyan-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
                  >
                    Advance Step →
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Species</div>
                    <div className="font-mono text-xs font-bold text-white mt-0.5">{result.active_step.species}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Oxidation / d^n</div>
                    <div className="font-mono text-xs font-bold text-amber-300 mt-0.5">{result.active_step.oxidation_state}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Electron Count</div>
                    <div className="font-mono text-xs font-bold text-emerald-300 mt-0.5">{result.active_step.ve_count}</div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs">
                  <div className="font-bold text-cyan-300">{result.active_step.elementary_step}</div>
                  <p className="text-sm leading-relaxed text-slate-200">{result.active_step.explanation}</p>
                </div>

                <IntuitionCallout title="Qual Exam / Committee Trap">
                  {result.active_step.qual_trap}
                </IntuitionCallout>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
