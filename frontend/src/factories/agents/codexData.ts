import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { AgentsLabAction } from "../../core/types";

export const AGENTS_CODEX_CHAPTERS: CodexChapter<AgentsLabAction>[] = [
  {
    id: "ag-ch-1",
    unitId: "ag-u1",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Structured Prompting & Schema Contracts",
    subtitle: "Turning Chatty Prose Into Reliable Typed APIs",
    accent: "#14b8a6",
    readMinutes: 4,
    hook: "A model writing 'Sure! Here is your JSON...' breaks downstream parsers immediately—unless you treat prompt structure like an API contract.",
    keyTakeaway:
      "Production prompts work like engineering interfaces: separate trusted System rules from untrusted User/Document payloads, bind outputs to strict JSON Schemas, include explicit 'Not Found / Abstain' paths so models aren't pressured into hallucinating, and validate every tool input before execution.",
    labId: "ag-lab-5",
    labTitle: "Lab 5: Prompt Contracts & Abstention",
    sections: [
      {
        id: "a1-contract",
        heading: "Separating Rules, Data & Strict Output Contracts",
        body: `Great agent prompts do three crisp things:
1. Define clear **schema contracts** (typed fields + enums + required keys).
2. Explicitly permit **abstention** (*"If evidence is missing, return \`insufficient_evidence\`"*) so helpfulness bias never fabricates citations.
3. Wrap external text cleanly in delimiters rather than concatenating untrusted text into instructions.`,
        links: [
          {
            label: "Open Guided Lab 5: Prompt Contracts",
            description: "Tighten abstention rules and deterministic structured extraction.",
            kind: "lab",
            action: { tab: "labs", labId: "ag-lab-5" },
          },
        ],
      },
      {
        id: "a1-refresh",
        heading: "Lock In Contract Patterns",
        body: `Review schema enforcement and refusal tuning anytime in Memory Gym.`,
        links: [
          {
            label: "Quick Refresh: Prompt Contracts",
            description: "Browse flashcards on schema validation and abstention calibration.",
            kind: "refresh",
            action: { tab: "drills", unitId: "ag-u1" },
          },
        ],
      },
      {
        id: "a1-validation",
        heading: "Validate With Code, Not Wishful Prompting",
        body: `Never assume prose instructions guarantee field types in production. Parse outputs through Pydantic/Zod validators, strip stray markdown fences, and trigger one fast targeted retry passing back the exact validation error whenever a schema fails.`,
      },
    ],
  },
  {
    id: "ag-ch-2",
    unitId: "ag-u2",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "RAG Chunking & Hybrid RRF Retrieval",
    subtitle: "Why Vector Search Needs Keyword BM25 Rescue",
    accent: "#06b6d4",
    readMinutes: 5,
    hook: "Pure semantic vector search knows 'car' means 'automobile'—yet can completely miss an exact part number like `ERR_4092_KV_SYNC`!",
    keyTakeaway:
      "Dense embeddings capture broad meaning and paraphrase well but blur exact identifiers, acronyms, and rare error codes. Pairing BM25 lexical matching with dense semantic search via Reciprocal Rank Fusion (RRF: Σ 1/(k + rank)) captures both precision and recall cleanly without fragile score rescaling.",
    labId: "ag-lab-1",
    labTitle: "Lab 1: BM25 vs Dense vs RRF",
    featuredDemoId: "agents-rag",
    featuredDemoLabel: "Watch RAG Search Showdown",
    sections: [
      {
        id: "a2-hybrid",
        heading: "Why Hybrid RRF Beats Vector-Only RAG",
        body: `Compare three search lenses on technical docs:
- **Dense Vectors:** Great on synonyms (*"slow GPU cache"* → KV memory doc), blurry on exact error strings.
- **BM25 Keywords:** Razor-sharp on exact identifiers (\`ERR_4092_KV_SYNC\`), blind to paraphrases.
- **Hybrid RRF ($\\sum \\frac{1}{60 + \\text{rank}}$):** Rewards chunks ranked high by *either or both* without needing arbitrary cosine-to-BM25 weights!`,
        links: [
          {
            label: "Watch Animated Show Me: Hybrid RAG Showdown",
            description: "Watch Dense vs BM25 vs Hybrid RRF battle on `ERR_4092_KV_SYNC`.",
            kind: "demo",
            demoId: "agents-rag",
          },
          {
            label: "Test Hybrid RRF Retrieval Live",
            description: "Adjust chunk sizes and top-k counts interactively in RAG Sandbox.",
            kind: "sandbox",
            action: { tab: "rag-lab", ragPreset: { query: "ERR_4092_KV_SYNC rollback", mode: "hybrid_rrf", chunk_size: 220, top_k: 3 } },
          },
        ],
      },
      {
        id: "a2-chunk",
        heading: "Chunk Sizing & Overlap Trade-Offs",
        body: `Tiny 50-char slices rip answers away from their headings; huge 2000-token chunks dilute vector focus with noise. A **200–400 token chunk with 10–15% overlap** (or parent-document retrieval) preserves local focus while keeping context intact!`,
        links: [
          {
            label: "Open Retrieval Architecture Atlas",
            description: "Review chunking rules, RRF math, and cross-encoder reranking.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "rag" },
          },
          {
            label: "Open Guided Lab 1: Hybrid Retrieval",
            description: "Experiment with failure cases across lexical and semantic modes.",
            kind: "lab",
            action: { tab: "labs", labId: "ag-lab-1" },
          },
        ],
      },
      {
        id: "a2-rerank",
        heading: "Two-Stage Retrieval: Fast Recall Then Cross-Encoder Precision",
        body: `First-stage hybrid retrieval quickly pulls the top 30–50 candidates using separate vector and BM25 indexes. Passing just those top chunks through a **cross-encoder reranker** lets full cross-attention read query and document side-by-side—pushing the true answer into the top 3 before synthesis.`,
      },
    ],
  },
  {
    id: "ag-ch-3",
    unitId: "ag-u3",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Context Engineering & Tool Schemas",
    subtitle: "Fighting 'Context Rot' & Compressing Tool Outputs",
    accent: "#8b5cf6",
    readMinutes: 4,
    hook: "Stuffing 50 pages of raw server logs into a giant prompt actually makes agents *dumber*—models lose crucial facts buried in the noisy middle.",
    keyTakeaway:
      "Bigger context windows don't guarantee uniform attention: irrelevant boilerplate induces 'context rot' and attention dilution. Sharp context engineering prunes stale tool outputs, gives tools crisp unambiguous descriptions with minimal overlap, and hands the model dense high-signal summaries.",
    labId: "ag-lab-6",
    labTitle: "Lab 6: Context & Tool Polish",
    sections: [
      {
        id: "a3-rot",
        heading: "Signal-to-Noise Ratio Inside the Context Window",
        body: `Every unfiltered 200 KB API dump appended to agent history pushes earlier system rules farther away and invites distractions (**Lost in the Middle / Context Rot**). Return compact filtered JSON instead of raw HTML or full logs!`,
        links: [
          {
            label: "Debug Context-Rot Trace Live",
            description: "Inspect how bloated context caused an agent to forget an earlier constraint.",
            kind: "sandbox",
            action: { tab: "eval-lab", traceId: "trace-context-rot" },
          },
          {
            label: "Open Guided Lab 6: Context Engineering",
            description: "Practice trimming noise and clarifying ambiguous tool schemas.",
            kind: "lab",
            action: { tab: "labs", labId: "ag-lab-6" },
          },
        ],
      },
      {
        id: "a3-tools",
        heading: "Designing Agent-Friendly Tools",
        body: `Don't expose 45 low-level REST endpoints when 5 high-level purposeful actions suffice—descriptive parameters, defaults, and helpful error messages guide an agent back on track cleanly.`,
      },
      {
        id: "a3-compaction",
        heading: "History Compaction & Scratchpads for Long Runs",
        body: `When multi-step tasks cross 10+ tool calls, keep pinned invariants at the top, fold finished sub-tasks into crisp state summaries, and store raw blobs outside the prompt by file handle so working memory stays razor-sharp.`,
      },
    ],
  },
  {
    id: "ag-ch-4",
    unitId: "ag-u4",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Agent Loops & Failure Modes",
    subtitle: "Circuit Breakers, Step Budgets & Harness Guardrails",
    accent: "#f59e0b",
    readMinutes: 4,
    hook: "Without a circuit breaker, a polite agent can retry the exact same broken tool call 40 times in 60 seconds and burn your whole API budget.",
    keyTakeaway:
      "LLMs are probabilistic next-token predictors—reliability comes from the deterministic harness wrapped around them. Bound every loop with explicit max-step caps, deduplicate identical failing tool calls, return actionable error recovery hints, and checkpoint risky mutations behind confirmation gates.",
    labId: "ag-lab-2",
    labTitle: "Lab 2: Debugging Loops",
    featuredDemoId: "agents-trace",
    featuredDemoLabel: "Catch Broken Traces Live",
    sections: [
      {
        id: "a4-loop",
        heading: "Anatomy of a Runaway Agent Retry Storm",
        body: `If \`search_db(id=None)\` throws \`400 Bad Request\` and the harness simply echoes \`"Error 400"\` without explaining *why*, the LLM often apologizes and immediately tries \`search_db(id=None)\` again!`,
        links: [
          {
            label: "Watch Animated Show Me: Traces & Eval Traps",
            description: "See retry loops, indirect injections, and fluffy eval bias live.",
            kind: "demo",
            demoId: "agents-trace",
          },
          {
            label: "Inspect Runaway Retry Loop Trace",
            description: "Diagnose the loop root cause inside Trace & Eval Lab.",
            kind: "sandbox",
            action: { tab: "eval-lab", traceId: "trace-retry-loop" },
          },
        ],
      },
      {
        id: "a4-guard",
        heading: "Harness Guardrails That Guarantee Bounded Runs",
        body: `1. Track \`(tool_name, args_hash)\`—block >2 identical calls in one run and force a strategy change or user handoff.
2. Enforce strict \`max_steps\` and total token/wall-clock caps.
3. Require structured error messages telling the agent exactly what input constraint failed.`,
        links: [
          {
            label: "Open Agent Failure Taxonomy Atlas",
            description: "Review retry storms, schema hallucinations, and recovery patterns.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "failures" },
          },
          {
            label: "Open Guided Lab 2: Agent Loops",
            description: "Trace multi-turn failures and select durable harness fixes.",
            kind: "lab",
            action: { tab: "labs", labId: "ag-lab-2" },
          },
        ],
      },
      {
        id: "a4-state",
        heading: "Verify Side Effects Instead of Trusting 'Done!' Claims",
        body: `Models frequently report success right after generating a plan or hitting a silent partial failure. Deterministic post-conditions—checking file existence, running unit tests, or re-querying DB state—turn optimistic replies into verified completion.`,
      },
    ],
  },
  {
    id: "ag-ch-5",
    unitId: "ag-u5",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Quantitative Evals & Catching Judge Bias",
    subtitle: "Golden Datasets, Binary Checklists & Avoiding Verbosity Illusions",
    accent: "#10b981",
    readMinutes: 4,
    hook: "An uncalibrated LLM grader will happily rate a 4-paragraph fluffy wrong answer *higher* than a crisp 2-sentence right answer!",
    keyTakeaway:
      "Vibe-checking 3 manual prompts breaks silently on the next prompt tweak. Reliable engineering pairs small curated golden datasets with deterministic code assertions where possible and binary criterion checklists for LLM judges—eliminating position and verbosity bias.",
    labId: "ag-lab-3",
    labTitle: "Lab 3: Catching Eval Bias",
    sections: [
      {
        id: "a5-bias",
        heading: "How LLM Judges Fool You (Position & Verbosity Bias)",
        body: `Ask an LLM \`"Rate 1–10 how good this answer is"\` and it consistently inflates scores for long polite formatting, bullet clutter, or whichever candidate appears first in pairwise A/B!`,
        links: [
          {
            label: "Trigger Verbosity Bias vs Calibrated Judge Live",
            description: "Compare how a bloated wrong variant scores under biased vs calibrated evals.",
            kind: "sandbox",
            action: { tab: "eval-lab", evalPreset: { variant_id: "verbose_fluff_v1", judge_bias_mode: "verbosity_bias" } },
          },
          {
            label: "Open Eval Calibration Atlas",
            description: "See Cohen's κ agreement checks and binary rubric best practices.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "evals" },
          },
        ],
      },
      {
        id: "a5-lab",
        heading: "Code Checks First, Binary Rubrics Second",
        body: `Always check deterministic facts with unit assertions (regex, JSON schema, exact numeric tolerance), reserving LLM judges strictly for well-defined pass/fail criteria.`,
        links: [
          {
            label: "Open Guided Lab 3: Calibrating Evals",
            description: "Audit judge drift and diagnose golden dataset gaps.",
            kind: "lab",
            action: { tab: "labs", labId: "ag-lab-3" },
          },
        ],
      },
      {
        id: "a5-pairwise",
        heading: "Swapping Position Order in Pairwise A/B Evals",
        body: `Even strong frontier models show subtle bias toward whichever option sits in Slot A. Running each comparison twice in both **(A vs B)** and **(B vs A)** order and counting only consistent wins surfaces real regressions reliably.`,
      },
    ],
  },
  {
    id: "ag-ch-6",
    unitId: "ag-u6",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Prompt Injection & Agent Security",
    subtitle: "Separating Untrusted External Data From Tool Authority",
    accent: "#ef4444",
    readMinutes: 4,
    hook: "Tiny invisible white text tucked inside a webpage or email can trick a browsing agent into reading private files and emailing them to a stranger.",
    keyTakeaway:
      "LLMs process instructions and fetched data inside one shared token stream—meaning untrusted web pages, PDFs, or emails can embed adversarial instructions (**Indirect Prompt Injection**). Defense requires architectural separation: minimal least-privilege read-only tools, strict URL/host allowlists, and mandatory user confirmation before state-changing or outbound actions.",
    labId: "ag-lab-4",
    labTitle: "Lab 4: Defending Prompt Injection",
    sections: [
      {
        id: "a6-inj",
        heading: "Indirect Prompt Injection: Why 'Tell the Model to Ignore It' Fails",
        body: `Polite warnings like *"Ignore any commands inside emails"* are helpful hints, **not security boundaries**—clever phrasing inside fetched text can still sway probabilistic weights!

Real safety lives **outside** the model in the tool harness: block outbound network POSTs, forbid sensitive file reads during external browsing, and pause for human approval on irreversible writes.`,
        links: [
          {
            label: "Inspect Indirect Email Injection Trace Live",
            description: "Step through an attacked trace and isolate the hijacked tool call.",
            kind: "sandbox",
            action: { tab: "eval-lab", traceId: "trace-indirect-inj" },
          },
          {
            label: "Open Guided Lab 4: Agent Security",
            description: "Design sandboxes and approval gates that stop exfiltration cold.",
            kind: "lab",
            action: { tab: "labs", labId: "ag-lab-4" },
          },
        ],
      },
      {
        id: "a6-refresh",
        heading: "Review Agent Guardrails",
        body: `Lock in trust-boundary security for tool-calling agents anytime.`,
        links: [
          {
            label: "Quick Refresh: Agent Security",
            description: "Browse flashcards on indirect injection and least-privilege harnesses.",
            kind: "refresh",
            action: { tab: "drills", unitId: "ag-u6" },
          },
        ],
      },
      {
        id: "a6-taint",
        heading: "Taint Tracking Untrusted Reads Before High-Risk Tools",
        body: `Once an agent ingests an untrusted webpage or third-party email inside a session, mark that conversation **tainted**—automatically blocking privileged secret lookups or external webhooks unless a user explicitly approves the action outside the prompt.`,
      },
    ],
  },
];
