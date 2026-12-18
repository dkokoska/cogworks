"""Curriculum units, presets, atlas, quiz, rubric challenges & 36 SM-2 cards for Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices (zkcrypto)."""

from __future__ import annotations

from typing import Any

ZKCRYPTO_UNITS: list[dict[str, Any]] = [
    {
        "id": "zk1-modular-ecc",
        "code": "Unit 1",
        "title": "Finite Fields, Modular Inverses & Elliptic Curves",
        "subtitle": "Prime Arithmetic mod p, Point Addition Chord-and-Tangent Geometry & Cyclic Subgroups",
        "duration_min": 22,
        "accent": "#e879f9",
        "description": (
            "Discover how integer division disappears inside prime fields F_p via Fermat's Little Theorem a^{p-2} mod p, "
            "and why elliptic curves y^2 = x^3 + ax + b define finite abelian groups whose scalar hops look chaotic yet reverse effortlessly for keys."
        ),
        "key_concepts": [
            "Prime Field F_p",
            "Modular Inverse",
            "Elliptic Curve Group Law",
            "Point Doubling",
            "Discrete Logarithm Hardness",
        ],
    },
    {
        "id": "zk2-ecdh-signatures",
        "code": "Unit 2",
        "title": "ECDH Key Exchange, ECDSA Nonce Traps & Signatures",
        "subtitle": "Shared Secret S = d_A(d_B G), Forward Secrecy & Why Reusing One Nonce Leaks Signing Keys",
        "duration_min": 24,
        "accent": "#f472b6",
        "description": (
            "Watch Alice and Bob agree identically on secret coordinate S = d_A d_B G across an eavesdropped wire over F_97, "
            "then learn why ECDSA requires unguessable fresh nonces k every single signature or private keys extract algebraically!"
        ),
        "key_concepts": [
            "ECDH Key Agreement",
            "Trapdoor Function",
            "Group Order Wrap",
            "ECDSA Signature Nonce",
            "Side-Channel Key Recovery",
        ],
    },
    {
        "id": "zk3-shamir-mpc",
        "code": "Unit 3",
        "title": "Shamir Secret Sharing, Lagrange Interpolation & MPC",
        "subtitle": "Degree-(k-1) Polynomials mod p, Threshold Quorum Recovery & Information-Theoretic Zero Leakage",
        "duration_min": 24,
        "accent": "#38bdf8",
        "description": (
            "Split a master secret f(0) cleanly across n trustees using a degree-(k-1) polynomial mod 257: "
            "any k shares pin down f(0) uniquely via Lagrange interpolation, while k-1 shares leave all 257 secrets equally likely!"
        ),
        "key_concepts": [
            "Shamir Threshold (k, n)",
            "Lagrange Interpolation",
            "Zero Information Leakage",
            "Multivariate Threshold",
            "Secure Multiparty Computation",
        ],
    },
    {
        "id": "zk4-commitments-merkle",
        "code": "Unit 4",
        "title": "Cryptographic Commitments, Merkle Trees & Fiat–Shamir",
        "subtitle": "Hiding vs Binding Commitments, Logarithmic Inclusion Proofs & Non-Interactive Challenges",
        "duration_min": 23,
        "accent": "#2dd4bf",
        "description": (
            "Lock a value into a sealed mathematical envelope that cannot be peeked at (hiding) or swapped later (binding), "
            "scale verification logarithmically via Merkle trees, and turn interactive verifiers into offline hashes via Fiat–Shamir!"
        ),
        "key_concepts": [
            "Hiding & Binding",
            "Pedersen Homomorphic Commit",
            "Merkle Inclusion Proof",
            "Fiat–Shamir Transform",
            "Random Oracle Model",
        ],
    },
    {
        "id": "zk5-zkp-snarks",
        "code": "Unit 5",
        "title": "Zero-Knowledge Proofs, 3-Coloring Soundness & zk-SNARKs",
        "subtitle": "Completeness, Soundness Amplification (8/9)^R, Simulator Zero-Knowledge & Succinct Circuits",
        "duration_min": 26,
        "accent": "#a855f7",
        "description": (
            "Prove you hold a valid solution to an NP puzzle without revealing a single secret bit! Contrast fresh permutation masks on a "
            "3-colored graph against cheating provers caught exponentially across repeated challenge rounds."
        ),
        "key_concepts": [
            "Completeness & Soundness",
            "Zero-Knowledge Simulator",
            "Graph 3-Coloring Protocol",
            "Schnorr Sigma Protocol",
            "Succinctness (zk-SNARKs)",
        ],
    },
    {
        "id": "zk6-lattices-lwe",
        "code": "Unit 6",
        "title": "Post-Quantum Lattices, Babai CVP & Learning With Errors",
        "subtitle": "Short Orthogonal vs Skewed Bases, Closest Vector Hardness, LWE Goldilocks Noise & ML-KEM",
        "duration_min": 27,
        "accent": "#fbbf24",
        "description": (
            "Prepare cryptography for Shor-capable quantum adversaries: see why orthogonal bases solve Closest Vector rounding easily "
            "while skewed bases miss completely, and tune Learning With Errors noise safely between linear algebra breaks and wraparound errors."
        ),
        "key_concepts": [
            "Short Basis & Hadamard Ratio",
            "Babai Rounding CVP",
            "Learning With Errors (LWE)",
            "Goldilocks Noise Window",
            "ML-KEM / Kyber Trapdoor",
        ],
    },
]

ECC_PRESETS: list[dict[str, Any]] = [
    {
        "id": "ecdh_standard_exchange",
        "label": "Standard ECDH Exchange (Alice 17 · Bob 41 · Eve 12)",
        "alice_secret": 17,
        "bob_secret": 41,
        "eve_guess": 12,
        "note": "Alice sends A=17G and Bob sends B=41G across the public wire; both derive the exact same shared point S while Eve guesses wrong!",
    },
    {
        "id": "small_scalar_trace",
        "label": "Small Scalar Trace (Alice 6 · Watch Pseudo-Random Hops)",
        "alice_secret": 6,
        "bob_secret": 11,
        "eve_guess": 29,
        "note": "Trace G -> 2G -> 3G -> 6G jumping unpredictably across F_97 despite simple modular doubling and point addition rules.",
    },
    {
        "id": "order_wrap_boundary",
        "label": "Cyclic Order Wrap (Alice 88 = n − 1 · Negated −G!)",
        "alice_secret": 88,
        "bob_secret": 19,
        "eve_guess": 5,
        "note": "At k = 88 = order − 1, 88G mirrors generator G=(0, 2) straight across y -> p − y = 95, proving modular group periodicity!",
    },
    {
        "id": "eve_lucky_guess",
        "label": "Eve Hits Secret Scalar (Alice 23 = Eve 23 · Compromised!)",
        "alice_secret": 23,
        "bob_secret": 54,
        "eve_guess": 23,
        "note": "Real curves use 256-bit primes (~2^256 points) so blind scalar guessing takes more energy than boiling Earth's oceans!",
    },
]

SHAMIR_PRESETS: list[dict[str, Any]] = [
    {
        "id": "exact_3_of_5",
        "label": "Exact 3-of-5 Quorum (Shares {1, 2, 3} -> Secret 42)",
        "secret": 42,
        "threshold": 3,
        "total_shares": 5,
        "active_indices": [1, 2, 3],
        "note": "Three non-collinear points pin down one unique parabola mod 257, recovering f(0) = 42 cleanly by Lagrange interpolation.",
    },
    {
        "id": "short_by_one_zero_leak",
        "label": "Short By One Share ({1, 2} of k=3 · ZERO Information Leak!)",
        "secret": 42,
        "threshold": 3,
        "total_shares": 5,
        "active_indices": [1, 2],
        "note": "Watch three rival parabolas hit Shares 1 & 2 identically while hitting completely different secrets at x=0: all 257 secrets stay possible!",
    },
    {
        "id": "high_quorum_4_of_6",
        "label": "Cubic Custody Vault (4-of-6 Quorum · Non-Adjacent {1, 3, 5, 6})",
        "secret": 128,
        "threshold": 4,
        "total_shares": 6,
        "active_indices": [1, 3, 5, 6],
        "note": "Any arbitrary subset of 4 trustees—not just consecutive indices—recovers the exact degree-3 polynomial intercept 128!",
    },
    {
        "id": "quorum_insufficient_2_of_4",
        "label": "Missing 2 Shares Under k=4 ({2, 4} · High Entropy Protected)",
        "secret": 128,
        "threshold": 4,
        "total_shares": 6,
        "active_indices": [2, 4],
        "note": "Holding only half the required quorum yields zero statistical narrowing toward f(0).",
    },
]

