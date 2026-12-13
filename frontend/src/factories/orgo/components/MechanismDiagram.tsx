import type { OrgoEnergyPoint, OrgoMechanism, OrgoMechanismStep } from "../../../core/types";

export function MechanismDiagram({
  mechanism,
  activeStep,
}: {
  mechanism: OrgoMechanism;
  activeStep: OrgoMechanismStep;
}) {
  const profile: OrgoEnergyPoint[] = mechanism.energy_profile || [];
  const width = 560;
  const height = 190;
  const padX = 44;
  const padY = 26;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = profile.map((pt, idx) => {
    const x = profile.length <= 1 ? width / 2 : padX + (idx / (profile.length - 1)) * innerW;
    const y = padY + ((100 - Math.min(95, Math.max(5, pt.energy))) / 100) * innerH;
    return { ...pt, x, y, idx };
  });

  // Smooth cubic bezier path across reaction coordinate points
  let pathD = "";
  if (coords.length > 0) {
    pathD = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 1; i < coords.length; i++) {
      const prev = coords[i - 1];
      const curr = coords[i];
      const midX = (prev.x + curr.x) / 2;
      pathD += ` C ${midX} ${prev.y}, ${midX} ${curr.y}, ${curr.x} ${curr.y}`;
    }
  }

  return (
    <div className="space-y-4">
      {/* Electron Pushing Step Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
            Elementary Step {activeStep.step_num} / {mechanism.steps.length}
          </span>
          <span className="text-xs text-slate-400">Bond Change: <strong className="text-amber-300">{activeStep.arrow.bond_break}</strong></span>
        </div>

        <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">Electron Source (Nu / HOMO)</div>
            <div className="mt-1 font-mono text-sm font-semibold text-white">{activeStep.reactants_label}</div>
            <div className="mt-1 text-xs text-cyan-200/80">{activeStep.nucleophile}</div>
          </div>

          <div className="flex flex-col items-center justify-center py-1 text-center">
            <svg viewBox="0 0 220 74" className="h-16 w-full max-w-[220px]">
              <defs>
                <marker id="cw-curved-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                </marker>
              </defs>
              <path
                d="M 24 50 Q 110 -4 194 46"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="3"
                strokeLinecap="round"
                markerEnd="url(#cw-curved-arrow)"
              />
              <text x="110" y="64" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="600">
                {activeStep.arrow.from_label}
              </text>
            </svg>
            <div className="text-[11px] font-medium text-amber-300">{activeStep.arrow.to_label}</div>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Electron Sink / Result</div>
            <div className="mt-1 font-mono text-sm font-semibold text-white">{activeStep.products_label}</div>
            <div className="mt-1 text-xs text-emerald-200/80">{activeStep.electrophile}</div>
          </div>
        </div>
      </div>

      {/* Reaction Coordinate Energy Diagram */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wider text-slate-300">Reaction Coordinate Energy Profile</span>
          <span className="text-slate-400">Free Energy (G) vs Reaction Progress →</span>
        </div>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
          <line x1={padX} y1={padY} x2={padX} y2={height - padY} stroke="#334155" strokeWidth="1.5" />
          <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} stroke="#334155" strokeWidth="1.5" />

          {pathD && <path d={pathD} fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />}

          {coords.map((pt) => {
            const isActive = pt.idx === activeStep.energy_index;
            const fill =
              pt.type === "ts"
                ? "#f59e0b"
                : pt.type === "intermediate"
                ? "#a855f7"
                : pt.type === "product"
                ? "#10b981"
                : "#38bdf8";
            return (
              <g key={`${pt.label}-${pt.idx}`}>
                {isActive && <circle cx={pt.x} cy={pt.y} r="12" fill={fill} opacity="0.24" />}
                <circle cx={pt.x} cy={pt.y} r={isActive ? 6.5 : 4.5} fill={fill} stroke="#090d16" strokeWidth="1.5" />
                <text
                  x={pt.x}
                  y={pt.y < 52 ? pt.y + 18 : pt.y - 12}
                  textAnchor="middle"
                  fill={isActive ? "#ffffff" : "#94a3b8"}
                  fontSize={isActive ? "10.5" : "9.5"}
                  fontWeight={isActive ? "700" : "500"}
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
