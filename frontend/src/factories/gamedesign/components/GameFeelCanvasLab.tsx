import { useCallback, useEffect, useRef, useState } from "react";
import { Bot, Gamepad2, RotateCcw, Sparkles, Swords } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";
import type { GameDesignFeelResult } from "../../../core/types";

export type FeelPresetId = "dead" | "celeste" | "floaty" | "souls";

interface FeelParams {
  gravity: number;
  jump_velocity: number;
  fall_multiplier: number;
  coyote_ms: number;
  buffer_ms: number;
  apex_hang: number;
  hitstop_ms: number;
  shake_trauma: number;
  squash_stretch: number;
}

const FEEL_PRESETS: Record<FeelPresetId, { label: string; badge: string; params: FeelParams }> = {
  dead: {
    label: "Dead Prototype",
    badge: "0ms Grace · Stiff",
    params: { gravity: 1150, jump_velocity: 480, fall_multiplier: 1.0, coyote_ms: 0, buffer_ms: 0, apex_hang: 0.0, hitstop_ms: 0, shake_trauma: 0.0, squash_stretch: 0.0 },
  },
  celeste: {
    label: "Celeste-Tight",
    badge: "110ms Coyote · Snappy",
    params: { gravity: 1650, jump_velocity: 660, fall_multiplier: 1.85, coyote_ms: 110, buffer_ms: 120, apex_hang: 0.4, hitstop_ms: 48, shake_trauma: 0.45, squash_stretch: 0.28 },
  },
  floaty: {
    label: "Moon Floaty",
    badge: "Low Gravity · Drift",
    params: { gravity: 780, jump_velocity: 500, fall_multiplier: 0.9, coyote_ms: 90, buffer_ms: 90, apex_hang: 0.55, hitstop_ms: 20, shake_trauma: 0.25, squash_stretch: 0.15 },
  },
  souls: {
    label: "Heavy Souls-Like",
    badge: "85ms Hitstop · Heavy",
    params: { gravity: 1900, jump_velocity: 620, fall_multiplier: 2.1, coyote_ms: 85, buffer_ms: 140, apex_hang: 0.15, hitstop_ms: 85, shake_trauma: 0.85, squash_stretch: 0.34 },
  },
};