ZKP_PRESETS: list[dict[str, Any]] = [
    {
        "id": "honest_20_rounds",
        "label": "Honest Prover · 20 Rounds (0 Bits Leaked · Accepted)",
        "honest_prover": True,
        "rounds": 20,
        "seed": 42,
        "note": "Freshly permuting colors every round hides the secret coloring completely while satisfying every single random edge check.",
    },
    {
        "id": "cheater_caught_fast",
        "label": "Cheater Prover · 25 Rounds (Caught at Round 3!)",
        "honest_prover": False,
        "rounds": 25,
        "seed": 42,
        "note": "Even one invalid conflicting edge (nodes 4 & 5) exposes a cheater swiftly under repeated random edge challenges.",
    },
    {
        "id": "cheater_lucky_3_rounds",
        "label": "Cheater Gets Lucky · Only 3 Rounds (Why R Must Be Large!)",
        "honest_prover": False,
        "rounds": 3,
        "seed": 19,
        "note": "Over just 3 challenges, a dishonest prover escapes with probability (8/9)^3 = 70.2%—never trust tiny round budgets!",
    },
    {
        "id": "high_assurance_40_rounds",
        "label": "High-Assurance Honest Proof · 40 Rounds (< 1% Escape Bound)",
        "honest_prover": True,
        "rounds": 40,
        "seed": 42,
        "note": "Scaling challenges to R=40 shrinks single-fault cheating survival to (8/9)^40 = 0.91% with zero secret leakage.",
    },
]

LWE_PRESETS: list[dict[str, Any]] = [
    {
        "id": "good_basis_goldilocks",
        "label": "Good Orthogonal Basis · Goldilocks Noise (σ=1.4 -> Recovered)",
        "basis_mode": "good",
        "noise_sigma": 1.4,
        "note": "Private orthogonal basis (4,1),(1,4) has Hadamard ratio H=0.882, snapping noisy ciphertext cleanly back to true point (5,5) with 0% bit error.",
    },
    {
        "id": "bad_basis_babai_fail",
        "label": "Bad Public Skewed Basis · σ=1.4 (Babai Misses Totally!)",
        "basis_mode": "bad",
        "noise_sigma": 1.4,
        "note": "Exact same 2D lattice spanned by skewed public basis (7,13),(8,17) (H=0.054): Babai rounding leaps to wrong lattice point (11,14)!",
    },
    {
        "id": "zero_noise_broken",
        "label": "Zero Noise σ = 0.0 · Insecure! (Broken by Gaussian Elimination)",
        "basis_mode": "good",
        "noise_sigma": 0.0,
        "note": "Without error perturbation e_i, linear algebra solves A s = b in polynomial O(n^3) time—LWE security vanishes completely!",
    },
    {
        "id": "excess_noise_wrap_fail",
        "label": "Excess Noise σ = 5.2 · Modular q/4 Wrap Failure (>20% Bit Error)",
        "basis_mode": "good",
        "noise_sigma": 5.2,
        "note": "Cranking LWE noise past ±q/4 spills decrypted messages across the finite ring boundary, breaking legitimate decryption!",
    },
]

