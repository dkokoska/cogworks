import { useEffect, useState } from "react";
import { Network, RotateCcw } from "lucide-react";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";

type Motif = "fork" | "chain" | "collider";

export function CausalDagLab() {
  const [motif, setMotif] = useState<Motif>("fork");
  const [conditionZ, setConditionZ] = useState(false);
  const [seen, setSeen] = useState({ forkFixed: false, colliderTrap: false, chainCheck: false });

  useEffect(() => {
    if (motif === "fork" && conditionZ) setSeen((s) => (s.forkFixed ? s : { ...s, forkFixed: true }));
    if (motif === "collider" && conditionZ) setSeen((s) => (s.colliderTrap ? s : { ...s, colliderTrap: true }));
    if (motif === "chain") setSeen((s) => (s.chainCheck ? s : { ...s, chainCheck: true }));
  }, [motif, conditionZ]);

  const info =
    motif === "fork"
      ? {
          title: "Fork Confounder: X <- Z -> Y (Summer Heat -> Ice Cream & Drownings)",
          spurious: !conditionZ,
          verdict: conditionZ
            ? "CLEAN! Controlling for Summer Heat blocks backdoor confounding so Ice Cream shows 0 fake harm."
            : "CONFOUNDED BIAS! Uncontrolled common cause Z creates fake X <-> Y correlation.",
        }
      : motif === "chain"
        ? {
            title: "Chain Mediator: X -> Z -> Y (Smoke -> Artery Plaque -> Heart Attack)",
            spurious: conditionZ,
            verdict: conditionZ
              ? "OVER-CONTROLLED! Adjusting away intermediate Artery Plaque hides Smoking's real causal effect."
              : "VALID CAUSAL FLOW: Leaving intermediate mediator unblocked captures true X -> Y impact.",
          }
        : {
            title: "Collider Selection: X -> Z <- Y (Talent -> Fame <- Looks)",
            spurious: conditionZ,
            verdict: conditionZ
              ? "COLLIDER BIAS OPENED! Filtering strictly onto Z (Fame/ICU) invents fake correlation between independent X & Y!"
              : "CLEAN! Without conditioning on shared collider Z, independent traits remain uncorrelated.",
        };

  const challenges: PlayChallengeItem[] = [
    { id: "fork", title: "Control a Fork Confounder (Summer Heat) to Kill Fake Bias", hint: "Pick Fork Confounder and toggle Condition on Z = ON.", achieved: seen.forkFixed },
    { id: "collider", title: "Observe Collider Conditioning Invent Fake Selection Bias", hint: "Pick Collider Selection and switch Condition on Z = ON.", achieved: seen.colliderTrap },
    { id: "chain", title: "Inspect Mediator Chain (Smoke -> Plaque -> Risk)", hint: "Switch into Chain Mediator to see why adjusting Z blocks real causal paths.", achieved: seen.chainCheck },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Network className="h-4 w-4 text-purple-400" />
              Causal DAG Explorer: Fork Confounders vs. Collider Bias
            </div>
            <p className="text-xs text-slate-400">
              See why statistical adjustment (`Condition on Z`) rescues Forks—yet invents fake Collider correlation out of thin air!
            </p>
          </div>
          <button onClick={() => { setMotif("fork"); setConditionZ(false); }} className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-7 space-y-3">
            <div className="rounded-2xl border border-slate-800 bg-[#060b16] p-5 text-center space-y-4">
              <div className="text-xs font-bold text-slate-300">{info.title}</div>
              <div className="flex items-center justify-center gap-6 font-mono text-sm font-bold">
                <div className="rounded-xl border border-sky-500/40 bg-sky-500/15 px-4 py-3 text-sky-200">X</div>
                <span className="text-slate-400">{motif === "fork" ? "<-" : "->"}</span>
                <div className={`rounded-xl border px-4 py-3 ${conditionZ ? "border-amber-400 bg-amber-500/20 text-amber-200 ring-2 ring-amber-400/50" : "border-slate-700 bg-slate-900 text-slate-200"}`}>
                  Z {conditionZ ? "[Conditioned]" : "[Open]"}
                </div>
                <span className="text-slate-400">{motif === "collider" ? "<-" : "->"}</span>
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-emerald-200">Y</div>
              </div>
              <div className={`rounded-xl border p-3 text-xs font-semibold ${info.spurious ? "border-rose-500/40 bg-rose-500/15 text-rose-200" : "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"}`}>
                {info.verdict}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 xl:col-span-5 text-xs">
            {(["fork", "chain", "collider"] as Motif[]).map((m) => (
              <button
                key={m}
                onClick={() => setMotif(m)}
                className={`w-full rounded-xl border p-2.5 text-left font-semibold ${
                  motif === m ? "border-purple-400 bg-purple-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                }`}
              >
                {m === "fork" ? "1. Fork Confounder (X <- Z -> Y)" : m === "chain" ? "2. Chain Mediator (X -> Z -> Y)" : "3. Collider Gate (X -> Z <- Y)"}
              </button>
            ))}

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 font-semibold text-amber-200">
              <span>Condition / Filter on Middle Node Z</span>
              <input type="checkbox" checked={conditionZ} onChange={(e) => setConditionZ(e.target.checked)} className="h-4 w-4 accent-amber-400" />
            </label>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="logic"
        factoryName="Formal Logic, Causal Reasoning & Critical Thinking"
        accentColor="#10b981"
        tabId="causal-lab"
        challenges={challenges}
        bridges={[
          { label: "Cognitive Psych: Availability & WYSIATI Bias Checks", factoryId: "cogpsych", tab: "bias-lab", note: "Invisible unconditioned denominators hide Selection & Survivorship biases cleanly!" },
          { label: "Agentic AI & Evals: Rigorous Ground-Truth Eval Traces", factoryId: "agents", tab: "eval-lab", note: "Evaluating AI agents without causal control groups invites false metric chasing!" },
        ]}
      />
    </div>
  );
}
