import { useEffect, useMemo, useState } from "react";
import { Type } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { DesignCurriculum, DesignTypographyResult } from "../../../core/types";
import { evaluateTypographyGrid } from "../designMath";

export function TypographyGridLab({
  presets,
  initialPreset,
}: {
  presets: DesignCurriculum["type_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "editorial_major_third");
  const [basePx, setBasePx] = useState(matched?.base_px ?? 16);
  const [scaleRatio, setScaleRatio] = useState(matched?.scale_ratio ?? 1.25);
  const [lineHeight, setLineHeight] = useState(matched?.line_height ?? 1.55);
  const [measureCh, setMeasureCh] = useState(matched?.measure_ch ?? 64);
  const [gridUnitPx, setGridUnitPx] = useState(matched?.grid_unit_px ?? 8);
  const [backendEval, setBackendEval] = useState<DesignTypographyResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setBasePx(p.base_px);
    setScaleRatio(p.scale_ratio);
    setLineHeight(p.line_height);
    setMeasureCh(p.measure_ch);
    setGridUnitPx(p.grid_unit_px);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateDesignTypography({
        base_px: basePx,
        scale_ratio: scaleRatio,
        line_height: lineHeight,
        measure_ch: measureCh,
        grid_unit_px: gridUnitPx,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [basePx, scaleRatio, lineHeight, measureCh, gridUnitPx]);

  const localRes = useMemo(
    () =>
      evaluateTypographyGrid({
        basePx,
        scaleRatio,
        lineHeight,
        measureCh,
        gridUnitPx,
      }),
    [basePx, scaleRatio, lineHeight, measureCh, gridUnitPx]
  );

  const steps = backendEval?.steps ?? localRes.steps;
  const readability = backendEval?.readability_score ?? localRes.readability_score;
  const h1Ratio = backendEval?.h1_body_ratio ?? localRes.h1_body_ratio;
  const idealLh = backendEval?.ideal_line_height ?? localRes.ideal_line_height;
  const regime = backendEval?.regime ?? localRes.regime;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setBasePx(p.base_px);
    setScaleRatio(p.scale_ratio);
    setLineHeight(p.line_height);
    setMeasureCh(p.measure_ch);
    setGridUnitPx(p.grid_unit_px);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Play Lab 2 · Modular Typographic Scales, Bringhurst Measure &amp; Baseline Grids
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Balance geometric H1-to-Body progressions against 45–75 ch reading columns, 8px baseline snaps &amp; +2% optical overshoot!
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                presetId === p.id
                  ? "border-amber-400 bg-amber-500/20 text-amber-100"
                  : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500"
              }`}
            >
              {p.label.split(" (")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <Type className="h-4 w-4 text-amber-400" />
              Modular Scale Specimen &amp; {gridUnitPx}px Baseline Table
            </span>
            <span className="text-[11px] text-slate-400">H1 / Body = {h1Ratio}x</span>
          </div>

          <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950 p-3">
            {[...steps].reverse().map((st) => (
              <div key={st.role} className="flex items-baseline justify-between gap-2 border-b border-slate-900 pb-1 last:border-b-0">
                <div className="min-w-0 truncate">
                  <span className="inline-block w-10 text-[10px] font-mono uppercase text-amber-300">{st.role}</span>
                  <span
                    className="font-semibold text-slate-100"
                    style={{ fontSize: `${Math.min(34, st.size_px)}px`, lineHeight: 1.15 }}
                  >
                    Optical Glyph O / H
                  </span>
                </div>
                <span className="shrink-0 text-[10.5px] font-mono text-slate-400">
                  {st.size_px}px · snap {st.snapped_line_px}px · +{st.overshoot_px}px
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 space-y-1.5">
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>Live Specimen Width ({measureCh}ch) &amp; Leading ({lineHeight.toFixed(2)})</span>
              <span>Target 45–75 ch</span>
            </div>
            <div
              className="overflow-hidden rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-slate-200"
              style={{
                maxWidth: `${Math.min(100, (measureCh / 85) * 100)}%`,
                fontSize: `${Math.min(20, Math.max(12, basePx * 0.85))}px`,
                lineHeight,
              }}
            >
              Human eyes read rhythmically when line length tracks 45–75 characters per line, letting saccades jump cleanly left without losing rows.
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Typography Score</div>
              <div
                className={`mt-1 text-base font-bold ${
                  readability >= 85 ? "text-emerald-300" : readability >= 65 ? "text-amber-300" : "text-rose-300"
                }`}
              >
                {readability.toFixed(1)} / 100 ({regime.replace(/_/g, " ")})
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Ideal leading for {measureCh}ch: {idealLh.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Outline Hierarchy Spread</div>
              <div className="mt-1 text-base font-bold text-amber-200">
                H1/Body = {h1Ratio.toFixed(2)}x
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Grid cadence: {gridUnitPx}px baseline rhythm
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Base Body Size</span>
                  <span className="font-mono text-amber-300">{basePx} px</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={24}
                  step={1}
                  value={basePx}
                  onChange={(e) => {
                    setPresetId("custom");
                    setBasePx(Number(e.target.value));
                  }}
                  className="w-full accent-amber-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Modular Ratio (r)</span>
                  <span className="font-mono text-pink-300">{scaleRatio.toFixed(3)}x</span>
                </div>
                <input
                  type="range"
                  min={1.067}
                  max={1.618}
                  step={0.01}
                  value={scaleRatio}
                  onChange={(e) => {
                    setPresetId("custom");
                    setScaleRatio(Number(e.target.value));
                  }}
                  className="w-full accent-pink-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Line-Height Leading</span>
                  <span className="font-mono text-emerald-300">{lineHeight.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={1.0}
                  max={2.2}
                  step={0.05}
                  value={lineHeight}
                  onChange={(e) => {
                    setPresetId("custom");
                    setLineHeight(Number(e.target.value));
                  }}
                  className="w-full accent-emerald-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Measure (chars/line)</span>
                  <span className="font-mono text-sky-300">{measureCh} ch</span>
                </div>
                <input
                  type="range"
                  min={28}
                  max={115}
                  step={2}
                  value={measureCh}
                  onChange={(e) => {
                    setPresetId("custom");
                    setMeasureCh(Number(e.target.value));
                  }}
                  className="w-full accent-sky-400"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Baseline Grid Unit</span>
                <span className="font-mono text-slate-300">{gridUnitPx} px</span>
              </div>
              <input
                type="range"
                min={4}
                max={12}
                step={2}
                value={gridUnitPx}
                onChange={(e) => {
                  setPresetId("custom");
                  setGridUnitPx(Number(e.target.value));
                }}
                className="w-full accent-slate-400"
              />
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-xs text-amber-100">
              <strong>Takeaway:</strong> {activePreset.note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