ZKCRYPTO_LABS: list[dict[str, Any]] = [
    {
        "id": "zk-lab-1",
        "unit_id": "zk1-modular-ecc",
        "title": "Lab 1: Elliptic Curve Arithmetic & Cyclic Order Wrap",
        "target_tab": "ecc-lab",
        "goal": "Explore discrete point hops over F_97 and verify cyclic negation at order − 1.",
        "steps": [
            {
                "id": "zk-1-s1",
                "title": "Inspect F_97 curve symmetry",
                "instruction": "Run Standard ECDH Exchange and notice points mirror symmetrically across y = p/2 = 48.5.",
                "intuition": "Because y^2 = (-y)^2 mod 97, every point (x, y) pairs vertically with its additive inverse (x, 97 - y).",
                "takeaway": "Vertical mirror symmetry makes group negation an O(1) coordinate flip.",
                "action": {"tab": "ecc-lab", "eccPreset": "ecdh_standard_exchange"},
            },
            {
                "id": "zk-1-s2",
                "title": "Trace pseudorandom hops",
                "instruction": "Switch to Small Scalar Trace (k=6) to watch G, 2G, ... jump across the finite grid.",
                "intuition": "Modular wrapping scatters successive integer multiples across all quadrants like noise.",
                "takeaway": "Visual jumps reveal why discrete logarithms look random without brute-force search.",
                "action": {"tab": "ecc-lab", "eccPreset": "small_scalar_trace"},
            },
            {
                "id": "zk-1-s3",
                "title": "Hit cyclic wrap boundary",
                "instruction": "Select Cyclic Order Wrap (Alice=88) and confirm 88G = (0, 95) equals −G mod 97.",
                "intuition": "Since order n=89 annihilates 89G = O, stepping 88 times lands identically on inverse -G.",
                "takeaway": "Finite elliptic groups cycle strictly with prime periodicity n.",
                "action": {"tab": "ecc-lab", "eccPreset": "order_wrap_boundary"},
            },
        ],
    },
    {
        "id": "zk-lab-2",
        "unit_id": "zk2-ecdh-signatures",
        "title": "Lab 2: ECDH Key Agreement & Discrete-Log Resistance",
        "target_tab": "ecc-lab",
        "goal": "Confirm Alice and Bob converge onto identical shared S while Eve guesses blindly.",
        "steps": [
            {
                "id": "zk-2-s1",
                "title": "Verify shared secret parity",
                "instruction": "Slide Alice and Bob secrets independently and verify d_A(B) always equals d_B(A).",
                "intuition": "Abelian group associativity ensures multiplying scalars in either order hits the exact same coordinate.",
                "takeaway": "Commutative trapdoors unlock public key agreement across untrusted channels.",
                "action": {"tab": "ecc-lab", "eccPreset": "ecdh_standard_exchange"},
            },
            {
                "id": "zk-2-s2",
                "title": "Observe scalar obfuscation",
                "instruction": "Set Alice=17, Bob=41 and confirm neither A nor B leaks scalars visually on F_97.",
                "intuition": "Knowing (x,y) on a dense finite grid gives no smooth monotonic path back toward scalar count k.",
                "takeaway": "Forward double-and-add takes O(log n) while reversing takes O(sqrt(n)).",
                "action": {"tab": "ecc-lab", "eccPreset": "ecdh_standard_exchange"},
            },
            {
                "id": "zk-2-s3",
                "title": "Simulate Eve lucky guess",
                "instruction": "Load Eve Hits Secret Scalar (23=23) and reflect why 256-bit curves block brute force.",
                "intuition": "Over 2^256 group elements, blind scalar collision takes ~2^128 steps via Pollard's rho.",
                "takeaway": "Compact 256-bit curve keys deliver classical brute-force security equivalent to 3072-bit RSA.",
                "action": {"tab": "ecc-lab", "eccPreset": "eve_lucky_guess"},
            },
        ],
    },
    {
        "id": "zk-lab-3",
        "unit_id": "zk3-shamir-mpc",
        "title": "Lab 3: Shamir Secret Sharing & Zero-Leakage Thresholds",
        "target_tab": "shamir-lab",
        "goal": "Prove Lagrange interpolation recovers exact secrets at k shares yet leaks zero bits at k−1.",
        "steps": [
            {
                "id": "zk-3-s1",
                "title": "Reconstruct exact 3-of-5 vault",
                "instruction": "Run Exact 3-of-5 Quorum to recover secret 42 from Shares {1, 2, 3}.",
                "intuition": "Three points fix all three coefficients of a quadratic mod 257 via Lagrange basis weights.",
                "takeaway": "Evaluating Lagrange weights at x=0 yields S cleanly without intermediate simplification.",
                "action": {"tab": "shamir-lab", "shamirPreset": "exact_3_of_5"},
            },
            {
                "id": "zk-3-s2",
                "title": "Remove one trustee share",
                "instruction": "Switch to Short By One Share ({1, 2}) and inspect all 3 rival parabolas passing through those same points!",
                "intuition": "Each possible secret y_0 mod 257 extends two points cleanly to one distinct valid quadratic.",
                "takeaway": "Missing even one share preserves full 8.01-bit unconditional uncertainty.",
                "action": {"tab": "shamir-lab", "shamirPreset": "short_by_one_zero_leak"},
            },
            {
                "id": "zk-3-s3",
                "title": "Test non-consecutive quorum",
                "instruction": "Load Cubic Custody Vault (4-of-6) with Shares {1, 3, 5, 6} to verify arbitrary subsets work equally well.",
                "intuition": "Polynomial interpolation depends solely on point count k, never on contiguous x indices.",
                "takeaway": "Threshold vaults tolerate arbitrary n−k offline nodes without custody risk.",
                "action": {"tab": "shamir-lab", "shamirPreset": "high_quorum_4_of_6"},
            },
        ],
    },
    {
        "id": "zk-lab-4",
        "unit_id": "zk4-commitments-merkle",
        "title": "Lab 4: Hiding Commitments & Non-Interactive Soundness",
        "target_tab": "zkp-lab",
        "goal": "Contrast fresh blinded graph commitments against verification failure under cheating.",
        "steps": [
            {
                "id": "zk-4-s1",
                "title": "Inspect fresh color blinding",
                "instruction": "Observe sealed commitment nodes hide original colors completely while random permutations prevent memorization.",
                "intuition": "Blinding commitments force the prover to lock colors before learning which edge gets inspected.",
                "takeaway": "Hiding + binding prevent both verifier peeking and prover bait-and-switching.",
                "action": {"tab": "zkp-lab", "zkpPreset": "honest_20_rounds"},
            },
            {
                "id": "zk-4-s2",
                "title": "Catch single-edge fraud",
                "instruction": "Switch to Cheater Prover · 25 Rounds and note which exact round uncovers conflicting nodes 4 and 5.",
                "intuition": "A uniform challenge edge hits the broken (4,5) edge with 1/9 odds per round.",
                "takeaway": "Round 3 exposes conflicting colors identically without checking global colorings.",
                "action": {"tab": "zkp-lab", "zkpPreset": "cheater_caught_fast"},
            },
            {
                "id": "zk-4-s3",
                "title": "Quantify escape risk",
                "instruction": "Check why honest verification drops escape probability exponentially along (8/9)^R.",
                "intuition": "Fresh independent rounds multiply survival factors cleanly to zero.",
                "takeaway": "Exponential amplification turns weak single checks into ironclad certainty.",
                "action": {"tab": "zkp-lab", "zkpPreset": "high_assurance_40_rounds"},
            },
        ],
    },
    {
        "id": "zk-lab-5",
        "unit_id": "zk5-zkp-snarks",
        "title": "Lab 5: Zero-Knowledge Soundness Amplification",
        "target_tab": "zkp-lab",
        "goal": "Compare lucky low-round cheating against high-assurance 40-round proof security.",
        "steps": [
            {
                "id": "zk-5-s1",
                "title": "Expose weak round counts",
                "instruction": "Load Cheater Gets Lucky · Only 3 Rounds and observe how (8/9)^3 = 70.2% lets fraud slip past!",
                "intuition": "Small challenge repetition budgets leave glaring escape gaps for lucky cheaters.",
                "takeaway": "Production ZKP systems tune repetition/field sizes to push soundness error below 2^-128.",
                "action": {"tab": "zkp-lab", "zkpPreset": "cheater_lucky_3_rounds"},
            },
            {
                "id": "zk-5-s2",
                "title": "Amplify to 40 challenge rounds",
                "instruction": "Load High-Assurance Honest Proof · 40 Rounds to shrink single-flaw cheating below 1%.",
                "intuition": "By round 40, (8/9)^40 ≈ 0.91% crushes lucky escape odds cleanly.",
                "takeaway": "Independent verifier challenges amplify soundness exponentially.",
                "action": {"tab": "zkp-lab", "zkpPreset": "high_assurance_40_rounds"},
            },
            {
                "id": "zk-5-s3",
                "title": "Verify zero-knowledge leakage",
                "instruction": "Confirm leakage metric remains identically 0.0 bits across all honest verification runs.",
                "intuition": "Freshly permuted pairs of distinct colors carry zero witness structure even across 40 rounds.",
                "takeaway": "A secret-less Simulator generates identical transcripts cleanly via rewinding.",
                "action": {"tab": "zkp-lab", "zkpPreset": "honest_20_rounds"},
            },
        ],
    },
    {
        "id": "zk-lab-6",
        "unit_id": "zk6-lattices-lwe",
        "title": "Lab 6: Post-Quantum Lattices, Babai CVP & LWE Noise",
        "target_tab": "lwe-lab",
        "goal": "Master how basis geometry and Goldilocks noise create post-quantum lattice cryptography.",
        "steps": [
            {
                "id": "zk-6-s1",
                "title": "Solve CVP with good basis",
                "instruction": "Run Good Orthogonal Basis · Goldilocks Noise (σ=1.4) and confirm Babai snaps back to (5,5) with 0% error.",
                "intuition": "Orthogonal vectors carve wide square tiles enclosing noise perturbations reliably inside one fundamental box.",
                "takeaway": "Private trapdoor bases invert noisy lattice ciphertexts in microseconds.",
                "action": {"tab": "lwe-lab", "lwePreset": "good_basis_goldilocks"},
            },
            {
                "id": "zk-6-s2",
                "title": "Fail CVP with skewed basis",
                "instruction": "Toggle Bad Public Skewed Basis at identical noise σ=1.4 to watch Babai miss onto (11,14).",
                "intuition": "Acute basis vectors create razor-thin tilted cells where tiny offsets trigger large wrong integer jumps.",
                "takeaway": "Public skewed bases defeat Closest Vector rounding while preserving identical grid points.",
                "action": {"tab": "lwe-lab", "lwePreset": "bad_basis_babai_fail"},
            },
            {
                "id": "zk-6-s3",
                "title": "Inspect Goldilocks LWE noise band",
                "instruction": "Test Zero Noise (linear break!) vs Excess Noise (σ=5.2 wrap failure) to frame ML-KEM security.",
                "intuition": "Zero noise exposes A s = b cleanly to Gaussian elimination; excess noise wraps past q/4.",
                "takeaway": "LWE thrives inside 0 < |e| < q/4 where quantum Fourier transforms find zero hidden periods.",
                "action": {"tab": "lwe-lab", "lwePreset": "excess_noise_wrap_fail"},
            },
        ],
    },
]

