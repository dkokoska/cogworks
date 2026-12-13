import { useEffect, useMemo, useRef, useState } from "react";
import { Sparkles } from "lucide-react";

function starColorHex(tempK: number): string {
  if (tempK >= 22000) return "#60a5fa";
  if (tempK >= 9500) return "#bfdbfe";
  if (tempK >= 6500) return "#f8fafc";
  if (tempK >= 5200) return "#fde047";
  if (tempK >= 3900) return "#fb923c";
  return "#ef4444";
}

export function HrStarForgeLab({ initialMassSolar = 1.0 }: { initialMassSolar?: number }) {
  const [mass, setMass] = useState(initialMassSolar);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setMass(initialMassSolar);
  }, [initialMassSolar]);

  const star = useMemo(() => {
    const lum = Math.pow(mass, 3.5);
    const rad = mass <= 1.0 ? Math.pow(mass, 0.75) : Math.pow(mass, 0.58);
    const temp = Math.round(5778 * Math.pow(lum / Math.max(1e-4, rad * rad), 0.25));
    const wienNm = Math.round(2898000 / Math.max(1500, temp));
    const lifeGyr = 10 * Math.pow(mass, -2.5);
    const spec = temp >= 28000 ? "O" : temp >= 10000 ? "B" : temp >= 7500 ? "A" : temp >= 6000 ? "F" : temp >= 5200 ? "G" : temp >= 3700 ? "K" : "M";
    const fate = mass < 8 ? "Planetary Nebula → White Dwarf" : mass < 20 ? "Supernova → Neutron Star" : "Hypernova → Black Hole";
    return { lum, rad, temp, wienNm, lifeGyr, spec, fate, color: starColorHex(temp) };
  }, [mass]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const W = 520;
    const H = 260;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, W, H);

    const pad = { l: 48, r: 20, t: 22, b: 30 };
    const iw = W - pad.l - pad.r;
    const ih = H - pad.t - pad.b;

    const toX = (t: number) => pad.l + (1 - (Math.log10(t) - Math.log10(2800)) / (Math.log10(38000) - Math.log10(2800))) * iw;
    const toY = (l: number) => pad.t + ih - ((Math.log10(l) + 2.5) / 8.0) * ih;

    // Main sequence band
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 6;
    ctx.beginPath();
    [0.2, 0.5, 1, 2, 5, 10, 20].forEach((m, i) => {
      const l = Math.pow(m, 3.5);
      const r = m <= 1 ? Math.pow(m, 0.75) : Math.pow(m, 0.58);
      const t = 5778 * Math.pow(l / (r * r), 0.25);
      const x = toX(t);
      const y = toY(l);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Active star dot
    const sx = toX(star.temp);
    const sy = toY(star.lum);
    ctx.fillStyle = star.color;
    ctx.beginPath();
    ctx.arc(sx, sy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px monospace";
    ctx.fillText("H-R Main Sequence (Hot Blue Left ←→ Cool Red Right)", pad.l, 15);
    ctx.fillText("35,000 K", pad.l, H - 8);
    ctx.fillText("3,000 K", W - 70, H - 8);
  }, [star]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12" data-astro-star-lab="true">
      <div className="rounded-2xl border border-amber-500/30 bg-slate-900/80 p-4 lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
            <Sparkles className="h-4 w-4 text-amber-400" />
            Hertzsprung–Russell Main Sequence Map
          </span>
          <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
            Class {star.spec}
          </span>
        </div>
        <canvas ref={canvasRef} width={520} height={260} className="w-full rounded-xl border border-slate-800" />
        <label className="block text-xs text-slate-300">
          Stellar Mass (M☉): <span className="font-mono font-bold text-amber-300">{mass.toFixed(1)} M☉</span>
          <input type="range" min={0.2} max={24} step={0.2} value={mass} onChange={(e) => setMass(Number(e.target.value))} className="mt-1 w-full accent-amber-400" />
        </label>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-5 space-y-3">
        <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <div className="h-12 w-12 shrink-0 rounded-full shadow-lg" style={{ backgroundColor: star.color, boxShadow: `0 0 24px ${star.color}` }} />
          <div>
            <div className="text-sm font-bold text-white" data-astro-star-temp="true">{star.temp.toLocaleString()} K · Spectral {star.spec}</div>
            <div className="text-[11px] text-slate-400">Wien Peak: {star.wienNm} nm · Fate: {star.fate}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">Luminosity (~M³·⁵)</div>
            <div className="font-bold text-amber-300">{star.lum < 100 ? star.lum.toFixed(2) : Math.round(star.lum).toLocaleString()} L☉</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">Lifetime (~M⁻²·⁵)</div>
            <div className="font-bold text-cyan-300" data-astro-star-life="true">
              {star.lifeGyr >= 1 ? `${star.lifeGyr.toFixed(1)} Gyr` : `${Math.round(star.lifeGyr * 1000)} Myr`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
