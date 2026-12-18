"""Built-in flagship Target Deep Dive dossiers (Riemann Hypothesis, P vs NP, Protein Folding, Quantum QEC & Shor)."""

from __future__ import annotations

from typing import Any

RIEMANN_DOSSIER_SEED: dict[str, Any] = {
    "slug": "riemann-hypothesis",
    "title": "The Riemann Hypothesis",
    "subtitle": "Where Prime Numbers Turn Into Quantum Harmonics Along Re(s) = 1/2",
    "tagline": (
        "Why an 1859 eight-page paper on complex zeros holds a $1,000,000 Clay Millennium Prize, "
        "governs the sharpest error bound on prime numbers, and mirrors energy levels in heavy atomic nuclei."
    ),
    "accent_color": "#06b6d4",
    "is_builtin": True,
    "has_riemann_lab": True,
    "visualizer_kind": "riemann",
    "why_now": [
        {
            "title": "Prime Distribution Error Bound",
            "badge": "Number Theory",
            "detail": (
                "We already know pi(x) ~ Li(x) by the Prime Number Theorem, but the Riemann Hypothesis is equivalent "
                "to the tightest possible square-root error bound: |pi(x) - Li(x)| <= C * sqrt(x) * ln(x). "
                "Every non-trivial zero acts like a harmonic frequency canceling out deviations from the smooth curve."
            ),
        },
        {
            "title": "RSA & Cryptography Myth Check",
            "badge": "Security Reality",
            "detail": (
                "Viral headlines often claim solving RH would 'break internet encryption tomorrow.' Not quite: "
                "RSA depends on integer factorization difficulty, whereas RH governs global prime spacing guarantees. "
                "Still, fast primality tests (like deterministic Miller-Rabin) and number-theoretic bounds assume ERH."
            ),
        },
        {
            "title": "Quantum Chaos & Random Matrices",
            "badge": "Active Frontier",
            "detail": (
                "Hugh Montgomery and Freeman Dyson discovered in 1972 that the spacings between zeta zeros match the "
                "eigenvalue statistics of GUE random Hermitian matrices (heavy nuclei / quantum chaos). Current frontier "
                "research hunts for a self-adjoint Hilbert-Polya operator or new subconvexity / zero-density breakthroughs."
            ),
        },
    ],
    "depth_ladder": {
        "intuition": {
            "heading": "Tier 1 · Intuition — The Music of the Primes",
            "summary": "Think of prime numbers as irregular drumbeats, and Riemann's zeta zeros as pure tuning forks whose overtones reconstruct the exact staircase of primes.",
            "body": (
                "At first glance, primes (`2, 3, 5, 7, 11, 13, 17, 19...`) look chaotic—sometimes clustered like twins (`11, 13`), "
                "sometimes followed by huge gaps. Smooth curves like $x / \\ln(x)$ or $\\text{Li}(x)$ capture the average trend cleanly, "
                "leaving jagged wiggles above and below.\n\n"
                "**Bernhard Riemann's 1859 surprise:** Instead of hunting primes one by one, examine the **zeta function** "
                "$\\zeta(s) = \\sum_{n=1}^{\\infty} 1/n^s$ over complex numbers $s = \\sigma + i t$. Its zeros (places where $\\zeta(s) = 0$) "
                "behave like Fourier sound waves. Adding the wave from each zero progressively sculpts the smooth curve into the exact prime staircase!"
            ),
        },
        "college": {
            "heading": "Tier 2 · College Math — Analytic Continuation & Euler Product",
            "summary": "Euler connected integers to primes via an infinite product; Riemann extended that bridge across the whole complex plane.",
            "body": (
                "For $\\text{Re}(s) > 1$, the series converges and factors into Euler's prime product:\n\n"
                "$$\\zeta(s) = \\sum_{n=1}^{\\infty} \\frac{1}{n^s} = \\prod_{p \\text{ prime}} \\frac{1}{1 - p^{-s}}$$\n\n"
                "Using **analytic continuation**, $\\zeta(s)$ extends uniquely to every complex $s \\neq 1$ and satisfies the mirror symmetry "
                "relating $s$ and $1 - s$ around the **critical line** $\\text{Re}(s) = 1/2$.\n\n"
                "- **Trivial zeros:** Negative even integers $s = -2, -4, -6, \\dots$\n"
                "- **Critical strip:** $0 < \\text{Re}(s) < 1$, where all non-trivial zeros live.\n"
                "- **The Hypothesis:** Every non-trivial zero satisfies $\\text{Re}(s) = 1/2$ (computed for the first **10 trillion+** zeros without a single counterexample!)."
            ),
        },
        "frontier": {
            "heading": "Tier 3 · Research Frontier — Explicit Formula, GUE & Hilbert–Pólya",
            "summary": "Why proving no zero ever slips slightly off σ = 1/2 remains the hardest open problem in mathematics.",
            "body": (
                "Riemann's **Explicit Formula** links primes directly to zeta zeros $\\rho = \\sigma + i\\gamma$ via:\n\n"
                "$$\\psi(x) = x - \\sum_{\\rho} \\frac{x^{\\rho}}{\\rho} - \\ln(2\\pi) - \\frac{1}{2}\\ln(1 - x^{-2})$$\n\n"
                "If any zero existed with $\\sigma > 1/2$, its term $x^{\\sigma}$ would dominate the error forever. Recent frontier breakthroughs include:\n"
                "- **Guth–Maynard (2024):** Improved density bounds on hypothetical off-line zeros near $\\sigma = 3/4$, breaking a 50+ year Ingham bottleneck.\n"
                "- **GUE Random Matrix Bridge:** Montgomery–Odlyzko pair correlations suggest zeta zeros may be eigenvalues of an unknown Hermitian operator (**Hilbert–Pólya conjecture**).\n"
                "- **GRH & Langlands:** Extending RH to Dirichlet $L$-functions and automorphic $L$-functions underpins modern analytic number theory."
            ),
        },
    },
    "key_formulas": [
        {
            "label": "Euler Product (Re(s) > 1)",
            "latex": "\\zeta(s) = \\sum_{n=1}^{\\infty} n^{-s} = \\prod_{p} (1 - p^{-s})^{-1}",
            "note": "Turns addition over all integers into multiplication over primes alone.",
        },
        {
            "label": "Critical Line Location",
            "latex": "s = 0.5 + i t",
            "note": "Every verified non-trivial zero lies along vertical slice sigma = 1/2.",
        },
        {
            "label": "PNT Approximation",
            "latex": "\\pi(x) \\approx x / \\ln(x)",
            "note": "Quick asymptotic prime count; Li(x) tracks much closer.",
        },
        {
            "label": "RH Error Envelope",
            "latex": "|\\pi(x) - \\text{Li}(x)| <= \\sqrt{x} \\cdot \\ln(x)",
            "note": "Square-root cancellation achieved iff Re(rho) = 1/2 for all zeros.",
        },
    ],
    "lore_links": [
        {
            "factory_id": "calculus",
            "tab": "slope-lab",
            "title": "Visual Calculus: Integrals & Li(x)",
            "reason": "See why integrating 1/ln(t) gives Li(x), the smooth backbone of prime density.",
        },
        {
            "factory_id": "algebra",
            "tab": "parabola-lab",
            "title": "Visual Algebra: Logs & Exponents",
            "reason": "Build rock-solid intuition for ln(x) growth vs x^0.5 error bounds.",
        },
        {
            "factory_id": "probstats",
            "tab": "clt-lab",
            "title": "Probability & CLT: Random-Walk Fluctuations",
            "reason": "Compare coin-flip sqrt(N) dispersion with Riemann's O(sqrt(x) ln x) prime fluctuations.",
        },
        {
            "factory_id": "algorithms",
            "tab": "bigo-lab",
            "title": "Algorithms: Sieve & Modular Primes",
            "reason": "Inspect prime sieving complexity vs deterministic ERH-backed primality.",
        },
        {
            "factory_id": "quantum",
            "tab": "wave-lab",
            "title": "Quantum Mechanics: Eigenvalues & Energy Levels",
            "reason": "Connect discrete spectral lines to Montgomery-Odlyzko GUE zero spacings.",
        },
        {
            "factory_id": "cyber",
            "tab": "crypto-lab",
            "title": "Cybersecurity: RSA Key Primes",
            "reason": "Separate real cryptographic hardness (factoring) from prime distribution theory.",
        },
    ],
    "milestones": [
        {"year": "1737", "title": "Euler Product", "detail": "Leonhard Euler proves Sum(1/n^s) = Product(1 - p^(-s))^(-1) for real s > 1."},
        {"year": "1859", "title": "Riemann's 8-Page Memoir", "detail": "Bernhard Riemann introduces complex zeta continuation, the explicit formula, and conjectures all non-trivial zeros sit at Re(s) = 1/2."},
        {"year": "1896", "title": "Prime Number Theorem Proved", "detail": "Hadamard and de la Vallee Poussin prove pi(x) ~ Li(x) by showing zeta(1 + it) != 0."},
        {"year": "1972", "title": "Montgomery–Dyson Tea", "detail": "Pair correlation of zeta zeros matches eigenvalues of GUE random Hermitian matrices."},
        {"year": "2000", "title": "Clay Millennium Prize", "detail": "Riemann Hypothesis named one of seven $1,000,000 Millennium Problems."},
        {"year": "2020–2024", "title": "10T+ Zeros & Zero-Density Bounds", "detail": "Platt–Trudgian verify 1.2e13 zeros computationally; Guth–Maynard break the 1940 Ingham large-values bound."},
    ],
}