ZKCRYPTO_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "zk-q1",
        "unit_id": "zk1-modular-ecc",
        "question": "Inside a prime field F_p (like mod 97), how do we divide by a nonzero element x without fractions?",
        "options": [
            "Cast x to floating point and round cleanly to the nearest integer",
            "Multiply by Fermat's modular inverse x^(p-2) mod p (or Extended Euclidean inverse)",
            "Take floor(p / x) using integer division",
            "Wait until p is even so x and p share powers of two",
        ],
        "correct_index": 1,
        "explanation": "By Fermat's Little Theorem, x^(p-1) ≡ 1 (mod p) for any nonzero x, making x^(p-2) mod p the exact multiplicative inverse.",
    },
    {
        "id": "zk-q2",
        "unit_id": "zk1-modular-ecc",
        "question": "On our elliptic curve of prime order n = 89 with generator G=(0,2), what is 88G equal to?",
        "options": [
            "The point at infinity O directly",
            "Generator G again with identical y",
            "The additive inverse −G = (0, 95) sharing x=0 with flipped y mod 97",
            "Undefined because 88 is even",
        ],
        "correct_index": 2,
        "explanation": "Since 89G = O, 88G = −G = (0, 97−2) = (0, 95). Notice vertical reflections (x, p−y) are group negatives!",
    },
    {
        "id": "zk-q3",
        "unit_id": "zk2-ecdh-signatures",
        "question": "Why does ECDH remain secure even though an attacker sees G, d_A G, and d_B G cleanly on the wire?",
        "options": [
            "Because computing d_A B = d_A d_B G directly requires recovering d_A or d_B via the hard Elliptic Curve Discrete Log Problem",
            "Because elliptic curves lack an associative addition operation",
            "Because TCP encrypts all Diffie–Hellman public coordinates by default",
            "Because G changes randomly after every single scalar step",
        ],
        "correct_index": 0,
        "explanation": "Multiplication k -> kG is fast O(log k) double-and-add, while inverting A -> k takes ~sqrt(n) steps via Pollard's rho.",
    },
    {
        "id": "zk-q4",
        "unit_id": "zk2-ecdh-signatures",
        "question": "What catastrophic failure happens if an ECDSA signer signs two different messages using the EXACT SAME ephemeral nonce k?",
        "options": [
            "Both signatures collapse to the zero coordinate (0,0)",
            "Subtracting the two signature equations cancels k and solves the long-term private key d cleanly!",
            "The blockchain rejects the block automatically with zero leak",
            "Only 1 bit of the public key is exposed per duplicate nonce",
        ],
        "correct_index": 1,
        "explanation": "Two signatures with matching R_x allow recovering k = (z1-z2)/(s1-s2) mod n and then solving d = (s1*k - z1)/r directly—as happened on PS3 in 2010!",
    },
    {
        "id": "zk-q5",
        "unit_id": "zk3-shamir-mpc",
        "question": "If you use a 4-of-6 Shamir secret sharing vault over F_257 and an attacker steals 3 shares, how much secret entropy remains?",
        "options": [
            "Only 2 possible secrets remain candidates",
            "Zero bits leaked: every one of the 257 field elements remains an equally valid intercept f(0)!",
            "Roughly 75% of the secret bits are leaked linearly",
            "The attacker recovers the secret rounded down to the nearest multiple of 3",
        ],
        "correct_index": 1,
        "explanation": "Specifying only k−1 = 3 points leaves 1 free polynomial degree—meaning any chosen secret y_0 creates a unique matching cubic mod 257!",
    },
    {
        "id": "zk-q6",
        "unit_id": "zk3-shamir-mpc",
        "question": "Why does Shamir Secret Sharing perform polynomial arithmetic modulo a prime p instead of ordinary real floats?",
        "options": [
            "Real floats have uniform leakage-free discrete distributions",
            "Prime fields guarantee uniform 1/p prior uncertainty over exact integers with zero floating-point rounding drift",
            "Floats cannot represent polynomials of degree higher than 2",
            "Prime fields run faster on GPU tensor cores",
        ],
        "correct_index": 1,
        "explanation": "Over real numbers, bounds on polynomial coefficients leak approximate magnitude information; finite fields ensure perfect uniform secrecy.",
    },
    {
        "id": "zk-q7",
        "unit_id": "zk4-commitments-merkle",
        "question": "Which pair of core security properties MUST every valid cryptographic commitment scheme satisfy?",
        "options": [
            "Invertible and Publicly Readable",
            "Hiding (sealed value stays secret until opened) and Binding (cannot open later to a different value)",
            "Homomorphic and Non-Deterministic",
            "Quantum-Resistant and Post-Order",
        ],
        "correct_index": 1,
        "explanation": "Without hiding, the verifier peeks before challenging; without binding, a cheating prover swaps colors dynamically after seeing the challenge!",
    },
    {
        "id": "zk-q8",
        "unit_id": "zk4-commitments-merkle",
        "question": "How does the Fiat–Shamir transform convert an interactive Sigma/ZKP protocol into a single non-interactive proof string?",
        "options": [
            "By deleting the verifier challenge completely and setting c = 1",
            "By replacing the verifier's random coin toss with a deterministic hash of the transcript & commitments!",
            "By asking the prover to share their private witness encrypted inside AES",
            "By trusting a central hardware notary server",
        ],
        "correct_index": 1,
        "explanation": "Computing challenge c = H(statement || commitment) binds the prover to the commitment BEFORE seeing c without needing a live interactive verifier!",
    },
    {
        "id": "zk-q9",
        "unit_id": "zk5-zkp-snarks",
        "question": "In our 9-edge graph 3-coloring ZKP, a cheating prover has 1 invalid edge. Approximately how many rounds give >99% catch certainty?",
        "options": [
            "3 rounds",
            "9 rounds",
            "40 rounds ((8/9)^40 ≈ 0.91% escape chance -> >99% catch probability!)",
            "500 rounds minimum",
        ],
        "correct_index": 2,
        "explanation": "At 1/9 conflict rate per round, (8/9)^40 ≈ 0.0091 (<1%), proving fast exponential soundness amplification cleanly.",
    },
    {
        "id": "zk-q10",
        "unit_id": "zk5-zkp-snarks",
        "question": "Why does the verifier learn ZERO bits of the secret graph coloring across 40 accepted rounds?",
        "options": [
            "Because each edge opened shows two fresh uniformly permuted random distinct colors achievable even by a zero-knowledge Simulator!",
            "Because the verifier forgets earlier rounds via memory erasure",
            "Because the prover flips a coin and lies 50% of the time",
            "Because only vertices with degree 1 are ever revealed",
        ],
        "correct_index": 0,
        "explanation": "On any single edge, revealing two distinct random colors out of 6 permutations has an identical distribution regardless of the global solution!",
    },
    {
        "id": "zk-q11",
        "unit_id": "zk6-lattices-lwe",
        "question": "Why does Babai's nearest-plane / rounding algorithm succeed easily on an orthogonal lattice basis yet fail on a skewed basis?",
        "options": [
            "Orthogonal bases have fat nearly square fundamental domains (high Hadamard ratio) enclosing local noise perturbations cleanly",
            "Skewed bases span fewer total points in R^n than orthogonal bases",
            "Skewed bases lack integer determinants",
            "Orthogonal bases are always prime modulo q",
        ],
        "correct_index": 0,
        "explanation": "Extremely thin skewed parallelepipeds stretch small rounding errors along long vectors into completely distant lattice coordinates!",
    },
    {
        "id": "zk-q12",
        "unit_id": "zk6-lattices-lwe",
        "question": "What happens in Learning With Errors (LWE) if implementation noise σ drops cleanly to 0.0?",
        "options": [
            "Cryptographic security peaks infinitely because zero noise makes keys cleaner",
            "An attacker solves A s = b (mod q) effortlessly via textbook polynomial-time Gaussian elimination!",
            "Lattice determinants vanish to 0",
            "Babai CVP turns NP-complete automatically",
        ],
        "correct_index": 1,
        "explanation": "Without small injected noise e, LWE degrades straight into plain linear algebra—solvable instantly with zero trapdoor knowledge!",
    },
]

