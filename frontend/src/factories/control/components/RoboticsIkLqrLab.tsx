import { useEffect, useMemo, useRef, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { ControlCurriculum, ControlRoboticsResult } from "../../../core/types";
import { solveDoubleIntegratorLqr, solveTwoLinkIK } from "../controlMath";

export function RoboticsIkLqrLab({
  presets,
  initialPreset,
}: {
  presets: ControlCurriculum["robotics_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "agile_reach");
  const [targetX, setTargetX] = useState(matched?.target_x ?? 1.15);
  const [targetY, setTargetY] = useState(matched?.target_y ?? 0.85);
  const [elbowUp, setElbowUp] = useState(matched?.elbow_up ?? true);
  const [qWeight, setQWeight] = useState(matched?.q_weight ?? 12.0);
  const [rWeight, setRWeight] = useState(matched?.r_weight ?? 1.0);
  const [dragging, setDragging] = useState(false);
  const [backendEval, setBackendEval] = useState<ControlRoboticsResult | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const l1 = 1.0;
  const l2 = 0.85;

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setTargetX(p.target_x);
    setTargetY(p.target_y);
    setElbowUp(p.elbow_up);
    setQWeight(p.q_weight);
    setRWeight(p.r_weight);
  }, [initialPreset, presets]);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setTargetX(p.target_x);
    setTargetY(p.target_y);
    setElbowUp(p.elbow_up);
    setQWeight(p.q_weight);
    setRWeight(p.r_weight);
  };

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateControlRobotics({
        target_x: targetX,
        target_y: targetY,
        l1,
        l2,
        elbow_up: elbowUp,
        q_weight: qWeight,
        r_weight: rWeight,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [targetX, targetY, elbowUp, qWeight, rWeight]);

  const pose = useMemo(
    () => solveTwoLinkIK(targetX, targetY, l1, l2, elbowUp),
    [targetX, targetY, elbowUp]
  );

  const lqr = useMemo(
    () => solveDoubleIntegratorLqr(qWeight, rWeight),
    [qWeight, rWeight]
  );

  const W = 320;
  const H = 280;
  const cx = W / 2;
  const cy = H / 2;
  const scale = 68;
  const toSvg = (x: number, y: number) => ({ x: cx + x * scale, y: cy - y * scale });

  const updateTargetFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * W;
    const py = ((clientY - rect.top) / rect.height) * H;
    setTargetX(Number(((px - cx) / scale).toFixed(2)));
    setTargetY(Number(((cy - py) / scale).toFixed(2)));
  };

  const elbowSvg = toSvg(pose.elbowX, pose.elbowY);
  const tipSvg = toSvg(pose.tipX, pose.tipY);
  const targSvg = toSvg(targetX, targetY);
  const currentPreset = presets.find((p) => p.id === presetId);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
            Play Lab 4 · 2-Link Inverse Kinematics &amp; LQR Optimal Control
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Drag or click inside the annular workspace to test elbow branches and Jacobian singularities, and tune LQR Q vs R effort.
          </p>
        </div>
        <div
          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
            pose.nearSingularity
              ? "border-rose-500/40 bg-rose-500/15 text-rose-200"
              : "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
          }`}
        >
          Manipulability μ = {pose.manipulability.toFixed(2)} {pose.nearSingularity ? "(SINGULAR!)" : ""}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p.id)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              presetId === p.id
                ? "border-purple-400/60 bg-purple-500/20 text-purple-200"
                : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-3 space-y-2">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            style={{ touchAction: "none" }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragging(true);
              updateTargetFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (dragging) updateTargetFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={() => setDragging(false)}
            className="w-full h-auto rounded-xl bg-[#070b13] cursor-crosshair select-none"
          >
            {/* Outer & Inner Reach Circles */}
            <circle cx={cx} cy={cy} r={(l1 + l2) * scale} fill="none" stroke="#334155" strokeDasharray="4 4" />
            <circle cx={cx} cy={cy} r={Math.abs(l1 - l2) * scale} fill="none" stroke="#334155" strokeDasharray="2 3" />

            {/* Robot links */}
            <line x1={cx} y1={cy} x2={elbowSvg.x} y2={elbowSvg.y} stroke="#a855f7" strokeWidth={7} strokeLinecap="round" />
            <line x1={elbowSvg.x} y1={elbowSvg.y} x2={tipSvg.x} y2={tipSvg.y} stroke="#38bdf8" strokeWidth={5.5} strokeLinecap="round" />

            {/* Shoulder, elbow, end-effector, target */}
            <circle cx={cx} cy={cy} r={7} fill="#f59e0b" />
            <circle cx={elbowSvg.x} cy={elbowSvg.y} r={6} fill="#e2e8f0" />
            <circle cx={tipSvg.x} cy={tipSvg.y} r={6} fill={pose.nearSingularity ? "#fb7185" : "#34d399"} />
            <circle cx={targSvg.x} cy={targSvg.y} r={7} fill="none" stroke="#f59e0b" strokeWidth={2} />
          </svg>
          <div className="text-xs text-slate-300">{backendEval?.summary}</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setElbowUp(true)}
              className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold ${
                elbowUp ? "border-purple-400/50 bg-purple-500/20 text-purple-200" : "border-slate-800 bg-slate-950/60 text-slate-400"
              }`}
            >
              Elbow-Up Branch
            </button>
            <button
              type="button"
              onClick={() => setElbowUp(false)}
              className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold ${
                !elbowUp ? "border-purple-400/50 bg-purple-500/20 text-purple-200" : "border-slate-800 bg-slate-950/60 text-slate-400"
              }`}
            >
              Elbow-Down Branch
            </button>
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>LQR Error Penalty (Q)</span>
              <span className="font-mono text-purple-300">{qWeight.toFixed(1)}</span>
            </div>
            <input type="range" min={0.5} max={60} step={0.5} value={qWeight} onChange={(e) => setQWeight(Number(e.target.value))} className="w-full accent-purple-400" />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>LQR Effort Penalty (R)</span>
              <span className="font-mono text-amber-300">{rWeight.toFixed(1)}</span>
            </div>
            <input type="range" min={0.2} max={10} step={0.2} value={rWeight} onChange={(e) => setRWeight(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>

          {/* Mini LQR Step Preview SVG */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2">
            <div className="text-[10px] font-semibold uppercase text-slate-400 mb-1">
              LQR Riccati Step · K = [{lqr.k1.toFixed(2)}, {lqr.k2.toFixed(2)}] · ζ = {lqr.dampingRatio.toFixed(2)}
            </div>
            <svg viewBox="0 0 260 72" className="w-full h-auto">
              <line x1={6} y1={16} x2={254} y2={16} stroke="#334155" strokeDasharray="3 3" />
              <path
                d={lqr.stepResponse
                  .map((pt, i) => `${i === 0 ? "M" : "L"} ${(6 + (i / 119) * 248).toFixed(1)} ${(64 - pt.x * 48).toFixed(1)}`)
                  .join(" ")}
                fill="none"
                stroke="#34d399"
                strokeWidth={2}
              />
            </svg>
          </div>

          {currentPreset && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] text-slate-300">
              {currentPreset.note}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">θ₁ / θ₂</div>
              <div className="text-xs font-bold text-purple-300">
                {backendEval ? `${backendEval.theta1_deg}° / ${backendEval.theta2_deg}°` : "—"}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Natural ω_n</div>
              <div className="text-sm font-bold text-emerald-300">{lqr.naturalFreq.toFixed(2)}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Peak Effort</div>
              <div className="text-sm font-bold text-amber-300">{lqr.k1.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
