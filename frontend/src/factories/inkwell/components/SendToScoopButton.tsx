import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Loader2, Newspaper } from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../../../core/api";
import { useNavigation } from "../../../core/navigation";
import type { ScoopIssue } from "../../../core/types";

export const SCOOP_FOCUS_STORAGE_KEY = "cogworks_scoop_focus";

export function SendToScoopButton({
  submissionId,
  compact = false,
}: {
  submissionId: number;
  compact?: boolean;
}) {
  const { launchFactory } = useNavigation();
  const [open, setOpen] = useState(false);
  const [issues, setIssues] = useState<ScoopIssue[]>([]);
  const [issueId, setIssueId] = useState<number>(0);
  const [slot, setSlot] = useState<"lead" | "feature" | "column" | "brief">("feature");
  const [cleanHeaders, setCleanHeaders] = useState(true);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentTarget, setSentTarget] = useState<{
    issueId: number;
    storyId: number | null;
    masthead: string;
  } | null>(null);
  const [error, setError] = useState("");
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  if (IS_STANDALONE) return null;

  const handleToggle = async () => {
    const next = !open;
    setOpen(next);
    setError("");
    if (next) {
      setSentTarget(null);
      setLoading(true);
      try {
        const res = await cogworksApi.listScoopIssues();
        const list = res.issues || [];
        setIssues(list);
        setIssueId((prev) =>
          prev && list.some((iss) => iss.id === prev) ? prev : list[0]?.id || 0
        );
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handlePublish = async () => {
    if (!issueId) return;
    setSending(true);
    setError("");
    try {
      const updated = await cogworksApi.importScoopFromInkwell(issueId, {
        submission_ids: [submissionId],
        slot,
        clean_headers: cleanHeaders,
      });
      const added = updated.stories[updated.stories.length - 1];
      setSentTarget({
        issueId: updated.id,
        storyId: added?.id ?? null,
        masthead: updated.masthead,
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  const handleOpenInScoop = () => {
    if (sentTarget) {
      try {
        window.sessionStorage.setItem(
          SCOOP_FOCUS_STORAGE_KEY,
          JSON.stringify({ issueId: sentTarget.issueId, storyId: sentTarget.storyId })
        );
      } catch {
        // ignore storage restrictions
      }
    }
    setOpen(false);
    launchFactory("scoop", false, "newsroom");
  };

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        type="button"
        data-inkwell-send-scoop={submissionId}
        onClick={handleToggle}
        className={
          compact
            ? "inline-flex items-center gap-1 rounded border border-amber-500/45 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
            : "inline-flex items-center gap-1 rounded-lg border border-amber-500/45 bg-amber-500/15 px-2.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
        }
      >
        <Newspaper className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />
        <span>{compact ? "Scoop" : "Send to Scoop"}</span>
      </button>

      {open && (
        <div
          data-send-scoop-popover="true"
          className="absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-amber-500/40 bg-[#0c1220] p-3.5 text-xs shadow-2xl space-y-2.5"
        >
          <div className="font-bold text-amber-300">Send Essay to Scoop Edition</div>

          {loading ? (
            <div className="flex items-center gap-2 py-2 text-slate-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Loading editions...</span>
            </div>
          ) : issues.length === 0 ? (
            <div className="space-y-2 text-[11px] text-slate-300">
              <p>No Scoop editions found yet. Open Scoop to initialize your inaugural issue.</p>
              <button
                type="button"
                onClick={handleOpenInScoop}
                className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 font-bold text-slate-950 hover:bg-amber-300"
              >
                <span>Open Scoop Studio</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <>
              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">Target Edition</span>
                <select
                  value={issueId || ""}
                  onChange={(e) => {
                    setIssueId(Number(e.target.value));
                    setSentTarget(null);
                  }}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                >
                  {issues.map((iss) => (
                    <option key={iss.id} value={iss.id}>
                      {iss.masthead} — {iss.issue_label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">Story Slot</span>
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                >
                  <option value="feature">Feature</option>
                  <option value="lead">Lead / Cover Story</option>
                  <option value="column">Column</option>
                  <option value="brief">Brief</option>
                </select>
              </label>

              <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cleanHeaders}
                  onChange={(e) => setCleanHeaders(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-950 text-amber-400"
                />
                <span>Auto-clean classroom headers &amp; N/A bylines</span>
              </label>

              {error && <div className="text-[11px] text-rose-300">{error}</div>}

              {sentTarget ? (
                <div className="space-y-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-2">
                  <div className="flex items-center gap-1.5 font-semibold text-emerald-300">
                    <Check className="h-3.5 w-3.5" />
                    <span>Added to {sentTarget.masthead}</span>
                  </div>
                  <button
                    type="button"
                    data-inkwell-open-scoop="true"
                    onClick={handleOpenInScoop}
                    className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 font-bold text-slate-950 hover:bg-amber-300"
                  >
                    <span>Open in Scoop</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  data-inkwell-publish-scoop="true"
                  disabled={!issueId || sending}
                  onClick={handlePublish}
                  className="w-full rounded-xl bg-amber-400 px-3 py-1.5 font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-45"
                >
                  {sending ? "Sending..." : "Publish to Edition"}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
