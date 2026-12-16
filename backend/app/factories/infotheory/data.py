"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SRS cards for Information Theory & Discrete Math."""

from __future__ import annotations

from typing import Any

INFO_UNITS: list[dict[str, Any]] = [
    {
        "id": "info1-entropy",
        "code": "Unit 1",
        "title": "Surprise, Shannon Entropy H(X) & Uncertainty Bounds",
        "subtitle": "Measuring Missing Information in Fair Coins, Biased Signals & English Text",
        "duration_min": 20,
        "accent": "#10b981",
        "description": "See why a single rare surprise carries more bits than a guaranteed outcome (-log2 p) and why Shannon Entropy H(X) equals the exact unbreakable floor of lossless compression.",
        "key_concepts": ["Self-Information -log2(p)", "Shannon Entropy H(X)", "Maximum Entropy log2(k)", "Source Redundancy", "Bit as Binary Question"],
    },
    {
        "id": "info2-compression",
        "code": "Unit 2",
        "title": "Prefix Trees, Kraft Inequality & Optimal Huffman Coding",
        "subtitle": "Why Zero-Comma Instant Decodability Tightens Within 1 Bit of H(X)",
        "duration_min": 22,
        "accent": "#34d399",
        "description": "Build optimal binary prefix trees bottom-up: pack frequent letters into 1–2 bits and rare symbols into longer twigs without ever needing delimiter spaces between codewords.",
        "key_concepts": ["Prefix-Free Instant Codes", "Kraft-McMillan Sum <= 1", "Bottom-Up Huffman Tree", "Entropy Source Bound", "LZ77 / Block Asymptotics"],
    },
    {
        "id": "info3-divergence",
        "code": "Unit 3",
        "title": "Cross-Entropy, KL Divergence & Why LLMs Optimize Perplexity",
        "subtitle": "H(P,Q) = H(P) + D_KL(P||Q), Mode Covering vs Seeking & JSD",
        "duration_min": 24,
        "accent": "#6366f1",
        "description": "Unify physics, statistics, and modern Transformer training: minimize the exact extra penalty bits D_KL(P||Q) lost when predicting token probabilities with a model Q.",
        "key_concepts": ["Cross-Entropy Loss", "Forward KL(P||Q) Penalty", "Reverse KL(Q||P) Asymmetry", "Jensen-Shannon Distance", "Perplexity 2^H"],
    },
    {
        "id": "info4-channel",
        "code": "Unit 4",
        "title": "Noisy Channels, Shannon-Hartley C & Hamming (7,4) Repair",
        "subtitle": "How Parity Geometry Turns Corrupted Radio Signals Into Zero-Error Data",
        "duration_min": 24,
        "accent": "#38bdf8",
        "description": "Prove Shannon's miraculous Second Theorem: noise doesn't force errors—it only sets a speed limit C = B log2(1 + SNR), while Hamming parity spheres locate and flip bad bits automatically.",
        "key_concepts": ["Binary Symmetric Channel", "Shannon-Hartley Capacity", "SNR & Spectral Efficiency", "Hamming Distance d_min", "Syndrome (7,4) Correction"],
    },
    {
        "id": "info5-combinatorics",
        "code": "Unit 5",
        "title": "Combinatorics, Pigeonhole Paradoxes & Graph Invariants",
        "subtitle": "Counting Microstates, Handshaking Lemma & Euler Paths",
        "duration_min": 20,
        "accent": "#f59e0b",
        "description": "Bridge Boltzmann thermodynamics S = k ln W straight to Shannon bits: master permutations, Binomial nCk microstates, Pigeonhole collisions, and Eulerian graph degree parity.",
        "key_concepts": ["Binomial Coefficient nCk", "Birthday Paradox √N", "Pigeonhole Proof", "Graph Handshake Σdeg = 2E", "Inclusion-Exclusion"],
    },
    {
        "id": "info6-modular-crypto",
        "code": "Unit 6",
        "title": "Modular Arithmetic, Fermat/Euler Traps & Public-Key Bits",
        "subtitle": "Discrete One-Way Clocks Powering Signatures, Diffie-Hellman & RSA",
        "duration_min": 22,
        "accent": "#a855f7",
        "description": "Use Euclidean GCD, modular inverses, and Fermat's Little Theorem a^(p-1) ≡ 1 (mod p) to turn elementary integer arithmetic into unbreakable modern cryptographic asymmetry.",
        "key_concepts": ["Clock Modulo Congruences", "Extended Euclidean GCD", "Fermat & Euler φ(n)", "Diffie-Hellman Group", "Discrete Entropy Bits"],
    },
]

