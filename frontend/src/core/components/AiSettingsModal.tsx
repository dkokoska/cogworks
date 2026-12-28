import { useEffect, useState } from "react";
import { CheckCircle2, Cpu, RefreshCw, X, AlertTriangle } from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../api";
import { useGlassSurface } from "../glassSurface";
import type { AiSettings, AiStatusResponse } from "../types";
import { getByokGeminiKey } from "../../standalone/standaloneCapabilities";
import { GlassOpacityControl } from "./GlassOpacityControl";

const GEMINI_MODEL_PRESETS = [
  { id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen (Fast & efficient · Recommended)" },
  { id: "gemini-4-argon", label: "Gemini 4 Argon (Efficient frontier reasoning)" },
  { id: "gemini-4-neon", label: "Gemini 4 Neon (Frontier fast completion)" },
  { id: "gemini-4-carbon", label: "Gemini 4 Carbon (Strongest reasoning)" },
  { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash (Stable previous-gen)" },
  { id: "gemini-3.6-flash", label: "Gemini 3.6 Flash (Lightweight Flash)" },
  { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite (Ultra-lightweight)" },
];

export function AiSettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [settings, setSettings] = useState<AiSettings | null>(null);
  const [status, setStatus] = useState<AiStatusResponse | null>(null);
  const [geminiKeyInput, setGeminiKeyInput] = useState("__UNCHANGED__");
  const [customGeminiMode, setCustomGeminiMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [probing, setProbing] = useState(false);
  const [testingKey, setTestingKey] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [msg, setMsg] = useState("");
  const glass = useGlassSurface();

  const load = async () => {
    setProbing(true);
    try {
      const [cfg, st] = await Promise.all([cogworksApi.getAiSettings(), cogworksApi.getAiStatus()]);
      setSettings(cfg);
      setStatus(st);
      setCustomGeminiMode(!GEMINI_MODEL_PRESETS.some((p) => p.id === cfg.gemini_model));
      setGeminiKeyInput("__UNCHANGED__");
    } catch (err) {
      setMsg((err as Error).message);
    } finally {
      setProbing(false);
    }
  };

  useEffect(() => {
    if (open) {
      setMsg("");
      setTestResult(null);
      load();
    }
  }, [open]);

  if (!open || !settings) return null;

  const handleTestKey = async () => {
    const keyToTest = geminiKeyInput === "__UNCHANGED__" ? getByokGeminiKey() : geminiKeyInput.trim();
    setTestingKey(true);
    setTestResult(null);
    try {
      const res = await cogworksApi.testByokGeminiKey(keyToTest, settings.gemini_model);
      setTestResult(res);
    } catch (err) {
      setTestResult({ ok: false, message: (err as Error).message });
    } finally {
      setTestingKey(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg("");
    try {
      const updated = await cogworksApi.updateAiSettings({
        provider_mode: IS_STANDALONE ? "gemini" : settings.provider_mode,
        ollama_url: settings.ollama_url,
        ollama_model: settings.ollama_model,
        gemini_model: settings.gemini_model,
        learning_mode_default: settings.learning_mode_default,
        gemini_api_key: geminiKeyInput,
      });
      setSettings(updated);
      setCustomGeminiMode(!GEMINI_MODEL_PRESETS.some((p) => p.id === updated.gemini_model));
      const st = await cogworksApi.getAiStatus();
      setStatus(st);
      setGeminiKeyInput("__UNCHANGED__");
      setMsg(IS_STANDALONE ? "Saved browser-local Gemini settings." : "Saved AI routing configuration.");
    } catch (err) {
      setMsg((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleClearKey = async () => {
    setSaving(true);
    setMsg("");
    try {
      const updated = await cogworksApi.updateAiSettings({ gemini_api_key: "" });
      setSettings(updated);
      const st = await cogworksApi.getAiStatus();
      setStatus(st);
      setGeminiKeyInput("__UNCHANGED__");
      setMsg("Cleared saved Gemini API key.");
    } catch (err) {
      setMsg((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-colors ${
        glass.isFrosted ? "bg-black/35 backdrop-blur-[2px]" : "bg-black/70 backdrop-blur-sm"
      }`}
      onClick={onClose}
    >
      <div
        data-cw-glass={glass.isFrosted ? "on" : "off"}
        style={glass.glassStyle}
        onClick={(e) => e.stopPropagation()}
        className="cw-glass-surface w-full max-w-lg rounded-2xl border border-white/15 p-5 transition-[background-color,backdrop-filter] duration-200"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-indigo-400" />
            <h2 className="text-lg font-semibold text-white">AI Engine &amp; Athena Routing</h2>
          </div>
          <div className="flex items-center gap-2">
            <GlassOpacityControl
              glassOpacity={glass.glassOpacity}
              lastFrosted={glass.lastFrosted}
              isFrosted={glass.isFrosted}
              onUpdateOpacity={glass.updateGlassOpacity}
              onToggleMode={glass.toggleGlassMode}
              accent="indigo"
              ariaLabel="AI Settings background opacity"
            />
            <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {IS_STANDALONE && (
          <div className="mb-4 rounded-xl border border-cyan-500/35 bg-cyan-500/10 p-3 text-xs leading-relaxed text-cyan-100 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-cyan-200">Browser-Only Key · Never Sent to CogWorks</p>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-semibold text-cyan-300 underline decoration-cyan-500/40 hover:text-cyan-100"
              >
                Get Free Key ↗
              </a>
            </div>
            <p className="text-slate-300">
              This key is stored <strong className="text-white">only in this browser&apos;s</strong>{" "}
              <span className="font-mono text-cyan-200">localStorage</span> — it is not synced to other devices, never sent to any CogWorks server, and disappears if you clear site data or click <em>Clear Saved Key</em>. Want 100% zero-cloud AI?{" "}
              <a
                href="https://github.com/dkokoska/cogworks"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-300 underline decoration-emerald-500/40 hover:text-emerald-200"
              >
                Self-host with Local Ollama on GitHub
              </a>.
            </p>
          </div>
        )}

        {status && !IS_STANDALONE && (
          <div className="mb-4 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {status.ollama_reachable ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                )}
                <span className="font-medium text-slate-200">
                  Local Ollama: {status.ollama_reachable ? "Connected" : "Offline / Fallback Ready"}
                </span>
              </div>
              <button
                onClick={load}
                disabled={probing}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
              >
                <RefreshCw className={`h-3 w-3 ${probing ? "animate-spin" : ""}`} />
                Probe
              </button>
            </div>
            {status.ollama_models.length > 0 && (
              <p className="mt-1.5 text-slate-400">
                Detected local models: <span className="text-emerald-300">{status.ollama_models.join(", ")}</span>
              </p>
            )}
            {!status.ollama_reachable && status.ollama_error && (
              <p className="mt-1 text-amber-300/80">{status.ollama_error}</p>
            )}
          </div>
        )}

        <div className="space-y-3 text-sm">
          {!IS_STANDALONE && (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">Routing Mode</label>
                <select
                  value={settings.provider_mode}
                  onChange={(e) => setSettings({ ...settings, provider_mode: e.target.value as AiSettings["provider_mode"] })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  <option value="hybrid">Hybrid (Local Ollama first → Gemini fallback)</option>
                  <option value="ollama">Local Only (Ollama only)</option>
                  <option value="gemini">Cloud Only (Gemini API)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">Ollama Endpoint</label>
                  <input
                    type="text"
                    value={settings.ollama_url}
                    onChange={(e) => setSettings({ ...settings, ollama_url: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">Ollama Model</label>
                  <input
                    type="text"
                    list="cogworks-ollama-models"
                    value={settings.ollama_model}
                    onChange={(e) => setSettings({ ...settings, ollama_model: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  <datalist id="cogworks-ollama-models">
                    <option value="gemma4:e4b" />
                    {(status?.ollama_models || []).map((m) => (
                      <option key={m} value={m} />
                    ))}
                  </datalist>
                </div>
              </div>
            </>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">
                Gemini API Key {settings.has_gemini_key ? `(${settings.gemini_key_hint})` : "(Optional)"}
              </label>
              <input
                type="password"
                value={geminiKeyInput === "__UNCHANGED__" ? "" : geminiKeyInput}
                placeholder={settings.has_gemini_key ? "Leave blank to keep existing key" : "Paste Gemini API key..."}
                onChange={(e) => setGeminiKeyInput(e.target.value || "__UNCHANGED__")}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <div className="mt-1.5 flex flex-wrap items-center gap-3">
                {IS_STANDALONE && (
                  <button
                    type="button"
                    onClick={handleTestKey}
                    disabled={testingKey || saving}
                    className="inline-flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/15 px-2 py-0.5 text-[11px] font-medium text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3 w-3 ${testingKey ? "animate-spin" : ""}`} />
                    <span>{testingKey ? "Testing..." : "Test Key"}</span>
                  </button>
                )}
                {settings.has_gemini_key && (
                  <button
                    type="button"
                    onClick={handleClearKey}
                    disabled={saving}
                    className="text-[11px] font-medium text-rose-300/90 hover:text-rose-200 disabled:opacity-50"
                  >
                    Clear Saved Key
                  </button>
                )}
              </div>
              {testResult && (
                <p className={`mt-1.5 text-[11px] ${testResult.ok ? "text-emerald-300" : "text-rose-300"}`}>
                  {testResult.ok ? "✓ " : ""}{testResult.message}
                </p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">Gemini Model</label>
              <select
                aria-label="Gemini Model"
                value={customGeminiMode ? "__custom__" : settings.gemini_model}
                onChange={(e) => {
                  if (e.target.value === "__custom__") {
                    setCustomGeminiMode(true);
                  } else {
                    setCustomGeminiMode(false);
                    setSettings({ ...settings, gemini_model: e.target.value });
                  }
                }}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                {GEMINI_MODEL_PRESETS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
                <option value="__custom__">Custom model ID...</option>
              </select>
              {customGeminiMode && (
                <input
                  type="text"
                  value={settings.gemini_model}
                  placeholder="e.g. gemini-4-hydrogen"
                  onChange={(e) => setSettings({ ...settings, gemini_model: e.target.value })}
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              )}
            </div>
          </div>
        </div>

        {msg && <p className="mt-3 text-xs text-emerald-300">{msg}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            Close
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg border border-indigo-500/50 bg-indigo-500/20 px-4 py-2 text-xs font-semibold text-indigo-100 hover:bg-indigo-500/30 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Configuration"}
          </button>
        </div>
      </div>
    </div>
  );
}
