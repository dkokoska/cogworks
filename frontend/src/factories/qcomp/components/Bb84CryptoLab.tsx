import { useEffect, useMemo, useState } from "react";
import { KeyRound } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { QcompBb84Result, QcompCurriculum } from "../../../core/types";
import { evaluateBb84Qkd } from "../qcompMath";

export function Bb84CryptoLab({
  presets,
  initialPreset,
}: {
  presets: QcompCurriculum["bb84_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "clean_channel_secure");
  const [eveRate, setEveRate] = useState(matched?.eve_rate ?? 0.0);
  const [channelNoise, setChannelNoise] = useState(matched?.channel_noise ?? 0.01);
  const [nPhotons, setNPhotons] = useState(matched?.n_photons ?? 48);
  const [backendEval, setBackendEval] = useState<QcompBb84Result | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setEveRate(p.eve_rate);
    setChannelNoise(p.channel_noise);
    setNPhotons(p.n_photons);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateQcompBb84({
        eve_rate: eveRate,
        channel_noise: channelNoise,
        n_photons: nPhotons,
        seed: 23,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [eveRate, channelNoise, nPhotons]);

  const localRes = useMemo(
    () => evaluateBb84Qkd({ eveRate, channelNoise, nPhotons, seed: 23 }),
    [eveRate, channelNoise, nPhotons]
  );

  const sifted = backendEval?.sifted_bits ?? localRes.siftedBits;
  const errors = backendEval?.error_bits ?? localRes.errorBits;
  const qber = backendEval?.qber_pct ?? localRes.qberPct;
  const eveDetected = backendEval?.eve_detected ?? localRes.eveDetected;
  const photons = backendEval?.sample_photons ?? localRes.samplePhotons;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setEveRate(p.eve_rate);
    setChannelNoise(p.channel_noise);
    setNPhotons(p.n_photons);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Play Lab 4 · BB84 Quantum Key Distribution &amp; 11% Shor–Preskill Alarm
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Vary Eve's intercept fraction — Heisenberg disturbance turns silent fiber wiretapping into measurable ~25% QBER!
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                presetId === p.id
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                  : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500"
              }`}
            >
              {p.label.split(" (")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <KeyRound className="h-4 w-4 text-emerald-400" />
              First 16 Transmitted Photons
            </span>
            <span className={eveDetected ? "text-rose-300 font-bold" : "text-emerald-300 font-bold"}>
              {eveDetected ? "ABORT KEY (> 11%)" : "CHANNEL SECURE"}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 text-[11px] font-mono">
            {photons.slice(0, 16).map((ph) => {
              const cls = !ph.sifted
                ? "border-slate-800 bg-slate-900/50 text-slate-500"
                : ph.match
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                  : "border-rose-500/45 bg-rose-500/20 text-rose-200";
              return (
                <div key={ph.idx} className={`rounded-lg border p-2 ${cls}`}>
                  <div className="flex justify-between">
                    <span>#{ph.idx}</span>
                    <span>{ph.eve_intercepted ? "Eve" : " "}</span>
                  </div>
                  <div className="text-[10px]">
                    A:{ph.alice_basis} B:{ph.bob_basis}
                  </div>
                  <div className="text-[10px] font-bold">
                    {!ph.sifted ? "Discard" : ph.match ? "Match ✓" : "Error ✗"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Eve Intercept Rate</span>
                <span className="text-rose-300 font-mono">{(eveRate * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={eveRate}
                onChange={(e) => setEveRate(Number(e.target.value))}
                className="w-full accent-rose-400"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Fiber Noise</span>
                <span className="text-amber-300 font-mono">{(channelNoise * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.25}
                step={0.01}
                value={channelNoise}
                onChange={(e) => setChannelNoise(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Photons Sent</span>
                <span className="text-emerald-300 font-mono">{nPhotons}</span>
              </div>
              <input
                type="range"
                min={24}
                max={96}
                step={8}
                value={nPhotons}
                onChange={(e) => setNPhotons(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Observed QBER</div>
              <div className={`text-lg font-bold font-mono ${eveDetected ? "text-rose-300" : "text-emerald-300"}`}>
                {qber.toFixed(1)}%
              </div>
              <div className="text-[10px] text-slate-400">Bound: 11.0%</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Sifted Key Length</div>
              <div className="text-lg font-bold text-white font-mono">{sifted} bits</div>
              <div className="text-[10px] text-slate-400">Matched + / × rounds</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Bit Mismatches</div>
              <div className="text-lg font-bold text-amber-300 font-mono">{errors} errs</div>
              <div className="text-[10px] text-slate-400">Full Eve ≈ 25%</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
            <div className="flex justify-between text-[11px] font-semibold text-slate-300">
              <span>Quantum Bit Error Rate Gauge vs 11% Shor–Preskill Abort Threshold</span>
              <span className="font-mono">{qber.toFixed(1)}%</span>
            </div>
            <div className="relative h-3 rounded-full bg-slate-900 overflow-hidden">
              <div
                className={`h-full transition-all ${eveDetected ? "bg-rose-500" : "bg-emerald-400"}`}
                style={{ width: `${Math.min(100, (qber / 35) * 100)}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-amber-300"
                style={{ left: `${(11 / 35) * 100}%` }}
                title="11% Shor-Preskill Security Cutoff"
              />
            </div>
          </div>

          <div className={`rounded-xl border p-3 text-xs ${eveDetected ? "border-rose-500/35 bg-rose-500/10 text-rose-100" : "border-emerald-500/25 bg-emerald-500/10 text-emerald-100"}`}>
            {backendEval?.summary || `BB84 (${sifted}/${nPhotons} sifted): QBER = ${qber.toFixed(1)}%.`}
            {activePreset ? <div className="mt-1 text-[11px] text-slate-300">{activePreset.note}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
