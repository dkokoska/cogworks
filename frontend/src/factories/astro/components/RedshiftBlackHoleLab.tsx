import { useEffect, useState } from "react";

export function RedshiftBlackHoleLab({
  initialPreset,
}: {
  initialPreset?: { distance_mpc: number; bh_mass_solar: number; radius_ratio: number };
}) {
  const [distMpc, setDistMpc] = useState(initialPreset?.distance_mpc ?? 240);
  const [bhMass, setBhMass] = useState(initialPreset?.bh_mass_solar ?? 10);
  const [rRatio, setRRatio] = useState(initialPreset?.radius_ratio ?? 3.0);

  useEffect(() => {
    if (!initialPreset) return;
    setDistMpc(initialPreset.distance_mpc);
    setBhMass(initialPreset.bh_mass_solar);
    setRRatio(initialPreset.radius_ratio);
  }, [initialPreset]);

  const vRec = 70 * distMpc;
  const z = vRec / 299792.458;
  const hAlphaObs = 656.28 * (1 + z);
  const rsKm = 2.953 * bhMass;
  const dilation = 1 / Math.sqrt(1 - 1 / Math.max(1.03, rRatio));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12" data-astro-cosmos-lab="true">
      <div className="rounded-2xl border border-purple-500/35 bg-slate-900/80 p-4 lg:col-span-6 space-y-4">
        <div>
          <div className="text-sm font-bold text-white">Hubble Cosmic Redshift (v = H₀ d)</div>
          <div className="text-[11px] text-slate-400">Watch Hydrogen Hα (656.3 nm) stretch into Infrared as distance climbs</div>
        </div>

        <label className="block text-xs text-slate-300">
          Galaxy Distance d: <span className="font-mono font-bold text-purple-300">{distMpc} Mpc</span>
          <input type="range" min={10} max={1800} step={10} value={distMpc} onChange={(e) => setDistMpc(Number(e.target.value))} className="mt-1 w-full accent-purple-400" />
        </label>

        {/* Visual Spectrum Strip */}
        <div className="relative h-12 rounded-xl border border-slate-800 bg-gradient-to-r from-violet-900/70 via-emerald-900/60 via-amber-900/60 to-rose-950/80 overflow-hidden">
          <div className="absolute top-0 bottom-0 w-0.5 bg-slate-300/60" style={{ left: "58%" }} title="Rest H-alpha 656nm" />
          <div className="absolute top-0 bottom-0 w-1.5 bg-rose-400 shadow" style={{ left: `${Math.min(96, 58 + z * 85)}%` }} />
          <div className="absolute bottom-1 left-2 font-mono text-[10px] text-slate-300">400nm UV</div>
          <div className="absolute bottom-1 right-2 font-mono text-[10px] text-rose-200">1000nm IR</div>
        </div>

        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">Redshift z = v / c</div>
            <div className="font-bold text-purple-300" data-astro-redshift="true">{z.toFixed(4)}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">Shifted Hα Line</div>
            <div className="font-bold text-rose-300">{hAlphaObs.toFixed(1)} nm</div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-rose-500/35 bg-slate-900/80 p-4 lg:col-span-6 space-y-4">
        <div>
          <div className="text-sm font-bold text-white">Schwarzschild Event Horizon &amp; Clock Dilation</div>
          <div className="text-[11px] text-slate-400">Compare local ship clocks against Earth as orbital radius approaches R_s</div>
        </div>

        <label className="block text-xs text-slate-300">
          Black Hole Mass: <span className="font-mono font-bold text-amber-300">{bhMass} M☉ (R_s = {rsKm.toFixed(1)} km)</span>
          <input type="range" min={3} max={50} step={1} value={bhMass} onChange={(e) => setBhMass(Number(e.target.value))} className="mt-1 w-full accent-amber-400" />
        </label>

        <label className="block text-xs text-slate-300">
          Hover Radius (r / R_s): <span className="font-mono font-bold text-rose-300">{rRatio.toFixed(2)} R_s</span>
          <input type="range" min={1.04} max={8.0} step={0.02} value={rRatio} onChange={(e) => setRRatio(Number(e.target.value))} className="mt-1 w-full accent-rose-400" />
        </label>

        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">Earth Time / 1 Local Hr</div>
            <div className="font-bold text-rose-300" data-astro-dilation="true">{dilation.toFixed(2)} hrs</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">Orbit Zone</div>
            <div className="font-bold text-slate-200">{rRatio >= 3 ? "Outside ISCO (Stable)" : rRatio >= 1.5 ? "Inside ISCO" : "Inside Photon Sphere!"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
