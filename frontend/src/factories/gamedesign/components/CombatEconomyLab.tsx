import { useEffect, useState } from "react";
import { Coins, Shield, Sparkles, TrendingUp } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { GameDesignEconomyResult } from "../../../core/types";

export function CombatEconomyLab({
  initialSection,
}: {
  initialSection?: "combat" | "loot" | "xp";
}) {
  const [section, setSection] = useState<"combat" | "loot" | "xp">(initialSection || "combat");
  const [baseDamage, setBaseDamage] = useState(80);
  const [aps, setAps] = useState(2.0);
  const [buffPct, setBuffPct] = useState(40);
  const [buffCount, setBuffCount] = useState(3);
  const [stackingMode, setStackingMode] = useState<"additive" | "multiplicative">("additive");
  const [critChance, setCritChance] = useState(25);
  const [critMult, setCritMult] = useState(2.0);
  const [targetHp, setTargetHp] = useState(2000);
  const [targetArmor, setTargetArmor] = useState(120);
  const [dropRate, setDropRate] = useState(5);
  const [hardPity, setHardPity] = useState(25);
  const [xpCurve, setXpCurve] = useState<"linear" | "quadratic" | "exponential">("quadratic");
  const [res, setRes] = useState<GameDesignEconomyResult | null>(null);

  useEffect(() => {
    if (initialSection) setSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    cogworksApi
      .simulateGameDesignEconomy({
        base_damage: baseDamage,
        attacks_per_sec: aps,
        buff_pct: buffPct,
        buff_count: buffCount,
        stacking_mode: stackingMode,
        crit_chance_pct: critChance,
        crit_multiplier: critMult,
        target_hp: targetHp,
        target_armor: targetArmor,
        drop_rate_pct: dropRate,
        hard_pity_pulls: hardPity,
        xp_curve: xpCurve,
      })
      .then(setRes)
      .catch(() => {});
  }, [baseDamage, aps, buffPct, buffCount, stackingMode, critChance, critMult, targetHp, targetArmor, dropRate, hardPity, xpCurve]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "combat", label: "GAS Combat & Armor TTK", icon: <Shield className="h-4 w-4" /> },
          { id: "loot", label: "Loot Pity Monte Carlo (500 Runs)", icon: <Sparkles className="h-4 w-4" /> },
          { id: "xp", label: "XP Progression Curves (Lv 1–20)", icon: <TrendingUp className="h-4 w-4" /> },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSection(t.id as any)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              section === t.id ? "border-rose-400 bg-rose-500/20 text-rose-100" : "border-slate-800 bg-slate-900 text-slate-300"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {section === "combat" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 lg:col-span-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">UE5 GAS Damage Stacking</h3>
              <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-0.5">
                {(["additive", "multiplicative"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setStackingMode(m)}
                    className={`rounded-md px-2.5 py-1 font-semibold capitalize ${
                      stackingMode === m ? "bg-rose-500 text-white" : "text-slate-400"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-slate-400">Base Hit Damage ({baseDamage})</span>
                <input type="range" min={20} max={200} step={5} value={baseDamage} onChange={(e) => setBaseDamage(Number(e.target.value))} className="w-full accent-rose-500" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Attacks / Sec ({aps})</span>
                <input type="range" min={0.5} max={5} step={0.25} value={aps} onChange={(e) => setAps(Number(e.target.value))} className="w-full accent-rose-500" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Per-Buff Bonus ({buffPct}%)</span>
                <input type="range" min={10} max={80} step={5} value={buffPct} onChange={(e) => setBuffPct(Number(e.target.value))} className="w-full accent-amber-400" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Active Buffs ({buffCount})</span>
                <input type="range" min={0} max={6} step={1} value={buffCount} onChange={(e) => setBuffCount(Number(e.target.value))} className="w-full accent-amber-400" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Crit Chance ({critChance}%)</span>
                <input type="range" min={0} max={100} step={5} value={critChance} onChange={(e) => setCritChance(Number(e.target.value))} className="w-full accent-purple-400" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Crit Mult ({critMult}x)</span>
                <input type="range" min={1.25} max={3.5} step={0.25} value={critMult} onChange={(e) => setCritMult(Number(e.target.value))} className="w-full accent-purple-400" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Boss HP ({targetHp})</span>
                <input type="range" min={500} max={8000} step={250} value={targetHp} onChange={(e) => setTargetHp(Number(e.target.value))} className="w-full accent-cyan-400" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Boss Armor ({targetArmor})</span>
                <input type="range" min={0} max={400} step={20} value={targetArmor} onChange={(e) => setTargetArmor(Number(e.target.value))} className="w-full accent-cyan-400" />
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 lg:col-span-7 space-y-4">
            {res && (
              <>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-center text-xs">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] text-slate-500">Buff Mult</div>
                    <div className={`font-bold ${stackingMode === "multiplicative" && res.buff_multiplier > 3 ? "text-rose-400" : "text-amber-300"}`}>
                      {res.buff_multiplier}x
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] text-slate-500">Effective DPS</div>
                    <div className="font-bold text-white">{res.effective_dps}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] text-slate-500">Effective HP</div>
                    <div className="font-bold text-cyan-300">{res.effective_hp}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] text-slate-500">Boss TTK</div>
                    <div className="font-bold text-emerald-300">{res.ttk_seconds}s</div>
                  </div>
                </div>

                {/* Armor vs Effective DPS SVG Curve */}
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="mb-2 text-[11px] font-semibold text-slate-300">Asymptotic Armor Mitigation Curve (0 → 400 Armor)</div>
                  <svg viewBox="0 0 440 130" className="w-full h-32">
                    <line x1="25" y1="108" x2="425" y2="108" stroke="#334155" strokeWidth="1" />
                    <line x1="25" y1="15" x2="25" y2="108" stroke="#334155" strokeWidth="1" />
                    {(() => {
                      const maxD = Math.max(1, res.armor_curve[0]?.effective_dps || 1);
                      const pts = res.armor_curve
                        .map((pt, i) => {
                          const px = 25 + (i / (res.armor_curve.length - 1)) * 395;
                          const py = 105 - (pt.effective_dps / maxD) * 85;
                          return `${px.toFixed(1)},${py.toFixed(1)}`;
                        })
                        .join(" ");
                      return <polyline fill="none" stroke="#f43f5e" strokeWidth="2.5" points={pts} />;
                    })()}
                    <text x="28" y="123" fill="#94a3b8" fontSize="10">0 Armor</text>
                    <text x="200" y="123" fill="#94a3b8" fontSize="10">200 Armor (67% DR)</text>
                    <text x="365" y="123" fill="#94a3b8" fontSize="10">400 Armor</text>
                  </svg>
                </div>
                <p className="text-xs text-slate-300">{res.takeaway}</p>
              </>
            )}
          </div>
        </div>
      )}

      {section === "loot" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2">
              <Coins className="h-5 w-5 text-amber-400" />
              <div>
                <h3 className="text-base font-bold text-white">500-Trial Loot Pity Monte Carlo</h3>
                <p className="text-slate-400">Spot 95th-percentile RNG horror streaks vs Soft + Hard Pity caps</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <label className="space-y-1">
                <span className="text-slate-400">Drop Chance: {dropRate}%</span>
                <input type="range" min={1} max={25} value={dropRate} onChange={(e) => setDropRate(Number(e.target.value))} className="w-36 accent-amber-400 block" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Hard Pity Pull Cap: {hardPity}</span>
                <input type="range" min={8} max={80} value={hardPity} onChange={(e) => setHardPity(Number(e.target.value))} className="w-36 accent-emerald-400 block" />
              </label>
            </div>
          </div>

          {res && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-center text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="text-[10px] text-slate-500">Pure RNG Mean</div>
                  <div className="text-sm font-bold text-slate-200">{res.loot_stats.pure_mean} pulls</div>
                </div>
                <div className="rounded-xl border border-rose-500/35 bg-rose-950/20 p-3">
                  <div className="text-[10px] text-rose-300">Pure RNG Worst Max</div>
                  <div className="text-sm font-bold text-rose-300">{res.loot_stats.pure_max} pulls!</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="text-[10px] text-slate-500">With Pity Mean</div>
                  <div className="text-sm font-bold text-emerald-200">{res.loot_stats.pity_mean} pulls</div>
                </div>
                <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-3">
                  <div className="text-[10px] text-emerald-300">Pity Worst Max</div>
                  <div className="text-sm font-bold text-emerald-300">{res.loot_stats.pity_max} pulls capped</div>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2 rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs">
                {res.loot_stats.histogram.map((b) => (
                  <div key={b.band} className="space-y-1.5 text-center">
                    <div className="flex h-28 items-end justify-center gap-1.5">
                      <div
                        className="w-5 rounded-t bg-rose-500/75"
                        style={{ height: `${Math.min(100, (b.pure_rng / 260) * 100)}%` }}
                        title={`Pure RNG: ${b.pure_rng}`}
                      />
                      <div
                        className="w-5 rounded-t bg-emerald-500/80"
                        style={{ height: `${Math.min(100, (b.with_pity / 260) * 100)}%` }}
                        title={`With Pity: ${b.with_pity}`}
                      />
                    </div>
                    <div className="text-[10px] font-semibold text-slate-300">{b.band} pulls</div>
                    <div className="text-[10px] text-slate-500">{b.pure_rng} vs {b.with_pity}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {section === "xp" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <h3 className="text-base font-bold text-white">Level 1 → 20 XP Pacing Curves</h3>
            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
              {(["linear", "quadratic", "exponential"] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setXpCurve(c)}
                  className={`rounded-lg px-3 py-1 font-semibold capitalize ${
                    xpCurve === c ? "bg-rose-500/25 text-rose-200" : "text-slate-400"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {res && (
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-10 text-xs">
              {res.xp_levels.map((lv) => (
                <div key={lv.level} className="rounded-xl border border-slate-800 bg-slate-950 p-2 text-center">
                  <div className="text-[10px] text-slate-500">Lv {lv.level}</div>
                  <div className="mt-1 font-bold text-amber-300">{lv.xp_required.toLocaleString()}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
