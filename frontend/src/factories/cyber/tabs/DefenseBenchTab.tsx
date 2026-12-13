import { useEffect, useState } from "react";
import { Bug, CheckCircle2, ShieldAlert, Terminal, XCircle } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { CyberCurriculum } from "../../../core/types";

export function DefenseBenchTab({
  curriculum,
  initialOwaspId,
  initialSocId,
}: {
  curriculum: CyberCurriculum;
  initialOwaspId?: string;
  initialSocId?: string;
}) {
  const [owaspId, setOwaspId] = useState(initialOwaspId || curriculum.owasp_challenges[0]?.id);
  const [selectedPatch, setSelectedPatch] = useState<number | null>(null);
  const [owaspResult, setOwaspResult] = useState<{ correct: boolean; correct_index: number; explanation: string } | null>(null);

  const [socId, setSocId] = useState(initialSocId || curriculum.soc_scenarios[0]?.id);
  const [tacticPick, setTacticPick] = useState("");
  const [containPick, setContainPick] = useState<number>(0);
  const [socResult, setSocResult] = useState<{ correct: boolean; tactic_ok: boolean; contain_ok: boolean; debrief: string } | null>(null);

  useEffect(() => {
    if (initialOwaspId) {
      setOwaspId(initialOwaspId);
      setSelectedPatch(null);
      setOwaspResult(null);
    }
  }, [initialOwaspId]);

  useEffect(() => {
    if (initialSocId) {
      setSocId(initialSocId);
      setSocResult(null);
    }
  }, [initialSocId]);

  const activeOwasp = curriculum.owasp_challenges.find((c) => c.id === owaspId) || curriculum.owasp_challenges[0];
  const activeSoc = curriculum.soc_scenarios.find((s) => s.id === socId) || curriculum.soc_scenarios[0];

  useEffect(() => {
    if (activeSoc) {
      setTacticPick(activeSoc.tactics[0] || "");
      setContainPick(0);
      setSocResult(null);
    }
  }, [activeSoc]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* OWASP Code Patch Challenge */}
      {activeOwasp && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <Bug className="h-4 w-4" />
            <span>OWASP Top 10 Code Patch Bench</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {curriculum.owasp_challenges.map((ch) => (
              <button
                key={ch.id}
                onClick={() => { setOwaspId(ch.id); setSelectedPatch(null); setOwaspResult(null); }}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${ch.id === activeOwasp.id ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-200" : "border-slate-800 bg-slate-950 text-slate-300"}`}
              >{ch.title.split(".")[0]}. {ch.cwe.split("•")[0]}</button>
            ))}
          </div>

          <div className="space-y-2 rounded-xl border border-rose-500/35 bg-rose-950/15 p-3.5 text-xs">
            <div className="flex justify-between font-bold text-white"><span>{activeOwasp.title}</span><span className="text-rose-300">{activeOwasp.cwe}</span></div>
            <pre className="overflow-x-auto rounded-lg bg-slate-950 p-2.5 font-mono text-[11px] text-rose-200">{activeOwasp.vulnerable_code}</pre>
            <div className="font-mono text-[11px] text-amber-300">Exploit: {activeOwasp.attack_payload}</div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-300">Pick the Exact Safe Production Patch:</div>
            {activeOwasp.patches.map((patch, idx) => (
              <button
                key={idx}
                onClick={async () => {
                  setSelectedPatch(idx);
                  setOwaspResult(await cogworksApi.checkOwasp(activeOwasp.id, idx));
                }}
                className={`w-full rounded-xl border p-2.5 text-left font-mono text-[11px] transition ${
                  selectedPatch === null
                    ? "border-slate-800 bg-slate-950 text-slate-200 hover:border-slate-600"
                    : owaspResult && idx === owaspResult.correct_index
                    ? "border-emerald-500 bg-emerald-950/30 text-emerald-100"
                    : selectedPatch === idx
                    ? "border-rose-500 bg-rose-950/30 text-rose-100"
                    : "border-slate-800 bg-slate-950 text-slate-500"
                }`}
              >
                <pre className="overflow-x-auto whitespace-pre-wrap">{patch}</pre>
              </button>
            ))}
          </div>

          {owaspResult && (
            <div className={`rounded-xl border p-3 text-xs ${owaspResult.correct ? "border-emerald-500/40 bg-emerald-950/25 text-emerald-100" : "border-amber-500/40 bg-amber-950/25 text-amber-100"}`}>
              <div className="mb-1 flex items-center gap-1.5 font-bold">
                {owaspResult.correct ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <XCircle className="h-4 w-4 text-rose-400" />}
                <span>{owaspResult.correct ? "Patch Verified!" : "Vulnerable Edge Cases Remain"}</span>
              </div>
              <p>{owaspResult.explanation}</p>
            </div>
          )}
        </div>
      )}

      {/* SOC Log & MITRE ATT&CK Triage */}
      {activeSoc && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-300">
            <Terminal className="h-4 w-4" />
            <span>SOC Log Hunting &amp; MITRE ATT&amp;CK Triage</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {curriculum.soc_scenarios.map((s) => (
              <button
                key={s.id}
                onClick={() => setSocId(s.id)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${s.id === activeSoc.id ? "border-rose-500/50 bg-rose-500/20 text-rose-200" : "border-slate-800 bg-slate-950 text-slate-300"}`}
              >{s.title.split(":")[0]}</button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
            <div className="flex justify-between text-xs font-bold text-white"><span>{activeSoc.title}</span><span className="text-rose-400">{activeSoc.severity}</span></div>
            <div className="space-y-1 font-mono text-[11px]">
              {activeSoc.logs.map((line, i) => (
                <div key={i} className={`rounded px-2 py-1 ${line.ioc ? "bg-rose-950/35 text-rose-200" : "text-slate-400"}`}>
                  <span className="text-slate-500">[{line.ts} {line.src}]</span> {line.msg}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="mb-1 block font-semibold text-slate-300">1. Identify MITRE ATT&amp;CK Tactic:</label>
              <select value={tacticPick} onChange={(e) => setTacticPick(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                {activeSoc.tactics.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-300">2. Pick Immediate Containment Action:</label>
              <div className="space-y-1.5">
                {activeSoc.containments.map((c, idx) => (
                  <button
                    key={idx}
                    onClick={() => setContainPick(idx)}
                    className={`w-full rounded-xl border px-3 py-2 text-left ${containPick === idx ? "border-amber-500 bg-amber-500/15 text-amber-100" : "border-slate-800 bg-slate-950 text-slate-300"}`}
                  >{c}</button>
                ))}
              </div>
            </div>
            <button
              onClick={async () => setSocResult(await cogworksApi.checkSoc(activeSoc.id, tacticPick, containPick))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-400"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Execute Containment Triage
            </button>
          </div>

          {socResult && (
            <div className={`rounded-xl border p-3 text-xs ${socResult.correct ? "border-emerald-500/40 bg-emerald-950/25 text-emerald-100" : "border-rose-500/40 bg-rose-950/25 text-rose-100"}`}>
              <div className="mb-1 font-bold">{socResult.correct ? "Incident Contained Cleanly!" : "Review IOC Lineage & Containment Order"}</div>
              <p>{socResult.debrief}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
