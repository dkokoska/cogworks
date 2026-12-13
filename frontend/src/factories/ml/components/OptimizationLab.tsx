import { useEffect, useState } from "react";
import { Activity, GitBranch } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { MlBackpropResult, MlOptimizerResult } from "../../../core/types";

export function OptimizationLab({
  optimizerPreset,
  backpropPreset,
}: {
  optimizerPreset?: { surface: string; optimizer: string; lr: number };
  backpropPreset?: { activation: string; depth: number; init_scale: number; residual: boolean };
}) {
  const [surface, setSurface] = useState(optimizerPreset?.surface || "ill_conditioned_ravine");
  const [optimizer, setOptimizer] = useState(optimizerPreset?.optimizer || "adamw");
  const [lr, setLr] = useState(optimizerPreset?.lr ?? 0.2);
  const [momentum, setMomentum] = useState(0.85);
  const [optRes, setOptRes] = useState<MlOptimizerResult | null>(null);

  const [activation, setActivation] = useState(backpropPreset?.activation || "sigmoid");
  const [depth, setDepth] = useState(backpropPreset?.depth ?? 8);
  const [initScale, setInitScale] = useState(backpropPreset?.init_scale ?? 1.0);
  const [residual, setResidual] = useState(backpropPreset?.residual ?? false);
  const [bpRes, setBpRes] = useState<MlBackpropResult | null>(null);

  useEffect(() => {
    if (optimizerPreset) {
      setSurface(optimizerPreset.surface);
      setOptimizer(optimizerPreset.optimizer);
      setLr(optimizerPreset.lr);
    }
  }, [optimizerPreset]);

  useEffect(() => {
    if (backpropPreset) {
      setActivation(backpropPreset.activation);
      setDepth(backpropPreset.depth);
      setInitScale(backpropPreset.init_scale);
      setResidual(backpropPreset.residual);
    }
  }, [backpropPreset]);

  useEffect(() => {
    cogworksApi.simulateMlOptimizer({ surface, optimizer, lr, steps: 35, momentum }).then(setOptRes).catch(() => {});
  }, [surface, optimizer, lr, momentum]);

  useEffect(() => {
    cogworksApi.simulateMlBackprop({ activation, depth, init_scale: initScale, residual }).then(setBpRes).catch(() => {});
  }, [activation, depth, initScale, residual]);

  // Map [-4.5, 4.5] world coords into [20, 300] x [20, 200] SVG
  const toSvgX = (x: number) => 160 + Math.max(-135, Math.min(135, x * 30));
  const toSvgY = (y: number) => 110 - Math.max(-88, Math.min(88, y * 24));

  const pathPts = (optRes?.trajectory || [])
    .map((pt) => `${toSvgX(pt.x).toFixed(1)},${toSvgY(pt.y).toFixed(1)}`)
    .join(" ");
  const lastPt = optRes?.trajectory[optRes.trajectory.length - 1];
  const maxGrad = Math.max(1e-6, ...(bpRes?.layers.map((l) => l.grad_norm) || [1]));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Optimizer Loss Landscape Playground */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pink-300">
            <Activity className="h-4 w-4" />
            <span>2D Loss Landscape &amp; Optimizer Trajectory</span>
          </div>
          {optRes && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                optRes.diverged
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
              }`}
            >
              {optRes.diverged ? "Diverged!" : `Loss: ${optRes.final_loss.toFixed(3)}`}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <select value={surface} onChange={(e) => setSurface(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
            <option value="ill_conditioned_ravine">Ill-Conditioned Ravine</option>
            <option value="convex_bowl">Convex Isotropic Bowl</option>
            <option value="saddle_point">Saddle Point Escape</option>
          </select>
          <select value={optimizer} onChange={(e) => setOptimizer(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
            <option value="sgd">Vanilla SGD</option>
            <option value="momentum">SGD + Momentum</option>
            <option value="adamw">AdamW (Adaptive + WD)</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="block space-y-1">
            <div className="flex justify-between text-slate-400">
              <span>Learning Rate (η)</span>
              <span className="font-mono text-pink-300">{lr.toFixed(2)}</span>
            </div>
            <input type="range" min="0.02" max="0.5" step="0.02" value={lr} onChange={(e) => setLr(Number(e.target.value))} className="w-full accent-pink-500" />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between text-slate-400">
              <span>Momentum (β₁)</span>
              <span className="font-mono text-cyan-300">{momentum.toFixed(2)}</span>
            </div>
            <input type="range" min="0" max="0.95" step="0.05" value={momentum} onChange={(e) => setMomentum(Number(e.target.value))} className="w-full accent-cyan-500" />
          </label>
        </div>

        <svg viewBox="0 0 320 220" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
          {/* Contour ellipses matching surface */}
          {[0.25, 0.5, 0.75, 1.0].map((r, i) => (
            <ellipse
              key={i}
              cx={160}
              cy={110}
              rx={surface === "ill_conditioned_ravine" ? 130 * r : 95 * r}
              ry={surface === "ill_conditioned_ravine" ? 42 * r : 76 * r}
              fill="none"
              stroke="#1e293b"
              strokeDasharray="3 3"
            />
          ))}
          <line x1={160} y1={10} x2={160} y2={210} stroke="#1e293b" />
          <line x1={10} y1={110} x2={310} y2={110} stroke="#1e293b" />
          <circle cx={160} cy={110} r={4} fill="#10b981" />
          <text x={166} y={107} fill="#6ee7b7" fontSize={9}>opt (0,0)</text>
          {pathPts && <polyline fill="none" stroke="#ec4899" strokeWidth={2.2} points={pathPts} />}
          {optRes?.trajectory[0] && <circle cx={toSvgX(optRes.trajectory[0].x)} cy={toSvgY(optRes.trajectory[0].y)} r={4} fill="#38bdf8" />}
          {lastPt && <circle cx={toSvgX(lastPt.x)} cy={toSvgY(lastPt.y)} r={4.5} fill={optRes?.diverged ? "#f43f5e" : "#f472b6"} />}
        </svg>

        {optRes && (
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">
            <span className="font-semibold text-pink-300">Intuition: </span>
            {optRes.takeaway}
          </div>
        )}
      </div>

      {/* Backprop Computation Graph Gradient Flow */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <GitBranch className="h-4 w-4" />
            <span>Backprop Layer Gradient Flow</span>
          </div>
          {bpRes && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                bpRes.status === "Healthy"
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  : bpRes.status === "Exploding"
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  : "bg-rose-500/20 text-rose-300 border-rose-500/40"
              }`}
            >
              {bpRes.status} (L1: {bpRes.early_grad_norm.toExponential(1)})
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <select value={activation} onChange={(e) => setActivation(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
            <option value="sigmoid">Sigmoid (max 0.25)</option>
            <option value="tanh">Tanh (saturating)</option>
            <option value="relu">ReLU (non-saturating)</option>
            <option value="gelu">GELU (smooth gate)</option>
          </select>
          <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 cursor-pointer">
            <input type="checkbox" checked={residual} onChange={(e) => setResidual(e.target.checked)} className="accent-emerald-500" />
            <span>Residual Skips (y = x + F(x))</span>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="block space-y-1">
            <div className="flex justify-between text-slate-400">
              <span>Network Depth</span>
              <span className="font-mono text-white">{depth} layers</span>
            </div>
            <input type="range" min="2" max="14" step="1" value={depth} onChange={(e) => setDepth(Number(e.target.value))} className="w-full accent-cyan-500" />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between text-slate-400">
              <span>Weight Init Scale</span>
              <span className="font-mono text-cyan-300">{initScale.toFixed(1)}x</span>
            </div>
            <input type="range" min="0.4" max="2.2" step="0.1" value={initScale} onChange={(e) => setInitScale(Number(e.target.value))} className="w-full accent-cyan-500" />
          </label>
        </div>

        <div className="space-y-1.5 max-h-[245px] overflow-y-auto pr-1 text-xs">
          {(bpRes?.layers || []).map((l) => {
            const pct = Math.min(100, Math.max(2, (l.grad_norm / maxGrad) * 100));
            return (
              <div key={l.layer} className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5">
                <div className="flex justify-between font-mono text-[11px] mb-1">
                  <span className="text-slate-300">Layer {l.layer}</span>
                  <span className={l.grad_norm < 0.02 ? "text-rose-400" : l.grad_norm > 12 ? "text-amber-300" : "text-emerald-300"}>
                    ‖∇‖ = {l.grad_norm < 0.001 ? l.grad_norm.toExponential(1) : l.grad_norm.toFixed(3)} · ‖h‖ = {l.activation_norm.toFixed(2)}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full ${l.grad_norm < 0.02 ? "bg-rose-500" : l.grad_norm > 12 ? "bg-amber-500" : "bg-cyan-500"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {bpRes && (
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">
            <span className="font-semibold text-cyan-300">Takeaway: </span>
            {bpRes.takeaway}
          </div>
        )}
      </div>
    </div>
  );
}
