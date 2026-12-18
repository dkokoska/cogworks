import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { ZkcryptoLabAction } from "../../core/types";

export const ZKCRYPTO_CODEX_CHAPTERS: CodexChapter<ZkcryptoLabAction>[] = [
  {
    id: "zkcrypto-ch1-modular",
    unitId: "zk1-modular-ecc",
    chapterNum: 1,
    code: "Unit 1 · Prime Fields & ECC",
    title: "Modular Arithmetic, Fermat Inverses & Elliptic Curves Over F_p",
    subtitle: "Why Integer Division Over Prime Fields Powers Geometric Trapdoor Groups",
    accent: "#e879f9",
    readMinutes: 6,
    hook: "Over real numbers, doubling a vector just stretches it twice as far—over finite field F_97, doubling leaps unpredictably across the grid!",
    keyTakeaway:
      "Elliptic curves solve $y^2 \\equiv x^3 + ax + b \\pmod p$ with chord-and-tangent **point addition**, creating cyclic groups of prime order $n$ closed under exact **Fermat modular inverses** $a^{p-2} \\bmod p$.",
    featuredDemoId: "zkcrypto-ecc",
    featuredDemoLabel: "Trace Elliptic Hops mod 97",
    labId: "zk-lab-1",
    labTitle: "Lab 1: Elliptic Curve Arithmetic & Cyclic Order Wrap",
    sections: [
      {
        id: "zk-1-field",
        heading: "1. Vertical Reflection Negatives & Cyclic Wrap",
        body: "Because $y^2$ stays invariant under $y \\mapsto p - y$, every point $P=(x,y)$ finds its exact inverse $-P=(x, p-y)$ cleanly—causing scalar $(n-1)G$ to land mirror-opposite generator $G$.",
        links: [
          {
            label: "Launch Elliptic Curve ECDH Explorer",
            description: "Inspect 88 affine points over F_97 and test k=88 cyclic negation",
            kind: "sandbox",
            action: { tab: "ecc-lab", eccPreset: "order_wrap_boundary" },
          },
        ],
      },
    ],
  },
  {
    id: "zkcrypto-ch2-ecdh",
    unitId: "zk2-ecdh-signatures",
    chapterNum: 2,
    code: "Unit 2 · ECDH & ECDSA Nonces",
    title: "Diffie–Hellman Key Agreement & Signature Nonce Disasters",
    subtitle: "Commutative Scalar Hops Over Public Channels & Ephemeral k Reuse Exploits",
    accent: "#f472b6",
    readMinutes: 6,
    hook: "Alice and Bob shout coordinates publicly while Eve listens to every byte—yet they lock onto the exact same shared point $S = d_A d_B G$!",
    keyTakeaway:
      "**ECDH** turns scalar multiplication commutativity $d_A(d_B G) = d_B(d_A G)$ into secret agreement protected by **ECDLP** ($O(\\sqrt{n})$ work), while **ECDSA** leaks private keys instantly if a single nonce $k$ repeats.",
    featuredDemoId: "zkcrypto-ecc",
    featuredDemoLabel: "Run Live ECDH Exchange",
    labId: "zk-lab-2",
    labTitle: "Lab 2: ECDH Key Agreement & Discrete-Log Resistance",
    sections: [
      {
        id: "zk-2-nonce",
        heading: "1. Forward Secrecy vs Reused Ephemeral Nonces",
        body: "Double-and-add computes $kG$ in $O(\\log k)$ time, whereas solving $d_A$ from $A=d_A G$ takes Pollard's rho $O(\\sqrt{n})$. Deterministic **RFC 6979** nonces eliminate hardware RNG repeat leaks.",
        links: [
          {
            label: "Open ECDH Exchange Sandbox",
            description: "Verify Alice = Bob shared secret parity vs blind Eve guess",
            kind: "sandbox",
            action: { tab: "ecc-lab", eccPreset: "ecdh_standard_exchange" },
          },
        ],
      },
    ],
  },
  {
    id: "zkcrypto-ch3-shamir",
    unitId: "zk3-shamir-mpc",
    chapterNum: 3,
    code: "Unit 3 · Shamir Secret Sharing",
    title: "Lagrange Polynomial Thresholds & Unconditional Zero Leakage",
    subtitle: "Why k Shares Recover Secrets Exactly While k−1 Shares Leak Strictly Zero Bits",
    accent: "#38bdf8",
    readMinutes: 7,
    hook: "Hold 2 shares of a 3-of-5 vault and not even an alien supercomputer narrows down the secret by a single candidate!",
    keyTakeaway:
      "**Shamir Secret Sharing** encodes $S = f(0)$ inside a degree-$(k-1)$ polynomial mod $p$. Any $k$ points fix $f(0)$ uniquely via **Lagrange interpolation**, whereas $k-1$ points pass equally through ALL $p$ intercepts.",
    featuredDemoId: "zkcrypto-shamir",
    featuredDemoLabel: "Test k vs k−1 Thresholds",
    labId: "zk-lab-3",
    labTitle: "Lab 3: Shamir Secret Sharing & Zero-Leakage Thresholds",
    sections: [
      {
        id: "zk-3-lagrange",
        heading: "1. Competing Parabolas Prove Information-Theoretic Security",
        body: "Even with $k-1$ true evaluations, picking ANY alternative intercept $S' \\in \\mathbb{F}_{257}$ defines a valid curve hitting those same shares identically—guaranteeing $8.01$ bits of intact entropy.",
        links: [
          {
            label: "Launch Shamir Polynomial Vault",
            description: "Compare 3/5 exact recovery vs 2/3 zero-leakage rival curves",
            kind: "sandbox",
            action: { tab: "shamir-lab", shamirPreset: "short_by_one_zero_leak" },
          },
        ],
      },
    ],
  },
  {
    id: "zkcrypto-ch4-commitments",
    unitId: "zk4-commitments-merkle",
    chapterNum: 4,
    code: "Unit 4 · Commitments & Fiat–Shamir",
    title: "Cryptographic Envelopes, Merkle Trees & Offline Verification",
    subtitle: "Hiding + Binding Guarantees, Logarithmic Inclusion & Random-Oracle Challenges",
    accent: "#2dd4bf",
    readMinutes: 6,
    hook: "How can you lock a choice inside a transparent digital network BEFORE seeing a referee's challenge—and verify a million rows with 20 hashes?",
    keyTakeaway:
      "Commitments enforce **hiding** (randomness blocks guessing) and **binding** (prover can't bait-and-switch). **Fiat–Shamir** replaces interactive verifier randomness cleanly using transcript hash $c = H(\\text{statement} \\parallel \\text{commit})$.",
    featuredDemoId: "zkcrypto-zkp",
    featuredDemoLabel: "Inspect Sealed Node Commitments",
    labId: "zk-lab-4",
    labTitle: "Lab 4: Hiding Commitments & Non-Interactive Soundness",
    sections: [
      {
        id: "zk-4-pedersen",
        heading: "1. Salt Blinding & Pedersen Additive Homomorphism",
        body: "Never hash bare small secrets! Adding a 256-bit random salt—or using elliptic-curve **Pedersen commitments** $C = xG + rH$—prevents dictionary pre-image peeking.",
        links: [
          {
            label: "Open ZKP Graph Commitment Lab",
            description: "See sealed graph vertices hide secret colors until edges open",
            kind: "sandbox",
            action: { tab: "zkp-lab", zkpPreset: "honest_20_rounds" },
          },
        ],
      },
    ],
  },
  {
    id: "zkcrypto-ch5-zkp",
    unitId: "zk5-zkp-snarks",
    chapterNum: 5,
    code: "Unit 5 · Zero-Knowledge & SNARKs",
    title: "Completeness, Exponential Soundness & Simulator Zero Knowledge",
    subtitle: "Graph 3-Coloring Challenge Rounds, Schnorr Proofs & Succinct Polynomial Arguments",
    accent: "#a855f7",
    readMinutes: 7,
    hook: "Why does checking ONE randomly challenged edge of a re-shuffled 3-colored graph 40 times in a row catch liars >99% of the time with ZERO secret leaked?",
    keyTakeaway:
      "Every ZKP balances **Completeness**, exponential **Soundness** $((1 - 1/|E|)^R)$, and **Zero-Knowledge** via a Simulator producing indistinguishable edge pairs with zero witness access; **zk-SNARKs** compress millions of checks into ~200 bytes.",
    featuredDemoId: "zkcrypto-zkp",
    featuredDemoLabel: "Catch a Cheating Prover Live",
    labId: "zk-lab-5",
    labTitle: "Lab 5: Zero-Knowledge Soundness Amplification",
    sections: [
      {
        id: "zk-5-simulator",
        heading: "1. Why Fresh Color Permutations Erase All Secret Structure",
        body: "Only opening edge $(u,v)$ inside a freshly shuffled palette means the verifier sees two independent distinct random colors every step—zero correlation accumulates across 40 rounds.",
        links: [
          {
            label: "Launch 3-Coloring ZKP Soundness Arena",
            description: "Compare Lucky 3-Round Cheat vs 25-Round Detection vs 40-Round Proof",
            kind: "sandbox",
            action: { tab: "zkp-lab", zkpPreset: "cheater_caught_fast" },
          },
        ],
      },
    ],
  },
  {
    id: "zkcrypto-ch6-lattices",
    unitId: "zk6-lattices-lwe",
    chapterNum: 6,
    code: "Unit 6 · Post-Quantum Lattices & LWE",
    title: "Short Orthogonal Bases, Babai Rounding & Learning With Errors",
    subtitle: "Resisting Shor's Algorithm via Closest Vector Geometry & Goldilocks Noise",
    accent: "#fbbf24",
    readMinutes: 8,
    hook: "Drop noise to zero and Gaussian elimination shatters LWE instantly; raise noise past $q/4$ and decryption corrupts—inside the Goldilocks zone, skewed lattices defeat even quantum computers!",
    keyTakeaway:
      "**Babai rounding** recovers noisy lattice targets cleanly ONLY with an orthogonal trapdoor basis (high Hadamard ratio $H \\to 1$). Standard **ML-KEM (Kyber)** relies on Module-LWE inside the Goldilocks noise band immune to Shor's QFT.",
    featuredDemoId: "zkcrypto-lwe",
    featuredDemoLabel: "Break Skewed Bases via Babai",
    labId: "zk-lab-6",
    labTitle: "Lab 6: Post-Quantum Lattices, Babai CVP & LWE Noise",
    sections: [
      {
        id: "zk-6-goldilocks",
        heading: "1. Hadamard Orthogonality Trapdoor & Modular Wraparound",
        body: "Two bases spanning identical lattice grids—$(4,1),(1,4)$ with $H=0.882$ vs skewed $(7,13),(8,17)$ with $H=0.054$—produce wildly different rounding regions around target $t$.",
        links: [
          {
            label: "Launch LWE Lattice & Babai Explorer",
            description: "Toggle Good vs Bad basis at σ=1.4 and sweep Goldilocks noise curve",
            kind: "sandbox",
            action: { tab: "lwe-lab", lwePreset: "bad_basis_babai_fail" },
          },
        ],
      },
    ],
  },
];
