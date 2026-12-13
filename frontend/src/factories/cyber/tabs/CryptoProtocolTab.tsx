import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, KeyRound, Lock, ShieldAlert, ShieldCheck } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { IntuitionCallout } from "../../../core/LearningModeContext";
import type { CyberCurriculum, HashAnalyzeResult, JwtInspectResult, TlsEvaluateResult } from "../../../core/types";

export function CryptoProtocolTab({
  curriculum,
  initialJwtScenario,
}: {
  curriculum: CyberCurriculum;
  initialJwtScenario?: string;
}) {
  const [tlsStepIdx, setTlsStepIdx] = useState(0);
  const [tlsCfg, setTlsCfg] = useState({ expired_cert: false, self_signed: false, legacy_tls10: false, missing_hsts: false });
  const [tlsResult, setTlsResult] = useState<TlsEvaluateResult | null>(null);

  const [jwtScenario, setJwtScenario] = useState(initialJwtScenario || "valid");
  const [jwtRes, setJwtRes] = useState<JwtInspectResult | null>(null);

  const [pwInput, setPwInput] = useState("password123");
  const [saltInput, setSaltInput] = useState("cogworks-salt-01");
  const [hashRes, setHashRes] = useState<HashAnalyzeResult | null>(null);

  useEffect(() => {
    if (initialJwtScenario) setJwtScenario(initialJwtScenario);
  }, [initialJwtScenario]);

  useEffect(() => {
    cogworksApi.evaluateTls(tlsCfg).then(setTlsResult).catch(() => {});
  }, [tlsCfg]);

  useEffect(() => {
    cogworksApi.inspectJwt(jwtScenario).then(setJwtRes).catch(() => {});
  }, [jwtScenario]);

  useEffect(() => {
    cogworksApi.analyzeHash(pwInput, saltInput).then(setHashRes).catch(() => {});
  }, [pwInput, saltInput]);

  const activeTlsStep = curriculum.tls_steps[tlsStepIdx] || curriculum.tls_steps[0];

  return (
    <div className="space-y-6">
      {/* TLS 1.3 Handshake & Posture Auditor */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Lock className="h-4 w-4" />
              <span>TLS 1.3 1-RTT Handshake &amp; Posture Auditor</span>
            </div>
            <h3 className="text-lg font-bold text-white">Trace Key Exchange &amp; Test Misconfigurations</h3>
          </div>
          {tlsResult && (
            <div className={`rounded-xl border px-3.5 py-1.5 text-center ${tlsResult.grade === "A+" ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200" : tlsResult.score >= 70 ? "border-amber-500/40 bg-amber-500/15 text-amber-200" : "border-rose-500/40 bg-rose-500/15 text-rose-200"}`}>
              <div className="text-[10px] uppercase">Security Grade</div>
              <div className="text-lg font-black">{tlsResult.grade} ({tlsResult.score}/100)</div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-7">
            <div className="flex flex-wrap gap-1.5">
              {curriculum.tls_steps.map((st, idx) => (
                <button
                  key={st.step}
                  onClick={() => setTlsStepIdx(idx)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${tlsStepIdx === idx ? "border-cyan-500/50 bg-cyan-500/20 text-cyan-200" : "border-slate-800 bg-slate-950 text-slate-300"}`}
                >
                  Flight {st.step}: {st.direction}
                </button>
              ))}
            </div>
            {activeTlsStep && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 space-y-2">
                <div className="text-xs font-semibold text-cyan-300">{activeTlsStep.direction}</div>
                <div className="text-base font-bold text-white">{activeTlsStep.title}</div>
                <p className="text-xs leading-relaxed text-slate-300">{activeTlsStep.summary}</p>
                <IntuitionCallout>{activeTlsStep.intuition}</IntuitionCallout>
              </div>
            )}
          </div>

          <div className="space-y-2.5 lg:col-span-5">
            <div className="text-xs font-semibold uppercase text-slate-400">Inject Misconfigurations</div>
            {[
              { key: "expired_cert", label: "Expired X.509 Certificate" },
              { key: "self_signed", label: "Untrusted Self-Signed CA" },
              { key: "legacy_tls10", label: "Allow TLS 1.0 Downgrade" },
              { key: "missing_hsts", label: "Missing HSTS Header" },
            ].map((item) => {
              const checked = tlsCfg[item.key as keyof typeof tlsCfg];
              return (
                <label key={item.key} className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs">
                  <span className="text-slate-200">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => setTlsCfg((p) => ({ ...p, [item.key]: e.target.checked }))}
                    className="h-4 w-4 accent-rose-500"
                  />
                </label>
              );
            })}
            {tlsResult && (
              <div className="space-y-1.5 pt-1">
                {tlsResult.issues.map((iss, idx) => (
                  <div key={idx} className={`rounded-lg border px-2.5 py-1.5 text-[11px] ${iss.risk === "OK" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200" : "border-rose-500/30 bg-rose-500/10 text-rose-200"}`}>
                    <strong>{iss.control}:</strong> {iss.msg}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* JWT Security Debugger */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
            <KeyRound className="h-4 w-4" />
            <span>JWT Debugger &amp; Signature Verification Lab</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "valid", label: "Valid HS256" },
              { id: "alg_none", label: "alg:none Bypass" },
              { id: "tampered_role", label: "Tampered role=admin" },
              { id: "expired", label: "Expired Token" },
              { id: "weak_secret", label: "Weak Secret ('secret')" },
            ].map((sc) => (
              <button
                key={sc.id}
                onClick={() => setJwtScenario(sc.id)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${jwtScenario === sc.id ? "border-amber-500/50 bg-amber-500/20 text-amber-200" : "border-slate-800 bg-slate-950 text-slate-300"}`}
              >{sc.label}</button>
            ))}
          </div>

          {jwtRes && (
            <div className="space-y-3 text-xs">
              <div className={`flex items-center gap-2 rounded-xl border p-3 font-semibold ${jwtRes.valid ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-200" : "border-rose-500/40 bg-rose-950/30 text-rose-200"}`}>
                {jwtRes.valid ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                <span>{jwtRes.valid ? "ACCEPTED BY STRICT SERVER VERIFIER" : "REJECTED — VERIFICATION FAILED"}</span>
              </div>

              <div className="break-all rounded-xl border border-slate-800 bg-slate-950 p-2.5 font-mono text-[11px] text-amber-200">{jwtRes.token}</div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">Decoded Header</div>
                  <pre className="mt-1 overflow-x-auto font-mono text-[11px] text-cyan-300">{JSON.stringify(jwtRes.header, null, 2)}</pre>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">Decoded Payload</div>
                  <pre className="mt-1 overflow-x-auto font-mono text-[11px] text-purple-300">{JSON.stringify(jwtRes.payload, null, 2)}</pre>
                </div>
              </div>

              {jwtRes.findings.map((f, idx) => (
                <div key={idx} className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200">
                  <strong className="text-amber-300">[{f.severity}]</strong> {f.detail}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Password Entropy & Salted KDF Lab */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300">
            <AlertTriangle className="h-4 w-4" />
            <span>Password Entropy &amp; Salted PBKDF2 Lab</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <div>
              <label className="mb-1 block text-slate-400">Test Password / Passphrase</label>
              <input type="text" value={pwInput} onChange={(e) => setPwInput(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-white" />
            </div>
            <div>
              <label className="mb-1 block text-slate-400">Per-User Salt</label>
              <input type="text" value={saltInput} onChange={(e) => setSaltInput(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-white" />
            </div>
          </div>

          {hashRes && (
            <div className="space-y-2.5 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-slate-950 p-2.5"><div className="text-[10px] text-slate-500">Entropy</div><div className="font-mono font-bold text-cyan-300">{hashRes.entropy_bits} bits</div></div>
                <div className="rounded-xl bg-slate-950 p-2.5"><div className="text-[10px] text-slate-500">Pool</div><div className="font-mono font-bold text-white">{hashRes.charset_pool} chars</div></div>
                <div className="rounded-xl bg-slate-950 p-2.5"><div className="text-[10px] text-slate-500">Strength</div><div className="font-bold text-amber-300">{hashRes.strength_tier}</div></div>
              </div>
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/15 p-2.5">
                <div className="text-[10px] font-bold uppercase text-rose-300">Unsalted SHA-256 (Fast — Vulnerable to GPU &amp; Rainbow Tables)</div>
                <div className="mt-1 break-all font-mono text-[11px] text-slate-300">{hashRes.sha256_unsalted}</div>
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-2.5">
                <div className="text-[10px] font-bold uppercase text-emerald-300">Salted PBKDF2-HMAC-SHA256 (100,000 Rounds)</div>
                <div className="mt-1 break-all font-mono text-[11px] text-emerald-200">{hashRes.pbkdf2_100k_salted}</div>
              </div>
              <div className="flex items-start gap-2 rounded-lg bg-slate-950 p-2.5 text-slate-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{hashRes.recommendation}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
