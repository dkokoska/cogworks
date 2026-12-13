import { useState } from "react";
import type { OrgoIrPeak, OrgoNmrPeak } from "../../../core/types";

export function SpectraViewer({
  irPeaks,
  nmrPeaks,
}: {
  irPeaks: OrgoIrPeak[];
  nmrPeaks: OrgoNmrPeak[];
}) {
  const [selectedIr, setSelectedIr] = useState<OrgoIrPeak | null>(irPeaks[0] || null);
  const [selectedNmr, setSelectedNmr] = useState<OrgoNmrPeak | null>(nmrPeaks[0] || null);

  // IR Plot: 4000 -> 500 cm-1 left to right
  const irW = 620;
  const irH = 175;
  const irX = (wn: number) => 36 + ((4000 - Math.min(4000, Math.max(500, wn))) / 3500) * (irW - 60);

  const irCurvePoints = (() => {
    const pts: string[] = [];
    for (let wn = 4000; wn >= 500; wn -= 15) {
      let drop = 0;
      for (const pk of irPeaks) {
        const isBroad = pk.shape.includes("broad");
        const sigma = pk.shape.includes("ultra") ? 280 : isBroad ? 140 : 28;
        const depth = pk.intensity.includes("very") ? 68 : pk.intensity.includes("strong") ? 55 : pk.intensity.includes("medium") ? 36 : 20;
        const dist = wn - pk.wavenumber;
        drop += depth * Math.exp(-(dist * dist) / (2 * sigma * sigma));
      }
      const trans = Math.max(10, 92 - Math.min(82, drop));
      const y = 18 + ((100 - trans) / 100) * (irH - 46);
      pts.push(`${irX(wn).toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  })();

  // 1H NMR Plot: 12 -> 0 ppm left to right
  const nmrW = 620;
  const nmrH = 175;
  const nmrX = (ppm: number) => 32 + ((12 - Math.min(12, Math.max(0, ppm))) / 12) * (nmrW - 56);

  const renderMultipletSpikes = (pk: OrgoNmrPeak) => {
    const cx = nmrX(pk.ppm);
    const mult = pk.multiplicity.toLowerCase();
    const ratios = mult.includes("quartet")
      ? [0.35, 1.0, 1.0, 0.35]
      : mult.includes("triplet")
      ? [0.5, 1.0, 0.5]
      : mult.includes("doublet")
      ? [0.9, 0.9]
      : mult.includes("multiplet")
      ? [0.45, 0.95, 0.7, 1.0, 0.55]
      : [1.0];
    const maxSpikeH = Math.min(92, 42 + pk.integration * 11);
    const spacing = 4.2;
    const baseY = nmrH - 30;
    const startX = cx - ((ratios.length - 1) * spacing) / 2;

    return ratios.map((r, i) => {
      const sx = startX + i * spacing;
      const topY = baseY - r * maxSpikeH;
      return <line key={i} x1={sx} y1={baseY} x2={sx} y2={topY} stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />;
    });
  };

  return (
    <div className="space-y-4">
      {/* IR Spectrum */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">
            IR Spectrum (% Transmittance vs cm⁻¹) — Click Any Peak Marker
          </span>
          <span className="text-[11px] text-slate-400">3000 cm⁻¹ line separates sp² (=C–H left) vs sp³ (C–H right)</span>
        </div>
        <svg viewBox={`0 0 ${irW} ${irH}`} className="w-full">
          <line x1={32} y1={irH - 26} x2={irW - 20} y2={irH - 26} stroke="#334155" strokeWidth="1" />
          <line x1={irX(3000)} y1={12} x2={irX(3000)} y2={irH - 26} stroke="#475569" strokeDasharray="3 3" strokeWidth="1" />
          <polyline fill="none" stroke="#f43f5e" strokeWidth="2" points={irCurvePoints} />
          {[4000, 3500, 3000, 2500, 2000, 1700, 1500, 1000, 500].map((tick) => (
            <g key={tick}>
              <line x1={irX(tick)} y1={irH - 26} x2={irX(tick)} y2={irH - 21} stroke="#64748b" />
              <text x={irX(tick)} y={irH - 9} textAnchor="middle" fill="#94a3b8" fontSize="9.5">
                {tick}
              </text>
            </g>
          ))}
          {irPeaks.map((pk) => {
            const x = irX(pk.wavenumber);
            const active = selectedIr?.wavenumber === pk.wavenumber;
            return (
              <g key={pk.wavenumber} onClick={() => setSelectedIr(pk)} className="cursor-pointer">
                <circle cx={x} cy={22} r={active ? 6 : 4.5} fill={active ? "#fbbf24" : "#fb7185"} />
                <text x={x} y={13} textAnchor="middle" fill={active ? "#fde68a" : "#cbd5e1"} fontSize="9.5" fontWeight="600">
                  {pk.wavenumber}
                </text>
              </g>
            );
          })}
        </svg>
        {selectedIr && (
          <div className="mt-2 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2 text-xs text-rose-100">
            <strong>{selectedIr.wavenumber} cm⁻¹</strong> ({selectedIr.intensity}, {selectedIr.shape}): {selectedIr.clue}
          </div>
        )}
      </div>

      {/* 1H NMR Spectrum */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
            ¹H NMR Spectrum (δ ppm Downfield → Upfield) — Click Signal for Clue
          </span>
          <span className="text-[11px] text-slate-400">Use n+1 neighbors &amp; integration ratios</span>
        </div>
        <svg viewBox={`0 0 ${nmrW} ${nmrH}`} className="w-full">
          <line x1={28} y1={nmrH - 30} x2={nmrW - 20} y2={nmrH - 30} stroke="#38bdf8" strokeWidth="1.2" opacity="0.65" />
          {[12, 10, 8, 6, 4, 2, 0].map((ppm) => (
            <g key={ppm}>
              <line x1={nmrX(ppm)} y1={nmrH - 30} x2={nmrX(ppm)} y2={nmrH - 25} stroke="#64748b" />
              <text x={nmrX(ppm)} y={nmrH - 11} textAnchor="middle" fill="#94a3b8" fontSize="9.5">
                {ppm} ppm
              </text>
            </g>
          ))}
          {nmrPeaks.map((pk) => {
            const cx = nmrX(pk.ppm);
            const active = selectedNmr?.ppm === pk.ppm;
            return (
              <g key={`${pk.ppm}-${pk.assignment}`} onClick={() => setSelectedNmr(pk)} className="cursor-pointer">
                {renderMultipletSpikes(pk)}
                <text
                  x={cx}
                  y={22}
                  textAnchor="middle"
                  fill={active ? "#fde68a" : "#7dd3fc"}
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {pk.ppm} ({pk.integration}H)
                </text>
              </g>
            );
          })}
        </svg>
        {selectedNmr && (
          <div className="mt-2 rounded-xl border border-cyan-500/30 bg-cyan-950/20 px-3 py-2 text-xs text-cyan-100">
            <strong>
              {selectedNmr.ppm} ppm • {selectedNmr.integration}H {selectedNmr.multiplicity}
            </strong>
            {selectedNmr.j_hz > 0 ? ` (J = ${selectedNmr.j_hz} Hz)` : ""}: {selectedNmr.clue}
          </div>
        )}
      </div>
    </div>
  );
}
