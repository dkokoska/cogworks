import { useEffect, useState } from "react";
import { Atom, Snowflake } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { GenChemLabAction, GenChemPhaseResult, GenChemVseprResult } from "../../../core/types";

const VSEPR_BUTTONS = [
  { id: "h2o", label: "H₂O" },
  { id: "co2", label: "CO₂" },
  { id: "nh3", label: "NH₃" },
  { id: "ch4", label: "CH₄" },
  { id: "bf3", label: "BF₃" },
  { id: "so2", label: "SO₂" },
  { id: "xef4", label: "XeF₄" },
  { id: "sf6", label: "SF₆" },
];

export function ShapePhaseLab({
  vseprId,
  phasePreset,
}: {
  vseprId?: string;
  phasePreset?: GenChemLabAction["phasePreset"];
}) {
  const [selectedMol, setSelectedMol] = useState(vseprId || "h2o");
  const [vsepr, setVsepr] = useState<GenChemVseprResult | null>(null);

  const [substance, setSubstance] = useState<"water" | "co2">((phasePreset?.substance as "water" | "co2") || "co2");
  const [tempC, setTempC] = useState(phasePreset?.temp_c ?? 42);
  const [pressureAtm, setPressureAtm] = useState(phasePreset?.pressure_atm ?? 85);
  const [phaseRes, setPhaseRes] = useState<GenChemPhaseResult | null>(null);

  useEffect(() => {
    if (vseprId) setSelectedMol(vseprId);
  }, [vseprId]);

  useEffect(() => {
    if (phasePreset) {
      setSubstance((phasePreset.substance as "water" | "co2") || "co2");
      setTempC(phasePreset.temp_c);
      setPressureAtm(phasePreset.pressure_atm);
    }
  }, [phasePreset]);

  useEffect(() => {
    cogworksApi.analyzeGenChemVsepr(selectedMol).then(setVsepr).catch(() => {});
  }, [selectedMol]);

  useEffect(() => {
    cogworksApi.simulateGenChemPhase({ substance, temp_c: tempC, pressure_atm: pressureAtm }).then(setPhaseRes).catch(() => {});
  }, [substance, tempC, pressureAtm]);

  const phaseColor =
    phaseRes?.phase.includes("Supercritical")
      ? "border-purple-500/50 bg-purple-500/15 text-purple-200"
      : phaseRes?.phase.includes("Solid")
      ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-200"
      : phaseRes?.phase.includes("Liquid")
      ? "border-sky-500/50 bg-sky-500/15 text-sky-200"
      : "border-amber-500/50 bg-amber-500/15 text-amber-200";

  // Normalized coordinates for Phase SVG [x: 40..300 for T, y: 170..20 for log-pressure]
  const tMin = substance === "co2" ? -100 : -40;
  const tMax = substance === "co2" ? 80 : 420;
  const xPos = (tc: number) => 36 + Math.max(0, Math.min(1, (tc - tMin) / (tMax - tMin))) * 260;
  const yPos = (patm: number) => {
    const logP = Math.log10(Math.max(0.005, patm));
    const norm = Math.max(0, Math.min(1, (logP - -2.3) / (2.4 - -2.3)));
    return 175 - norm * 150;
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* VSEPR 3D Geometry & Polarity Studio */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
              <Atom className="h-4 w-4" />
              VSEPR 3D Geometry &amp; Dipoles
            </div>
            <h3 className="text-base font-bold text-white">Electron Clouds Sculpt Molecular Polarity</h3>
          </div>
          {vsepr && (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                vsepr.polar
                  ? "border-sky-500/40 bg-sky-500/15 text-sky-200"
                  : "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
              }`}
            >
              {vsepr.polar ? "Net Dipole · POLAR" : "Balanced · NONPOLAR"}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {VSEPR_BUTTONS.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelectedMol(m.id)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                selectedMol === m.id
                  ? "border-sky-400 bg-sky-500/20 text-sky-100"
                  : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {vsepr && (
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex flex-col items-center">
              <svg viewBox="0 0 280 200" className="h-48 w-full max-w-[300px]">
                <defs>
                  <radialGradient id="centralGlow" cx="40%" cy="35%" r="60%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#0369a1" />
                  </radialGradient>
                </defs>
                {vsepr.nodes.map((node, idx) => {
                  const rad = (node.angle_deg * Math.PI) / 180;
                  const nx = 140 + Math.cos(rad) * (72 * node.dist);
                  const ny = 100 - Math.sin(rad) * (72 * node.dist);
                  if (node.type === "lone_pair") {
                    return (
                      <g key={idx}>
                        <line x1={140} y1={100} x2={nx} y2={ny} stroke="#a855f7" strokeWidth="2" strokeDasharray="4 3" opacity="0.6" />
                        <ellipse
                          cx={nx}
                          cy={ny}
                          rx="18"
                          ry="12"
                          transform={`rotate(${-node.angle_deg} ${nx} ${ny})`}
                          fill="#a855f733"
                          stroke="#c084fc"
                          strokeWidth="1.5"
                        />
                        <text x={nx} y={ny + 3.5} textAnchor="middle" fill="#e9d5ff" fontSize="9.5" fontWeight="700">
                          ••
                        </text>
                      </g>
                    );
                  }
                  return (
                    <g key={idx}>
                      <line x1={140} y1={100} x2={nx} y2={ny} stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
                      <circle cx={nx} cy={ny} r="17" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
                      <text x={nx} y={ny + 4} textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="700">
                        {node.label}
                      </text>
                      {node.charge !== "0" && (
                        <text x={nx + 16} y={ny - 12} fill={node.charge.includes("+") ? "#f43f5e" : "#38bdf8"} fontSize="9" fontWeight="700">
                          {node.charge}
                        </text>
                      )}
                    </g>
                  );
                })}
                <circle cx={140} cy={100} r="22" fill="url(#centralGlow)" stroke="#bae6fd" strokeWidth="2" />
                <text x={140} y={105} textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">
                  {vsepr.central}
                </text>
              </svg>

              <div className="mt-2 grid w-full grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <div className="text-[10px] text-slate-400">Molecular Shape</div>
                  <div className="font-bold text-white">{vsepr.molecular_geometry}</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <div className="text-[10px] text-slate-400">Bond Angle</div>
                  <div className="font-bold text-sky-300">{vsepr.bond_angle}</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                  <div className="text-[10px] text-slate-400">Hybrid / Regions</div>
                  <div className="font-bold text-purple-300">{vsepr.hybridization} ({vsepr.bonding_pairs}B + {vsepr.lone_pairs}LP)</div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-sky-500/25 bg-sky-950/20 px-3.5 py-2.5 text-xs text-slate-200">
              <strong className="text-sky-300">{vsepr.formula} ({vsepr.name}):</strong> {vsepr.dipole_note}
            </div>
          </>
        )}
      </div>

      {/* Phase Diagram & Supercritical Explorer */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              <Snowflake className="h-4 w-4" />
              Phase Diagram &amp; Critical Point
            </div>
            <h3 className="text-base font-bold text-white">Solid, Liquid, Gas &amp; Supercritical Fluid</h3>
          </div>
          {phaseRes && (
            <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${phaseColor}`}>
              {phaseRes.phase}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setSubstance("co2"); setTempC(42); setPressureAtm(85); }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${substance === "co2" ? "border-indigo-400 bg-indigo-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-400"}`}
          >
            CO₂ (Triple 5.11 atm)
          </button>
          <button
            onClick={() => { setSubstance("water"); setTempC(115); setPressureAtm(2.0); }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${substance === "water" ? "border-indigo-400 bg-indigo-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-400"}`}
          >
            Water (Triple 0.006 atm)
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="flex justify-between text-slate-300">
              <span>Temperature</span>
              <strong className="text-sky-300">{tempC}°C ({phaseRes?.temp_k ?? (tempC + 273.15).toFixed(1)} K)</strong>
            </div>
            <input
              type="range"
              min={substance === "co2" ? -95 : -30}
              max={substance === "co2" ? 75 : 410}
              step={1}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="flex justify-between text-slate-300">
              <span>Pressure</span>
              <strong className="text-indigo-300">{pressureAtm} atm</strong>
            </div>
            <input
              type="range"
              min={0.1}
              max={240}
              step={0.5}
              value={pressureAtm}
              onChange={(e) => setPressureAtm(Number(e.target.value))}
              className="w-full accent-indigo-400"
            />
          </label>
        </div>

        {phaseRes && (
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <svg viewBox="0 0 315 200" className="h-44 w-full">
                {/* Axes */}
                <line x1={34} y1={18} x2={34} y2={178} stroke="#475569" strokeWidth="1.5" />
                <line x1={34} y1={178} x2={302} y2={178} stroke="#475569" strokeWidth="1.5" />
                <text x={165} y={195} textAnchor="middle" fill="#94a3b8" fontSize="9.5">Temperature (°C)</text>
                <text x={12} y={100} textAnchor="middle" fill="#94a3b8" fontSize="9.5" transform="rotate(-90 12 100)">log₁₀ P (atm)</text>

                {/* Triple to Critical boundary */}
                <line
                  x1={xPos(phaseRes.triple_point.temp_c)}
                  y1={yPos(phaseRes.triple_point.pressure_atm)}
                  x2={xPos(phaseRes.critical_point.temp_c)}
                  y2={yPos(phaseRes.critical_point.pressure_atm)}
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeDasharray="4 2"
                />
                {/* Solid-Liquid vertical-ish boundary */}
                <line
                  x1={xPos(phaseRes.triple_point.temp_c)}
                  y1={yPos(phaseRes.triple_point.pressure_atm)}
                  x2={xPos(phaseRes.triple_point.temp_c + (substance === "water" ? -8 : 12))}
                  y2={20}
                  stroke="#22d3ee"
                  strokeWidth="2"
                />
                {/* Solid-Gas sublimation boundary */}
                <line
                  x1={38}
                  y1={174}
                  x2={xPos(phaseRes.triple_point.temp_c)}
                  y2={yPos(phaseRes.triple_point.pressure_atm)}
                  stroke="#f59e0b"
                  strokeWidth="2"
                />

                {/* Critical shaded supercritical box */}
                <rect
                  x={xPos(phaseRes.critical_point.temp_c)}
                  y={18}
                  width={Math.max(10, 300 - xPos(phaseRes.critical_point.temp_c))}
                  height={Math.max(10, yPos(phaseRes.critical_point.pressure_atm) - 18)}
                  fill="#a855f71c"
                  stroke="#c084fc"
                  strokeDasharray="3 3"
                />

                {/* Triple & Critical markers */}
                <circle cx={xPos(phaseRes.triple_point.temp_c)} cy={yPos(phaseRes.triple_point.pressure_atm)} r="4" fill="#fbbf24" />
                <text x={xPos(phaseRes.triple_point.temp_c) + 5} y={yPos(phaseRes.triple_point.pressure_atm) + 11} fill="#fde68a" fontSize="8.5">Triple</text>
                <circle cx={xPos(phaseRes.critical_point.temp_c)} cy={yPos(phaseRes.critical_point.pressure_atm)} r="4.5" fill="#c084fc" />
                <text x={xPos(phaseRes.critical_point.temp_c) - 6} y={yPos(phaseRes.critical_point.pressure_atm) - 6} textAnchor="end" fill="#e9d5ff" fontSize="8.5">Critical</text>

                {/* Live State Point */}
                <circle cx={xPos(phaseRes.temp_c)} cy={yPos(phaseRes.pressure_atm)} r="6" fill="#38bdf8" stroke="#ffffff" strokeWidth="2" />
              </svg>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <span>Ideal Molar Volume (PV=nRT): <strong className="text-white">{phaseRes.ideal_molar_volume_l ?? "—"} L/mol</strong></span>
                <button
                  onClick={() => { setSubstance("co2"); setTempC(-60); setPressureAtm(1); }}
                  className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20"
                >
                  Snap Dry Ice Sublimation (1 atm)
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-indigo-500/25 bg-indigo-950/20 px-3.5 py-2.5 text-xs text-slate-200">
              {phaseRes.takeaway}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
