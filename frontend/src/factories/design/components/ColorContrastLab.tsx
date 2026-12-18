import { useEffect, useMemo, useState } from "react";
import { Palette } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { DesignColorResult, DesignCurriculum } from "../../../core/types";
import { evaluateColorContrast } from "../designMath";

export function ColorContrastLab({
  presets,
  initialPreset,
}: {
  presets: DesignCurriculum["color_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "hsl_blue_vs_yellow_trap");
  const [hueDeg, setHueDeg] = useState(matched?.hue_deg ?? 240);
  const [lightness, setLightness] = useState(matched?.lightness ?? 0.5);
  const [chroma, setChroma] = useState(matched?.chroma ?? 0.14);
  const [bgMode, setBgMode] = useState<"dark" | "light">(matched?.bg_hex_mode ?? "dark");
  const [backendEval, setBackendEval] = useState<DesignColorResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setHueDeg(p.hue_deg);
    setLightness(p.lightness);
    setChroma(p.chroma);
    setBgMode(p.bg_hex_mode);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateDesignColor({
        hue_deg: hueDeg,
        lightness,
        chroma,
        bg_hex_mode: bgMode,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [hueDeg, lightness, chroma, bgMode]);

  const localRes = useMemo(
    () => evaluateColorContrast({ hueDeg, lightness, chroma, bgHexMode: bgMode }),
    [hueDeg, lightness, chroma, bgMode]
  );

  const sweep = backendEval?.sweep ?? localRes.sweep;
  const hslContrast = backendEval?.hsl_contrast ?? localRes.hsl_contrast;
  const oklchContrast = backendEval?.oklch_contrast ?? localRes.oklch_contrast;
  const hslWcag = backendEval?.hsl_wcag ?? localRes.hsl_wcag;
  const oklchWcag = backendEval?.oklch_wcag ?? localRes.oklch_wcag;
  const hslHex = backendEval?.hsl_hex ?? localRes.hsl_hex;
  const oklchHex = backendEval?.oklch_hex ?? localRes.oklch_hex;
  const bgHex = backendEval?.bg_hex ?? localRes.bg_hex;
  const hslSwing = backendEval?.hsl_lum_swing ?? localRes.hsl_lum_swing;
  const okSwing = backendEval?.oklch_lum_swing ?? localRes.oklch_lum_swing;
  const clipped = backendEval?.gamut_clipped ?? localRes.gamut_clipped;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setHueDeg(p.hue_deg);
    setLightness(p.lightness);
    setChroma(p.chroma);
    setBgMode(p.bg_hex_mode);
  };

  const toX = (h: number) => 28 + (h / 330) * 268;
  const toY = (lum: number) => 176 - Math.min(1, Math.max(0, lum)) * 146;
  const polyHsl = sweep.map((pt) => `${toX(pt.hue_deg).toFixed(1)},${toY(pt.hsl_lum).toFixed(1)}`).join(" ");
  const polyOk = sweep.map((pt) => `${toX(pt.hue_deg).toFixed(1)},${toY(pt.oklch_lum).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-pink-400">
            Play Lab 1 · Perceptual OKLCH vs. HSL Luminance &amp; WCAG 2.1 Contrast
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Compare jagged HSL brightness across 12 hues against perceptually flat OKLCH lightness &amp; live WCAG AA/AAA badges!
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
                  ? "border-pink-400 bg-pink-500/20 text-pink-100"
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
              <Palette className="h-4 w-4 text-pink-400" />
              12-Hue Relative Luminance Y(Hue) at Constant L = {lightness.toFixed(2)}
            </span>
            <span className="text-[11px] text-slate-400">
              HSL swing {hslSwing.toFixed(2)} vs OKLCH {okSwing.toFixed(2)}
            </span>
          </div>

          <svg viewBox="0 0 315 200" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            <line x1={28} y1={30} x2={28} y2={176} stroke="#334155" strokeWidth={1} />
            <line x1={28} y1={176} x2={296} y2={176} stroke="#334155" strokeWidth={1} />
            <polyline fill="none" stroke="#f59e0b" strokeDasharray="4 3" strokeWidth={2.0} points={polyHsl} />
            <polyline fill="none" stroke="#f472b6" strokeWidth={2.5} points={polyOk} />
            {sweep.map((pt) => (
              <circle
                key={pt.hue_deg}
                cx={toX(pt.hue_deg)}
                cy={toY(pt.oklch_lum)}
                r={3.5}
                fill={pt.oklch_hex}
                stroke="#0f172a"
                strokeWidth={0.8}
              />
            ))}
            <text x={32} y={24} fill="#94a3b8" fontSize={8.5}>Y = 1.0 (White)</text>
            <text x={256} y={190} fill="#94a3b8" fontSize={8.5}>Hue 330°</text>
          </svg>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 p-3 text-center" style={{ backgroundColor: bgHex }}>
              <div className="text-[10px] uppercase tracking-wide text-slate-400 mb-1">Naive HSL Sample</div>
              <div className="text-sm font-bold" style={{ color: hslHex }}>
                Readable Body Copy Aa Bb
              </div>
              <div className="mt-1 text-[11px] font-mono" style={{ color: hslHex }}>
                {hslHex} · {hslContrast}:1 ({hslWcag})
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 p-3 text-center" style={{ backgroundColor: bgHex }}>
              <div className="text-[10px] uppercase tracking-wide text-slate-400 mb-1">Perceptual OKLCH Sample</div>
              <div className="text-sm font-bold" style={{ color: oklchHex }}>
                Readable Body Copy Aa Bb
              </div>
              <div className="mt-1 text-[11px] font-mono" style={{ color: oklchHex }}>
                {oklchHex} · {oklchContrast}:1 ({oklchWcag})
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">OKLCH WCAG Contrast</div>
              <div
                className={`mt-1 text-base font-bold ${
                  oklchWcag === "FAIL"
                    ? "text-rose-300"
                    : oklchWcag === "AA-Large"
                      ? "text-amber-300"
                      : "text-emerald-300"
                }`}
              >
                {oklchContrast.toFixed(2)}:1 · {oklchWcag}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                vs HSL {hslContrast.toFixed(2)}:1 ({hslWcag})
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Gamut &amp; Hue Stability</div>
              <div className={`mt-1 text-base font-bold ${clipped ? "text-amber-300" : "text-pink-200"}`}>
                {clipped ? "P3 Clipped -> sRGB" : "In sRGB Gamut"}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                12-Hue Y Swing: HSL {hslSwing.toFixed(2)} vs OKLCH {okSwing.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">Surface Polarity Background</span>
              <div className="flex gap-1.5">
                {(["dark", "light"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setPresetId("custom");
                      setBgMode(m);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize ${
                      bgMode === m
                        ? "border-pink-400 bg-pink-500/20 text-pink-100"
                        : "border-slate-700 bg-slate-950 text-slate-300"
                    }`}
                  >
                    {m} ({m === "dark" ? "#0f172a" : "#f8fafc"})
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Hue Angle H (°)</span>
                <span className="font-mono text-pink-300">{hueDeg.toFixed(0)}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                step={5}
                value={hueDeg}
                onChange={(e) => {
                  setPresetId("custom");
                  setHueDeg(Number(e.target.value));
                }}
                className="w-full accent-pink-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Lightness Target L</span>
                <span className="font-mono text-sky-300">{lightness.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.15}
                max={0.92}
                step={0.01}
                value={lightness}
                onChange={(e) => {
                  setPresetId("custom");
                  setLightness(Number(e.target.value));
                }}
                className="w-full accent-sky-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>OKLCH Chroma Saturation C</span>
                <span className="font-mono text-amber-300">{chroma.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.28}
                step={0.01}
                value={chroma}
                onChange={(e) => {
                  setPresetId("custom");
                  setChroma(Number(e.target.value));
                }}
                className="w-full accent-amber-400"
              />
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-pink-500/25 bg-pink-500/5 p-3 text-xs text-pink-100">
              <strong>Takeaway:</strong> {activePreset.note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
