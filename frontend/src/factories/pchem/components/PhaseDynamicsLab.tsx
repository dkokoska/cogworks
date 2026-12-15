import { useCallback, useEffect, useState } from "react";
import { GitMerge, Zap } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { IntuitionCallout } from "../../../core/LearningModeContext";
import type { PchemPhaseDynamicsResult } from "../../../core/types";

const PHASE_PRESETS = [
  { id: "eutectic_sn_pb", label: "Eutectic Solder (Sn / Pb)", tMin: 410, tMax: 620, defT: 490 },
  { id: "pos_azeotrope_etoh_h2o", label: "Azeotrope (Water / Ethanol)", tMin: 340, tMax: 385, defT: 358 },
  { id: "ideal_raoult", label: "Ideal Raoult (Benzene / Toluene)", tMin: 340, tMax: 400, defT: 368 },
];

export function PhaseDynamicsLab({
  initialMode = "phase",
  initialSystemId = "eutectic_sn_pb",
}: {
  initialMode?: "phase" | "marcus";
  initialSystemId?: string;
}) {
  const [mode, setMode] = useState<"phase" | "marcus">(initialMode);
  const [systemId, setSystemId] = useState(initialSystemId);
  const [xB, setXB] = useState(0.65);
  const [tempK, setTempK] = useState(490);
  const [dg0Ev, setDg0Ev] = useState(-0.8);
  const [lambdaEv, setLambdaEv] = useState(1.0);
  const [result, setResult] = useState<PchemPhaseDynamicsResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setSystemId(initialSystemId);
    const p = PHASE_PRESETS.find((x) => x.id === initialSystemId);
    if (p) setTempK(p.defT);
  }, [initialSystemId]);

  const activePreset = PHASE_PRESETS.find((p) => p.id === systemId) || PHASE_PRESETS[0];

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzePchemPhaseDynamics({
      mode,
      system_id: systemId,
      x_b: xB,
      temp_k: tempK,
      dg0_ev: dg0Ev,
      lambda_ev: lambdaEv,
    });
    setResult(res);
  }, [mode, systemId, xB, tempK, dg0Ev, lambdaEv]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("phase")}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            mode === "phase" ? "bg-cyan-500 text-slate-950" : "border border-slate-800 bg-slate-900 text-slate-300"
          }`}
        >
          <GitMerge className="h-3.5 w-3.5" />
          Binary T-x Phase &amp; Lever Rule
        </button>
        <button
          type="button"
          onClick={() => setMode("marcus")}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            mode === "marcus" ? "bg-emerald-500 text-slate-950" : "border border-slate-800 bg-slate-900 text-slate-300"
          }`}
        >
          <Zap className="h-3.5 w-3.5" />
          Marcus Electron Transfer
        </button>
      </div>

      {mode === "phase" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
            <div className="flex flex-wrap gap-1.5">
              {PHASE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSystemId(p.id);
                    setTempK(p.defT);
                  }}
                  className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    systemId === p.id
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                      : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Bulk Mole Fraction x_B</span>
                <span className="font-mono font-bold text-cyan-300">{xB.toFixed(2)}</span>
              </div>
              <input type="range" min={0.05} max={0.95} step={0.02} value={xB} onChange={(e) => setXB(Number(e.target.value))} className="w-full accent-cyan-400" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Temperature T</span>
                <span className="font-mono font-bold text-amber-300">{tempK} K</span>
              </div>
              <input type="range" min={activePreset.tMin} max={activePreset.tMax} step={2} value={tempK} onChange={(e) => setTempK(Number(e.target.value))} className="w-full accent-amber-400" />
            </div>

            {result?.mode === "phase" && (
              <IntuitionCallout title={result.region || "Phase Regime"}>
                {result.intuition}
              </IntuitionCallout>
            )}
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
            {result?.mode === "phase" && (
              <>
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">{result.left_phase} Share</div>
                    <div className="font-mono text-base font-bold text-cyan-300">{result.frac_left_pct}%</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Tie-Line Span</div>
                    <div className="font-mono text-sm font-bold text-white">
                      {result.tie_line_left} ↔ {result.tie_line_right}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">{result.right_phase} Share</div>
                    <div className="font-mono text-base font-bold text-amber-300">{result.frac_right_pct}%</div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{result.system_name}</span>
                    <span className="font-mono text-cyan-300">Bulk (x={result.x_b}, T={result.temp_k} K)</span>
                  </div>
                  <svg viewBox="0 0 420 190" className="w-full h-48">
                    <line x1={42} y1={16} x2={42} y2={162} stroke="#475569" strokeWidth={1.2} />
                    <line x1={42} y1={162} x2={398} y2={162} stroke="#475569" strokeWidth={1.2} />
                    {result.curves && result.curves.length > 1 && (() => {
                      const tMin = result.t_min || 340;
                      const tMax = result.t_max || 620;
                      const px = (x: number) => 42 + x * 356;
                      const py = (t: number) => 162 - ((t - tMin) / Math.max(10, tMax - tMin)) * 136;
                      const dUp = result.curves.map((c, i) => `${i === 0 ? "M" : "L"} ${px(c.x).toFixed(1)} ${py(c.upper).toFixed(1)}`).join(" ");
                      const dLow = result.curves.map((c, i) => `${i === 0 ? "M" : "L"} ${px(c.x).toFixed(1)} ${py(c.lower).toFixed(1)}`).join(" ");
                      return (
                        <>
                          <path d={dUp} fill="none" stroke="#38bdf8" strokeWidth={2.5} />
                          <path d={dLow} fill="none" stroke="#fbbf24" strokeWidth={2.2} strokeDasharray="4 3" />
                          <line
                            x1={px(result.tie_line_left || 0)}
                            y1={py(result.temp_k || tMin)}
                            x2={px(result.tie_line_right || 1)}
                            y2={py(result.temp_k || tMin)}
                            stroke="#34d399"
                            strokeWidth={2}
                          />
                          <circle
                            cx={px(result.x_b || 0.5)}
                            cy={py(result.temp_k || tMin)}
                            r={5.5}
                            fill="#f43f5e"
                            stroke="#0f172a"
                            strokeWidth={1.5}
                          />
                          <text x={42} y={178} fill="#94a3b8" fontSize={9}>x_B = 0</text>
                          <text x={398} y={178} textAnchor="end" fill="#94a3b8" fontSize={9}>x_B = 1</text>
                        </>
                      );
                    })()}
                  </svg>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Driving Force ΔG° (eV)</span>
                <span className="font-mono font-bold text-emerald-300">{dg0Ev.toFixed(2)} eV</span>
              </div>
              <input type="range" min={-2.4} max={0.3} step={0.1} value={dg0Ev} onChange={(e) => setDg0Ev(Number(e.target.value))} className="w-full accent-emerald-400" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Reorganization Energy λ (eV)</span>
                <span className="font-mono font-bold text-cyan-300">{lambdaEv.toFixed(2)} eV</span>
              </div>
              <input type="range" min={0.4} max={2.0} step={0.1} value={lambdaEv} onChange={(e) => setLambdaEv(Number(e.target.value))} className="w-full accent-cyan-400" />
            </div>

            {result?.mode === "marcus" && (
              <IntuitionCallout title={result.regime || "Marcus Electron Transfer"}>
                {result.intuition}
              </IntuitionCallout>
            )}
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
            {result?.mode === "marcus" && (
              <>
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Barrier ΔG‡</div>
                    <div className="font-mono text-base font-bold text-amber-300">{result.dg_act_ev} eV</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Rel. log₁₀ k_ET</div>
                    <div className="font-mono text-base font-bold text-emerald-300">{result.rel_log10_k}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] uppercase text-slate-500">Regime</div>
                    <div className="text-xs font-bold text-white mt-0.5">{result.regime}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="mb-1 text-[11px] text-slate-400">Diabatic Parabolas G_R(q) &amp; G_P(q)</div>
                    <svg viewBox="0 0 260 165" className="w-full h-40">
                      {result.parabolas && result.parabolas.length > 1 && (() => {
                        const px = (q: number) => 24 + ((q + 0.4) / 1.8) * 212;
                        const py = (g: number) => 120 - (g / 3.0) * 85;
                        const dR = result.parabolas.map((p, i) => `${i === 0 ? "M" : "L"} ${px(p.q).toFixed(1)} ${py(Math.max(-2.4, Math.min(2.6, p.g_react))).toFixed(1)}`).join(" ");
                        const dP = result.parabolas.map((p, i) => `${i === 0 ? "M" : "L"} ${px(p.q).toFixed(1)} ${py(Math.max(-2.4, Math.min(2.6, p.g_prod))).toFixed(1)}`).join(" ");
                        return (
                          <>
                            <path d={dR} fill="none" stroke="#38bdf8" strokeWidth={2.2} />
                            <path d={dP} fill="none" stroke="#34d399" strokeWidth={2.2} />
                            <circle cx={px(result.q_star || 0.5)} cy={py(result.dg_act_ev || 0)} r={4.5} fill="#fbbf24" />
                          </>
                        );
                      })()}
                    </svg>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="mb-1 text-[11px] text-slate-400">Marcus Bell Curve (Inverted Past λ)</div>
                    <svg viewBox="0 0 260 165" className="w-full h-40">
                      {result.marcus_rate_curve && result.marcus_rate_curve.length > 1 && (() => {
                        const px = (x: number) => 24 + ((x + 0.2) / 2.6) * 212;
                        const py = (y: number) => 22 + ((-y) / 18.0) * 124;
                        const dBell = result.marcus_rate_curve.map((pt, i) => `${i === 0 ? "M" : "L"} ${px(pt.neg_dg0).toFixed(1)} ${py(pt.log10_k_rel).toFixed(1)}`).join(" ");
                        const curX = px(-(result.dg0_ev || -0.8));
                        const curY = py(Math.max(-18, Math.min(0, result.rel_log10_k || 0)));
                        return (
                          <>
                            <line x1={px(result.lambda_ev || 1)} y1={18} x2={px(result.lambda_ev || 1)} y2={150} stroke="#64748b" strokeDasharray="3 3" />
                            <path d={dBell} fill="none" stroke="#a855f7" strokeWidth={2.4} />
                            <circle cx={curX} cy={curY} r={4.5} fill="#f43f5e" />
                          </>
                        );
                      })()}
                    </svg>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