INFO_LABS: list[dict[str, Any]] = [
    {
        "id": "infolab-1-huffman",
        "unit_id": "info2-compression",
        "title": "Lab 1 · Compress Skewed vs Uniform Text Against Shannon Bound H(X)",
        "difficulty": "Foundational",
        "duration_min": 9,
        "goal": "See uniform symbols saturate log2(k) while skewed text drops smoothly toward H(X) via Huffman bits.",
        "steps": [
            {"id": "info1-s1", "title": "Inspect Skewed String Compression", "instruction": "Open Entropy & Huffman Lab with 'AAAAAAAAAABBBBCCDE' and compare Huffman avg length vs Fixed 3-bit code.", "intuition": "Giving frequent 'A' a 1-bit code ('0') while pushing rare 'D'/'E' deeper saves >40% space without ambiguity.", "takeaway": "Optimal prefix code lengths track -log2(p_i) cleanly.", "action": {"tab": "entropy-lab", "sampleText": "AAAAAAAAAABBBBCCDE"}},
            {"id": "info1-s2", "title": "Saturate Maximum Entropy on Uniform Coins/Dice", "instruction": "Set text to equal frequency 'AAAABBBBCCCCDDDD' and verify H(X) hits exactly 2.000 bits.", "intuition": "When all k outcomes are equally likely, no symbol deserves shorter twigs—redundancy drops cleanly to 0%.", "takeaway": "Maximum uncertainty equals log2(k) bits per symbol.", "action": {"tab": "entropy-lab", "sampleText": "AAAABBBBCCCCDDDD"}},
        ],
    },
    {
        "id": "infolab-2-kl",
        "unit_id": "info3-divergence",
        "title": "Lab 2 · Blow Up Cross-Entropy & Compare Forward vs Reverse KL",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "See why underestimating high-probability tokens spikes LLM Cross-Entropy & Perplexity brutally.",
        "steps": [
            {"id": "info2-s1", "title": "Trigger a Confident Hallucination Penalty", "instruction": "Open KL & Perplexity Lab with True P = [0.75, 0.15, 0.08, 0.02] and Model Q = [0.04, 0.46, 0.30, 0.20].", "intuition": "Because Token A happens 75% of the time yet Model Q assigns only 4% odds, surprise -log2(0.04) ≈ 4.64 bits pushes KL(P||Q) sky-high while Forward vs Reverse KL diverge strongly!", "takeaway": "Forward KL(P||Q) heavily punishes zero-probability blindspots ('mode-covering').", "action": {"tab": "kl-lab", "pWeights": [0.75, 0.15, 0.08, 0.02], "qWeights": [0.04, 0.46, 0.3, 0.2]}},
            {"id": "info2-s2", "title": "Calibrate Model Q to Match True P", "instruction": "Match Q closely to P and watch D_KL -> 0.0 bits and Perplexity hit 2^H(P).", "intuition": "Cross-entropy H(P, Q) reaches its unbreakable minimum H(P) exclusively when Q = P everywhere.", "takeaway": "Training an LLM with Cross-Entropy literally minimizes KL(Data || Model).", "action": {"tab": "kl-lab", "pWeights": [0.7, 0.2, 0.08, 0.02], "qWeights": [0.7, 0.2, 0.08, 0.02]}},
        ],
    },
    {
        "id": "infolab-3-hamming",
        "unit_id": "info4-channel",
        "title": "Lab 3 · Corrupt Any Wire & Auto-Repair With Hamming (7,4) Syndrome",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Flip any single bit across the 7-bit codeword and verify the 3 parity equations point directly to the damaged index.",
        "steps": [
            {"id": "info3-s1", "title": "Flip Bit Position 5 Inside Hamming (7,4)", "instruction": "Open Channel & Hamming Lab, enter data '1011', and flip bit position 5.", "intuition": "Three overlapping parity checks encode the exact binary address (101₂ = 5!) of whichever single wire flipped in transit!", "takeaway": "Just 3 parity bits give 2³ - 1 = 7 unique non-zero single-bit error pointers.", "action": {"tab": "channel-lab", "dataBits": "1011", "flipPos": 5, "bscP": 0.05}},
            {"id": "info3-s2", "title": "Crush Capacity on a Pure Coin-Flip Channel (p = 0.50)", "instruction": "Push BSC Bit-Flip Noise p to 0.50 and verify Channel Capacity hits 0.000 bits.", "intuition": "When outputs are 50/50 independent of inputs, Mutual Information vanishes completely—no clever code can salvage even 1 bit/sec.", "takeaway": "Noise sets an exact non-zero rate ceiling below p=0.50, crashing to zero only at pure randomness.", "action": {"tab": "channel-lab", "bscP": 0.50}},
        ],
    },
    {
        "id": "infolab-4-discrete",
        "unit_id": "info5-combinatorics",
        "title": "Lab 4 · Drill Combinatorics, Entropy & Modular Cryptography",
        "difficulty": "Core",
        "duration_min": 8,
        "goal": "Synthesize Birthday bounds, Pigeonhole proofs, Huffman inequalities & Hamming distances.",
        "steps": [
            {"id": "info4-s1", "title": "Test Units 1–6 Diagnostics", "instruction": "Solve Info Theory & Discrete Math quizzes in Proving Grounds.", "intuition": "Entropy, cross-entropy, and syndrome geometry tie LLM scaling straight into error-free Wi-Fi and cryptography.", "takeaway": "Information is a physical, countable resource—never hand-wavy prose.", "action": {"tab": "drills", "unitId": "info1-entropy"}},
        ],
    },
]

