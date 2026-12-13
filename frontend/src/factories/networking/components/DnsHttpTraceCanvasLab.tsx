import { useEffect, useRef, useState } from "react";
import { Globe, Play, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 380;

type HttpMode = "http1" | "http2";

export function DnsHttpTraceCanvasLab() {
  const { simSpeed } = useLearningMode();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [httpMode, setHttpMode] = useState<HttpMode>("http1");
  const [dnsState, setDnsState] = useState<"idle" | "walking" | "done">("idle");
  const [dnsHop, setDnsHop] = useState(0); // 0=Browser,1=Resolver,2=Root,3=TLD,4=Auth,5=Cached Hit
  const [cacheWarm, setCacheWarm] = useState(false);
  const [dnsMs, setDnsMs] = useState(0);

  const [streamProg, setStreamProg] = useState({ json: 0, css: 0, img: 0 });
  const [streaming, setStreaming] = useState(false);
  const [seen, setSeen] = useState({ cold: false, cached: false, h2: false });

  const startColdDns = () => {
    setCacheWarm(false);
    setDnsState("walking");
    setDnsHop(0);
    setDnsMs(4);
  };

  const startCachedDns = () => {
    setCacheWarm(true);
    setDnsState("walking");
    setDnsHop(1);
    setDnsMs(1);
    setSeen((p) => ({ ...p, cached: true }));
  };

  const triggerHttpBurst = () => {
    setStreamProg({ json: 0, css: 0, img: 0 });
    setStreaming(true);
    if (httpMode === "http2") setSeen((p) => ({ ...p, h2: true }));
  };

  useEffect(() => {
    if (dnsState !== "walking") return;
    const t = window.setInterval(() => {
      setDnsHop((h) => {
        if (cacheWarm) {
          setDnsState("done");
          setDnsMs(2);
          return 1;
        }
        if (h >= 4) {
          setDnsState("done");
          setCacheWarm(true);
          setSeen((p) => ({ ...p, cold: true }));
          return 4;
        }
        setDnsMs((ms) => ms + (h === 0 ? 18 : 24));
        return h + 1;
      });
    }, Math.max(180, Math.round(420 / simSpeed)));
    return () => window.clearInterval(t);
  }, [dnsState, cacheWarm, simSpeed]);

  useEffect(() => {
    if (!streaming) return;
    const t = window.setInterval(() => {
      setStreamProg((p) => {
        if (httpMode === "http1") {
          // Strict serial HoL blocking: slow json must hit 100 before css starts, then img
          const nJson = Math.min(100, p.json + 4 * simSpeed);
          const nCss = nJson >= 100 ? Math.min(100, p.css + 9 * simSpeed) : p.css;
          const nImg = nCss >= 100 ? Math.min(100, p.img + 7 * simSpeed) : p.img;
          if (nImg >= 100) setStreaming(false);
          return { json: nJson, css: nCss, img: nImg };
        } else {
          // Multiplexed concurrently: fast CSS beats slow JSON!
          const nJson = Math.min(100, p.json + 3.5 * simSpeed);
          const nCss = Math.min(100, p.css + 10 * simSpeed);
          const nImg = Math.min(100, p.img + 6.5 * simSpeed);
          if (nJson >= 100 && nCss >= 100 && nImg >= 100) setStreaming(false);
          return { json: nJson, css: nCss, img: nImg };
        }
      });
    }, 45);
    return () => window.clearInterval(t);
  }, [streaming, httpMode, simSpeed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (!ctx) return;
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // TOP HALF: Recursive DNS 5-node pipeline
    ctx.fillStyle = "#0b1220";
    ctx.fillRect(24, 20, CANVAS_W - 48, 160);
    ctx.strokeStyle = "#1e293b";
    ctx.strokeRect(24, 20, CANVAS_W - 48, 160);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "700 11px ui-sans-serif, system-ui";
    ctx.fillText("1. DNS RECURSIVE LOOKUP WALK (api.cogworks.dev)", 38, 42);

    const nodes = [
      { x: 96, title: "Browser", sub: "Stub" },
      { x: 262, title: "Resolver", sub: cacheWarm ? "Cache HIT!" : "ISP/1.1.1.1" },
      { x: 438, title: "Root (.)", sub: ".dev?" },
      { x: 614, title: "TLD (.dev)", sub: "cogworks?" },
      { x: 774, title: "Authoritative", sub: "198.51.100.42" },
    ];

    nodes.forEach((n, idx) => {
      if (idx < nodes.length - 1) {
        const activeEdge = dnsHop > idx && !cacheWarm;
        ctx.strokeStyle = activeEdge ? "#f59e0b" : "#334155";
        ctx.lineWidth = activeEdge ? 2.6 : 1.5;
        ctx.beginPath();
        ctx.moveTo(n.x + 54, 106);
        ctx.lineTo(nodes[idx + 1].x - 54, 106);
        ctx.stroke();
      }
      const lit = dnsState !== "idle" && (cacheWarm ? idx <= 1 : idx <= dnsHop);
      ctx.fillStyle = lit ? "rgba(245, 158, 11, 0.22)" : "#0f172a";
      ctx.strokeStyle = lit ? "#fbbf24" : "#334155";
      ctx.lineWidth = lit ? 2 : 1.2;
      ctx.fillRect(n.x - 54, 78, 108, 56);
      ctx.strokeRect(n.x - 54, 78, 108, 56);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 11px ui-sans-serif, system-ui";
      ctx.fillText(n.title, n.x - 42, 102);
      ctx.fillStyle = lit ? "#fcd34d" : "#94a3b8";
      ctx.font = "600 10px ui-monospace, monospace";
      ctx.fillText(n.sub, n.x - 42, 120);
    });

    // BOTTOM HALF: HTTP/1.1 vs HTTP/2 Multiplexing Streams
    ctx.fillStyle = "#0b1220";
    ctx.fillRect(24, 200, CANVAS_W - 48, 160);
    ctx.strokeStyle = "#1e293b";
    ctx.strokeRect(24, 200, CANVAS_W - 48, 160);

    ctx.fillStyle = httpMode === "http2" ? "#4ade80" : "#fb7185";
    ctx.font = "700 11px ui-sans-serif, system-ui";
    ctx.fillText(
      httpMode === "http2"
        ? "2. HTTP/2 MULTIPLEXED STREAMS (Urgent CSS passes Slow JSON concurrently)"
        : "2. HTTP/1.1 SERIAL CONNECTION (Fast CSS stuck behind Slow JSON!)",
      38,
      224
    );

    const bars = [
      { label: "Stream 1 · Slow /api/report.json", val: streamProg.json, col: "#f59e0b", y: 248 },
      { label: "Stream 2 · Urgent styles.css", val: streamProg.css, col: "#38bdf8", y: 286 },
      { label: "Stream 3 · Hero logo.svg", val: streamProg.img, col: "#a855f7", y: 324 },
    ];
    for (const b of bars) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "600 11px ui-monospace, monospace";
      ctx.fillText(b.label, 38, b.y + 14);

      const bx = 300;
      const bw = 460;
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(bx, b.y, bw, 20);
      ctx.strokeStyle = "#334155";
      ctx.strokeRect(bx, b.y, bw, 20);

      ctx.fillStyle = b.col;
      ctx.fillRect(bx, b.y, (bw * b.val) / 100, 20);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText(`${Math.round(b.val)}%`, bx + bw + 12, b.y + 14);
    }
  }, [dnsState, dnsHop, cacheWarm, httpMode, streamProg]);

  const challenges: PlayChallengeItem[] = [
    { id: "dns-cold", title: "Trace Full Cold Walk", hint: "Run Cold DNS Walk from Root -> TLD -> Authoritative.", achieved: seen.cold },
    { id: "dns-hit", title: "Trigger ~1ms Cache Hit", hint: "Run Repeat (Cache Hit) while TTL is warm to skip Root/TLD!", achieved: seen.cached },
    { id: "dns-h2", title: "Cure HoL Blocking via HTTP/2", hint: "Flip to HTTP/2 Multiplex and click Fetch Burst so CSS finishes first.", achieved: seen.h2 },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Globe className="h-4 w-4" />
              <span>DNS Recursive Hierarchy &amp; HTTP/2 Stream Multiplexer</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Contrast slow <strong className="text-amber-300">cold 4-hop DNS</strong> vs instant caches, and cure Head-of-Line stalls with HTTP/2!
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
                <div className="text-[10px] font-bold uppercase text-slate-400">DNS Lookup Time</div>
                <div className="mt-1 font-mono text-xl font-bold text-amber-300">{dnsMs} ms</div>
                <div className="text-[10px] text-slate-400">{cacheWarm ? "TTL Warm (Cache Hit)" : "Cold Traversal"}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">HTTP Transport</div>
                <div className="mt-1 font-mono text-lg font-bold text-emerald-300">{httpMode === "http2" ? "HTTP/2" : "HTTP/1.1"}</div>
                <div className="text-[10px] text-slate-400">{httpMode === "http2" ? "Multiplexed Streams" : "Serial Pipe Queue"}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={startColdDns}
                className="min-h-[38px] rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
              >
                Cold DNS Walk
              </button>
              <button
                onClick={startCachedDns}
                className="min-h-[38px] rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
              >
                Repeat (Cache Hit)
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => setHttpMode("http1")}
                className={`min-h-[36px] rounded-xl border px-2 py-1 text-xs font-semibold ${
                  httpMode === "http1" ? "border-rose-400 bg-rose-500/20 text-rose-100" : "border-slate-800 bg-slate-950 text-slate-300"
                }`}
              >
                HTTP/1.1 Serial
              </button>
              <button
                onClick={() => setHttpMode("http2")}
                className={`min-h-[36px] rounded-xl border px-2 py-1 text-xs font-semibold ${
                  httpMode === "http2" ? "border-emerald-400 bg-emerald-500/20 text-emerald-100" : "border-slate-800 bg-slate-950 text-slate-300"
                }`}
              >
                HTTP/2 Multiplex
              </button>
            </div>

            <button
              onClick={triggerHttpBurst}
              className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400"
            >
              <Play className="h-3.5 w-3.5" />
              Fetch 3 Assets Burst
            </button>

            <button
              onClick={() => {
                setCacheWarm(false);
                setDnsState("idle");
                setDnsHop(0);
                setDnsMs(0);
                setStreamProg({ json: 0, css: 0, img: 0 });
                setStreaming(false);
              }}
              className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Trace
            </button>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="networking"
        factoryName="Networking & Internet Internals"
        accentColor="#22c55e"
        tabId="dns-lab"
        challenges={challenges}
      />
    </div>
  );
}
