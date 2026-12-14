import { useEffect, useState } from "react";
import { Languages } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { LingartPhoneticsResult } from "../../../core/types";

export function PhoneticsShiftLab({
  initialF1 = 300,
  initialF2 = 2250,
  initialRounded = false,
  initialCognate = "pater",
}: {
  initialF1?: number;
  initialF2?: number;
  initialRounded?: boolean;
  initialCognate?: string;
}) {
  const [f1Hz, setF1Hz] = useState(initialF1);
  const [f2Hz, setF2Hz] = useState(initialF2);
  const [rounded, setRounded] = useState(initialRounded);
  const [cognateId, setCognateId] = useState(initialCognate);
  const [res, setRes] = useState<LingartPhoneticsResult | null>(null);

  useEffect(() => {
    setF1Hz(initialF1);
  }, [initialF1]);
  useEffect(() => {
    setF2Hz(initialF2);
  }, [initialF2]);
  useEffect(() => {
    setRounded(initialRounded);
  }, [initialRounded]);
  useEffect(() => {
    setCognateId(initialCognate);
  }, [initialCognate]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .runLingartPhoneticsLab({ f1_hz: f1Hz, f2_hz: f2Hz, rounded, cognate_id: cognateId })
      .then((d) => {
        if (alive) setRes(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [f1Hz, f2Hz, rounded, cognateId]);

  const W = 520;
  const H = 220;
  const padL = 46;
  const padR = 24;
  const padT = 22;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  // Traditional IPA chart puts HIGH F2 (Front) on LEFT, LOW F2 (Back) on RIGHT; LOW F1 (High vowel) at TOP
  const xFromF2 = (f2: number) => padL + ((2450 - Math.max(700, Math.min(2450, f2))) / (2450 - 700)) * plotW;
  const yFromF1 = (f1: number) => padT + ((Math.max(240, Math.min(820, f1)) - 240) / (820 - 240)) * plotH;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-teal-500/30 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-300">
              <Languages className="h-4 w-4" />
              <span>Play Lab 1 · Acoustic IPA Vowel Trapezoid (F1 × F2) &amp; Grimm's Law</span>
            </div>
            <h2 className="text-lg font-bold text-white">Sweep Jaw Height &amp; Tongue Frontness Across Speech Acoustics</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => { setF1Hz(280); setF2Hz(2250); setRounded(false); }} className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-teal-300 hover:bg-slate-700">/i/ 'beet'</button>
            <button type="button" onClick={() => { setF1Hz(500); setF2Hz(1480); setRounded(false); }} className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-amber-300 hover:bg-slate-700">/ə/ Schwa</button>
            <button type="button" onClick={() => { setF1Hz(760); setF2Hz(1100); setRounded(false); }} className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-rose-300 hover:bg-slate-700">/ɑ/ 'father'</button>
            <button type="button" onClick={() => { setF1Hz(310); setF2Hz(880); setRounded(true); }} className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-sky-300 hover:bg-slate-700">/u/ 'boot'</button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>F1 · Jaw Openness (Low = Close / High = Open)</span>
                <span className="font-mono font-bold text-teal-300">{f1Hz} Hz</span>
              </div>
              <input type="range" min={250} max={820} step={10} value={f1Hz} onChange={(e) => setF1Hz(Number(e.target.value))} className="w-full accent-teal-400" />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>F2 · Tongue Frontness (High = Front / Low = Back)</span>
                <span className="font-mono font-bold text-cyan-300">{f2Hz} Hz</span>
              </div>
              <input type="range" min={750} max={2400} step={25} value={f2Hz} onChange={(e) => setF2Hz(Number(e.target.value))} className="w-full accent-cyan-400" />
            </div>

            <button
              type="button"
              onClick={() => setRounded((r) => !r)}
              className={`w-full rounded-xl border py-2 font-semibold transition ${
                rounded ? "border-sky-500/60 bg-sky-950/30 text-sky-200" : "border-slate-800 bg-slate-900 text-slate-300"
              }`}
            >
              Lip Rounding: {rounded ? "ROUNDED (/u/, /o/)" : "UNROUNDED (/i/, /ɑ/)"}
            </button>

            {res && (
              <div className="rounded-xl border border-teal-500/30 bg-teal-950/20 p-3 space-y-1">
                <div className="flex items-baseline justify-between">
                  <span className="text-slate-300">Nearest IPA Vowel</span>
                  <span className="font-mono text-2xl font-bold text-teal-300">{res.nearest_ipa}</span>
                </div>
                <div className="text-white font-semibold">{res.nearest_name}</div>
                <div className="text-[11px] text-slate-400">{res.height} · {res.backness}</div>
              </div>
            )}

            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3 space-y-2">
              <div className="font-semibold text-amber-300">Grimm's Law Cognate Tracker (PIE → Germanic)</div>
              <div className="flex flex-wrap gap-1">
                {(res?.all_cognates || []).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCognateId(c.id)}
                    className={`rounded px-2 py-1 font-mono text-[11px] ${
                      cognateId === c.id ? "bg-amber-500 text-slate-950 font-bold" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    {c.id}
                  </button>
                ))}
              </div>
              {res?.cognate && (
                <div className="space-y-0.5 text-[11px]">
                  <div className="font-mono text-cyan-300">PIE {res.cognate.pie} → {res.cognate.latin_greek}</div>
                  <div className="font-semibold text-emerald-300">{res.cognate.english}</div>
                  <div className="text-slate-400">{res.cognate.rule}</div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {res && (
              <>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="font-semibold text-teal-300">Acoustic IPA Vowel Trapezoid (Standard Front-Left Orientation)</span>
                    <span className="text-[11px] text-slate-400">Front ← F2 (Hz) → Back</span>
                  </div>
                  <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-[#080d17]">
                    <polygon
                      points={`${xFromF2(2250)},${yFromF1(280)} ${xFromF2(880)},${yFromF1(310)} ${xFromF2(1100)},${yFromF1(760)} ${xFromF2(1680)},${yFromF1(740)}`}
                      fill="#134e4a33"
                      stroke="#2dd4bf44"
                      strokeWidth="1.5"
                    />
                    {res.vowel_chart.map((v) => {
                      const vx = xFromF2(v.f2);
                      const vy = yFromF1(v.f1);
                      const active = v.ipa === res.nearest_ipa;
                      return (
                        <g key={v.ipa}>
                          <circle cx={vx} cy={vy} r={active ? 6 : 4} fill={active ? "#2dd4bf" : "#475569"} />
                          <text x={vx + 8} y={vy + 4} fill={active ? "#5eead4" : "#94a3b8"} fontSize="13" fontWeight={active ? "bold" : "normal"}>
                            {v.ipa}
                          </text>
                        </g>
                      );
                    })}
                    <circle cx={xFromF2(f2Hz)} cy={yFromF1(f1Hz)} r="7" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
                    <circle cx={xFromF2(f2Hz)} cy={yFromF1(f1Hz)} r="2.5" fill="#f59e0b" />
                  </svg>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200">{res.insight}</div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
