import { useEffect, useState } from "react";
import { ArrowRight, Check, Clock, Layers, Loader2, MessageSquareQuote } from "lucide-react";
import { cogworksApi } from "../api";
import { handoffToFeynman, type LaunchFactoryFn } from "../thinkingHandoffs";

export function formatElapsedClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function ExamPaceTimer({
  questionKey,
  targetSeconds = 90,
  paused = false,
  tone = "amber",
}: {
  questionKey: string | number;
  targetSeconds?: number;
  paused?: boolean;
  tone?: "amber" | "teal" | "rose" | "orange";
}) {
  const [enabled, setEnabled] = useState(true);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    setElapsed(0);
  }, [questionKey]);

  useEffect(() => {
    if (!enabled || paused) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [enabled, paused, questionKey]);

  const overPace = elapsed > targetSeconds;
  const activeBorder =
    tone === "rose"
      ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
      : tone === "teal"
      ? "border-teal-500/40 bg-teal-500/10 text-teal-200"
      : "border-amber-500/40 bg-amber-500/10 text-amber-200";

  return (
    <div className="inline-flex items-center gap-1.5" data-exam-pace-timer="true">
      <button
        type="button"
        onClick={() => setEnabled((v) => !v)}
        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
          enabled
            ? activeBorder
            : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
        }`}
      >
        <Clock className="h-3 w-3" />
        <span>Pace: {enabled ? "ON" : "OFF"}</span>
      </button>
      {enabled && (
        <span
          className={`rounded-lg border px-2 py-1 font-mono text-[11px] font-bold ${
            overPace
              ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
              : "border-slate-800 bg-slate-950 text-slate-300"
          }`}
        >
          {formatElapsedClock(elapsed)} / {formatElapsedClock(targetSeconds)}
        </span>
      )}
    </div>
  );
}

export function ExamReviewBridges({
  questionId,
  conceptTitle,
  frontPrompt,
  backExplanation,
  hint,
  targetFactoryId,
  unitId,
  practiceTab = "drills",
  launchFactory,
}: {
  questionId: string | number;
  conceptTitle: string;
  frontPrompt: string;
  backExplanation: string;
  hint: string;
  targetFactoryId: string;
  unitId: string;
  practiceTab?: string;
  launchFactory: LaunchFactoryFn;
}) {
  const [minting, setMinting] = useState(false);
  const [mintedKey, setMintedKey] = useState<string | number | null>(null);
  const [mintError, setMintError] = useState("");

  useEffect(() => {
    setMintError("");
  }, [questionId]);

  const alreadyMinted = mintedKey === questionId;

  const handleMint = async () => {
    if (minting || alreadyMinted) return;
    setMinting(true);
    setMintError("");
    try {
      await cogworksApi.createSrsCard({
        factory_id: targetFactoryId,
        unit_id: unitId,
        topic: conceptTitle.slice(0, 150),
        front: frontPrompt.slice(0, 400),
        back: backExplanation.slice(0, 850),
        hint: hint.slice(0, 240),
        formula_or_smiles: "",
      });
      setMintedKey(questionId);
    } catch (err) {
      setMintError((err as Error).message || "Could not mint card");
    } finally {
      setMinting(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5" data-exam-review-bridges="true">
      <button
        type="button"
        data-exam-feynman-btn="true"
        onClick={() => handoffToFeynman(conceptTitle, targetFactoryId, launchFactory)}
        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
      >
        <MessageSquareQuote className="h-3 w-3" />
        <span>Teach Back in Feynman</span>
      </button>

      {!alreadyMinted ? (
        <button
          type="button"
          disabled={minting}
          data-exam-mint-srs-btn="true"
          onClick={handleMint}
          className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-60"
        >
          {minting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Layers className="h-3 w-3" />}
          <span>Mint Missed Q to SM-2</span>
        </button>
      ) : (
        <button
          type="button"
          data-exam-practice-srs-btn="true"
          onClick={() => launchFactory(targetFactoryId, false, practiceTab)}
          className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-100 hover:bg-emerald-500/30"
        >
          <Check className="h-3 w-3" />
          <span>Minted · Practice</span>
          <ArrowRight className="h-3 w-3" />
        </button>
      )}

      {mintError && <span className="text-[11px] text-rose-300">{mintError}</span>}
    </div>
  );
}