INFO_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "info-q01", "unit_id": "info1-entropy", "question": "If an independent event has probability p = 1/32, how many bits of Shannon Self-Information I(x) = -log2(p) does observing it convey?", "options": ["1 bit", "3 bits", "5 bits", "32 bits"], "correct_index": 2, "explanation": "-log2(1/32) = log2(32) = 5 bits—cutting uncertainty in half 5 binary yes/no times cleanly."},
    {"id": "info-q02", "unit_id": "info1-entropy", "question": "For a 4-symbol alphabet, when does Shannon Entropy H(X) achieve its global MAXIMUM of 2.0 bits/symbol?", "options": ["When one symbol occurs 97% of the time", "When all 4 symbols have identical probability (0.25 each)", "When probabilities alternate 0.4, 0.4, 0.1, 0.1", "When alphabet drops to 2 symbols"], "correct_index": 1, "explanation": "Uniformity maximizes uncertainty: H_max = log2(k) = log2(4) = 2.0 bits; any bias introduces compressible predictability."},
    {"id": "info-q03", "unit_id": "info2-compression", "question": "Why MUST a streamable binary Huffman dictionary obey the Prefix-Free property (no codeword is the start of any other)?", "options": ["To use fewer ASCII characters", "So a receiver decodes continuous bitstreams left-to-right instantly with zero punctuation commas between codewords!", "To satisfy RSA prime factorization", "To equalize all bit lengths"], "correct_index": 1, "explanation": "Placing all symbols strictly on leaves of a binary tree guarantees instant unambiguous boundary detection on streaming bits."},
    {"id": "info-q04", "unit_id": "info2-compression", "question": "What does Kraft-McMillan's inequality Σ 2^(-l_i) <= 1 constrain?", "options": ["Maximum clock speed of CPUs", "The exact set of integer codeword lengths (l_1, ..., l_k) that can form ANY valid uniquely decodable binary code!", "TCP congestion window ramp rate", "Maximum graph chromatic number"], "correct_index": 1, "explanation": "Choosing one super-short 1-bit codeword ('0') consumes 2^(-1) = half of the entire infinite prefix-tree budget forever!"},
    {"id": "info-q05", "unit_id": "info3-divergence", "question": "Write the fundamental identity linking Cross-Entropy H(P, Q), true source entropy H(P), and KL Divergence:", "options": ["H(P, Q) = H(P) · D_KL(P||Q)", "H(P, Q) = H(P) + D_KL(P||Q)", "D_KL(P||Q) = D_KL(Q||P) always", "H(P, Q) = H(P) − H(Q)"], "correct_index": 1, "explanation": "Training a neural language model to minimize Cross-Entropy H(P,Q) drops KL divergence to zero since source H(P) is fixed."},
    {"id": "info-q06", "unit_id": "info3-divergence", "question": "What intuitive meaning does an LLM achieving Perplexity = 8.0 on held-out text have?", "options": ["8 parameters remain active", "On average the model is just as uncertain at every next token as rolling a fair 8-sided uniform die (H = 3.0 bits/token)!", "Tokens repeat every 8 bytes", "Context window is 8 tokens"], "correct_index": 1, "explanation": "Perplexity = 2^H(P, Q) converts logarithmic cross-entropy bits cleanly back into effective branching factor."},
    {"id": "info-q07", "unit_id": "info4-channel", "question": "If you double Channel Signal-to-Noise Ratio (SNR) linearly from 3 to 7 in Shannon-Hartley C = B log2(1 + SNR), how does max bit rate grow?", "options": ["Bit rate multiplies 7x", "Bit rate rises slowly & logarithmically (2 -> 3 bits/s/Hz)—whereas doubling Bandwidth B doubles Mbps linearly!", "Bit rate crashes to zero", "Bandwidth stops mattering"], "correct_index": 1, "explanation": "Bandwidth scales capacity linearly, whereas raw power amplification yields diminishing logarithmic returns."},
    {"id": "info-q08", "unit_id": "info4-channel", "question": "What minimum Hamming distance d_min between all valid codewords is required to guarantee single-bit error CORRECTION (not merely detection)?", "options": ["d_min >= 1", "d_min >= 2", "d_min >= 3 (non-overlapping radius-1 spheres around every valid codeword!)", "d_min >= 7"], "correct_index": 2, "explanation": "To correct t errors unambiguously, radius-t Hamming spheres cannot touch: d_min >= 2t + 1, so t = 1 needs d_min >= 3."},
    {"id": "info-q09", "unit_id": "info5-combinatorics", "question": "Under the Birthday Paradox, roughly how many random people/hashes out of N = 365 possibilities are needed before collision probability crosses 50%?", "options": ["~183 (N/2)", "~23 (~√N scaling from pairwise comparisons C(n,2))", "~364", "~365"], "correct_index": 1, "explanation": "Collisions grow quadratically with pairs n(n-1)/2; 23 people already generate 253 distinct pairs against 365 days (>50% odds!)."},
    {"id": "info-q10", "unit_id": "info5-combinatorics", "question": "Why is it mathematically IMPOSSIBLE for a city graph to have 3 odd-degree intersections while keeping every other intersection even?", "options": ["Roads cannot cross bridges", "By the Handshaking Lemma (Σ deg(v) = 2|E|), total vertex degrees must be EVEN, forcing an EVEN count of odd-degree nodes!", "Graph girth drops below 3", "Shortest paths break Dijkstra"], "correct_index": 1, "explanation": "Every edge contributes +1 to two endpoints (+2 total), making an odd number of odd-degree vertices strictly impossible."},
    {"id": "info-q11", "unit_id": "info6-modular-crypto", "question": "By Fermat's Little Theorem, for any prime p and integer a not divisible by p, what does a^(p−1) mod p always equal?", "options": ["0", "1", "p − 1", "a"], "correct_index": 1, "explanation": "a^(p−1) ≡ 1 (mod p) — giving an instant modular multiplicative inverse a^(p−2) mod p used directly inside ECC & RSA math."},
    {"id": "info-q12", "unit_id": "info6-modular-crypto", "question": "Which statement captures Shannon's theorem on the One-Time Pad (Vernam Cipher) for Perfect Secrecy?", "options": ["Ciphertext must equal plaintext length + 1 bit", "Key must be truly random, used strictly ONCE, and at least as long as the plaintext (H(K) >= H(M))", "Reusing a strong key 10 times still hides everything", "Key can use simple English text cleanly"], "correct_index": 1, "explanation": "Perfect Secrecy requires I(M; C) = 0: every possible plaintext of length L remains equally likely given ciphertext C, forcing uniform key entropy >= message entropy."},
]

