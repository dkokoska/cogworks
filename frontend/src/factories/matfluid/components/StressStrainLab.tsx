import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { MatfluidStressResult } from "../../../core/types";

const MATERIALS = [
  { id: "steel_1045", label: "Steel 1045" },
  { id: "al_6061", label: "Al 6061-T6" },
  { id: "ti_6al4v", label: "Ti-6Al-4V" },
  { id: "cfrp_carbon", label: "Carbon CFRP" },
  { id: "borosilicate_glass", label: "Borosilicate Glass" },
  { id: "elastomer_rubber", label: "Elastomer Rubber" },
];

export function StressStrainLab({
  initialMaterial = "steel_1045",
  initialStrainPct = 0.5,
}: {
  initialMaterial?: string;
  initialStrainPct?: number;
}) {
  const [material, setMaterial] = useState(initialMaterial);
  const [strainPct, setStrainPct] = useState(initialStrainPct);
  const [res, setRes] = useState<MatfluidStressResult | null>(null);

  useEffect(() => {
    setMaterial(initialMaterial);
    setStrainPct(initialStrainPct);
  }, [initialMaterial, initialStrainPct]);

  useEffect(() => {
    cogworksApi.runMatfluidStress({ material, applied_strain_pct: strainPct }).then(setRes);
  }, [material, strainPct]);

  const maxEps = res && res.curve.length > 0 ? Math.max(0.5, res.curve[res.curve.length - 1].strain_pct) : 10;
  const maxSig = res ? Math.max(100, res.uts_mpa * 1.15, ...res.curve.map((p) => p.stress_mpa)) : 800;
  const toX = (e: number) => 52 + (e / maxEps) * 545;
  const toY = (s: number) => 175 - (s / maxSig) * 145;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">Stress–Strain Crystal Tensile &amp; Fracture Lab</h3>
            <p className="text-xs text-slate-400">
              Contrast elastic slope E, plastic dislocation hardening, Griffith brittle snap, and toughness energy area.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {MATERIALS.map((m) => (
              <button
                key={m.id}
                onClick={() => setMaterial(m.id)}
                className={`rounded-lg px-2.5 py-1 font-semibold ${
                  material === m.id
                    ? "border border-sky-400/50 bg-sky-500/20 text-sky-200"
                    : "border border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
          <div className="flex justify-between text-slate-300">
            <span>Applied Tensile Strain ε (%)</span>
            <strong className="text-sky-300">{strainPct.toFixed(2)}%</strong>
          </div>
          <input
            type="range"
            min={0}
            max={16}
            step={0.05}
            value={strainPct}
            onChange={(e) => setStrainPct(Number(e.target.value))}
            className="mt-1.5 w-full accent-sky-400"
          />
        </div>

        {res && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
              <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-2.5 sm:col-span-2">
                <div className="text-slate-400">Structural State ({res.name})</div>
                <div className="mt-0.5 text-sm font-bold text-white">{res.state}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Stress σ / Modulus E</div>
                <div className="mt-0.5 text-base font-bold text-sky-300">{res.current_stress_mpa} MPa · {res.e_gpa} GPa</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Yield / UTS (MPa)</div>
                <div className="mt-0.5 text-base font-bold text-emerald-300">{res.yield_mpa} / {res.uts_mpa}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Toughness Energy</div>
                <div className="mt-0.5 text-base font-bold text-amber-300">{res.toughness_mj_m3} MJ/m³</div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
              <svg viewBox="0 0 620 205" className="w-full">
                <line x1={52} y1={175} x2={598} y2={175} stroke="#334155" />
                <line x1={52} y1={25} x2={52} y2={175} stroke="#334155" />
                {res.curve.length > 1 && (
                  <>
                    <polygon
                      fill="#38bdf8"
                      fillOpacity={0.14}
                      points={`${toX(0)},175 ${res.curve.map((p) => `${toX(p.strain_pct)},${toY(p.stress_mpa)}`).join(" ")} ${toX(res.curve[res.curve.length - 1].strain_pct)},175`}
                    />
                    <polyline
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth={3}
                      points={res.curve.map((p) => `${toX(p.strain_pct)},${toY(p.stress_mpa)}`).join(" ")}
                    />
                  </>
                )}
                <circle cx={toX(Math.min(maxEps, res.applied_strain_pct))} cy={toY(res.current_stress_mpa)} r={6} fill={res.current_stress_mpa === 0 && res.applied_strain_pct > 0 ? "#f43f5e" : "#fbbf24"} stroke="#fff" strokeWidth={1.5} />
                <text x={325} y={196} textAnchor="middle" fill="#94a3b8" fontSize="11">Strain ε (%) — Failure Mechanism: {res.mode}</text>
              </svg>
              <p className="mt-2 text-xs text-slate-300">{res.insight}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