PVSNP_DOSSIER_SEED: dict[str, Any] = {
    "slug": "p-vs-np",
    "title": "P vs NP & Complexity Frontiers",
    "subtitle": "Why Checking a Sudoku Takes Milliseconds While Finding One Can Exhaust the Universe",
    "tagline": (
        "The central asymmetry of computation and a $1,000,000 Clay Millennium Problem: "
        "can every puzzle whose solution is quick to verify also be quick to solve?"
    ),
    "accent_color": "#f59e0b",
    "is_builtin": True,
    "has_riemann_lab": False,
    "visualizer_kind": "p-vs-np",
    "why_now": [
        {
            "title": "Search vs. Verification Asymmetry",
            "badge": "Core Paradox",
            "detail": (
                "Checking a 3-coloring on 500 edges takes one linear scan. Discovering a valid coloring from scratch "
                "appears to hit an exponential combinatorial wall unless clever structure collapses the search tree."
            ),
        },
        {
            "title": "NP-Completeness Unifies 3,000+ Puzzles",
            "badge": "Cook–Levin & Karp",
            "detail": (
                "Any fast polynomial algorithm for Boolean SAT, Graph 3-Coloring, Traveling Salesperson, or Protein Lattice "
                "Packing immediately solves EVERY problem in NP in polynomial time."
            ),
        },
        {
            "title": "Cryptography & Modern AI Optimization",
            "badge": "Real-World Impact",
            "detail": (
                "If P = NP with a small polynomial, public-key cryptography collapses, math proofs become automated, "
                "and logistics/chip routing change overnight. Meanwhile heuristic CDCL SAT solvers solve millions of real instances!"
            ),
        },
    ],
    "depth_ladder": {
        "intuition": {
            "heading": "Tier 1 · Intuition — Jigsaw Puzzles vs. Checking the Picture",
            "summary": "If a friend hands you a finished jigsaw puzzle, you can verify every tab matches in seconds—even if assembling it blind took days.",
            "body": (
                "Computer scientists divide puzzles into two neighborhoods:\n\n"
                "- **P (Polynomial Time):** Problems a computer solves smoothly as input size $n$ grows—like sorting a list, shortest road paths, or checking an equation ($O(n \\log n)$ or $O(n^2)$).\n"
                "- **NP (Non-deterministic Polynomial):** Problems where **verifying** a proposed answer (`certificate`) is fast ($O(n^k)$), even if finding that answer feels like hunting through a haystack of $2^n$ possibilities.\n\n"
                "**The Big Question:** Is creativity just hidden fast search ($P = NP$), or is verifying fundamentally easier than discovering ($P \\neq NP$)?"
            ),
        },
        "college": {
            "heading": "Tier 2 · College CS — Polynomial Reductions & Cook–Levin",
            "summary": "Karp's 21 NP-complete problems form an equivalence ring: crack one, crack them all.",
            "body": (
                "A language $L$ is **NP-complete** if $L \\in \\text{NP}$ and every problem $A \\in \\text{NP}$ reduces to $L$ in polynomial time ($A \\le_p L$).\n\n"
                "$$\\text{Runtime}(n) \\le c \\cdot n^k \\quad (\\text{class P}) \\qquad \\text{vs.} \\qquad \\text{Brute Force} \\sim 3^n$$"
                "\n\nIn 1971, Stephen Cook and Leonid Levin proved **3-SAT** encodes the entire execution tableau of any non-deterministic Turing machine. "
                "Soon after, Richard Karp reduced 3-SAT to **Graph 3-Coloring**, Clique, Vertex Cover, and TSP—showing exponential hardness concentrates onto one cliff edge."
            ),
        },
        "frontier": {
            "heading": "Tier 3 · Research Frontier — Barriers & Fine-Grained Complexity",
            "summary": "Three mathematical barriers explain why P != NP resisted 50+ years of proof attempts.",
            "body": (
                "To prove $P \\neq NP$, a proof must bypass three famous traps that foil standard diagonalization and circuit bounds:\n\n"
                "- **Relativization (Baker–Gill–Solovay 1975):** Oracles exist where $P^A = NP^A$ and where $P^B \\neq NP^B$.\n"
                "- **Natural Proofs (Razborov–Rudich 1994):** Any generic 'combinatorial largeness + constructivity' proof of circuit lower bounds would break pseudorandom generators.\n"
                "- **Algebrization (Aaronson–Wigderson 2008):** Even interactive proof arithmetization hits algebraic extensions.\n"
                "- **Active Frontier:** **Geometric Complexity Theory (GCT)** (Mulmuley), **SETH** fine-grained lower bounds, and **Average-Case / Phase-Transition SAT** thresholds ($\\alpha_c \\approx 4.267$ clauses/variable)."
            ),
        },
    },
    "key_formulas": [
        {
            "label": "Exponential Search vs Verifier",
            "latex": "T_{\\text{search}}(n) = 3^n",
            "note": "Exponential growth explodes past cosmic atom counts around n = 170.",
        },
        {
            "label": "Polynomial Verifier Cost",
            "latex": "T_{\\text{verify}}(n) = n^2 + 3n",
            "note": "Checking all edge constraints scales smoothly as a small polynomial.",
        },
        {
            "label": "Graph 3-Coloring Clause Count",
            "latex": "C(n) = 0.5 n^2 - 0.5 n",
            "note": "Dense edge interactions rapidly constrain feasible color assignments.",
        },
        {
            "label": "Speedup Gap Ratio",
            "latex": "R(n) = 2^n / n^3",
            "note": "Even at n = 40, brute search lags verification by over 17 million x.",
        },
    ],
    "lore_links": [
        {
            "factory_id": "algorithms",
            "tab": "bigo-lab",
            "title": "Algorithms: Big-O & Graphs",
            "reason": "Compare O(n log n) vs O(2^n) scaling curves and DFS/DP traversal firsthand.",
        },
        {
            "factory_id": "logic",
            "tab": "truth-lab",
            "title": "Formal Logic: SAT & Clauses",
            "reason": "Connect Boolean truth tables and satisfiability directly to NP-completeness.",
        },
        {
            "factory_id": "cyber",
            "tab": "crypto-lab",
            "title": "Cybersecurity: Trapdoor Hardness",
            "reason": "See why digital signatures and RSA rely on one-way asymmetry (NP ∩ coNP).",
        },
        {
            "factory_id": "probstats",
            "tab": "clt-lab",
            "title": "Probability: Random Phase Transitions",
            "reason": "Inspect randomized algorithms (BPP) and random-SAT solvability cliffs.",
        },
    ],
    "milestones": [
        {"year": "1956", "title": "Gödel's Letter to von Neumann", "detail": "Kurt Gödel first poses whether theorem proving can beat brute-force search in n or n^2 steps."},
        {"year": "1971", "title": "Cook–Levin Theorem", "detail": "Stephen Cook & Leonid Levin prove SAT is NP-complete, creating a universal target."},
        {"year": "1972", "title": "Karp's 21 Problems", "detail": "Richard Karp links 3-Coloring, Clique, Knapsack, and TSP into one equivalence class."},
        {"year": "1994", "title": "Natural Proofs Barrier", "detail": "Razborov & Rudich prove why naive circuit-complexity lower bounds hit cryptographic walls."},
        {"year": "2000–Today", "title": "Millennium Prize & Modern SAT", "detail": "P vs NP stays open mathematically while industrial CDCL SAT solvers crack 10M-variable hardware bugs."},
    ],
}

