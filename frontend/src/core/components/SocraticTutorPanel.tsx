import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bookmark,
  BookmarkPlus,
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FolderOpen,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  Pencil,
  PenTool,
  PlusCircle,
  Search,
  Send,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../api";
import { ByokUnlockCard, useHasByokKey } from "./ByokUnlockCard";
import {
  buildAthenaNoteHeading,
  buildAthenaTranscriptForCodex,
  type CodexNoteTarget,
} from "../athenaDrawer";
import { useNavigation } from "../navigation";
import type { SavedTutorDiscussion, TutorChatMessage, TutorCitation } from "../types";
import { useChalkboard } from "./ChalkboardModal";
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
  religion: {
    chips: [
      "Steelman the Evidential Problem of Evil vs Skeptical Theism & Soul-Making",
      "Compare Stoicism, Secular Humanism & Effective Altruism on moral scope",
      "How did Axial Age urbanization shift gods from local contracts to universal ethics?",
    ],
    emptyText:
      "Debate comparative theology, the Euthyphro dilemma, Axial Age transformations, and secular ethics from a rational, technical perspective.",
    placeholder: "Ask about comparative traditions, philosophy of religion, or EA/Stoic ethics...",
    thinkingText: "Testing theses & counterarguments...",
  },
  philosophy: {
    chips: [
      "Audit my intuition split between Trolley Switch and Harvest Transplant",
      "Connect Derek Parfit's Relation R directly to Nāgārjuna's Emptiness (Śūnyatā)",
      "Can Searle's Chinese Room rule out understanding in grounded Frontier AI?",
    ],
    emptyText:
      "Debate epistemology (Gettier, Quine, Nyāya), metaphysics (personal identity, free will), normative ethics, Rawls/Nozick/Sen justice, and AI consciousness.",
    placeholder: "Ask about Kant, Zhuangzi, Nāgārjuna, Rawls, Mary's Room, or Compatibilism...",
    thinkingText: "Testing premises & counterexamples...",
  },
  em: {
    chips: [
      "Why can Electric Field E = 0 halfway between like charges while Voltage V stays high?",
      "Explain why Faraday AC voltage peaks when magnetic flux Φ crosses ZERO",
      "How do glass fiber cables hit 100% TIR while lens coatings cancel glare to ~0%?",
    ],
    emptyText:
      "Ask about Coulomb vectors, Gauss's Law, Faraday cages, RC/RLC impedance resonance, Maxwell displacement current, lenses, or wave optics.",
    placeholder: "Ask about Gauss, RC/RLC, Faraday EMF, Maxwell's equations, or Snell TIR...",
    thinkingText: "Checking field lines & flux gradients...",
  },
  relativity: {
    chips: [
      "Why does ONLY the rocket twin return younger if velocity looks symmetric?",
      "Walk through why GPS needs −7.2 μs/d SR AND +45.9 μs/d GR clock fixes daily",
      "If quarks inside a proton weigh ~9 MeV, why does a proton weigh 938 MeV?",
    ],
    emptyText:
      "Explore Special & General Relativity, Minkowski light cones, GPS clock drift, gravitational lensing, Fe-56 fusion/fission, and the Standard Model.",
    placeholder: "Ask about Minkowski cones, Twin Paradox, GPS drift, Fe-56, or quarks/gluons...",
    thinkingText: "Evaluating invariants across frames...",
  },
  physiology: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why does halving arteriole radius spike vascular resistance 16x via Poiseuille?",
      "How does the Bohr right shift help working muscle without starving lung loading?",
    ],
    emptyText:
      "Ask about LV PV loops, Poiseuille r⁴ flow, Hemoglobin Bohr shifts, Loop of Henle countercurrent gradients, Winter's ABG rules, or MHC I/II immunity.",
    placeholder: "Ask about PV loops, Bohr O₂ shift, Winter's ABG, insulin/glucagon, or immunity...",
    thinkingText: "Tracing physiological feedback loops...",
  },
  neuro: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why does severe hyperkalemia paralyze action potentials instead of hyper-spiking?",
      "Explain why NMDA requires BOTH glutamate and postsynaptic depolarization to trigger LTP",
    ],
    emptyText:
      "Ask about Nernst/GHK resting voltage, Hodgkin-Huxley m/h/n gates, TTX vs TEA toxins, NMDA LTP, retinal lateral inhibition, or Patient H.M. memory.",
    placeholder: "Ask about Hodgkin-Huxley, TTX, hyperkalemia, NMDA LTP, or brain lesions...",
    thinkingText: "Integrating ion conductances & circuits...",
  },
  diffeq: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why does an SIR epidemic peak before susceptible S(t) hits zero?",
      "Why is chaos strictly impossible in a smooth 2D continuous ODE plane?",
    ],
    emptyText:
      "Ask about Trace-Determinant eigenvalues, SIR Herd Immunity 1 − 1/R₀, Lotka-Volterra pesticide paradoxes, hysteresis cliffs, or Lorenz 3D chaos.",
    placeholder: "Ask about phase portraits, eigenvalues, SIR R₀, bifurcations, or Lorenz chaos...",
    thinkingText: "Tracing phase-space eigenvalues & attractors...",
  },
  infotheory: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why do LLMs minimize Forward Cross-Entropy H(P, Q) and how does Perplexity 2^H work?",
      "How does Hamming (7,4) use just 3 parity bits to repair any 1-bit wire flip?",
    ],
    emptyText:
      "Ask about Shannon Entropy H(X), Kraft-McMillan prefix trees, Forward vs Reverse KL divergence, Channel Capacity, Birthday scaling, or Fermat modular inverses.",
    placeholder: "Ask about H(X), Huffman codes, KL asymmetry, Perplexity, or Hamming ECC...",
    thinkingText: "Measuring bits, divergences & syndromes...",
  },
  comporg: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why does static CMOS use parallel PMOS and series NMOS for NAND gates?",
      "Why does Load-Use force 1 stall cycle even with full EX→EX forwarding enabled?",
    ],
    emptyText:
      "Ask about CMOS dynamic power αCV²f, NAND universality, two's complement signed overflow (c3 ⊕ c4), pipeline hazards, CPU caches, or Amdahl's Law.",
    placeholder: "Ask about CMOS FETs, ALU overflow flags, RISC pipeline hazards, or caches...",
    thinkingText: "Tracing datapaths, carries & bypasses...",
  },
  earthlife: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why does |2Ns| < 1 allow Wright–Fisher genetic drift to overpower natural selection?",
      "Why does doubling atmospheric CO₂ add roughly +3.7 W/m² and amplify into ~3°C ECS?",
    ],
    emptyText:
      "Ask about Hardy–Weinberg equilibria, Wright–Fisher drift, Hawk–Dove ESS, Yellowstone trophic cascades, Stefan–Boltzmann planetary balance, or Snowball Earth.",
    placeholder: "Ask about PopGen drift, Hawk–Dove V/C, trophic cascades, or climate EBM...",
    thinkingText: "Balancing alleles, food webs & planetary flux...",
  },
  lawhist: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why does Arrow's Impossibility Theorem forbid any ranked rule from beating every fairness axiom?",
      "Why do real-world transaction costs reverse Coase Theorem invariance?",
    ],
    emptyText:
      "Ask about Rule of Law vs Rule by Law, Madisonian veto players, Condorcet voting cycles, Coase bargaining friction, Ostrom's commons, or Inclusive vs Extractive history.",
    placeholder: "Ask about Arrow cycles, Judicial Review, Coase friction, or institutions...",
    thinkingText: "Checking veto gates, ballots & incentives...",
  },
  lingart: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why do F1 and F2 formants uniquely locate /i/, /u/, and /ɑ/ inside acoustic space?",
      "How did Gothic Pointed Arches and Flying Buttresses solve stone's tensile weakness?",
    ],
    emptyText:
      "Ask about IPA vowel acoustics, Grimm's Law cognates, hierarchical constituency trees, Gricean implicature, linear perspective, or Roman vs Gothic arch thrust.",
    placeholder: "Ask about F1/F2 vowels, Grimm's Law, syntax trees, or Gothic thrust...",
    thinkingText: "Analyzing formants, trees & compression paths...",
  },
  mcat: {
    chips: [
      "How do I quickly compute net charge & pI of a peptide sequence like DEKRH at pH 7.4?",
      "Explain the exact Lineweaver-Burk visual distinction between Uncompetitive and Noncompetitive inhibitors",
      "Walk me through eliminating extreme and out-of-scope traps on AAMC CARS Beyond-Text questions",
    ],
    emptyText:
      "Ask about AAMC passage dissection, CARS trap elimination, Henderson-Hasselbalch buffers, amino acid pI, Poiseuille r⁴ hemodynamics, or PSBB study design.",
    placeholder: "Ask about CPBS, CARS traps, BBLS enzymes, or PSBB psych/soc theories...",
    thinkingText: "Analyzing AAMC stem & distractors...",
  },
  quantfin: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why can GAAP Net Income stay positive while Operating Cash Flow turns negative?",
      "Why does higher stock volatility raise BOTH Call and Put Black–Scholes values?",
    ],
    emptyText:
      "Ask about 3-Statement FCF bridges, WACC vs Terminal Value, Enterprise-to-Equity math, Option Greeks, or Markowitz covariance diversification.",
    placeholder: "Ask about DCF, WACC, Delta/Vega, Put–Call Parity, or Sharpe...",
    thinkingText: "Checking cash bridges & convexity...",
  },
  matfluid: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why does structural steel bend plastically at 450 MPa instead of holding atomic lattice strength?",
      "Why does pulling above critical Angle of Attack stall a jet even at 300 knots?",
    ],
    emptyText:
      "Ask about dislocation work hardening, Griffith fracture toughness, CFRP anisotropy, Reynolds boundary layers, airfoil stall, or Brayton/Carnot turbines.",
    placeholder: "Ask about Stress–Strain, Reynolds number, stall, or Carnot efficiency...",
    thinkingText: "Solving continuum stress & flow...",
  },
  distsys: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "How does Raft fencing stop a paused zombie Leader from corrupting newer committed logs?",
      "Why does Load Shedding at 85% save total goodput instead of letting M/M/1 queues grow?",
    ],
    emptyText:
      "Ask about CAP vs PACELC, Raft term quorums, Consistent Hash vnodes, Little's Law queueing knees, tail-at-scale fanout, or Sagas/Outboxes.",
    placeholder: "Ask about Raft, vnodes, Little's Law, p99 tail, or Sagas...",
    thinkingText: "Tracing quorums, rings & queues...",
  },
  lsat: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Explain the exact difference between Necessary and Sufficient Assumptions on the LSAT",
      "Why is 'If A then B; B therefore A' a Mistaken Reversal fallacy?",
    ],
    emptyText:
      "Ask about conditional arrow triggers (Only if, Unless), De Morgan contrapositives, Necessary Assumption Negation Tests, Quantifier overlaps, or Comparative RC tone traps.",
    placeholder: "Ask about Unless triggers, Negation Tests, Flaws, or Comparative RC...",
    thinkingText: "Checking conditionals, gaps & traps...",
  },
  finlit: {
    chips: [
      "Give me a Socratic hint without spoiling the answer",
      "Why can a stock at 6× Forward P/E turn out to be a dangerous Value Trap?",
      "How do open-market Form 4 cluster buys differ from Rule 10b5-1 insider sales?",
    ],
    emptyText:
      "Ask about PEG & ROIC vs WACC, EV/EBITDA, multi-factor Quality/Momentum screens, OHLCV support/resistance, Form 4 filings, or stop-based position sizing.",
    placeholder: "Ask about ROIC, Value Traps, Form 4 filings, S/R levels, or sizing...",
    thinkingText: "Auditing multiples, tape & risk sizing...",
  },
  scoop: {
    chips: [
      "Tighten my cover headline, deck & pull quote for punchier print impact",
      "Audit the pacing, section order & variety across this edition",
      "Suggest 3 fresh story angles or follow-ups for our next issue",
      "Copy-edit my active draft for sharper verbs and cleaner transitions",
    ],
    emptyText:
      "Work with your Managing Editor on story angles, headline & deck punch, issue pacing, transitions, and copy-editing — grounded in your active Scoop edition.",
    placeholder: "Ask your Managing Editor about headlines, pacing, story angles, or copy edits...",
    thinkingText: "Reviewing proofs & copy...",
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

function formatShortDate(iso?: string | null): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

function downloadDiscussionMarkdown(
  title: string,
  factoryLabel: string,
  topic: string,
  messages: TutorChatMessage[],
  savedAt?: string | null
) {
  const safeSlug = (title || topic || factoryLabel || "discussion")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "discussion";
  const header = [
    `# ${title || `${factoryLabel} Discussion`}`,
    "",
    `- **Factory:** ${factoryLabel}`,
    `- **Topic:** ${topic || "General"}`,
    `- **Saved:** ${savedAt || new Date().toISOString()}`,
    `- **Messages:** ${messages.length}`,
    "",
    "---",
    "",
  ].join("\n");
  const body = messages
    .map((m) => {
      const speaker = m.role === "user" ? "### You" : `### Athena${m.model_used ? ` (${m.model_used})` : ""}`;
      return `${speaker}\n\n${m.content.trim()}`;
    })
    .join("\n\n---\n\n");
  const blob = new Blob([`${header}${body}\n`], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `cogworks-athena-${factoryLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${safeSlug}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function SocraticTutorPanel({
  factoryId = "orgo",
  contextKey = "general",
  topic = "Organic Chemistry",
  contextText = "",
  pendingPrompt = "",
  onConsumedPrompt,
  customChips,
  customEmptyText,
  customPlaceholder,
  defaultRevealAnswer = false,
  compact = false,
  headerTitle,
  codexTarget,
}: {
  factoryId?: string;
  contextKey?: string;
  topic?: string;
  contextText?: string;
  pendingPrompt?: string;
  onConsumedPrompt?: () => void;
  customChips?: string[];
  customEmptyText?: string;
  customPlaceholder?: string;
  defaultRevealAnswer?: boolean;
  compact?: boolean;
  headerTitle?: string;
  codexTarget?: CodexNoteTarget | null;
}) {
  const [messages, setMessages] = useState<TutorChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [savedList, setSavedList] = useState<SavedTutorDiscussion[]>([]);
  const [factorySavedCount, setFactorySavedCount] = useState(0);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [savedScope, setSavedScope] = useState<"factory" | "all">("factory");
  const [savedQuery, setSavedQuery] = useState("");
  const [expandedSavedId, setExpandedSavedId] = useState<number | null>(null);
  const [activeSavedId, setActiveSavedId] = useState<number | null>(null);
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [saveTitle, setSaveTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [addingReplyIdx, setAddingReplyIdx] = useState<number | null>(null);
  const [addedReplyIdxs, setAddedReplyIdxs] = useState<Record<number, boolean>>({});
  const [growingUnit, setGrowingUnit] = useState(false);
  const [useLibrarySearch, setUseLibrarySearch] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const recognitionRef = useRef<any>(null);
  const { launchFactory } = useNavigation();
  const { openChalkboard } = useChalkboard();
  const hasByokKey = useHasByokKey();
  const byokLocked = IS_STANDALONE && !hasByokKey;
  const endRef = useRef<HTMLDivElement | null>(null);

  const hasSpeechRecognition =
    typeof window !== "undefined" &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop?.();
      } catch {
        // ignore
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleVoiceInput = () => {
    if (!hasSpeechRecognition) return;
    if (listening) {
      try {
        recognitionRef.current?.stop?.();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (event: any) => {
      const transcript = Array.from(event.results || [])
        .map((r: any) => r[0]?.transcript || "")
        .join(" ")
        .trim();
      if (transcript) setInput(transcript);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  };

  const toggleSpeakReply = (idx: number, content: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speakingIdx === idx) {
      window.speechSynthesis.cancel();
      setSpeakingIdx(null);
      return;
    }
    window.speechSynthesis.cancel();
    const clean = (content || "").replace(/[*_`#>\[\]]/g, " ").replace(/\s+/g, " ").trim();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.onend = () => setSpeakingIdx((cur) => (cur === idx ? null : cur));
    utter.onerror = () => setSpeakingIdx((cur) => (cur === idx ? null : cur));
    setSpeakingIdx(idx);
    window.speechSynthesis.speak(utter);
  };

  const promptCfg = TUTOR_PROMPTS[factoryId] || DEFAULT_TUTOR_PROMPT;
  const activeChips = customChips && customChips.length > 0 ? customChips : promptCfg.chips;
  const activeEmptyText = customEmptyText || promptCfg.emptyText;
  const activePlaceholder = customPlaceholder || promptCfg.placeholder;
  const activeHeaderTitle = headerTitle || "Athena · Socratic Coach (Ollama Gemma 4 / Gemini)";

  const flashNotice = useCallback((msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((cur) => (cur === msg ? null : cur));
    }, 2400);
  }, []);

  const refreshSavedDiscussions = useCallback(async () => {
    try {
      const [scoped, factoryOnly] = await Promise.all([
        cogworksApi.listSavedTutorDiscussions(savedScope === "factory" ? factoryId : undefined, savedQuery),
        savedScope === "factory" && !savedQuery.trim()
          ? Promise.resolve(null)
          : cogworksApi.listSavedTutorDiscussions(factoryId),
      ]);
      setSavedList(scoped);
      setFactorySavedCount((factoryOnly ?? scoped).length);
    } catch {
      // ignore fetch errors silently on initial mount
    }
  }, [factoryId, savedScope, savedQuery]);

  useEffect(() => {
    setActiveSavedId(null);
    setShowSaveForm(false);
    setAddedReplyIdxs({});
    cogworksApi.getTutorHistory(factoryId, contextKey).then(setMessages).catch(() => {});
  }, [factoryId, contextKey, codexTarget?.chapterId]);

  useEffect(() => {
    refreshSavedDiscussions();
  }, [refreshSavedDiscussions]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length, busy]);

  const sendMessage = async (text: string, revealAnswer = false) => {
    const clean = text.trim();
    if (!clean || busy || byokLocked) return;
    setInput("");
    const placeholderIdx = messages.length + 1;
    setMessages((prev) => [
      ...prev,
      { role: "user", content: clean },
      { role: "assistant", content: "", model_used: "" },
    ]);
    setBusy(true);
    try {
      await cogworksApi.askTutorStream(
        {
          factory_id: factoryId,
          context_key: contextKey,
          topic,
          context_text: contextText,
          message: clean,
          reveal_answer: revealAnswer,
          use_library_search: useLibrarySearch,
        },
        {
          onMeta: (meta) => {
            setMessages((prev) =>
              prev.map((m, i) =>
                i === placeholderIdx
                  ? { ...m, model_used: meta.model_used, citations: meta.citations }
                  : m
              )
            );
          },
          onDelta: (delta) => {
            setMessages((prev) =>
              prev.map((m, i) =>
                i === placeholderIdx ? { ...m, content: (m.content || "") + delta } : m
              )
            );
          },
          onDone: (done) => {
            setMessages((prev) =>
              prev.map((m, i) =>
                i === placeholderIdx
                  ? {
                      ...m,
                      content: done.reply,
                      model_used: done.model_used,
                      citations: done.citations,
                    }
                  : m
              )
            );
          },
        }
      );
    } catch {
      try {
        const res = await cogworksApi.askTutor({
          factory_id: factoryId,
          context_key: contextKey,
          topic,
          context_text: contextText,
          message: clean,
          reveal_answer: revealAnswer,
          use_library_search: useLibrarySearch,
        });
        setMessages((prev) =>
          prev.map((m, i) =>
            i === placeholderIdx
              ? { ...m, content: res.reply, model_used: res.model_used, citations: res.citations }
              : m
          )
        );
      } catch (err) {
        setMessages((prev) =>
          prev.map((m, i) =>
            i === placeholderIdx
              ? { ...m, content: `Error contacting tutor: ${(err as Error).message}` }
              : m
          )
        );
      }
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
    setActiveSavedId(null);
    setAddedReplyIdxs({});
  };

  const suggestSaveTitle = () => {
    const firstUser = messages.find((m) => m.role === "user")?.content.replace(/\s+/g, " ").trim() || "";
    if (firstUser) {
      return firstUser.length > 68 ? `${firstUser.slice(0, 65)}...` : firstUser;
    }
    return topic || `${factoryId} discussion`;
  };

  const handleOpenSaveForm = () => {
    if (messages.length === 0) return;
    if (!showSaveForm) {
      const existing = activeSavedId ? savedList.find((d) => d.id === activeSavedId) : null;
      setSaveTitle(existing?.title || suggestSaveTitle());
    }
    setShowSaveForm((prev) => !prev);
  };

  const handleSaveDiscussion = async (updateExisting: boolean) => {
    if (messages.length === 0 || saving) return;
    setSaving(true);
    try {
      const saved = await cogworksApi.saveTutorDiscussion({
        factory_id: factoryId,
        context_key: contextKey,
        title: saveTitle.trim() || suggestSaveTitle(),
        topic,
        messages,
        discussion_id: updateExisting && activeSavedId ? activeSavedId : null,
      });
      setActiveSavedId(saved.id);
      setShowSaveForm(false);
      await refreshSavedDiscussions();
      flashNotice(updateExisting ? "Updated saved discussion" : "Saved discussion");
    } catch (err) {
      flashNotice((err as Error).message || "Could not save discussion");
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreSaved = async (item: SavedTutorDiscussion) => {
    try {
      const res = await cogworksApi.restoreSavedTutorDiscussion(item.id, {
        factory_id: factoryId,
        context_key: contextKey,
      });
      setMessages(res.messages || item.messages);
      setActiveSavedId(item.id);
      setShowSavedDrawer(false);
      flashNotice("Loaded discussion into chat");
    } catch (err) {
      flashNotice((err as Error).message || "Could not load discussion");
    }
  };

  const handleCommitRename = async (discussionId: number) => {
    const clean = editingTitle.trim();
    if (!clean) return;
    try {
      await cogworksApi.renameSavedTutorDiscussion(discussionId, clean);
      setEditingId(null);
      setEditingTitle("");
      await refreshSavedDiscussions();
      flashNotice("Renamed discussion");
    } catch (err) {
      flashNotice((err as Error).message || "Rename failed");
    }
  };

  const handleDeleteSaved = async (discussionId: number) => {
    try {
      await cogworksApi.deleteSavedTutorDiscussion(discussionId);
      if (activeSavedId === discussionId) setActiveSavedId(null);
      if (expandedSavedId === discussionId) setExpandedSavedId(null);
      await refreshSavedDiscussions();
      flashNotice("Deleted saved discussion");
    } catch (err) {
      flashNotice((err as Error).message || "Delete failed");
    }
  };

  const handleExportActive = () => {
    if (messages.length === 0) return;
    const activeDoc = activeSavedId ? savedList.find((d) => d.id === activeSavedId) : null;
    downloadDiscussionMarkdown(activeDoc?.title || suggestSaveTitle(), factoryId, topic, messages);
    flashNotice("Exported Markdown");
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

  const handleAddReplyToUnit = async (msgIdx: number, content: string) => {
    if (!codexTarget || addingReplyIdx !== null || !content.trim()) return;
    setAddingReplyIdx(msgIdx);
    try {
      let userQuestion: string | undefined;
      for (let i = msgIdx - 1; i >= 0; i--) {
        if (messages[i]?.role === "user") {
          userQuestion = messages[i].content;
          break;
        }
      }
      const heading = buildAthenaNoteHeading({
        topic,
        userQuestion,
        chapterTitle: codexTarget.chapterTitle,
      });
      await cogworksApi.distillCodexMaterial({
        factory_id: factoryId,
        chapter_id: codexTarget.chapterId,
        chapter_title: codexTarget.chapterTitle,
        source_text: content.trim(),
        custom_heading: heading,
        save_raw: true,
      });
      window.dispatchEvent(
        new CustomEvent("cogworks:codex-notes-refresh", {
          detail: { factoryId, chapterId: codexTarget.chapterId },
        })
      );
      setAddedReplyIdxs((prev) => ({ ...prev, [msgIdx]: true }));
      flashNotice("Added to Living Codex unit");
    } catch (err) {
      flashNotice((err as Error).message || "Could not add reply to unit");
    } finally {
      setAddingReplyIdx(null);
    }
  };

  const handleGrowUnitFromChat = async () => {
    if (!codexTarget || messages.length === 0 || growingUnit) return;
    const transcript = buildAthenaTranscriptForCodex(messages, topic);
    if (!transcript) return;
    setGrowingUnit(true);
    try {
      await cogworksApi.distillCodexMaterial({
        factory_id: factoryId,
        chapter_id: codexTarget.chapterId,
        chapter_title: codexTarget.chapterTitle,
        source_text: transcript,
        custom_heading: saveTitle.trim() || undefined,
        save_raw: false,
      });
      window.dispatchEvent(
        new CustomEvent("cogworks:codex-notes-refresh", {
          detail: { factoryId, chapterId: codexTarget.chapterId },
        })
      );
      setShowSaveForm(false);
      flashNotice("Grew unit in Living Codex!");
    } catch (err) {
      flashNotice((err as Error).message || "Could not grow Codex unit");
    } finally {
      setGrowingUnit(false);
    }
  };

  return (
    <div
      className={`flex h-full flex-col rounded-2xl border border-slate-800 bg-slate-900/80 ${
        compact ? "min-h-[340px] p-3" : "min-h-[420px] p-4"
      }`}
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
            <Bot className="h-4 w-4 shrink-0" />
            <span>{activeHeaderTitle}</span>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>
              Active focus: <span className="text-slate-200">{topic}</span>
            </span>
            {statusNotice && (
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-200">
                {statusNotice}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={handleOpenSaveForm}
            disabled={messages.length === 0}
            title="Save current discussion"
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition ${
              showSaveForm
                ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-200"
                : "border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40"
            }`}
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            Save
          </button>
          <button
            onClick={() => setShowSavedDrawer((prev) => !prev)}
            title="Browse saved Socratic discussions"
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition ${
              showSavedDrawer
                ? "border-indigo-500/50 bg-indigo-500/20 text-indigo-200"
                : "border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            {showSavedDrawer ? <FolderOpen className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
            Saved ({factorySavedCount})
          </button>
          <button
            onClick={() => openChalkboard({ factoryId, topic, contextKey })}
            title="Open S-Pen Vector Chalkboard & critique sketch with Athena"
            className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/20 hover:text-white"
          >
            <PenTool className="h-3.5 w-3.5" />
            Sketch
          </button>
          <button
            onClick={handleExportActive}
            disabled={messages.length === 0}
            title="Export active discussion as Markdown"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            .md
          </button>
          <button
            onClick={handleClear}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {showSaveForm && (
        <div className="mb-3 rounded-xl border border-emerald-500/30 bg-emerald-950/25 p-2.5">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-emerald-200">
            <span>Save Socratic Discussion Snapshot ({messages.length} msgs)</span>
            <button onClick={() => setShowSaveForm(false)} className="text-slate-400 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="text"
              value={saveTitle}
              onChange={(e) => setSaveTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSaveDiscussion(Boolean(activeSavedId));
                }
              }}
              placeholder="Title for this discussion..."
              className="min-w-[180px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
            />
            {activeSavedId && (
              <button
                onClick={() => handleSaveDiscussion(true)}
                disabled={saving}
                className="rounded-lg bg-emerald-500 px-2.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
              >
                Update Saved
              </button>
            )}
            <button
              onClick={() => handleSaveDiscussion(false)}
              disabled={saving}
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
            >
              {activeSavedId ? "Save Copy" : "Save Discussion"}
            </button>
            {codexTarget && (
              <button
                type="button"
                data-athena-grow-unit="true"
                onClick={handleGrowUnitFromChat}
                disabled={growingUnit}
                title={`Distill this Athena chat directly into "${codexTarget.chapterTitle}" (+ Grow This Unit)`}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-500/45 bg-sky-500/15 px-2.5 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-50"
              >
                {growingUnit ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                <span>{growingUnit ? "Distilling..." : "Grow Unit (Distill Chat)"}</span>
              </button>
            )}
          </div>
          {codexTarget && (
            <div className="mt-1.5 text-[10.5px] text-sky-200/80">
              Also grow unit: <span className="font-semibold text-sky-200">{codexTarget.chapterTitle}</span>
            </div>
          )}
        </div>
      )}

      {showSavedDrawer && (
        <div className="mb-3 rounded-xl border border-indigo-500/30 bg-slate-950/85 p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setSavedScope("factory")}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                  savedScope === "factory"
                    ? "bg-indigo-500 text-white"
                    : "border border-slate-700 text-slate-300 hover:bg-slate-800"
                }`}
              >
                This Factory ({factorySavedCount})
              </button>
              <button
                onClick={() => setSavedScope("all")}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                  savedScope === "all"
                    ? "bg-indigo-500 text-white"
                    : "border border-slate-700 text-slate-300 hover:bg-slate-800"
                }`}
              >
                All Factories
              </button>
            </div>
            <div className="relative min-w-[160px] flex-1 max-w-[240px]">
              <Search className="pointer-events-none absolute left-2 top-1.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={savedQuery}
                onChange={(e) => setSavedQuery(e.target.value)}
                placeholder="Search saved..."
                className="w-full rounded-lg border border-slate-800 bg-slate-900 py-1 pl-7 pr-2 text-[11px] text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {savedList.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-800 p-4 text-center text-xs text-slate-400">
                No saved discussions yet{savedScope === "factory" ? " in this factory" : ""}. Start a tutor thread and click{" "}
                <strong className="text-slate-200">Save</strong>.
              </div>
            ) : (
              savedList.map((item) => {
                const isExpanded = expandedSavedId === item.id;
                const isEditing = editingId === item.id;
                const isActive = activeSavedId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-2.5 transition ${
                      isActive ? "border-emerald-500/40 bg-emerald-950/15" : "border-slate-800 bg-slate-900/70"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleCommitRename(item.id);
                                } else if (e.key === "Escape") {
                                  setEditingId(null);
                                }
                              }}
                              className="flex-1 rounded border border-indigo-500 bg-slate-950 px-2 py-0.5 text-xs text-white focus:outline-none"
                              autoFocus
                            />
                            <button
                              onClick={() => handleCommitRename(item.id)}
                              className="rounded bg-indigo-500 px-2 py-0.5 text-[11px] font-semibold text-white"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-xs font-semibold text-white">{item.title}</span>
                            {savedScope === "all" && (
                              <span className="rounded border border-indigo-500/30 bg-indigo-500/10 px-1.5 py-0.5 text-[10px] text-indigo-200">
                                {item.factory_name || item.factory_id}
                              </span>
                            )}
                            <span className="text-[10px] text-slate-400">
                              {item.message_count} msgs · {formatShortDate(item.updated_at || item.created_at)}
                            </span>
                          </div>
                        )}
                        <div className="mt-1 line-clamp-2 text-[11px] text-slate-400">{item.summary_preview}</div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          onClick={() => handleRestoreSaved(item)}
                          title="Load into active chat and continue"
                          className="inline-flex items-center gap-1 rounded-md bg-indigo-500/20 px-2 py-1 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/35"
                        >
                          <MessageSquare className="h-3 w-3" />
                          Continue
                        </button>
                        <button
                          onClick={() => setExpandedSavedId(isExpanded ? null : item.id)}
                          title="Preview transcript"
                          className="inline-flex items-center gap-0.5 rounded-md border border-slate-700 px-1.5 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
                        >
                          {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                          View
                        </button>
                        <button
                          onClick={() => {
                            downloadDiscussionMarkdown(
                              item.title,
                              item.factory_name || item.factory_id,
                              item.topic,
                              item.messages,
                              item.updated_at || item.created_at
                            );
                            flashNotice("Exported Markdown");
                          }}
                          title="Download as Markdown"
                          className="rounded-md border border-slate-700 p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
                        >
                          <Download className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(item.id);
                            setEditingTitle(item.title);
                          }}
                          title="Rename discussion"
                          className="rounded-md border border-slate-700 p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleDeleteSaved(item.id)}
                          title="Delete saved discussion"
                          className="rounded-md border border-slate-700 p-1 text-slate-400 hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-200"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-2.5 max-h-56 space-y-2 overflow-y-auto rounded-lg border border-slate-800 bg-slate-950/80 p-2.5">
                        {item.messages.map((msg, mIdx) => (
                          <div key={mIdx} className="text-xs">
                            <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                              {msg.role === "user" ? "You" : `Athena${msg.model_used ? ` · ${msg.model_used}` : ""}`}
                            </div>
                            {msg.role === "assistant" ? (
                              <RichTutorText content={msg.content} conceptFactoryId={item.factory_id} />
                            ) : (
                              <div className="whitespace-pre-wrap text-indigo-100">{msg.content}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      <div className="mb-3 flex flex-wrap gap-1.5">
        {activeChips.map((chip) => (
          <button
            key={chip}
            disabled={byokLocked}
            onClick={() => sendMessage(chip, defaultRevealAnswer)}
            className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] text-indigo-200 hover:bg-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {chip}
          </button>
        ))}
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
        {byokLocked && <ByokUnlockCard featureLabel="Athena Socratic Coach" />}
        {messages.length === 0 && !byokLocked ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-5 text-center text-xs text-slate-400">
            {activeEmptyText}
          </div>
        ) : messages.length === 0 ? null : (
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
                <span>{m.role === "user" ? "You" : "Athena"}</span>
                <div className="flex items-center gap-2">
                  {m.model_used && <span className="text-emerald-400">{m.model_used}</span>}
                  {m.role === "assistant" && (
                    <div className="flex items-center gap-1.5">
                      {codexTarget && (
                        <button
                          type="button"
                          data-athena-add-to-unit={idx}
                          disabled={addingReplyIdx !== null}
                          onClick={() => handleAddReplyToUnit(idx, m.content)}
                          title={`Save this reply directly into "${codexTarget.chapterTitle}"`}
                          className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium normal-case transition ${
                            addedReplyIdxs[idx]
                              ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-200"
                              : "border-sky-500/35 bg-sky-500/12 text-sky-200 hover:bg-sky-500/22"
                          } disabled:opacity-60`}
                        >
                          {addingReplyIdx === idx ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : addedReplyIdxs[idx] ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <PlusCircle className="h-3 w-3" />
                          )}
                          <span>{addedReplyIdxs[idx] ? "Added" : "Add to Unit"}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleSpeakReply(idx, m.content)}
                        title={speakingIdx === idx ? "Stop reading" : "Read reply aloud"}
                        className="inline-flex items-center gap-1 rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium normal-case text-slate-400 hover:border-slate-700 hover:text-white"
                      >
                        {speakingIdx === idx ? (
                          <Square className="h-3 w-3 text-rose-300" />
                        ) : (
                          <Volume2 className="h-3 w-3" />
                        )}
                      </button>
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
                    </div>
                  )}
                </div>
              </div>
              {m.role === "assistant" ? (
                <>
                  <RichTutorText content={m.content || (busy && idx === messages.length - 1 ? "…" : "")} conceptFactoryId={factoryId} />
                  {Array.isArray(m.citations) && m.citations.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5 border-t border-slate-800/80 pt-2">
                      {m.citations.map((cite: TutorCitation, cIdx: number) => (
                        <button
                          key={`${cite.doc_id}-${cIdx}`}
                          type="button"
                          onClick={() => launchFactory(cite.factory_id, false, cite.tab)}
                          title={cite.snippet}
                          className="inline-flex items-center gap-1 rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-medium text-cyan-200 hover:bg-cyan-500/20"
                        >
                          <span className="font-mono text-cyan-300">[{cIdx + 1}]</span>
                          <span className="max-w-[160px] truncate">{cite.factory_name} · {cite.title}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="whitespace-pre-wrap">{m.content}</div>
              )}
            </div>
          ))
        )}
        {busy && <div className="text-xs text-indigo-300">{promptCfg.thinkingText}</div>}
        <div ref={endRef} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3">
        <button
          type="button"
          onClick={() => setUseLibrarySearch((v) => !v)}
          title="Search your Codex, Notes, Deep Dives, and Briefs and attach citations for Athena"
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition ${
            useLibrarySearch
              ? "border-cyan-500/50 bg-cyan-500/20 text-cyan-100"
              : "border-slate-700 bg-slate-950 text-slate-400 hover:text-slate-200"
          }`}
        >
          <Search className="h-3.5 w-3.5" />
          <span>Library</span>
        </button>
        {hasSpeechRecognition && (
          <button
            type="button"
            onClick={toggleVoiceInput}
            title={listening ? "Stop voice input" : "Push-to-talk voice input"}
            className={`inline-flex items-center justify-center rounded-xl border px-2.5 py-2 text-xs transition ${
              listening
                ? "border-rose-500/60 bg-rose-500/25 text-rose-100 animate-pulse"
                : "border-slate-700 bg-slate-950 text-slate-400 hover:text-white"
            }`}
          >
            {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
          </button>
        )}
        <input
          type="text"
          value={input}
          disabled={byokLocked}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage(input, defaultRevealAnswer);
            }
          }}
          placeholder={byokLocked ? "Add a free Gemini key (or self-host) to chat with Athena..." : activePlaceholder}
          className="min-w-[200px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />
        <button
          onClick={() => sendMessage(input, defaultRevealAnswer)}
          disabled={busy || !input.trim() || byokLocked}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-400 disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          {defaultRevealAnswer ? "Ask Athena" : "Hint"}
        </button>
        {!defaultRevealAnswer && (
          <button
            onClick={() => sendMessage(input || `Explain ${topic} completely step-by-step.`, true)}
            disabled={busy}
            className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Full Explain
          </button>
        )}
      </div>
    </div>
  );
}
