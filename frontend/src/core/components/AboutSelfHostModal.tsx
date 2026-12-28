import { useState } from "react";
import { Check, Copy, ExternalLink, Globe, KeyRound, Server, ShieldCheck, X } from "lucide-react";
import { useGlassSurface } from "../glassSurface";
import { GlassOpacityControl } from "./GlassOpacityControl";

const QUICKSTART_CMD = "git clone https://github.com/dkokoska/cogworks.git && cd cogworks && ./start.sh";

export function AboutSelfHostModal({
  open,
  onClose,
  onOpenAiSettings,
}: {
  open: boolean;
  onClose: () => void;
  onOpenAiSettings: () => void;
}) {
  const glass = useGlassSurface();
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(QUICKSTART_CMD);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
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
        className="cw-glass-surface max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 p-5 transition-[background-color,backdrop-filter] duration-200"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-white">CogWorks · Browser vs. Self-Hosted Edition</h2>
              <span className="rounded-md border border-cyan-500/35 bg-cyan-500/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
                cogworks.live
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Local-first · Zero accounts · Keyless out of the box
            </p>
          </div>
          <div className="flex items-center gap-2">
            <GlassOpacityControl
              glassOpacity={glass.glassOpacity}
              lastFrosted={glass.lastFrosted}
              isFrosted={glass.isFrosted}
              onUpdateOpacity={glass.updateGlassOpacity}
              onToggleMode={glass.toggleGlassMode}
              accent="cyan"
              ariaLabel="About and Self-Host background opacity"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close About and Self-Host"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-cyan-500/30 bg-slate-950/70 p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-cyan-300" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-200">
                Browser Edition (cogworks.live)
              </h3>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300">
              <li>• All 75 interactive studios, Play Labs &amp; Codexes</li>
              <li>• FSRS-5 spaced repetition, Cloze &amp; Raw Notes</li>
              <li>• Pyodide Python WASM &amp; S-Pen Vector Chalkboard</li>
              <li>• Client-side search &amp; Obsidian Vault ZIP export</li>
              <li>• Progress stays strictly in this browser (<span className="font-mono text-slate-200">localStorage</span>)</li>
            </ul>
            <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-2.5 text-[11px] leading-relaxed text-cyan-100">
              <div className="flex items-center gap-1.5 font-semibold text-cyan-200">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                Optional Gemini BYOK (This Browser Only)
              </div>
              <p className="mt-1 text-slate-300">
                If you paste a free Gemini key, it stays strictly in this browser, calls Google directly, and is never synced or sent to CogWorks.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-slate-950/70 p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-emerald-300" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                Self-Hosted Edition (GitHub)
              </h3>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300">
              <li>• 100% zero-cloud <strong className="text-white">Local Ollama</strong> (<span className="font-mono text-slate-200">gemma4:e4b</span>)</li>
              <li>• Persistent SQLite database &amp; automated backups</li>
              <li>• Video Studio 1080p MP4 / ffmpeg rendering</li>
              <li>• Inkwell multi-page OCR &amp; Scoop Typst PDF export</li>
              <li>• Full SymPy CAS &amp; arbitrary RDKit SMILES analysis</li>
            </ul>
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-2.5 text-[11px] leading-relaxed text-emerald-100">
              Open source (Apache 2.0) — runs cleanly on Linux, macOS, or Windows with zero accounts or cloud dependencies.
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-300">Quickstart (Linux / macOS)</span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10.5px] font-medium text-slate-300 hover:border-slate-500 hover:text-white"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>
          <code className="block overflow-x-auto rounded-lg bg-black/50 px-2.5 py-2 font-mono text-[11px] text-cyan-200">
            {QUICKSTART_CMD}
          </code>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAiSettings();
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-cyan-500/45 bg-cyan-500/18 px-3.5 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/28 touch-manipulation"
          >
            <KeyRound className="h-3.5 w-3.5 text-cyan-300" />
            <span>Open AI Settings (BYOK)</span>
          </button>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/dkokoska/cogworks"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/25 touch-manipulation"
            >
              <span>View on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5 text-emerald-300" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white touch-manipulation"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
