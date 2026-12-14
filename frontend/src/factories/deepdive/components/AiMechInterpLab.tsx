import { useMemo, useState } from "react";

export function AiMechInterpLab() {
  const [featuresCount, setFeaturesCount] = useState(5);
  const [sparsityPct, setSparsityPct] = useState(88);
  const [steeringAlpha, setSteeringAlpha] = useState(0.0);

  const calc = useMemo(() => {
    const angles = Array.from({ length: featuresCount }, (_, i) => (i * 2 * Math.PI) / featuresCount);
    const polyInterference = Number(((featuresCount / 2) * (1 - sparsityPct / 105) * 1.4).toFixed(2));
    const baseProb = 82;
    const pRefusal = Math.max(2, Math.min(98, Math.round(baseProb - steeringAlpha * 24)));
    const pConcept = Math.max(2, Math.min(98, Math.round(12 + Math.max(0, steeringAlpha) * 28)));
    const pDeception = Math.max(1, Math.min(90, Math.round(6 + (steeringAlpha < -0.5 ? Math.abs(steeringAlpha) * 15 : 0))));
    return { angles, polyInterference, pRefusal, pConcept, pDeception };
  }, [featuresCount, sparsityPct, steeringAlpha]);

  return (
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
      <div>
        <h3 className="text-base font-bold text-white">Toy Superposition Polytope &amp; SAE Feature Steering Lab</h3>
        <p className="text-xs text-slate-400">
          Pack more sparse features than 2 neural dimensions cleanly (Superposition), then steer an extracted SAE latent causally.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
        <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <span className="flex justify-between text-slate-300"><span>Features Packed Into 2D Neuron Space</span><strong className="text-indigo-300">{featuresCount} vectors</strong></span>
          <input type="range" min={2} max={9} step={1} value={featuresCount} onChange={(e) => setFeaturesCount(Number(e.target.value))} className="w-full accent-indigo-500" />
        </label>
        <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <span className="flex justify-between text-slate-300"><span>Feature Sparsity (1 − p_active)</span><strong className="text-emerald-300">{sparsityPct}%</strong></span>
          <input type="range" min={20} max={98} step={2} value={sparsityPct} onChange={(e) => setSparsityPct(Number(e.target.value))} className="w-full accent-emerald-500" />
        </label>
        <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <span className="flex justify-between text-slate-300"><span>SAE Concept Clamp α</span><strong className="text-amber-300">{steeringAlpha >= 0 ? `+${steeringAlpha.toFixed(1)}` : steeringAlpha.toFixed(1)}</strong></span>
          <input type="range" min={-2} max={3} step={0.5} value={steeringAlpha} onChange={(e) => setSteeringAlpha(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="mb-1 flex justify-between text-xs text-slate-400">
            <span>2D Residual Bottleneck Polytope</span>
            <span className={calc.polyInterference > 1.2 ? "text-rose-300" : "text-emerald-300"}>
              Interference: {calc.polyInterference}
            </span>
          </div>
          <svg viewBox="0 0 260 200" className="w-full max-h-[200px]">
            <circle cx={130} cy={100} r={75} fill="none" stroke="#1e293b" strokeDasharray="3 3" />
            <line x1={50} y1={100} x2={210} y2={100} stroke="#334155" />
            <line x1={130} y1={20} x2={130} y2={180} stroke="#334155" />
            {calc.angles.map((ang, i) => {
              const x2 = 130 + 70 * Math.cos(ang);
              const y2 = 100 + 70 * Math.sin(ang);
              return (
                <g key={i}>
                  <line x1={130} y1={100} x2={x2} y2={y2} stroke="#818cf8" strokeWidth={2.5} />
                  <circle cx={x2} cy={y2} r={4} fill="#c084fc" />
                  <text x={130 + 84 * Math.cos(ang)} y={103 + 84 * Math.sin(ang)} textAnchor="middle" fill="#cbd5e1" fontSize="9.5">
                    f{i + 1}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
          <div className="font-semibold text-white">Causal Output Shift Under SAE Activation Steering</div>
          <div>
            <div className="flex justify-between text-slate-300"><span>Standard Refusal / Caution</span><strong>{calc.pRefusal}%</strong></div>
            <div className="mt-1 h-2.5 rounded-full bg-slate-800 overflow-hidden"><div className="h-full bg-emerald-400" style={{ width: `${calc.pRefusal}%` }} /></div>
          </div>
          <div>
            <div className="flex justify-between text-slate-300"><span>Injected SAE Latent Obsession (Golden Gate)</span><strong>{calc.pConcept}%</strong></div>
            <div className="mt-1 h-2.5 rounded-full bg-slate-800 overflow-hidden"><div className="h-full bg-indigo-400" style={{ width: `${calc.pConcept}%` }} /></div>
          </div>
          <div>
            <div className="flex justify-between text-slate-300"><span>Adversarial Bypass / Drift Risk</span><strong>{calc.pDeception}%</strong></div>
            <div className="mt-1 h-2.5 rounded-full bg-slate-800 overflow-hidden"><div className="h-full bg-rose-400" style={{ width: `${calc.pDeception}%` }} /></div>
          </div>
          <p className="text-[11px] text-slate-400 pt-1">
            Superposition lets {featuresCount} features pack cleanly at uniform angles when sparsity is high ({sparsityPct}%)—and L1 Sparse Autoencoders untangle them causally.
          </p>
        </div>
      </div>
    </div>
  );
}
