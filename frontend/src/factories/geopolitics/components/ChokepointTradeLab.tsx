import { useEffect, useMemo, useState } from "react";
import { Anchor, ShieldAlert } from "lucide-react";

const STRAITS = [
  { id: "suez", name: "Suez Canal", x: 185, y: 98, share: 12, extraDays: 14, costAdd: 0.28, detour: "Cape of Good Hope (+14d)" },
  { id: "hormuz", name: "Strait of Hormuz", x: 248, y: 122, share: 20, extraDays: 9, costAdd: 0.42, detour: "Overland pipeline limits" },
  { id: "malacca", name: "Strait of Malacca", x: 356, y: 158, share: 25, extraDays: 11, costAdd: 0.35, detour: "Lombok / Sunda Straits (+11d)" },
  { id: "panama", name: "Panama Canal", x: 64, y: 145, share: 6, extraDays: 16, costAdd: 0.22, detour: "Cape Horn / US rail (+16d)" },
  { id: "bosporus", name: "Turkish Straits", x: 176, y: 66, share: 4, extraDays: 7, costAdd: 0.14, detour: "Danube / Baltic rail" },
];

export function ChokepointTradeLab({
  initialBlocked = [],
  initialTariff = 5,
}: {
  initialBlocked?: string[];
  initialTariff?: number;
}) {
  const [blocked, setBlocked] = useState<string[]>(initialBlocked);
  const [tariff, setTariff] = useState(initialTariff);

  useEffect(() => {
    setBlocked(initialBlocked);
  }, [initialBlocked]);

  useEffect(() => {
    setTariff(initialTariff);
  }, [initialTariff]);

  const toggleStrait = (id: string) => {
    setBlocked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const stats = useMemo(() => {
    const active = STRAITS.filter((s) => blocked.includes(s.id));
    const extraDays = active.reduce((a, b) => a + b.extraDays, 0);
    const costMult = 1 + tariff / 100 + active.reduce((a, b) => a + b.costAdd, 0);
    const exposed = Math.min(100, active.reduce((a, b) => a + b.share, 0));
    const resilience = Math.max(5, Math.min(100, 100 - exposed * 1.15 - tariff * 0.45));
    return { active, extraDays, costMult, exposed, resilience };
  }, [blocked, tariff]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12" data-geo-trade-lab="true">
      <div className="rounded-2xl border border-orange-500/35 bg-slate-900/80 p-4 lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-bold text-white">Global Maritime Chokepoint Network</div>
            <div className="text-[11px] text-slate-400">Click any strait node below to block/reopen sea lanes and watch reroutes update live</div>
          </div>
          <span
            data-geo-resilience="true"
            className={`rounded-full border px-3 py-1 font-mono text-xs font-bold ${
              stats.resilience >= 70
                ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                : stats.resilience >= 45
                ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
                : "border-rose-500/50 bg-rose-500/15 text-rose-200"
            }`}
          >
            Resilience: {stats.resilience.toFixed(1)}/100
          </span>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#060b14] p-2">
          <svg viewBox="0 0 440 220" className="w-full select-none">
            {/* Simplified maritime corridor lines */}
            <path
              d="M 64 145 Q 120 110, 185 98 T 248 122 T 356 158"
              fill="none"
              stroke={blocked.length ? "#f59e0b" : "#0ea5e9"}
              strokeWidth={2.5}
              strokeOpacity={0.55}
              strokeDasharray={blocked.length ? "6 4" : undefined}
            />
            {blocked.includes("suez") && (
              <path
                d="M 120 110 C 125 200, 210 212, 290 155"
                fill="none"
                stroke="#f43f5e"
                strokeWidth={2.5}
                strokeDasharray="4 3"
              />
            )}
            {STRAITS.map((s) => {
              const isBlocked = blocked.includes(s.id);
              return (
                <g
                  key={s.id}
                  data-geo-strait={s.id}
                  className="cursor-pointer"
                  onClick={() => toggleStrait(s.id)}
                >
                  <circle cx={s.x} cy={s.y} r={14} fill={isBlocked ? "#7f1d1d" : "#0f172a"} stroke={isBlocked ? "#f43f5e" : "#38bdf8"} strokeWidth={2.5} />
                  <circle cx={s.x} cy={s.y} r={5} fill={isBlocked ? "#fb7185" : "#22d3ee"} />
                  <text x={s.x} y={s.y - 18} textAnchor="middle" fill="#e2e8f0" fontSize={9.5} fontWeight={700}>
                    {s.name}
                  </text>
                  <text x={s.x} y={s.y + 26} textAnchor="middle" fill={isBlocked ? "#fda4af" : "#64748b"} fontSize={8.5}>
                    {isBlocked ? "BLOCKED" : `${s.share}% trade`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STRAITS.map((s) => {
            const on = blocked.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                data-geo-toggle={s.id}
                onClick={() => toggleStrait(s.id)}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-semibold transition ${
                  on ? "border-rose-500 bg-rose-500/20 text-rose-100" : "border-slate-700 bg-slate-950 text-slate-300"
                }`}
              >
                {on ? <ShieldAlert className="h-3 w-3" /> : <Anchor className="h-3 w-3 text-cyan-400" />}
                {s.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-5 space-y-4 text-xs">
        <label className="block text-slate-300">
          Average Tariff &amp; Policy Friction: <span className="font-mono font-bold text-amber-300">{tariff}%</span>
          <input type="range" min={0} max={45} step={1} value={tariff} onChange={(e) => setTariff(Number(e.target.value))} className="mt-1 w-full accent-amber-400" />
        </label>

        <div className="grid grid-cols-2 gap-2 font-mono">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">Added Transit Delay</div>
            <div className="text-base font-bold text-rose-300" data-geo-delay="true">+{stats.extraDays} days</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
            <div className="text-[10px] text-slate-400">Freight Multiplier</div>
            <div className="text-base font-bold text-amber-300">{stats.costMult.toFixed(2)}x</div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-orange-300">Active Detours</div>
          {stats.active.length === 0 ? (
            <div className="text-slate-400">All 5 maritime chokepoints open — normal global shipping flow.</div>
          ) : (
            stats.active.map((s) => (
              <div key={s.id} className="text-slate-200">
                • <strong>{s.name}:</strong> {s.detour}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