export function GameFeelCanvasLab({
  initialPreset,
  onPresetConsumed,
}: {
  initialPreset?: FeelPresetId;
  onPresetConsumed?: () => void;
}) {
  const [params, setParams] = useState<FeelParams>(FEEL_PRESETS.celeste.params);
  const [activePreset, setActivePreset] = useState<FeelPresetId>("celeste");
  const [autoBot, setAutoBot] = useState(true);
  const [result, setResult] = useState<GameDesignFeelResult | null>(null);
  const [hudStats, setHudStats] = useState({ jumps: 0, coyoteSaves: 0, hits: 0 });

  const { simSpeed } = useLearningMode();
  const simSpeedRef = useRef(simSpeed);
  simSpeedRef.current = simSpeed;

  const paramsRef = useRef(params);
  paramsRef.current = params;
  const autoBotRef = useRef(autoBot);
  autoBotRef.current = autoBot;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef({
    x: 90,
    y: 230,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: false,
    coyoteTimerMs: 0,
    bufferTimerMs: 0,
    scaleX: 1,
    scaleY: 1,
    hitstopMs: 0,
    trauma: 0,
    dummyHpFlash: 0,
    dummyKnockX: 0,
    attackSwingMs: 0,
    botCooldownMs: 400,
    botDir: 1,
    particles: [] as { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string }[],
    floatTexts: [] as { x: number; y: number; vy: number; text: string; life: number; color: string }[],
    keys: { left: false, right: false },
  });

  const applyPreset = useCallback((pid: FeelPresetId) => {
    setActivePreset(pid);
    setParams(FEEL_PRESETS[pid].params);
  }, []);

  useEffect(() => {
    if (initialPreset && FEEL_PRESETS[initialPreset]) {
      applyPreset(initialPreset);
      onPresetConsumed?.();
    }
  }, [initialPreset, applyPreset, onPresetConsumed]);

  useEffect(() => {
    cogworksApi.simulateGameDesignFeel(params).then(setResult).catch(() => {});
  }, [params]);

  const triggerStrike = useCallback(() => {
    const s = simRef.current;
    const p = paramsRef.current;
    s.attackSwingMs = 170;
    const dummyX = 505 + s.dummyKnockX;
    const dummyY = 178;
    const dist = Math.hypot(s.x - dummyX, s.y - dummyY);
    if (dist <= 110) {
      s.hitstopMs = p.hitstop_ms;
      s.trauma = Math.min(1, s.trauma + p.shake_trauma);
      s.dummyHpFlash = 180;
      s.dummyKnockX = Math.min(28, s.facing * 18);
      for (let i = 0; i < 14; i++) {
        const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
        const spd = 80 + Math.random() * 190;
        s.particles.push({
          x: dummyX,
          y: dummyY - 12,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          life: 320 + Math.random() * 200,
          maxLife: 450,
          color: i % 2 === 0 ? "#fb7185" : "#fbbf24",
        });
      }
      s.floatTexts.push({ x: dummyX, y: dummyY - 38, vy: -45, text: p.hitstop_ms >= 65 ? "CRIT!" : "HIT!", life: 600, color: "#fde047" });
      setHudStats((prev) => ({ ...prev, hits: prev.hits + 1 }));
    } else {
      s.floatTexts.push({ x: s.x, y: s.y - 32, vy: -30, text: "SWING", life: 360, color: "#94a3b8" });
    }
  }, []);

  const triggerJump = useCallback(() => {
    const s = simRef.current;
    const p = paramsRef.current;
    s.bufferTimerMs = p.buffer_ms;
    if (s.grounded || s.coyoteTimerMs > 0) {
      const savedByCoyote = !s.grounded && s.coyoteTimerMs > 0;
      s.vy = -p.jump_velocity;
      s.grounded = false;
      s.coyoteTimerMs = 0;
      s.bufferTimerMs = 0;
      s.scaleX = Math.max(0.65, 1 - p.squash_stretch * 0.8);
      s.scaleY = 1 / s.scaleX;
      for (let i = 0; i < 6; i++) {
        s.particles.push({
          x: s.x + (Math.random() - 0.5) * 18,
          y: s.y + 14,
          vx: (Math.random() - 0.5) * 70,
          vy: -20 - Math.random() * 50,
          life: 240,
          maxLife: 240,
          color: savedByCoyote ? "#34d399" : "#e2e8f0",
        });
      }
      if (savedByCoyote) {
        s.floatTexts.push({ x: s.x, y: s.y - 26, vy: -36, text: "COYOTE!", life: 520, color: "#34d399" });
      }
      setHudStats((prev) => ({ ...prev, jumps: prev.jumps + 1, coyoteSaves: prev.coyoteSaves + (savedByCoyote ? 1 : 0) }));
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName || "")) return;
      if (e.code === "ArrowLeft" || e.code === "KeyA") { simRef.current.keys.left = true; setAutoBot(false); }
      if (e.code === "ArrowRight" || e.code === "KeyD") { simRef.current.keys.right = true; setAutoBot(false); }
      if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
        e.preventDefault();
        setAutoBot(false);
        triggerJump();
      }
      if (e.code === "KeyJ" || e.code === "KeyE") {
        setAutoBot(false);
        triggerStrike();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") simRef.current.keys.left = false;
      if (e.code === "ArrowRight" || e.code === "KeyD") simRef.current.keys.right = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [triggerJump, triggerStrike]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!prepareHiDpiCanvas(canvas, 640, 320)) return;

    const platforms = [
      { x: 20, y: 276, w: 220, h: 24 },
      { x: 280, y: 236, w: 145, h: 18 },
      { x: 445, y: 194, w: 175, h: 20 },
    ];

    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const rawDtMs = Math.min(40, now - lastTs) * simSpeedRef.current;
      lastTs = now;
      const s = simRef.current;
      const p = paramsRef.current;

      // Particles & trauma keep ticking smoothly even during Hitstop freeze frames!
      s.trauma = Math.max(0, s.trauma - rawDtMs * 0.0022);
      s.dummyHpFlash = Math.max(0, s.dummyHpFlash - rawDtMs);
      s.attackSwingMs = Math.max(0, s.attackSwingMs - rawDtMs);
      s.dummyKnockX *= Math.pow(0.86, rawDtMs / 16);

      s.particles = s.particles.filter((pt) => {
        pt.life -= rawDtMs;
        pt.x += pt.vx * (rawDtMs / 1000);
        pt.y += pt.vy * (rawDtMs / 1000);
        pt.vy += 420 * (rawDtMs / 1000);
        return pt.life > 0;
      });
      s.floatTexts = s.floatTexts.filter((ft) => {
        ft.life -= rawDtMs;
        ft.y += ft.vy * (rawDtMs / 1000);
        return ft.life > 0;
      });

      if (s.hitstopMs > 0) {
        s.hitstopMs = Math.max(0, s.hitstopMs - rawDtMs);
      } else {
        const dt = rawDtMs / 1000;

        if (autoBotRef.current) {
          s.botCooldownMs -= rawDtMs;
          if (s.x < 465) {
            s.vx = 215;
            s.facing = 1;
            if ((s.x > 218 && s.x < 245 && s.grounded) || (s.x > 402 && s.x < 430 && s.grounded)) {
              triggerJump();
            }
          } else {
            s.vx = 0;
            s.facing = 1;
            if (s.botCooldownMs <= 0) {
              triggerStrike();
              s.botCooldownMs = 1500;
            }
          }
          if (s.y > 335) {
            s.x = 75;
            s.y = 240;
            s.vx = 0;
            s.vy = 0;
          }
        } else {
          const move = (s.keys.right ? 1 : 0) - (s.keys.left ? 1 : 0);
          const targetVx = move * 255;
          const accel = s.grounded ? 18 : 11;
          s.vx += (targetVx - s.vx) * Math.min(1, accel * dt);
          if (move !== 0) s.facing = move;
        }

        const nearApex = !s.grounded && Math.abs(s.vy) < 95;
        const gravScale = nearApex ? Math.max(0.25, 1 - p.apex_hang) : s.vy > 0 ? p.fall_multiplier : 1.0;
        s.vy += p.gravity * gravScale * dt;

        const prevY = s.y;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        if (s.x < 26) { s.x = 26; s.vx = 0; }
        if (s.x > 614) { s.x = 614; s.vx = 0; }

        let landed = false;
        for (const plat of platforms) {
          const withinX = s.x + 11 > plat.x && s.x - 11 < plat.x + plat.w;
          if (withinX && s.vy >= 0 && prevY + 14 <= plat.y + 8 && s.y + 14 >= plat.y) {
            if (!s.grounded && s.vy > 180) {
              s.scaleY = Math.max(0.68, 1 - p.squash_stretch);
              s.scaleX = 1 / s.scaleY;
            }
            s.y = plat.y - 14;
            s.vy = 0;
            landed = true;
            break;
          }
        }

        if (landed) {
          s.grounded = true;
          s.coyoteTimerMs = p.coyote_ms;
          if (s.bufferTimerMs > 0) {
            triggerJump();
          }
        } else {
          if (s.grounded) s.coyoteTimerMs = p.coyote_ms;
          else s.coyoteTimerMs = Math.max(0, s.coyoteTimerMs - rawDtMs);
          s.grounded = false;
        }
        s.bufferTimerMs = Math.max(0, s.bufferTimerMs - rawDtMs);

        if (s.y > 345) {
          s.x = 80;
          s.y = 220;
          s.vx = 0;
          s.vy = 0;
        }

        s.scaleX += (1 - s.scaleX) * Math.min(1, 14 * dt);
        s.scaleY += (1 - s.scaleY) * Math.min(1, 14 * dt);
      }

      // Draw
      const ctx = prepareHiDpiCanvas(canvasRef.current, 640, 320);
      if (!ctx) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      ctx.save();
      ctx.clearRect(0, 0, 640, 320);
      const shakeMag = s.trauma * s.trauma * 12;
      const sx = (Math.random() * 2 - 1) * shakeMag;
      const sy = (Math.random() * 2 - 1) * shakeMag;
      ctx.translate(sx, sy);

      // Background grid
      ctx.fillStyle = "#090f1c";
      ctx.fillRect(0, 0, 640, 320);
      ctx.strokeStyle = "#172033";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < 640; gx += 32) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 320); ctx.stroke();
      }
      for (let gy = 0; gy < 320; gy += 32) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(640, gy); ctx.stroke();
      }

      // Platforms
      for (const plat of platforms) {
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = "#f43f5e";
        ctx.fillRect(plat.x, plat.y, plat.w, 4);
      }

      // Sparring Dummy
      const dummyX = 505 + s.dummyKnockX;
      const dummyY = 194 - 18;
      ctx.fillStyle = s.dummyHpFlash > 0 ? "#ffffff" : "#fb923c";
      ctx.fillRect(dummyX - 11, dummyY - 22, 22, 36);
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(dummyX, dummyY - 26, 9, 0, Math.PI * 2);
      ctx.fill();

      // Player Character (squash & stretch anchored near feet)
      ctx.save();
      ctx.translate(s.x, s.y + 14);
      ctx.scale(s.scaleX, s.scaleY);
      ctx.fillStyle = s.hitstopMs > 0 ? "#fde047" : "#38bdf8";
      ctx.fillRect(-11, -28, 22, 28);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(s.facing > 0 ? 2 : -8, -22, 6, 5);
      ctx.restore();

      // Attack slash arc
      if (s.attackSwingMs > 0) {
        ctx.strokeStyle = "#fda4af";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(s.x + s.facing * 18, s.y - 2, 22, s.facing > 0 ? -0.9 : Math.PI - 0.9, s.facing > 0 ? 0.9 : Math.PI + 0.9);
        ctx.stroke();
      }

      // Particles & Floating Labels
      for (const pt of s.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x - 2, pt.y - 2, 4, 4);
      }
      ctx.globalAlpha = 1;
      ctx.font = "bold 11px Inter, sans-serif";
      ctx.textAlign = "center";
      for (const ft of s.floatTexts) {
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }

      // HUD Legend inside Canvas
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "left";
      ctx.font = "11px Inter, sans-serif";
      ctx.fillText(autoBotRef.current ? "AUTO-BOT DEMO ACTIVE (press WASD/Space/J anytime to take control)" : "PLAYABLE: A/D Move · Space Jump · J Strike", 12, 20);

      ctx.restore();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [triggerJump, triggerStrike]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Playable Canvas */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4 lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Gamepad2 className="h-5 w-5 text-rose-400" />
              <div>
                <h2 className="text-base font-bold text-white">Playable "Game Feel &amp; Juice" Canvas</h2>
                <p className="text-[11px] text-slate-400">Live 60fps platformer + sparring dummy mapped to UE5 CharacterMovement</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <SimSpeedPill />
              <button
                onClick={() => setAutoBot((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 font-semibold ${
                  autoBot ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-200" : "border-slate-700 bg-slate-950 text-slate-300"
                }`}
              >
                <Bot className="h-3.5 w-3.5" />
                {autoBot ? "Auto-Bot: ON" : "Manual Control"}
              </button>
              <button
                onClick={() => triggerJump()}
                className="rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1.5 font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                Jump
              </button>
              <button
                onClick={() => triggerStrike()}
                className="inline-flex items-center gap-1 rounded-xl bg-rose-500 px-3 py-1.5 font-semibold text-white hover:bg-rose-400"
              >
                <Swords className="h-3.5 w-3.5" />
                Strike Dummy
              </button>
              <button
                onClick={() => {
                  simRef.current.x = 80;
                  simRef.current.y = 220;
                  simRef.current.vx = 0;
                  simRef.current.vy = 0;
                }}
                aria-label="Reset hero position"
                className="rounded-xl border border-slate-700 bg-slate-950 p-1.5 text-slate-300 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={640}
            height={320}
            style={{ aspectRatio: "640 / 320" }}
            className="w-full rounded-xl border border-slate-800 bg-[#090f1c] touch-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(FEEL_PRESETS) as FeelPresetId[]).map((pid) => (
                <button
                  key={pid}
                  onClick={() => applyPreset(pid)}
                  className={`rounded-xl border px-3 py-1.5 font-semibold transition ${
                    activePreset === pid
                      ? "border-rose-400 bg-rose-500/20 text-rose-100"
                      : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  {FEEL_PRESETS[pid].label}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-slate-400">
              Jumps: <strong className="text-white">{hudStats.jumps}</strong> · Coyote Saves:{" "}
              <strong className="text-emerald-300">{hudStats.coyoteSaves}</strong> · Dummy Hits:{" "}
              <strong className="text-amber-300">{hudStats.hits}</strong>
            </span>
          </div>
        </div>

        {/* Right: Tuners & UE5 Equivalents */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 lg:col-span-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-slate-400">Gravity ({params.gravity})</span>
              <input type="range" min={500} max={2400} step={50} value={params.gravity} onChange={(e) => setParams({ ...params, gravity: Number(e.target.value) })} className="w-full accent-rose-500" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Jump Velocity ({params.jump_velocity})</span>
              <input type="range" min={350} max={850} step={10} value={params.jump_velocity} onChange={(e) => setParams({ ...params, jump_velocity: Number(e.target.value) })} className="w-full accent-rose-500" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Fall Gravity Mult ({params.fall_multiplier}x)</span>
              <input type="range" min={0.7} max={3.0} step={0.05} value={params.fall_multiplier} onChange={(e) => setParams({ ...params, fall_multiplier: Number(e.target.value) })} className="w-full accent-amber-400" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Coyote Grace ({params.coyote_ms} ms)</span>
              <input type="range" min={0} max={200} step={5} value={params.coyote_ms} onChange={(e) => setParams({ ...params, coyote_ms: Number(e.target.value) })} className="w-full accent-emerald-400" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Jump Buffer ({params.buffer_ms} ms)</span>
              <input type="range" min={0} max={200} step={5} value={params.buffer_ms} onChange={(e) => setParams({ ...params, buffer_ms: Number(e.target.value) })} className="w-full accent-cyan-400" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Hitstop Pause ({params.hitstop_ms} ms)</span>
              <input type="range" min={0} max={140} step={5} value={params.hitstop_ms} onChange={(e) => setParams({ ...params, hitstop_ms: Number(e.target.value) })} className="w-full accent-orange-400" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Shake Trauma ({params.shake_trauma})</span>
              <input type="range" min={0} max={1} step={0.05} value={params.shake_trauma} onChange={(e) => setParams({ ...params, shake_trauma: Number(e.target.value) })} className="w-full accent-purple-400" />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Squash/Stretch ({params.squash_stretch})</span>
              <input type="range" min={0} max={0.45} step={0.03} value={params.squash_stretch} onChange={(e) => setParams({ ...params, squash_stretch: Number(e.target.value) })} className="w-full accent-pink-400" />
            </label>
          </div>

          {result && (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2">
                  <div className="text-[10px] text-slate-500">Jump Peak</div>
                  <div className="font-bold text-white">{result.peak_height_px} px</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2">
                  <div className="text-[10px] text-slate-500">Apex / Fall</div>
                  <div className="font-bold text-cyan-300">{result.time_to_apex_s}s / {result.fall_time_s}s</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2">
                  <div className="text-[10px] text-slate-500">Juice Score</div>
                  <div className="font-bold text-rose-300">{result.juice_score}/100</div>
                </div>
              </div>

              <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 font-bold text-rose-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  UE5 CharacterMovementComponent Values
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-300">
                  <span>GravityScale: <strong className="text-white">{result.ue5_equivalents.GravityScale}</strong></span>
                  <span>FallGravity: <strong className="text-white">{result.ue5_equivalents.FallGravityScale}</strong></span>
                  <span>JumpZVelocity: <strong className="text-white">{result.ue5_equivalents.JumpZVelocity}</strong></span>
                  <span>AirControl: <strong className="text-white">{result.ue5_equivalents.AirControl}</strong></span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400">{result.takeaway}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