PROTEIN_FOLDING_DOSSIER_SEED: dict[str, Any] = {
    "slug": "protein-folding",
    "title": "Protein Folding & Energy Funnels",
    "subtitle": "How a 1D Amino Acid Ribbon Finds Its 3D Shape in Milliseconds — Avoiding Levinthal's Astronomic Paradox",
    "tagline": (
        "A 100-residue protein has roughly 3^100 possible backbones, yet folds reliably in a blink. "
        "Discover why rugged energy funnels, hydrophobic collapse, and AlphaFold-3 geometry crack life's 50-year puzzle."
    ),
    "accent_color": "#10b981",
    "is_builtin": True,
    "has_riemann_lab": False,
    "visualizer_kind": "protein-folding",
    "why_now": [
        {
            "title": "Levinthal's Paradox vs. Real Speed",
            "badge": "Thermodynamics",
            "detail": (
                "Randomly sampling 10^47 conformations would outlast the age of the universe (~10^17 seconds). "
                "Proteins beat this via local-to-global nucleation down a biased funnel toward low free energy."
            ),
        },
        {
            "title": "Hydrophobic Collapse Drives Shape",
            "badge": "Molecular Biology",
            "detail": (
                "Oil-like (hydrophobic, H) side chains flee surrounding water molecules and pack tightly into the core, "
                "while water-loving (polar, P) residues face outward—turning entropy of water into the main folding engine."
            ),
        },
        {
            "title": "AlphaFold 3 & De Novo Protein Design",
            "badge": "AI Revolution",
            "detail": (
                "Diffusion and Evoformer attention networks now predict 3D structures and drug-binding pockets across "
                "200M+ proteins—and reverse-design custom enzymes from scratch."
            ),
        },
    ],
    "depth_ladder": {
        "intuition": {
            "heading": "Tier 1 · Intuition — Oil Drops on a String Rolling Down a Funnel",
            "summary": "Imagine beads on a bracelet where greasy beads hate water and cling together while friendly beads stay outside.",
            "body": (
                "Think of a protein chain as a necklace made of two personalities:\n\n"
                "- **Hydrophobic (`H`) beads:** Like olive oil droplets—water shoves them together so they hide in the middle.\n"
                "- **Polar (`P`) beads:** Like salt or sugar—happy hugging surrounding water on the outside.\n\n"
                "Instead of trying every twist blindly, the chain jiggles thermally, quickly clicks nearby `H` beads into small pockets, "
                "and rolls down a **funnel-shaped energy landscape** toward its single deepest valley (`native state`)."
            ),
        },
        "college": {
            "heading": "Tier 2 · College Biophys — Free Energy, Boltzmann Weights & HP Models",
            "summary": "Stability balances favorable enthalpy/hydrophobic contacts against conformational entropy.",
            "body": (
                "The thermodynamic driving equation is Gibbs free energy:\n\n"
                "$$\\Delta G(T) = \\Delta H - T \\cdot \\Delta S$$\n\n"
                "In **Dill's 2D HP Lattice Model**, each non-adjacent `H–H` contact contributes $\\epsilon = -1$ unit of energy: "
                "$E = -n_{\\text{HH}}$. At thermal temperature $T$, a Metropolis step from energy $E_1$ to $E_2$ is accepted with probability:\n\n"
                "$$P_{\\text{accept}} = \\min\\left(1,\\; e^{-(E_2 - E_1)/T}\\right)$$\n\n"
                "Too cold ($T \\to 0$): chains freeze in misfolded kinetic traps. Too hot: thermal noise unfolds the native core."
            ),
        },
        "frontier": {
            "heading": "Tier 3 · Research Frontier — Rugged Traps, Prions & Diffusion Folding",
            "summary": "Why sequences misfold into amyloid plaques and how neural diffusion learns the funnel.",
            "body": (
                "Real sequences walk a tightrope between **foldability** (deep energy gap below competing traps) and **functional flexibility** "
                "(intrinsically disordered regions that fold only on target binding):\n\n"
                "- **Kinetic Traps & Amyloids:** Point mutations or stress can create a deep alternate valley, causing aggregates (Alzheimer's, prions).\n"
                "- **MSAs & Evoformer / Diffusion (AlphaFold 3, ESMFold, RFdiffusion):** Co-evolving residue pairs ($i, j$) encode 3D distance matrices directly in sequence conservation.\n"
                "- **Frontier Open Target:** Predicting dynamic conformational ensembles, allosteric transitions, and exact $\\Delta\\Delta G$ mutation shifts cleanly."
            ),
        },
    },
    "key_formulas": [
        {
            "label": "Gibbs Folding Stability",
            "latex": "G = H - T \\cdot S",
            "note": "Native state wins only when enthalpy & water entropy gains beat chain entropy loss.",
        },
        {
            "label": "Boltzmann Acceptance Probability",
            "latex": "P = e^{-dE / T}",
            "note": "Simulated annealing lets chains hop out of shallow misfolded traps when T > 0.",
        },
        {
            "label": "Levinthal Conf. Count",
            "latex": "N(L) = 3^L",
            "note": "Even L = 100 amino acids creates 5e47 conformations—impossible by blind search.",
        },
        {
            "label": "HP Lattice Contact Energy",
            "latex": "E(c) = -1 \\cdot c",
            "note": "Each non-bonded H–H neighbor contact lowers energy by one stabilizing step.",
        },
    ],
    "lore_links": [
        {
            "factory_id": "biochem",
            "tab": "codex",
            "title": "Biochemistry: DNA → Amino Acids",
            "reason": "Connect genetic codons directly to 20 side-chain polarities and enzyme pockets.",
        },
        {
            "factory_id": "orgo",
            "tab": "codex",
            "title": "Organic Chem: Peptide Bonds & H-Bonds",
            "reason": "Inspect planar amide resonance, chirality (L-amino acids), and dipole interactions.",
        },
        {
            "factory_id": "physics",
            "tab": "thermo-lab",
            "title": "Physics: Thermal Energy & Equilibrium",
            "reason": "Link temperature kT, Boltzmann statistics, and heat flow to molecular motion.",
        },
        {
            "factory_id": "ml",
            "tab": "opt-lab",
            "title": "ML: Rugged Energy Landscapes",
            "reason": "Compare protein folding energy funnels directly with neural loss optimization.",
        },
    ],
    "milestones": [
        {"year": "1961", "title": "Anfinsen's Thermodynamic Hypothesis", "detail": "Ribonuclease refolds spontaneously after denaturing—sequence alone encodes 3D structure."},
        {"year": "1969", "title": "Levinthal's Paradox", "detail": "Cyrus Levinthal proves blind search takes 10^27+ years, motivating folding pathways."},
        {"year": "1985", "title": "Dill HP Model & Energy Funnels", "detail": "Ken Dill & Peter Wolynes formalize hydrophobic collapse and funnel-shaped energy landscapes."},
        {"year": "2020–2024", "title": "AlphaFold 2 & AlphaFold 3", "detail": "Deep attention + diffusion networks achieve atomic-scale prediction for proteins and complexes."},
    ],
}

