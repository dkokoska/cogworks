import { useEffect, useState } from "react";
import { BrainCircuit, Eye } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { NeuroCircuitsResult } from "../../../core/types";

const CIRCUITS = [
  { id: "hippocampus_memory", label: "Hippocampus (Patient H.M.)" },
  { id: "basal_ganglia_motor", label: "Basal Ganglia (Go / No-Go)" },
  { id: "broca_wernicke_language", label: "Broca–Wernicke Language" },
  { id: "visual_dual_streams", label: "Visual Dorsal / Ventral" },
  { id: "autonomic_hpa", label: "Amygdala–vmPFC Fear Loop" },
];

const SLEEP_STAGES = [
  { id: "awake_beta", label: "Awake Beta" },
  { id: "relaxed_alpha", label: "Alpha Idle" },
  { id: "n2_theta", label: "N2 Spindles" },
  { id: "n3_delta", label: "N3 Slow-Wave" },
  { id: "rem", label: "REM Dream" },
];

export function SensoryCircuitsLab({
  initialCircuitId = "hippocampus_memory",
  initialLesionNode = "none",
  initialSleepStage = "rem",
  initialCenter = 1.0,
  initialSurround = 0.0,
}: {
  initialCircuitId?: string;
  initialLesionNode?: string;
  initialSleepStage?: string;
  initialCenter?: number;
  initialSurround?: number;
}) {
  const [circuitId, setCircuitId] = useState(initialCircuitId);
  const [lesionNode, setLesionNode] = useState(initialLesionNode);
  const [sleepStage, setSleepStage] = useState(initialSleepStage);
  const [center, setCenter] = useState(initialCenter);
  const [surround, setSurround] = useState(initialSurround);
  const [data, setData] = useState<NeuroCircuitsResult | null>(null);

  useEffect(() => {
    setCircuitId(initialCircuitId);
    setLesionNode(initialLesionNode);
    setSleepStage(initialSleepStage);
    setCenter(initialCenter);
    setSurround(initialSurround);
  }, [initialCircuitId, initialLesionNode, initialSleepStage, initialCenter, initialSurround]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .analyzeNeuroCircuits({
        circuit_id: circuitId,
        lesion_node: lesionNode,
        sleep_stage: sleepStage,
        stimulus_center: center,
        stimulus_surround: surround,
      })
      .then((res) => {
        if (alive) setData(res);
      });
    return () => {
      alive = false;
    };
  }, [circuitId, lesionNode, sleepStage, center, surround]);

  const eeg = data?.eeg_waveform || [];
  const ew = 520;
  const eh = 135;
  const ex = (t: number) => 20 + (t / 1200) * (ew - 40);
  const ey = (uv: number) => eh / 2 - (uv / 130) * (eh / 2 - 14);
  const eegPath = eeg.length ? eeg.map((p, i) => `${i === 0 ? "M" : "L"} ${ex(p.t_ms)} ${ey(p.uv)}`).join(" ") : "";

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Retinal On-Center / Off-Surround Lateral Inhibition */}
        <div className="space-y-4 rounded-2xl border border-emerald-500/30 bg-slate-900/90 p-5 lg:col-span-5 text-xs">
          <div>
            <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-emerald-300">
              <Eye className="h-4 w-4" /> Retinal On-Center / Off-Surround Receptive Field
            </div>
            <h3 className="mt-1 text-base font-extrabold text-white">Lateral Inhibition &amp; Mach-Band Edges</h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { label: "Crisp Light Spot (Edge)", c: 1.0, s: 0.0 },
              { label: "Uniform Floodlight", c: 1.0, s: 1.0 },
              { label: "Dark Center + Ring", c: 0.0, s: 1.0 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setCenter(p.c);
                  setSurround(p.s);
                }}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-semibold text-slate-200 hover:border-emerald-400/60"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center rounded-xl border border-slate-800 bg-[#050811] py-5">
            <div
              className="flex h-36 w-36 items-center justify-center rounded-full border-2 border-slate-600 transition-colors"
              style={{ backgroundColor: `rgba(253, 224, 71, ${(surround * 0.75).toFixed(2)})` }}
            >
              <div
                className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-emerald-300 font-mono text-xs font-extrabold text-slate-950 transition-colors"
                style={{ backgroundColor: `rgba(254, 240, 138, ${(0.15 + center * 0.85).toFixed(2)})` }}
              >
                +ON
              </div>
            </div>
          </div>

          <label className="block space-y-1">
            <div className="flex justify-between"><span>On-Center Light</span><span className="font-mono text-amber-300">{Math.round(center * 100)}%</span></div>
            <input type="range" min={0} max={1} step={0.1} value={center} onChange={(e) => setCenter(Number(e.target.value))} className="w-full accent-amber-300" />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between"><span>Off-Surround Light</span><span className="font-mono text-slate-300">{Math.round(surround * 100)}%</span></div>
            <input type="range" min={0} max={1} step={0.1} value={surround} onChange={(e) => setSurround(Number(e.target.value))} className="w-full accent-slate-400" />
          </label>

          {data && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 space-y-1">
              <div className="flex justify-between font-bold text-emerald-200">
                <span>Ganglion Firing Rate</span>
                <span className="font-mono text-base text-white">{data.ganglion_firing_hz} Hz</span>
              </div>
              <p className="text-slate-300">{data.receptive_verdict}</p>
            </div>
          )}
        </div>

        {/* Brain Circuits & Sleep EEG */}
        <div className="space-y-4 rounded-2xl border border-amber-500/30 bg-slate-900/90 p-5 lg:col-span-7 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-amber-300">
                <BrainCircuit className="h-4 w-4" /> Systems Circuits, Lesion Dissociations &amp; Sleep EEG
              </div>
              <h3 className="mt-1 text-base font-extrabold text-white">{data?.circuit.title || "Brain Circuit Explorer"}</h3>
            </div>
            <button
              type="button"
              onClick={() => setLesionNode((prev) => (prev === "lesion" ? "none" : "lesion"))}
              className={`rounded-lg border px-3 py-1.5 font-bold ${
                lesionNode === "lesion" ? "border-rose-400 bg-rose-500/20 text-rose-100" : "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
              }`}
            >
              {lesionNode === "lesion" ? "Lesion ACTIVE (Clinical Syndrome)" : "Intact Healthy Circuit"}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CIRCUITS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCircuitId(c.id)}
                className={`rounded-lg border px-2.5 py-1 font-semibold ${
                  circuitId === c.id ? "border-amber-400 bg-amber-500/20 text-white" : "border-slate-700 bg-slate-950 text-slate-300"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {data && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-3">
                {data.circuit.nodes.map((node, idx) => (
                  <span key={node} className="inline-flex items-center gap-1.5">
                    <span className={`rounded-md border px-2 py-1 font-semibold ${lesionNode === "lesion" && idx === 2 ? "border-rose-500 bg-rose-500/20 text-rose-200 line-through" : "border-slate-700 bg-slate-900 text-slate-200"}`}>
                      {node}
                    </span>
                    {idx < data.circuit.nodes.length - 1 && <span className="text-slate-500">→</span>}
                  </span>
                ))}
              </div>
              <div className={`rounded-xl border p-3 ${lesionNode === "lesion" ? "border-rose-500/40 bg-rose-950/25" : "border-slate-800 bg-slate-950"}`}>
                <div className="font-bold text-white">
                  {lesionNode === "lesion" ? `Lesion Target: ${data.circuit.lesion_target}` : "Intact Circuit Mechanism"}
                </div>
                <p className="mt-1 text-slate-300 leading-relaxed">
                  {lesionNode === "lesion" ? data.circuit.lesion_syndrome : data.circuit.normal_function}
                </p>
              </div>
            </div>
          )}

          {/* Sleep EEG Explorer */}
          <div className="space-y-2 rounded-xl border border-slate-800 bg-[#070b14] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-cyan-200">{data?.sleep_profile.label || "Sleep EEG"}</span>
              <div className="flex flex-wrap gap-1">
                {SLEEP_STAGES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSleepStage(st.id)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                      sleepStage === st.id ? "bg-cyan-500/25 text-white border border-cyan-400/50" : "bg-slate-900 text-slate-400"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
            <svg viewBox={`0 0 ${ew} ${eh}`} className="w-full rounded-lg bg-[#050811]">
              <line x1={20} y1={eh / 2} x2={ew - 20} y2={eh / 2} stroke="#1e293b" strokeDasharray="3 3" />
              {eegPath && <path d={eegPath} fill="none" stroke="#38bdf8" strokeWidth={2.2} />}
            </svg>
            {data && <p className="text-[11px] text-slate-300">{data.sleep_profile.role}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
