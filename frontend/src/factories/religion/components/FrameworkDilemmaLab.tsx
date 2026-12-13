import { useEffect, useMemo, useRef, useState } from "react";
import { HelpCircle, MessageSquareQuote, Radar, Scale, Swords } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import type { ReligionFrameworkResult } from "../../../core/types";

const AXIS_LABELS: { key: keyof ReligionFrameworkResult["compared"][number]["axes"]; label: string }[] = [
  { key: "time_linearity", label: "Linear Time" },
  { key: "canon_centralization", label: "Canon Centrality" },
  { key: "transcendence", label: "Transcendence" },
  { key: "orthopraxy_weight", label: "Orthopraxy Weight" },
  { key: "signaling_cost", label: "Signaling Cost" },
  { key: "communal_focus", label: "Communal Bond" },
];

const FAMILY_FILTERS = [
  { id: "all", label: "All 16" },
  { id: "Abrahamic", label: "Abrahamic (4)" },
  { id: "Dharmic", label: "Dharmic & Sikh (4)" },
  { id: "East Asian", label: "East Asian (3)" },
  { id: "Secular", label: "Stoic / Humanist / EA (3)" },
  { id: "Root", label: "Historical Roots (4)" },
] as const;

export function FrameworkDilemmaLab({
  initialDilemmaId = "first_cause",
  initialTraditions = ["judaism", "buddhism", "effective_altruism"],
  onAskTutor,
}: {
  initialDilemmaId?: string;
  initialTraditions?: string[];
  onAskTutor?: (topic: string, prompt: string) => void;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>(initialTraditions);
  const [dilemmaId, setDilemmaId] = useState<string>(initialDilemmaId);
  const [viewMode, setViewMode] = useState<"both" | "radar" | "dilemma">("both");
  const [familyFilter, setFamilyFilter] = useState<string>("all");
  const [showAxesLegend, setShowAxesLegend] = useState<boolean>(true);
  const [result, setResult] = useState<ReligionFrameworkResult | null>(null);
  const radarRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setDilemmaId(initialDilemmaId);
  }, [initialDilemmaId]);

  useEffect(() => {
    if (initialTraditions.length > 0) setSelectedIds(initialTraditions.slice(0, 3));
  }, [initialTraditions]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .analyzeReligionFramework({
        tradition_ids: selectedIds,
        dilemma_id: dilemmaId,
      })
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selectedIds, dilemmaId]);

  const filteredTraditions = useMemo(() => {
    const list = result?.all_traditions || [];
    if (familyFilter === "all") return list;
    return list.filter((t) => {
      if (familyFilter === "Secular") return t.family.includes("Philosophical");
      if (familyFilter === "Root") return t.family.includes("Historical Root");
      return t.family.includes(familyFilter);
    });
  }, [result, familyFilter]);

  const toggleTradition = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  useEffect(() => {
    const canvas = radarRef.current;
    if (!canvas || !result) return;
    const W = 420;
    const H = 330;
    const ctx = prepareHiDpiCanvas(canvas, W, H);
    if (!ctx) return;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#070b14";
    ctx.fillRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H / 2 + 4;
    const radius = 108;
    const n = AXIS_LABELS.length;

    for (const frac of [0.25, 0.5, 0.75, 1.0]) {
      ctx.strokeStyle = frac === 1 ? "rgba(148,163,184,0.35)" : "rgba(148,163,184,0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        const px = cx + Math.cos(ang) * radius * frac;
        const py = cy + Math.sin(ang) * radius * frac;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }

    ctx.font = "600 10.5px Inter, system-ui, sans-serif";
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      const sx = cx + Math.cos(ang) * radius;
      const sy = cy + Math.sin(ang) * radius;
      ctx.strokeStyle = "rgba(148,163,184,0.2)";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      const lx = cx + Math.cos(ang) * (radius + 22);
      const ly = cy + Math.sin(ang) * (radius + 18);
      ctx.fillStyle = "#cbd5e1";
      ctx.textAlign = Math.abs(Math.cos(ang)) < 0.25 ? "center" : Math.cos(ang) > 0 ? "left" : "right";
      ctx.fillText(AXIS_LABELS[i].label, lx, ly + 3);
    }

    for (const tr of result.compared) {
      ctx.strokeStyle = tr.accent;
      ctx.fillStyle = `${tr.accent}28`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      AXIS_LABELS.forEach((ax, i) => {
        const val = Math.max(5, Math.min(100, tr.axes[ax.key] || 0)) / 100;
        const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        const px = cx + Math.cos(ang) * radius * val;
        const py = cy + Math.sin(ang) * radius * val;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }, [result, viewMode]);

  return (
    <div className="space-y-4" data-religion-framework-lab="true">
      {/* Picker Strip */}
      <div className="rounded-2xl border border-indigo-500/30 bg-slate-900/80 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
            <Scale className="h-4 w-4" />
            <span>Full {result?.all_traditions.length || 16}-Worldview Matrix · Pick up to 3 to Overlay</span>
          </div>
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-[11px]">
            {(
              [
                ["both", "Radar + Debate"],
                ["radar", "6-Axis Radar"],
                ["dilemma", "Dilemma Matrix"],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setViewMode(id)}
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  viewMode === id ? "bg-indigo-500/25 text-indigo-200" : "text-slate-400 hover:text-white"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {FAMILY_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFamilyFilter(f.id)}
              className={`rounded-lg border px-2 py-0.5 font-semibold transition ${
                familyFilter === f.id
                  ? "border-amber-400/60 bg-amber-500/15 text-amber-200"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {filteredTraditions.map((t) => {
            const active = selectedIds.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => toggleTradition(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  active ? "text-white shadow-sm" : "border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-600 hover:text-slate-200"
                }`}
                style={
                  active
                    ? { borderColor: `${t.accent}88`, backgroundColor: `${t.accent}24` }
                    : undefined
                }
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.accent }} />
                <span>{t.name}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
          <span className="text-xs font-bold text-amber-300">Dilemma Prompt ({result?.all_dilemmas.length || 9}):</span>
          <select
            value={dilemmaId}
            onChange={(e) => setDilemmaId(e.target.value)}
            aria-label="Comparative Dilemma"
            className="min-w-[260px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
          >
            {(result?.all_dilemmas || []).map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {result && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {viewMode !== "dilemma" && (
            <div className={`rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3 ${viewMode === "radar" ? "lg:col-span-12" : "lg:col-span-5"}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  <Radar className="h-4 w-4" />
                  <span>6-Axis Structural Topology</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAxesLegend((s) => !s)}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-cyan-200"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>{showAxesLegend ? "Hide Axes Guide" : "What Axes Measure"}</span>
                </button>
              </div>
              <canvas
                ref={radarRef}
                className="cw-touch-canvas mx-auto block h-auto w-full max-w-[420px] rounded-xl"
                style={{ aspectRatio: "420 / 330" }}
              />
              <div className="flex flex-wrap justify-center gap-2 text-[11px]">
                {result.compared.map((c) => (
                  <span key={c.id} className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-950 px-2.5 py-0.5 text-slate-200">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.accent }} />
                    {c.name}
                  </span>
                ))}
              </div>

              {showAxesLegend && result.axes_meta && result.axes_meta.length > 0 && (
                <div className="grid grid-cols-1 gap-1.5 border-t border-slate-800 pt-3 text-[11px] sm:grid-cols-2 lg:grid-cols-1">
                  {result.axes_meta.map((ax) => (
                    <div key={ax.key} className="rounded-lg border border-slate-800/80 bg-slate-950/75 px-2.5 py-1.5">
                      <div className="flex items-center justify-between gap-1 font-semibold text-cyan-200">
                        <span>{ax.label}</span>
                        <span className="font-mono text-[9.5px] text-slate-400">{ax.low_label} ↔ {ax.high_label}</span>
                      </div>
                      <div className="text-[10.5px] text-slate-400">{ax.description}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {viewMode !== "radar" && (
            <div className={`space-y-4 ${viewMode === "dilemma" ? "lg:col-span-12" : "lg:col-span-7"}`}>
              {/* Dialectical Thinker Head-to-Head */}
              <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/15 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                    <Swords className="h-4 w-4" />
                    <span>Dialectical Thinkers Arena</span>
                  </div>
                  {onAskTutor && (
                    <button
                      type="button"
                      onClick={() =>
                        onAskTutor(
                          result.dilemma.title,
                          `Moderate a rigorous debate between ${result.dilemma.thinker_a} and ${result.dilemma.thinker_b} on "${result.dilemma.question}". Highlight the sharpest logical objection each makes against the other.`
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                    >
                      <MessageSquareQuote className="h-3.5 w-3.5" />
                      Ask Tutor to Moderate Debate
                    </button>
                  )}
                </div>
                <div className="text-sm font-bold text-white">{result.dilemma.question}</div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-sky-500/30 bg-slate-950/80 p-3 space-y-1">
                    <div className="font-bold text-sky-300">{result.dilemma.thinker_a}</div>
                    <p className="leading-relaxed text-slate-200">{result.dilemma.thesis_a}</p>
                  </div>
                  <div className="rounded-xl border border-purple-500/30 bg-slate-950/80 p-3 space-y-1">
                    <div className="font-bold text-purple-300">{result.dilemma.thinker_b}</div>
                    <p className="leading-relaxed text-slate-200">{result.dilemma.thesis_b}</p>
                  </div>
                </div>
                <div className="text-[11px] font-medium text-amber-200">
                  <span className="font-bold uppercase text-amber-300">Dialectical Pivot: </span>
                  {result.dilemma.synthesis_tension}
                </div>
              </div>

              {/* Side-by-Side Tradition Derivations */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {result.compared.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3 text-xs"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 font-bold text-white">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.accent }} />
                        <span>{c.name}</span>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-[11px]">
                        <span className="font-bold" style={{ color: c.accent }}>Axiom: </span>
                        <span className="text-slate-200">{c.dilemma_axiom}</span>
                      </div>
                      <p className="leading-relaxed text-slate-300">{c.dilemma_reasoning}</p>
                    </div>
                    <div className="border-t border-slate-800 pt-2 text-[11px] font-semibold text-emerald-300">
                      Verdict: {c.dilemma_verdict}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
