import { useEffect, useState } from "react";
import { ExternalLink, KeyRound, Server, Sparkles } from "lucide-react";
import { IS_STANDALONE } from "../api";
import { useNavigation } from "../navigation";
import { BYOK_KEY_CHANGE_EVENT, hasByokGeminiKey } from "../../standalone/standaloneCapabilities";

export function useHasByokKey(): boolean {
  const [hasKey, setHasKey] = useState<boolean>(() => !IS_STANDALONE || hasByokGeminiKey());

  useEffect(() => {
    if (!IS_STANDALONE) return;
    const sync = () => setHasKey(hasByokGeminiKey());
    sync();
    window.addEventListener(BYOK_KEY_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(BYOK_KEY_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return !IS_STANDALONE || hasKey;
}

export function ByokUnlockCard({
  featureLabel = "Live AI",
  compact = false,
}: {
  featureLabel?: string;
  compact?: boolean;
}) {
  const { openAiSettings, openAboutSelfHost } = useNavigation();

  return (
    <div
      className={`rounded-2xl border border-cyan-500/30 bg-slate-950/75 text-left ${
        compact ? "p-3 space-y-2" : "p-4 space-y-3"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cyan-500/35 bg-cyan-500/15 text-cyan-300">
          <Sparkles className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-semibold text-white">
            Unlock {featureLabel} in this browser
          </p>
          <p className="text-[11px] leading-relaxed text-slate-300">
            Paste a free Google AI Studio Gemini key — stored{" "}
            <strong className="font-semibold text-cyan-200">only in this browser</strong>{" "}
            and sent directly to Google, never to CogWorks. Or self-host on GitHub with Local Ollama for 100% zero-cloud AI.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={openAiSettings}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-cyan-500/45 bg-cyan-500/18 px-3 py-1.5 text-[11px] font-semibold text-cyan-100 transition hover:bg-cyan-500/28 touch-manipulation"
        >
          <KeyRound className="h-3.5 w-3.5 text-cyan-300" />
          <span>Add Free Gemini Key</span>
        </button>
        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-700 bg-slate-900/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-slate-500 hover:text-white touch-manipulation"
        >
          <span>Get Free Key</span>
          <ExternalLink className="h-3 w-3 text-slate-400" />
        </a>
        <button
          type="button"
          onClick={openAboutSelfHost}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-slate-500 hover:text-white touch-manipulation"
        >
          <Server className="h-3.5 w-3.5 text-emerald-400" />
          <span>Self-Host (Zero Cloud)</span>
        </button>
      </div>
    </div>
  );
}
