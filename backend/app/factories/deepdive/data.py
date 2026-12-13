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
            "tab": "calculus-lab",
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
            "tab": "well-lab",
            "title": "Quantum Mechanics: Eigenvalues & Energy Levels",
            "reason": "Connect discrete spectral lines to Montgomery-Odlyzko GUE zero spacings.",
        },
        {
            "factory_id": "cyber",
            "tab": "rsa-lab",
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
            "tab": "rsa-lab",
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
            "tab": "heat-lab",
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
            "tab": "tls-lab",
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

BUILTIN_DEEPDIVE_DOSSIERS: list[dict[str, Any]] = [
    RIEMANN_DOSSIER_SEED,
    PVSNP_DOSSIER_SEED,
    PROTEIN_FOLDING_DOSSIER_SEED,
    QUANTUM_SHOR_DOSSIER_SEED,
]