INFO_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "info-rub-1", "unit_id": "info2-compression", "topic": "Shannon Entropy Bound vs Prefix-Free Huffman Trees", "prompt": "Explain why lossless compression can NEVER beat Shannon Entropy H(X) on average across i.i.d. draws, and how prefix-free Huffman trees approach H(X) without space delimiters.", "rubric_criteria": ["Defines self-information -log2(p_i) and expected bits H(X) = -Σ p_i log2(p_i)", "Explains Kraft inequality / binary leaf prefix trees guaranteeing unambiguous instantaneous decoding", "Notes per-symbol integer rounding adds < 1 bit overhead (vanishing cleanly via block coding)"], "model_answer": "Each event of probability p_i carries -log2(p_i) bits of surprise, making weighted average H(X) the fundamental lower bound set by Kraft-McMillan prefix-tree leaf budgets. Placing all symbols on tree leaves prevents any codeword from prefixing another so zero separators are needed. Huffman builds that tree bottom-up, hitting exact H(X) for powers-of-two distributions and staying strictly within [H(X), H(X)+1) otherwise."},
    {"id": "info-rub-2", "unit_id": "info3-divergence", "topic": "Why Cross-Entropy & Forward KL(P||Q) Train Transformers", "prompt": "Explain why language models minimize Cross-Entropy H(P, Q), define Perplexity 2^H intuitively, and contrast Forward KL(P||Q) against Reverse KL(Q||P) asymmetry.", "rubric_criteria": ["Writes H(P, Q) = H(P) + D_KL(P||Q), showing fixed data entropy H(P) turns loss reduction into minimizing KL(P||Q)", "Defines Perplexity = 2^H(P,Q) as effective uniform branching ambiguity per token", "Contrasts Forward KL (mode-covering: explodes if Q=0 where P>0) vs Reverse KL (mode-seeking: avoids placing Q mass in empty regions)"], "model_answer": "Minimizing Cross-Entropy H(P,Q) during LLM next-token training is identical to minimizing Forward KL(P||Q) since data entropy H(P) cannot change. Because Forward KL weights errors by true probability P, any rare mistake where the model gives near-zero probability to real speech blows up loss cleanly (mode-covering). Exchanging P and Q (Reverse KL) instead penalizes hallucinating into impossible modes (mode-seeking)."},
    {"id": "info-rub-3", "unit_id": "info4-channel", "topic": "How Hamming (7,4) Corrects Single-Bit Noise Cleanly", "prompt": "Explain how 3 overlapping parity bits turn a 4-bit payload into a 7-bit codeword capable of pinpointing and fixing ANY 1-bit flip—connecting it to d_min >= 3.", "rubric_criteria": ["Places 3 parity bits (2⁰, 2¹, 2²) covering intersecting data positions to form syndrome s3 s2 s1", "Shows zero errors yield syndrome 000 while flipping bit j produces the binary index j itself (1..7)", "Explains distance d_min = 3 guarantees radius-1 Hamming balls never overlap across distinct codewords"], "model_answer": "Hamming (7,4) places parity bits at powers-of-two indices 1, 2, 4 so each data bit belongs to a unique binary subset of parity checks. Computing parity sums at the receiver yields a 3-bit syndrome (s3 s2 s1): 000 means intact transmission, whereas any single flip anywhere produces the exact 1..7 binary address of the flipped wire! Because all valid 16 codewords sit at minimum Hamming distance 3 apart, every single-bit error falls cleanly inside one nearest neighbor sphere."},
    {"id": "info-rub-4", "unit_id": "info5-combinatorics", "topic": "Birthday Collisions √N & One-Time Pad Security", "prompt": "Explain why 256-bit hashes offer 128-bit collision resistance (Birthday scaling), and prove why reusing a One-Time Pad key breaks Shannon's Perfect Secrecy immediately.", "rubric_criteria": ["Derives ~√N scaling from C(n,2) pairwise comparisons matching Birthday collisions", "Explains XORing two ciphertexts with the same key gives C1 ⊕ C2 = M1 ⊕ M2 cleanly canceling the key", "Restates Shannon's condition: independent fresh uniform random key entropy >= message entropy"], "model_answer": "Collisions require any PAIR among n sampled items to match—because n items yield n(n−1)/2 pairs, collisions exceed 50% once n crosses ~√N, halving effective hash bits against collision attacks. Meanwhile, XOR-based One-Time Pads obey Perfect Secrecy only when each key bit is uniform random and never reused: encrypting two messages with one pad yields C1 ⊕ C2 = M1 ⊕ M2, exposing overlapping language structure immediately."},
]

