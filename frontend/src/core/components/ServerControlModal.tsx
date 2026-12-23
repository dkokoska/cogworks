import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronRight, Hammer, Loader2, Power, RefreshCw, RotateCcw, Server, Terminal, X } from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../api";
import { useGlassSurface } from "../glassSurface";
import type { ServerLogsResponse, ServerStatusResponse } from "../types";
import { GlassOpacityControl } from "./GlassOpacityControl";

const ServerControlContext = createContext<{ openServerControl: () => void }>({
  openServerControl: () => {},
});

export function useServerControl() {
  return useContext(ServerControlContext);
}

function formatUptime(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const mins = Math.floor(seconds / 60);
  const rem = Math.round(seconds % 60);
  if (mins < 60) return `${mins}m ${rem}s`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m`;
}

export function ServerControlModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [status, setStatus] = useState<ServerStatusResponse | null>(null);
  const [logs, setLogs] = useState<ServerLogsResponse | null>(null);
  const [showLogs, setShowLogs] = useState(false);
  const [logTab, setLogTab] = useState<"stdout" | "stderr">("stderr");
  const [loading, setLoading] = useState(false);
  const [pendingAction, setPendingAction] = useState<"restart" | "rebuild" | "stop" | null>(null);
  const [confirmStop, setConfirmStop] = useState(false);
  const [phaseMsg, setPhaseMsg] = useState("");
  const [reconnectedNote, setReconnectedNote] = useState("");
  const [needsReload, setNeedsReload] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const pollTimerRef = useRef<number | null>(null);
  const glass = useGlassSurface();

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const loadStatusAndLogs = useCallback(async () => {
    if (IS_STANDALONE) return;
    setLoading(true);
    try {
      const [st, lg] = await Promise.all([cogworksApi.getServerStatus(), cogworksApi.getServerLogs(80)]);
      setStatus(st);
      setLogs(lg);
      if (lg.stderr.length === 0 && lg.stdout.length > 0) {
        setLogTab("stdout");
      }
      setErrorMsg("");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      setConfirmStop(false);
      setErrorMsg("");
      setReconnectedNote("");
      loadStatusAndLogs();
    } else {
      stopPolling();
    }
    return () => stopPolling();
  }, [open, loadStatusAndLogs, stopPolling]);

  if (!open) return null;

  const handleAction = async (action: "restart" | "rebuild" | "stop") => {
    if (action === "stop" && !confirmStop) {
      setConfirmStop(true);
      return;
    }
    setConfirmStop(false);
    setPendingAction(action);
    setErrorMsg("");
    setReconnectedNote("");
    setNeedsReload(false);
    stopPolling();

    try {
      const res = await cogworksApi.triggerServerAction(action);
      setPhaseMsg(res.message);

      if (action === "stop") {
        window.setTimeout(async () => {
          try {
            await cogworksApi.getHealth();
            setPhaseMsg("Server still reachable; stop requested.");
          } catch {
            setPhaseMsg(
              status?.manager_mode === "systemd"
                ? "CogWorks service stopped. Run: sudo systemctl start cogworks.service to bring it back up."
                : "CogWorks server stopped cleanly. Use manage.ps1 -Action start to bring it back up.",
            );
          } finally {
            setPendingAction(null);
          }
        }, 1600);
        return;
      }

      const prevBootId = res.previous_boot_id;
      const startedAt = Date.now();
      const timeoutMs = action === "rebuild" ? 95000 : 35000;

      pollTimerRef.current = window.setInterval(async () => {
        if (Date.now() - startedAt > timeoutMs) {
          stopPolling();
          setPendingAction(null);
          setErrorMsg("Timed out waiting for the restarted server to come back online. Check .run logs or restart manually.");
          return;
        }
        try {
          const health = await cogworksApi.getHealth();
          if (health.boot_id && health.boot_id !== prevBootId) {
            stopPolling();
            setPendingAction(null);
            setPhaseMsg("");
            setReconnectedNote(`Reconnected cleanly! New PID ${health.pid} · Boot ${health.boot_id}`);
            if (action === "rebuild") setNeedsReload(true);
            await loadStatusAndLogs();
          }
        } catch {
          // expected briefly while uvicorn restarts
        }
      }, 1200);
    } catch (err) {
      setPendingAction(null);
      setErrorMsg((err as Error).message);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-colors ${
        glass.isFrosted ? "bg-black/35 backdrop-blur-[2px]" : "bg-black/75 backdrop-blur-sm"
      }`}
      onClick={onClose}
    >
      <div
        data-cw-glass={glass.isFrosted ? "on" : "off"}
        style={glass.glassStyle}
        onClick={(e) => e.stopPropagation()}
        className="cw-glass-surface w-full max-w-2xl rounded-2xl border border-white/15 p-5 transition-[background-color,backdrop-filter] duration-200"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-300">
              <Server className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">CogWorks Server Control</h2>
              <p className="text-xs text-slate-400">Live runtime status, detached restart, frontend rebuild, and logs</p>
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
              ariaLabel="Server Control background opacity"
            />
            <button
              onClick={loadStatusAndLogs}
              disabled={loading || Boolean(pendingAction)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              onClick={onClose}
              aria-label="Close server control"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Status Grid */}
        {status && (
          <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">PID &amp; Boot</div>
              <div className="mt-1 font-mono font-bold text-white">PID {status.pid}</div>
              <div className="font-mono text-[11px] text-emerald-300">{status.boot_id}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Port &amp; Version</div>
              <div className="mt-1 font-bold text-white">:{status.port}</div>
              <div className="text-[11px] text-indigo-300">v{status.version}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Uptime</div>
              <div className="mt-1 font-bold text-white">{formatUptime(status.uptime_sec)}</div>
              <div className="text-[11px] text-slate-400">Python {status.python_version}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">LAN URL</div>
              <div className="mt-1 truncate font-mono text-[11px] font-semibold text-cyan-300" title={status.lan_url}>
                {status.lan_url}
              </div>
              <div className="text-[11px] text-slate-400">{status.platform} Host</div>
            </div>
          </div>
        )}

        {/* Action Banners */}
        {pendingAction && (
          <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-indigo-500/40 bg-indigo-950/35 px-3.5 py-2.5 text-xs text-indigo-100">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-300 shrink-0" />
            <span>{phaseMsg || `Running ${pendingAction}...`}</span>
          </div>
        )}
        {!pendingAction && phaseMsg && !reconnectedNote && (
          <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-amber-500/40 bg-amber-950/25 px-3.5 py-2.5 text-xs text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
            <span>{phaseMsg}</span>
          </div>
        )}
        {reconnectedNote && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/45 bg-emerald-950/30 px-3.5 py-2.5 text-xs text-emerald-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span className="font-semibold">{reconnectedNote}</span>
            </div>
            {needsReload && (
              <button
                onClick={() => window.location.reload()}
                className="rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Reload Page
              </button>
            )}
          </div>
        )}
        {errorMsg && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/25 px-3.5 py-2.5 text-xs text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Control Buttons */}
        <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <button
            onClick={() => handleAction("restart")}
            disabled={Boolean(pendingAction) || !status?.supports_restart}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-sky-500/45 bg-sky-500/15 px-3.5 py-2.5 text-xs font-semibold text-sky-100 transition hover:bg-sky-500/25 disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4 text-sky-300" />
            Restart Server
          </button>

          <button
            onClick={() => handleAction("rebuild")}
            disabled={Boolean(pendingAction) || !status?.supports_restart}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-500/45 bg-indigo-500/15 px-3.5 py-2.5 text-xs font-semibold text-indigo-100 transition hover:bg-indigo-500/25 disabled:opacity-50"
          >
            <Hammer className="h-4 w-4 text-indigo-300" />
            Rebuild UI &amp; Restart
          </button>

          <button
            onClick={() => handleAction("stop")}
            disabled={Boolean(pendingAction) || !status?.supports_restart || status?.supports_stop === false}
            title={
              status?.manager_mode === "systemd"
                ? "Managed by systemd — run: sudo systemctl stop cogworks.service"
                : undefined
            }
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition disabled:opacity-50 ${
              confirmStop
                ? "border-rose-400 bg-rose-500/30 text-white"
                : "border-rose-500/40 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20"
            }`}
          >
            <Power className="h-4 w-4" />
            {confirmStop ? "Click Again to Confirm Stop" : "Stop Server"}
          </button>
        </div>

        {/* Collapsible Logs */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/90">
          <button
            onClick={() => setShowLogs((prev) => !prev)}
            className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <span className="inline-flex items-center gap-2">
              {showLogs ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              <Terminal className="h-3.5 w-3.5 text-slate-400" />
              {logs?.stdout_path ? `Server Logs (${logs.stdout_path})` : "Server Logs (.run/server.log & server.err.log)"}
            </span>
            {status?.last_control_action && (
              <span className="text-[11px] font-normal text-slate-400">
                Last action: {status.last_control_action.action} ({status.last_control_action.previous_boot_id})
              </span>
            )}
          </button>

          {showLogs && logs && (
            <div className="border-t border-slate-800 p-3 space-y-2">
              <div className="flex gap-2 text-[11px]">
                <button
                  onClick={() => setLogTab("stderr")}
                  className={`rounded-md px-2.5 py-1 font-semibold ${logTab === "stderr" ? "bg-amber-500/20 text-amber-200" : "text-slate-400 hover:text-white"}`}
                >
                  stderr ({logs.stderr.length})
                </button>
                <button
                  onClick={() => setLogTab("stdout")}
                  className={`rounded-md px-2.5 py-1 font-semibold ${logTab === "stdout" ? "bg-sky-500/20 text-sky-200" : "text-slate-400 hover:text-white"}`}
                >
                  stdout ({logs.stdout.length})
                </button>
              </div>
              <pre className="max-h-48 overflow-y-auto rounded-lg border border-slate-800 bg-[#070b12] p-2.5 font-mono text-[11px] leading-relaxed text-slate-300">
                {(logTab === "stderr" ? logs.stderr : logs.stdout).length > 0
                  ? (logTab === "stderr" ? logs.stderr : logs.stdout).join("\n")
                  : `No lines recorded yet in ${logTab}.`}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ServerControlProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <ServerControlContext.Provider value={{ openServerControl: () => setOpen(true) }}>
      {children}
      <ServerControlModal open={open} onClose={() => setOpen(false)} />
    </ServerControlContext.Provider>
  );
}