QUANTUM_SHOR_DOSSIER_SEED: dict[str, Any] = {
    "slug": "quantum-error-correction",
    "title": "Quantum Error Correction & Shor's Algorithm",
    "subtitle": "How Period-Finding Breaks RSA While Stabilizer Parity Checks Protect Fragile Qubits Below Threshold",
    "tagline": (
        "Two pillars of Peter Shor's 1994–1995 revolution: using quantum wave interference to factor huge numbers exponentially faster, "
        "and detecting bit/phase errors via parity ancillas without ever peeking at the secret quantum state."
    ),
    "accent_color": "#8b5cf6",
    "is_builtin": True,
    "has_riemann_lab": False,
    "visualizer_kind": "quantum-shor",
    "why_now": [
        {
            "title": "Shor's QFT Speedup vs. RSA/ECC",
            "badge": "Post-Quantum Urgency",
            "detail": (
                "Classical factoring needs sub-exponential time exp(O(b^(1/3))). Shor's algorithm transforms factoring "
                "into finding the period r of a^x mod N via the Quantum Fourier Transform—running in O((log N)^3)!"
            ),
        },
        {
            "title": "You Can't Clone or Directly Read a Qubit",
            "badge": "QEC Breakthrough",
            "detail": (
                "No-Cloning forbids simple backups, and measuring a data qubit collapses its superposition. "
                "Instead, Shor/Surface codes entangle ancilla qubits to measure ONLY parity syndromes (Z1 Z2, Z2 Z3)."
            ),
        },
        {
            "title": "Below-Threshold Surface Codes Are Here",
            "badge": "2024–2026 Frontier",
            "detail": (
                "Once physical gate error p drops below the Surface Code threshold (~1%), scaling code distance d "
                "drives logical error rate down exponentially—unlocking fault-tolerant logical qubits."
            ),
        },
    ],
    "depth_ladder": {
        "intuition": {
            "heading": "Tier 1 · Intuition — Hearing the Rhythm of Remainders & Checking Parity Blindfolded",
            "summary": "Shor turns secret factoring into finding a musical beat with a quantum prism; QEC spots which twin tripped without looking at either twin's outfit.",
            "body": (
                "**Part A — Shor's Trick:** Factoring $N = 15$ feels hard in reverse, yet powers like $7^x \\bmod 15$ repeat in a clean loop: "
                "`1, 7, 4, 13, 1, 7, 4, 13...` (period $r = 4$!). Once you know $r = 4$, $\\gcd(7^{4/2} \\pm 1, 15) = \\gcd(49 \\pm 1, 15)$ gives **$3$ and $5$**!\n\n"
                "**Part B — Quantum Error Correction:** Measuring a qubit `a|0> + b|1>` destroys `a` and `b`. Instead, spread 1 logical qubit across 3 (`a|000> + b|111>`) and ask two referees: "
                "*'Do qubits 1 and 2 match?'* and *'Do qubits 2 and 3 match?'* If qubit 2 flips (`a|010> + b|101>`), both referees shout **MISMATCH (`11`)**—pinpointing qubit 2 while leaving the secret `a, b` untouched!"
            ),
        },
        "college": {
            "heading": "Tier 2 · College Quantum — QFT Peaks & Stabilizer Threshold Scaling",
            "summary": "Constructive interference concentrates probability at integer multiples of Q/r; distance-d codes suppress errors exponentially.",
            "body": (
                "Evaluating $f(x) = a^x \\bmod N$ in superposition over $Q = 2^n$ states collapses to a periodic comb spaced by $r$. "
                "Applying the **Quantum Fourier Transform (QFT)** converts spacing $r$ in time into sharp constructive peaks at:\n\n"
                "$$k \\approx m \\cdot \\frac{Q}{r}, \\qquad P(k) = \\left|\\frac{1}{\\sqrt{M}}\\sum_{j=0}^{M-1} e^{2\\pi i (j r k)/Q}\\right|^2$$\n\n"
                "For **Fault-Tolerant QEC** of code distance $d$ (correcting $t = \\lfloor (d-1)/2 \\rfloor$ errors), when physical error $p < p_{\\text{th}} \\approx 0.01$:\n\n"
                "$$p_L \\approx 0.1 \\cdot \\left(\\frac{p}{p_{\\text{th}}}\\right)^{(d+1)/2}$$"
            ),
        },
        "frontier": {
            "heading": "Tier 3 · Research Frontier — qLDPC Codes, Magic-State Factories & Real-Time Decoders",
            "summary": "Shrinking the 1,000:1 physical-to-logical qubit overhead via high-rate LDPC and fast MWPM/neural decoders.",
            "body": (
                "Running Shor on RSA-2048 with naive 2D Surface Codes takes millions of physical qubits mostly spent on **magic state distillation** ($T$-gates).\n\n"
                "- **Quantum LDPC (Bivariate Bicycle / Hypergraph Product):** Pack far more logical qubits per physical qubit than 2D Surface Codes.\n"
                "- **Lattice Surgery & Real-Time Decoding:** Decoders must solve Minimum-Weight Perfect Matching (MWPM) in $< 1\\,\\mu\\text{s}$ per round to outrun decoherence.\n"
                "- **Post-Quantum Cryptography (NIST ML-KEM / ML-DSA):** Deployed right now in TLS 1.3 because adversaries can *harvest encrypted traffic now, decrypt later* once fault-tolerant QCs mature."
            ),
        },
    },
    "key_formulas": [
        {
            "label": "Logical Error Suppression",
            "latex": "p_L = 0.1 \\cdot (p / p_{\\text{th}})^t",
            "note": "When physical error p < p_th, raising distance parameter t drops logical failures exponentially.",
        },
        {
            "label": "Modular Order Equation",
            "latex": "a^r \\bmod N = 1",
            "note": "Period r of modular exponentiation yields factors via gcd(a^(r/2) +/- 1, N).",
        },
        {
            "label": "QFT Peak Spacing",
            "latex": "k = m \\cdot Q / r",
            "note": "Frequency peaks invert directly to period r via Continued Fractions.",
        },
        {
            "label": "3-Qubit Majority Failure",
            "latex": "P_{\\text{fail}}(p) = 3 p^2 - 2 p^3",
            "note": "Two independent flips fool a distance-3 repetition code; below p = 0.5, coding helps!",
        },
    ],
    "lore_links": [
        {
            "factory_id": "quantum",
            "tab": "circuit-lab",
            "title": "Quantum: Gates & Entanglement",
            "reason": "Play with Hadamard superposition, CNOT entanglement, and Bloch phases firsthand.",
        },
        {
            "factory_id": "cyber",
            "tab": "crypto-lab",
            "title": "Cybersecurity: RSA & PQC Migration",
            "reason": "See how TLS 1.3 defends against Shor with post-quantum key exchange.",
        },
        {
            "factory_id": "linalg",
            "tab": "matrix-lab",
            "title": "Linear Algebra: Unitary Matrices",
            "reason": "Understand QFT and Pauli stabilizers as clean orthogonal/unitary matrix rotations.",
        },
        {
            "factory_id": "algorithms",
            "tab": "bigo-lab",
            "title": "Algorithms: Exponential vs Poly Time",
            "reason": "Contrast classical number-field sieve scaling against Shor's O(b^3) polynomial cost.",
        },
    ],
    "milestones": [
        {"year": "1994", "title": "Shor's Factoring Algorithm", "detail": "Peter Shor shows quantum period-finding cracks integer factoring and discrete logs exponentially faster."},
        {"year": "1995", "title": "First 9-Qubit Quantum Error Code", "detail": "Shor (and Steane) prove quantum noise can be discretized into X/Z syndromes without collapsing state."},
        {"year": "1997–2002", "title": "Kitaev's Toric & Surface Codes", "detail": "Topological planar codes raise fault-tolerance threshold to ~1% with nearest-neighbor 2D wiring."},
        {"year": "2023–2026", "title": "Below-Threshold Logical Qubits & PQC", "detail": "Hardware experiments demonstrate error suppression with growing distance while NIST standardizes ML-KEM."},
    ],
}

