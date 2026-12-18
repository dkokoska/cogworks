import { useEffect, useMemo, useRef, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { NetworksCurriculum, NetworksIsingPageRankResult } from "../../../core/types";
import { computePageRankPower, stepIsingLattice } from "../networksMath";

export function IsingPageRankLab({
  presets,
  initialPreset,
}: {
  presets: NetworksCurriculum["ising_pagerank_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "ising_critical_tc");
  const [mode, setMode] = useState<"ising" | "pagerank">(matched?.mode || "ising");
  const [temperature, setTemperature] = useState(matched?.temperature ?? 2.27);
  const [damping, setDamping] = useState(matched?.damping ?? 0.85);
  const [hubBoost, setHubBoost] = useState(matched?.hub_boost ?? false);
  const [liveMag, setLiveMag] = useState(0);
  const [backendEval, setBackendEval] = useState<NetworksIsingPageRankResult | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const L = 24;
  const spinsRef = useRef<Int8Array>(new Int8Array(L * L).fill(1));

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setMode(p.mode);
    setTemperature(p.temperature);
    setDamping(p.damping);
    setHubBoost(p.hub_boost);
    spinsRef.current = new Int8Array(L * L).fill(1);
  }, [initialPreset, presets]);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setMode(p.mode);
    setTemperature(p.temperature);
    setDamping(p.damping);
    setHubBoost(p.hub_boost);
    spinsRef.current = new Int8Array(L * L).fill(1);
  };

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateNetworksIsingPageRank({
        mode,
        temperature,
        damping,
        hub_boost: hubBoost,
        seed: 9,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, temperature, damping, hubBoost]);

  useEffect(() => {
    if (mode !== "ising") return;
    let raf = 0;
    let seed = 1337;
    const rng = () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const draw = () => {
      const m = stepIsingLattice(spinsRef.current, L, temperature, rng);
      setLiveMag(m);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const cell = canvas.width / L;
          for (let r = 0; r < L; r++) {
            for (let c = 0; c < L; c++) {
              ctx.fillStyle = spinsRef.current[r * L + c] > 0 ? "#38bdf8" : "#0f172a";
              ctx.fillRect(c * cell, r * cell, cell, cell);
            }
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [mode, temperature]);

  const localPr = useMemo(() => computePageRankPower(damping, hubBoost), [damping, hubBoost]);
  const prRanks = backendEval?.mode === "pagerank" && backendEval.ranks.length
    ? backendEval.ranks
    : localPr.labels.map((label, i) => ({ id: i, label, score: localPr.scores[i] }));
  const currentPreset = presets.find((p) => p.id === presetId);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
            Play Lab 4 · 2D Ising Spin Criticality &amp; Spectral PageRank
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Watch ferromagnetic spin fractals melt across Onsager's exact Tc = 2.269, or inspect Markov surfer PageRank authority.
          </p>
        </div>
        <div className="rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200">
          {mode === "ising"
            ? `Live |M| = ${liveMag.toFixed(2)} (Tc = 2.27)`
            : `Top Authority: ${backendEval?.top_node || prRanks[0]?.label}`}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p.id)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              presetId === p.id
                ? "border-sky-400/60 bg-sky-500/20 text-sky-200"
                : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-3 space-y-2">
          {mode === "ising" ? (
            <canvas
              ref={canvasRef}
              width={288}
              height={288}
              className="mx-auto block w-72 h-72 rounded-xl border border-slate-800"
            />
          ) : (
            <div className="space-y-2 p-2">
              {prRanks.map((node) => (
                <div key={node.id} className="flex items-center gap-2 text-xs">
                  <div className="w-24 truncate font-medium text-slate-200">{node.label}</div>
                  <div className="flex-1 h-4 rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-all"
                      style={{ width: `${Math.min(100, node.score * 320)}%` }}
                    />
                  </div>
                  <div className="w-12 text-right font-mono text-sky-300">{(node.score * 100).toFixed(1)}%</div>
                </div>
              ))}
            </div>
          )}
          <div className="text-xs text-slate-300">{backendEval?.summary}</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex gap-2">
            {(["ising", "pagerank"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold ${
                  mode === m ? "border-sky-400/50 bg-sky-500/20 text-sky-200" : "border-slate-800 bg-slate-950/60 text-slate-400"
                }`}
              >
                {m === "ising" ? "2D Ising Spins" : "Spectral PageRank"}
              </button>
            ))}
          </div>

          {mode === "ising" ? (
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Thermal Temperature (T) · Tc = 2.269</span>
                <span className="font-mono text-sky-300">{temperature.toFixed(2)}</span>
              </div>
              <input type="range" min={0.6} max={4.5} step={0.05} value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} className="w-full accent-sky-400" />
            </label>
          ) : (
            <>
              <label className="block space-y-1 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Random-Surfer Damping (α)</span>
                  <span className="font-mono text-sky-300">{damping.toFixed(2)}</span>
                </div>
                <input type="range" min={0.2} max={0.95} step={0.05} value={damping} onChange={(e) => setDamping(Number(e.target.value))} className="w-full accent-sky-400" />
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input type="checkbox" checked={hubBoost} onChange={(e) => setHubBoost(e.target.checked)} className="accent-sky-400" />
                Add Citation Boost Links Into ML Papers
              </label>
            </>
          )}

          {currentPreset && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] text-slate-300">
              {currentPreset.note}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">{mode === "ising" ? "Phase Regime" : "Spectral Gap"}</div>
              <div className="text-xs font-bold text-sky-300">
                {mode === "ising" ? backendEval?.phase || "critical" : `1 − α = ${(1 - damping).toFixed(2)}`}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">{mode === "ising" ? "Energy/Spin" : "Equilibrium |M|/Σπ"}</div>
              <div className="text-sm font-bold text-emerald-300">
                {mode === "ising" ? (backendEval?.energy_per_spin ?? -1.4).toFixed(2) : "1.000"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
