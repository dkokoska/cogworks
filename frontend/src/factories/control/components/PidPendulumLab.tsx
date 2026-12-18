import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Wind } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { ControlCurriculum, ControlPidResult } from "../../../core/types";
import { simulatePidTrajectory, stepPidPlant, type PidPlantState } from "../controlMath";

export function PidPendulumLab({
  presets,
  initialPreset,
}: {
  presets: ControlCurriculum["pid_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "well_damped");
  const [mode, setMode] = useState<"hover" | "pendulum">(matched?.mode || "hover");
  const [kp, setKp] = useState(matched?.kp ?? 6.0);
  const [ki, setKi] = useState(matched?.ki ?? 2.6);
  const [kd, setKd] = useState(matched?.kd ?? 3.2);
  const [antiWindup, setAntiWindup] = useState(matched?.anti_windup ?? true);
  const [setpoint, setSetpoint] = useState(1.0);
  const [running, setRunning] = useState(true);
  const [backendEval, setBackendEval] = useState<ControlPidResult | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<{ state: PidPlantState; tick: number; history: number[]; pendingKick: number }>({
    state: { y: 0, v: 0, integral: 0 },
    tick: 0,
    history: [],
    pendingKick: 0,
  });

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setMode(p.mode);
    setKp(p.kp);
    setKi(p.ki);
    setKd(p.kd);
    setAntiWindup(p.anti_windup);
    simRef.current = {
      state: { y: p.mode === "pendulum" ? 0.32 : 0, v: 0, integral: 0 },
      tick: 0,
      history: [],
      pendingKick: 0,
    };
  }, [initialPreset, presets]);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setMode(p.mode);
    setKp(p.kp);
    setKi(p.ki);
    setKd(p.kd);
    setAntiWindup(p.anti_windup);
    simRef.current = {
      state: { y: p.mode === "pendulum" ? 0.32 : 0, v: 0, integral: 0 },
      tick: 0,
      history: [],
      pendingKick: 0,
    };
  };

  const resetSim = () => {
    simRef.current = {
      state: { y: mode === "pendulum" ? 0.32 : 0, v: 0, integral: 0 },
      tick: 0,
      history: [],
      pendingKick: 0,
    };
  };

  const injectWindGust = () => {
    simRef.current.pendingKick = 2.6;
  };

  const localCurve = useMemo(
    () =>
      simulatePidTrajectory({
        mode,
        kp,
        ki,
        kd,
        setpoint,
        antiWindup,
      }),
    [mode, kp, ki, kd, setpoint, antiWindup]
  );

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateControlPid({
        mode,
        kp,
        ki,
        kd,
        setpoint,
        anti_windup: antiWindup,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, kp, ki, kd, setpoint, antiWindup]);

  useEffect(() => {
    let raf = 0;
    const draw = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          if (running) {
            const kick = simRef.current.pendingKick;
            simRef.current.pendingKick = 0;
            const res = stepPidPlant(simRef.current.state, {
              mode,
              kp,
              ki,
              kd,
              setpoint,
              kick,
              antiWindup,
              dt: 0.025,
            });
            simRef.current.state = res.next;
            simRef.current.tick++;
            simRef.current.history.push(res.next.y);
            if (simRef.current.history.length > 160) simRef.current.history.shift();
          }

          const W = canvas.width;
          const H = canvas.height;
          ctx.fillStyle = "#090d16";
          ctx.fillRect(0, 0, W, H);

          // Left panel: Physical Rocket Hover / Pendulum Rig
          const rigW = 200;
          ctx.strokeStyle = "#1e293b";
          ctx.beginPath();
          ctx.moveTo(rigW, 12);
          ctx.lineTo(rigW, H - 12);
          ctx.stroke();

          if (mode === "hover") {
            const targetY = H - 45 - Math.max(-0.5, Math.min(2.0, setpoint)) * 90;
            const rocketY = H - 45 - Math.max(-0.6, Math.min(2.2, simRef.current.state.y)) * 90;

            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = "#f59e0b";
            ctx.beginPath();
            ctx.moveTo(20, targetY);
            ctx.lineTo(rigW - 20, targetY);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = "#38bdf8";
            ctx.beginPath();
            ctx.roundRect(rigW / 2 - 14, rocketY - 22, 28, 34, 6);
            ctx.fill();
            ctx.fillStyle = "#f97316";
            ctx.beginPath();
            ctx.moveTo(rigW / 2 - 7, rocketY + 12);
            ctx.lineTo(rigW / 2, rocketY + 26);
            ctx.lineTo(rigW / 2 + 7, rocketY + 12);
            ctx.fill();
          } else {
            const pivotX = rigW / 2;
            const pivotY = H - 64;
            const angle = Math.max(-1.4, Math.min(1.4, simRef.current.state.y));
            const tipX = pivotX + Math.sin(angle) * 115;
            const tipY = pivotY - Math.cos(angle) * 115;

            ctx.strokeStyle = "#334155";
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(pivotX, pivotY);
            ctx.lineTo(pivotX, pivotY - 125);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(pivotX, pivotY);
            ctx.lineTo(tipX, tipY);
            ctx.stroke();
            ctx.lineWidth = 1;

            ctx.fillStyle = Math.abs(angle) > 0.9 ? "#ef4444" : "#34d399";
            ctx.beginPath();
            ctx.arc(tipX, tipY, 10, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#38bdf8";
            ctx.fillRect(pivotX - 24, pivotY - 6, 48, 16);
          }

          // Right panel: Step trace
          const plotX = rigW + 18;
          const plotW = W - plotX - 16;
          const targetVal = mode === "pendulum" ? 0 : setpoint;
          const yToPx = (val: number) => H / 2 - (val - targetVal) * 48;

          ctx.strokeStyle = "#334155";
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(plotX, yToPx(targetVal));
          ctx.lineTo(plotX + plotW, yToPx(targetVal));
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 2;
          ctx.beginPath();
          const pts = localCurve.trace;
          pts.forEach((pt, idx) => {
            const x = plotX + (idx / Math.max(1, pts.length - 1)) * plotW;
            const py = Math.max(12, Math.min(H - 12, yToPx(pt.y)));
            if (idx === 0) ctx.moveTo(x, py);
            else ctx.lineTo(x, py);
          });
          ctx.stroke();

          // Live dot strip
          const hist = simRef.current.history;
          if (hist.length > 1) {
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            hist.forEach((val, idx) => {
              const x = plotX + (idx / Math.max(1, hist.length - 1)) * plotW;
              const py = Math.max(12, Math.min(H - 12, yToPx(val)));
              if (idx === 0) ctx.moveTo(x, py);
              else ctx.lineTo(x, py);
            });
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [running, mode, kp, ki, kd, setpoint, antiWindup, localCurve]);

  const currentPreset = presets.find((p) => p.id === presetId);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Play Lab 1 · Closed-Loop PID &amp; Inverted Pendulum
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Contrast P-only steady droop against integral trim, actuator saturation windup, and upright pendulum balance.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? "Pause Rig" : "Run Rig"}
          </button>
          <button
            type="button"
            onClick={injectWindGust}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
          >
            <Wind className="h-3.5 w-3.5" />
            + Wind Gust Impulse
          </button>
          <button
            type="button"
            onClick={resetSim}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-200 hover:border-slate-500"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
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
                ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-3">
          <canvas
            ref={canvasRef}
            width={640}
            height={280}
            className="w-full h-auto rounded-xl border border-slate-800/80"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between text-[11px] text-slate-400">
            <span>Amber dashed = Target · Amber curve = Nominal step · Cyan = Live rig + gusts</span>
            <span className={backendEval?.is_stable ?? localCurve.isStable ? "text-emerald-300" : "text-rose-400"}>
              {backendEval?.summary || "Evaluating closed-loop dynamics..."}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex gap-2">
            {(["hover", "pendulum"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  simRef.current = { state: { y: m === "pendulum" ? 0.32 : 0, v: 0, integral: 0 }, tick: 0, history: [], pendingKick: 0 };
                }}
                className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold ${
                  mode === m
                    ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                    : "border-slate-800 bg-slate-950/60 text-slate-400"
                }`}
              >
                {m === "hover" ? "Rocket Hover" : "Inverted Pendulum"}
              </button>
            ))}
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Proportional Spring (Kp)</span>
              <span className="font-mono text-amber-300">{kp.toFixed(1)}</span>
            </div>
            <input type="range" min={0} max={20} step={0.2} value={kp} onChange={(e) => setKp(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Integral Memory (Ki)</span>
              <span className="font-mono text-cyan-300">{ki.toFixed(2)}</span>
            </div>
            <input type="range" min={0} max={8} step={0.1} value={ki} onChange={(e) => setKi(Number(e.target.value))} className="w-full accent-cyan-400" />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Derivative Damper (Kd)</span>
              <span className="font-mono text-emerald-300">{kd.toFixed(1)}</span>
            </div>
            <input type="range" min={0} max={10} step={0.2} value={kd} onChange={(e) => setKd(Number(e.target.value))} className="w-full accent-emerald-400" />
          </label>

          {mode === "hover" && (
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Target Altitude Setpoint</span>
                <span className="font-mono text-slate-200">{setpoint.toFixed(2)}</span>
              </div>
              <input type="range" min={0.4} max={1.6} step={0.1} value={setpoint} onChange={(e) => setSetpoint(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>
          )}

          <label className="flex items-center gap-2 text-xs text-slate-200 pt-1 cursor-pointer">
            <input type="checkbox" checked={antiWindup} onChange={(e) => setAntiWindup(e.target.checked)} className="accent-amber-400" />
            Enable Conditional Anti-Windup Clamp
          </label>

          {currentPreset && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] text-slate-300">
              {currentPreset.note}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Overshoot</div>
              <div className="text-sm font-bold text-amber-300">{(backendEval?.overshoot_pct ?? localCurve.overshootPct).toFixed(1)}%</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Steady Error</div>
              <div className="text-sm font-bold text-cyan-300">{(backendEval?.steady_state_error ?? localCurve.steadyStateError).toFixed(3)}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Settling</div>
              <div className="text-sm font-bold text-emerald-300">{backendEval ? `${backendEval.settling_time_s}s` : "—"}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
