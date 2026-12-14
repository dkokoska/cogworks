import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { NeuroSynapseResult } from "../../../core/types";

const DRUGS = [
  { id: "none", label: "Clean Synapse" },
  { id: "benzo", label: "Benzodiazepine (GABA-A)" },
  { id: "ssri", label: "SSRI (5-HT Reuptake)" },
  { id: "ldopa", label: "L-DOPA (Dopamine)" },
  { id: "ache_inhibitor", label: "AChE Inhibitor" },
];

export function SynapseLtpLab({
  initialEpsp = 3,
  initialIpsp = 1,
  initialIsi = 8,
  initialPaired = true,
  initialDrug = "none",
}: {
  initialEpsp?: number;
  initialIpsp?: number;
  initialIsi?: number;
  initialPaired?: boolean;
  initialDrug?: string;
}) {
  const [epspCount, setEpspCount] = useState(initialEpsp);
  const [ipspCount, setIpspCount] = useState(initialIpsp);
  const [isi, setIsi] = useState(initialIsi);
  const [paired, setPaired] = useState(initialPaired);
  const [drug, setDrug] = useState(initialDrug);
  const [data, setData] = useState<NeuroSynapseResult | null>(null);

  useEffect(() => {
    setEpspCount(initialEpsp);
    setIpspCount(initialIpsp);
    setIsi(initialIsi);
    setPaired(initialPaired);
    setDrug(initialDrug);
  }, [initialEpsp, initialIpsp, initialIsi, initialPaired, initialDrug]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .analyzeNeuroSynapse({
        epsp_count: epspCount,
        ipsp_count: ipspCount,
        isi_ms: isi,
        paired_post_depol: paired,
        drug,
      })
      .then((res) => {
        if (alive) setData(res);
      });
    return () => {
      alive = false;
    };
  }, [epspCount, ipspCount, isi, paired, drug]);

  const w = 620;
  const h = 260;
  const padL = 48;
  const padR = 18;
  const padT = 18;
  const padB = 34;
  const mx = (t: number) => padL + (t / 100.0) * (w - padL - padR);
  const my = (v: number) => h - padB - ((Math.min(-15, Math.max(-90, v)) + 90) / 75) * (h - padT - padB);
  const pts = data?.trace || [];
  const vPath = pts.length ? pts.map((p, i) => `${i === 0 ? "M" : "L"} ${mx(p.t_ms)} ${my(p.v_mv)}`).join(" ") : "";

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-purple-500/30 bg-slate-900/90 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-300">
              <Sparkles className="h-4 w-4" /> Synaptic Integration, NMDA Coincidence LTP &amp; Neuropharmacology
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-white">Axon Hillock EPSP/IPSP Summation &amp; Mg²⁺ Coincidence Detector</h3>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {DRUGS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDrug(d.id)}
                className={`rounded-lg border px-2.5 py-1.5 font-semibold ${
                  drug === d.id ? "border-purple-400 bg-purple-500/20 text-white" : "border-slate-700 bg-slate-950 text-slate-300"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 lg:col-span-4 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Excitatory EPSPs (Glutamate)</span><span className="font-mono font-bold text-emerald-300">{epspCount}</span></div>
              <input type="range" min={0} max={7} step={1} value={epspCount} onChange={(e) => setEpspCount(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Inhibitory IPSPs (GABA-A Cl⁻)</span><span className="font-mono font-bold text-rose-300">{ipspCount}</span></div>
              <input type="range" min={0} max={5} step={1} value={ipspCount} onChange={(e) => setIpspCount(Number(e.target.value))} className="w-full accent-rose-400" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Inter-Stimulus Interval (Temporal Window)</span><span className="font-mono font-bold text-cyan-300">{isi} ms</span></div>
              <input type="range" min={3} max={32} step={1} value={isi} onChange={(e) => setIsi(Number(e.target.value))} className="w-full accent-cyan-400" />
            </label>
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
              <span>Postsynaptic Depol Paired (Mg²⁺ Clear)</span>
              <button
                type="button"
                onClick={() => setPaired((p) => !p)}
                className={`rounded-md px-2.5 py-1 font-bold ${paired ? "bg-purple-500/20 text-purple-200 border border-purple-400/50" : "bg-slate-800 text-slate-400"}`}
              >
                {paired ? "Paired ON" : "Paired OFF"}
              </button>
            </div>
            {data && (
              <div className="rounded-xl border border-purple-500/30 bg-purple-950/20 p-3 space-y-1.5">
                <div className="font-bold text-purple-200">{data.plasticity_state}</div>
                <div>Synaptic Weight Multiplier: <strong className="font-mono text-white">{data.ltp_weight_multiplier}×</strong></div>
                <p className="text-slate-300 leading-relaxed">{data.drug_mechanism}</p>
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-xl border border-slate-800 bg-[#070b14] p-4 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-white">Axon Hillock Postsynaptic Summation (−70 mV rest)</span>
              {data && (
                <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${data.fired_spike ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200" : "border-slate-700 bg-slate-900 text-slate-300"}`}>
                  Peak {data.peak_mv} mV · {data.fired_spike ? "Threshold Crossed!" : "Subthreshold"}
                </span>
              )}
            </div>
            <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-lg bg-[#050811]">
              {[-80, -70, -55, -40, -25].map((vv) => (
                <g key={vv}>
                  <line x1={padL} y1={my(vv)} x2={w - padR} y2={my(vv)} stroke={vv === -55 ? "#f59e0b" : vv === -40 ? "#c084fc" : "#1e293b"} strokeOpacity={vv === -55 || vv === -40 ? 0.5 : 1} strokeDasharray="3 3" />
                  <text x={padL - 8} y={my(vv) + 4} textAnchor="end" fontSize={10} fill="#64748b">{vv}</text>
                </g>
              ))}
              <text x={padL + 8} y={my(-55) - 5} fontSize={9.5} fill="#fbbf24">Axon Threshold −55 mV</text>
              <text x={padL + 8} y={my(-40) - 5} fontSize={9.5} fill="#d8b4fe">NMDA Mg²⁺ Release Window</text>
              {vPath && <path d={vPath} fill="none" stroke="#a855f7" strokeWidth={2.8} />}
              <text x={w / 2} y={h - 6} textAnchor="middle" fontSize={10} fill="#94a3b8">Postsynaptic Time Window (0 – 100 ms)</text>
            </svg>
            {data && <p className="text-xs text-slate-300">{data.intuition}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
