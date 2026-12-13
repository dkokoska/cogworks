import { useEffect, useState } from "react";
import { Activity, Pill } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { BiochemKineticsResult, BiochemLabAction } from "../../../core/types";

export function EnzymeDrugLab({
  kineticsPreset,
}: {
  kineticsPreset?: BiochemLabAction["kineticsPreset"];
}) {
  const [vmax, setVmax] = useState(kineticsPreset?.vmax ?? 100);
  const [km, setKm] = useState(kineticsPreset?.km ?? 20);
  const [inhibitorType, setInhibitorType] = useState(kineticsPreset?.inhibitor_type || "competitive");
  const [inhibitorConc, setInhibitorConc] = useState(kineticsPreset?.inhibitor_conc ?? 30);
  const [ki, setKi] = useState(kineticsPreset?.ki ?? 15);
  const [res, setRes] = useState<BiochemKineticsResult | null>(null);

  useEffect(() => {
    if (kineticsPreset) {
      setVmax(kineticsPreset.vmax);
      setKm(kineticsPreset.km);
      setInhibitorType(kineticsPreset.inhibitor_type);
      setInhibitorConc(kineticsPreset.inhibitor_conc);
      setKi(kineticsPreset.ki);
    }
  }, [kineticsPreset]);

  useEffect(() => {
    cogworksApi
      .simulateBiochemKinetics({
        vmax,
        km,
        inhibitor_type: inhibitorType,
        inhibitor_conc: inhibitorConc,
        ki,
      })
      .then(setRes)
      .catch(() => {});
  }, [vmax, km, inhibitorType, inhibitorConc, ki]);

  const maxS = res?.curve[res.curve.length - 1]?.s || 160;
  const maxY = Math.max(vmax * 1.08, 40);
  const toX = (s: number) => 42 + (s / maxS) * 390;
  const toY = (v: number) => 205 - (v / maxY) * 180;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Controls */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-300">
            <Pill className="h-4 w-4" />
            Michaelis–Menten &amp; Inhibitor Mode
          </div>
          <h3 className="text-base font-bold text-white">Test How Drugs Shape Enzyme Speed</h3>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          {[
            { id: "none", label: "Uninhibited Baseline" },
            { id: "competitive", label: "Competitive" },
            { id: "noncompetitive", label: "Non-Competitive" },
            { id: "uncompetitive", label: "Uncompetitive" },
          ].map((mode) => (
            <button
              key={mode.id}
              onClick={() => setInhibitorType(mode.id)}
              className={`rounded-xl border px-3 py-2 font-semibold transition ${
                inhibitorType === mode.id
                  ? "border-violet-400 bg-violet-500/20 text-white"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="space-y-2.5 text-xs">
          <label className="block space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="flex justify-between text-slate-300">
              <span>Intrinsic Vmax</span>
              <strong className="text-violet-300">{vmax} µM/s</strong>
            </div>
            <input type="range" min={40} max={220} step={10} value={vmax} onChange={(e) => setVmax(Number(e.target.value))} className="w-full accent-violet-400" />
          </label>

          <label className="block space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="flex justify-between text-slate-300">
              <span>Intrinsic Km (Half-Max Substrate)</span>
              <strong className="text-sky-300">{km} µM</strong>
            </div>
            <input type="range" min={5} max={80} step={5} value={km} onChange={(e) => setKm(Number(e.target.value))} className="w-full accent-sky-400" />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="block space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="flex justify-between text-slate-300">
                <span>Drug [I]</span>
                <strong className="text-pink-300">{inhibitorConc} µM</strong>
              </div>
              <input type="range" min={0} max={100} step={5} value={inhibitorConc} onChange={(e) => setInhibitorConc(Number(e.target.value))} className="w-full accent-pink-400" />
            </label>
            <label className="block space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="flex justify-between text-slate-300">
                <span>Affinity Ki</span>
                <strong className="text-emerald-300">{ki} µM</strong>
              </div>
              <input type="range" min={5} max={60} step={5} value={ki} onChange={(e) => setKi(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
          </div>
        </div>
      </div>

      {/* Live Kinetics Plot */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <Activity className="h-4 w-4" />
            Velocity v₀ vs. Substrate [S]
          </div>
          {res && (
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-lg border border-violet-500/40 bg-violet-500/15 px-2.5 py-1 font-semibold text-violet-200">
                Vmax_app: {res.vmax_app} µM/s
              </span>
              <span className="rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 font-semibold text-sky-200">
                Km_app: {res.km_app} µM
              </span>
            </div>
          )}
        </div>

        {res && (
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <svg viewBox="0 0 450 230" className="h-60 w-full">
                <line x1={42} y1={20} x2={42} y2={205} stroke="#475569" strokeWidth="1.5" />
                <line x1={42} y1={205} x2={435} y2={205} stroke="#475569" strokeWidth="1.5" />
                <text x={238} y={224} textAnchor="middle" fill="#94a3b8" fontSize="10">Substrate Concentration [S] (µM)</text>
                <text x={14} y={115} textAnchor="middle" fill="#94a3b8" fontSize="10" transform="rotate(-90 14 115)">Reaction Speed v₀</text>

                {/* Vmax guide */}
                <line x1={42} y1={toY(vmax)} x2={435} y2={toY(vmax)} stroke="#475569" strokeDasharray="4 3" />
                <text x={432} y={toY(vmax) - 4} textAnchor="end" fill="#94a3b8" fontSize="9">Baseline Vmax ({vmax})</text>

                {/* Vmax_app guide if lower */}
                {res.vmax_app < vmax - 1 && (
                  <>
                    <line x1={42} y1={toY(res.vmax_app)} x2={435} y2={toY(res.vmax_app)} stroke="#c084fc" strokeDasharray="3 3" opacity="0.6" />
                    <text x={432} y={toY(res.vmax_app) + 11} textAnchor="end" fill="#d8b4fe" fontSize="9">Inhibited Vmax_app ({res.vmax_app})</text>
                  </>
                )}

                {/* Baseline curve */}
                <polyline
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  points={res.curve.map((pt) => `${toX(pt.s).toFixed(1)},${toY(pt.v_baseline).toFixed(1)}`).join(" ")}
                />

                {/* Inhibited curve */}
                <polyline
                  fill="none"
                  stroke="#a855f7"
                  strokeWidth="3"
                  points={res.curve.map((pt) => `${toX(pt.s).toFixed(1)},${toY(pt.v_inhibited).toFixed(1)}`).join(" ")}
                />

                {/* Half-Vmax marker on inhibited curve */}
                <circle
                  cx={toX(res.km_app)}
                  cy={toY(res.vmax_app / 2)}
                  r="5"
                  fill="#38bdf8"
                  stroke="#ffffff"
                  strokeWidth="1.8"
                />
              </svg>

              <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 bg-slate-400 inline-block border-t border-dashed" /> Uninhibited Baseline</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-1 w-4 rounded bg-purple-500 inline-block" /> With Drug Inhibitor</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sky-400 inline-block" /> Half-Max Velocity (Km_app = {res.km_app})</span>
              </div>
            </div>

            <div className="rounded-xl border border-violet-500/25 bg-violet-950/20 px-4 py-3 text-xs leading-relaxed text-slate-200">
              <strong className="text-violet-300">Mechanistic Takeaway:</strong> {res.takeaway}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