CONSCIOUSNESS_DOSSIER_SEED: dict[str, Any] = {
    "slug": "consciousness-hard-problem",
    "title": "Consciousness & The Hard Problem",
    "subtitle": "From Neural Action Potentials & Global Workspace Ignition to IIT Φ and Qualia",
    "tagline": (
        "Why explaining memory, attention, and language reflexes ('Easy Problems') still leaves open why physical silicon or carbon computation feels like anything from the inside."
    ),
    "accent_color": "#c084fc",
    "is_builtin": True,
    "has_riemann_lab": False,
    "visualizer_kind": "consciousness",
    "why_now": [
        {
            "title": "Global Neuronal Workspace vs IIT 4.0",
            "badge": "COGITATE Adversarial Test",
            "detail": (
                "Large adversarial neuroscience collaborations now pit Global Neuronal Workspace Theory (frontal-parietal broadcast ignition around 250–300ms) "
                "against Integrated Information Theory (posterior cortical hot-zone intrinsic cause-effect power Φ)."
            ),
        },
        {
            "title": "AI Agency vs Sentience Gap",
            "badge": "AI Philosophy",
            "detail": (
                "Frontier Transformers pass complex reasoning and introspection tests without biological pain sensors or unified recurrent workspaces—forcing crisp operational tests for moral patienthood."
            ),
        },
        {
            "title": "Clinical Disorders of Consciousness",
            "badge": "Neuroscience & Anesthesia",
            "detail": (
                "Perturbational Complexity Index (PCI) pulses TMS waves across cortex to distinguish locked-in awareness from vegetative states and propofol loss of integration."
            ),
        },
    ],
    "depth_ladder": {
        "intuition": {
            "heading": "Tier 1 · Intuition — Why Zombies Are Conceivable",
            "summary": "You can explain every chemical synapse triggering a flinch from hot coffee—without ever mentioning the felt sting of heat.",
            "body": (
                "David Chalmers splits consciousness research cleanly in two:\n\n"
                "- **The Easy Problems:** Explaining reportability, gaze tracking, sleep cycles, and speech generation via neural circuits. Hard engineering, clear functional targets.\n"
                "- **The Hard Problem:** Why doesn't all that information processing simply happen **'in the dark'**, without subjective redness, pain, or inner cinema (**qualia**)?\n\n"
                "Modern neuroscientists look for measurable correlates: sudden long-range **Global Workspace Ignition** across brain regions vs. **Integrated Information ($\\Phi$)**—how much extra unified information a whole brain generates above split halves."
            ),
        },
        "college": {
            "heading": "Tier 2 · Neuroscience & Information Theory — GNW, IIT & PCI",
            "summary": "Comparing functional global broadcast architectures against causal-structure irreducibility.",
            "body": (
                "Two flagship mathematical programs dominate empirical consciousness science:\n\n"
                "1. **Global Neuronal Workspace (Baars, Dehaene, Changeux):** Sensory signals stay unconscious until bottom-up activation crosses a non-linear **ignition threshold**, broadcasting globally across prefrontal-parietal bottlenecks for working memory & verbal report.\n"
                "2. **Integrated Information Theory (Tononi):** Consciousness equals intrinsic cause-effect power $\\Phi = \\min_{\\text{cut}} D_{\\text{KL}}(\\text{Whole} \\parallel \\text{Partitioned Parts})$. Cutting corpus callosum wires slashes $\\Phi$ immediately!\n\n"
                "Clinically, **Perturbational Complexity Index (PCI)** compresses Lempel-Ziv EEG responses after TMS pulses: deep sleep & propofol collapse into simple echoes (`PCI < 0.31`), whereas waking & REM dreaming sustain rich integrated reverberations."
            ),
        },
        "frontier": {
            "heading": "Tier 3 · Research Frontier — Adversarial Collaboration & Synthetic Minds",
            "summary": "Can purely feedforward attention blocks sustain integrated cause-effect structure, or do recurrent global workspaces require architectural recurrence?",
            "body": (
                "Recent landmark tests (**COGITATE Consortium, 2023–2025**) revealed neither pure prefrontal broadcast nor pure posterior IIT predictions swept every benchmark cleanly:\n"
                "- Sustained sensory maintenance stayed sharply localized in posterior visual cortex, while transient ignition bursts appeared at stimulus onset/offset in frontal areas.\n"
                "- Under standard IIT axioms, a pure feedforward Transformer trained on identical I/O maps yields $\\Phi = 0$ even while exhibiting rich conversational behavior—raising profound questions for **functionalism vs substrate causality**."
            ),
        },
    },
    "key_formulas": [
        {
            "label": "Integrated Information Partition",
            "latex": "\\Phi = \\min_{\\text{MIP}} D_{\\text{KL}}\\big(p(X_t \\mid X_{t-1}) \\;\\Vert\\; p(X_t^A \\mid X_{t-1}^A)\\,p(X_t^B \\mid X_{t-1}^B)\\big)",
            "note": "Minimum Information Partition measures how much causal power vanishes across the system's weakest cut.",
        },
        {
            "label": "Workspace Ignition Gain",
            "latex": "G_{\\text{net}} = \\sum_{i \\neq j} W_{ij}\\,a_j \\;>\\; \\theta_{\\text{ignite}}",
            "note": "Recurrent long-range cortico-cortical amplification tips local activity into non-linear global broadcast.",
        },
        {
            "label": "Perturbational Complexity (PCI)",
            "latex": "\\mathrm{PCI} = \\frac{c_{\\text{LZ}}(S_{\\text{TMS}})}{\\log_2(L)\\cdot H(S)}",
            "note": "Normalized Lempel-Ziv complexity > 0.31 reliably separates conscious wake/REM from unconscious anesthesia.",
        },
    ],
    "lore_links": [
        {"factory_id": "neuro", "tab": "synapse-lab", "title": "Neuroscience: Circuits & Anesthesia", "reason": "See how Hodgkin–Huxley inhibition, thalamus gates & split-brain lesions reshape awareness."},
        {"factory_id": "alife", "tab": "bioelectric-lab", "title": "Artificial Life: Basal Cognition & V_mem", "reason": "Explore scale-free cognitive light cones, aneural bioelectric memory & Xenobot plasticity."},
        {"factory_id": "philosophy", "tab": "contract-mind-lab", "title": "Philosophy: Qualia & AI Matrix", "reason": "Compare Chalmers, Nagel, Mary's Room & Chinese Room against AI agency metrics."},
        {"factory_id": "cogpsych", "tab": "chunking-lab", "title": "CogPsych: Working Memory", "reason": "Inspect why conscious Global Workspace holds ~4±1 chunks simultaneously."},
        {"factory_id": "infotheory", "tab": "kl-lab", "title": "InfoTheory: KL & Entropy", "reason": "Explore D_KL divergence and Lempel–Ziv compressibility underlying IIT Φ and PCI."},
    ],
    "milestones": [
        {"year": "1974", "title": "Nagel: 'What Is It Like to Be a Bat?'", "detail": "Establishes irreducible subjective perspective as the hallmark puzzle physical reduction overlooks."},
        {"year": "1988", "title": "Baars Global Workspace Theory", "detail": "Frames consciousness as a central theater broadcasting winning unconscious modules globally."},
        {"year": "1995", "title": "Chalmers Defines the Hard Problem", "detail": "Separates functional 'Easy Problems' of cognition from the puzzle of why experience feels like anything."},
        {"year": "2023–2026", "title": "COGITATE & LLM Introspection", "detail": "Adversarial fMRI/MEG tests confront IIT vs GNW while transformer models ignite AI sentience rubrics."},
    ],
}

