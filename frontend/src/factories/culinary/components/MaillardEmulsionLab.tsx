import { useEffect, useState } from "react";
import { Droplets, Flame } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { CulinaryEmulsionResult, CulinaryLabAction, CulinaryMaillardResult } from "../../../core/types";

export function MaillardEmulsionLab({
  maillardPreset,
  emulsionPreset,
}: {
  maillardPreset?: CulinaryLabAction["maillardPreset"];
  emulsionPreset?: CulinaryLabAction["emulsionPreset"];
}) {
  const [tempC, setTempC] = useState(maillardPreset?.temp_c ?? 185);
  const [moisturePct, setMoisturePct] = useState(maillardPreset?.moisture_pct ?? 15);
  const [ph, setPh] = useState(maillardPreset?.ph ?? 6.8);
  const [minutes, setMinutes] = useState(maillardPreset?.minutes ?? 4);
  const [maillard, setMaillard] = useState<CulinaryMaillardResult | null>(null);

  const [oilPct, setOilPct] = useState(emulsionPreset?.oil_pct ?? 70);
  const [emulsifierLevel, setEmulsifierLevel] = useState(emulsionPreset?.emulsifier_level ?? 72);
  const [shearEnergy, setShearEnergy] = useState(emulsionPreset?.shear_energy ?? 82);
  const [emulsion, setEmulsion] = useState<CulinaryEmulsionResult | null>(null);

  useEffect(() => {
    if (maillardPreset) {
      setTempC(maillardPreset.temp_c);
      setMoisturePct(maillardPreset.moisture_pct);
      setPh(maillardPreset.ph);
      setMinutes(maillardPreset.minutes);
    }
  }, [maillardPreset]);

  useEffect(() => {
    if (emulsionPreset) {
      setOilPct(emulsionPreset.oil_pct);
      setEmulsifierLevel(emulsionPreset.emulsifier_level);
      setShearEnergy(emulsionPreset.shear_energy);
    }
  }, [emulsionPreset]);

  useEffect(() => {
    cogworksApi.simulateCulinaryMaillard({ temp_c: tempC, moisture_pct: moisturePct, ph, minutes }).then(setMaillard).catch(() => {});
  }, [tempC, moisturePct, ph, minutes]);

  useEffect(() => {
    cogworksApi.simulateCulinaryEmulsion({ oil_pct: oilPct, emulsifier_level: emulsifierLevel, shear_energy: shearEnergy }).then(setEmulsion).catch(() => {});
  }, [oilPct, emulsifierLevel, shearEnergy]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Maillard & Caramelization Simulator */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-300">
              <Flame className="h-4 w-4" />
              Maillard Browning &amp; Steam Stall
            </div>
            <h3 className="text-base font-bold text-white">Pan Heat, Moisture &amp; pH Crust Builder</h3>
          </div>
          {maillard && (
            <span className="rounded-full border border-orange-500/40 bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-orange-200">
              {maillard.status}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <button onClick={() => { setTempC(175); setMoisturePct(75); setPh(6.2); setMinutes(4); }} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-slate-300 hover:border-slate-600">Wet Crowd (Steam Stall)</button>
          <button onClick={() => { setTempC(190); setMoisturePct(12); setPh(6.5); setMinutes(4); }} className="rounded-lg border border-orange-500/40 bg-orange-500/15 px-2.5 py-1 font-semibold text-orange-200">Dry Cast-Iron Sear</button>
          <button onClick={() => { setTempC(155); setMoisturePct(20); setPh(8.5); setMinutes(4); }} className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 font-semibold text-amber-200">Alkaline Pretzel / Onion Boost</button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="flex justify-between text-slate-300"><span>Pan Temp</span><strong className="text-orange-300">{tempC}°C</strong></div>
            <input type="range" min={100} max={240} step={5} value={tempC} onChange={(e) => setTempC(Number(e.target.value))} className="w-full accent-orange-400" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="flex justify-between text-slate-300"><span>Surface Moisture</span><strong className="text-sky-300">{moisturePct}%</strong></div>
            <input type="range" min={0} max={90} step={5} value={moisturePct} onChange={(e) => setMoisturePct(Number(e.target.value))} className="w-full accent-sky-400" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="flex justify-between text-slate-300"><span>Surface pH</span><strong className="text-amber-300">{ph.toFixed(1)}</strong></div>
            <input type="range" min={4.0} max={9.5} step={0.2} value={ph} onChange={(e) => setPh(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="flex justify-between text-slate-300"><span>Cook Time</span><strong className="text-emerald-300">{minutes} min</strong></div>
            <input type="range" min={1} max={12} step={1} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="w-full accent-emerald-400" />
          </label>
        </div>

        {maillard && (
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-3 text-xs">
              <div className="flex items-center gap-3">
                <div
                  className="h-14 w-20 shrink-0 rounded-xl border-2 border-white/20 shadow-inner transition-colors"
                  style={{ backgroundColor: maillard.crust_hex }}
                  title="Simulated Sear Crust Tone"
                />
                <div className="flex-1 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                    <div className="text-[10px] text-slate-400">Surface °C</div>
                    <div className="font-bold text-white">{maillard.effective_surface_c}°C</div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                    <div className="text-[10px] text-slate-400">Maillard</div>
                    <div className="font-bold text-orange-300">{maillard.maillard_score}%</div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                    <div className="text-[10px] text-slate-400">Char Risk</div>
                    <div className={`font-bold ${maillard.char_risk > 55 ? "text-rose-400" : "text-emerald-300"}`}>{maillard.char_risk}%</div>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                {maillard.compounds.map((c) => (
                  <div key={c.name} className="space-y-0.5">
                    <div className="flex justify-between text-[11px] text-slate-300">
                      <span>{c.name}</span>
                      <span className="text-orange-300">{c.level}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400 transition-all" style={{ width: `${Math.min(100, c.level)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-orange-500/25 bg-orange-950/20 px-3.5 py-2.5 text-xs text-slate-200">
              {maillard.takeaway}
            </div>
          </>
        )}
      </div>

      {/* Emulsion Microstructure & Mayo Rescue */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-yellow-300">
              <Droplets className="h-4 w-4" />
              Emulsion Droplet &amp; Mayo Rescue
            </div>
            <h3 className="text-base font-bold text-white">Lecithin Coating &amp; Micro-Droplet Tightness</h3>
          </div>
          {emulsion && (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                emulsion.state.includes("Silky")
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                  : emulsion.state.includes("Broken")
                  ? "border-rose-500/40 bg-rose-500/15 text-rose-200"
                  : "border-amber-500/40 bg-amber-500/15 text-amber-200"
              }`}
            >
              {emulsion.state}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <button onClick={() => { setOilPct(65); setEmulsifierLevel(5); setShearEnergy(25); }} className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 font-semibold text-rose-200">No Emulsifier (Broken Slick)</button>
          <button onClick={() => { setOilPct(72); setEmulsifierLevel(75); setShearEnergy(85); }} className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-200">Silky Mayo (Yolk Lecithin + Whisk)</button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="flex justify-between text-slate-300"><span>Oil Fraction</span><strong className="text-yellow-300">{oilPct}%</strong></div>
            <input type="range" min={20} max={85} step={5} value={oilPct} onChange={(e) => setOilPct(Number(e.target.value))} className="w-full accent-yellow-400" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="flex justify-between text-slate-300"><span>Lecithin</span><strong className="text-emerald-300">{emulsifierLevel}%</strong></div>
            <input type="range" min={0} max={100} step={5} value={emulsifierLevel} onChange={(e) => setEmulsifierLevel(Number(e.target.value))} className="w-full accent-emerald-400" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="flex justify-between text-slate-300"><span>Whisk Shear</span><strong className="text-sky-300">{shearEnergy}%</strong></div>
            <input type="range" min={10} max={100} step={5} value={shearEnergy} onChange={(e) => setShearEnergy(Number(e.target.value))} className="w-full accent-sky-400" />
          </label>
        </div>

        {emulsion && (
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <svg viewBox="0 0 280 140" className="h-40 w-full rounded-lg bg-[#0b1322] border border-slate-800/80">
                {emulsion.droplets.map((d, i) => (
                  <circle
                    key={i}
                    cx={d.cx}
                    cy={d.cy}
                    r={d.r}
                    fill="#facc1544"
                    stroke={emulsifierLevel > 30 ? "#34d399" : "#f87171"}
                    strokeWidth="1.5"
                  />
                ))}
              </svg>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <div className="text-[10px] text-slate-400">Mean Droplet</div>
                  <div className="font-bold text-yellow-300">{emulsion.droplet_um} µm</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <div className="text-[10px] text-slate-400">Stability</div>
                  <div className="font-bold text-emerald-300">{emulsion.stability_pct}%</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <div className="text-[10px] text-slate-400">Creaminess</div>
                  <div className="font-bold text-sky-300">{emulsion.viscosity_score}%</div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-yellow-500/25 bg-yellow-950/20 px-3.5 py-2.5 text-xs text-slate-200">
              {emulsion.takeaway}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
