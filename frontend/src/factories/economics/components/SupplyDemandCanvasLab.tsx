import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Scale } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;

export function SupplyDemandCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [demandShift, setDemandShift] = useState(0);
  const [supplyShift, setSupplyShift] = useState(0);
  const [capOn, setCapOn] = useState(false);
  const [priceCap, setPriceCap] = useState(28);
  const [seen, setSeen] = useState({ shifted: false, shortageHit: false, surplusClear: false });

  // Qd = 100 + d - P ; Qs = 20 + s + P -> P* = (80 + d - s)/2
  const market = useMemo(() => {
    const eqP = Math.max(8, (80 + demandShift - supplyShift) / 2);
    const eqQ = Math.max(5, 100 + demandShift - eqP);
    const bindingCap = capOn && priceCap < eqP;
    const effP = bindingCap ? priceCap : eqP;
    const qd = Math.max(0, 100 + demandShift - effP);
    const qs = Math.max(0, 20 + supplyShift + effP);
    const shortage = bindingCap ? Math.max(0, qd - qs) : 0;
    return { eqP, eqQ, effP, qd, qs, shortage, bindingCap };
  }, [demandShift, supplyShift, capOn, priceCap]);

  useEffect(() => {
    if (Math.abs(demandShift) >= 15 || Math.abs(supplyShift) >= 15) setSeen((s) => (s.shifted ? s : { ...s, shifted: true }));
    if (market.shortage >= 12) setSeen((s) => (s.shortageHit ? s : { ...s, shortageHit: true }));
    if (!capOn && market.shortage === 0 && (demandShift !== 0 || supplyShift !== 0)) {
      setSeen((s) => (s.surplusClear ? s : { ...s, surplusClear: true }));
    }
  }, [demandShift, supplyShift, capOn, market]);

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const padL = 68;
    const padB = 46;
    const padT = 36;
    const padR = 32;
    const w = CANVAS_W - padL - padR;
    const h = CANVAS_H - padT - padB;
    const toX = (q: number) => padL + (Math.max(0, Math.min(130, q)) / 130) * w;
    const toY = (p: number) => padT + (1 - Math.max(0, Math.min(100, p)) / 100) * h;

    // Grid
    ctx.strokeStyle = "#111b2e";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = padT + (i / 5) * h;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + w, y);
      ctx.stroke();
    }

    // Demand Line: P = 100 + d - Q
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(100 + demandShift));
    ctx.lineTo(toX(100 + demandShift), toY(0));
    ctx.stroke();

    // Supply Line: P = Q - 20 - s
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(toX(Math.max(0, 20 + supplyShift)), toY(Math.max(0, -20 - supplyShift)));
    ctx.lineTo(toX(120 + supplyShift), toY(100));
    ctx.stroke();

    // Price Cap + Shortage Zone
    if (market.bindingCap) {
      const yCap = toY(market.effP);
      const xQs = toX(market.qs);
      const xQd = toX(market.qd);
      ctx.fillStyle = "rgba(244, 63, 94, 0.22)";
      ctx.fillRect(xQs, yCap - 8, Math.max(0, xQd - xQs), 16);

      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padL, yCap);
      ctx.lineTo(padL + w, yCap);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#fda4af";
      ctx.font = "700 12px Inter, system-ui, sans-serif";
      ctx.fillText(`Price Cap $${market.effP.toFixed(0)} -> Shortage: ${market.shortage.toFixed(0)} units`, padL + 12, yCap - 12);
    }

    // Equilibrium Dot
    const ex = toX(market.eqQ);
    const ey = toY(market.eqP);
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.arc(ex, ey, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#86efac";
    ctx.font = "700 12px monospace";
    ctx.fillText(`Eq ($${market.eqP.toFixed(1)}, Q=${market.eqQ.toFixed(0)})`, ex + 10, ey - 8);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px Inter, system-ui, sans-serif";
    ctx.fillText("Price ($)", 12, padT + 14);
    ctx.fillText("Quantity (Units)", padL + w / 2 - 40, CANVAS_H - 14);
  }, [demandShift, supplyShift, market]);

  const challenges: PlayChallengeItem[] = [
    { id: "shifted", title: "Trigger a Demand or Supply Curve Shock (+/-15)", hint: "Slide Demand or Supply shock and watch Eq Price shift automatically.", achieved: seen.shifted },
    { id: "shortage", title: "Lock a Price Ceiling Causing >= 12 Unit Shortage", hint: "Enable Price Cap below Equilibrium P* cleanly.", achieved: seen.shortageHit },
    { id: "clear", title: "Remove Cap to Let Prices Clear the Market", hint: "Uncheck Price Cap after shifting a curve to watch shortage disappear.", achieved: seen.surplusClear },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Scale className="h-4 w-4 text-yellow-400" />
              Supply, Demand Shocks &amp; Price Ceiling Lab
            </div>
            <p className="text-xs text-slate-400">
              Shift buyer demand or producer supply curves cleanly—then enforce a binding price cap to measure exact created shortages.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} className="w-full rounded-xl border border-slate-800 bg-[#060b16]" />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Market Clearing P*</div>
                <div className="font-mono text-base font-bold text-emerald-300">${market.eqP.toFixed(1)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Active Shortage</div>
                <div className={`font-mono text-base font-bold ${market.shortage > 0 ? "text-rose-400" : "text-slate-300"}`}>
                  {market.shortage.toFixed(0)} units
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-sky-300">
                  <span>Demand Shock</span>
                  <span className="font-mono">{demandShift >= 0 ? `+${demandShift}` : demandShift}</span>
                </div>
                <input type="range" min={-30} max={30} step={5} value={demandShift} onChange={(e) => setDemandShift(Number(e.target.value))} className="w-full accent-sky-400" />
              </div>

              <div>
                <div className="flex justify-between font-semibold text-amber-300">
                  <span>Supply Shock (Frost vs Tech)</span>
                  <span className="font-mono">{supplyShift >= 0 ? `+${supplyShift}` : supplyShift}</span>
                </div>
                <input type="range" min={-30} max={30} step={5} value={supplyShift} onChange={(e) => setSupplyShift(Number(e.target.value))} className="w-full accent-amber-400" />
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-200">
                <span>Enforce Price Ceiling Cap</span>
                <input type="checkbox" checked={capOn} onChange={(e) => setCapOn(e.target.checked)} className="h-4 w-4 accent-rose-500" />
              </label>

              {capOn && (
                <div>
                  <div className="flex justify-between font-semibold text-rose-300">
                    <span>Legal Max Price</span>
                    <span className="font-mono">${priceCap}</span>
                  </div>
                  <input type="range" min={10} max={75} step={2} value={priceCap} onChange={(e) => setPriceCap(Number(e.target.value))} className="w-full accent-rose-400" />
                </div>
              )}

              <button onClick={() => { setDemandShift(0); setSupplyShift(0); setCapOn(false); setPriceCap(28); }} className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-300">
                <RotateCcw className="h-3 w-3" /> Reset Market
              </button>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="economics"
        factoryName="Economics & Game Theory"
        accentColor="#eab308"
        tabId="market-lab"
        challenges={challenges}
        bridges={[
          { label: "Visual Algebra: Solving Simultaneous Line Crossings", factoryId: "algebra", tab: "balance-lab", note: "Market clearing (Q*, P*) is literally finding the intersection of linear Demand and Supply lines!" },
          { label: "Game Design: Faucets, Sinks & In-Game Economies", factoryId: "gamedesign", tab: "economy-lab", note: "Virtual game economies suffer identical hyperinflation & scarcity shocks when loot faucets overrun sinks!" },
        ]}
      />
    </div>
  );
}
