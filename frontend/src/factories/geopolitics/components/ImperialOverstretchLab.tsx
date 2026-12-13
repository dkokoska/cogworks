import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";

export function ImperialOverstretchLab({
  initialPreset,
}: {
  initialPreset?: { radius_scale: number; tax_rate_pct: number; frontier_threat: number };
}) {
  const [radius, setRadius] = useState(initialPreset?.radius_scale ?? 1.2);
  const [taxRate, setTaxRate] = useState(initialPreset?.tax_rate_pct ?? 22);
  const [threat, setThreat] = useState(initialPreset?.frontier_threat ?? 45);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!initialPreset) return;
    setRadius(initialPreset.radius_scale);
    setTaxRate(initialPreset.tax_rate_pct);
    setThreat(initialPreset.frontier_threat);
  }, [initialPreset]);

  const model = useMemo(() => {
    const taxEff = (taxRate / 22) * Math.max(0.35, 1 - Math.max(0, taxRate - 28) * 0.015);
    const rev = 120 * Math.pow(radius, 1.35) * taxEff;
    const cost = 48 * Math.pow(radius, 2.25) * (0.45 + threat / 75);
    const surplus = rev - cost;
    const pts = Array.from({ length: 26 }, (_, i) => {
      const r = 0.3 + i * 0.1;
      const rv = 120 * Math.pow(r, 1.35) * taxEff;
      const cs = 48 * Math.pow(r, 2.25) * (0.45 + threat / 75);
      return { r, rv, cs };
    });
    return { rev, cost, surplus, overstretched: surplus < 0, pts };
  }, [radius, taxRate, threat]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const W = 540;
    const H = 240;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, W, H);

    const pad = { l: 42, r: 16, t: 22, b: 30 };
    const iw = W - pad.l - pad.r;
    const ih = H - pad.t - pad.b;
    const maxY = Math.max(400, ...model.pts.map((p) => Math.max(p.rv, p.cs)));
    const xMap = (r: number) => pad.l + ((r - 0.3) / 2.5) * iw;
    const yMap = (v: number) => pad.t + ih - (v / maxY) * ih;

    // Revenue
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    model.pts.forEach((p, i) => (i === 0 ? ctx.moveTo(xMap(p.r), yMap(p.rv)) : ctx.lineTo(xMap(p.r), yMap(p.rv))));
    ctx.stroke();

    // Logistics Cost
    ctx.strokeStyle = "#f43f5e";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    model.pts.forEach((p, i) => (i === 0 ? ctx.moveTo(xMap(p.r), yMap(p.cs)) : ctx.lineTo(xMap(p.r), yMap(p.cs))));
    ctx.stroke();

    // Marker for current radius
    const mx = xMap(radius);
    ctx.strokeStyle = "#facc15";
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(mx, pad.t);
    ctx.lineTo(mx, pad.t + ih);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#10b981";
    ctx.font = "11px monospace";
    ctx.fillText("Tax Revenue (~R^1.35)", pad.l, 15);
    ctx.fillStyle = "#f43f5e";
    ctx.fillText("Logistics & Garrison (~R^2.25)", pad.l + 160, 15);
  }, [model.pts, radius]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12" data-geo-empire-lab="true">
      <div className="rounded-2xl border border-rose-500/30 bg-slate-900/80 p-4 lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-white">Paul Kennedy's Imperial Overstretch Cliff</span>
          <span
            data-geo-empire-status="true"
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold ${
              model.overstretched
                ? "border-rose-500/50 bg-rose-500/15 text-rose-200"
                : "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
            }`}
          >
            {model.overstretched && <AlertTriangle className="h-3 w-3" />}
            {model.overstretched ? "Overstretch Deficit Spiral" : "Sustainable Core Surplus"}
          </span>
        </div>
        <canvas ref={canvasRef} width={540} height={240} className="w-full rounded-xl border border-slate-800" />
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-5 space-y-3 text-xs">
        <label className="block text-slate-300">
          Territorial Reach Radius (R): <span className="font-mono font-bold text-amber-300">{radius.toFixed(1)}x</span>
          <input type="range" min={0.4} max={2.8} step={0.1} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="mt-1 w-full accent-amber-400" />
        </label>
        <label className="block text-slate-300">
          Core Tax Extraction (%): <span className="font-mono font-bold text-emerald-300">{taxRate}%</span>
          <input type="range" min={8} max={50} step={1} value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} className="mt-1 w-full accent-emerald-400" />
        </label>
        <label className="block text-slate-300">
          Frontier Threat Pressure: <span className="font-mono font-bold text-rose-300">{threat}</span>
          <input type="range" min={15} max={95} step={5} value={threat} onChange={(e) => setThreat(Number(e.target.value))} className="mt-1 w-full accent-rose-400" />
        </label>

        <div className="grid grid-cols-3 gap-2 font-mono text-center pt-1">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2">
            <div className="text-[10px] text-slate-400">Revenue</div>
            <div className="font-bold text-emerald-300">{Math.round(model.rev)}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2">
            <div className="text-[10px] text-slate-400">Logistics</div>
            <div className="font-bold text-rose-300">{Math.round(model.cost)}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2">
            <div className="text-[10px] text-slate-400">Net Surplus</div>
            <div className={`font-bold ${model.surplus >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
              {model.surplus >= 0 ? `+${Math.round(model.surplus)}` : Math.round(model.surplus)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
