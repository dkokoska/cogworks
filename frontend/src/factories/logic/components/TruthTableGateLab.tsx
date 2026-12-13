import { useEffect, useMemo, useState } from "react";
import { GitCommit, RotateCcw } from "lucide-react";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";

type Op = "implies" | "converse" | "contrapositive" | "and" | "or" | "demorgan";

const OP_LABELS: Record<Op, string> = {
  implies: "P -> Q (If P then Q)",
  contrapositive: "~Q -> ~P (Contrapositive)",
  converse: "Q -> P (Converse Fallacy!)",
  demorgan: "!(P && Q) vs !P || !Q",
  and: "P && Q (Conjunction)",
  or: "P || Q (Disjunction)",
};

function evalRow(op: Op, p: boolean, q: boolean): boolean {
  if (op === "implies") return !p || q;
  if (op === "contrapositive") return q || !p;
  if (op === "converse") return !q || p;
  if (op === "and") return p && q;
  if (op === "or") return p || q;
  return !(p && q);
}

export function TruthTableGateLab() {
  const [op, setOp] = useState<Op>("implies");
  const [seen, setSeen] = useState({ contra: false, converse: false, demorgan: false });

  useEffect(() => {
    if (op === "contrapositive") setSeen((s) => (s.contra ? s : { ...s, contra: true }));
    if (op === "converse") setSeen((s) => (s.converse ? s : { ...s, converse: true }));
    if (op === "demorgan") setSeen((s) => (s.demorgan ? s : { ...s, demorgan: true }));
  }, [op]);

  const rows = useMemo(() => {
    const combos: [boolean, boolean][] = [[true, true], [true, false], [false, true], [false, false]];
    return combos.map(([p, q]) => ({
      p,
      q,
      val: evalRow(op, p, q),
      impliesRef: !p || q,
      demorganAlt: !p || !q,
    }));
  }, [op]);

  const challenges: PlayChallengeItem[] = [
    { id: "contra", title: "Verify P -> Q Identical to Contrapositive (~Q -> ~P)", hint: "Click Contrapositive and confirm all 4 rows match Implies identically.", achieved: seen.contra },
    { id: "converse", title: "Catch the Converse Trap (Q -> P Breaks Symmetry!)", hint: "Inspect Q -> P and spot where (P=T, Q=F) vs (P=F, Q=T) diverges.", achieved: seen.converse },
    { id: "demorgan", title: "Verify De Morgan's Law (!(P&&Q) === !P || !Q)", hint: "Check De Morgan mode across all 4 Boolean pairs.", achieved: seen.demorgan },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <GitCommit className="h-4 w-4 text-emerald-400" />
              Propositional Truth Table &amp; Contrapositive Equivalence Lab
            </div>
            <p className="text-xs text-slate-400">
              Compare `P -&gt; Q` side-by-side against its exact equivalent Contrapositive (`~Q -&gt; ~P`), Converse Fallacy (`Q -&gt; P`), and De Morgan negations.
            </p>
          </div>
          <button onClick={() => setOp("implies")} className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-4 space-y-1.5 text-xs">
            {(Object.keys(OP_LABELS) as Op[]).map((k) => (
              <button
                key={k}
                onClick={() => setOp(k)}
                className={`w-full rounded-xl border px-3 py-2.5 text-left font-semibold transition ${
                  op === k ? "border-emerald-400 bg-emerald-500/15 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                }`}
              >
                {OP_LABELS[k]}
              </button>
            ))}
          </div>

          <div className="xl:col-span-8 rounded-2xl border border-slate-800 bg-[#060b16] p-4">
            <table className="w-full text-center font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2">P (Cause)</th>
                  <th className="py-2">Q (Effect)</th>
                  <th className="py-2">{OP_LABELS[op]}</th>
                  <th className="py-2">{op === "demorgan" ? "!P || !Q" : "Ref: P -> Q"}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const refVal = op === "demorgan" ? r.demorganAlt : r.impliesRef;
                  const matchRef = r.val === refVal;
                  return (
                    <tr key={i} className="border-b border-slate-800/60">
                      <td className={`py-3 font-bold ${r.p ? "text-sky-300" : "text-slate-500"}`}>{r.p ? "TRUE" : "FALSE"}</td>
                      <td className={`py-3 font-bold ${r.q ? "text-amber-300" : "text-slate-500"}`}>{r.q ? "TRUE" : "FALSE"}</td>
                      <td className={`py-3 font-extrabold ${r.val ? "text-emerald-300" : "text-rose-400"}`}>{r.val ? "TRUE" : "FALSE"}</td>
                      <td className={`py-3 ${matchRef ? "text-emerald-300" : "text-rose-400"}`}>
                        {refVal ? "TRUE" : "FALSE"} {matchRef ? " (Match)" : " (DIVERGES!)"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="logic"
        factoryName="Formal Logic, Causal Reasoning & Critical Thinking"
        accentColor="#10b981"
        tabId="truth-lab"
        challenges={challenges}
        bridges={[
          { label: "Systems & C++: Hardware Bitwise Logic & Short-Circuit Guards", factoryId: "systems", tab: "memory-lab", note: "Boolean De Morgan simplifications turn straight into faster C++ CPU branch logic!" },
          { label: "Quantum Mechanics: Classical Bits vs Superposition X/H Gates", factoryId: "quantum", tab: "circuit-lab", note: "Compare deterministic classical truth tables against quantum unitary state gates!" },
        ]}
      />
    </div>
  );
}
