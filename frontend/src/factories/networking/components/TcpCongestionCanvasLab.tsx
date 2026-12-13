import { useEffect, useRef, useState } from "react";
import { Activity, AlertTriangle, Play, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 380;

interface LadderPacket {
  id: number;
  label: string;
  fromClient: boolean;
  progress: number;
  dropped: boolean;
  color: string;
}

export function TcpCongestionCanvasLab() {
  const { simSpeed } = useLearningMode();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [rttMs, setRttMs] = useState(80);
  const [phase, setPhase] = useState<"handshake" | "streaming">("handshake");
  const [cwnd, setCwnd] = useState(2);
  const [cwndHistory, setCwndHistory] = useState<number[]>([1, 2]);
  const [dropNext, setDropNext] = useState(false);
  const [packets, setPackets] = useState<LadderPacket[]>([
    { id: 1, label: "SYN (Seq=100)", fromClient: true, progress: 0.2, dropped: false, color: "#38bdf8" },
  ]);
  const [dropsCount, setDropsCount] = useState(0);
  const [handshakeStage, setHandshakeStage] = useState(0); // 0 SYN, 1 SYN-ACK, 2 ACK, 3 Established
  const nextIdRef = useRef(2);
  const dropNextRef = useRef(dropNext);
  dropNextRef.current = dropNext;

  const triggerHandshake = () => {
    setPhase("handshake");
    setHandshakeStage(0);
    setCwnd(2);
    setCwndHistory([1, 2]);
    setPackets([{ id: nextIdRef.current++, label: "SYN (Seq=100)", fromClient: true, progress: 0.05, dropped: false, color: "#38bdf8" }]);
  };

  useEffect(() => {
    const stepMs = 45;
    const speedFactor = (100 / Math.max(25, rttMs)) * 0.04 * simSpeed;
    const timer = window.setInterval(() => {
      setPackets((prev) => {
        const updated: LadderPacket[] = [];
        for (const p of prev) {
          const np = p.progress + speedFactor;
          if (p.dropped && np >= 0.55) {
            continue; // disappeared at congestion router
          }
          if (np < 1.0) {
            updated.push({ ...p, progress: np });
          } else {
            // Arrived! Advance state machine cleanly
            if (phase === "handshake") {
              setHandshakeStage((st) => {
                if (st === 0) {
                  updated.push({ id: nextIdRef.current++, label: "SYN-ACK (Ack=101)", fromClient: false, progress: 0.02, dropped: false, color: "#34d399" });
                  return 1;
                }
                if (st === 1) {
                  updated.push({ id: nextIdRef.current++, label: "ACK (Connected!)", fromClient: true, progress: 0.02, dropped: false, color: "#a855f7" });
                  return 2;
                }
                setPhase("streaming");
                updated.push({ id: nextIdRef.current++, label: "DATA cwnd=2", fromClient: true, progress: 0.02, dropped: false, color: "#22c55e" });
                return 3;
              });
            } else {
              if (p.fromClient) {
                // Server sends ACK back
                updated.push({ id: nextIdRef.current++, label: `ACK (${cwnd} MSS)`, fromClient: false, progress: 0.02, dropped: false, color: "#38bdf8" });
              } else {
                // Client sends next congestion burst
                const isDrop = dropNextRef.current;
                if (isDrop) {
                  setDropNext(false);
                  setDropsCount((d) => d + 1);
                  setCwnd((c) => {
                    const halved = Math.max(2, Math.floor(c * 0.5));
                    setCwndHistory((h) => [...h, halved].slice(-42));
                    return halved;
                  });
                  updated.push({ id: nextIdRef.current++, label: "PKT DROPPED!", fromClient: true, progress: 0.02, dropped: true, color: "#f43f5e" });
                } else {
                  setCwnd((c) => {
                    const nextC = Math.min(28, c < 8 ? Math.min(8, c + 2) : c + 1);
                    setCwndHistory((h) => [...h, nextC].slice(-42));
                    updated.push({ id: nextIdRef.current++, label: `DATA (${nextC} MSS)`, fromClient: true, progress: 0.02, dropped: false, color: "#22c55e" });
                    return nextC;
                  });
                }
              }
            }
          }
        }
        if (updated.length === 0) {
          updated.push({ id: nextIdRef.current++, label: `RETRANSMIT cwnd=${cwnd}`, fromClient: true, progress: 0.02, dropped: false, color: "#f59e0b" });
        }
        return updated.slice(0, 4);
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [phase, rttMs, simSpeed, cwnd]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (!ctx) return;
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Top half: Client <-> Router <-> Server Ladder
    const clientX = 90;
    const routerX = 240;
    const serverX = 390;

    ctx.strokeStyle = "#1e293b";
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(24, 24, 410, 330);
    ctx.strokeRect(24, 24, 410, 330);

    // Endpoints
    const drawNode = (x: number, label: string, sub: string, col: string) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 76);
      ctx.lineTo(x, 330);
      ctx.stroke();

      ctx.fillStyle = "#0b1220";
      ctx.fillRect(x - 42, 34, 84, 34);
      ctx.strokeRect(x - 42, 34, 84, 34);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 11px ui-sans-serif, system-ui";
      ctx.fillText(label, x - 30, 50);
      ctx.fillStyle = col;
      ctx.font = "600 9px ui-monospace, monospace";
      ctx.fillText(sub, x - 30, 62);
    };

    drawNode(clientX, "Client", "10.0.1.5", "#38bdf8");
    drawNode(routerX, "Router", "Queue", "#f59e0b");
    drawNode(serverX, "Server", ":443", "#22c55e");

    // Draw moving packets
    packets.forEach((p, idx) => {
      const y = 135 + idx * 54;
      const startX = p.fromClient ? clientX : serverX;
      const endX = p.fromClient ? serverX : clientX;
      const x = startX + (endX - startX) * p.progress;

      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(startX, y);
      ctx.lineTo(x, y);
      ctx.stroke();

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 11px ui-monospace, monospace";
      ctx.fillText(p.label, Math.max(clientX - 20, Math.min(serverX - 70, x - 35)), y - 12);
    });

    // Right half: AIMD cwnd Sawtooth Chart
    const gx = 460;
    const gy = 24;
    const gw = CANVAS_W - gx - 24;
    const gh = 330;
    ctx.fillStyle = "#0a101d";
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = "#1e293b";
    ctx.strokeRect(gx, gy, gw, gh);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 12px ui-sans-serif, system-ui";
    ctx.fillText("TCP Congestion Window (cwnd) AIMD Sawtooth", gx + 14, gy + 24);

    const maxCwnd = 30;
    if (cwndHistory.length > 1) {
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      cwndHistory.forEach((val, i) => {
        const px = gx + 18 + (i / Math.max(1, cwndHistory.length - 1)) * (gw - 36);
        const py = gy + gh - 34 - (val / maxCwnd) * (gh - 82);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      const lastVal = cwndHistory[cwndHistory.length - 1];
      const lx = gx + 18 + (gw - 36);
      const ly = gy + gh - 34 - (lastVal / maxCwnd) * (gh - 82);
      ctx.fillStyle = "#4ade80";
      ctx.beginPath();
      ctx.arc(lx, ly, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [packets, cwndHistory]);

  const challenges: PlayChallengeItem[] = [
    { id: "tcp-est", title: "Finish 3-Way Handshake", hint: "Watch SYN -> SYN-ACK -> ACK complete into live DATA streaming.", achieved: phase === "streaming" },
    { id: "tcp-drop", title: "Trigger AIMD Half-Cut", hint: "Click Drop Next Packet while streaming and watch cwnd halve on chart!", achieved: dropsCount >= 1 },
    { id: "tcp-climb", title: "Climb Window >= 14 MSS", hint: "Let clean ACKs ramp cwnd linearly up to >= 14 MSS.", achieved: cwnd >= 14 },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-green-400">
              <Activity className="h-4 w-4" />
              <span>TCP 3-Way Handshake &amp; AIMD Congestion Sawtooth</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Trace <strong className="text-sky-300">SYN/ACK packets</strong> across the link while testing how packet drops halve congestion window <code className="text-emerald-300">cwnd</code>.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas
              ref={canvasRef}
              className="w-full touch-none rounded-xl border border-slate-800 bg-[#060b14]"
              style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
            />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Window (cwnd)</div>
                <div className="mt-1 font-mono text-xl font-bold text-emerald-300">{cwnd} MSS</div>
                <div className="text-[10px] text-slate-400">{phase === "handshake" ? `Handshake step ${handshakeStage + 1}/3` : "Streaming AIMD"}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">BDP (100 Mbps)</div>
                <div className="mt-1 font-mono text-lg font-bold text-cyan-300">{((100 * 1e6 * (rttMs / 1000)) / 8 / 1024).toFixed(0)} KB</div>
                <div className="text-[10px] text-slate-400">Drops injected: {dropsCount}</div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
              <div className="mb-1 flex justify-between font-semibold">
                <span className="text-sky-300">Link RTT Latency</span>
                <span className="font-mono text-white">{rttMs} ms</span>
              </div>
              <input
                type="range"
                min={25}
                max={240}
                step={5}
                value={rttMs}
                onChange={(e) => setRttMs(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </div>

            <button
              onClick={() => setDropNext(true)}
              disabled={phase === "handshake" || dropNext}
              className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/50 bg-rose-500/20 px-3 py-2 text-xs font-bold text-rose-100 hover:bg-rose-500/30 disabled:opacity-45"
            >
              <AlertTriangle className="h-4 w-4 text-rose-400" />
              {dropNext ? "Congestion Drop Armed..." : "Drop Next Packet (Halve cwnd)"}
            </button>

            <button
              onClick={triggerHandshake}
              className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-green-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-green-400"
            >
              <Play className="h-3.5 w-3.5" />
              Fresh 3-Way Handshake
            </button>

            <button
              onClick={() => {
                setDropsCount(0);
                triggerHandshake();
              }}
              className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Sawtooth
            </button>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="networking"
        factoryName="Networking & Internet Internals"
        accentColor="#22c55e"
        tabId="handshake-lab"
        challenges={challenges}
      />
    </div>
  );
}
