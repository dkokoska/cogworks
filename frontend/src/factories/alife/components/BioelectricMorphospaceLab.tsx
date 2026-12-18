import React, { useCallback, useEffect, useState } from "react";
import { RotateCcw, Scissors, Sparkles, Zap } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { AlifeBioelectricResult, AlifeCurriculum } from "../../../core/types";

interface BioelectricMorphospaceLabProps {
  presets: AlifeCurriculum["bioelectric_presets"];
  initialPreset?: string;
}

function vMemToColor(v: number): string {
  // -20 mV (depolarized head) -> warm coral/amber; -44 mV trunk -> violet/slate; -68 mV tail -> cool cyan/blue
  const t = Math.max(0, Math.min(1, (v + 68) / 48));
  if (t > 0.65) return "#f59e0b";
  if (t > 0.45) return "#a78bfa";
  return "#0ea5e9";
}

export function BioelectricMorphospaceLab({
  presets,
  initialPreset = "wild_type",
}: BioelectricMorphospaceLabProps) {
  const [presetId, setPresetId] = useState<string>(initialPreset);
  const [cutPos, setCutPos] = useState<number>(0.5);
  const [gapPct, setGapPct] = useState<number>(100);
  const [tailDepol, setTailDepol] = useState<boolean>(false);
  const [secondCut, setSecondCut] = useState<boolean>(false);
  const [previousTwoHeaded, setPreviousTwoHeaded] = useState<boolean>(false);
  const [cutGeneration, setCutGeneration] = useState<number>(1);
  const [result, setResult] = useState<AlifeBioelectricResult | null>(null);

  const applyPreset = useCallback(
    (id: string) => {
      const p = presets.find((x) => x.id === id);
      setPresetId(id);
      if (p) {
        setCutPos(p.cut_position);
        setGapPct(p.gap_junction_pct);
        setTailDepol(p.tail_depolarize);
        setSecondCut(p.second_cut);
        setPreviousTwoHeaded(p.second_cut);
        setCutGeneration(p.second_cut ? 2 : 1);
      }
    },
    [presets]
  );

  useEffect(() => {
    if (initialPreset) applyPreset(initialPreset);
  }, [initialPreset, applyPreset]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateAlifeBioelectric({
        cut_position: cutPos,
        gap_junction_pct: gapPct,
        tail_depolarize: tailDepol,
        second_cut: secondCut,
        previous_two_headed: previousTwoHeaded,
      })
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [cutPos, gapPct, tailDepol, secondCut, previousTwoHeaded]);

  const isTwoHeaded = result?.anatomy === "two_headed_planarian";

  const handleCutAgainDrugFree = () => {
    const lockedTwoHead = Boolean(isTwoHeaded);
    setGapPct(100);
    setTailDepol(false);
    setSecondCut(lockedTwoHead);
    setPreviousTwoHeaded(lockedTwoHead);
    setCutGeneration((g) => g + 1);
    setPresetId(lockedTwoHead ? "second_cut_memory" : "wild_type");
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-violet-400">
            Bioelectric Morphospace &amp; Planarian Polarity Memory
          </div>
          <h2 className="text-base font-bold text-white">
            Rewrite Target Anatomy via Gap Junctions &amp; V_mem — Zero DNA Edits
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-slate-300">
            DNA Edits: <strong className="text-emerald-300">0%</strong>
          </span>
          <span className="rounded-lg border border-violet-500/35 bg-violet-500/15 px-2.5 py-1 text-violet-200">
            Cut #{cutGeneration} · Heads: <strong>{result?.head_count ?? 1}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Interactive 18-Segment Planarian V_mem Visualizer */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Anterior Pole ({result?.segments[0]?.v_mem_mv ?? -20} mV)</span>
              <span className="font-mono text-violet-300">
                Gap Coupling: {Math.round(gapPct)}%
              </span>
              <span>Posterior Pole ({result?.segments[17]?.v_mem_mv ?? -68} mV)</span>
            </div>

            <svg viewBox="0 0 600 175" className="w-full h-44">
              {/* Amputation Cut Line */}
              <line
                x1={60 + cutPos * 480}
                y1="14"
                x2={60 + cutPos * 480}
                y2="155"
                stroke="#f43f5e"
                strokeDasharray="5 4"
                strokeWidth="2"
              />
              <text x={55 + cutPos * 480} y="168" fill="#fb7185" fontSize="11" textAnchor="middle">
                Amputation ({Math.round(cutPos * 100)}%)
              </text>

              {/* Gap-junction bridges & 18 tissue segments */}
              {(result?.segments || []).map((seg, idx) => {
                const cx = 75 + idx * 26.5;
                const fill = vMemToColor(seg.v_mem_mv);
                const radius = idx === 0 || idx === 17 ? 17 : idx < 3 || idx > 14 ? 15 : 13;
                const hasRightEye = idx === 0 || (isTwoHeaded && idx === 17);
                return (
                  <g key={seg.index}>
                    {idx < 17 && (
                      <line
                        x1={cx}
                        y1="82"
                        x2={cx + 26.5}
                        y2="82"
                        stroke={gapPct >= 35 ? "#a78bfa" : "#475569"}
                        strokeWidth={Math.max(1, (gapPct / 100) * 5)}
                        strokeDasharray={gapPct < 35 ? "2 3" : undefined}
                        opacity={0.75}
                      />
                    )}
                    <circle
                      cx={cx}
                      cy="82"
                      r={radius}
                      fill={fill}
                      fillOpacity={0.85}
                      stroke="#0f172a"
                      strokeWidth="2"
                    />
                    {hasRightEye && (
                      <>
                        <circle cx={idx === 0 ? cx - 4 : cx + 4} cy="77" r="3" fill="#090d16" />
                        <circle cx={idx === 0 ? cx - 4 : cx + 4} cy="87" r="3" fill="#090d16" />
                      </>
                    )}
                    <text x={cx} y="118" fill="#94a3b8" fontSize="9" textAnchor="middle">
                      {Math.round(seg.v_mem_mv)}
                    </text>
                  </g>
                );
              })}
              <text x="75" y="42" fill="#fbbf24" fontSize="11" fontWeight="bold" textAnchor="middle">
                HEAD
              </text>
              <text
                x="525"
                y="42"
                fill={isTwoHeaded ? "#fbbf24" : "#38bdf8"}
                fontSize="11"
                fontWeight="bold"
                textAnchor="middle"
              >
                {isTwoHeaded ? "HEAD #2!" : "TAIL"}
              </text>
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Depolarized (Head ≥ −32 mV)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-400" /> Intermediate Trunk
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500" /> Hyperpolarized (Tail ≤ −56 mV)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleCutAgainDrugFree}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-violet-500/45 bg-violet-500/20 px-4 py-2 text-xs font-semibold text-violet-100 hover:bg-violet-500/30"
            >
              <Scissors className="h-3.5 w-3.5" />
              Cut Regenerated Worm Again (Plain Water Test)
            </button>
            <button
              type="button"
              onClick={() => applyPreset("wild_type")}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Wild-Type
            </button>
          </div>

          {result && (
            <div
              className={`rounded-2xl border p-4 space-y-1.5 text-xs ${
                isTwoHeaded
                  ? "border-amber-500/35 bg-amber-500/10"
                  : "border-violet-500/30 bg-violet-500/10"
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-white">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                {result.headline}
              </div>
              <p className="text-slate-200 leading-relaxed">{result.explanation}</p>
            </div>
          )}
        </div>

        {/* Right: Experimental Controls & Presets */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-violet-300">
              Perturbation Controls
            </div>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">Gap-Junction Conductance (Octanol Block)</span>
                <span className="font-mono text-violet-300">{Math.round(gapPct)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={2}
                value={gapPct}
                onChange={(e) => {
                  setGapPct(Number(e.target.value));
                  setSecondCut(false);
                  setPreviousTwoHeaded(false);
                  setPresetId("custom");
                }}
                className="w-full accent-violet-400"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">Amputation Cut Position</span>
                <span className="font-mono text-rose-300">{Math.round(cutPos * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={0.8}
                step={0.05}
                value={cutPos}
                onChange={(e) => setCutPos(Number(e.target.value))}
                className="w-full accent-rose-400"
              />
            </label>

            <button
              type="button"
              onClick={() => {
                setTailDepol((v) => !v);
                setSecondCut(false);
                setPreviousTwoHeaded(false);
                setPresetId("custom");
              }}
              className={`min-h-[42px] w-full flex items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                tailDepol
                  ? "border-amber-500/50 bg-amber-500/20 text-amber-100"
                  : "border-slate-700 bg-slate-950 text-slate-300 hover:text-white"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Zap className="h-3.5 w-3.5 text-amber-300" />
                Posterior Ionophore Depolarization (−22 mV)
              </span>
              <span>{tailDepol ? "ON" : "OFF"}</span>
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Levin Lab Experimental Presets
            </div>
            <div className="space-y-2">
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className={`min-h-[42px] w-full rounded-xl border px-3 py-2 text-left text-xs transition ${
                    presetId === p.id
                      ? "border-violet-500/50 bg-violet-500/15 text-white"
                      : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-600 hover:text-white"
                  }`}
                >
                  <div className="font-bold">{p.label}</div>
                  <div className="text-[11px] text-slate-400 leading-snug mt-0.5">{p.note}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