ZKCRYPTO_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "zk-r1",
        "unit_id": "zk1-modular-ecc",
        "topic": "Prime Field ECC vs Real Floating Curves",
        "prompt": "Explain why elliptic curve cryptography operates over prime fields F_p instead of continuous floating-point real numbers.",
        "rubric_criteria": [
            "Explains finite precision / no rounding drift modulo prime p via modular inverses",
            "Identifies finite cyclic group closure modulo p of size |E| ~ p",
            "Shows discrete wrapping prevents binary search / continuous derivative attacks",
        ],
        "model_answer": "Real curves suffer floating-point rounding drift and expose smooth derivative slopes for trivial numerical root-finding. Operating over F_p replaces division with exact Fermat inverses x^(p-2) mod p, wrapping scalar multiplication chaotically around a finite cyclic group where inverting kG takes exponential/sub-exponential time.",
    },
    {
        "id": "zk-r2",
        "unit_id": "zk2-ecdh-signatures",
        "topic": "ECDSA Nonce Reuse Failure Mode",
        "prompt": "Why does reusing the same random nonce k across two distinct ECDSA signatures completely leak the signer's long-term private key d?",
        "rubric_criteria": [
            "Notes duplicate k produces identical ephemeral curve x-coordinate r = (kG)_x",
            "Shows subtracting signature equations eliminates unknown terms to recover k = (z1-z2)/(s1-s2) mod n",
            "Explains substituting known k directly reveals private scalar d = (s*k - z)/r",
        ],
        "model_answer": "Because r = (kG)_x repeats whenever k repeats, two observed signatures (r, s1) and (r, s2) over hashes z1, z2 form two linear equations in two unknowns (k, d) modulo n: subtracting reveals k immediately, which immediately solves d.",
    },
    {
        "id": "zk-r3",
        "unit_id": "zk3-shamir-mpc",
        "topic": "Shamir Zero-Leakage Threshold Custody",
        "prompt": "Contrast why k shares recover exact secret f(0) via Shamir Sharing while k−1 shares reveal zero bits of information.",
        "rubric_criteria": [
            "States k points uniquely fix a degree-(k-1) polynomial over F_p via Lagrange interpolation",
            "Shows k−1 points leave 1 degree of freedom so every candidate intercept f(0) in F_p fits consistently",
            "Distinguishes information-theoretic security from computational assumptions",
        ],
        "model_answer": "A degree-(k-1) polynomial has k coefficients. Knowing k evaluations solves all coefficients uniquely, whereas knowing k−1 leaves an exact bijection between any secret value y0 in F_p and a valid passing polynomial—providing unconditional information-theoretic secrecy.",
    },
    {
        "id": "zk-r4",
        "unit_id": "zk4-commitments-merkle",
        "topic": "Hiding vs Binding Commitment Security",
        "prompt": "Suppose you skip either the 'hiding' or 'binding' property in a zero-knowledge commitment envelope. How does each omission break the proof?",
        "rubric_criteria": [
            "Without hiding: verifier sees committed colors early and targets invalid edge with certainty or extracts secret data",
            "Without binding: cheating prover computes valid fake openings dynamically after seeing the verifier's chosen edge",
            "Explains blinding randomness r in Pedersen/Hash commitments",
        ],
        "model_answer": "If commitments are not hiding, the verifier extracts witness bits directly (breaking zero-knowledge). If not binding, a dishonest prover waits to see edge (u, v) and alters opened values retroactively to pass every check (breaking soundness).",
    },
    {
        "id": "zk-r5",
        "unit_id": "zk5-zkp-snarks",
        "topic": "Zero-Knowledge Permutation Simulator",
        "prompt": "In graph 3-coloring ZKP, why must the prover apply a BRAND NEW random color permutation in every single round?",
        "rubric_criteria": [
            "If permutation stayed fixed across rounds, linking opened adjacent edges reconstructs the entire secret 3-coloring",
            "Fresh per-round permutations guarantee each edge opening independently distributes uniformly over 6 ordered pairs",
            "Connects single-round uniform pairs directly to Zero-Knowledge Simulator indistinguishability",
        ],
        "model_answer": "Without fresh re-randomization each round, opened edge pairs share consistent color assignments across queries, leaking global graph coloring structure. Fresh random color permutations unlink rounds completely so every observed pair is just two uniformly random distinct colors.",
    },
    {
        "id": "zk-r6",
        "unit_id": "zk6-lattices-lwe",
        "topic": "Goldilocks Noise & LWE Lattice Geometry",
        "prompt": "Explain both roles needed for Learning With Errors (LWE) encryption to work: (a) why noise sigma cannot be 0 or arbitrarily huge, and (b) why trapdoor holders use a short orthogonal basis.",
        "rubric_criteria": [
            "Noise=0 allows attacker Gaussian elimination over Z_q in polynomial time",
            "Huge noise wraps summed error past q/4 causing legitimate decryption bit flips",
            "Short orthogonal private basis (high Hadamard ratio) solves Babai CVP easily vs skewed public basis",
        ],
        "model_answer": "Zero noise exposes A s = b cleanly to Gaussian elimination, while noise exceeding q/4 corrupts decryption bits. Tuning noise inside the Goldilocks window lets an orthogonal private basis (high Hadamard ratio) solve Babai rounding reliably while forcing skewed public-basis attackers into exponential SVP/CVP search.",
    },
]

ZKCRYPTO_LANDMARKS: list[dict[str, str]] = [
    {
        "title": "Adi Shamir — How to Share a Secret (1979)",
        "finding": "Showed polynomial interpolation mod p splits custody cleanly across any (k, n) threshold with unconditional k−1 zero leakage.",
        "lesson": "Algebraic degrees directly govern both fault tolerance and information-theoretic secrecy!",
    },
    {
        "title": "Goldwasser, Micali & Rackoff — Zero-Knowledge Proofs (1985)",
        "finding": "Formalized interactive proof systems via completeness, soundness & simulator zero-knowledge—proving truth without leaking witnesses.",
        "lesson": "Interactive randomness separates verification conviction cleanly from secret revelation.",
    },
    {
        "title": "Miller & Koblitz — Elliptic Curve Cryptography (1985)",
        "finding": "Replaced massive 2048-bit RSA moduli with compact 256-bit cyclic groups over elliptic curves for identical classical hardness.",
        "lesson": "Richer group geometry yields vastly tighter bandwidth and speed at equal brute-force resistance.",
    },
    {
        "title": "Fiat & Shamir — Non-Interactive Proofs (1986)",
        "finding": "Demonstrated replacing interactive verifier coin tosses with cryptographic hashes H(transcript) preserves soundness offline.",
        "lesson": "Hash functions simulate an honest unbiased referee anytime, anywhere.",
    },
    {
        "title": "Oded Regev — Learning With Errors (2005)",
        "finding": "Reduced worst-case lattice shortest-vector hardness cleanly into simple noisy modular linear equations A s + e mod q.",
        "lesson": "Adding calibrated small noise transforms textbook trivial linear algebra into post-quantum armor!",
    },
    {
        "title": "Groth16, STARKs & NIST ML-KEM Standardization (2016–2024)",
        "finding": "Delivered constant-size pairing zk-SNARKs, transparent hash STARKs, and standardized lattice KEM (Kyber) across TLS.",
        "lesson": "Succinct proofs and noisy lattices now secure both internet privacy and verifiable computation.",
    },
]

ZKCRYPTO_LIBRARY: list[dict[str, str]] = [
    {
        "title": "A Graduate Course in Applied Cryptography",
        "author": "Dan Boneh & Victor Shoup",
        "category": "Canonical Textbook (Free Online)",
        "why": "Rigorous, clear foundations covering ECDH, ECDSA, Pedersen commitments, Schnorr ZKPs, and lattice security reductions.",
    },
    {
        "title": "Proofs, Arguments, and Zero-Knowledge",
        "author": "Justin Thaler",
        "category": "ZK Bible (Free PDF)",
        "why": "Unrivaled intuitive bridge from Fiat–Shamir and sum-check protocols straight to modern SNARKs and STARKs.",
    },
    {
        "title": "An Introduction to Mathematical Cryptography (2nd Ed.)",
        "author": "Hoffstein, Pipher & Silverman",
        "category": "Math Foundations",
        "why": "Crystal-clear side-by-side treatment of Finite Fields, Elliptic Curves, LLL Lattice Reduction & Babai Nearest Plane.",
    },
    {
        "title": "The Joy of Cryptography",
        "author": "Mike Rosulek",
        "category": "Introductory Textbook",
        "why": "Exceptionally readable intuition for secret sharing, security games, hybrid proofs, and MPC.",
    },
]

