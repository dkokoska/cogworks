import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, Pause, Play, Shield, ShieldAlert, Wifi } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

type ScenarioId = "normal" | "ssh_brute" | "syn_flood" | "blended";
type PacketKind = "https_legit" | "dns_legit" | "ssh_brute" | "syn_flood" | "spoofed_ip" | "dns_amp";

interface Packet {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  kind: PacketKind;
  hostile: boolean;
  label: string;
  resolved: boolean;
  blocked: boolean;
  alpha: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface FirewallRules {
  allowHttps: boolean;
  blockExtSsh: boolean;
  synCookies: boolean;
  dropSpoofed: boolean;
  blockDnsAmp: boolean;
}

const CANVAS_W = 860;
const CANVAS_H = 340;
const SRC_LEGIT = { x: 82, y: 100 };
const SRC_ATTACK = { x: 82, y: 245 };
const FW_X = 420;
const DST_WEB = { x: 750, y: 80 };
const DST_DNS = { x: 750, y: 170 };
const DST_SSH = { x: 750, y: 260 };

function pickPacket(scenario: ScenarioId): Omit<Packet, "x" | "y" | "resolved" | "blocked" | "alpha"> {
  const r = Math.random();
  if (scenario === "normal") {
    if (r < 0.72) return { targetX: DST_WEB.x, targetY: DST_WEB.y, kind: "https_legit", hostile: false, label: ":443" };
    return { targetX: DST_DNS.x, targetY: DST_DNS.y, kind: "dns_legit", hostile: false, label: "DNS" };
  }
  if (scenario === "ssh_brute") {
    if (r < 0.4) return { targetX: DST_WEB.x, targetY: DST_WEB.y, kind: "https_legit", hostile: false, label: ":443" };
    return { targetX: DST_SSH.x, targetY: DST_SSH.y, kind: "ssh_brute", hostile: true, label: "SSH:22" };
  }
  if (scenario === "syn_flood") {
    if (r < 0.25) return { targetX: DST_WEB.x, targetY: DST_WEB.y, kind: "https_legit", hostile: false, label: ":443" };
    return { targetX: DST_WEB.x, targetY: DST_WEB.y, kind: "syn_flood", hostile: true, label: "SYN" };
  }
  // blended
  if (r < 0.26) return { targetX: DST_WEB.x, targetY: DST_WEB.y, kind: "https_legit", hostile: false, label: ":443" };
  if (r < 0.45) return { targetX: DST_SSH.x, targetY: DST_SSH.y, kind: "ssh_brute", hostile: true, label: "SSH:22" };
  if (r < 0.68) return { targetX: DST_WEB.x, targetY: DST_WEB.y, kind: "syn_flood", hostile: true, label: "SYN" };
  if (r < 0.85) return { targetX: DST_DNS.x, targetY: DST_DNS.y, kind: "dns_amp", hostile: true, label: "DNS*" };
  return { targetX: DST_WEB.x, targetY: DST_WEB.y, kind: "spoofed_ip", hostile: true, label: "SPOOF" };
}

function shouldAllowPacket(kind: PacketKind, rules: FirewallRules): boolean {
  if (kind === "https_legit") return rules.allowHttps;
  if (kind === "dns_legit") return true;
  if (kind === "ssh_brute") return !rules.blockExtSsh;
  if (kind === "syn_flood") return !rules.synCookies;
  if (kind === "spoofed_ip") return !rules.dropSpoofed;
  if (kind === "dns_amp") return !rules.blockDnsAmp;
  return true;
}

export function PacketFirewallLab() {
  const { simSpeed } = useLearningMode();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [scenario, setScenario] = useState<ScenarioId>("ssh_brute");
  const [running, setRunning] = useState(true);
  const [rules, setRules] = useState<FirewallRules>({
    allowHttps: true,
    blockExtSsh: false,
    synCookies: false,
    dropSpoofed: false,
    blockDnsAmp: false,
  });

  const [hud, setHud] = useState({
    attacksBlocked: 0,
    sshBlocked: 0,
    legitDelivered: 0,
    legitDropped: 0,
    serverLoad: 24,
    synWeathered: false,
  });

  const simRef = useRef({
    packets: [] as Packet[],
    sparks: [] as Spark[],
    spawnCarry: 0,
    attacksBlocked: 0,
    sshBlocked: 0,
    legitDelivered: 0,
    legitDropped: 0,
    load: 20,
    synWeathered: false,
    lastHud: 0,
  });

  const cfgRef = useRef({ scenario, running, rules, simSpeed });
  cfgRef.current = { scenario, running, rules, simSpeed };

  const toggleRule = (key: keyof FirewallRules) => {
    setRules((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    let rafId = 0;

    const frame = (ts: number) => {
      const { scenario: sc, running: isRun, rules: rls, simSpeed: spd } = cfgRef.current;
      const s = simRef.current;

      if (isRun) {
        const spawnRate = sc === "syn_flood" || sc === "blended" ? 0.36 : 0.22;
        s.spawnCarry += spawnRate * spd;
        while (s.spawnCarry >= 1) {
          s.spawnCarry -= 1;
          const spec = pickPacket(sc);
          const origin = spec.hostile ? SRC_ATTACK : SRC_LEGIT;
          s.packets.push({
            x: origin.x + 28,
            y: origin.y + (Math.random() - 0.5) * 14,
            ...spec,
            resolved: false,
            blocked: false,
            alpha: 1,
          });
        }

        // Cool server load gradually
        s.load = Math.max(8, s.load - 0.22 * spd);

        const nextPackets: Packet[] = [];
        for (const p of s.packets) {
          const speed = 3.8 * spd;
          if (!p.resolved) {
            const dx = FW_X - p.x;
            const targetMidY = ((p.y + p.targetY) * 0.5) * 0.85 + (p.hostile ? 210 : 120) * 0.15;
            const dy = targetMidY - p.y;
            const dist = Math.hypot(dx, dy) || 1;
            p.x += (dx / dist) * speed;
            p.y += (dy / dist) * speed;

            if (p.x >= FW_X - 8) {
              p.resolved = true;
              const allowed = shouldAllowPacket(p.kind, rls);
              p.blocked = !allowed;
              if (p.blocked) {
                if (p.hostile) {
                  s.attacksBlocked += 1;
                  if (p.kind === "ssh_brute") s.sshBlocked += 1;
                } else {
                  s.legitDropped += 1;
                }
                for (let k = 0; k < 6; k++) {
                  s.sparks.push({
                    x: FW_X,
                    y: p.y,
                    vx: -1.2 - Math.random() * 2.2,
                    vy: (Math.random() - 0.5) * 3.4,
                    life: 1,
                    color: p.hostile ? "#f59e0b" : "#ef4444",
                  });
                }
              }
            }
            nextPackets.push(p);
          } else if (p.blocked) {
            p.alpha -= 0.08 * spd;
            if (p.alpha > 0.05) nextPackets.push(p);
          } else {
            const dx = p.targetX - p.x;
            const dy = p.targetY - p.y;
            const dist = Math.hypot(dx, dy) || 1;
            p.x += (dx / dist) * speed;
            p.y += (dy / dist) * speed;
            if (dist < 10) {
              if (p.hostile) {
                s.load = Math.min(100, s.load + (p.kind === "syn_flood" ? 6.5 : 5));
              } else {
                s.legitDelivered += 1;
                s.load = Math.min(100, s.load + 0.7);
              }
            } else {
              nextPackets.push(p);
            }
          }
        }
        s.packets = nextPackets;

        s.sparks = s.sparks.filter((sp) => {
          sp.x += sp.vx * spd;
          sp.y += sp.vy * spd;
          sp.life -= 0.055 * spd;
          return sp.life > 0;
        });

        if ((sc === "syn_flood" || sc === "blended") && rls.synCookies && s.load < 45 && s.attacksBlocked >= 6) {
          s.synWeathered = true;
        }
      }

      // Render network diagram
      const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
      if (ctx) {
        ctx.fillStyle = "#060b16";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Network links
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 2;
        for (const src of [SRC_LEGIT, SRC_ATTACK]) {
          ctx.beginPath();
          ctx.moveTo(src.x + 30, src.y);
          ctx.lineTo(FW_X, CANVAS_H / 2);
          ctx.stroke();
        }
        for (const dst of [DST_WEB, DST_DNS, DST_SSH]) {
          ctx.beginPath();
          ctx.moveTo(FW_X, CANVAS_H / 2);
          ctx.lineTo(dst.x - 35, dst.y);
          ctx.stroke();
        }

        // Firewall barrier
        ctx.fillStyle = "rgba(245, 158, 11, 0.14)";
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(FW_X - 18, 28, 36, CANVAS_H - 56, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fcd34d";
        ctx.font = "bold 10px ui-sans-serif, system-ui";
        ctx.fillText("FIREWALL", FW_X - 24, 20);

        // Endpoints
        const drawNode = (x: number, y: number, title: string, sub: string, border: string) => {
          ctx.fillStyle = "#0f172a";
          ctx.strokeStyle = border;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(x - 54, y - 24, 108, 48, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#f8fafc";
          ctx.font = "bold 11px ui-sans-serif, system-ui";
          ctx.fillText(title, x - 44, y - 3);
          ctx.fillStyle = "#94a3b8";
          ctx.font = "10px ui-sans-serif, system-ui";
          ctx.fillText(sub, x - 44, y + 13);
        };

        drawNode(SRC_LEGIT.x, SRC_LEGIT.y, "Legit Users", "HTTPS & DNS", "#34d399");
        drawNode(SRC_ATTACK.x, SRC_ATTACK.y, "Threat Actor", sc.toUpperCase(), "#fb7185");
        drawNode(DST_WEB.x, DST_WEB.y, "Web Server", "TCP :443", "#38bdf8");
        drawNode(DST_DNS.x, DST_DNS.y, "DNS Resolver", "UDP :53", "#a78bfa");
        drawNode(DST_SSH.x, DST_SSH.y, "SSH Bastion", "TCP :22", "#fbbf24");

        // Packets
        for (const p of s.packets) {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.hostile ? "#fb7185" : "#34d399";
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "bold 9px ui-monospace, monospace";
          ctx.fillText(p.label, p.x - 10, p.y - 8);
          ctx.restore();
        }

        // Sparks
        for (const sp of s.sparks) {
          ctx.fillStyle = sp.color;
          ctx.globalAlpha = Math.max(0, sp.life);
          ctx.fillRect(sp.x, sp.y, 3, 3);
          ctx.globalAlpha = 1;
        }
      }

      if (ts - s.lastHud > 120) {
        s.lastHud = ts;
        setHud({
          attacksBlocked: s.attacksBlocked,
          sshBlocked: s.sshBlocked,
          legitDelivered: s.legitDelivered,
          legitDropped: s.legitDropped,
          serverLoad: Math.round(s.load),
          synWeathered: s.synWeathered,
        });
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const challenges: PlayChallengeItem[] = useMemo(
    () => [
      {
        id: "cy-fw-ssh",
        title: "Shut Down SSH Brute-Force",
        hint: "Block ≥ 8 hostile :22 packets while keeping HTTPS :443 flowing cleanly.",
        achieved: hud.sshBlocked >= 8 && rules.allowHttps,
      },
      {
        id: "cy-fw-syn",
        title: "Weather a SYN Flood",
        hint: "Switch to SYN Flood or Blended Attack, enable SYN Rate-Limit, and hold Server Load < 45%.",
        achieved: hud.synWeathered,
      },
      {
        id: "cy-fw-zero-collateral",
        title: "Zero Collateral Damage",
        hint: "Block ≥ 15 hostile packets total with 0 legitimate packets dropped.",
        achieved: hud.attacksBlocked >= 15 && hud.legitDropped === 0,
      },
    ],
    [hud, rules.allowHttps]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Shield className="h-4 w-4" />
              Live Packet &amp; Firewall Arena
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Watch live packets cross the network perimeter—toggle firewall defenses to stop hostile traffic without breaking legitimate users.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
          <div className="space-y-3 xl:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#060b16]">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
                className="block h-auto w-full"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <Wifi className="h-3.5 w-3.5 text-amber-400" /> Traffic:
                </span>
                {(
                  [
                    { id: "normal", label: "Normal Traffic" },
                    { id: "ssh_brute", label: "SSH Brute-Force" },
                    { id: "syn_flood", label: "SYN Flood DDoS" },
                    { id: "blended", label: "Blended Attack" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setScenario(item.id)}
                    className={`min-h-[34px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      scenario === item.id
                        ? "border-amber-500/60 bg-amber-500/20 text-amber-200"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {running ? "Pause" : "Resume"}
              </button>
            </div>
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Attacks Blocked</div>
                <div className="text-lg font-bold text-amber-300">{hud.attacksBlocked}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Legit Delivered</div>
                <div className="text-lg font-bold text-emerald-300">{hud.legitDelivered}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Legit Dropped</div>
                <div className={`text-lg font-bold ${hud.legitDropped > 0 ? "text-rose-400" : "text-slate-300"}`}>
                  {hud.legitDropped}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Server Load</div>
                <div
                  className={`text-lg font-bold ${
                    hud.serverLoad > 70 ? "text-rose-400" : hud.serverLoad > 45 ? "text-amber-300" : "text-emerald-300"
                  }`}
                >
                  {hud.serverLoad}%
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-400" /> Perimeter Firewall Rules
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
                {(
                  [
                    { key: "allowHttps", label: "ALLOW TCP :443 (HTTPS Web)" },
                    { key: "blockExtSsh", label: "BLOCK External TCP :22 (SSH)" },
                    { key: "synCookies", label: "ENABLE SYN Rate-Limit / Cookies" },
                    { key: "dropSpoofed", label: "DROP Spoofed Internal IPs" },
                    { key: "blockDnsAmp", label: "BLOCK DNS Amplification" },
                  ] as const
                ).map((r) => {
                  const active = rules[r.key];
                  return (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => toggleRule(r.key)}
                      className={`flex min-h-[36px] items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-xs font-semibold transition ${
                        active
                          ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                          : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      <span className="truncate">{r.label}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          active ? "bg-emerald-500/30 text-emerald-100" : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {active ? "ON" : "OFF"}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <Activity className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>Keep HTTPS :443 allowed so legitimate customers aren&apos;t collateral damage.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="cyber"
        factoryName="Cybersecurity"
        accentColor="#f59e0b"
        tabId="packet-lab"
        challenges={challenges}
      />
    </div>
  );
}
