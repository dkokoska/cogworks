import { useEffect, useState } from "react";
import { Flame, ShieldAlert } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { PhysiologyEndoImmuneResult } from "../../../core/types";

export function EndoImmuneLab({
  initialMode = "glucose",
  initialCarbs = 75,
  initialSensitivity = 1.0,
  initialBeta = 1.0,
  initialExposure = "primary",
}: {
  initialMode?: "glucose" | "immune";
  initialCarbs?: number;
  initialSensitivity?: number;
  initialBeta?: number;
  initialExposure?: "primary" | "secondary";
}) {
  const [mode, setMode] = useState<"glucose" | "immune">(initialMode);
  const [carbs, setCarbs] = useState(initialCarbs);
  const [sensitivity, setSensitivity] = useState(initialSensitivity);
  const [beta, setBeta] = useState(initialBeta);
  const [exposure, setExposure] = useState<"primary" | "secondary">(initialExposure);
  const [dose, setDose] = useState(1.0);
  const [data, setData] = useState<PhysiologyEndoImmuneResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setCarbs(initialCarbs);
    setSensitivity(initialSensitivity);
    setBeta(initialBeta);
    setExposure(initialExposure);
  }, [initialMode, initialCarbs, initialSensitivity, initialBeta, initialExposure]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .analyzePhysiologyEndoImmune({
        mode,
        carb_load_g: carbs,
        insulin_sensitivity: sensitivity,
        beta_cell_capacity: beta,
        exposure_type: exposure,
        antigen_dose: dose,
      })
      .then((res) => {
        if (alive) setData(res);
      });
    return () => {
      alive = false;
    };
  }, [mode, carbs, sensitivity, beta, exposure, dose]);

  const w = 640;
  const h = 270;
  const padL = 48;
  const padR = 20;
  const padT = 20;
  const padB = 34;

  const gSeries = data?.glucose_series || [];
  const gx = (t: number) => padL + (t / 360) * (w - padL - padR);
  const gy = (val: number, maxVal = 360) => h - padB - (Math.min(maxVal, Math.max(0, val)) / maxVal) * (h - padT - padB);

  const iSeries = data?.immune_series || [];
  const ix = (d: number) => padL + (d / 28) * (w - padL - padR);
  const iy = (val: number, maxVal = 400) => h - padB - (Math.min(maxVal, Math.max(0, val)) / maxVal) * (h - padT - padB);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-amber-500/30 bg-slate-900/90 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Endocrine Metabolic Loops &amp; Adaptive Immune Kinetics
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-white">
              {mode === "glucose" ? "Post-Meal Glucose–Insulin–Glucagon Homeostasis" : "Primary Naive Response vs Secondary Anamnestic IgG Memory"}
            </h3>
          </div>
          <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-1 text-xs">
            <button
              type="button"
              onClick={() => setMode("glucose")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold ${mode === "glucose" ? "bg-amber-500/20 text-amber-200" : "text-slate-400"}`}
            >
              <Flame className="h-3.5 w-3.5" /> Endocrine Glucose
            </button>
            <button
              type="button"
              onClick={() => setMode("immune")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold ${mode === "immune" ? "bg-purple-500/20 text-purple-200" : "text-slate-400"}`}
            >
              <ShieldAlert className="h-3.5 w-3.5" /> Adaptive Immunity
            </button>
          </div>
        </div>

        {mode === "glucose" ? (
          <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 lg:col-span-4 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "Healthy 75g", c: 75, s: 1.0, b: 1.0 },
                  { label: "Type 1 (No β-cells)", c: 75, s: 1.0, b: 0.08 },
                  { label: "Type 2 (Resistant)", c: 75, s: 0.25, b: 1.15 },
                  { label: "Fasting", c: 0, s: 1.0, b: 1.0 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setCarbs(p.c);
                      setSensitivity(p.s);
                      setBeta(p.b);
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-semibold text-slate-200 hover:border-amber-400/60"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Carb Load</span><span className="font-mono text-amber-300">{carbs} g</span></div>
                <input type="range" min={0} max={140} step={5} value={carbs} onChange={(e) => setCarbs(Number(e.target.value))} className="w-full accent-amber-400" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Peripheral GLUT4 Sensitivity</span><span className="font-mono text-emerald-300">{sensitivity.toFixed(2)}×</span></div>
                <input type="range" min={0.2} max={1.5} step={0.05} value={sensitivity} onChange={(e) => setSensitivity(Number(e.target.value))} className="w-full accent-emerald-400" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>β-Cell Insulin Reserve</span><span className="font-mono text-sky-300">{beta.toFixed(2)}×</span></div>
                <input type="range" min={0.05} max={1.4} step={0.05} value={beta} onChange={(e) => setBeta(Number(e.target.value))} className="w-full accent-sky-400" />
              </label>
              {data?.peak_glucose_mg_dl !== undefined && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-3 space-y-1">
                  <div className="font-bold text-amber-200">{data.ogtt_status}</div>
                  <div>Peak: <strong className="text-white">{data.peak_glucose_mg_dl} mg/dL</strong> · 2-hr: <strong className="text-white">{data.two_hr_glucose_mg_dl} mg/dL</strong></div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3 lg:col-span-8">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
                <span>6-Hour Post-Prandial Feedback</span>
                <div className="flex gap-3 font-semibold">
                  <span className="text-amber-300">● Glucose (mg/dL)</span>
                  <span className="text-sky-300">● Insulin (μU/mL ×2)</span>
                  <span className="text-rose-300">● Glucagon (pg/mL)</span>
                </div>
              </div>
              <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-lg bg-[#050811]">
                <line x1={padL} y1={gy(180)} x2={w - padR} y2={gy(180)} stroke="#ef4444" strokeOpacity={0.35} strokeDasharray="4 4" />
                <text x={padL + 6} y={gy(180) - 4} fontSize={9.5} fill="#fca5a5">Renal Glucosuria Threshold (~180 mg/dL)</text>
                {gSeries.length > 1 && (
                  <>
                    <path d={gSeries.map((p, i) => `${i === 0 ? "M" : "L"} ${gx(p.t_min)} ${gy(p.glucose_mg_dl)}`).join(" ")} fill="none" stroke="#f59e0b" strokeWidth={2.8} />
                    <path d={gSeries.map((p, i) => `${i === 0 ? "M" : "L"} ${gx(p.t_min)} ${gy(p.insulin_uu_ml * 2.0)}`).join(" ")} fill="none" stroke="#38bdf8" strokeWidth={2.2} />
                    <path d={gSeries.map((p, i) => `${i === 0 ? "M" : "L"} ${gx(p.t_min)} ${gy(p.glucagon_pg_ml)}`).join(" ")} fill="none" stroke="#fb7185" strokeWidth={1.8} strokeDasharray="3 3" />
                  </>
                )}
                <text x={w / 2} y={h - 6} textAnchor="middle" fontSize={10} fill="#94a3b8">Minutes After Meal (0 – 360 min)</text>
              </svg>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 lg:col-span-4 text-xs">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setExposure("primary")}
                  className={`flex-1 rounded-lg border px-3 py-2 font-bold ${exposure === "primary" ? "border-purple-400 bg-purple-500/20 text-white" : "border-slate-700 bg-slate-900 text-slate-400"}`}
                >
                  Primary Naive
                </button>
                <button
                  type="button"
                  onClick={() => setExposure("secondary")}
                  className={`flex-1 rounded-lg border px-3 py-2 font-bold ${exposure === "secondary" ? "border-emerald-400 bg-emerald-500/20 text-white" : "border-slate-700 bg-slate-900 text-slate-400"}`}
                >
                  Secondary Memory
                </button>
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Antigen Challenge Dose</span><span className="font-mono text-purple-300">{dose.toFixed(1)}×</span></div>
                <input type="range" min={0.5} max={1.8} step={0.1} value={dose} onChange={(e) => setDose(Number(e.target.value))} className="w-full accent-purple-400" />
              </label>
              <div className="rounded-lg border border-slate-800 bg-slate-900 p-3 space-y-1.5">
                <div className="font-bold text-purple-200">MHC Rule of 8</div>
                <div><strong>MHC Class I (1×8=8):</strong> All nucleated cells → CD8+ cytotoxic T cells kill viral factories.</div>
                <div><strong>MHC Class II (2×4=8):</strong> APCs (Dendritic/B/Macrophage) → CD4+ Helpers orchestrate IgG memory.</div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3 lg:col-span-8">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
                <span>28-Day Antibody &amp; Pathogen Kinetics</span>
                <div className="flex gap-3 font-semibold">
                  <span className="text-emerald-300">● IgG Memory Titer</span>
                  <span className="text-sky-300">● IgM Early Titer</span>
                  <span className="text-rose-400">● Viral Load</span>
                </div>
              </div>
              <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-lg bg-[#050811]">
                {iSeries.length > 1 && (
                  <>
                    <path d={iSeries.map((p, i) => `${i === 0 ? "M" : "L"} ${ix(p.day)} ${iy(p.igg_titer, 450)}`).join(" ")} fill="none" stroke="#10b981" strokeWidth={3} />
                    <path d={iSeries.map((p, i) => `${i === 0 ? "M" : "L"} ${ix(p.day)} ${iy(p.igm_titer, 450)}`).join(" ")} fill="none" stroke="#38bdf8" strokeWidth={2.2} />
                    <path d={iSeries.map((p, i) => `${i === 0 ? "M" : "L"} ${ix(p.day)} ${iy(p.viral_load * 3.0, 450)}`).join(" ")} fill="none" stroke="#f43f5e" strokeWidth={2} strokeDasharray="4 3" />
                  </>
                )}
                <text x={w / 2} y={h - 6} textAnchor="middle" fontSize={10} fill="#94a3b8">Days Post-Exposure (0 – 28 Days) · Lag: {data?.lag_days ?? "—"}d</text>
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