ZKCRYPTO_GLOSSARY: list[dict[str, str]] = [
    {"term": "Prime Field (F_p)", "definition": "Integers {0, ..., p−1} with addition, subtraction, multiplication, and exact division via x^(p−2) mod p."},
    {"term": "Elliptic Curve Group", "definition": "Points (x,y) solving y^2 ≡ x^3 + ax + b (mod p) plus infinity O closed under chord-and-tangent addition."},
    {"term": "ECDH Key Exchange", "definition": "Alice and Bob exchange A=d_A G, B=d_B G and derive identical shared secret d_A B = d_B A publicly."},
    {"term": "ECDLP Hardness", "definition": "Inverting kG -> k over a 256-bit prime curve requires ~2^128 classical group steps (Pollard's rho)."},
    {"term": "ECDSA Nonce Trap", "definition": "Reusing ephemeral k across two signatures allows an attacker to solve signing key d via simple division mod n."},
    {"term": "Shamir Secret Sharing", "definition": "Encodes secret f(0) inside a random degree-(k−1) polynomial mod p distributed as n shares (i, f(i))."},
    {"term": "Lagrange Interpolation", "definition": "Exact algebraic basis formula reconstructing unique degree-(k−1) polynomials from any k distinct points."},
    {"term": "Information-Theoretic Secrecy", "definition": "Zero leakage holding regardless of attacker compute—even unlimited quantum computers cannot narrow k−1 shares."},
    {"term": "Cryptographic Commitment", "definition": "Sealed digital envelope guaranteeing both Hiding (confidentiality before opening) and Binding (no retroactive edits)."},
    {"term": "Merkle Tree Proof", "definition": "O(log N) sibling-hash path proving membership inside a commitment root of N elements."},
    {"term": "Fiat–Shamir Heuristic", "definition": "Replaces live interactive verifier challenges with hash H(transcript) to emit static non-interactive proofs."},
    {"term": "Completeness (ZKP)", "definition": "An honest prover possessing a true witness convinces an honest verifier with probability 1 (or ~1)."},
    {"term": "Soundness (ZKP)", "definition": "A cheating prover lacking a valid witness gets caught exponentially fast across independent challenges."},
    {"term": "Zero-Knowledge Simulator", "definition": "Formal proof that verifier transcripts reveal 0 witness bits because a simulator knowing NO secret fakes identical transcripts."},
    {"term": "Hadamard Basis Ratio", "definition": "Geometry metric det(B) / ∏||b_i|| measuring how orthogonal (near 1) vs skewed (near 0) a lattice basis is."},
    {"term": "Babai CVP Rounding", "definition": "Solves Closest Vector Problem by inverting B on target t and rounding fractional coordinates—works cleanly ONLY on orthogonal bases!"},
    {"term": "Learning With Errors (LWE)", "definition": "Post-quantum hard problem of recovering secret s from noisy modular inner products b = A s + e (mod q)."},
    {"term": "ML-KEM (Kyber)", "definition": "NIST-standardized post-quantum key encapsulation mechanism built directly over structured Module-LWE lattices."},
]

ZKCRYPTO_RELATED_VIDEOS: list[dict[str, str]] = [
    {
        "youtube_id": "NF1pwjL9-DE",
        "title": "Elliptic Curves & Cryptography",
        "channel": "Computerphile (Dr. Mike Pound)",
        "focus": "Visual point addition, scalar hops & why elliptic curves replace massive RSA primes",
    },
    {
        "youtube_id": "F_IU7ZhgySE",
        "title": "Secret Sharing Explained Visually",
        "channel": "Art of the Problem",
        "focus": "Geometric intuition behind Shamir threshold polynomials & zero-leakage slopes",
    },
    {
        "youtube_id": "aPna0ymwFZ4",
        "title": "Zero Knowledge Proof (with Avi Wigderson)",
        "channel": "Numberphile",
        "focus": "Graph 3-coloring commitments, edge challenges & simulator zero knowledge",
    },
    {
        "youtube_id": "bx2xqy5_FDI",
        "title": "Lattice-based Cryptography: The Tricky Math of Dots",
        "channel": "Computerphile",
        "focus": "Good vs skewed bases, Babai nearest vector traps & Learning With Errors",
    },
]

