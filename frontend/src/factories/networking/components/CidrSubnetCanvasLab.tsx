import { useEffect, useMemo, useRef, useState } from "react";
import { Network, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 380;

interface RouteRule {
  prefix: string;
  base: [number, number, number, number];
  bits: number;
  nextHop: string;
}

const ROUTE_TABLE: RouteRule[] = [
  { prefix: "10.42.8.128/25", base: [10, 42, 8, 128], bits: 25, nextHop: "Secure-DB-VLAN" },
  { prefix: "10.42.8.0/24", base: [10, 42, 8, 0], bits: 24, nextHop: "App-Cluster-LAN" },
  { prefix: "10.42.0.0/16", base: [10, 42, 0, 0], bits: 16, nextHop: "Corp-Private-VPN" },
  { prefix: "0.0.0.0/0", base: [0, 0, 0, 0], bits: 0, nextHop: "Default-ISP-Gateway" },
];

function ipToUint(octs: [number, number, number, number]): number {
  return (((octs[0] << 24) | (octs[1] << 16) | (octs[2] << 8) | octs[3]) >>> 0);
}

function uintToIp(val: number): string {
  return [(val >>> 24) & 255, (val >>> 16) & 255, (val >>> 8) & 255, val & 255].join(".");
}

export function CidrSubnetCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [prefix, setPrefix] = useState(26);
  const [ipText, setIpText] = useState("10.42.8.150");
  const [seen, setSeen] = useState({ sliced26: false, pt2pt30: false, lpm25: false });

  const parsedOctets = useMemo<[number, number, number, number]>(() => {
    const parts = ipText.trim().split(".").map((s) => Number(s));
    if (parts.length === 4 && parts.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)) {
      return [parts[0], parts[1], parts[2], parts[3]];
    }
    return [10, 42, 8, 150];
  }, [ipText]);

  const cidr = useMemo(() => {
    const ipInt = ipToUint(parsedOctets);
    const maskInt = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
    const netInt = (ipInt & maskInt) >>> 0;
    const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;
    const total = Math.pow(2, 32 - prefix);
    const usable = prefix <= 30 ? total - 2 : prefix === 31 ? 2 : 1;
    const bits = ipInt.toString(2).padStart(32, "0");

    // Longest-prefix match evaluation
    let bestRule = ROUTE_TABLE[ROUTE_TABLE.length - 1];
    const matches = ROUTE_TABLE.map((r) => {
      const rm = r.bits === 0 ? 0 : (~0 << (32 - r.bits)) >>> 0;
      const hit = ((ipInt & rm) >>> 0) === ((ipToUint(r.base) & rm) >>> 0);
      return { ...r, hit };
    });
    const winning = matches.filter((m) => m.hit).sort((a, b) => b.bits - a.bits)[0];
    if (winning) bestRule = winning;

    return {
      bits,
      network: uintToIp(netInt),
      broadcast: uintToIp(bcastInt),
      netmask: uintToIp(maskInt),
      total,
      usable,
      matches,
      bestRule,
    };
  }, [parsedOctets, prefix]);

  useEffect(() => {
    setSeen((p) => ({
      sliced26: p.sliced26 || prefix === 26,
      pt2pt30: p.pt2pt30 || prefix === 30,
      lpm25: p.lpm25 || cidr.bestRule.bits === 25,
    }));
  }, [prefix, cidr.bestRule.bits]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (!ctx) return;
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Top: 32-bit binary mask bar grouped in 4 octets
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 12px ui-sans-serif, system-ui";
    ctx.fillText(`32-BIT IPv4 BINARY BOUNDARY (/${prefix} Network Prefix vs ${32 - prefix} Host Bits)`, 26, 34);

    let x = 26;
    const boxW = 22;
    const boxH = 34;
    for (let i = 0; i < 32; i++) {
      if (i > 0 && i % 8 === 0) x += 14;
      const isNet = i < prefix;
      ctx.fillStyle = isNet ? "rgba(34, 197, 94, 0.22)" : "rgba(56, 189, 248, 0.18)";
      ctx.strokeStyle = isNet ? "#22c55e" : "#38bdf8";
      ctx.lineWidth = 1.4;
      ctx.fillRect(x, 50, boxW, boxH);
      ctx.strokeRect(x, 50, boxW, boxH);

      ctx.fillStyle = isNet ? "#86efac" : "#bae6fd";
      ctx.font = "700 13px ui-monospace, monospace";
      ctx.fillText(cidr.bits[i], x + 7, 72);
      x += boxW + 2;
    }

    ctx.fillStyle = "#4ade80";
    ctx.font = "700 11px ui-sans-serif, system-ui";
    ctx.fillText(`GREEN = Network Bits (${prefix})`, 26, 108);
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`BLUE = Host Bits (${32 - prefix}) -> ${cidr.usable.toLocaleString()} usable hosts`, 230, 108);

    // Bottom: Longest-Prefix Match Routing Table Visualizer
    ctx.fillStyle = "#0b1220";
    ctx.fillRect(26, 134, CANVAS_W - 52, 222);
    ctx.strokeStyle = "#1e293b";
    ctx.strokeRect(26, 134, CANVAS_W - 52, 222);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 12px ui-sans-serif, system-ui";
    ctx.fillText(`LONGEST-PREFIX MATCH ROUTER LOOKUP FOR: ${parsedOctets.join(".")}`, 44, 160);

    cidr.matches.forEach((m, idx) => {
      const ry = 180 + idx * 42;
      const isWinner = m.prefix === cidr.bestRule.prefix;
      ctx.fillStyle = isWinner ? "rgba(34, 197, 94, 0.2)" : m.hit ? "rgba(56, 189, 248, 0.1)" : "#0f172a";
      ctx.strokeStyle = isWinner ? "#22c55e" : m.hit ? "#38bdf8" : "#1e293b";
      ctx.lineWidth = isWinner ? 2 : 1;
      ctx.fillRect(44, ry, CANVAS_W - 88, 34);
      ctx.strokeRect(44, ry, CANVAS_W - 88, 34);

      ctx.fillStyle = isWinner ? "#86efac" : m.hit ? "#bae6fd" : "#64748b";
      ctx.font = "700 12px ui-monospace, monospace";
      ctx.fillText(m.prefix, 58, ry + 22);
      ctx.fillText(`-> ${m.nextHop}`, 240, ry + 22);
      ctx.fillText(
        isWinner ? "WINNER (Longest Match!)" : m.hit ? "Matches (Beaten by longer prefix)" : "No Match",
        510,
        ry + 22
      );
    });
  }, [cidr, prefix, parsedOctets]);

  const challenges: PlayChallengeItem[] = [
    { id: "cidr-26", title: "Carve 62-Host `/26` Subnet", hint: "Slide prefix to `/26` leaving 6 host bits (62 usable hosts).", achieved: seen.sliced26 },
    { id: "cidr-30", title: "Shrink to Router `/30` Link", hint: "Set `/30` leaving strictly 2 usable router endpoints.", achieved: seen.pt2pt30 },
    { id: "cidr-lpm", title: "Win `/25` Longest-Prefix Match", hint: "Probe `10.42.8.150` (matching /25, /24, /16 & /0) so `/25` wins.", achieved: seen.lpm25 },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Network className="h-4 w-4" />
              <span>IPv4 Binary CIDR Bitmask &amp; Router Longest-Prefix Tester</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Slide prefix mask <strong className="text-emerald-300">/16 → /30</strong> to split Network vs Host bits and probe live routing precedence.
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
                <div className="text-[10px] font-bold uppercase text-slate-400">Usable Hosts</div>
                <div className="mt-1 font-mono text-lg font-bold text-sky-300">{cidr.usable.toLocaleString()}</div>
                <div className="text-[10px] text-slate-400">{cidr.total.toLocaleString()} total (−2 IDs)</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Winner Next Hop</div>
                <div className="mt-1 text-xs font-bold text-emerald-300">{cidr.bestRule.nextHop}</div>
                <div className="font-mono text-[10px] text-slate-400">{cidr.bestRule.prefix}</div>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
              <div>
                <div className="mb-1 flex justify-between font-semibold">
                  <span className="text-emerald-300">CIDR Prefix Length</span>
                  <span className="font-mono text-white">/{prefix}</span>
                </div>
                <input
                  type="range"
                  min={16}
                  max={30}
                  step={1}
                  value={prefix}
                  onChange={(e) => setPrefix(Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </div>
              <div className="space-y-1 font-mono text-[11px]">
                <div className="flex justify-between"><span className="text-slate-400">Netmask:</span><span className="text-slate-200">{cidr.netmask}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Network ID:</span><span className="text-emerald-300">{cidr.network}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Broadcast:</span><span className="text-amber-300">{cidr.broadcast}</span></div>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
              <div className="text-[11px] font-bold uppercase text-slate-400">Probe Destination IP</div>
              <input
                type="text"
                value={ipText}
                onChange={(e) => setIpText(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-white"
              />
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {["10.42.8.150", "10.42.8.40", "8.8.8.8"].map((ip) => (
                  <button
                    key={ip}
                    onClick={() => setIpText(ip)}
                    className="min-h-[32px] rounded-lg border border-slate-800 bg-slate-900 px-1.5 font-mono text-[10px] text-slate-300 hover:border-emerald-400"
                  >
                    {ip}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                setPrefix(26);
                setIpText("10.42.8.150");
              }}
              className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Subnet Tester
            </button>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="networking"
        factoryName="Networking & Internet Internals"
        accentColor="#22c55e"
        tabId="subnet-lab"
        challenges={challenges}
      />
    </div>
  );
}
