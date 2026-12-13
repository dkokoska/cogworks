import { useEffect, useRef, useState } from "react";
import { Bot, Check, Copy, Send, Sparkles, Trash2 } from "lucide-react";
import { cogworksApi } from "../api";
import type { TutorChatMessage } from "../types";
import { RichTutorText } from "./RichTutorText";

const TUTOR_PROMPTS: Record<
  string,
  {
    chips: string[];
    emptyText: string;
    placeholder: string;
    thinkingText: string;
  }
> = {
  orgo: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why does SN2 invert stereochemistry cleanly?",
      "How do I tell an ester apart from a ketone using IR & 1H NMR?",
    ],
    emptyText:
      "Ask why a mechanism favors SN2 vs E2, how ARIO explains pKa trends, or how to read IR & NMR clues. The tutor guides with hints first instead of spoilers.",
    placeholder: "Ask why a mechanism, solvent, or spectrum behaves a certain way...",
    thinkingText: "Tracing electron flow...",
  },
  quantum: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "How can a particle tunnel through a barrier higher than its energy?",
      "What does phase on the Bloch sphere change if |0> and |1> odds stay 50/50?",
    ],
    emptyText:
      "Ask about standing wave nodes, evanescent barrier tunneling, Bloch sphere rotations, or Bell entanglement. The tutor coaches with physical intuition first.",
    placeholder: "Ask about wavefunctions, tunneling, spin phase, or entanglement...",
    thinkingText: "Evaluating amplitudes & phase...",
  },
  cyber: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why does TLS 1.3 require ephemeral ECDHE for forward secrecy?",
      "How does an alg:none bug break JWT verification?",
    ],
    emptyText:
      "Ask about TLS 1.3 handshakes, JWT forging pitfalls, parameterized SQL defense, or SOC alert triage. Explore the security intuition step-by-step.",
    placeholder: "Ask about TLS 1.3, JWT signing, OWASP patches, or threat hunting...",
    thinkingText: "Tracing trust boundaries...",
  },
  ml: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why does AdamW handle narrow ravines better than vanilla SGD?",
      "When should we optimize PR-AUC instead of accuracy?",
    ],
    emptyText:
      "Ask why gradients vanish through deep layers, how Ridge/L2 tames overfitting, or why boosted trees shine on tabular data.",
    placeholder: "Ask about optimizers, backprop, bias-variance, or metrics...",
    thinkingText: "Checking gradients & generalization...",
  },
  llm: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why does attention scale dot products by 1/sqrt(d_k)?",
      "How do context length and quantization drive GPU KV-cache VRAM?",
    ],
    emptyText:
      "Ask about subword tokens, QK^T attention routing, Top-P sampling, or why KV caches grow with sequence length.",
    placeholder: "Ask about attention heads, RoPE, Top-P sampling, or VRAM...",
    thinkingText: "Inspecting attention & logits...",
  },
  agents: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why does BM25 + dense vector RRF beat vector-only search on SKU codes?",
      "How do we stop indirect prompt injections in retrieved web docs?",
    ],
    emptyText:
      "Ask about hybrid RAG retrieval, trace debugging, stopping retry loops, or calibrating reliable LLM eval judges.",
    placeholder: "Ask about hybrid RAG, agent loops, prompt injection, or evals...",
    thinkingText: "Auditing retrieval & agent traces...",
  },
  genchem: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why do two lone pairs make H₂O polar while CO₂ cancels out?",
      "Why does half-equivalence flatten pH into a strong buffer?",
    ],
    emptyText:
      "Ask about VSEPR 3D geometry, supercritical CO₂ phase diagrams, acid–base buffer plateaus, or Le Chatelier equilibrium shifts.",
    placeholder: "Ask about VSEPR shapes, triple points, buffers, or Le Chatelier...",
    thinkingText: "Balancing dipoles & equilibria...",
  },
  biochem: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "How does competitive vs non-competitive inhibition differ on Vmax and Km?",
      "Why can Caffeine cross the blood–brain barrier while Dopamine pills fail?",
    ],
    emptyText:
      "Ask about protein folding, Michaelis–Menten enzyme kinetics, codon mutations like sickle-cell, ATP coupling, or Lipinski BBB drug design.",
    placeholder: "Ask about enzymes, Km/Vmax, DNA codons, or BBB rules...",
    thinkingText: "Tracing active pockets & codons...",
  },
  culinary: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why does patting a steak dry speed up Maillard browning dramatically?",
      "How does egg-yolk lecithin stop oil and water from splitting?",
    ],
    emptyText:
      "Ask about Maillard vs caramelization, emulsion stabilization, tenderizing collagen, or why capsaicin dissolves in dairy fat instead of water.",
    placeholder: "Ask about searing heat, pH crust, emulsions, or flavor receptors...",
    thinkingText: "Analyzing pan heat & emulsions...",
  },
  cissp: {
    chips: [
      "Walk me through the ISC2 Manager Decision Ladder on a tough FIRST/BEST dilemma",
      "How do I keep Bell-LaPadula vs Biba vs Clark-Wilson straight under exam pressure?",
      "Explain why SOC 2 Type II beats Type I for SaaS vendor risk assessment",
    ],
    emptyText:
      "Debate CISSP scenarios with the AI CISO Coach! Ask why a governance or life-safety choice beats a tempting technical fix, or drill domain distinctions.",
    placeholder: "Ask about ISC2 manager mindset, SLE/ALE, Bell-LaPadula, Kerberos, or CAT traps...",
    thinkingText: "Evaluating through the ISC2 CISO lens...",
  },
  gamedesign: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why do Coyote Time and Jump Buffering make rigid controls feel much better?",
      "Why does multiplicative buff stacking break UE5 GAS boss TTK?",
    ],
    emptyText:
      "Ask about platformer feel levers, hitstop freeze frames, asymptotic armor EHP, UE5 GAS GameplayTags, or RNG pity timers.",
    placeholder: "Ask about game feel, CharacterMovement, hitstop, TTK, or pity math...",
    thinkingText: "Evaluating game feel & balance loops...",
  },
  gameeng: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "How do Dot Product FOV cones and physics raycasts team up for Stealth AI?",
      "Why does Client-Side Prediction need an unacked input buffer for Reconciliation?",
    ],
    emptyText:
      "Ask about 3D vectors & quaternions, fixed-dt physics accumulators, A* heuristics, UE5 PCG procgen, or replication & hitbox rewind.",
    placeholder: "Ask about dot/cross math, fixed dt, A*, BSP/CA procgen, or netcode...",
    thinkingText: "Stepping simulation tick & vectors...",
  },
};

