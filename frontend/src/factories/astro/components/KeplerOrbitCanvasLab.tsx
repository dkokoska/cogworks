import { useEffect, useMemo, useRef, useState } from "react";
import { Orbit, Pause, Play } from "lucide-react";

const V_EARTH = 29.78;

export function KeplerOrbitCanvasLab({
  initialPreset,
}: {
  initialPreset?: { mass_solar: number; semi_major_au: number; eccentricity: number };
}) {
  const [mass, setMass] = useState(initialPreset?.mass_solar ?? 1.0);
  const [a, setA] = useState(initialPreset?.semi_major_au ?? 1.4);
  const [ecc, setEcc] = useState(initialPreset?.eccentricity ?? 0.55);
  const [playing, setPlaying] = useState(true);
  const [theta, setTheta] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!initialPreset) return;
    setMass(initialPreset.mass_solar);
    setA(initialPreset.semi_major_au);
    setEcc(initialPreset.eccentricity);
  }, [initialPreset]);

  const metrics = useMemo(() => {
    const T = Math.sqrt(Math.pow(a, 3) / mass);
    const rPeri = a * (1 - ecc);
    const rApo = a * (1 + ecc);
    const vCirc = V_EARTH * Math.sqrt(mass / a);
    const vPeri = V_EARTH * Math.sqrt(mass * (2 / rPeri - 1 / a));
    const vApo = V_EARTH * Math.sqrt(mass * (2 / rApo - 1 / a));
    const vEsc = Math.SQRT2 * vCirc;
    return { T, rPeri, rApo, vCirc, vPeri, vApo, vEsc };
  }, [mass, a, ecc]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTheta((prev) => {
        const r = (1 - ecc * ecc) / (1 + ecc * Math.cos(prev));
        const omega = 1.15 / Math.max(0.08, r * r); // Kepler 2nd law dtheta/dt ~ 1/r^2
        return (prev + omega * dt) % (Math.PI * 2);
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, ecc]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const W = 540;
    const H = 310;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, W, H);

    const b = a * Math.sqrt(1 - ecc * ecc);
    const scale = Math.min(180 / Math.max(1, a * (1 + ecc)), 110 / Math.max(0.5, b));
    const focusX = W * 0.42;
    const focusY = H * 0.5;
    const centerX = focusX - a * ecc * scale;

    // Orbit ellipse
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(centerX, focusY, a * scale, b * scale, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Swept area wedge over short recent arc
    ctx.fillStyle = "rgba(129, 140, 248, 0.22)";
    ctx.beginPath();
    ctx.moveTo(focusX, focusY);
    for (let i = 0; i <= 14; i++) {
      const ang = theta - (i / 14) * 0.35;
      const rAu = (a * (1 - ecc * ecc)) / (1 + ecc * Math.cos(ang));
      ctx.lineTo(focusX + rAu * scale * Math.cos(ang), focusY + rAu * scale * Math.sin(ang));
    }
    ctx.closePath();
    ctx.fill();

    // Central Star at focus
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(focusX, focusY, 7 + Math.min(8, mass * 1.4), 0, Math.PI * 2);
    ctx.fill();

    // Orbiting Planet / Comet
    const rCur = (a * (1 - ecc * ecc)) / (1 + ecc * Math.cos(theta));
    const px = focusX + rCur * scale * Math.cos(theta);
    const py = focusY + rCur * scale * Math.sin(theta);
    ctx.fillStyle = "#818cf8";
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fill();

    // Live instantaneous speed readout
    const vNow = V_EARTH * Math.sqrt(mass * (2 / rCur - 1 / a));
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "11px monospace";
    ctx.fillText(`r = ${rCur.toFixed(2)} AU   v = ${vNow.toFixed(1)} km/s`, 14, 22);
    ctx.fillStyle = "#818cf8";
    ctx.fillText("Shaded Equal-Areas Kepler Sweep", 14, H - 12);
  }, [a, ecc, mass, theta]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12" data-astro-orbit-lab="true">
      <div className="rounded-2xl border border-indigo-500/35 bg-slate-900/80 p-4 lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
            <Orbit className="h-4 w-4 text-indigo-400" />
            Keplerian Orbit &amp; Equal-Areas Slingshot
          </span>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 rounded-xl border border-indigo-400/50 bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-200"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Pause" : "Animate"}
          </button>
        </div>
        <canvas ref={canvasRef} width={540} height={310} className="w-full rounded-xl border border-slate-800" />
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-5 space-y-4 text-xs">
        <div className="space-y-3">
          <label className="block text-slate-300">
            Central Star Mass (M☉): <span className="font-mono font-bold text-amber-300">{mass.toFixed(1)} M☉</span>
            <input type="range" min={0.3} max={5.0} step={0.1} value={mass} onChange={(e) => setMass(Number(e.target.value))} className="mt-1 w-full accent-amber-400" />
          </label>
          <label className="block text-slate-300">
            Semi-Major Axis (a): <span className="font-mono font-bold text-indigo-300">{a.toFixed(2)} AU</span>
            <input type="range" min={0.4} max={5.0} step={0.1} value={a} onChange={(e) => setA(Number(e.target.value))} className="mt-1 w-full accent-indigo-400" />
          </label>
          <label className="block text-slate-300">
            Eccentricity (e): <span className="font-mono font-bold text-cyan-300" data-astro-ecc="true">{ecc.toFixed(2)}</span>
            <input type="range" min={0} max={0.82} step={0.02} value={ecc} onChange={(e) => setEcc(Number(e.target.value))} className="mt-1 w-full accent-cyan-400" />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2 font-mono">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">Orbital Period T</div>
            <div className="text-sm font-bold text-white" data-astro-period="true">{metrics.T.toFixed(2)} yrs</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">Escape Speed v_esc</div>
            <div className="text-sm font-bold text-amber-300">{metrics.vEsc.toFixed(1)} km/s</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">Perihelion Max Speed</div>
            <div className="text-sm font-bold text-emerald-300">{metrics.vPeri.toFixed(1)} km/s</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">Aphelion Min Speed</div>
            <div className="text-sm font-bold text-rose-300">{metrics.vApo.toFixed(1)} km/s</div>
          </div>
        </div>
      </div>
    </div>
  );
}