INFO_SRS_CARDS: list[dict[str, str]] = [
    {"id": "info-srs-01", "unit_id": "info1-entropy", "topic": "Self-Information Bits", "difficulty": "easy", "card_type": "Formula", "front": "Define Shannon Self-Information I(x) of an event occurring with probability p.", "back": "I(x) = -log2(p) = log2(1/p) bits! Rare p=1/16 surprises carry 4 bits; guaranteed p=1 outcomes carry 0 bits.", "hint": "Binary log of inverse probability", "formula_or_smiles": "I(x) = -log2(p)"},
    {"id": "info-srs-02", "unit_id": "info1-entropy", "topic": "Shannon Entropy Formula", "difficulty": "easy", "card_type": "Formula", "front": "Write Shannon's formula for average expected information H(X) across probabilities p_1..p_k.", "back": "H(X) = -Σ p_i log2(p_i) = Σ p_i log2(1/p_i) bits/symbol.", "hint": "Expected surprise", "formula_or_smiles": "H(X) = -Σ p_i log2(p_i)"},
    {"id": "info-srs-03", "unit_id": "info1-entropy", "topic": "Maximum Entropy Uniformity", "difficulty": "easy", "card_type": "Concept", "front": "When does discrete distribution H(X) across k states hit its strict maximum, and what value?", "back": "When completely uniform (p_i = 1/k everywhere), hitting H_max = log2(k) bits!", "hint": "Zero bias = peak uncertainty", "formula_or_smiles": "max H(X) = log2(k)"},
    {"id": "info-srs-04", "unit_id": "info1-entropy", "topic": "Gibbs-Shannon Bridge", "difficulty": "medium", "card_type": "Bridge", "front": "How do statistical thermodynamics Boltzmann/Gibbs entropy and Shannon entropy match formally?", "back": "Same functional form S = -k_B Σ p_i ln(p_i): counting equiprobable microstates W yields k_B ln W <-> Shannon H = log2 W bits!", "hint": "Same log-count of microstates", "formula_or_smiles": "S = k_B ln W <-> H = log2 W"},
    {"id": "info-srs-05", "unit_id": "info2-compression", "topic": "Prefix-Free Decoding Rule", "difficulty": "easy", "card_type": "Concept", "front": "What structural rule defines a Prefix-Free (Instantaneous) binary code?", "back": "NO codeword is the leading prefix of any other codeword (all symbols sit strictly at leaves of a binary tree), eliminating commas completely.", "hint": "Leaves-only binary tree", "formula_or_smiles": "Zero Prefix Overlap"},
    {"id": "info-srs-06", "unit_id": "info2-compression", "topic": "Kraft-McMillan Inequality", "difficulty": "medium", "card_type": "Formula", "front": "State the exact Kraft inequality constraint governing all uniquely decodable binary lengths l_1..l_k.", "back": "Σ 2^(-l_i) <= 1 — shorter lengths consume exponentially larger fractions of the coding tree!", "hint": "Sum of 2^(-length) <= 1", "formula_or_smiles": "Σ 2^(-l_i) <= 1"},
    {"id": "info-srs-07", "unit_id": "info2-compression", "topic": "Huffman Optimality Bound", "difficulty": "medium", "card_type": "Rule", "front": "Between what tight theoretical bounds does optimal per-symbol Huffman average length L always fall?", "back": "H(X) <= L < H(X) + 1 bit/symbol (hitting L == H(X) cleanly whenever all probabilities are powers of 1/2!).", "hint": "At most 1 integer-rounding bit", "formula_or_smiles": "H(X) <= L_huff < H(X) + 1"},
    {"id": "info-srs-08", "unit_id": "info2-compression", "topic": "Data Processing Inequality", "difficulty": "medium", "card_type": "Rule", "front": "What does the Data Processing Inequality say about transforming X -> Y -> Z?", "back": "I(X; Z) <= I(X; Y) — NO clever deterministic or noisy post-processing function can ever manufacture brand-new information about X!", "hint": "Post-processing can only lose or keep bits", "formula_or_smiles": "I(X; f(Y)) <= I(X; Y)"},
    {"id": "info-srs-09", "unit_id": "info3-divergence", "topic": "Cross-Entropy Decomposition", "difficulty": "easy", "card_type": "Formula", "front": "Decompose Cross-Entropy H(P, Q) into True Source Entropy and KL Divergence.", "back": "H(P, Q) = H(P) + D_KL(P || Q) — extra penalty bits paid because predictions followed Q instead of true P!", "hint": "True floor + divergence tax", "formula_or_smiles": "H(P, Q) = H(P) + D_KL(P||Q)"},
    {"id": "info-srs-10", "unit_id": "info3-divergence", "topic": "KL Asymmetry (Mode-Covering vs Seeking)", "difficulty": "medium", "card_type": "Distinction", "front": "Why is D_KL(P || Q) != D_KL(Q || P), and how do they differ when optimizing Q against bimodal P?", "back": "Forward KL(P||Q) averages under P -> forbids Q=0 anywhere P>0 ('mode-covering'). Reverse KL(Q||P) averages under Q -> avoids Q>0 where P≈0 ('mode-seeking').", "hint": "Zero Q under real P vs Zero P under guessed Q", "formula_or_smiles": "D_KL(P||Q) != D_KL(Q||P)"},
    {"id": "info-srs-11", "unit_id": "info3-divergence", "topic": "Perplexity Interpretation", "difficulty": "easy", "card_type": "Formula", "front": "How does LLM Perplexity relate mathematically to token Cross-Entropy H(P, Q)?", "back": "Perplexity = 2^H(P,Q) (or e^H in nats)—meaning a Perplexity of 12 equals the average uncertainty of guessing uniformly among 12 tokens!", "hint": "2 to the cross-entropy power", "formula_or_smiles": "PPL = 2^H(P, Q)"},
    {"id": "info-srs-12", "unit_id": "info3-divergence", "topic": "Jensen-Shannon Divergence", "difficulty": "medium", "card_type": "Concept", "front": "How does Jensen-Shannon Divergence (JSD) turn asymmetric KL into a symmetric bounded distance metric?", "back": "Mix M = ½(P + Q) and average: JSD(P, Q) = ½ D_KL(P||M) + ½ D_KL(Q||M) — cleanly symmetric & strictly bounded in [0, 1] bits!", "hint": "Symmetric average against midpoint M", "formula_or_smiles": "0 <= JSD(P, Q) <= 1 bit"},
    {"id": "info-srs-13", "unit_id": "info4-channel", "topic": "Shannon-Hartley Capacity", "difficulty": "easy", "card_type": "Formula", "front": "State the Shannon-Hartley theorem for maximum error-free bits/sec C across Bandwidth B with Signal-to-Noise SNR.", "back": "C = B · log2(1 + S/N) bits/sec — pushing past C guarantees errors; staying strictly below C permits arbitrarily low error via coding!", "hint": "B times log2(1 + SNR)", "formula_or_smiles": "C = B log2(1 + S/N)"},
    {"id": "info-srs-14", "unit_id": "info4-channel", "topic": "Binary Symmetric Channel Capacity", "difficulty": "medium", "card_type": "Formula", "front": "For a Binary Symmetric Channel that flips bits with probability p, write exact channel capacity C_BSC.", "back": "C = 1 − H₂(p) = 1 + p log2(p) + (1−p) log2(1−p) — dropping smoothly to 0 bits/use at p = 0.50!", "hint": "1 minus binary noise entropy", "formula_or_smiles": "C_BSC = 1 - H₂(p)"},
    {"id": "info-srs-15", "unit_id": "info4-channel", "topic": "Hamming Distance & t-Error Repair", "difficulty": "medium", "card_type": "Rule", "front": "What minimum Hamming distance d_min between codewords allows Detecting d errors vs Correcting t errors?", "back": "Detect up to t errors: d_min >= t + 1. Correct up to t errors: d_min >= 2t + 1 (e.g., d_min = 3 repairs any 1-bit flip!).", "hint": "Spheres of radius t cannot overlap", "formula_or_smiles": "Detect t+1 | Correct 2t+1"},
    {"id": "info-srs-16", "unit_id": "info4-channel", "topic": "Hamming (7,4) Syndrome Magic", "difficulty": "medium", "card_type": "ECC", "front": "In Hamming (7,4), why do parity positions 1, 2, 4 give a 3-bit syndrome (s3 s2 s1) pointing straight to the broken wire?", "back": "Every position 1..7 is assigned to the exact parity checks matching its 1-bits in binary—so syndrome bits literally spell the 1-indexed binary address of a 1-bit flip!", "hint": "Syndrome == binary bit index", "formula_or_smiles": "pos = s1 + 2·s2 + 4·s3"},
    {"id": "info-srs-17", "unit_id": "info5-combinatorics", "topic": "Combinations nCk Symmetry", "difficulty": "easy", "card_type": "Formula", "front": "Write the Binomial Coefficient C(n, k) formula and explain why C(n, k) == C(n, n−k).", "back": "n! / (k! (n−k)!): choosing k winners leaves exact unique subset of (n−k) non-chosen items symmetrically.", "hint": "Divide out k! orderings", "formula_or_smiles": "C(n, k) = n! / (k!(n-k)!)"},
    {"id": "info-srs-18", "unit_id": "info5-combinatorics", "topic": "Birthday Paradox √N Rule", "difficulty": "easy", "card_type": "Concept", "front": "Why do hash or birthday collisions emerge around √N draws rather than N/2 draws?", "back": "Distinct unordered pairs scale quadratically as n(n−1)/2 ≈ n²/2 — colliding with N spaces once n ≈ 1.18 √N!", "hint": "Pairs scale as n squared", "formula_or_smiles": "n_50% ≈ 1.18 √N"},
    {"id": "info-srs-19", "unit_id": "info5-combinatorics", "topic": "Handshaking Graph Parity", "difficulty": "easy", "card_type": "Rule", "front": "State the Handshaking Lemma for any undirected graph with edges |E| and explain its odd-degree corollary.", "back": "Σ deg(v) = 2|E| — since total degree sum is always EVEN, any finite graph must hold an EVEN count of odd-degree vertices.", "hint": "Each edge adds +2 endpoints", "formula_or_smiles": "Σ deg(v) = 2|E|"},
    {"id": "info-srs-20", "unit_id": "info5-combinatorics", "topic": "Euler's Circuit / Bridges Rule", "difficulty": "medium", "card_type": "Graph Theory", "front": "When can a connected graph be traced in one continuous pen stroke crossing EVERY edge once (Eulerian Trail vs Circuit)?", "back": "Closed Circuit (return home): ALL vertices have even degree. Open Trail (different start/end): EXACTLY 0 or 2 odd-degree vertices!", "hint": "Königsberg had 4 odd nodes -> impossible", "formula_or_smiles": "Odd Vertices ∈ {0, 2}"},
    {"id": "info-srs-21", "unit_id": "info6-modular-crypto", "topic": "Fermat's Little Theorem", "difficulty": "medium", "card_type": "Formula", "front": "State Fermat's Little Theorem for prime p and coprime base a.", "back": "a^(p−1) ≡ 1 (mod p), guaranteeing modular multiplicative inverse a^(−1) ≡ a^(p−2) mod p instantaneously!", "hint": "Order divides p-1", "formula_or_smiles": "a^(p-1) ≡ 1 (mod p)"},
    {"id": "info-srs-22", "unit_id": "info6-modular-crypto", "topic": "Euler Totient φ(p·q) RSA Trapdoor", "difficulty": "medium", "card_type": "Crypto", "front": "Why does knowing private prime factors p, q of N = p·q unlock RSA decryption exponent d effortlessly?", "back": "Public e inverts modulo Euler's totient φ(N) = (p−1)(q−1): knowing p, q computes φ(N) instantly to solve e·d ≡ 1 mod φ(N); outsiders only see N!", "hint": "Secret is φ(N) = (p-1)(q-1)", "formula_or_smiles": "e·d ≡ 1 mod (p-1)(q-1)"},
    {"id": "info-srs-23", "unit_id": "info6-modular-crypto", "topic": "One-Time Pad Perfect Secrecy", "difficulty": "easy", "card_type": "Concept", "front": "Under Shannon's secrecy theorem, why does XORing two plaintexts with the same One-Time Pad destroy security?", "back": "C₁ ⊕ C₂ = (M₁ ⊕ K) ⊕ (M₂ ⊕ K) = M₁ ⊕ M₂ cancels the key completely! True Perfect Secrecy demands H(K) >= H(M) with strict single-use random keys.", "hint": "C1 xor C2 cancels K", "formula_or_smiles": "C1 ⊕ C2 = M1 ⊕ M2"},
    {"id": "info-srs-24", "unit_id": "info6-modular-crypto", "topic": "Planar Graph Euler Formula", "difficulty": "easy", "card_type": "Topology", "front": "State Euler's Polyhedral Formula linking Vertices V, Edges E, and Faces F on any connected planar graph.", "back": "V − E + F = 2 (counting the outer infinite face)—guaranteeing planar maps never need more than 4 colors!", "hint": "Cube: 8 - 12 + 6 = 2", "formula_or_smiles": "V − E + F = 2"},
]

