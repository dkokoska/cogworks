import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2, Play, Sparkles, Terminal, X } from "lucide-react";
import { useGlassSurface } from "../glassSurface";
import { getPythonStarterSnippet, PYTHON_STARTER_SNIPPETS } from "../multimodalHelpers";
import { useNavigation } from "../navigation";
import { GlassOpacityControl } from "./GlassOpacityControl";

export interface PythonSandboxRequest {
  factoryId?: string;
  title?: string;
  initialCode?: string;
}

const PythonSandboxContext = createContext<{ openPythonSandbox: (req?: PythonSandboxRequest) => void }>({
  openPythonSandbox: () => {},
});

export function usePythonSandbox() {
  return useContext(PythonSandboxContext);
}

const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v0.27.4/full/pyodide.js";
let pyodideLoaderPromise: Promise<any> | null = null;

async function ensurePyodideLoaded(): Promise<any> {
  const win = window as any;
  if (win.__cwPyodide) return win.__cwPyodide;
  if (!pyodideLoaderPromise) {
    pyodideLoaderPromise = new Promise((resolve, reject) => {
      const finish = async () => {
        try {
          if (typeof win.loadPyodide !== "function") {
            reject(new Error("Pyodide loader missing after script load."));
            return;
          }
          const py = await win.loadPyodide();
          win.__cwPyodide = py;
          resolve(py);
        } catch (err) {
          pyodideLoaderPromise = null;
          reject(err);
        }
      };
      if (typeof win.loadPyodide === "function") {
        finish();
        return;
      }
      const script = document.createElement("script");
      script.src = PYODIDE_CDN;
      script.async = true;
      script.onload = finish;
      script.onerror = () => {
        pyodideLoaderPromise = null;
        reject(new Error("Could not load Pyodide WebAssembly runtime from CDN (offline or blocked)."));
      };
      document.head.appendChild(script);
    });
  }
  return pyodideLoaderPromise;
}

function PythonSandboxModal({
  open,
  request,
  onClose,
}: {
  open: boolean;
  request: PythonSandboxRequest | null;
  onClose: () => void;
}) {
  const { openAthena } = useNavigation();
  const [code, setCode] = useState("");
  const [stdout, setStdout] = useState("");
  const [stderr, setStderr] = useState("");
  const [running, setRunning] = useState(false);
  const [runtimeState, setRuntimeState] = useState<"idle" | "loading" | "ready">("idle");
  const glass = useGlassSurface();

  useEffect(() => {
    if (open) {
      const starter = getPythonStarterSnippet(request?.factoryId);
      setCode(request?.initialCode || starter.code);
      setStdout("");
      setStderr("");
    }
  }, [open, request]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const handleRun = async () => {
    if (running) return;
    setRunning(true);
    setStdout("");
    setStderr("");
    try {
      if (!(window as any).__cwPyodide) {
        setRuntimeState("loading");
      }
      const py = await ensurePyodideLoaded();
      setRuntimeState("ready");

      const outLines: string[] = [];
      const errLines: string[] = [];
      py.setStdout({ batched: (line: string) => outLines.push(line) });
      py.setStderr({ batched: (line: string) => errLines.push(line) });
      const result = await py.runPythonAsync(code);
      if (result !== undefined && result !== null && String(result).trim() !== "") {
        outLines.push(`=> ${String(result)}`);
      }
      setStdout(outLines.join("\n") || "(finished with no stdout)");
      setStderr(errLines.join("\n"));
    } catch (err) {
      setRuntimeState("idle");
      setStderr((err as Error).message || "Python execution error.");
    } finally {
      setRunning(false);
    }
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-5 transition-colors ${
        glass.isFrosted ? "bg-black/35 backdrop-blur-[2px]" : "bg-black/75 backdrop-blur-sm"
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="In-Browser Python WASM Sandbox"
    >
      <div
        data-cw-glass={glass.isFrosted ? "on" : "off"}
        style={glass.glassStyle}
        onClick={(e) => e.stopPropagation()}
        className="cw-glass-surface flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-500/40 bg-sky-500/15 text-sky-300">
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Python Sandbox (WebAssembly)</h2>
              <p className="text-[11px] text-slate-400">
                Runs client-side via Pyodide — zero backend code execution risk
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <GlassOpacityControl
              glassOpacity={glass.glassOpacity}
              lastFrosted={glass.lastFrosted}
              isFrosted={glass.isFrosted}
              onUpdateOpacity={glass.updateGlassOpacity}
              onToggleMode={glass.toggleGlassMode}
              accent="cyan"
              ariaLabel="Python Sandbox background opacity"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Python sandbox"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Preset bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/60 px-4 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400">Examples:</span>
            {Object.entries(PYTHON_STARTER_SNIPPETS).map(([id, snip]) => (
              <button
                key={id}
                type="button"
                onClick={() => setCode(snip.code)}
                className="rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600 hover:text-white"
              >
                {id}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                openAthena({
                  factoryId: request?.factoryId,
                  topic: request?.title || "Python Experiment",
                  prompt: `Walk me through this Python code and its output:\n\n\`\`\`python\n${code}\n\`\`\`\n\nOutput:\n${stdout || stderr || "(not run yet)"}`,
                  revealAnswer: false,
                });
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ask Athena
            </button>
            <button
              type="button"
              onClick={handleRun}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/45 bg-emerald-500/20 px-4 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-50"
            >
              {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
              <span>{runtimeState === "loading" ? "Loading Pyodide..." : "Run Python"}</span>
            </button>
          </div>
        </div>

        {/* Editor & Output */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Tab") {
                e.preventDefault();
                const el = e.currentTarget;
                const start = el.selectionStart;
                const end = el.selectionEnd;
                const next = code.slice(0, start) + "    " + code.slice(end);
                setCode(next);
                window.setTimeout(() => {
                  el.selectionStart = el.selectionEnd = start + 4;
                }, 0);
              } else if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                handleRun();
              }
            }}
            spellCheck={false}
            rows={12}
            className="w-full rounded-xl border border-slate-800 bg-[#070b12] p-3.5 font-mono text-xs leading-relaxed text-slate-100 focus:border-sky-500/50 focus:outline-none"
          />

          <div className="rounded-xl border border-slate-800 bg-[#070b12] p-3 font-mono text-xs">
            <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-500">
              <span>Output</span>
              <span>{runtimeState === "ready" ? "Pyodide Ready" : "Lazy WASM"}</span>
            </div>
            {stdout && <pre className="whitespace-pre-wrap text-emerald-200">{stdout}</pre>}
            {stderr && <pre className="mt-1 whitespace-pre-wrap text-rose-300">{stderr}</pre>}
            {!stdout && !stderr && (
              <div className="text-slate-500">Click Run Python (or Ctrl+Enter) to execute safely in your browser.</div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function PythonSandboxProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState<PythonSandboxRequest | null>(null);
  const openPythonSandbox = useCallback((req?: PythonSandboxRequest) => {
    setRequest(req || null);
    setOpen(true);
  }, []);
  return (
    <PythonSandboxContext.Provider value={{ openPythonSandbox }}>
      {children}
      <PythonSandboxModal open={open} request={request} onClose={() => setOpen(false)} />
    </PythonSandboxContext.Provider>
  );
}