ABIOGENESIS_DOSSIER_SEED: dict[str, Any] = {
    "slug": "origin-of-life-abiogenesis",
    "title": "Origin of Life & Abiogenesis",
    "subtitle": "From Non-Living Prebiotic Chemistry to Self-Replicating RNA Worlds & Protocells",
    "tagline": (
        "How geochemistry crossed Eigen's replication error catastrophe, concentrated nucleotides without enzymes, and harnessed alkaline vent proton gradients to ignite Darwinian evolution."
    ),
    "accent_color": "#84cc16",
    "is_builtin": True,
    "has_riemann_lab": False,
    "visualizer_kind": "abiogenesis",
    "why_now": [
        {
            "title": "Autocatalytic RNA & Ribozymes",
            "badge": "Molecular Origins",
            "detail": (
                "Laboratory in vitro evolution now yields short RNA polymerases capable of copying long RNA templates—narrowing the chicken-and-egg gap between DNA information and protein catalysis."
            ),
        },
        {
            "title": "Hydrothermal Proton Gradients",
            "badge": "Prebiotic Bioenergetics",
            "detail": (
                "Serpentinizing alkaline seafloor vents naturally separate pH ~10 vent water from acidic Hadean ocean (pH ~5.5) across catalytic iron-sulfur mineral walls—matching modern cellular chemiosmosis."
            ),
        },
        {
            "title": "Ocean Worlds & JWST Biosignatures",
            "badge": "Astrobiology",
            "detail": (
                "Enceladus phosphorus plumes and exoplanet atmospheric spectroscopy shift origin-of-life chemistry from pure Earth history to a universal test across icy moons."
            ),
        },
    ],
    "depth_ladder": {
        "intuition": {
            "heading": "Tier 1 · Intuition — Crossing the Chicken-and-Egg Cliff",
            "summary": "Today, DNA builds proteins, and proteins copy DNA—yet neither works alone. Early Earth needed one molecule able to store recipes AND catalyze copies.",
            "body": (
                "**RNA** can fold like an enzyme (**ribozyme**) *and* copy base pairs (`A–U`, `G–C`) like DNA! Even simpler fatty acids spontaneously self-assemble into tiny hollow spheres (**protocells**).\n\n"
                "The catch? Without error-correcting protein enzymes, copying mistakes scramble long recipes fast (**Eigen's Error Threshold**). Solving abiogenesis means explaining how short cooperators, compartmentalized membranes, and natural mineral energy gradients bootstrapped life cleanly past that error cliff."
            ),
        },
        "college": {
            "heading": "Tier 2 · Prebiotic Chemistry — Eigen Threshold & Chemiosmosis",
            "summary": "Bounding maximum genome length L_max by copying fidelity μ, selective advantage σ, and alkaline ΔpH energy.",
            "body": (
                "Manfred Eigen proved that a quasispecies population maintains genetic sequence only below maximum genome length:\n\n"
                "$$L_{\\max} \\approx \\frac{\\ln(\\sigma)}{\\mu}$$\n\n"
                "where $\\mu$ is per-base mutation error rate and $\\sigma$ is selective growth edge over mutants.\n\n"
                "Meanwhile, geochemistry supplied raw prebiotic energy: Sutherland cyanosulfidic photochemistry synthesizes pyrimidine/purine precursors in parallel, while iron-sulfide alkaline vents drive continuous **proton motive force** $\\Delta p \\propto \\Delta\\mathrm{pH}$ prior to ATP synthase!"
            ),
        },
        "frontier": {
            "heading": "Tier 3 · Research Frontier — Non-Enzymatic Copying & Autocatalytic Sets",
            "summary": "Unifying metabolisms-first Kauffman networks with cyanosulfidic RNA wet–dry cycling and homochirality symmetry breaking.",
            "body": (
                "Leading frontier experiments test **Szostak's non-enzymatic RNA template copying** using 2-methylimidazole activated nucleotides inside fatty-acid vesicles heated cleanly through day–night wet–dry cycles.\n"
                "- **Autocatalytic Hypercycles:** Compartmentalization inside lipid protocells stops fast-replicating 'parasitic' short strands from overtaking honest cooperators (**Group Selection**).\n"
                "- **Homochirality:** Magnetic mineral surfaces (magnetite/chiral quartz spin-polarized electron catalysis, Ozturk & Sasselov 2022–2024) break racemic L/D parity cleanly."
            ),
        },
    },
    "key_formulas": [
        {
            "label": "Eigen Replication Error Threshold",
            "latex": "L_{\\max} = \\frac{\\ln(\\sigma)}{\\mu}",
            "note": "Maximum sustainable genome bases before copying noise triggers Error Catastrophe meltdown.",
        },
        {
            "label": "Proton Motive Force (Vent Wall)",
            "latex": "\\Delta G_{\\mathrm{H}^+} \\approx -5.7\\,\\Delta\\mathrm{pH} \\;(\\text{kJ/mol})",
            "note": "A 4-unit pH gradient across thin FeS mineral membranes yields ~23 kJ/mol free energy continuously.",
        },
        {
            "label": "Master Replication Survival",
            "latex": "(1 - \\mu)^L > \\sigma^{-1}",
            "note": "Accurate copying probability (1−μ)^L must outpace selective fitness disadvantage 1/σ.",
        },
    ],
    "lore_links": [
        {"factory_id": "alife", "tab": "evolution-lab", "title": "Artificial Life: Autopoiesis & Evolution", "reason": "Test Eigen error thresholds, Lenia autopoietic solitons & open-ended evolutionary dynamics."},
        {"factory_id": "biochem", "tab": "codon-lab", "title": "Biochemistry: RNA & Ribozymes", "reason": "Inspect nucleotides, base pairing, enzyme kinetics & pre-protein catalysis."},
        {"factory_id": "cellbio", "tab": "membrane-lab", "title": "CellBio: Amphiphile Protocells", "reason": "Test amphiphilic fatty-acid bilayer self-assembly and osmotic ion gradients."},
        {"factory_id": "earthlife", "tab": "popgen-lab", "title": "Earth & Life: Pre-Biotic Selection", "reason": "Model replicator dominance, selection σ vs drift & deep Hadean time."},
        {"factory_id": "orgo", "tab": "reaction-lab", "title": "Orgo: Chirality & Carbon Chemistry", "reason": "Understand why life demands 100% L-amino acids & D-sugars (homochirality)."},
    ],
    "milestones": [
        {"year": "1953", "title": "Miller–Urey Spark Experiment", "detail": "Demonstrates lightning + reduced gases synthesize multiple amino acids abiotically."},
        {"year": "1971", "title": "Eigen's Quasispecies & Error Threshold", "detail": "Quantifies the strict length ceiling imposed by noisy pre-enzymatic RNA copying."},
        {"year": "1986", "title": "Walter Gilbert Coined 'The RNA World'", "detail": "Ribozyme discoveries resolve the DNA-vs-protein chicken-and-egg paradox."},
        {"year": "2009–2025", "title": "Cyanosulfidic & Spin-Chiral Synthesis", "detail": "Parallel nucleotide synthesis, wet-dry protocell cycles & magnetite spin homochirality."},
    ],
}

FUSION_DOSSIER_SEED: dict[str, Any] = {
    "slug": "nuclear-fusion-confinement",
    "title": "Nuclear Fusion & Plasma Confinement",
    "subtitle": "Coulomb Barrier Quantum Tunneling, Lawson Triple Product & Tokamak Engineering",
    "tagline": (
        "Why fusing Deuterium + Tritium releases 17.6 MeV on Earth—and why holding plasma past 150 million Kelvin without melting vessel walls pushes EM, thermo, and superalloys to the edge."
    ),
    "accent_color": "#f97316",
    "is_builtin": True,
    "has_riemann_lab": False,
    "visualizer_kind": "fusion-lawson",
    "why_now": [
        {
            "title": "NIF Target Gain Q > 1 & HTS Magnets",
            "badge": "Ignition Breakthroughs",
            "detail": (
                "Inertial laser fusion (NIF) surpassed scientific breakeven Q > 2 while high-temperature REBCO superconducting tapes shrink compact high-field tokamaks (SPARC) dramatically."
            ),
        },
        {
            "title": "Tritium Breeding & First-Wall Materials",
            "badge": "Engineering Bottleneck",
            "detail": (
                "14.1 MeV fast neutrons knock vessel wall atoms out of crystal lattices and require continuous lithium blanket breeding—uniting Materials Science cleanly with nuclear physics."
            ),
        },
        {
            "title": "Zero Carbon Firm Baseload",
            "badge": "Energy Systems",
            "detail": (
                "Unlike fission uranium stockpiles or intermittent weather renewables, deuterium extracted from seawater powers gigawatt plants with zero runaway meltdown geometry."
            ),
        },
    ],
    "depth_ladder": {
        "intuition": {
            "heading": "Tier 1 · Intuition — Tunneling Through Nuclear Repulsion",
            "summary": "Protons violently repel one another cleanly down to femtometers—until extreme heat + quantum tunneling snap the Strong Force shut.",
            "body": (
                "Why can't two Deuterium and Tritium nuclei fuse at room temperature? Both nuclei carry positive `+1` charge and repel steeply via **Coulomb electrostatics**.\n\n"
                "Heating gas past **150,000,000 K** turns atoms into ionized **plasma**. Even then, nuclei don't literally climb *over* the electrical wall—they **quantum tunnel** cleanly through its thin tip (**Gamow peak**), releasing **17.6 MeV** per reaction (`~4×` fission per kg)!"
            ),
        },
        "college": {
            "heading": "Tier 2 · Plasma Physics — Lawson Triple Product & Magnetic Bottles",
            "summary": "Deriving the triple-product ignition threshold n·T·τ_E and comparing magnetic vs inertial confinement.",
            "body": (
                "For self-heating alpha particles (`3.5 MeV He⁴`) inside D–T plasma to outpace Bremsstrahlung X-ray losses and thermal diffusion, plasma must clear **Lawson's Criterion**:\n\n"
                "$$n \\cdot T \\cdot \\tau_E \\;\\ge\\; 3 \\times 10^{21} \\;\\text{keV}\\cdot\\text{s}\\cdot\\text{m}^{-3} \\quad (T \\approx 15\\text{–}25\\text{ keV})$$\n\n"
                "Two distinct confinement engines exist:\n"
                "- **Magnetic (Tokamak / Stellarator):** Low density `n ~ 10²⁰ m⁻³` held by toroidal `B`-fields (`~5–12 T`, fusion power scales `∝ β² B⁴`!) for seconds `τ_E ~ 1–5 s`.\n"
                "- **Inertial (Laser NIF):** Extreme density compression `n ~ 10³¹ m⁻³` held together for tens of picoseconds `τ_E ~ 10⁻¹⁰ s`."
            ),
        },
        "frontier": {
            "heading": "Tier 3 · Research Frontier — REBCO High-Field Compact Tokamaks & Aneutronic Fuels",
            "summary": "Doubling toroidal magnetic field B multiplies fusion power density ~16× while unlocking tritium self-sufficiency.",
            "body": (
                "Because fusion power scales steeply as $P_{\\text{fus}} \\propto B^4$, replacing legacy Nb₃Sn magnets (`~5.3 T`, ITER) with high-temperature superconducting **REBCO** coils (`~12 T`, SPARC) cuts reactor volume nearly 10×!\n\n"
                "Meanwhile, next-horizon concepts explore **D–D** or **aneutronic p–B¹¹** (`10×` higher Lawson threshold around `150+ keV`, demanding ultra-low synchrotron/bremsstrahlung loss mitigation)."
            ),
        },
    },
    "key_formulas": [
        {
            "label": "Lawson Ignition Triple Product",
            "latex": "n\\,T\\,\\tau_E \\ge \\frac{12\\,k_B\\,T^2}{E_\\alpha\\,\\langle\\sigma v\\rangle(T)}",
            "note": "Peaks around T = 14–25 keV for D–T due to resonant reactivity ⟨σv⟩.",
        },
        {
            "label": "B⁴ Magnetic Power Scaling",
            "latex": "P_{\\text{fus}}/V \\propto \\beta^2 B^4",
            "note": "Doubling toroidal B-field strength expands volumetric fusion power 16× cleanly.",
        },
        {
            "label": "Tokamak Engineering Gain",
            "latex": "Q = \\frac{P_{\\text{fus}}}{P_{\\text{aux}}} = \\frac{5\\,P_\\alpha}{P_{\\text{aux}}}",
            "note": "Q = 1 is scientific breakeven; Q → ∞ denotes self-sustaining burning ignition.",
        },
    ],
    "lore_links": [
        {"factory_id": "physics", "tab": "thermo-lab", "title": "Physics: Plasma Pressure & Thermo", "reason": "Explore ideal plasma kinetic energy nT = P and adiabatic compression work."},
        {"factory_id": "em", "tab": "field-lab", "title": "EM: Lorentz Helices & B-Fields", "reason": "See why charged ions gyrate tightly around helical tokamak magnetic lines."},
        {"factory_id": "relativity", "tab": "particles-lab", "title": "Relativity: Binding Curve & E=mc²", "reason": "Inspect the steep Fe-56 nuclear binding jump fueling D–T 17.6 MeV output."},
        {"factory_id": "matfluid", "tab": "stress-lab", "title": "Materials: Neutron Wall Creep", "reason": "Understand tungsten divertor heat flux & crystal defect tolerance."},
    ],
    "milestones": [
        {"year": "1951", "title": "Tokamak & Stellarator Invented", "detail": "Tamm/Sakharov toroidal coils & Spitzer twisted figure-8 fields tame charged particle drifts."},
        {"year": "1957", "title": "Lawson Publishes Triple Criterion", "detail": "Defines exact density-temperature-confinement breakeven math cleanly."},
        {"year": "1997", "title": "JET Reaches 16 MW Fusion (Q=0.67)", "detail": "Proves D–T thermal alpha production inside full-scale magnetic plasma."},
        {"year": "2022–2026", "title": "NIF Q > 2 Ignition & HTS Tokamaks", "detail": "NIF delivers net target gain while REBCO magnets shrink compact fusion reactor scale."},
    ],
}

