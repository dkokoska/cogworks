import { useMemo, useState } from "react";

export function ConsciousnessPhiWorkspaceLab() {
  const [arousalGain, setArousalGain] = useState(0.82);
  const [callosumIntact, setCallosumIntact] = useState(true);
  const [sensoryInput, setSensoryInput] = useState(0.75);

  const metrics = useMemo(() => {
    const igniteDrive = sensoryInput * arousalGain * (callosumIntact ? 1.0 : 0.72);
    const ignited = igniteDrive >= 0.45;
    const gnwScore = Math.min(100, Math.round(igniteDrive * 112));
    const phiBits = Number((Math.max(0.05, arousalGain * (callosumIntact ? 3.8 : 0.9) * (0.4 + 0.6 * sensoryInput))).toFixed(2));
    const pciIndex = Number(Math.min(0.68, Math.max(0.14, 0.12 + arousalGain * (callosumIntact ? 0.46 : 0.24) * (0.5 + 0.5 * sensoryInput))).toFixed(2));
    const state =
      arousalGain < 0.35
        ? "Deep Propofol / Slow-Wave Suppression (PCI < 0.31)"
        : !callosumIntact
        ? "Split-Brain Dual Hemispheres (Left Reports, Right Acts Silently)"
        : ignited
        ? "Global Workspace Ignition Active (Frontal–Parietal Broadcast)"
        : "Sub-Threshold Local Posterior Processing (Unreported)";
    return { ignited, gnwScore, phiBits, pciIndex, state };
  }, [arousalGain, callosumIntact, sensoryInput]);

  const nodes = [
    { id: "V1", label: "Posterior V1", x: 110, y: 110, hemi: "L" },
    { id: "ParietalL", label: "Parietal L", x: 240, y: 65, hemi: "L" },
    { id: "PFC_L", label: "Prefrontal L", x: 375, y: 65, hemi: "L" },
    { id: "V4", label: "Posterior IT", x: 110, y: 175, hemi: "R" },
    { id: "ParietalR", label: "Parietal R", x: 240, y: 185, hemi: "R" },
    { id: "PFC_R", label: "Prefrontal R", x: 375, y: 185, hemi: "R" },
  ];

  const longEdges = [
    ["V1", "ParietalL"],
    ["ParietalL", "PFC_L"],
    ["V4", "ParietalR"],
    ["ParietalR", "PFC_R"],
  ];

  const crossEdges = [
    ["ParietalL", "ParietalR"],
    ["PFC_L", "PFC_R"],
    ["V1", "V4"],
  ];

  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-white">GNW Global Ignition &amp; IIT Φ Minimum Cut Simulator</h3>
          <p className="text-xs text-slate-400">
            Sweep cortical arousal (propofol suppression), stimulus salience, and corpus callosum severing to compare GNW vs IIT Φ &amp; PCI.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCallosumIntact((v) => !v)}
          className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
            callosumIntact
              ? "border border-purple-400/50 bg-purple-500/20 text-purple-200"
              : "border border-rose-500/50 bg-rose-500/20 text-rose-200"
          }`}
        >
          Corpus Callosum: {callosumIntact ? "INTACT" : "SEVERED (MIP Cut)"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
        <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <span className="flex justify-between text-slate-300">
            <span>Thalamocortical Arousal Gain (Propofol Level)</span>
            <strong className="text-purple-300">{Math.round(arousalGain * 100)}%</strong>
          </span>
          <input type="range" min={0.1} max={1.0} step={0.04} value={arousalGain} onChange={(e) => setArousalGain(Number(e.target.value))} className="w-full accent-purple-500" />
        </label>
        <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <span className="flex justify-between text-slate-300">
            <span>Bottom-Up Sensory Drive</span>
            <strong className="text-sky-300">{Math.round(sensoryInput * 100)}%</strong>
          </span>
          <input type="range" min={0.15} max={1.0} step={0.05} value={sensoryInput} onChange={(e) => setSensoryInput(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
        <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-3 sm:col-span-2">
          <div className="text-slate-400">Empirical Brain Regime</div>
          <div className="mt-0.5 text-sm font-bold text-white">{metrics.state}</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
          <div className="text-slate-400">Integrated Φ / GNW Broadcast</div>
          <div className="mt-0.5 text-lg font-bold text-purple-300">{metrics.phiBits} bits · {metrics.gnwScore}%</div>
        </div>
        <div className={`rounded-xl border p-3 ${metrics.pciIndex >= 0.31 ? "border-emerald-500/40 bg-emerald-500/10" : "border-rose-500/40 bg-rose-500/10"}`}>
          <div className="text-slate-400">Clinical PCI Index (&gt;0.31 Awake)</div>
          <div className="mt-0.5 text-lg font-bold text-white">{metrics.pciIndex.toFixed(2)}</div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
        <svg viewBox="0 0 540 230" className="w-full max-h-[240px]">
          {longEdges.map(([a, b]) => (
            <line
              key={`${a}-${b}`}
              x1={byId[a].x}
              y1={byId[a].y}
              x2={byId[b].x}
              y2={byId[b].y}
              stroke={metrics.ignited ? "#c084fc" : "#334155"}
              strokeWidth={metrics.ignited ? 3 : 1.5}
              strokeDasharray={metrics.ignited ? undefined : "4 4"}
            />
          ))}
          {crossEdges.map(([a, b]) => (
            <line
              key={`${a}-${b}`}
              x1={byId[a].x}
              y1={byId[a].y}
              x2={byId[b].x}
              y2={byId[b].y}
              stroke={callosumIntact ? "#38bdf8" : "#f43f5e"}
              strokeWidth={callosumIntact ? 2.5 : 1.5}
              strokeDasharray={callosumIntact ? undefined : "3 5"}
            />
          ))}
          {!callosumIntact && (
            <line x1={70} y1={132} x2={440} y2={132} stroke="#f43f5e" strokeWidth={2} strokeDasharray="6 4" />
          )}
          {nodes.map((n) => (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r={18} fill={metrics.ignited ? "#6b21a8" : "#0f172a"} stroke={metrics.ignited ? "#e9d5ff" : "#475569"} strokeWidth={2} />
              <text x={n.x} y={n.y + 32} textAnchor="middle" fill="#cbd5e1" fontSize="10.5">{n.label}</text>
            </g>
          ))}
          <text x={475} y={120} textAnchor="middle" fill={metrics.ignited ? "#34d399" : "#94a3b8"} fontSize="11" fontWeight="bold">
            {metrics.ignited ? "REPORTABLE" : "SUBCONSCIOUS"}
          </text>
        </svg>
      </div>
    </div>
  );
}
