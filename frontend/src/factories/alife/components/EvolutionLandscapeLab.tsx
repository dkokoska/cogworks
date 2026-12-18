import React, { useCallback, useEffect, useRef, useState } from "react";
import { Compass, Mountain, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { AlifeCurriculum, AlifeEvolutionResult } from "../../../core/types";
import {
  computePopulationDiversity,
  createSeededRng,
  evaluateFitnessLandscape,
  spawnEvolutionPopulation,
  stepEvolutionPopulation,
  type EvoAgent,
  type SculptedPeak,
} from "../alifeMath";

interface EvolutionLandscapeLabProps {
  presets: AlifeCurriculum["evolution_presets"];
  initialPreset?: string;
}

export function EvolutionLandscapeLab({
  presets,
  initialPreset = "novelty_breakthrough",
}: EvolutionLandscapeLabProps) {
  const [presetId, setPresetId] = useState<string>(initialPreset);
  const [searchMode, setSearchMode] = useState<"objective" | "novelty" | "hybrid">("novelty");
  const [mutationRate, setMutationRate] = useState<number>(0.14);
  const [popSize, setPopSize] = useState<number>(36);
  const [selectionPressure, setSelectionPressure] = useState<number>(0.65);
  const [extraPeaks, setExtraPeaks] = useState<SculptedPeak[]>([]);
  const [running, setRunning] = useState<boolean>(true);
  const [gen, setGen] = useState<number>(0);
  const [bestFit, setBestFit] = useState<number>(0.3);
  const [diversity, setDiversity] = useState<number>(0.04);
  const [foundGlobal, setFoundGlobal] = useState<boolean>(false);
  const [history, setHistory] = useState<{ best: number; div: number }[]>([]);
  const [backendEval, setBackendEval] = useState<AlifeEvolutionResult | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const agentsRef = useRef<EvoAgent[]>(spawnEvolutionPopulation(36, [], createSeededRng(42)));
  const archiveRef = useRef<{ x: number; y: number }[]>([]);
  const rngRef = useRef<() => number>(createSeededRng(42));

  const drawLandscape = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const step = 6;

    for (let py = 0; py < h; py += step) {
      const y = 1 - py / h;
      for (let px = 0; px < w; px += step) {
        const x = px / w;
        const f = evaluateFitnessLandscape(x, y, extraPeaks);
        const norm = Math.max(0, Math.min(1, f));
        const r = Math.round(10 + norm * 38);
        const g = Math.round(18 + norm * 165);
        const b = Math.round(35 + (1 - norm) * 65 + norm * 90);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(px, py, step, step);
      }
    }

    // Mark Local Trap & True Global Summit
    const markPeak = (x: number, y: number, label: string, color: string) => {
      const cx = x * w;
      const cy = (1 - y) * h;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = "bold 10px monospace";
      ctx.fillText(label, cx - 28, cy - 16);
    };
    markPeak(0.28, 0.30, "Trap (0.62)", "#fbbf24");
    markPeak(0.80, 0.78, "Global (1.0)", "#34d399");

    // Archive trail dots
    ctx.fillStyle = "rgba(148, 163, 184, 0.32)";
    for (const ar of archiveRef.current) {
      ctx.fillRect(ar.x * w - 1, (1 - ar.y) * h - 1, 2.5, 2.5);
    }

    // Live Agents
    for (const a of agentsRef.current) {
      const cx = a.x * w;
      const cy = (1 - a.y) * h;
      ctx.fillStyle = a.fitness > 0.8 ? "#34d399" : "#f8fafc";
      ctx.beginPath();
      ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#090d16";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }, [extraPeaks]);

  const resetPopulation = useCallback(
    (nextSize = popSize) => {
      const rng = createSeededRng(42);
      rngRef.current = rng;
      const initial = spawnEvolutionPopulation(nextSize, extraPeaks, rng);
      agentsRef.current = initial;
      archiveRef.current = initial.slice(0, 6).map((a) => ({ x: a.x, y: a.y }));
      setGen(0);
      setBestFit(Math.max(...initial.map((a) => a.fitness)));
      setDiversity(computePopulationDiversity(initial));
      setFoundGlobal(false);
      setHistory([]);
      drawLandscape();
    },
    [popSize, extraPeaks, drawLandscape]
  );

  const applyPreset = useCallback(
    (id: string) => {
      const p = presets.find((x) => x.id === id);
      setPresetId(id);
      if (p) {
        setSearchMode(p.search_mode);
        setMutationRate(p.mutation_rate);
        setPopSize(p.population_size);
        setSelectionPressure(p.selection_pressure);
        resetPopulation(p.population_size);
      }
    },
    [presets, resetPopulation]
  );

  useEffect(() => {
    if (initialPreset) applyPreset(initialPreset);
  }, [initialPreset, applyPreset]);

  useEffect(() => {
    drawLandscape();
  }, [drawLandscape]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const res = stepEvolutionPopulation({
        agents: agentsRef.current,
        archive: archiveRef.current,
        searchMode,
        mutationRate,
        selectionPressure,
        extraPeaks,
        rng: rngRef.current,
      });
      agentsRef.current = res.nextAgents;
      archiveRef.current = res.nextArchive;
      setGen((g) => g + 1);
      setBestFit(res.bestFitness);
      setDiversity(res.diversity);
      if (res.discoveredGlobal) setFoundGlobal(true);
      setHistory((prev) => [...prev.slice(-39), { best: res.bestFitness, div: res.diversity }]);
      drawLandscape();
    }, 180);
    return () => window.clearInterval(id);
  }, [running, searchMode, mutationRate, selectionPressure, extraPeaks, drawLandscape]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateAlifeEvolution({
        search_mode: searchMode,
        mutation_rate: mutationRate,
        population_size: popSize,
        selection_pressure: selectionPressure,
        generations: 28,
        seed: 42,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [searchMode, mutationRate, popSize, selectionPressure]);

  const handleCanvasClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0.05, Math.min(0.95, 1 - (e.clientY - rect.top) / rect.height));
    setExtraPeaks((prev) => [...prev.slice(-6), { x, y, amplitude: 0.48, sigma: 0.11 }]);
  };

  const sparkBest = history
    .map((pt, i) => `${i === 0 ? "M" : "L"}${(i * 6.5).toFixed(1)},${(55 - pt.best * 46).toFixed(1)}`)
    .join(" ");
  const sparkDiv = history
    .map((pt, i) => `${i === 0 ? "M" : "L"}${(i * 6.5).toFixed(1)},${(55 - Math.min(1, pt.div * 2.4) * 46).toFixed(1)}`)
    .join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Open-Ended Evolution, Rugged Landscapes &amp; Novelty Search
          </div>
          <h2 className="text-base font-bold text-white">
            Escape Deceptive Fitness Traps via Behavioral Novelty &amp; MAP-Elites Hybrids
          </h2>
        </div>

        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
          {(["objective", "novelty", "hybrid"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setSearchMode(m);
                resetPopulation(popSize);
              }}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 font-semibold capitalize transition ${
                searchMode === m
                  ? "bg-amber-500/20 text-amber-100 border border-amber-500/40"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {m === "hybrid" ? "Hybrid QD" : m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-500/25"
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {running ? "Pause" : "Evolve"}
              </button>
              <button
                type="button"
                onClick={() => resetPopulation(popSize)}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Respawn
              </button>
              {extraPeaks.length > 0 && (
                <button
                  type="button"
                  onClick={() => setExtraPeaks([])}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
                >
                  <Mountain className="h-3.5 w-3.5" />
                  Clear Sculpted Ridges
                </button>
              )}
            </div>
            <div className="flex items-center gap-3 text-xs font-mono text-slate-300">
              <span>Gen: <strong className="text-amber-300">{gen}</strong></span>
              <span>Best: <strong className="text-emerald-300">{bestFit.toFixed(2)}</strong></span>
              <span>Div: <strong className="text-cyan-300">{diversity.toFixed(2)}</strong></span>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            <canvas
              ref={canvasRef}
              width={420}
              height={320}
              onPointerDown={handleCanvasClick}
              style={{ touchAction: "none" }}
              className="mx-auto block w-full max-w-[440px] aspect-[420/320] cursor-crosshair"
            />
          </div>
          <p className="text-[11px] text-slate-400">
            Tap anywhere on the terrain to sculpt a new stepping-stone peak! Notice Objective mode stalls near 0.62 while Novelty &amp; Hybrid QD cross to 1.00.
          </p>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-amber-300 inline-flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5" />
                Live Fitness &amp; Diversity
              </span>
              <span className={`font-mono text-[11px] ${foundGlobal ? "text-emerald-300" : "text-slate-400"}`}>
                {foundGlobal ? "Global Peak Found!" : "Exploring..."}
              </span>
            </div>
            <svg viewBox="0 0 260 60" className="w-full h-16 rounded-lg border border-slate-800 bg-slate-950">
              {sparkBest && <path d={sparkBest} fill="none" stroke="#34d399" strokeWidth="2" />}
              {sparkDiv && <path d={sparkDiv} fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="3 2" />}
            </svg>
            <div className="flex justify-between text-[11px] text-slate-400">
              <span className="text-emerald-300">Green: Max Fitness</span>
              <span className="text-sky-300">Dashed Blue: Behavioral Diversity</span>
            </div>

            <div className="space-y-2 text-xs pt-2">
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-300">Mutation Rate (Eigen bound ~0.34)</span>
                  <span className="font-mono text-amber-300">{mutationRate.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.03}
                  max={0.48}
                  step={0.01}
                  value={mutationRate}
                  onChange={(e) => setMutationRate(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-300">Selection Pressure</span>
                  <span className="font-mono text-slate-200">{selectionPressure.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={0.95}
                  step={0.05}
                  value={selectionPressure}
                  onChange={(e) => setSelectionPressure(Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Evolutionary Experiments
            </div>
            <div className="space-y-1.5">
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className={`min-h-[42px] w-full rounded-xl border px-3 py-2 text-left text-xs transition ${
                    presetId === p.id
                      ? "border-amber-500/50 bg-amber-500/15 text-white"
                      : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-600 hover:text-white"
                  }`}
                >
                  <div className="font-bold">{p.label}</div>
                  <div className="text-[11px] text-slate-400 leading-snug mt-0.5">{p.note}</div>
                </button>
              ))}
            </div>
          </div>

          {backendEval && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-1 text-xs">
              <div className="font-bold text-amber-200 inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                28-Generation Benchmark
              </div>
              <p className="text-slate-200 leading-relaxed">{backendEval.verdict}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