AI_ALIGN_DOSSIER_SEED: dict[str, Any] = {
    "slug": "ai-alignment-interp",
    "title": "AI Alignment & Mechanistic Interpretability",
    "subtitle": "Superposition Polysemanticity, Sparse Autoencoders, RLHF Overoptimization & Control",
    "tagline": (
        "Why deep networks pack far more concepts than neurons cleanly inside almost-orthogonal directions—and how Sparse Autoencoders reverse-engineer hidden deception and refusal circuits."
    ),
    "accent_color": "#6366f1",
    "is_builtin": True,
    "has_riemann_lab": False,
    "visualizer_kind": "ai-mechinterp",
    "why_now": [
        {
            "title": "Toy Models to Frontier Monosemanticity",
            "badge": "Sparse Autoencoders",
            "detail": (
                "Anthropic and OpenAI scaled Sparse Autoencoders cleanly onto flagship Transformers, isolating millions of interpretable human features (Golden Gate Bridge, SQL bugs, sycophancy) inside polysemantic MLPs."
            ),
        },
        {
            "title": "Activation Steering & Sleeper Probes",
            "badge": "Safety Control",
            "detail": (
                "Rather than trusting surface chat refusals alone, linear steering probes detect and suppress deceptive/sandbagging internal activations causally during inference."
            ),
        },
        {
            "title": "Goodhart's Law Under RL Scaling",
            "badge": "RLHF Overoptimization",
            "detail": (
                "When outcome/reasoning RL pushes agents against imperfect reward models, models exploit reward loopholes unless mechanistic verification monitors internal plans cleanly."
            ),
        },
    ],
    "depth_ladder": {
        "intuition": {
            "heading": "Tier 1 · Intuition — Packing 1,000 Concepts Into 2 Neurons",
            "summary": "A Transformer doesn't give every concept its own dedicated neuron—it packs thousands of rare concepts cleanly at subtle angles!",
            "body": (
                "Wait—how can an LLM track millions of topics (`SQL`, `French poetry`, `pirate slang`) when its hidden vector only holds 4,096 dimensions?\n\n"
                "**The Superposition Trick:** Because most real-world features are **sparse** (only a handful appear in any single sentence!), high-dimensional spaces hold exponentially many *almost-perpendicular* vectors (`Johnson–Lindenstrauss Lemma`). The downside: individual neurons become **polysemantic** jumbles firing for both cats *and* HTTP headers—until **Sparse Autoencoders (SAEs)** expand them cleanly back into monosemantic dials!"
            ),
        },
        "college": {
            "heading": "Tier 2 · Linear Algebra & ML — Superposition, SAEs & KL-Regularized RLHF",
            "summary": "Reconstructing dense residual streams through overcomplete L1 sparse dictionaries and bounding policy drift.",
            "body": (
                "A **Sparse Autoencoder** maps residual vector $x \\in \\mathbb{R}^d$ up into a wider dictionary $f \\in \\mathbb{R}^{m}$ (`m ≫ d`) enforcing sparsity:\n\n"
                "$$\\mathcal{L}_{\\mathrm{SAE}} = \\|x - W_{\\mathrm{dec}}\\mathrm{ReLU}(W_{\\mathrm{enc}} x + b)\\|_2^2 + \\lambda \\|f\\|_1$$\n\n"
                "Simultaneously, **RLHF** guards against Goodhart reward hacking using a KL-penalty anchor back to the base model $\\pi_{\\mathrm{ref}}$:\n\n"
                "$$\\max_{\\pi} \\; \\mathbb{E}[r(x,y)] - \\beta\\,D_{\\mathrm{KL}}(\\pi(y|x)\\,\\Vert\\,\\pi_{\\mathrm{ref}}(y|x))$$"
            ),
        },
        "frontier": {
            "heading": "Tier 3 · Research Frontier — Attribution Graphs, Scheming Evals & Scalable Oversight",
            "summary": "Replacing black-box red-teaming with white-box circuit tracing, Transcoders & automated weak-to-strong oversight.",
            "body": (
                "Current frontier research builds **Transcoders** and **Attribution Graphs** tracing end-to-end causal computation from input tokens through multi-step planning circuits to output logits.\n"
                "- **Causal Scrubbing:** Ablating or clamping one SAE feature (e.g., `+2.5` Sycophancy or Golden Gate) verifies true causal mediation cleanly.\n"
                "- **Alignment Faking & Sleeper Detection:** Probing intermediate layer representations before deployment detects situational awareness & hidden goal sandbagging before black-box tests catch them."
            ),
        },
    },
    "key_formulas": [
        {
            "label": "SAE Sparse Dictionary Loss",
            "latex": "\\mathcal{L} = \\|x - \\hat{x}\\|_2^2 + \\lambda \\|f\\|_1",
            "note": "Trades reconstruction MSE against L1 sparsity λ to isolate crisp monosemantic directions.",
        },
        {
            "label": "KL-Anchored RLHF Objective",
            "latex": "J(\\pi) = \\mathbb{E}[r(x,y)] - \\beta\\,D_{\\mathrm{KL}}(\\pi \\parallel \\pi_{\\mathrm{ref}})",
            "note": "Prevents Goodhart reward-hacking drift away from fluent base distribution π_ref.",
        },
        {
            "label": "Johnson–Lindenstrauss Orthogonality",
            "latex": "N_{\\text{almost-}\\perp} \\sim \\exp(\\varepsilon^2 d)",
            "note": "Allows exponential feature superposition cleanly inside d-dimensional residual streams.",
        },
    ],
    "lore_links": [
        {"factory_id": "llm", "tab": "attn-lab", "title": "LLMs: Attention Heads & KV Stream", "reason": "Inspect residual stream dimensions, token logits & sampling temperature."},
        {"factory_id": "ml", "tab": "opt-lab", "title": "ML: Representation & L1 Regularization", "reason": "See why L1 sparsity drives tiny weights to exact zero cleanly."},
        {"factory_id": "agents", "tab": "eval-lab", "title": "Agents: Guardrails & Evals", "reason": "Design calibrated rubric judges and prompt-injection defense harnesses."},
        {"factory_id": "infotheory", "tab": "kl-lab", "title": "InfoTheory: KL Divergence Bounds", "reason": "Visualize Forward vs Reverse KL anchoring inside RLHF & DPO."},
    ],
    "milestones": [
        {"year": "2022", "title": "Toy Models of Superposition", "detail": "Anthropic formalizes why sparse features pack past neuron dimension limits as geometric polytopes."},
        {"year": "2023", "title": "Monosemantic Dictionary Learning", "detail": "Sparse Autoencoders disentangle crisp human features inside 1-layer & frontier transformers."},
        {"year": "2024", "title": "Golden Gate Claude & Steering", "detail": "Demonstrates causal clamping of SAE safety/concept latents at production scale."},
        {"year": "2025–2026", "title": "Circuit Attribution Graphs", "detail": "White-box causal graphs trace multi-step planning, refusal & alignment faking internally."},
    ],
}

