import { useEffect, useState } from "react";
import { CheckCircle2, FlaskConical, Search, Sparkles, XCircle } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { AnalytSpecResult } from "../../../core/types";
import { SafeSvg } from "../../../core/components/SafeSvg";

export function SpecElucidationLab({
  initialMode = "unknown",
  initialUnknownId = "4_bromoacetophenone",
  initialC = 8,
  initialH = 7,
  initialN = 0,
  initialO = 1,
  initialCl = 0,
  initialBr = 1,
}: {
  initialMode?: "unknown" | "hrms";
  initialUnknownId?: string;
  initialC?: number;
  initialH?: number;
  initialN?: number;
  initialO?: number;
  initialCl?: number;
  initialBr?: number;
}) {
  const [mode, setMode] = useState<"unknown" | "hrms">(initialMode);
  const [unknownId, setUnknownId] = useState(initialUnknownId);
  const [guessId, setGuessId] = useState("");
  const [reveal, setReveal] = useState(false);

  const [c, setC] = useState(initialC);
  const [h, setH] = useState(initialH);
  const [n, setN] = useState(initialN);
  const [o, setO] = useState(initialO);
  const [cl, setCl] = useState(initialCl);
  const [br, setBr] = useState(initialBr);
  const [result, setResult] = useState<AnalytSpecResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);
  useEffect(() => {
    setUnknownId(initialUnknownId);
    setGuessId("");
    setReveal(false);
  }, [initialUnknownId]);
  useEffect(() => {
    setC(initialC);
    setH(initialH);
    setN(initialN);
    setO(initialO);
    setCl(initialCl);
    setBr(initialBr);
  }, [initialC, initialH, initialN, initialO, initialCl, initialBr]);

  useEffect(() => {
    let active = true;
    cogworksApi
      .analyzeAnalytSpec({
        mode,
        unknown_id: unknownId,
        guess_id: guessId,
        reveal,
        c,
        h,
        n,
        o,
        cl,
        br,
      })
      .then((res) => {
        if (active) setResult(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [mode, unknownId, guessId, reveal, c, h, n, o, cl, br]);

  const u = result?.unknown;
  const hrms = result?.hrms_calc;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/90 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("unknown")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              mode === "unknown"
                ? "bg-pink-500/20 text-pink-200 border border-pink-500/40"
                : "border border-slate-700 bg-slate-950 text-slate-300 hover:text-white"
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            2D NMR &amp; HRMS Unknown Detective (6 Cases)
          </button>
          <button
            type="button"
            onClick={() => setMode("hrms")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              mode === "hrms"
                ? "bg-rose-500/20 text-rose-200 border border-rose-500/40"
                : "border border-slate-700 bg-slate-950 text-slate-300 hover:text-white"
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            HRMS Formula, IHD &amp; Cl/Br Isotope Calculator
          </button>
        </div>
        {mode === "unknown" && result?.unknowns && (
          <div className="flex flex-wrap gap-1.5">
            {result.unknowns.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setUnknownId(item.id);
                  setGuessId("");
                  setReveal(false);
                }}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                  unknownId === item.id
                    ? "bg-pink-500 text-slate-950 font-bold"
                    : "border border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                }`}
              >
                {item.code} ({item.formula})
              </button>
            ))}
          </div>
        )}
      </div>

      {mode === "unknown" && u && result && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-pink-400">
                    {u.code} · Elemental Data
                  </div>
                  <div className="text-lg font-bold text-white">
                    {u.formula} · Exact {u.exact_mass.toFixed(6)} Da · IHD = {u.ihd}
                  </div>
                </div>
                <span className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-amber-300">
                  {u.nitrogen_rule}
                </span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  MS Molecular Ion Cluster (Nominal M+ {u.nominal_m})
                </div>
                <div className="space-y-1.5">
                  {u.isotope_bars.map((bar) => (
                    <div key={bar.label} className="flex items-center gap-2 text-xs">
                      <span className="w-24 shrink-0 font-mono text-slate-300">{bar.label}</span>
                      <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-400"
                          style={{ width: `${Math.max(2, Math.min(100, bar.intensity))}%` }}
                        />
                      </div>
                      <span className="w-24 shrink-0 text-right font-mono text-pink-300">
                        {bar.mz.toFixed(2)} ({bar.intensity.toFixed(1)}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">IR Stretches</div>
                  {u.ir_bands.map((b) => (
                    <div key={b} className="text-xs text-slate-200">• {b}</div>
                  ))}
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400">13C &amp; DEPT-135 NMR</div>
                  {u.c13_nmr.map((cLine) => (
                    <div key={cLine} className="text-xs text-slate-200">• {cLine}</div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">1H NMR &amp; 2D Clues (COSY / HSQC / HMBC / NOESY)</div>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2 pt-1">
                  <div className="space-y-1">
                    {u.h1_nmr.map((hLine) => (
                      <div key={hLine} className="text-xs text-slate-200 font-mono">• {hLine}</div>
                    ))}
                  </div>
                  <div className="space-y-1">
                    {u.twod_clues.map((clue) => (
                      <div key={clue} className="text-xs text-emerald-200">★ {clue}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Submit Candidate Diagnosis
                </span>
                <button
                  type="button"
                  onClick={() => setReveal((r) => !r)}
                  className="text-[11px] font-semibold text-amber-300 hover:text-amber-200"
                >
                  {reveal ? "Hide Answer" : "Reveal Answer"}
                </button>
              </div>
              <div className="space-y-2">
                {u.candidates.map((cand) => {
                  const chosen = guessId === cand.id;
                  return (
                    <button
                      key={cand.id}
                      type="button"
                      onClick={() => setGuessId(cand.id)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                        chosen
                          ? result.verdict === "correct"
                            ? "border-emerald-500/60 bg-emerald-950/50 text-emerald-100"
                            : "border-rose-500/60 bg-rose-950/50 text-rose-100"
                          : "border-slate-700 bg-slate-950 text-slate-200 hover:border-slate-500"
                      }`}
                    >
                      {cand.label}
                    </button>
                  );
                })}
              </div>

              <div
                className={`rounded-xl border p-3 text-xs ${
                  result.verdict === "correct"
                    ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-200"
                    : result.verdict === "incorrect"
                      ? "border-rose-500/40 bg-rose-950/30 text-rose-200"
                      : "border-slate-800 bg-slate-950 text-slate-300"
                }`}
              >
                <div className="mb-1 flex items-center gap-1.5 font-bold">
                  {result.verdict === "correct" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : result.verdict === "incorrect" ? (
                    <XCircle className="h-4 w-4 text-rose-400" />
                  ) : (
                    <Sparkles className="h-4 w-4 text-pink-400" />
                  )}
                  <span>
                    {result.verdict === "correct"
                      ? "Verified Structure!"
                      : result.verdict === "incorrect"
                        ? "Re-check Spectroscopy"
                        : "Awaiting Hypothesis"}
                  </span>
                </div>
                <p>{result.feedback}</p>
              </div>

              {(result.revealed_name || result.structure_svg) && (
                <div className="rounded-xl border border-pink-500/30 bg-[#0b101b] p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-pink-300">{result.revealed_name}</span>
                    <span className="font-mono text-[11px] text-slate-400">{result.revealed_smiles}</span>
                  </div>
                  {result.structure_svg ? (
                    <SafeSvg
                      className="flex justify-center overflow-hidden rounded-lg bg-[#090d16]"
                      svg={result.structure_svg}
                    />
                  ) : (
                    <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-center font-mono text-xs text-slate-300">
                      SMILES: {result.revealed_smiles}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {mode === "hrms" && hrms && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="min-w-0 space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-5">
            <div className="text-xs font-bold uppercase tracking-wider text-rose-300">
              Elemental Composition Controls
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "Dichlorobenzene", vals: [6, 4, 0, 0, 2, 0] },
                { label: "Bromo-Chloro", vals: [6, 4, 0, 0, 1, 1] },
                { label: "Caffeine", vals: [8, 10, 4, 2, 0, 0] },
                { label: "4-Bromoaniline", vals: [6, 6, 1, 0, 0, 1] },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setC(p.vals[0]);
                    setH(p.vals[1]);
                    setN(p.vals[2]);
                    setO(p.vals[3]);
                    setCl(p.vals[4]);
                    setBr(p.vals[5]);
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-200 hover:border-rose-400"
                >
                  {p.label}
                </button>
              ))}
            </div>
            {[
              { label: "Carbon (C)", val: c, set: setC, max: 30 },
              { label: "Hydrogen (H)", val: h, set: setH, max: 60 },
              { label: "Nitrogen (N)", val: n, set: setN, max: 8 },
              { label: "Oxygen (O)", val: o, set: setO, max: 12 },
              { label: "Chlorine (Cl)", val: cl, set: setCl, max: 5 },
              { label: "Bromine (Br)", val: br, set: setBr, max: 5 },
            ].map((row) => (
              <label key={row.label} className="block space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-300">{row.label}</span>
                  <span className="font-mono font-bold text-white">{row.val}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={row.max}
                  value={row.val}
                  onChange={(e) => row.set(Number(e.target.value))}
                  className="w-full accent-rose-500"
                />
              </label>
            ))}
          </div>

          <div className="min-w-0 space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-7">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] uppercase text-slate-400">Formula</div>
                <div className="text-base font-bold text-white">{hrms.formula}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] uppercase text-slate-400">Monoisotopic M+</div>
                <div className="text-base font-bold text-rose-300">{hrms.monoisotopic_mass.toFixed(5)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] uppercase text-slate-400">ESI+ [M+H]+</div>
                <div className="text-base font-bold text-cyan-300">{hrms.esi_mh_plus.toFixed(5)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] uppercase text-slate-400">IHD (DBE)</div>
                <div className="text-base font-bold text-emerald-300">{hrms.ihd}</div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-amber-200 space-y-1">
              <div><strong className="text-white">Nitrogen Rule:</strong> {hrms.nitrogen_rule}</div>
              <div><strong className="text-white">Binomial Halogen Signature:</strong> {hrms.isotope_summary}</div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Simulated Isotope Distribution Envelope
              </div>
              {hrms.isotope_bars.map((bar) => (
                <div key={`${bar.label}-${bar.mz}`} className="flex items-center gap-2 text-xs">
                  <span className="w-16 shrink-0 font-mono text-slate-300">{bar.label}</span>
                  <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-400"
                      style={{ width: `${Math.max(2, Math.min(100, bar.intensity))}%` }}
                    />
                  </div>
                  <span className="w-28 shrink-0 text-right font-mono text-rose-200">
                    {bar.mz.toFixed(4)} ({bar.intensity.toFixed(1)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