INFO_IDENTITIES: list[dict[str, str]] = [
    {"name": "Shannon Entropy", "formula": "H(X) = -Σ p_i log2(p_i)", "meaning": "Minimum average bits/symbol needed to encode an i.i.d. discrete source losslessly."},
    {"name": "Cross-Entropy & KL", "formula": "H(P, Q) = H(P) + D_KL(P || Q)", "meaning": "Loss function trained directly inside LLMs; extra D_KL bits measure forecast mismatch."},
    {"name": "Perplexity", "formula": "PPL = 2^H(P, Q)", "meaning": "Effective number of uniform random candidate tokens the model confuses per step."},
    {"name": "Shannon-Hartley Capacity", "formula": "C = B log2(1 + S/N)", "meaning": "Hard speed limit (bits/s) of reliable communication over noisy analog bandwidth B."},
    {"name": "Binary Symmetric Capacity", "formula": "C(p) = 1 − H₂(p)", "meaning": "Channel rate drops from 1 bit at p=0 cleanly to 0 bits at p=0.5 coin-flip noise."},
    {"name": "Hamming Error Bound", "formula": "d_min >= 2t + 1", "meaning": "Disjoint distance-t spheres let syndrome algebra pinpoint & invert corrupted bits."},
]

INFO_PARADOXES: list[dict[str, str]] = [
    {"title": "Noise Never Forces Errors Below Capacity", "paradox": "Prior to 1948, engineers believed noisy wires ALWAYS cause unfixable errors at ANY speed unless you slow transmission down to zero.", "resolution": "Shannon proved random block/parity codes achieve arbitrarily tiny error probability all the way up to speed C = B log2(1 + S/N)!"},
    {"title": "23 People Beat 50% Birthday Odds", "paradox": "365 days seems huge—why do just 23 people already clear 50% collision probability?", "resolution": "23 people create 23×22/2 = 253 distinct pairwise checks, scaling collisions quadratically via O(√N) rather than O(N)!"},
    {"title": "Two-Time Pad Cancels Completely", "paradox": "A truly unbreakable random key still fails instantly if reused across just two short messages.", "resolution": "C1 ⊕ C2 cancels K out algebraically, exposing M1 ⊕ M2 directly to crib-dragging cryptanalysis."},
    {"title": "Post-Processing Can Never Create Bits", "paradox": "Can smart deep-learning sharpening or denoising invent missing source signal destroyed upstream?", "resolution": "No! By Data Processing Inequality I(X; f(Y)) <= I(X; Y): priors make guesses prettier, never adding raw mutual information."},
]

