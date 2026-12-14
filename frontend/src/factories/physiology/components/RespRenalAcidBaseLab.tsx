import { useEffect, useState } from "react";
import { Droplets, Wind } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { PhysiologyRespRenalResult } from "../../../core/types";

export function RespRenalAcidBaseLab({
  initialHbType = "adult",
  initialPh = 7.4,
  initialPaco2 = 40,
  initialHco3 = 24,
  initialTemp = 37,
  initialBpg = 1.0,
}: {
  initialHbType?: string;
  initialPh?: number;
  initialPaco2?: number;
  initialHco3?: number;
  initialTemp?: number;
  initialBpg?: number;
}) {
  const [hbType, setHbType] = useState(initialHbType);
  const [pao2, setPao2] = useState(95);
  const [ph, setPh] = useState(initialPh);
  const [paco2, setPaco2] = useState(initialPaco2);
  const [hco3, setHco3] = useState(initialHco3);
  const [temp, setTemp] = useState(initialTemp);
  const [bpg, setBpg] = useState(initialBpg);
  const [data, setData] = useState<PhysiologyRespRenalResult | null>(null);

  useEffect(() => {
    setHbType(initialHbType);
    setPh(initialPh);
    setPaco2(initialPaco2);
    setHco3(initialHco3);
    setTemp(initialTemp);
    setBpg(initialBpg);
  }, [initialHbType, initialPh, initialPaco2, initialHco3, initialTemp, initialBpg]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .analyzePhysiologyRespRenal({
        pao2_mmhg: pao2,
        ph,
        paco2_mmhg: paco2,
        hco3_meq: hco3,
        temp_c: temp,
        bpg_factor: bpg,
        hb_type: hbType,
      })
      .then((res) => {
        if (alive) setData(res);
      });
    return () => {
      alive = false;
    };
  }, [pao2, ph, paco2, hco3, temp, bpg, hbType]);

  const w = 520;
  const h = 280;
  const padL = 44;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const mx = (p: number) => padL + (Math.min(120, Math.max(0, p)) / 120) * (w - padL - padR);
  const my = (s: number) => h - padB - (Math.min(100, Math.max(0, s)) / 100) * (h - padT - padB);

  const pts = data?.o2_curve || [];
  const curvePath = pts.length ? pts.map((pt, i) => `${i === 0 ? "M" : "L"} ${mx(pt.po2_mmhg).toFixed(1)} ${my(pt.saturation_pct).toFixed(1)}`).join(" ") : "";
  const refPath = pts.length ? pts.map((pt, i) => `${i === 0 ? "M" : "L"} ${mx(pt.po2_mmhg).toFixed(1)} ${my(pt.baseline_adult_pct).toFixed(1)}`).join(" ") : "";

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Bohr O2 Dissociation Panel */}
        <div className="space-y-4 rounded-2xl border border-sky-500/30 bg-slate-900/90 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
                <Wind className="h-4 w-4" /> Hemoglobin O₂ Dissociation &amp; Bohr Shift
              </div>
              <h3 className="mt-1 text-base font-extrabold text-white">CADET Faces Right (Release O₂) vs Left (Hold O₂)</h3>
            </div>
            <div className="flex gap-1.5 text-xs">
              {[
                { id: "adult", label: "Adult HbA" },
                { id: "fetal", label: "Fetal HbF" },
                { id: "myoglobin", label: "Myoglobin" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setHbType(opt.id)}
                  className={`rounded-lg border px-2.5 py-1 font-semibold ${
                    hbType === opt.id ? "border-sky-400 bg-sky-500/20 text-white" : "border-slate-700 bg-slate-950 text-slate-400"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-xl border border-slate-800 bg-[#050811]">
            {[25, 50, 75, 100].map((s) => (
              <g key={s}>
                <line x1={padL} y1={my(s)} x2={w - padR} y2={my(s)} stroke="#1e293b" strokeDasharray="3 3" />
                <text x={padL - 8} y={my(s) + 4} textAnchor="end" fontSize={10} fill="#64748b">{s}%</text>
              </g>
            ))}
            {[20, 40, 60, 80, 100].map((p) => (
              <g key={p}>
                <line x1={mx(p)} y1={padT} x2={mx(p)} y2={h - padB} stroke="#1e293b" strokeDasharray="3 3" />
                <text x={mx(p)} y={h - padB + 15} textAnchor="middle" fontSize={10} fill="#64748b">{p}</text>
              </g>
            ))}
            <line x1={mx(40)} y1={padT} x2={mx(40)} y2={h - padB} stroke="#f59e0b" strokeOpacity={0.35} strokeDasharray="4 4" />
            <text x={mx(40) + 4} y={padT + 14} fontSize={9.5} fill="#fbbf24">Venous 40 mmHg</text>
            {refPath && <path d={refPath} fill="none" stroke="#475569" strokeWidth={1.8} strokeDasharray="4 4" />}
            {curvePath && <path d={curvePath} fill="none" stroke="#38bdf8" strokeWidth={3} />}
            {data && (
              <>
                <circle cx={mx(pao2)} cy={my(data.arterial_sat_pct)} r={5} fill="#10b981" stroke="#fff" strokeWidth={1.3} />
                <circle cx={mx(40)} cy={my(data.venous_sat_pct)} r={5} fill="#f43f5e" stroke="#fff" strokeWidth={1.3} />
              </>
            )}
            <text x={w / 2} y={h - 5} textAnchor="middle" fontSize={10} fill="#94a3b8">Partial Pressure PO₂ (mmHg) · Dashed Gray = Normal HbA</text>
          </svg>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between"><span>Arterial PO₂</span><span className="font-mono text-emerald-300">{pao2} mmHg</span></div>
              <input type="range" min={35} max={115} step={1} value={pao2} onChange={(e) => setPao2(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between"><span>Tissue Blood pH (Bohr)</span><span className="font-mono text-sky-300">{ph.toFixed(2)}</span></div>
              <input type="range" min={6.95} max={7.65} step={0.05} value={ph} onChange={(e) => setPh(Number(e.target.value))} className="w-full accent-sky-400" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between"><span>Temperature (°C)</span><span className="font-mono text-rose-300">{temp.toFixed(1)} °C</span></div>
              <input type="range" min={33} max={41} step={0.5} value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="w-full accent-rose-400" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between"><span>2,3-BPG Multiplier</span><span className="font-mono text-amber-300">{bpg.toFixed(2)}×</span></div>
              <input type="range" min={0.4} max={1.8} step={0.1} value={bpg} onChange={(e) => setBpg(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>
          </div>

          {data && (
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Shifted P₅₀</div>
                <div className="font-mono text-sm font-extrabold text-sky-300">{data.p50_mmhg} mmHg</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">O₂ Delivered (Art−Ven)</div>
                <div className="font-mono text-sm font-extrabold text-emerald-300">{data.o2_unloaded_pct}%</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Shift Direction</div>
                <div className="truncate font-semibold text-amber-200">{data.shift_direction.split("(")[0]}</div>
              </div>
            </div>
          )}
        </div>

        {/* Renal ABG & Winter's Compensation Panel */}
        <div className="space-y-4 rounded-2xl border border-teal-500/30 bg-slate-900/90 p-5 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-300">
              <Droplets className="h-4 w-4" /> Renal Nephron &amp; ABG Acid-Base Analyzer
            </div>
            <h3 className="mt-1 text-base font-extrabold text-white">Henderson-Hasselbalch &amp; Winter&apos;s Rule</h3>
          </div>

          <div className="flex flex-wrap gap-1.5 text-xs">
            {[
              { label: "Normal", co2: 40, bicarb: 24 },
              { label: "DKA Metabolic Acidosis", co2: 29, bicarb: 14 },
              { label: "Hypoventilation Resp Acid", co2: 64, bicarb: 26 },
              { label: "Panic Hyperventilation", co2: 22, bicarb: 23 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setPaco2(p.co2);
                  setHco3(p.bicarb);
                }}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-semibold text-slate-200 hover:border-teal-400/60"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Alveolar Ventilation PaCO₂ (Normal 35–45)</span><span className="font-mono font-bold text-sky-300">{paco2} mmHg</span></div>
              <input type="range" min={16} max={85} step={1} value={paco2} onChange={(e) => setPaco2(Number(e.target.value))} className="w-full accent-sky-400" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Renal Bicarbonate [HCO₃⁻] (Normal 22–26)</span><span className="font-mono font-bold text-teal-300">{hco3} mEq/L</span></div>
              <input type="range" min={8} max={44} step={1} value={hco3} onChange={(e) => setHco3(Number(e.target.value))} className="w-full accent-teal-400" />
            </label>
          </div>

          {data && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="text-[10px] uppercase text-slate-400">Calculated Arterial pH</div>
                  <div className={`font-mono text-2xl font-black ${data.calculated_ph < 7.35 ? "text-rose-400" : data.calculated_ph > 7.45 ? "text-amber-300" : "text-emerald-300"}`}>
                    {data.calculated_ph.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="text-[10px] uppercase text-slate-400">Winter&apos;s Expected PaCO₂</div>
                  <div className="font-mono text-2xl font-black text-cyan-300">{data.winters_expected_paco2}</div>
                  <div className="text-[10px] text-slate-400">1.5·[HCO₃⁻] + 8 mmHg</div>
                </div>
              </div>
              <div className="rounded-xl border border-teal-500/30 bg-teal-950/20 p-3 text-xs space-y-1">
                <div className="font-bold text-teal-200">{data.primary_disorder}</div>
                <p className="text-slate-300 leading-relaxed">{data.compensation_note}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-[11px] text-slate-300 space-y-1">
                <div className="font-bold text-white">Loop of Henle Countercurrent Summary</div>
                <p>Descending limb leaks H₂O into salty 1,200 mOsm medulla · Thick Ascending pumps Na⁺/K⁺/2Cl⁻ out impermeably · ADH inserts collecting-duct AQP2 pores · Aldosterone upregulates ENaC Na⁺ rescue.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