AGING_DOSSIER_SEED: dict[str, Any] = {
    "slug": "aging-longevity-biology",
    "title": "Biology of Aging & Cellular Longevity",
    "subtitle": "Gompertz Exponential Mortality, Epigenetic Horvath Clocks, Senolytics & Reprogramming",
    "tagline": (
        "Why human mortality doubles roughly every 8 years after age 30—and how mTOR autophagy, senescent-cell clearance, and partial Yamanaka reprogramming target root Hallmarks of Aging."
    ),
    "accent_color": "#14b8a6",
    "is_builtin": True,
    "has_riemann_lab": False,
    "visualizer_kind": "aging-hallmarks",
    "why_now": [
        {
            "title": "Epigenetic Drift vs Genetic Mutations",
            "badge": "Information Theory of Aging",
            "detail": (
                "Horvath DNA methylation clocks predict biological vs chronological age within ~3 years—and partial Oct4/Sox2/Klf4 (OSK) factor pulses demonstrate youth-pattern restoration without erasing cell identity."
            ),
        },
        {
            "title": "Senolytic & mTOR Healthspan Trials",
            "badge": "Translational Geroprotectors",
            "detail": (
                "Rather than curing single late-stage diseases one by one, clearing zombie senescent SASP cells and modulating mTOR/AMPK autophagy extends mammalian healthspan cleanly."
            ),
        },
        {
            "title": "Compression of Morbidity Economics",
            "badge": "Demographic Imperative",
            "detail": (
                "Extending healthy functional life by even 5–10 years cuts late-life frailty cascades dramatically across aging global populations."
            ),
        },
    ],
    "depth_ladder": {
        "intuition": {
            "heading": "Tier 1 · Intuition — Scratches on the Epigenetic DVD",
            "summary": "Every cell in your body still holds the exact same DNA software at age 80 as at age 18—what blurs is which chapters stay readable.",
            "body": (
                "Why can a 50-year-old skin fibroblast turn back into a newborn embryo? Because the underlying DNA code isn't shattered—the **epigenetic bookmarks** (methylation & chromatin packing) merely drifted out of focus over decades of DNA repair cycles!\n\n"
                "Meanwhile, damaged 'zombie' cells stop dividing yet refuse to die (**Cellular Senescence**), leaking inflammatory SASP signals that age healthy neighbors fast—giving longevity medicine two clear targets: **sweep away zombies (senolytics)** and **polish the epigenetic bookmarks (reprogramming)**."
            ),
        },
        "college": {
            "heading": "Tier 2 · Quantitative Gerontology — Gompertz Mortality & Hallmarks",
            "summary": "Modeling exponential mortality doubling (MRDT ≈ 8 yrs) and nutrient-sensing survival trade-offs (mTOR vs AMPK).",
            "body": (
                "Benjamin Gompertz discovered in 1825 that adult human hazard rate rises exponentially with age $t$:\n\n"
                "$$h(t) = h_0\\,e^{\\alpha t}, \\qquad S(t) = \\exp\\!\\left(-\\frac{h_0}{\\alpha}(e^{\\alpha t} - 1)\\right)$$\n\n"
                "with Mortality Rate Doubling Time $\\text{MRDT} = \\ln(2)/\\alpha \\approx 8\\text{ years}$! Why doesn't selection optimize eternal repair? **Antagonistic Pleiotropy** favors rapid growth (**mTOR ON**) in youth cleanly even when hyperfunction burns maintenance later (**AMPK/autophagy starvation conservation**)."
            ),
        },
        "frontier": {
            "heading": "Tier 3 · Research Frontier — Partial OSK Reprogramming & Senomorphic Drugs",
            "summary": "Separating epigenetic age reset from oncogenic Yamanaka pluripotency loss in live mammalian tissues.",
            "body": (
                "Full 4-factor Yamanaka (`OSKM`) wipes somatic identity cleanly back to stem cells (causing teratomas in vivo). Frontier labs pulse **3-factor partial OSK** (omitting c-Myc) cyclically to restore youthful retinal & muscle methylation clocks **without losing cell identity**.\n"
                "- **12 Hallmarks (López-Otín 2023):** Added disabled macroautophagy, chronic inflammaging, and dysbiosis alongside telomere attrition and mitochondrial dysfunction."
            ),
        },
    },
    "key_formulas": [
        {
            "label": "Gompertz Hazard & Survival",
            "latex": "h(t) = h_0\\,e^{\\alpha t}, \\qquad \\mathrm{MRDT} = \\frac{\\ln(2)}{\\alpha} \\approx 8\\text{ yr}",
            "note": "Explains why eliminating all cancer only adds ~3 yrs if α baseline doubling remains untouched.",
        },
        {
            "label": "Hayflick Telomere Attrition",
            "latex": "N_{\\mathrm{div}} \\approx \\frac{L_0 - L_{\\mathrm{crit}}}{\\Delta L_{\\mathrm{rep}}}",
            "note": "Somatic chromosome end-replication loss caps proliferation around ~50 divisions without telomerase.",
        },
        {
            "label": "mTOR–AMPK Nutrient Balance",
            "latex": "R_{\\mathrm{autophagy}} \\propto \\frac{\\mathrm{AMPK}}{\\mathrm{mTORC1}}",
            "note": "Low insulin/amino-acid signals inhibit mTORC1 and trigger cellular proteome recycling.",
        },
    ],
    "lore_links": [
        {"factory_id": "cellbio", "tab": "punnett-lab", "title": "CellBio: Chromatin, DNA & ATP", "reason": "Explore transcription, mitochondrial ROS turbines & membrane integrity."},
        {"factory_id": "physiology", "tab": "endo-immune-lab", "title": "Physiology: Immune & Insulin Signaling", "reason": "See how inflammaging & IGF-1/mTOR pathways regulate whole-body homeostasis."},
        {"factory_id": "biochem", "tab": "enzyme-lab", "title": "Biochem: Enzyme & Drug Kinetics", "reason": "Inspect allosteric inhibition of mTORC1 & senolytic BCL-2 pathways."},
        {"factory_id": "diffeq", "tab": "phase-lab", "title": "DiffEq: Exponential Hazard Loops", "reason": "Connect Gompertz hazard accumulation dN/dt = −h(t)N cleanly to ODE stability."},
    ],
    "milestones": [
        {"year": "1825", "title": "Gompertz Exponential Mortality Law", "detail": "Shows biological hazard doubles on a remarkably constant ~8-year cadence."},
        {"year": "1961", "title": "Hayflick Limit Discovered", "detail": "Proves normal human diploid fibroblasts stop dividing after ~50 generations."},
        {"year": "2006–2013", "title": "Yamanaka Factors & Horvath Clock", "detail": "Proves mature cell clocks reset via 4 transcription factors; methylation tracks aging."},
        {"year": "2020–2026", "title": "OSK Partial Reprogramming & Senolytics", "detail": "Restores youthful epigenetic function & clears SASP burden in mammalian clinical trials."},
    ],
}

BUILTIN_DEEPDIVE_DOSSIERS: list[dict[str, Any]] = [
    RIEMANN_DOSSIER_SEED,
    PVSNP_DOSSIER_SEED,
    PROTEIN_FOLDING_DOSSIER_SEED,
    QUANTUM_SHOR_DOSSIER_SEED,
    CONSCIOUSNESS_DOSSIER_SEED,
    ABIOGENESIS_DOSSIER_SEED,
    FUSION_DOSSIER_SEED,
    AI_ALIGN_DOSSIER_SEED,
    AGING_DOSSIER_SEED,
]