ZKCRYPTO_SRS_CARDS: list[dict[str, Any]] = [
    # Unit 1
    {"id": "zk-c1", "unit_id": "zk1-modular-ecc", "topic": "Prime Field Division", "difficulty": "easy", "card_type": "formula", "front": "How do we compute a / b inside a prime field F_p without floating-point fractions?", "back": "Multiply a * b^(p − 2) mod p using Fermat's Little Theorem (exact inverse in O(log p) steps).", "hint": "a * b^{-1} mod p.", "formula_or_smiles": "b^{-1} = b^{p-2} mod p"},
    {"id": "zk-c2", "unit_id": "zk1-modular-ecc", "topic": "Elliptic Point Inverse", "difficulty": "easy", "card_type": "concept", "front": "Given point P = (x, y) on y^2 ≡ x^3 + ax + b (mod p), what is its group additive inverse −P?", "back": "(x, p − y) mod p — a simple vertical reflection across y = p/2!", "hint": "Reflect across the horizontal mirror axis.", "formula_or_smiles": "-P = (x, -y mod p)"},
    {"id": "zk-c3", "unit_id": "zk1-modular-ecc", "topic": "Point at Infinity", "difficulty": "easy", "card_type": "concept", "front": "What role does the special Point at Infinity O play inside an elliptic curve group?", "back": "Additive identity element satisfying P + O = P and P + (−P) = O.", "hint": "Analogous to zero in addition.", "formula_or_smiles": "P + (-P) = O"},
    {"id": "zk-c4", "unit_id": "zk1-modular-ecc", "topic": "Cyclic Order Wrap", "difficulty": "medium", "card_type": "intuition", "front": "If curve subgroup generated by G has prime order n = 89, what is 88G?", "back": "(89 − 1)G = −G, mirroring G vertically at (x_G, p − y_G).", "hint": "Order n means nG = O.", "formula_or_smiles": "(n - 1)G = -G"},
    {"id": "zk-c5", "unit_id": "zk1-modular-ecc", "topic": "Double-and-Add Cost", "difficulty": "medium", "card_type": "concept", "front": "Why can we compute kG for a 256-bit integer k in milliseconds even though k > 10^76?", "back": "Binary double-and-add squares/doubles iteratively in only O(log k) ≈ 256 group operations!", "hint": "Same logarithmic trick as modular exponentiation.", "formula_or_smiles": "O(log2 k) additions"},
    {"id": "zk-c6", "unit_id": "zk1-modular-ecc", "topic": "Singular Curve Check", "difficulty": "hard", "card_type": "formula", "front": "Which discriminant condition ensures y^2 = x^3 + ax + b has zero cusps or self-intersections?", "back": "4a^3 + 27b^2 ≢ 0 (mod p) — guaranteeing tangent lines remain well-defined at every curve point.", "hint": "Nonzero cubic discriminant.", "formula_or_smiles": "4a^3 + 27b^2 != 0 mod p"},

    # Unit 2
    {"id": "zk-c7", "unit_id": "zk2-ecdh-signatures", "topic": "ECDH Shared Secret", "difficulty": "easy", "card_type": "formula", "front": "Why do Alice (holding d_A) and Bob (holding d_B) arrive at the identical shared ECDH point S?", "back": "Scalar multiplication commutes by group associativity: d_A(d_B G) = (d_A d_B)G = d_B(d_A G).", "hint": "Multiplication of scalars in the exponent/group commutes.", "formula_or_smiles": "d_A(B) = d_B(A) = (d_A d_B)G"},
    {"id": "zk-c8", "unit_id": "zk2-ecdh-signatures", "topic": "Pollard's Rho Bound", "difficulty": "medium", "card_type": "concept", "front": "Approximately how many steps do the best classical algorithms take to break a 256-bit elliptic curve discrete log?", "back": "~2^128 group steps via Pollard's rho birthday collision — half the bit-length!", "hint": "Square root √n work.", "formula_or_smiles": "O(sqrt(n)) ~ 2^128 ops"},
    {"id": "zk-c9", "unit_id": "zk2-ecdh-signatures", "topic": "ECDSA Nonce Disaster", "difficulty": "medium", "card_type": "intuition", "front": "Explain why signing two distinct hashes z_1, z_2 with the SAME ECDSA nonce k leaks the private key d.", "back": "Identical k forces matching r; subtracting s_1 − s_2 recovers k directly, and d = (s_1 k − z_1) r^{-1} mod n!", "hint": "Two linear equations in two unknowns (k, d).", "formula_or_smiles": "k = (z1 - z2) / (s1 - s2)"},
    {"id": "zk-c10", "unit_id": "zk2-ecdh-signatures", "topic": "Deterministic RFC 6979", "difficulty": "medium", "card_type": "concept", "front": "How does RFC 6979 prevent broken hardware RNGs from accidentally repeating ECDSA nonces?", "back": "Derives nonce deterministically via k = HMAC(private_key, message_hash), making each message's k unique and reproducible.", "hint": "Zero reliance on runtime OS entropy per signature.", "formula_or_smiles": "k = HMAC-DRBG(d, H(m))"},
    {"id": "zk-c11", "unit_id": "zk2-ecdh-signatures", "topic": "Ephemeral Forward Secrecy", "difficulty": "easy", "card_type": "concept", "front": "Why does TLS 1.3 pair static identity signatures with fresh Ephemeral ECDH (ECDHE) key shares per session?", "back": "Recording ciphertext today cannot decrypt past traffic later even if the server's long-term signing key leaks!", "hint": "Deleting d_A, d_B after handshake erases session keys forever.", "formula_or_smiles": "Static Auth + Ephemeral ECDHE"},
    {"id": "zk-c12", "unit_id": "zk2-ecdh-signatures", "topic": "Shor's Quantum Threat", "difficulty": "medium", "card_type": "concept", "front": "Why do large fault-tolerant quantum computers break both RSA-2048 and 256-bit ECC equally cleanly?", "back": "Shor's Quantum Fourier Transform solves hidden Abelian subgroup period finding in polynomial O(log^3 n) time for BOTH Z*_N and elliptic curves!", "hint": "Both are finite Abelian groups.", "formula_or_smiles": "Shor QFT breaks ECDLP in poly(n)"},

    # Unit 3
    {"id": "zk-c13", "unit_id": "zk3-shamir-mpc", "topic": "Polynomial Degree Rule", "difficulty": "easy", "card_type": "formula", "front": "To enforce a k-of-n Shamir threshold (e.g., 4-of-7 custody), what degree polynomial f(x) must we sample?", "back": "Degree k − 1 (so 4-of-7 uses a cubic f(x) = s + a_1 x + a_2 x^2 + a_3 x^3 mod p).", "hint": "k coefficients define k points.", "formula_or_smiles": "deg(f) = k - 1"},
    {"id": "zk-c14", "unit_id": "zk3-shamir-mpc", "topic": "Zero-Leakage Property", "difficulty": "medium", "card_type": "intuition", "front": "Why does holding k − 1 Shamir shares reveal ZERO statistical bias about f(0) mod p?", "back": "Every single candidate secret s' in {0..p-1} combines uniquely with those k − 1 shares to specify one valid degree-(k-1) polynomial!", "hint": "Uniform bijection across all p possible intercepts.", "formula_or_smiles": "H(S | k-1 shares) = log2(p)"},
    {"id": "zk-c15", "unit_id": "zk3-shamir-mpc", "topic": "Lagrange Base at Zero", "difficulty": "medium", "card_type": "formula", "front": "Write the Lagrange reconstruction formula for f(0) from k share pairs (x_i, y_i) mod p.", "back": "f(0) = Σ y_i ∏_{j≠i} (−x_j)(x_i − x_j)^{-1} mod p (we never even need other coefficients!).", "hint": "Evaluate basis polynomials at x=0.", "formula_or_smiles": "f(0) = sum y_i prod (-x_j)/(x_i - x_j)"},
    {"id": "zk-c16", "unit_id": "zk3-shamir-mpc", "topic": "Additive Linearity MPC", "difficulty": "medium", "card_type": "concept", "front": "If Alice and Bob share secret A_i and B_i via identical x-indices, how can trustees compute shares of A + B?", "back": "Simply add their shares locally (A_i + B_i mod p) without communicating a single secret value!", "hint": "Polynomials evaluate linearly under addition.", "formula_or_smiles": "(f + g)(x) = f(x) + g(x)"},
    {"id": "zk-c17", "unit_id": "zk3-shamir-mpc", "topic": "Field Size Lower Bound", "difficulty": "easy", "card_type": "concept", "front": "Why must Shamir prime p always exceed both the maximum secret value and total number of shares n?", "back": "Every participant needs a distinct nonzero x-coordinate in {1..p-1} and secrets cannot wrap silently mod p.", "hint": "Duplicate x mod p collides two trustees.", "formula_or_smiles": "p > max(secret, n)"},
    {"id": "zk-c18", "unit_id": "zk3-shamir-mpc", "topic": "Share Refreshing", "difficulty": "hard", "card_type": "concept", "front": "How can a threshold committee defend against slow mobile compromises without changing secret S?", "back": "Add shares of a fresh random zero-constant polynomial g(0)=0 across trustees, rotating every share completely while preserving f(0)=S!", "hint": "Proactive secret sharing adds zero-secret polynomials.", "formula_or_smiles": "f_new(x) = f(x) + g_0(x), g_0(0)=0"},

    # Unit 4
    {"id": "zk-c19", "unit_id": "zk4-commitments-merkle", "topic": "Commitment Duality", "difficulty": "easy", "card_type": "concept", "front": "Define the Hiding and Binding guarantees of a cryptographic commitment C = Commit(m, r).", "back": "Hiding: C reveals nothing about m before opening. Binding: prover cannot find m' ≠ m opening cleanly to identical C.", "hint": "No peeking; no retroactive bait-and-switch.", "formula_or_smiles": "Hiding + Binding"},
    {"id": "zk-c20", "unit_id": "zk4-commitments-merkle", "topic": "Pedersen Commitment", "difficulty": "medium", "card_type": "formula", "front": "Write the homomorphic elliptic-curve Pedersen commitment to scalar x using blinding factor r and generators G, H.", "back": "C = xG + rH — perfectly hiding (any x' fits some r') and computationally binding unless log_G(H) is known!", "hint": "Add commitments to add underlying secrets cleanly.", "formula_or_smiles": "C(x, r) = xG + rH"},
    {"id": "zk-c21", "unit_id": "zk4-commitments-merkle", "topic": "Deterministic Hash Trap", "difficulty": "easy", "card_type": "intuition", "front": "Why is raw C = SHA256(color) unsafe as a commitment over a small domain like {Red, Green, Blue}?", "back": "Zero blinding randomness lets the verifier hash all 3 candidate colors in microseconds, breaking Hiding completely!", "hint": "Always concatenate high-entropy random salt r!", "formula_or_smiles": "C = H(color || r_256)"},
    {"id": "zk-c22", "unit_id": "zk4-commitments-merkle", "topic": "Merkle Inclusion Size", "difficulty": "easy", "card_type": "formula", "front": "How many sibling hashes are required to prove one transaction inside a Merkle tree of N = 1,048,576 leaves?", "back": "Only log2(N) = 20 sibling hashes (~640 bytes) rather than downloading all million items!", "hint": "Binary tree height.", "formula_or_smiles": "Proof size = O(log2 N)"},
    {"id": "zk-c23", "unit_id": "zk4-commitments-merkle", "topic": "Fiat–Shamir Non-Interaction", "difficulty": "medium", "card_type": "concept", "front": "Why MUST the Fiat–Shamir hash include BOTH the public statement AND the prover's initial commitment?", "back": "Omitting commitments lets a cheater grind weak challenges; hashing full transcripts prevents picking challenges first!", "hint": "Weak Fiat–Shamir bugs break real protocols.", "formula_or_smiles": "c = H(public || commit)"},
    {"id": "zk-c24", "unit_id": "zk4-commitments-merkle", "topic": "Random Oracle Assumption", "difficulty": "hard", "card_type": "concept", "front": "What ideal mathematical object do proofs of Fiat–Shamir security model SHA-256 or Poseidon as?", "back": "A Random Oracle returning fresh uniformly random outputs per new input query consistently.", "hint": "Public deterministic random dice.", "formula_or_smiles": "H -> Random Oracle RO"},

    # Unit 5
    {"id": "zk-c25", "unit_id": "zk5-zkp-snarks", "topic": "Three ZKP Pillars", "difficulty": "easy", "card_type": "concept", "front": "Name the three formal axioms defining every Zero-Knowledge Proof system.", "back": "1) Completeness (honest provers pass), 2) Soundness (cheaters fail), 3) Zero-Knowledge (simulator matches transcripts with no secret).", "hint": "Honest wins, Liar loses, Witness stays private.", "formula_or_smiles": "Completeness + Soundness + ZK"},
    {"id": "zk-c26", "unit_id": "zk5-zkp-snarks", "topic": "Exponential Soundness", "difficulty": "medium", "card_type": "formula", "front": "If each round catches a single invalid edge on an |E|=9 graph with probability 1/9, what is cheating escape odds after R rounds?", "back": "(1 − 1/9)^R = (8/9)^R — shrinking below 1% at R = 40 rounds and < 2^-128 near R ≈ 753!", "hint": "Independent trial multiplication.", "formula_or_smiles": "P(escape) = (1 - 1/|E|)^R"},
    {"id": "zk-c27", "unit_id": "zk5-zkp-snarks", "topic": "Zero-Knowledge Simulator", "difficulty": "hard", "card_type": "intuition", "front": "How do cryptographers formally prove an interactive 3-coloring verifier gains ZERO secret insight?", "back": "Build a Simulator WITHOUT the coloring that guesses an edge, commits fake valid edge colors, and rewinds on mismatch—matching real transcripts!", "hint": "Rewinding proof technique.", "formula_or_smiles": "Sim(G) ~ View_V(P(G, w), V)"},
    {"id": "zk-c28", "unit_id": "zk5-zkp-snarks", "topic": "Schnorr Sigma Proof", "difficulty": "medium", "card_type": "formula", "front": "Given public key Y = xG, how does Schnorr prove knowledge of x without leaking x cleanly in 1 round?", "back": "Commit R=rG -> Challenge c -> Send s = r + c*x mod n. Verifier checks sG == R + cY!", "hint": "Homomorphic blind masking.", "formula_or_smiles": "sG == R + cY"},
    {"id": "zk-c29", "unit_id": "zk5-zkp-snarks", "topic": "What Succinctness Means", "difficulty": "medium", "card_type": "concept", "front": "What does the 'S' (Succinct) in zk-SNARK promise for a massive 10-million-gate computation?", "back": "Both proof byte size (~200 bytes) and verifier runtime (~milliseconds) scale sublinearly—often O(1) independently of witness/circuit size!", "hint": "Verify huge computations on a phone in milliseconds.", "formula_or_smiles": "Proof size & verify << O(|Circuit|)"},
    {"id": "zk-c30", "unit_id": "zk5-zkp-snarks", "topic": "Arithmetization (R1CS / PLONK)", "difficulty": "hard", "card_type": "concept", "front": "How do zk-SNARKs turn general programs (hashes, signatures, VMs) into algebraic polynomial checks?", "back": "Compile execution traces into polynomial gate equations (R1CS / Plonkish tables) verified at a random evaluation point via Schwartz–Zippel!", "hint": "Two unequal degree-d polynomials rarely match at a random point.", "formula_or_smiles": "Program -> Polynomials + Schwartz-Zippel"},

    # Unit 6
    {"id": "zk-c31", "unit_id": "zk6-lattices-lwe", "topic": "Lattice Definition", "difficulty": "easy", "card_type": "concept", "front": "Mathematically, what geometric structure is a full-rank Euclidean lattice L(B) generated by basis columns b_1..b_n?", "back": "All integer linear combinations Σ z_i b_i with z_i in Z — a regular discrete grid repeating periodically in R^n.", "hint": "Integer coordinates ONLY, never fractional!", "formula_or_smiles": "L(B) = { B z : z in Z^n }"},
    {"id": "zk-c32", "unit_id": "zk6-lattices-lwe", "topic": "Same Lattice, Different Bases", "difficulty": "medium", "card_type": "intuition", "front": "When do two distinct basis matrices B and B' generate the EXACT SAME infinite set of lattice points?", "back": "Whenever B' = B U for an integer unimodular matrix U with det(U) = ±1!", "hint": "Determinant volume stays conserved.", "formula_or_smiles": "B' = B U, det(U) = +-1"},
    {"id": "zk-c33", "unit_id": "zk6-lattices-lwe", "topic": "Hadamard Orthogonality Ratio", "difficulty": "medium", "card_type": "formula", "front": "What does a Hadamard ratio H = (det(B) / ∏||b_i||)^(1/n) near 0 vs near 1 tell you about a basis?", "back": "Near 1 means short, nearly orthogonal vectors (easy Babai rounding); near 0 means acutely skewed needle-like bases where rounding fails!", "hint": "Volume relative to bounding box.", "formula_or_smiles": "0 < H <= 1 (1 = orthogonal)"},
    {"id": "zk-c34", "unit_id": "zk6-lattices-lwe", "topic": "Babai Rounding CVP", "difficulty": "medium", "card_type": "concept", "front": "How does Babai's simple rounding algorithm approximate the Closest Lattice Vector to noisy target t?", "back": "Compute real coefficients c = B^{-1} t, round c_hat = round(c), and return B c_hat — succeeding cleanly ONLY when B is short & orthogonal!", "hint": "Coordinate rounding inside parallelepiped boxes.", "formula_or_smiles": "v_hat = B * round(B^{-1} t)"},
    {"id": "zk-c35", "unit_id": "zk6-lattices-lwe", "topic": "LWE Goldilocks Window", "difficulty": "medium", "card_type": "intuition", "front": "Why must Learning With Errors noise e satisfy 0 < |e| < q/4 cleanly during decryption?", "back": "At noise=0 Gaussian elimination cracks s trivially; at |e| > q/4 noise spills across the midpoint threshold and flips bits!", "hint": "Too cold = cracked; too hot = corrupted decryption.", "formula_or_smiles": "0 < |noise| < q/4"},
    {"id": "zk-c36", "unit_id": "zk6-lattices-lwe", "topic": "Why ML-KEM Beats RSA Long-Term", "difficulty": "easy", "card_type": "concept", "front": "Why can't Shor's Quantum Fourier Transform break LWE / ML-KEM the way it breaks RSA and ECC?", "back": "LWE lacks the periodic hidden Abelian subgroup structure that QFT requires, leaving best known quantum lattice attacks exponential in dimension!", "hint": "No clean hidden periodicity to amplify.", "formula_or_smiles": "No QFT period -> Exp(n) quantum work"},
]


def get_full_zkcrypto_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "zkcrypto",
        "title": "Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices",
        "subtitle": "Elliptic Curve ECDH, Shamir Secret Sharing, Zero-Knowledge 3-Coloring & Schnorr Proofs, and LWE Lattice Crypto",
        "units": ZKCRYPTO_UNITS,
        "labs": ZKCRYPTO_LABS,
        "ecc_presets": ECC_PRESETS,
        "shamir_presets": SHAMIR_PRESETS,
        "zkp_presets": ZKP_PRESETS,
        "lwe_presets": LWE_PRESETS,
        "quiz_questions": ZKCRYPTO_QUIZ_QUESTIONS,
        "rubric_challenges": ZKCRYPTO_RUBRIC_CHALLENGES,
        "landmarks": ZKCRYPTO_LANDMARKS,
        "library": ZKCRYPTO_LIBRARY,
        "glossary": ZKCRYPTO_GLOSSARY,
        "related_videos": ZKCRYPTO_RELATED_VIDEOS,
        "srs_cards": ZKCRYPTO_SRS_CARDS,
    }
