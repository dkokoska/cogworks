import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { InfoTheoryLabAction } from "../../core/types";

export const INFOTHEORY_CODEX_CHAPTERS: CodexChapter<InfoTheoryLabAction>[] = [
  {
    id: "info-ch1-entropy",
    unitId: "info1-entropy",
    chapterNum: 1,
    code: "Chapter 1 · Surprise & Entropy H(X)",
    title: "From Guessing Coins to the Unbreakable Floor of Lossless Compression",
    subtitle: "Why Information Means Resolving Uncertainty (-Σ p log₂ p)",
    accent: "#10b981",
    readMinutes: 6,
    hook: "A weather reporter announcing 'Snow in July in Miami' delivers vastly more bits of surprise than 'Sunny again.' Claude Shannon turned surprise itself into exact physics.",
    keyTakeaway:
      "Each event of probability `p` carries `-log₂(p)` bits of self-information; averaging surprise over all symbols yields **Shannon Entropy `H(X)`**, hitting maximum **`log₂(k)`** only under uniform randomness.",
    featuredDemoId: "info-huffman",
    featuredDemoLabel: "Measure Entropy Live",
    labId: "infolab-1-huffman",
    labTitle: "Lab 1: Entropy & Huffman",
    sections: [
      {
        id: "info-1-bounds",
        heading: "1. Why Entropy Matches Statistical Mechanics",
        body: "When an alphabet has `k = 4` equally likely letters (`0.25` each), binary yes/no questions halve candidates twice (`log₂ 4 = 2.0 bits/sym`). Biasing probabilities toward `AAAABBBCCD` introduces redundancy so expected surprise drops below `2.0 bits`. Notice **`H(X) = -Σ p_i log₂(p_i)`** matches Gibbs/Boltzmann thermodynamics (`S = k_B ln W`) down to scale factors.",
      },
    ],
  },
  {
    id: "info-ch2-compression",
    unitId: "info2-compression",
    chapterNum: 2,
    code: "Chapter 2 · Prefix Trees & Huffman",
    title: "Kraft-McMillan Budgets & Bottom-Up Prefix Huffman Dictionaries",
    subtitle: "Packing Skewed Streams Without Comma Delimiters",
    accent: "#34d399",
    readMinutes: 6,
    hook: "If 'E' gets binary `0` and 'T' gets `01`, reading `01` hits a brick wall—did you mean `'T'` or `'E'` followed by `'1'`? How do compressed ZIP files parse millions of variable-length bits cleanly?",
    keyTakeaway:
      "Placing all symbols strictly on leaves of a binary prefix tree (`Σ 2^(-l_i) <= 1` Kraft budget) guarantees instant decoding, and Huffman's bottom-up merge stays within 1 bit of `H(X)`.",
    featuredDemoId: "info-huffman",
    featuredDemoLabel: "Build Optimal Huffman Tree",
    labId: "infolab-1-huffman",
    labTitle: "Lab 1: Huffman Codebook",
    sections: [
      {
        id: "info-2-kraft",
        heading: "1. Kraft's Tree Budget & Greedy Merging",
        body: "Giving frequent `'A'` a tiny 1-bit leaf (`'0'`) consumes `2⁻¹ = 50%` of the infinite coding tree immediately. **David Huffman** solved MIT's compression problem by greedily pairing the *two rarest* symbols first and walking root-to-leaf—yielding optimal bit lengths strictly inside **`[H(X), H(X) + 1)`**.",
        links: [
          {
            label: "Compress Custom Strings vs Uniform Alphabet",
            description: "Inspect bit savings and live binary leaf codewords",
            kind: "sandbox",
            action: { tab: "entropy-lab", sampleText: "AAAAAAAAAABBBBCCDE" },
          },
        ],
      },
    ],
  },
  {
    id: "info-ch3-divergence",
    unitId: "info3-divergence",
    chapterNum: 3,
    code: "Chapter 3 · Cross-Entropy, KL & LLMs",
    title: "H(P, Q) = H(P) + D_KL(P||Q) & Why LLMs Optimize Perplexity",
    subtitle: "Mode-Covering vs Mode-Seeking Asymmetry Inside Modern AI",
    accent: "#6366f1",
    readMinutes: 7,
    hook: "Every modern large language model optimizes a single formula on every token: **Cross-Entropy Loss**. Why that exact function—and what happens if an AI assigns `0.1%` to a true common continuation?",
    keyTakeaway:
      "Using mismatched distribution `Q` when true world follows `P` costs an extra **`D_KL(P||Q)`** wasted bits per symbol, magnifying **`Perplexity = 2^H(P,Q)`** exponentially.",
    featuredDemoId: "info-kl",
    featuredDemoLabel: "Trigger KL Divergence Spike",
    labId: "infolab-2-kl",
    labTitle: "Lab 2: KL & Perplexity",
    sections: [
      {
        id: "info-3-asymmetry",
        heading: "1. Forward KL (Mode-Covering) vs Reverse KL (Mode-Seeking)",
        body: "**Forward `D_KL(P||Q) = Σ p_i log₂(p_i / q_i)`** weights mistakes by TRUE `P`: placing tiny `q_i` on a common real outcome blows penalty to infinity (forcing generative models to cover every real mode). Flipping directions to **Reverse `D_KL(Q||P)`** punishes `q_i > 0` where `p_i ≈ 0`—driving crisp variational inference around one confident peak.",
        links: [
          {
            label: "Stress-Test Forward vs Reverse KL & Perplexity",
            description: "Compare calibrated predictions against overconfident hallucination traps",
            kind: "sandbox",
            action: { tab: "kl-lab", pWeights: [0.75, 0.15, 0.08, 0.02], qWeights: [0.04, 0.46, 0.3, 0.2] },
          },
        ],
      },
    ],
  },
  {
    id: "info-ch4-channel",
    unitId: "info4-channel",
    chapterNum: 4,
    code: "Chapter 4 · Noisy Channels & Hamming ECC",
    title: "Shannon-Hartley Capacity C & Hamming (7,4) Self-Healing Bits",
    subtitle: "Proving Imperfect Wires Can Deliver Zero-Error Data Up to Rate C",
    accent: "#38bdf8",
    readMinutes: 7,
    hook: "Before 1948, engineers believed fighting static meant endlessly slowing down transmission toward zero. Shannon stunned the world: stay below channel speed `C`, and clever parity geometry wipes errors out cleanly!",
    keyTakeaway:
      "Capacity **`C = B log₂(1 + S/N)`** scales linearly with bandwidth `B` and logarithmically with power; minimum Hamming distance **`d_min >= 2t + 1`** guarantees disjoint spheres fixing up to `t` flipped bits.",
    featuredDemoId: "info-channel",
    featuredDemoLabel: "Flip Bits Inside Hamming (7,4)",
    labId: "infolab-3-hamming",
    labTitle: "Lab 3: Channel & Hamming ECC",
    sections: [
      {
        id: "info-4-hamming",
        heading: "1. Binary Address Syndromes Inside ECC RAM & Space Probes",
        body: "In **Hamming `(7,4)`**, 3 parity bits sit at indices `1, 2, 4` checking distinct overlapping subsets of the 4 payload bits (`positions 3, 5, 6, 7`). If NO wire flips, parity sums yield syndrome `000`. Flip ANY single bit `j ∈ {1..7}`, and the 3-bit syndrome **`(s3 s2 s1)`** literally spells out the exact binary integer **`j`** so hardware flips it straight back!",
        links: [
          {
            label: "Click Bits to Inject & Auto-Repair Wires",
            description: "Test Hamming (7,4) syndrome diagnosis alongside BSC Capacity C(p)",
            kind: "sandbox",
            action: { tab: "channel-lab", dataBits: "1011", flipPos: 5, bscP: 0.05 },
          },
        ],
      },
    ],
  },
  {
    id: "info-ch5-combinatorics",
    unitId: "info5-combinatorics",
    chapterNum: 5,
    code: "Chapter 5 · Combinatorics & Graphs",
    title: "Birthday Collisions (√N), Pigeonholes & Euler Graph Parity",
    subtitle: "Discrete Invariants Ruling Hash Collisions, Networks & Paths",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "How many random people must enter a room before two share a birthday >50% of the time? Not 183—barely **23**! And why did Königsberg's 7 bridges defeat every walker until Euler?",
    keyTakeaway:
      "Pairwise interactions grow quadratically (`n(n−1)/2`), forcing hash collisions around **`√N`**, while the Handshaking Lemma **`Σ deg(v) = 2|E|`** forbids odd counts of odd-degree nodes.",
    featuredDemoId: "info-channel",
    featuredDemoLabel: "Explore Discrete Diagnostics",
    labId: "infolab-4-discrete",
    labTitle: "Lab 4: Combinatorics & Crypto",
    sections: [
      {
        id: "info-5-graphs",
        heading: "1. Pairwise Explosion & Planar Euler Invariants",
        body: "Because `23` items yield `253` distinct unordered pairs, **Birthday Paradox** collisions dictate why `256`-bit cryptographic hashes deliver `128`-bit collision resistance (`2^128` rather than `2^256`). Across networks, **`Σ deg(v) = 2|E|`** proves an odd-degree bridge vertex count in Euler's **Königsberg** graph (`4 odd nodes`) can never be traversed in one stroke, while planar networks obey **`V − E + F = 2`**.",
      },
    ],
  },
  {
    id: "info-ch6-crypto",
    unitId: "info6-modular-crypto",
    chapterNum: 6,
    code: "Chapter 6 · Modular Clocks & Perfect Secrecy",
    title: "Fermat's Little Theorem, Euler φ(N) & One-Time Pad Entropy",
    subtitle: "Connecting Discrete Number Theory Directly to TLS Security",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Encrypting bank traffic across public fiber requires math anyone can run forward in microseconds yet even supercomputers cannot invert backward—plus Shannon's proof of what 'unbreakable' truly demands.",
    keyTakeaway:
      "Modular primes invert instantly via Fermat **`a^(p−1) ≡ 1 (mod p)`** (while unknown factorings hide `φ(N) = (p−1)(q−1)`), and Shannon proved true Perfect Secrecy requires fresh random keys with **`H(K) >= H(M)`**.",
    featuredDemoId: "info-kl",
    featuredDemoLabel: "Verify Secret Entropy Bounds",
    labId: "infolab-4-discrete",
    labTitle: "Lab 4: Discrete & Modular Drills",
    sections: [
      {
        id: "info-6-otp",
        heading: "1. Why Two-Time Pads Leak Everything",
        body: "Under XOR One-Time Pads (`C = M ⊕ K`), reusing key `K` twice lets any eavesdropper compute **`C₁ ⊕ C₂ = M₁ ⊕ M₂`**, stripping `K` away completely. True unbreakable secrecy demands `I(M; C) = 0`: every ciphertext gives zero Bayesian updates on any message.",
      },
    ],
  },
];