INFO_THINKERS: list[dict[str, str]] = [
    {"id": "shannon", "name": "Claude Shannon", "era": "1916–2001", "tradition": "Founder of Information Theory", "core_idea": "Unified Boolean switching circuits, entropy compression bounds, noisy channel capacity & cryptographic secrecy in 1948."},
    {"id": "huffman", "name": "David Huffman", "era": "1925–1999", "tradition": "Optimal Prefix Coding", "core_idea": "Solved his MIT term paper by reversing Shannon-Fano top-down splits into optimal bottom-up binary leaf merging."},
    {"id": "hamming", "name": "Richard Hamming", "era": "1915–1998", "tradition": "Error-Correcting Geometry", "core_idea": "Frustrated by weekend relay punch-card halts, invented Hamming distance spheres & (7,4) syndrome self-healing."},
    {"id": "kullback_leibler", "name": "Solomon Kullback & Richard Leibler", "era": "1951", "tradition": "Relative Entropy", "core_idea": "Defined directed divergence D_KL(P||Q) quantifying how many extra bits a wrong distribution Q wastes relative to P."},
    {"id": "euler", "name": "Leonhard Euler", "era": "1707–1783", "tradition": "Graph & Number Theory", "core_idea": "Founded graph theory via Königsberg degree parity, proved V−E+F=2, and generalized Fermat's totient φ(n)."},
]

