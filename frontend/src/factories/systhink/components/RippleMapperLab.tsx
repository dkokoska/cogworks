import { useEffect, useState } from "react";
import { ArrowRight, Brain, GitMerge, Loader2, Scale, ShieldCheck, Sparkles, Workflow } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { ConceptText } from "../../../core/components/ConceptPopover";
import { useNavigation } from "../../../core/navigation";
import { handoffToDecisionForge, handoffToFeynman } from "../../../core/thinkingHandoffs";
import type { SysthinkRippleResult } from "../../../core/types";

const PRESETS = [
  { id: "cobra_bounty", label: "Cobra / Bug Bounty" },
  { id: "highway_lane", label: "Widen Highway Lanes" },
  { id: "rto_mandate", label: "Strict 5-Day RTO Mandate" },
  { id: "zero_buffer_jit", label: "Zero-Buffer JIT" },
  { id: "sleep_caffeine", label: "Cut Sleep + Espresso" },
  { id: "custom", label: "Custom Rule / Action" },
] as const;

export function RippleMapperLab({
  initialScenario = "cobra_bounty",
  pendingCustomAction,
  pendingCustomDomain,
}: {
  initialScenario?: string;
  pendingCustomAction?: string;
  pendingCustomDomain?: string;
}) {
  const { launchFactory } = useNavigation();
  const [scenario, setScenario] = useState(pendingCustomAction ? "custom" : initialScenario);
  const [customAction, setCustomAction] = useState(pendingCustomAction || "");
  const [customDomain, setCustomDomain] = useState(pendingCustomDomain || "general");
  const [horizon, setHorizon] = useState(24);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SysthinkRippleResult | null>(null);

  useEffect(() => {
    if (pendingCustomAction) {
      setScenario("custom");
      setCustomAction(pendingCustomAction);
      setCustomDomain(pendingCustomDomain || "general");
    } else {
      setScenario(initialScenario);
    }
  }, [initialScenario, pendingCustomAction, pendingCustomDomain]);

  const runRippleMap = async (useAi = false) => {
    setLoading(true);
    try {
      const res = await cogworksApi.runSysthinkRipples({
        scenario,
        custom_action: customAction.trim() || "Introduce a strict single KPI quota on speed",
        custom_domain: customDomain,
        horizon_months: horizon,
        use_ai: useAi,
      });
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void runRippleMap(false);
  }, [scenario, horizon]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-300 mr-1">
              Cascade Scenarios:
            </span>
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setScenario(p.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  scenario === p.id
                    ? "border-rose-400/60 bg-rose-500/20 text-rose-100"
                    : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <span>Horizon:</span>
            <input type="range" min={6} max={60} step={6} value={horizon} onChange={(e) => setHorizon(Number(e.target.value))} className="accent-rose-400" />
            <span className="font-mono font-bold text-rose-200">{horizon} mo</span>
          </label>
        </div>

        {scenario === "custom" && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 pt-2 border-t border-slate-800 text-xs">
            <input
              type="text"
              value={customAction}
              onChange={(e) => setCustomAction(e.target.value)}
              placeholder="Enter any policy, technical rewrite, KPI rule, or personal habit..."
              className="sm:col-span-6 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
            />
            <select
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value)}
              className="sm:col-span-2 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-slate-200"
            >
              <option value="general">General</option>
              <option value="business">Business / Org</option>
              <option value="engineering">Software / Ops</option>
              <option value="policy">Public Policy</option>
              <option value="habits">Personal Habits</option>
            </select>
            <button
              type="button"
              disabled={loading}
              onClick={() => void runRippleMap(false)}
              className="sm:col-span-2 rounded-xl bg-teal-400 px-3 py-2 font-bold text-slate-950 hover:bg-teal-300 disabled:opacity-50"
            >
              {loading ? "Mapping..." : "Map Ripples"}
            </button>
            <button
              type="button"
              disabled={loading || !customAction.trim()}
              onClick={() => void runRippleMap(true)}
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-xl border border-amber-500/45 bg-amber-500/15 px-3 py-2 font-bold text-amber-200 hover:bg-amber-500/25 disabled:opacity-45"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              <span>AI Deepen</span>
            </button>
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-3" data-concept-region>
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              {scenario !== "custom" && (
                <span className="font-bold text-white truncate">{result.action}</span>
              )}
              <span className="text-[11px] font-medium text-slate-400">
                {result.horizon_months}-month cascade · {result.ai_enriched ? "AI enriched" : "Structural analysis"}
              </span>
            </div>
            <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
              {result.dominant_loop}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
            {[
              { title: "1st Order · Immediate (Weeks)", items: result.first_order, border: "border-emerald-500/40", text: "text-emerald-300" },
              { title: "2nd Order · Actor Adaptation (Months)", items: result.second_order, border: "border-amber-500/40", text: "text-amber-300" },
              { title: `3rd Order · New Equilibrium (${result.horizon_months} mo)`, items: result.third_order, border: "border-rose-500/40", text: "text-rose-300" },
            ].map((col) => (
              <div key={col.title} className={`rounded-2xl border ${col.border} bg-slate-900/80 p-3.5 space-y-2`}>
                <div className={`text-[11px] font-bold uppercase tracking-wider ${col.text}`}>{col.title}</div>
                <ul className="space-y-2 text-slate-200">
                  {col.items.map((item, idx) => (
                    <li key={idx} className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 leading-relaxed">
                      <ConceptText text={item} factoryId="systhink" />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
            <div className="rounded-2xl border border-amber-500/35 bg-amber-950/15 p-3.5 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Chesterton&apos;s Fence &amp; Hidden Blindspot
              </div>
              <div className="text-slate-200">
                <ConceptText text={result.chesterton_check} factoryId="systhink" />
              </div>
              <div className="text-amber-200/90 pt-1">
                <strong>Blindspot:</strong> <ConceptText text={result.hidden_risk} factoryId="systhink" />
              </div>
            </div>
            <div className="rounded-2xl border border-teal-500/35 bg-teal-950/15 p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-teal-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Recommended Counter-Guardrail
              </div>
              <div className="text-slate-100 leading-relaxed">
                <ConceptText text={result.guardrail} factoryId="systhink" />
              </div>
            </div>
          </div>

          {/* Clear-Thinking Weaving Handoff Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-300">
              <Workflow className="h-4 w-4 text-teal-400" />
              Weave into Clear-Thinking Workbench:
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-systhink-to-decision="true"
                onClick={() =>
                  handoffToDecisionForge(
                    {
                      title: result.action.slice(0, 90),
                      case_type: result.domain === "policy" ? "argument" : "decision",
                      proposed_action: result.action,
                      context_text: [
                        `2nd-Order Adaptation: ${result.second_order.join(" ")}`,
                        `3rd-Order Equilibrium: ${result.third_order.join(" ")}`,
                        `Chesterton's Fence: ${result.chesterton_check}`,
                        `Guardrail: ${result.guardrail}`,
                      ].join("\n"),
                    },
                    launchFactory
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/50 bg-rose-500/15 px-3 py-1.5 font-semibold text-rose-200 hover:bg-rose-500/25"
              >
                <Scale className="h-3.5 w-3.5" />
                <span>Stress-Test in Decision Forge</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                data-systhink-to-feynman="true"
                onClick={() => handoffToFeynman(`${result.action} — ${result.dominant_loop}`, "systhink", launchFactory)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 font-semibold text-emerald-200 hover:bg-emerald-500/25"
              >
                <Brain className="h-3.5 w-3.5" />
                <span>Teach Back in Feynman</span>
              </button>
              <button
                type="button"
                onClick={() => launchFactory("logic", false, "causal-lab")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 font-semibold text-slate-200 hover:border-teal-400/50"
              >
                <GitMerge className="h-3.5 w-3.5 text-teal-300" />
                <span>Check Causal DAGs in Logic</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
