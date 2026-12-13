import { useCallback, useEffect, useState } from "react";
import { Compass, Network, TrendingDown } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { useLearningMode } from "../../../core/LearningModeContext";
import type { PhilosophyEpistemologyResult } from "../../../core/types";

export function EpistemologyWebLab({
  initialMode,
  initialArchitecture,
  initialShockNodeId,
}: {
  initialMode?: "trilemma_web" | "science_shift";
  initialArchitecture?: string;
  initialShockNodeId?: string;
}) {
  const { learningMode } = useLearningMode();
  const [mode, setMode] = useState<"trilemma_web" | "science_shift">(initialMode || "trilemma_web");
  const [architecture, setArchitecture] = useState<string>(initialArchitecture || "coherentism");
  const [shockNodeId, setShockNodeId] = useState<string>(initialShockNodeId || "sense_data");
  const [skepticPressure, setSkepticPressure] = useState<number>(65);

  const [anomalyRate, setAnomalyRate] = useState<number>(42);
  const [paradigmInertia, setParadigmInertia] = useState<number>(65);
  const [priorConfidence, setPriorConfidence] = useState<number>(80);
  const [likelihoodRatio, setLikelihoodRatio] = useState<number>(0.45);

  const [result, setResult] = useState<PhilosophyEpistemologyResult | null>(null);

  useEffect(() => {
    if (initialMode) setMode(initialMode);
    if (initialArchitecture) setArchitecture(initialArchitecture);
    if (initialShockNodeId) setShockNodeId(initialShockNodeId);
  }, [initialMode, initialArchitecture, initialShockNodeId]);

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzePhilosophyEpistemology({
      mode,
      architecture,
      shock_node_id: shockNodeId,
      skeptic_pressure: skepticPressure,
      anomaly_rate: anomalyRate,
      paradigm_inertia: paradigmInertia,
      prior_confidence: priorConfidence,
      likelihood_ratio: likelihoodRatio,
    });
    setResult(res);
  }, [mode, architecture, shockNodeId, skepticPressure, anomalyRate, paradigmInertia, priorConfidence, likelihoodRatio]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-purple-300">Play Lab 2 · Belief-Web &amp; Scientific Epistemology</div>
            <h2 className="mt-0.5 text-lg font-bold text-white">Quinean Web, Münchhausen Trilemma &amp; Popper vs. Kuhn Shifts</h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("trilemma_web")}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                mode === "trilemma_web" ? "border-purple-400/60 bg-purple-500/20 text-white" : "border-slate-700 bg-slate-950 text-slate-300"
              }`}
            >
              <Network className="h-3.5 w-3.5" /> Web of Belief &amp; Trilemma
            </button>
            <button
              type="button"
              onClick={() => setMode("science_shift")}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                mode === "science_shift" ? "border-cyan-400/60 bg-cyan-500/20 text-white" : "border-slate-700 bg-slate-950 text-slate-300"
              }`}
            >
              <TrendingDown className="h-3.5 w-3.5" /> Popper vs. Kuhn vs. Bayes
            </button>
          </div>
        </div>
        {learningMode && (
          <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-100">
            {mode === "trilemma_web"
              ? "Click ANY belief node in the SVG graph below to target a skeptical shock there—and switch epistemic architectures to see whether the web crumbles or redistributes strain."
              : "Watch Karl Popper trigger instant refutation on the first sharp anomaly while Thomas Kuhn predicts the paradigm defends itself until cumulative anomaly strain breaks inertia."}
          </div>
        )}
      </div>

      {mode === "trilemma_web" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-5">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Epistemic Architecture</div>
              <div className="grid grid-cols-1 gap-2">
                {[
                  ["foundationalism", "Classical Foundationalism (Descartes / Locke)"],
                  ["coherentism", "Quinean Holistic Coherentism (Neurath's Boat)"],
                  ["infinitism", "Epistemic Infinitism (Endless Reason Chains)"],
                  ["pragmatism_fallibilism", "Nyāya Pramāṇa & Pragmatic Fallibilism"],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setArchitecture(id)}
                    className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${
                      architecture === id
                        ? "border-purple-400/60 bg-purple-500/20 text-white"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-200">Skeptical Shock Intensity</span>
                <span className="font-mono text-purple-300">{skepticPressure}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={skepticPressure}
                onChange={(e) => setSkepticPressure(Number(e.target.value))}
                className="w-full accent-purple-400"
              />
            </div>

            {result?.mode === "trilemma_web" && (
              <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
                <div className="font-bold text-purple-200">{result.trilemma_horn}</div>
                <div className="text-slate-300">
                  <strong>Gettier Vulnerability:</strong> {result.gettier_risk}
                </div>
                <div className="text-slate-300">
                  <strong>East–West Synthesis:</strong> {result.east_west_note}
                </div>
                <div className="flex items-center justify-between border-t border-slate-800 pt-2 text-[11px]">
                  <span className="text-slate-400">Mean Web Confidence:</span>
                  <span className="font-mono font-bold text-white">{result.mean_confidence}%</span>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-7">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200">Interactive Quinean Web of Belief (Click a Node to Shock)</span>
              <span className="text-slate-400">Shocked target: <strong className="text-rose-300">{shockNodeId}</strong></span>
            </div>
            {result?.mode === "trilemma_web" && result.nodes && (
              <svg viewBox="0 0 640 310" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
                {result.edges?.map((e) => {
                  const s = result.nodes?.find((n) => n.id === e.source);
                  const t = result.nodes?.find((n) => n.id === e.target);
                  if (!s || !t) return null;
                  return <line key={`${e.source}-${e.target}`} x1={s.x} y1={s.y} x2={t.x} y2={t.y} stroke="#334155" strokeWidth={1.6} />;
                })}
                {result.nodes.map((n) => {
                  const isShock = n.id === shockNodeId;
                  const fill = isShock ? "#fb7185" : n.after_conf >= 70 ? "#10b981" : n.after_conf >= 50 ? "#f59e0b" : "#f43f5e";
                  return (
                    <g key={n.id} className="cursor-pointer" onClick={() => setShockNodeId(n.id)}>
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={isShock ? 28 : 23}
                        fill="#0f172a"
                        stroke={fill}
                        strokeWidth={isShock ? 3 : 2}
                      />
                      <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#f8fafc" fontSize={11} fontWeight="bold">
                        {n.after_conf}%
                      </text>
                      <text x={n.x} y={n.y + 39} textAnchor="middle" fill="#cbd5e1" fontSize={10}>
                        {n.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-4">
            {[
              ["Anomaly Injection Rate", anomalyRate, setAnomalyRate, 5, 95, 1, "%"],
              ["Kuhnian Paradigm Inertia", paradigmInertia, setParadigmInertia, 10, 95, 1, "%"],
              ["Initial Bayesian Prior", priorConfidence, setPriorConfidence, 10, 95, 1, "%"],
            ].map(([label, val, setter, min, max, step, unit]) => (
              <div key={label as string} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200">{label as string}</span>
                  <span className="font-mono text-cyan-300">
                    {val as number}
                    {unit as string}
                  </span>
                </div>
                <input
                  type="range"
                  min={min as number}
                  max={max as number}
                  step={step as number}
                  value={val as number}
                  onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>
            ))}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-200">Anomaly Likelihood Ratio P(E|H)/P(E|~H)</span>
                <span className="font-mono text-cyan-300">{likelihoodRatio.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.95}
                step={0.05}
                value={likelihoodRatio}
                onChange={(e) => setLikelihoodRatio(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>

            {result?.mode === "science_shift" && (
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Popper Falsified Epoch:</span>
                  <span className="font-bold text-rose-300">{result.popper_falsified_epoch ? `Epoch ${result.popper_falsified_epoch}` : "Corroborated"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Kuhn Paradigm Shift Epoch:</span>
                  <span className="font-bold text-amber-300">{result.kuhnian_shift_epoch ? `Epoch ${result.kuhnian_shift_epoch}` : "Normal Science Holds"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Final Bayesian Posterior:</span>
                  <span className="font-bold text-cyan-300">{result.final_bayesian_pct}%</span>
                </div>
                <p className="border-t border-slate-800 pt-2 text-slate-300">{result.synthesis}</p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-8">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold text-white">
              <Compass className="h-4 w-4 text-cyan-400" />
              <span>20-Epoch Trajectory: Bayesian Posterior (Cyan) vs. Kuhnian Crisis Strain (Amber)</span>
            </div>
            {result?.mode === "science_shift" && result.epochs && (
              <svg viewBox="0 0 640 270" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
                {[25, 50, 75].map((pct) => {
                  const y = 230 - (pct / 100) * 190;
                  return (
                    <g key={pct}>
                      <line x1={48} y1={y} x2={615} y2={y} stroke="#1e293b" strokeDasharray="3 3" />
                      <text x={40} y={y + 3} textAnchor="end" fill="#64748b" fontSize={10}>
                        {pct}%
                      </text>
                    </g>
                  );
                })}
                <polyline
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth={2.5}
                  points={result.epochs
                    .map((ep, idx) => `${55 + idx * 29},${230 - (ep.bayesian_posterior_pct / 100) * 190}`)
                    .join(" ")}
                />
                <polyline
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  points={result.epochs
                    .map((ep, idx) => `${55 + idx * 29},${230 - (ep.kuhnian_crisis_pct / 100) * 190}`)
                    .join(" ")}
                />
                {result.epochs.map((ep, idx) => (
                  <text key={ep.epoch} x={55 + idx * 29} y={248} textAnchor="middle" fill="#64748b" fontSize={9}>
                    {ep.epoch}
                  </text>
                ))}
              </svg>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