INFO_GLOSSARY: list[dict[str, str]] = [
    {"term": "Shannon Entropy", "category": "Information Theory", "intuition": "Expected bits of missing information -Σ p_i log2(p_i) governing optimal lossless compression."},
    {"term": "Huffman Coding", "category": "Data Compression", "intuition": "Bottom-up greedy binary prefix tree giving frequent symbols ultra-short bit sequences without delimiters."},
    {"term": "KL Divergence", "category": "Statistical Divergence", "intuition": "Asymmetric extra cross-entropy tax Σ p_i log2(p_i / q_i) lost when assuming distribution Q instead of true P."},
    {"term": "Perplexity", "category": "LLMs & Information", "intuition": "2^H(P,Q) expressing language model cross-entropy bits as an equivalent uniform die size."},
    {"term": "Hamming Code", "category": "Error Correction", "intuition": "Overlapping binary parity checks whose syndrome directly spells the 1-based address of any corrupted wire."},
    {"term": "Shannon-Hartley Capacity", "category": "Channel Limits", "intuition": "Exact speed wall C = B log2(1 + S/N) separating error-free transmission from unavoidable loss."},
    {"term": "Birthday Paradox", "category": "Combinatorics", "intuition": "O(√N) collision threshold driven by quadratic C(n,2) unordered pairs—crucial to cryptographic hash sizing."},
    {"term": "Fermat's Little Theorem", "category": "Number Theory", "intuition": "a^(p−1) ≡ 1 (mod p), furnishing fast modular inverses behind public-key RSA & Diffie-Hellman."},
]

INFO_LIBRARY: list[dict[str, str]] = [
    {"title": "Elements of Information Theory", "author": "Thomas M. Cover & Joy A. Thomas", "category": "Canonical Textbook", "why": "Gold-standard intuition and clean proofs uniting entropy, Huffman, KL asymptotics, and Gaussian channels."},
    {"title": "Information Theory, Inference, and Learning Algorithms", "author": "David J. C. MacKay", "category": "Masterpiece Synthesis", "why": "Connects Shannon bits, Hamming/LDPC codes, Bayes inference & neural nets cleanly in one unforgettable arc."},
    {"title": "The Information", "author": "James Gleick", "category": "Intellectual History", "why": "Traces information from talking drums and Babbage engines straight into Shannon, DNA & black-hole entropy."},
    {"title": "Discrete Mathematics and Its Applications", "author": "Kenneth H. Rosen", "category": "Discrete Core", "why": "Crystal-clear foundations for counting, Pigeonhole proofs, Euler graphs, congruences & cryptographic primes."},
]


def get_full_infotheory_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "infotheory",
        "title": "Information Theory & Discrete Math",
        "subtitle": "Shannon Entropy, Huffman Trees, KL Divergence, Perplexity, Hamming (7,4) & Combinatorics",
        "units": INFO_UNITS,
        "labs": INFO_LABS,
        "quiz_questions": INFO_QUIZ_QUESTIONS,
        "rubric_challenges": INFO_RUBRIC_CHALLENGES,
        "srs_cards": INFO_SRS_CARDS,
        "glossary": INFO_GLOSSARY,
        "identities": INFO_IDENTITIES,
        "paradoxes": INFO_PARADOXES,
        "thinkers": INFO_THINKERS,
        "library": INFO_LIBRARY,
    }