const DEFAULT_TUTOR_PROMPT = {
  chips: [
    "Give me a Socratic hint without spoiling the answer",
    "Walk me through the core intuition step by step",
    "Give me a real-world analogy for this concept",
  ],
  emptyText:
    "Ask any \"why\" question about this topic. The tutor guides with targeted intuition and checks first instead of dumping a textbook wall.",
  placeholder: "Ask a why or how question about this topic...",
  thinkingText: "Thinking through first principles...",
};

export function SocraticTutorPanel({
  factoryId = "orgo",
  contextKey = "general",
  topic = "Organic Chemistry",
  contextText = "",
  pendingPrompt = "",
  onConsumedPrompt,
}: {
  factoryId?: string;
  contextKey?: string;
  topic?: string;
  contextText?: string;
  pendingPrompt?: string;
  onConsumedPrompt?: () => void;
}) {
  const [messages, setMessages] = useState<TutorChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const promptCfg = TUTOR_PROMPTS[factoryId] || DEFAULT_TUTOR_PROMPT;

  useEffect(() => {
    cogworksApi.getTutorHistory(factoryId, contextKey).then(setMessages).catch(() => {});
  }, [factoryId, contextKey]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length, busy]);

  const sendMessage = async (text: string, revealAnswer = false) => {
    const clean = text.trim();
    if (!clean || busy) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setBusy(true);
    try {
      const res = await cogworksApi.askTutor({
        factory_id: factoryId,
        context_key: contextKey,
        topic,
        context_text: contextText,
        message: clean,
        reveal_answer: revealAnswer,
      });
      setMessages((prev) => [...prev, { role: "assistant", content: res.reply, model_used: res.model_used }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Error contacting tutor: ${(err as Error).message}` },
      ]);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt) {
      setInput(pendingPrompt);
      onConsumedPrompt?.();
    }
  }, [pendingPrompt, onConsumedPrompt]);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem("cogworks_pending_coach_prompt_v1");
      if (raw) {
        const parsed = JSON.parse(raw) as { factoryId?: string; prompt?: string };
        if (parsed.factoryId === factoryId && parsed.prompt) {
          setInput(parsed.prompt);
          window.sessionStorage.removeItem("cogworks_pending_coach_prompt_v1");
        }
      }
    } catch {
      // ignore storage errors
    }
    const onCoachAsk = (ev: Event) => {
      const detail = (ev as CustomEvent<{ factoryId?: string; prompt?: string }>).detail;
      if (detail?.factoryId === factoryId && detail.prompt) {
        setInput(detail.prompt);
        try {
          window.sessionStorage.removeItem("cogworks_pending_coach_prompt_v1");
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("cogworks:ask-coach", onCoachAsk);
    return () => window.removeEventListener("cogworks:ask-coach", onCoachAsk);
  }, [factoryId]);

  const handleClear = async () => {
    await cogworksApi.clearTutorHistory(factoryId, contextKey);
    setMessages([]);
  };

  const handleCopy = async (content: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedIdx(idx);
      window.setTimeout(() => {
        setCopiedIdx((cur) => (cur === idx ? null : cur));
      }, 1500);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="flex h-full min-h-[420px] flex-col rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
            <Bot className="h-4 w-4" />
            <span>Socratic AI Tutor (Ollama Gemma 4 / Gemini)</span>
          </div>
          <div className="mt-0.5 text-xs text-slate-400">Active focus: <span className="text-slate-200">{topic}</span></div>
        </div>
        <button
          onClick={handleClear}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {promptCfg.chips.map((chip) => (
          <button
            key={chip}
            onClick={() => sendMessage(chip, false)}
            className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] text-indigo-200 hover:bg-indigo-500/20"
          >
            {chip}
          </button>
        ))}
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-5 text-center text-xs text-slate-400">
            {promptCfg.emptyText}
          </div>
        ) : (
          messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-xl px-3.5 py-2.5 ${
                m.role === "user"
                  ? "ml-8 border border-indigo-500/30 bg-indigo-500/15 text-xs leading-relaxed text-indigo-50"
                  : "mr-6 border border-slate-800 bg-slate-950/85 text-slate-200"
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                <span>{m.role === "user" ? "You" : "CogWorks Tutor"}</span>
                <div className="flex items-center gap-2">
                  {m.model_used && <span className="text-emerald-400">{m.model_used}</span>}
                  {m.role === "assistant" && (
                    <button
                      onClick={() => handleCopy(m.content, idx)}
                      title="Copy reply"
                      className="inline-flex items-center gap-1 rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium normal-case text-slate-400 hover:border-slate-700 hover:text-white"
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          <span className="text-emerald-300">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
              {m.role === "assistant" ? (
                <RichTutorText content={m.content} conceptFactoryId={factoryId} />
              ) : (
                <div className="whitespace-pre-wrap">{m.content}</div>
              )}
            </div>
          ))
        )}
        {busy && <div className="text-xs text-indigo-300">{promptCfg.thinkingText}</div>}
        <div ref={endRef} />
      </div>

      <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-800 pt-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage(input, false);
            }
          }}
          placeholder={promptCfg.placeholder}
          className="min-w-[200px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
        />
        <button
          onClick={() => sendMessage(input, false)}
          disabled={busy || !input.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-400 disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          Hint
        </button>
        <button
          onClick={() => sendMessage(input || `Explain ${topic} completely step-by-step.`, true)}
          disabled={busy}
          className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Full Explain
        </button>
      </div>
    </div>
  );
}
