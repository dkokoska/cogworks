import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { LlmLabAction } from "../../core/types";

export const LLM_CODEX_CHAPTERS: CodexChapter<LlmLabAction>[] = [
  {
    id: "llm-ch-1",
    unitId: "llm-u1",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "BPE Tokenization & Why LLMs Miscount Letters",
    subtitle: "Subword Merging, Byte Fallbacks & Tokenizer Quirks",
    accent: "#6366f1",
    readMinutes: 4,
    hook: "Why an AI that writes legal briefs can still fumble counting the 'r's in 'strawberry'—it never actually sees single letters!",
    keyTakeaway:
      "Language models don't read raw characters or fixed dictionary words—they read integer IDs produced by Byte-Pair Encoding (BPE), which merges frequent character pairs into reusable chunks. Leading spaces, rare typos, and digits fragment unpredictably across token boundaries.",
    labId: "llm-lab-5",
    labTitle: "Lab 5: Tokenization Boundaries",
    sections: [
      {
        id: "l1-bpe",
        heading: "How BPE Chops Text Before the Model Ever Sees It",
        body: `Start with individual bytes, then greedily merge the most frequent adjacent pair across massive corpora into ~32k–128k chunks:
- Common word \`" strawberry"\` → \`[" straw", "berry"]\` (2 opaque numbers like \`[14921, 9834]\`)!
- Inside the transformer's input matrix, \`9834\` carries **zero visible spelling breakdown** unless the model memorized how \`"berry"\` spells out.`,
        callout: {
          kind: "analogy",
          title: "Reading Words as Single Logos",
          body: "Imagine someone shows you two unfamiliar barcode numbers instead of letters and asks how many curved lines were in the original font—that's subword blindness!",
        },
        links: [
          {
            label: "Open Guided Lab 5: Subword Tokenization",
            description: "Inspect trailing spaces, JSON punctuation, and digit chunking.",
            kind: "lab",
            action: { tab: "labs", labId: "llm-lab-5" },
          },
        ],
      },
      {
        id: "l1-space",
        heading: "Why Trailing Spaces Confuse Prompt Completion",
        body: `Because BPE attaches spaces to the **start** of words (\`" apple"\` is 1 clean token), ending a prompt with a trailing space forces the next token to avoid normal space-prefixed words, sharply twisting generation!`,
      },
      {
        id: "l1-refresh",
        heading: "Test Tokenizer Quirks",
        body: `Explore why coding indentation, non-English scripts, and arithmetic lengths shift token counts.`,
        links: [
          {
            label: "Quick Refresh: BPE Tokenization",
            description: "Review optional recall cards on subword vocabularies.",
            kind: "refresh",
            action: { tab: "drills", unitId: "llm-u1" },
          },
        ],
      },
    ],
  },
  {
    id: "llm-ch-2",
    unitId: "llm-u2",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Embedding Geometry & Semantic Vectors",
    subtitle: "Turning Concepts Into Directions & Vector Analogies",
    accent: "#06b6d4",
    readMinutes: 4,
    hook: "Turning words into 4,096-number arrows turns relationships like 'king → queen' and 'Paris → France' into literal compass geometry.",
    keyTakeaway:
      "Token IDs act as lookup keys into an embedding matrix where similar contexts cluster along shared directions. Vector arithmetic (king − man + woman ≈ queen) works because contextual attributes occupy consistent linear subspaces, and the unembedding matrix reverses this process to score next-token logits.",
    labId: "llm-lab-2",
    labTitle: "Lab 2: Embedding Geometry",
    sections: [
      {
        id: "l2-space",
        heading: "Words as Compass Arrows in High-Dimensional Space",
        body: `Training to predict missing context forces synonyms and parallel concepts onto nearby directions—for instance, gender offset vector $(\\vec{v}_{\\text{woman}} - \\vec{v}_{\\text{man}})$ mirrors $(\\vec{v}_{\\text{queen}} - \\vec{v}_{\\text{king}})$.`,
        links: [
          {
            label: "Explore Royalty Analogies in Vector Space",
            description: "Inspect 'king' neighbors and vector offsets in the live 2D projection.",
            kind: "sandbox",
            action: { tab: "attn-lab", queryWord: "king" },
          },
          {
            label: "Inspect 'Espresso' Semantic Neighborhood",
            description: "See non-technical culinary concepts cluster away from AI terms.",
            kind: "sandbox",
            action: { tab: "attn-lab", queryWord: "espresso" },
          },
        ],
      },
      {
        id: "l2-lab",
        heading: "From Meaning Space Back to Next-Word Probabilities",
        body: `At the very top of a Transformer, the **LM Head (unembedding)** computes a dot product between the final residual vector and every word in the vocabulary—turning geometric alignment directly into softmax odds!`,
        links: [
          {
            label: "Open Guided Lab 2: Embedding Analogies",
            description: "Walk through cosine similarity and linear concept directions.",
            kind: "lab",
            action: { tab: "labs", labId: "llm-lab-2" },
          },
        ],
      },
      {
        id: "l2-cosine",
        heading: "Why Cosine Similarity Ignores Vector Length",
        body: `Raw dot products grow larger simply when a frequent word has a huge vector magnitude. Dividing by vector norms gives **cosine similarity** ($\\cos \\theta$), measuring purely whether two concept arrows point in the same semantic direction regardless of word frequency.`,
      },
    ],
  },
  {
    id: "llm-ch-3",
    unitId: "llm-u3",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Scaled Dot-Product & Multi-Head Attention",
    subtitle: "Query–Key Matching, √dₖ Scaling & Causal Masks",
    accent: "#8b5cf6",
    readMinutes: 5,
    hook: "How the word 'it' in 'The cat sat because it was tired' reaches backward across a sentence in one parallel flash to figure out who 'it' refers to.",
    keyTakeaway:
      "Self-attention lets every token broadcast a Query asking what context it needs and compare it against every token's Key via scaled dot product QKᵀ / √dₖ. Multiple heads run in parallel—some specializing in grammar proximity, others in long-range coreference—while causal masking hides future tokens during autoregressive generation.",
    labId: "llm-lab-1",
    labTitle: "Lab 1: Inspecting Self-Attention",
    featuredDemoId: "llm-attn",
    featuredDemoLabel: "Watch Attention Heads Live",
    sections: [
      {
        id: "l3-qkv",
        heading: "Query, Key & Value: A Parallel Search Engine Inside Every Layer",
        body: `Every token creates three specialized projections:
- **Query ($Q$):** What information am I looking for right now?
- **Key ($K$):** What topic/role do I advertise to other tokens?
- **Value ($V$):** What actual content should I pass along if selected?

$$\\text{Attention}(Q,K,V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}} + M_{\\text{causal}}\\right)V$$`,
        links: [
          {
            label: "Watch Animated Show Me: Self-Attention",
            description: "Animate Semantic vs Positional heads and toggle Causal Masking live.",
            kind: "demo",
            demoId: "llm-attn",
          },
        ],
      },
      {
        id: "l3-scale",
        heading: "Why Divide by √dₖ?",
        body: `If head dimension $d_k = 128$, random dot products naturally grow $\\sqrt{128} \\approx 11.3\\times$ larger—pushing softmax into flat saturated corners where gradients die! Dividing by $\\sqrt{d_k}$ keeps unit variance crisp and learnable.`,
        callout: {
          kind: "rule",
          title: "Causal Mask = No Peeking Ahead",
          body: "Decoder LLMs mask future positions to −∞ before softmax so token 4 can predict token 5 without cheating from token 5 itself!",
        },
        links: [
          {
            label: "Compare Bidirectional vs Causal Masks Live",
            description: "Toggle Causal Mask OFF in Attention Lab to inspect full-sentence flow.",
            kind: "sandbox",
            action: { tab: "attn-lab", headMode: "broadcast", causalMask: false },
          },
          {
            label: "Open Guided Lab 1: Attention Routing",
            description: "Trace multi-head specialization step by step.",
            kind: "lab",
            action: { tab: "labs", labId: "llm-lab-1" },
          },
        ],
      },
      {
        id: "l3-multihead",
        heading: "Why Dozens of Attention Heads Beat One Giant Head",
        body: `Instead of averaging syntax, coreference, and tone into one blurry 4,096-dim lookup, splitting into **32–64 smaller heads** lets head #3 track subject-verb agreement while head #19 resolves pronouns across paragraphs in parallel.`,
      },
    ],
  },
  {
    id: "llm-ch-4",
    unitId: "llm-u4",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Transformer Blocks, RoPE & the KV Cache",
    subtitle: "Why Long Threads Slow Down & Fill GPU Memory",
    accent: "#10b981",
    readMinutes: 4,
    hook: "When you ask a local Ollama model a question over a 32,000-word document, almost all of your extra VRAM goes to storing old Keys and Values!",
    keyTakeaway:
      "Transformers inject relative word order via Rotary Position Embeddings (RoPE) rather than rigid absolute indices. During token-by-token generation, caching past Keys and Values (KV Cache) avoids recomputing the entire prompt every new word—trading O(N) compute per step for VRAM that scales linearly with context length.",
    labId: "llm-lab-4",
    labTitle: "Lab 4: VRAM & KV Cache",
    sections: [
      {
        id: "l4-kv",
        heading: "The Speed-vs-Memory Bargain Behind the KV Cache",
        body: `Because causal attention means token #1–#500 never depend on token #501, their $K$ and $V$ vectors stay identical! Caching them in GPU VRAM turns generating word 501 from $O(N^2)$ full re-reads into a single fast lookup.`,
        links: [
          {
            label: "Calculate 32B Model @ 32K Context VRAM Live",
            description: "Compare Q4_K_M + Q8_0 KV quantization against heavy FP16 in VRAM Lab.",
            kind: "sandbox",
            action: { tab: "samp-lab", vramPreset: { params_b: 32, context_len: 32768, weight_quant: "q4_k_m", kv_quant: "q8_0" } },
          },
          {
            label: "Open Guided Lab 4: Context Sizing",
            description: "Budget real weights + KV cache + runtime overhead for local GPUs.",
            kind: "lab",
            action: { tab: "labs", labId: "llm-lab-4" },
          },
        ],
      },
      {
        id: "l4-rope",
        heading: "RoPE: Measuring Relative Distance by Rotation Angle",
        body: `Instead of adding static slot stamps ("Word 7"), **RoPE** rotates Q and K vectors by angles proportional to position—so dot product $Q_m \\cdot K_n$ automatically depends purely on relative gap $(m - n)$!`,
      },
      {
        id: "l4-refresh",
        heading: "Refresh Transformer Architecture",
        body: `Review GQA (Grouped Query Attention), RoPE, and KV sizing formulas.`,
        links: [
          {
            label: "Quick Refresh: Blocks & KV Cache",
            description: "Practice KV memory math in Memory Gym.",
            kind: "refresh",
            action: { tab: "drills", unitId: "llm-u4" },
          },
        ],
      },
    ],
  },
  {
    id: "llm-ch-5",
    unitId: "llm-u5",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Decoding & Sampling Mechanics",
    subtitle: "Temperature, Top-K & Top-P Nucleus Cutoffs",
    accent: "#f59e0b",
    readMinutes: 4,
    hook: "Even after a neural net finishes 100% of its math, changing one number—Temperature—flips the exact same model from strict robotic JSON into wild poetry.",
    keyTakeaway:
      "Transformers output raw logit scores across every word in the vocabulary; decoding rules turn logits into a chosen next word. Low temperature sharpens top winners (ideal for code/math), high temperature flattens distribution tails for creativity, and Top-P nucleus filtering dynamically keeps the smallest candidate set totaling probability P.",
    labId: "llm-lab-3",
    labTitle: "Lab 3: Reshaping Sampling",
    featuredDemoId: "llm-samp",
    featuredDemoLabel: "Watch Temperature & VRAM",
    sections: [
      {
        id: "l5-temp",
        heading: "Temperature Rescales Confidence Before Softmax",
        body: `Dividing logits by temperature $T$ before softmax alters how steep winner-take-all competition becomes:
- **$T \\rightarrow 0$ (Greedy):** Locks strictly onto the single top logit every step.
- **$T = 0.2\\text{–}0.4$:** Focused, accurate, low-typo output for code & extraction.
- **$T > 1.0$:** Boosts long-tail surprises—pairs best with **Top-P ($0.90\\text{–}0.95$)** to prevent absurd nonsense tokens.`,
        links: [
          {
            label: "Watch Animated Show Me: Sampling & VRAM",
            description: "See T=0.2 vs T=1.5 reshape token bars and shrink 32B weights live.",
            kind: "demo",
            demoId: "llm-samp",
          },
          {
            label: "Open Decoding Presets Reference Atlas",
            description: "Check tuned (Temperature, Top-P, Repeat Penalty) recipes per task.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "decoding" },
          },
        ],
      },
      {
        id: "l5-lab",
        heading: "Dial Top-K vs. Top-P Distributions Yourself",
        body: `Notice why dynamic Top-P adapts seamlessly whether only 1 word is obvious ("Saint ___") vs 30 choices fit ("Once upon a ___").`,
        links: [
          {
            label: "Open Guided Lab 3: Decoding Distributions",
            description: "Experiment with logits, Top-K truncation, and repetition penalties.",
            kind: "lab",
            action: { tab: "labs", labId: "llm-lab-3" },
          },
        ],
      },
      {
        id: "l5-penalties",
        heading: "Repetition Penalty & Structured Grammar Constraints",
        body: `Without mild repetition penalties or schema masks, autoregressive loops can get trapped repeating *"I think that I think that..."*. Modern runtimes also zero out illegal JSON tokens directly inside logits before sampling—guaranteeing 100% valid syntax even at non-zero temperature.`,
      },
    ],
  },
  {
    id: "llm-ch-6",
    unitId: "llm-u6",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Quantization, LoRA & Alignment",
    subtitle: "Running Big Models Locally With Q4_K_M, Fine-Tuning & DPO",
    accent: "#ec4899",
    readMinutes: 4,
    hook: "Compressing weights from 16 bits down to 4 bits cuts memory by nearly 4×—yet astonishingly leaves 98%+ of reasoning sharpness intact.",
    keyTakeaway:
      "Local inference bottlenecks on memory bandwidth moving billions of weights from VRAM to compute cores every token. Group-wise quantization (Q4_K_M) halves traffic while protecting sensitive outliers; LoRA adapts behavior via tiny low-rank adapter matrices; SFT teaches format while DPO aligns human preferences.",
    labId: "llm-lab-6",
    labTitle: "Lab 6: Alignment & Quantization",
    sections: [
      {
        id: "l6-quant",
        heading: "Why Inference Is Memory-Bandwidth Bound (and Quant Wins)",
        body: `Generating a single token touches **every weight** in the model! Shrinking an 8B model from FP16 (16 GB) to **Q4_K_M (~4.9 GB)** doesn't just make it fit on an 8 GB laptop GPU—it makes generation roughly **3× faster** because far fewer bytes cross the memory bus!`,
        links: [
          {
            label: "Compare GGUF Quant Formats Atlas",
            description: "Check FP16, Q8_0, Q6_K, Q4_K_M, and IQ3_XS bits/weight & perplexity notes.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "quant" },
          },
          {
            label: "Inspect 8B Q4_K_M VRAM Budget Live",
            description: "Compare bits-per-weight impact on home GPU fit directly.",
            kind: "sandbox",
            action: { tab: "samp-lab", vramPreset: { params_b: 8, context_len: 8192, weight_quant: "q4_k_m", kv_quant: "q8_0" } },
          },
        ],
      },
      {
        id: "l6-dpo",
        heading: "LoRA & DPO: Teaching New Habits Without Retraining Everything",
        body: `Instead of updating all 8 billion parameters, **LoRA** freezes base weights and injects tiny low-rank bypass adapters ($A \\cdot B$). Then **DPO (Direct Preference Optimization)** nudges probability toward preferred helpful answers and away from rejected ones cleanly.`,
        links: [
          {
            label: "Open Guided Lab 6: Alignment & Quant",
            description: "Walk through SFT vs DPO vs LoRA rank trade-offs.",
            kind: "lab",
            action: { tab: "labs", labId: "llm-lab-6" },
          },
        ],
      },
      {
        id: "l6-sft-vs-dpo",
        heading: "SFT Teaches Format; Preference Tuning Teaches Judgment",
        body: `Supervised Fine-Tuning (**SFT**) shows a base autocomplete engine what helpful instruction-following looks like, while **DPO** compares pairs of chosen vs. rejected responses so the model learns subtle tone, conciseness, and refusal boundaries without needing a separate reward model.`,
      },
    ],
  },
];
