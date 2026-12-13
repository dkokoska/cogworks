import { useCallback, useEffect, useRef, useState } from "react";
import { Crosshair, Dices, Globe, Network, Radio, Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";
import type { GameEngNetcodeResult, GameEngProcgenResult } from "../../../core/types";

export function ProcgenNetcodeLab({
  initialProcgenAlgo,
  initialNetMode,
  initialPingMs,
}: {
  initialProcgenAlgo?: "cellular_caves" | "bsp_dungeon" | "perlin_biomes";
  initialNetMode?: "naive" | "prediction_reconciliation" | "lag_comp_rewind";
  initialPingMs?: number;
}) {
  const { simSpeed } = useLearningMode();
  const simSpeedRef = useRef(simSpeed);
  simSpeedRef.current = simSpeed;
  // ── Procedural World State ───────────────────────────────────────────────
  const [procAlgo, setProcAlgo] = useState<"cellular_caves" | "bsp_dungeon" | "perlin_biomes">(
    initialProcgenAlgo || "cellular_caves"
  );
  const [seed, setSeed] = useState(42);
  const [wallPct, setWallPct] = useState(45);
  const [smoothSteps, setSmoothSteps] = useState(4);
  const [noiseScale, setNoiseScale] = useState(0.14);
  const [procgen, setProcgen] = useState<GameEngProcgenResult | null>(null);
  const procCanvasRef = useRef<HTMLCanvasElement>(null);

  // ── Netcode & Hitbox Rewind State ────────────────────────────────────────
  const [netMode, setNetMode] = useState<"naive" | "prediction_reconciliation" | "lag_comp_rewind">(
    initialNetMode || "lag_comp_rewind"
  );
  const [pingMs, setPingMs] = useState(initialPingMs ?? 160);
  const [jitterMs, setJitterMs] = useState(25);
  const [lossPct, setLossPct] = useState(4);
  const [netResult, setNetResult] = useState<GameEngNetcodeResult | null>(null);
  const [shotFeedback, setShotFeedback] = useState<{
    tick: number;
    withoutRewind: boolean;
    withRewind: boolean;
    desync: number;
  } | null>(null);
  const netCanvasRef = useRef<HTMLCanvasElement>(null);
  const flashTimerRef = useRef<number>(0);

  useEffect(() => {
    if (initialProcgenAlgo) setProcAlgo(initialProcgenAlgo);
  }, [initialProcgenAlgo]);

  useEffect(() => {
    if (initialNetMode) setNetMode(initialNetMode);
  }, [initialNetMode]);

  useEffect(() => {
    if (typeof initialPingMs === "number") setPingMs(initialPingMs);
  }, [initialPingMs]);

  const runProcgen = useCallback(async () => {
    const res = await cogworksApi.generateGameEngProcgen({
      algorithm: procAlgo,
      seed,
      wall_pct: wallPct,
      smooth_steps: smoothSteps,
      noise_scale: noiseScale,
    });
    setProcgen(res);
  }, [procAlgo, seed, wallPct, smoothSteps, noiseScale]);

  useEffect(() => {
    runProcgen();
  }, [runProcgen]);

  // Draw Procgen Canvas cleanly whenever data updates
  useEffect(() => {
    if (!procgen || !procCanvasRef.current) return;
    const ctx = prepareHiDpiCanvas(procCanvasRef.current, 640, 400);
    if (!ctx) return;

    const w = 640;
    const h = 400;
    const rows = procgen.grid.length || 20;
    const cols = procgen.grid[0]?.length || 32;
    const cw = w / cols;
    const ch = h / rows;

    const colorByCode = new Map(procgen.legend.map((l) => [l.code, l.color]));
    ctx.clearRect(0, 0, w, h);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const code = procgen.grid[y][x];
        ctx.fillStyle = colorByCode.get(code) || "#0f172a";
        ctx.fillRect(x * cw, y * ch, cw + 0.5, ch + 0.5);
        ctx.strokeStyle = "rgba(15, 23, 42, 0.25)";
        ctx.strokeRect(x * cw, y * ch, cw, ch);
      }
    }
  }, [procgen]);

  const runNetcode = useCallback(async () => {
    const res = await cogworksApi.simulateGameEngNetcode({
      mode: netMode,
      ping_ms: pingMs,
      jitter_ms: jitterMs,
      packet_loss_pct: lossPct,
    });
    setNetResult(res);
  }, [netMode, pingMs, jitterMs, lossPct]);

  useEffect(() => {
    runNetcode();
  }, [runNetcode]);

  // 60fps Animated Netcode & Hitbox Rewind Visualizer
  useEffect(() => {
    if (!netResult || !netCanvasRef.current || netResult.snapshots.length === 0) return;
    const canvas = netCanvasRef.current;
    if (!prepareHiDpiCanvas(canvas, 680, 225)) return;

    const W = 680;
    const H = 225;
    const snaps = netResult.snapshots;
    let frameTime = 0;
    let lastTs = performance.now();
    let rafId = 0;

    const mapX = (u: number) => 48 + (u / 100) * (W - 96);

    const draw = (now: number) => {
      const ctx = prepareHiDpiCanvas(netCanvasRef.current, W, H);
      if (!ctx) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      const dt = Math.min(0.05, (now - lastTs) / 1000) * simSpeedRef.current;
      lastTs = now;
      frameTime += dt * 5.0; // calm baseline 5 snapshots/sec @ 1x (2.5/sec @ 0.5x)
      const idxF = frameTime % snaps.length;
      const i0 = Math.floor(idxF);
      const i1 = (i0 + 1) % snaps.length;
      const alpha = idxF - i0;
      const s0 = snaps[i0];
      const s1 = snaps[i1];
      const lerp = (a: number, b: number) => (Math.abs(b - a) > 35 ? b : a + (b - a) * alpha);

      const clientX = mapX(lerp(s0.client_x, s1.client_x));
      const serverX = mapX(lerp(s0.server_x, s1.server_x));
      const remoteX = mapX(lerp(s0.remote_interp_x, s1.remote_interp_x));

      ctx.fillStyle = "#090d16";
      ctx.fillRect(0, 0, W, H);

      // Lane guides
      const lanes = [
        { y: 54, label: "CLIENT PREDICTED", color: "#38bdf8" },
        { y: 118, label: "SERVER AUTHORITY", color: "#10b981" },
        { y: 182, label: "REMOTE / INTERP", color: "#f59e0b" },
      ];
      for (const l of lanes) {
        ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
        ctx.beginPath();
        ctx.moveTo(40, l.y);
        ctx.lineTo(W - 40, l.y);
        ctx.stroke();
        ctx.fillStyle = l.color;
        ctx.font = "bold 10px Inter, sans-serif";
        ctx.fillText(l.label, 12, l.y - 20);
      }

      // Vertical alignment tether between Client and Server
      ctx.strokeStyle = s0.dropped ? "rgba(244, 63, 94, 0.65)" : "rgba(148, 163, 184, 0.35)";
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(clientX, 54);
      ctx.lineTo(serverX, 118);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Lag-Comp Rewind Ghost Hitbox behind Server during shot flash
      if (flashTimerRef.current > 0) {
        flashTimerRef.current = Math.max(0, flashTimerRef.current - dt * 0.8);
        const ghostX = remoteX;
        ctx.strokeStyle = "#ec4899";
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(ghostX - 15, 118 - 15, 30, 30);
        ctx.setLineDash([]);
        ctx.fillStyle = "#f472b6";
        ctx.font = "bold 10px Inter, sans-serif";
        ctx.fillText("REWIND HITBOX", ghostX - 36, 118 + 28);

        // Shot laser trace at Remote shooter view
        ctx.strokeStyle = netResult.mode === "lag_comp_rewind" ? "#ec4899" : "#f43f5e";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(remoteX, 182);
        ctx.lineTo(remoteX, 118);
        ctx.stroke();
      }

      // Client Box
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(clientX - 14, 54 - 14, 28, 28);
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(clientX - 14, 54 - 14, 28, 28);

      // Server Authoritative Outline + Box
      ctx.fillStyle = "rgba(16, 185, 129, 0.28)";
      ctx.fillRect(serverX - 15, 118 - 15, 30, 30);
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(serverX - 15, 118 - 15, 30, 30);

      // Remote / Interpolated Target
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(remoteX - 14, 182 - 14, 28, 28);
      ctx.strokeStyle = "#fef3c7";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(remoteX - 14, 182 - 14, 28, 28);

      // Packet drop badge
      ctx.fillStyle = s0.dropped ? "#f43f5e" : "#94a3b8";
      ctx.font = "11px monospace";
      ctx.fillText(
        `Tick ${s0.tick}/59 | Drift: ${s0.error.toFixed(1)}u ${s0.dropped ? "· PACKET DROPPED" : ""}`,
        W - 255,
        22
      );

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [netResult]);

  const handleFireShot = () => {
    if (!netResult) return;
    flashTimerRef.current = 1.3;
    setShotFeedback({
      tick: Math.floor(Math.random() * 40) + 10,
      withoutRewind: netResult.hit_without_rewind,
      withRewind: netResult.hit_with_rewind,
      desync: netResult.desync_offset_units,
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. Seeded Procedural World & UE5 PCG */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" /> Seeded Procedural Generation & UE5 PCG
            </div>
            <h2 className="text-lg font-bold text-slate-100">Cellular Caves, BSP Dungeons & Perlin Biomes</h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {([
              ["cellular_caves", "Cellular Caves"],
              ["bsp_dungeon", "BSP Dungeon"],
              ["perlin_biomes", "Perlin Biomes"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setProcAlgo(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  procAlgo === id
                    ? "bg-purple-500/20 text-purple-300 border-purple-500/50"
                    : "bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          <div className="lg:col-span-2 space-y-3">
            <canvas
              ref={procCanvasRef}
              width={640}
              height={400}
              style={{ aspectRatio: "640 / 400" }}
              className="w-full rounded-xl border border-slate-800 bg-slate-950"
            />
            {procgen && (
              <div className="flex flex-wrap items-center gap-3">
                {procgen.legend.map((l) => (
                  <span key={l.code} className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                    <span className="w-3 h-3 rounded-sm border border-white/20" style={{ backgroundColor: l.color }} />
                    {l.label}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4 bg-slate-950/70 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <label className="block text-xs text-slate-400 mb-1">Deterministic Seed</label>
                <input
                  type="number"
                  value={seed}
                  onChange={(e) => setSeed(Number(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-100 font-mono"
                />
              </div>
              <button
                onClick={() => setSeed(Math.floor(Math.random() * 9999) + 1)}
                className="mt-5 px-3 py-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-xs font-semibold text-purple-200 flex items-center gap-1"
              >
                <Dices className="w-3.5 h-3.5" /> Randomize
              </button>
            </div>

            {procAlgo === "cellular_caves" && (
              <>
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Initial Wall Density</span>
                    <span className="font-mono text-purple-300">{wallPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={60}
                    value={wallPct}
                    onChange={(e) => setWallPct(Number(e.target.value))}
                    className="w-full accent-purple-400"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Smoothing Passes</span>
                    <span className="font-mono text-purple-300">{smoothSteps}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={6}
                    value={smoothSteps}
                    onChange={(e) => setSmoothSteps(Number(e.target.value))}
                    className="w-full accent-purple-400"
                  />
                </div>
              </>
            )}

            {procAlgo === "perlin_biomes" && (
              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Noise Frequency Scale</span>
                  <span className="font-mono text-purple-300">{noiseScale.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.06}
                  max={0.28}
                  step={0.02}
                  value={noiseScale}
                  onChange={(e) => setNoiseScale(Number(e.target.value))}
                  className="w-full accent-purple-400"
                />
              </div>
            )}

            {procgen && (
              <div className="space-y-2.5 pt-2 border-t border-slate-800">
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(procgen.metrics).map(([k, v]) => (
                    <div key={k} className="bg-slate-900 border border-slate-800 rounded-lg p-2">
                      <div className="text-[10px] uppercase text-slate-400">{k.replace(/_/g, " ")}</div>
                      <div className="text-sm font-bold text-slate-100">{v}</div>
                    </div>
                  ))}
                </div>
                <div className="p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/25 text-xs text-purple-200 leading-relaxed">
                  {procgen.takeaway}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. UE5 Replication & Lag-Comp Hitbox Rewind Simulator */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-pink-400 flex items-center gap-1.5">
              <Network className="w-3.5 h-3.5" /> UE5 Multiplayer Replication & Lag Compensation
            </div>
            <h3 className="text-lg font-bold text-slate-100">Client Prediction, Server Reconciliation & Hitbox Rewind</h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SimSpeedPill />
            <button
              onClick={handleFireShot}
              className="px-4 py-2 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/50 text-xs font-bold text-pink-200 flex items-center gap-1.5 shadow-sm"
            >
              <Crosshair className="w-4 h-4" /> Fire Shot at Target
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {([
            ["naive", "Naive Server-Wait"],
            ["prediction_reconciliation", "Prediction + Reconciliation"],
            ["lag_comp_rewind", "Lag-Comp Hitbox Rewind"],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setNetMode(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                netMode === id
                  ? "bg-pink-500/20 text-pink-200 border-pink-500/50"
                  : "bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          <div className="lg:col-span-2 space-y-3">
            <canvas
              ref={netCanvasRef}
              width={680}
              height={225}
              style={{ aspectRatio: "680 / 225" }}
              className="w-full rounded-xl border border-slate-800 bg-slate-950"
            />
            {shotFeedback && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className={`p-3 rounded-xl border ${shotFeedback.withoutRewind ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-200" : "bg-rose-500/10 border-rose-500/30 text-rose-200"}`}>
                  <div className="font-bold">Without Server Rewind:</div>
                  <div>{shotFeedback.withoutRewind ? "HIT (low ping)" : `MISSED — target shifted ${shotFeedback.desync}u during RTT!`}</div>
                </div>
                <div className="p-3 rounded-xl border bg-pink-500/10 border-pink-500/30 text-pink-200">
                  <div className="font-bold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> With Hitbox Rewind:
                  </div>
                  <div>HIT CONFIRMED — Server rewound hitbox buffer by {(pingMs * 0.5).toFixed(0)}ms!</div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 bg-slate-950/70 border border-slate-800 rounded-xl p-4">
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>Round-Trip Ping</span>
                <span className="font-mono text-pink-300">{pingMs} ms</span>
              </div>
              <input
                type="range"
                min={0}
                max={350}
                step={10}
                value={pingMs}
                onChange={(e) => setPingMs(Number(e.target.value))}
                className="w-full accent-pink-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>Network Jitter</span>
                <span className="font-mono text-pink-300">{jitterMs} ms</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={jitterMs}
                onChange={(e) => setJitterMs(Number(e.target.value))}
                className="w-full accent-pink-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>Packet Loss</span>
                <span className="font-mono text-pink-300">{lossPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={30}
                value={lossPct}
                onChange={(e) => setLossPct(Number(e.target.value))}
                className="w-full accent-pink-400"
              />
            </div>

            {netResult && (
              <div className="pt-2 border-t border-slate-800 space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-900 border border-slate-800 rounded-lg p-2">
                    <div className="text-[10px] text-slate-400">Avg Drift</div>
                    <div className="text-sm font-bold text-slate-100">{netResult.avg_error} u</div>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded-lg p-2">
                    <div className="text-[10px] text-slate-400">Shot Offset</div>
                    <div className="text-sm font-bold text-pink-300">{netResult.desync_offset_units} u</div>
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-pink-500/10 border border-pink-500/25 text-pink-200 leading-relaxed flex items-start gap-1.5">
                  <Radio className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{netResult.takeaway}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
