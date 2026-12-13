import { useEffect, useState } from "react";
import { Calculator, CheckCircle2, Lock, ShieldAlert, ShieldCheck, Table } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { CisspCurriculum, CisspRiskBcpResult, CisspSecurityModelResult } from "../../../core/types";

type LabSubTab = "risk-bcp" | "security-models" | "matrices";

export function CisspLabsTab({
  curriculum,
  initialSection,
  initialModelPreset,
  onClearPresets,
}: {
  curriculum: CisspCurriculum;
  initialSection?: LabSubTab;
  initialModelPreset?: {
    model: "bell_lapadula" | "biba" | "clark_wilson" | "brewer_nash";
    action: "read" | "write";
    subject_level: string;
    object_level: string;
  };
  onClearPresets?: () => void;
}) {
  const [subTab, setSubTab] = useState<LabSubTab>(initialSection || "risk-bcp");

  // Quantitative Risk & BCP State
  const [av, setAv] = useState(2_000_000);
  const [efPct, setEfPct] = useState(25);
  const [aroBefore, setAroBefore] = useState(0.25);
  const [aroAfter, setAroAfter] = useState(0.05);
  const [acs, setAcs] = useState(40_000);
  const [mtd, setMtd] = useState(12);
  const [rto, setRto] = useState(8);
  const [wrt, setWrt] = useState(2);
  const [rpo, setRpo] = useState(4);
  const [riskRes, setRiskRes] = useState<CisspRiskBcpResult | null>(null);

  // Formal Security Model Sandbox State
  const [secModel, setSecModel] = useState<string>(initialModelPreset?.model || "bell_lapadula");
  const [secAction, setSecAction] = useState<string>(initialModelPreset?.action || "write");
  const [subjLevel, setSubjLevel] = useState<string>(initialModelPreset?.subject_level || "secret");
  const [objLevel, setObjLevel] = useState<string>(initialModelPreset?.object_level || "unclassified");
  const [wellFormedTx, setWellFormedTx] = useState(true);
  const [sodEnforced, setSodEnforced] = useState(true);
  const [sameConflictAccessed, setSameConflictAccessed] = useState(true);
  const [sameCompany, setSameCompany] = useState(false);
  const [modelRes, setModelRes] = useState<CisspSecurityModelResult | null>(null);

  // Kerberos Stepper + Filterable Matrices
  const [kerbStep, setKerbStep] = useState(0);
  const [matrixFilter, setMatrixFilter] = useState("");

  useEffect(() => {
    if (initialSection) setSubTab(initialSection);
  }, [initialSection]);

  useEffect(() => {
    if (initialModelPreset) {
      setSecModel(initialModelPreset.model);
      setSecAction(initialModelPreset.action);
      setSubjLevel(initialModelPreset.subject_level);
      setObjLevel(initialModelPreset.object_level);
      setSubTab("security-models");
      onClearPresets?.();
    }
  }, [initialModelPreset, onClearPresets]);

  useEffect(() => {
    cogworksApi
      .simulateCisspRiskBcp({
        asset_value: av,
        exposure_factor_pct: efPct,
        aro_before: aroBefore,
        aro_after: aroAfter,
        safeguard_annual_cost: acs,
        mtd_hours: mtd,
        rto_hours: rto,
        wrt_hours: wrt,
        rpo_hours: rpo,
      })
      .then(setRiskRes)
      .catch(() => {});
  }, [av, efPct, aroBefore, aroAfter, acs, mtd, rto, wrt, rpo]);

  useEffect(() => {
    cogworksApi
      .simulateCisspSecurityModel({
        model: secModel,
        action: secAction,
        subject_level: subjLevel,
        object_level: objLevel,
        well_formed_tx: wellFormedTx,
        separation_of_duties: sodEnforced,
        accessed_same_conflict_class: sameConflictAccessed,
        same_company: sameCompany,
      })
      .then(setModelRes)
      .catch(() => {});
  }, [secModel, secAction, subjLevel, objLevel, wellFormedTx, sodEnforced, sameConflictAccessed, sameCompany]);

  const applyModelMode = (nextModel: string) => {
    setSecModel(nextModel);
    if (nextModel === "biba") {
      setSubjLevel("low");
      setObjLevel("high");
    } else if (nextModel === "bell_lapadula") {
      setSubjLevel("secret");
      setObjLevel("unclassified");
    }
  };

  const levelChoices =
    secModel === "biba"
      ? [
          { value: "untrusted", label: "Untrusted / Public" },
          { value: "low", label: "Low Integrity" },
          { value: "medium", label: "Medium Integrity" },
          { value: "high", label: "High / Critical Integrity" },
        ]
      : [
          { value: "unclassified", label: "Unclassified" },
          { value: "confidential", label: "Confidential" },
          { value: "secret", label: "Secret" },
          { value: "top_secret", label: "Top Secret" },
        ];

  const activeKerb = curriculum.kerberos_steps[kerbStep] || curriculum.kerberos_steps[0];
  const mf = matrixFilter.trim().toLowerCase();

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "risk-bcp", label: "Quantitative Risk & BCP/DR Lab", icon: <Calculator className="h-4 w-4" /> },
          { id: "security-models", label: "Security Models, Kerberos & IR", icon: <Lock className="h-4 w-4" /> },
          { id: "matrices", label: "Crypto, SOC Audits & SDLC Matchers", icon: <Table className="h-4 w-4" /> },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id as LabSubTab)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              subTab === t.id
                ? "border-amber-400 bg-amber-500/15 text-amber-100"
                : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Sub-tab A: Quantitative Risk & BCP/DR Lab */}
      {subTab === "risk-bcp" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Quantitative SLE/ALE/ROI Calculator */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Domain 1 Quant Risk</div>
                <h3 className="text-base font-bold text-white">SLE / ALE / Safeguard ROI Bench</h3>
              </div>
              <div className="flex gap-1.5 text-[11px]">
                <button
                  onClick={() => {
                    setAv(2_000_000);
                    setEfPct(25);
                    setAroBefore(0.25);
                    setAroAfter(0.05);
                    setAcs(40_000);
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-slate-300 hover:bg-slate-800"
                >
                  Warehouse Flood
                </button>
                <button
                  onClick={() => {
                    setAv(500_000);
                    setEfPct(80);
                    setAroBefore(0.5);
                    setAroAfter(0.05);
                    setAcs(220_000);
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-slate-300 hover:bg-slate-800"
                >
                  Overpriced EDR Trap
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-400">Asset Value (AV $)</span>
                <input
                  type="number"
                  step={50000}
                  value={av}
                  onChange={(e) => setAv(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Exposure Factor (EF % = {efPct}%)</span>
                <input
                  type="range"
                  min={1}
                  max={100}
                  value={efPct}
                  onChange={(e) => setEfPct(Number(e.target.value))}
                  className="w-full accent-amber-500 mt-2"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">ARO Before (/yr)</span>
                <input
                  type="number"
                  step={0.05}
                  value={aroBefore}
                  onChange={(e) => setAroBefore(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">ARO After (/yr)</span>
                <input
                  type="number"
                  step={0.01}
                  value={aroAfter}
                  onChange={(e) => setAroAfter(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </label>
              <label className="space-y-1 col-span-2">
                <span className="text-slate-400">Annualized Cost of Safeguard (ACS $/yr)</span>
                <input
                  type="number"
                  step={5000}
                  value={acs}
                  onChange={(e) => setAcs(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </label>
            </div>

            {riskRes && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-center text-xs">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] text-slate-500">SLE (AV × EF)</div>
                    <div className="font-bold text-white">${riskRes.sle.toLocaleString()}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] text-slate-500">ALE Before</div>
                    <div className="font-bold text-amber-300">${riskRes.ale_before.toLocaleString()}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] text-slate-500">ALE After</div>
                    <div className="font-bold text-cyan-300">${riskRes.ale_after.toLocaleString()}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <div className="text-[10px] text-slate-500">Net Annual ROI</div>
                    <div className={`font-bold ${riskRes.worth_implementing ? "text-emerald-400" : "text-rose-400"}`}>
                      {riskRes.net_annual_roi >= 0 ? "+" : "-"}${Math.abs(riskRes.net_annual_roi).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div
                  className={`rounded-xl border p-3 text-xs font-semibold ${
                    riskRes.worth_implementing
                      ? "border-emerald-500/40 bg-emerald-950/25 text-emerald-200"
                      : "border-rose-500/40 bg-rose-950/25 text-rose-200"
                  }`}
                >
                  {riskRes.roi_verdict}
                </div>
              </div>
            )}
          </div>

          {/* BCP / DR Continuity Timeline Simulator */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">Domain 1 &amp; 7 Continuity</div>
                <h3 className="text-base font-bold text-white">MTD ≥ RTO + WRT &amp; Recovery Site Planner</h3>
              </div>
              <div className="flex gap-1.5 text-[11px]">
                <button
                  onClick={() => {
                    setMtd(12);
                    setRto(14);
                    setWrt(4);
                    setRpo(6);
                  }}
                  className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1 text-rose-200"
                >
                  Trigger MTD Breach
                </button>
                <button
                  onClick={() => {
                    setMtd(12);
                    setRto(6);
                    setWrt(2);
                    setRpo(1);
                  }}
                  className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-emerald-200"
                >
                  Healthy SLA
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-400">MTD (Max Tolerable Downtime: {mtd}h)</span>
                <input type="range" min={1} max={72} value={mtd} onChange={(e) => setMtd(Number(e.target.value))} className="w-full accent-cyan-400" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">RPO (Max Data Loss Backwards: {rpo}h)</span>
                <input type="range" min={0} max={48} step={0.5} value={rpo} onChange={(e) => setRpo(Number(e.target.value))} className="w-full accent-purple-400" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">RTO (Tech Restore Time: {rto}h)</span>
                <input type="range" min={0} max={60} step={0.5} value={rto} onChange={(e) => setRto(Number(e.target.value))} className="w-full accent-amber-400" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">WRT (Work Verify &amp; Backlog: {wrt}h)</span>
                <input type="range" min={0} max={24} step={0.5} value={wrt} onChange={(e) => setWrt(Number(e.target.value))} className="w-full accent-emerald-400" />
              </label>
            </div>

            {riskRes && (
              <div className="space-y-3">
                {/* Visual timeline bar */}
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs space-y-2">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>← RPO ({riskRes.rpo_hours}h data loss window)</span>
                    <span>Total Recovery: {riskRes.total_recovery_hours}h / MTD {riskRes.mtd_hours}h →</span>
                  </div>
                  <div className="flex h-5 w-full overflow-hidden rounded-lg bg-slate-900 border border-slate-800">
                    <div
                      className="bg-amber-500/80 text-[10px] font-bold text-slate-950 flex items-center justify-center"
                      style={{ width: `${Math.min(100, (riskRes.rto_hours / Math.max(1, riskRes.mtd_hours)) * 100)}%` }}
                    >
                      RTO {riskRes.rto_hours}h
                    </div>
                    <div
                      className="bg-emerald-500/80 text-[10px] font-bold text-slate-950 flex items-center justify-center"
                      style={{ width: `${Math.min(100, (riskRes.wrt_hours / Math.max(1, riskRes.mtd_hours)) * 100)}%` }}
                    >
                      WRT {riskRes.wrt_hours}h
                    </div>
                  </div>
                </div>

                <div
                  className={`rounded-xl border p-3 text-xs font-semibold ${
                    riskRes.mtd_valid
                      ? "border-emerald-500/40 bg-emerald-950/25 text-emerald-200"
                      : "border-rose-500/40 bg-rose-950/25 text-rose-200"
                  }`}
                >
                  {riskRes.mtd_status}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="text-[10px] uppercase text-slate-500">Recommended Facility Tier</div>
                    <div className="mt-1 font-bold text-cyan-300">{riskRes.recommended_site}</div>
                    <div className="mt-1 text-[11px] text-slate-400">{riskRes.site_rationale}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="text-[10px] uppercase text-slate-500">Backup / Replication Match</div>
                    <div className="mt-1 font-bold text-purple-300">{riskRes.recommended_backup}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub-tab B: Security Models & Lifecycles Sandbox */}
      {subTab === "security-models" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Formal Security Models Tester */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-purple-300">Domain 3 Formal Models</div>
                <h3 className="text-base font-bold text-white">Access Rule Simulator</h3>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <button
                  onClick={() => {
                    setSecModel("bell_lapadula");
                    setSecAction("write");
                    setSubjLevel("secret");
                    setObjLevel("unclassified");
                  }}
                  className="rounded-lg border border-purple-500/35 bg-purple-500/10 px-2 py-1 text-purple-200"
                >
                  BLP Write-Down Trap
                </button>
                <button
                  onClick={() => {
                    setSecModel("biba");
                    setSecAction("write");
                    setSubjLevel("low");
                    setObjLevel("high");
                  }}
                  className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2 py-1 text-cyan-200"
                >
                  Biba Write-Up Trap
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
              {[
                { id: "bell_lapadula", label: "Bell-LaPadula" },
                { id: "biba", label: "Biba" },
                { id: "clark_wilson", label: "Clark-Wilson" },
                { id: "brewer_nash", label: "Chinese Wall" },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => applyModelMode(m.id)}
                  className={`rounded-xl border px-2.5 py-2 font-semibold transition ${
                    secModel === m.id
                      ? "border-purple-400 bg-purple-500/20 text-purple-100"
                      : "border-slate-800 bg-slate-950 text-slate-300"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {secModel === "bell_lapadula" || secModel === "biba" ? (
              <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                <label className="space-y-1">
                  <span className="text-slate-400">Subject Clearance/Integrity</span>
                  <select
                    aria-label="Subject Level"
                    value={subjLevel}
                    onChange={(e) => setSubjLevel(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-white"
                  >
                    {levelChoices.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400">Operation</span>
                  <select
                    aria-label="Access Operation"
                    value={secAction}
                    onChange={(e) => setSecAction(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-white"
                  >
                    <option value="read">READ (Inspect Object)</option>
                    <option value="write">WRITE (Modify/Create Object)</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400">Object Classification</span>
                  <select
                    aria-label="Object Level"
                    value={objLevel}
                    onChange={(e) => setObjLevel(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-white"
                  >
                    {levelChoices.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </label>
              </div>
            ) : secModel === "clark_wilson" ? (
              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 cursor-pointer">
                  <input type="checkbox" checked={wellFormedTx} onChange={(e) => setWellFormedTx(e.target.checked)} className="accent-purple-500" />
                  <span>Mediated via Validated Transformation Procedure (TP)</span>
                </label>
                <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 cursor-pointer">
                  <input type="checkbox" checked={sodEnforced} onChange={(e) => setSodEnforced(e.target.checked)} className="accent-purple-500" />
                  <span>Separation of Duties (Distinct Certifier &amp; Executor)</span>
                </label>
              </div>
            ) : (
              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 cursor-pointer">
                  <input type="checkbox" checked={sameConflictAccessed} onChange={(e) => setSameConflictAccessed(e.target.checked)} className="accent-purple-500" />
                  <span>Consultant Previously Read Competitor in Same Conflict Class (e.g., Bank A)</span>
                </label>
                <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 cursor-pointer">
                  <input type="checkbox" checked={sameCompany} onChange={(e) => setSameCompany(e.target.checked)} className="accent-purple-500" />
                  <span>Target File Belongs to That Same Assigned Company</span>
                </label>
              </div>
            )}

            {modelRes && (
              <div
                className={`rounded-2xl border p-4 space-y-2 text-xs ${
                  modelRes.allowed
                    ? "border-emerald-500/45 bg-emerald-950/25"
                    : "border-rose-500/45 bg-rose-950/25"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {modelRes.allowed ? (
                      <>
                        <ShieldCheck className="h-5 w-5 text-emerald-400" />
                        <span className="text-emerald-200">ACCESS ALLOWED</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="h-5 w-5 text-rose-400" />
                        <span className="text-rose-200">ACCESS DENIED</span>
                      </>
                    )}
                  </div>
                  <span className="rounded bg-slate-950 px-2 py-0.5 text-[10px] text-slate-300">{modelRes.focus}</span>
                </div>
                <div className="font-semibold text-white">{modelRes.governing_rule}</div>
                <p className="text-slate-200">{modelRes.reason}</p>
                <p className="text-amber-200/90">
                  <strong>Exam Cue:</strong> {modelRes.exam_tip}
                </p>
              </div>
            )}
          </div>

          {/* Right: Kerberos 5 Interactive Stepper + 7-Phase IR Lifecycle */}
          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-blue-300">Domain 5 IAM Flow</div>
                  <h3 className="text-base font-bold text-white">Kerberos 5 6-Flight Ticket Stepper</h3>
                </div>
                <div className="flex gap-1.5 text-xs">
                  <button
                    onClick={() => setKerbStep((s) => Math.max(0, s - 1))}
                    disabled={kerbStep === 0}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-slate-300 disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    onClick={() => setKerbStep((s) => Math.min(curriculum.kerberos_steps.length - 1, s + 1))}
                    disabled={kerbStep >= curriculum.kerberos_steps.length - 1}
                    className="rounded-lg bg-blue-500 px-2.5 py-1 font-semibold text-white disabled:opacity-40"
                  >
                    Next ({kerbStep + 1}/{curriculum.kerberos_steps.length})
                  </button>
                </div>
              </div>

              {activeKerb && (
                <div className="rounded-xl border border-blue-500/35 bg-slate-950/90 p-3.5 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-300">
                      Step {activeKerb.step}: {activeKerb.from} → {activeKerb.to}
                    </span>
                    <code className="rounded bg-slate-900 px-2 py-0.5 text-amber-300">{activeKerb.message}</code>
                  </div>
                  <p className="text-slate-200">{activeKerb.detail}</p>
                  <p className="text-rose-300/90">
                    <strong>Trap Watch:</strong> {activeKerb.exam_trap}
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                Domain 7 Operational Sequence
              </div>
              <h3 className="text-sm font-bold text-white">CISSP 7-Phase Incident Response Ladder</h3>
              <div className="space-y-1.5 text-xs">
                {curriculum.ir_steps.map((s) => (
                  <div key={s.phase} className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <div>
                      <span className="font-bold text-white">
                        Phase {s.phase}: {s.name}
                      </span>{" "}
                      <span className="text-slate-400">— {s.focus}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab C: Crypto, SOC Audits & SDLC Matchers */}
      {subTab === "matrices" && (
        <div className="space-y-5">
          <input
            type="text"
            value={matrixFilter}
            onChange={(e) => setMatrixFilter(e.target.value)}
            placeholder="Filter tables by keyword (e.g., AES, ECC, SOC 2, SAST, Type II, Forward Secrecy)..."
            className="w-full max-w-xl rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white"
          />

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 overflow-x-auto">
            <h3 className="mb-3 text-sm font-bold text-amber-300">Domain 3/4 · Cryptographic Primitive &amp; KDF Traps</h3>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-3">Algorithm</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Key / Digest</th>
                  <th className="py-2 pr-3">Use Case</th>
                  <th className="py-2">Exam Trap</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-200">
                {curriculum.crypto_matrix
                  .filter((r) => !mf || JSON.stringify(r).toLowerCase().includes(mf))
                  .map((r) => (
                    <tr key={r.algorithm}>
                      <td className="py-2.5 pr-3 font-semibold text-white">{r.algorithm}</td>
                      <td className="py-2.5 pr-3 text-slate-300">{r.type}</td>
                      <td className="py-2.5 pr-3 text-cyan-300">{r.key_bits}</td>
                      <td className="py-2.5 pr-3">{r.use_case}</td>
                      <td className="py-2.5 text-amber-200/90">{r.exam_trap}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 overflow-x-auto">
              <h3 className="mb-3 text-sm font-bold text-pink-300">Domain 6 · SOC 1 / 2 / 3 Audit Selector</h3>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 pr-2">Report</th>
                    <th className="py-2 pr-2">Scope &amp; Window</th>
                    <th className="py-2">Exam Trap</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-200">
                  {curriculum.soc_audits
                    .filter((r) => !mf || JSON.stringify(r).toLowerCase().includes(mf))
                    .map((r) => (
                      <tr key={r.report}>
                        <td className="py-2 pr-2 font-bold text-white">{r.report}</td>
                        <td className="py-2 pr-2">{r.focus}</td>
                        <td className="py-2 text-amber-200/90">{r.trap}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 overflow-x-auto">
              <h3 className="mb-3 text-sm font-bold text-teal-300">Domain 8 · AppSec Testing Matrix</h3>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 pr-2">Method</th>
                    <th className="py-2 pr-2">Visibility</th>
                    <th className="py-2">Key Advantage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-200">
                  {curriculum.sdlc_testing
                    .filter((r) => !mf || JSON.stringify(r).toLowerCase().includes(mf))
                    .map((r) => (
                      <tr key={r.method}>
                        <td className="py-2 pr-2 font-bold text-white">{r.method}</td>
                        <td className="py-2 pr-2 text-cyan-300">{r.visibility}</td>
                        <td className="py-2">{r.strength}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
