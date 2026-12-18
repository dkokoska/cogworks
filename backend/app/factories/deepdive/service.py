"""Persistence, AI dossier generation, and note distillation for Target Deep Dive Zone."""

from __future__ import annotations

import json
import re
import uuid
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.ai_engine import AiUnavailableError, _extract_json_block, generate_text
from app.factories.deepdive.data import BUILTIN_DEEPDIVE_DOSSIERS, RIEMANN_DOSSIER_SEED
from app.factories.deepdive.models import DeepDiveDossier

VALID_LORE_FACTORIES: set[str] = {
    "orgo", "genchem", "biochem", "culinary", "quantum", "cyber", "ml", "llm", "agents",
    "gamedesign", "gameeng", "linalg", "probstats", "networking", "physics", "algebra",
    "calculus", "systems", "cellbio", "algorithms", "economics", "rhetoric", "cogpsych", "logic",
    "music", "astro", "geopolitics", "religion", "philosophy", "em", "relativity",
    "physiology", "neuro", "diffeq", "infotheory", "comporg", "earthlife", "lawhist", "lingart",
    "quantfin", "matfluid", "distsys", "finlit", "systhink", "socpub", "molbio", "pchem", "inorg", "analyt", "alife", "signals", "control", "networks", "bayesian", "topology", "qcomp", "rlworld", "zkcrypto", "architecture", "pharma", "design", "geometry", "coding", "geoscience",
}


def _slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.strip().lower()).strip("-")
    return slug[:80] or f"target-{uuid.uuid4().hex[:6]}"


def _loads_json(raw: str, default: Any) -> Any:
    try:
        return json.loads(raw) if raw else default
    except Exception:
        return default


def serialize_dossier(row: DeepDiveDossier) -> dict[str, Any]:
    return {
        "id": row.id,
        "slug": row.slug,
        "title": row.title,
        "subtitle": row.subtitle,
        "tagline": row.tagline,
        "accent_color": row.accent_color,
        "is_builtin": row.is_builtin,
        "has_riemann_lab": row.has_riemann_lab,
        "visualizer_kind": row.visualizer_kind or ("riemann" if row.has_riemann_lab else ""),
        "why_now": _loads_json(row.why_now_json, []),
        "depth_ladder": _loads_json(row.depth_ladder_json, {}),
        "key_formulas": _loads_json(row.key_formulas_json, []),
        "lore_links": _loads_json(row.lore_links_json, []),
        "milestones": _loads_json(row.milestones_json, []),
        "notes": _loads_json(row.notes_json, []),
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }


def seed_deepdive_data(db: Session, force: bool = False) -> None:
    """Seed all built-in Target Deep Dive flagship dossiers idempotently."""
    for seed in BUILTIN_DEEPDIVE_DOSSIERS:
        existing = db.scalar(select(DeepDiveDossier).where(DeepDiveDossier.slug == seed["slug"]))
        if existing and not force:
            if not existing.visualizer_kind and seed.get("visualizer_kind"):
                existing.visualizer_kind = seed["visualizer_kind"]
                db.commit()
            continue
        if existing and force:
            db.delete(existing)
            db.commit()

        row = DeepDiveDossier(
            slug=seed["slug"],
            title=seed["title"],
            subtitle=seed["subtitle"],
            tagline=seed["tagline"],
            accent_color=seed["accent_color"],
            is_builtin=True,
            has_riemann_lab=bool(seed.get("has_riemann_lab", False)),
            visualizer_kind=str(seed.get("visualizer_kind") or ""),
            why_now_json=json.dumps(seed["why_now"]),
            depth_ladder_json=json.dumps(seed["depth_ladder"]),
            key_formulas_json=json.dumps(seed["key_formulas"]),
            lore_links_json=json.dumps(seed["lore_links"]),
            milestones_json=json.dumps(seed["milestones"]),
            notes_json="[]",
        )
        db.add(row)
        db.commit()


def list_dossiers(db: Session) -> list[dict[str, Any]]:
    seed_deepdive_data(db)
    rows = db.scalars(
        select(DeepDiveDossier).order_by(DeepDiveDossier.is_builtin.desc(), DeepDiveDossier.id.asc())
    ).all()
    return [serialize_dossier(r) for r in rows]


def get_dossier_by_slug(db: Session, slug: str) -> dict[str, Any]:
    seed_deepdive_data(db)
    row = db.scalar(select(DeepDiveDossier).where(DeepDiveDossier.slug == slug))
    if not row:
        raise ValueError(f"Deep dive dossier '{slug}' not found")
    return serialize_dossier(row)


def _infer_lore_links(text: str) -> list[dict[str, str]]:
    low = text.lower()
    if any(
        w in low
        for w in (
            "lean",
            "coq",
            "agda",
            "isabelle",
            "type theory",
            "dependent type",
            "curry-howard",
            "lambda",
            "proof assistant",
            "formal verif",
            "compiler",
            "haskell",
            "rust",
        )
    ):
        return [
            {"factory_id": "logic", "tab": "truth-lab", "title": "Formal Logic & Causality", "reason": "Verify soundness, deduction trees & contrapositives"},
            {"factory_id": "algorithms", "tab": "bigo-lab", "title": "Algorithms & Patterns", "reason": "Connect inductive recursion, invariants & complexity"},
            {"factory_id": "comporg", "tab": "codex", "title": "Computer Architecture", "reason": "Ground machine execution from ISA down to gates"},
            {"factory_id": "philosophy", "tab": "codex", "title": "Global Philosophy", "reason": "Explore foundations of mathematical truth & meaning"},
        ]
    if any(
        w in low
        for w in (
            "shtuka",
            "sheaf",
            "cohomology",
            "category theory",
            "functor",
            "topology",
            "manifold",
            "galois",
            "langlands",
            "number theory",
            "algebraic geometry",
            "riemann",
            "prime",
            "zeta",
        )
    ):
        return [
            {"factory_id": "linalg", "tab": "svd-lab", "title": "Visual Linear Algebra", "reason": "See vector spaces, eigenmodes & structural decompositions"},
            {"factory_id": "algebra", "tab": "codex", "title": "Visual Algebra", "reason": "Ground symmetries, powers & logarithmic scaling"},
            {"factory_id": "calculus", "tab": "slope-lab", "title": "Visual Calculus", "reason": "Explore analytic limits, series & smooth manifolds"},
            {"factory_id": "logic", "tab": "truth-lab", "title": "Formal Logic & Proofs", "reason": "Trace axiomatic structure & deductive consistency"},
        ]
    if any(
        w in low
        for w in (
            "systems thinking",
            "feedback loop",
            "leverage point",
            "distributed",
            "raft",
            "paxos",
            "sharding",
            "consensus",
            "queue",
            "cap theorem",
            "microservic",
        )
    ):
        return [
            {"factory_id": "systhink", "tab": "ripples-lab", "title": "Systems Thinking & Mental Models", "reason": "Map feedback delays, archetypes & 2nd/3rd-order ripples"},
            {"factory_id": "distsys", "tab": "raft-lab", "title": "Distributed Systems Architecture", "reason": "Simulate Raft consensus, partitioning & M/M/1 tail latency"},
            {"factory_id": "networking", "tab": "handshake-lab", "title": "Networking Internals", "reason": "Inspect packet handshakes, congestion & routing timing"},
            {"factory_id": "systems", "tab": "codex", "title": "Computer Systems", "reason": "Ground memory caches, concurrency & OS isolation"},
        ]
    if any(w in low for w in ("epidemiolog", "biostat", "public health", "clinical trial", "odds ratio", "kaplan", "sensitivity", "sociolog", "disparit")):
        return [
            {"factory_id": "socpub", "tab": "epi-lab", "title": "Sociology, Behavior & Public Health", "reason": "Simulate RCT vs Case-Control trials, Kaplan-Meier survival, PPV paradoxes & SDOH levers"},
            {"factory_id": "probstats", "tab": "bayes-lab", "title": "Probability & Stats", "reason": "Inspect base rates, Bayesian odds updates & variance"},
            {"factory_id": "logic", "tab": "causal-lab", "title": "Formal Logic & Causality", "reason": "Separate true causal DAGs from confounders and colliders"},
            {"factory_id": "cogpsych", "tab": "bias-lab", "title": "Cognitive Psychology", "reason": "Audit diagnostic heuristics & attribution biases"},
        ]
    if any(w in low for w in ("morphogen", "artificial life", "alife", "lenia", "turing pattern", "gray-scott", "bioelectric", "planaria", "xenobot", "emergence", "novelty search", "map-elites", "autopoie", "basal cognition", "origin of life", "abiogenesis")):
        return [
            {"factory_id": "alife", "tab": "turing-lab", "title": "Artificial Life & Morphogenesis", "reason": "Simulate Lenia solitons, Gray–Scott Turing mitosis, bioelectric V_mem planaria & Novelty Search"},
            {"factory_id": "cellbio", "tab": "membrane-lab", "title": "Cell Biology & Genetics", "reason": "Ground phospholipid protocell membranes, osmosis & bioenergetics"},
            {"factory_id": "diffeq", "tab": "chaos-lab", "title": "Differential Equations & Chaos", "reason": "Connect coupled PDE dynamics, bifurcations & nonlinear attractors"},
            {"factory_id": "systhink", "tab": "archetype-lab", "title": "Systems Thinking", "reason": "Model multi-scale feedback loops and adaptive emergent equilibria"},
        ]
    if any(w in low for w in ("geoscience", "geology", "plate tectonic", "subduction", "seismic", "earthquake", "coriolis", "rain shadow", "thermohaline", "amoc", "albedo", "rock cycle", "hurricane", "cyclone", "mantle")):
        return [
            {"factory_id": "geoscience", "tab": "plate-lab", "title": "Earth Science, Geology & Weather Systems", "reason": "Simulate plate subduction trenches, 104° S-wave shadows, Coriolis rain shadows & AMOC climate loops"},
            {"factory_id": "earthlife", "tab": "climate-lab", "title": "Evolution, Ecology & Earth Systems", "reason": "Connect greenhouse planetary balance directly into ecosystem stability & adaptive evolution"},
            {"factory_id": "physics", "tab": "waves-lab", "title": "Classical Physics & Waves", "reason": "Ground P-wave compression, shear elasticity & wave refraction physics"},
            {"factory_id": "astro", "tab": "orbit-lab", "title": "Astronomy & Astrophysics", "reason": "Scale planetary interiors, solar flux & habitable greenhouse physics across worlds"},
        ]
    if any(w in low for w in ("coding", "programming", "call stack", "recursion", "memoiz", "short-circuit", "de morgan", "hash map", "hashmap", "linked list", "reference alias", "off-by-one", "base case")):
        return [
            {"factory_id": "coding", "tab": "exec-lab", "title": "Programming Foundations & How Code Runs", "reason": "Step through execution traces, LIFO stack frames, short-circuit logic & collection O(1) vs O(n) lookups"},
            {"factory_id": "algorithms", "tab": "bigo-lab", "title": "Algorithms & Data Structures", "reason": "Scale Big-O bounds, binary search, graphs & DP directly upward from programming traces"},
            {"factory_id": "systems", "tab": "memory-lab", "title": "Systems, Memory & C++", "reason": "See how stack/heap pointers and 64B cache lines implement reference semantics and array strides"},
            {"factory_id": "comporg", "tab": "pipeline-lab", "title": "Digital Logic & Computer Arch", "reason": "Trace high-level loops and branches down into 5-stage RISC CPU instructions"},
        ]
    if any(w in low for w in ("geometry", "trigonometr", "unit circle", "radian", "pythagor", "law of cosines", "conic section", "eccentricity", "parabola", "hyperbola", "square-cube", "spatial", "sine wave", "hypotenuse")):
        return [
            {"factory_id": "geometry", "tab": "unit-circle-lab", "title": "Visual Geometry & Trigonometry", "reason": "Simulate Unit Circle waves, Law of Cosines triangles, Conic eccentricities & 3D k³/k² scaling"},
            {"factory_id": "calculus", "tab": "slope-lab", "title": "Visual Calculus & Change", "reason": "Trace instantaneous trig & geometric curve slopes straight into derivatives and area integrals"},
            {"factory_id": "linalg", "tab": "matrix-lab", "title": "Visual Linear Algebra", "reason": "Apply cos/sin rotations and Law-of-Cosines dot projections onto 2×2 spaces"},
            {"factory_id": "physics", "tab": "waves-lab", "title": "Classical Physics & Waves", "reason": "Turn circular rotation, projectile angles & wave phases directly into mechanics"},
        ]
    if any(w in low for w in ("oklch", "oklab", "wcag", "perceptual color", "typography", "typographic", "modular scale", "optical alignment", "overshoot", "gestalt", "proximity", "common region", "hyperfocal", "bokeh", "circle of confusion", "depth of field", "aperture", "visual design")):
        return [
            {"factory_id": "design", "tab": "color-lab", "title": "Visual Design, Typography & Color Science", "reason": "Simulate OKLCH vs HSL perceptual contrast, modular type grids, Gestalt hierarchy & camera DoF"},
            {"factory_id": "em", "tab": "optics-lab", "title": "Electromagnetism & Optics", "reason": "Connect Snell's refraction, thin-lens equations & diffraction directly to camera lenses"},
            {"factory_id": "cogpsych", "tab": "bias-lab", "title": "Cognitive Psychology", "reason": "Ground pre-attentive pop-out, Gestalt chunking & visual attention heuristics"},
            {"factory_id": "lingart", "tab": "visual-lab", "title": "Linguistics & Visual Art", "reason": "Pair typographic proportions, spatial framing & visual balance"},
        ]
    if any(w in low for w in ("pharmacokinetics", "pharmacodynamics", "therapeutic window", "loading dose", "half-life", "ec50", "competitive antagonist", "non-competitive", "partial agonist", "clonal expansion", "adaptive immunity", "antibiotic resistance", "mutant selection window", "immunology", "vaccine")):
        return [
            {"factory_id": "pharma", "tab": "pk-lab", "title": "Pharmacology, Dosing & Immunology", "reason": "Simulate multi-dose PK accumulation, Hill agonist/antagonist binding, memory immunity & AMR"},
            {"factory_id": "biochem", "tab": "enzyme-lab", "title": "Biochemistry & Medicine", "reason": "Connect enzyme inhibition kinetics directly into receptor pharmacodynamics"},
            {"factory_id": "physiology", "tab": "cardio-lab", "title": "Physiology & Homeostasis", "reason": "Link renal clearance scaling & blood delivery straight into drug elimination half-lives"},
            {"factory_id": "molbio", "tab": "gel-lab", "title": "Molecular Genetics & Micro", "reason": "Inspect bacterial mutation genetics and viral replication underlying antimicrobial escape"},
        ]
    if any(w in low for w in ("neuro", "synapse", "neuron", "consciousness", "qualia", "aging", "longevity", "telomere", "senescence", "physiology", "cardio", "immune")):
        return [
            {"factory_id": "neuro", "tab": "neuron-lab", "title": "Neuroscience", "reason": "Simulate Hodgkin-Huxley spikes, Nernst potentials & LTP"},
            {"factory_id": "physiology", "tab": "codex", "title": "Human Physiology", "reason": "Connect organ-level homeostatic loops & cellular resilience"},
            {"factory_id": "cogpsych", "tab": "bias-lab", "title": "Cognitive Psychology", "reason": "Inspect working memory, attention & perception heuristics"},
            {"factory_id": "philosophy", "tab": "codex", "title": "Global Philosophy", "reason": "Examine mind-body dualism, qualia & empirical limits"},
        ]
    if any(w in low for w in ("dcf", "valuation", "option", "black-scholes", "portfolio", "roic", "screener", "equity", "compound", "dividend", "sharpe")):
        return [
            {"factory_id": "quantfin", "tab": "dcf-lab", "title": "Quantitative Finance", "reason": "Model 3-statement DCF waterfalls, Greeks & Markowitz risk"},
            {"factory_id": "finlit", "tab": "screener-lab", "title": "Financial Literacy & Equity", "reason": "Screen ROIC quality compounders, Form 4 & sizing"},
            {"factory_id": "economics", "tab": "gametheory-lab", "title": "Economics & Game Theory", "reason": "Ground incentives, equilibria & real compounding"},
            {"factory_id": "probstats", "tab": "bayes-lab", "title": "Probability & Stats", "reason": "Quantify base rates, variance & fat-tail outcomes"},
        ]
    if any(w in low for w in ("hammett", "woodward-hoffmann", "pericyclic", "curtin-hammett", "kinetic isotope", "kie", "electrocyclization", "sigmatropic")):
        return [
            {"factory_id": "orgo", "tab": "physorg-lab", "title": "Organic: PhysOrg & Pericyclics Lab", "reason": "Test Hammett LFER sigma+/sigma-, Woodward-Hoffmann orbital symmetry & KIE / Curtin-Hammett barriers"},
            {"factory_id": "pchem", "tab": "statmech-lab", "title": "Physical Chemistry: Eyring TST", "reason": "Quantify ZPE differences and activation entropy Delta S‡ rigorously"},
            {"factory_id": "inorg", "tab": "organomet-lab", "title": "Inorganic & Catalysis", "reason": "Pair concerted cycloadditions with transition-metal oxidative addition and metathesis"},
            {"factory_id": "analyt", "tab": "spec-lab", "title": "Analytical: 2D NMR & HRMS", "reason": "Verify regioisomers and deuterium KIE labeling via NMR and high-resolution MS"},
        ]
    if any(w in low for w in ("nmr", "cosy", "hsqc", "hmbc", "mass spec", "hrms", "isotope", "chromatography", "hplc", "uhplc", "van deemter", "cyclic voltammetry", "randles", "lod", "grubbs")):
        return [
            {"factory_id": "analyt", "tab": "spec-lab", "title": "2D NMR & HRMS Structure Elucidation", "reason": "Solve unknowns via COSY/HSQC/HMBC, Nitrogen Rule & exact monoisotopic Cl/Br isotope envelopes"},
            {"factory_id": "analyt", "tab": "chrom-lab", "title": "Van Deemter & Purnell Chromatography", "reason": "Compare 5 um HPLC, 1.7 um UHPLC & capillary GC plate height H(u) and peak resolution Rs"},
            {"factory_id": "analyt", "tab": "cv-lab", "title": "Cyclic Voltammetry & Calibration Stats", "reason": "Inspect CV duck curves, 59/n mV reversibility, Randles-Sevcik scaling & Grubbs outlier tests"},
            {"factory_id": "orgo", "tab": "codex", "title": "Organic Chemistry", "reason": "Connect structural stereochemistry & functional-group spectroscopy directly to mechanistic synthesis"},
        ]
    if any(w in low for w in ("point group", "character table", "crystal field", "ligand field", "jahn-teller", "18-electron", "organometallic", "suzuki", "wilkinson", "metathesis", "coordination", "backbonding")):
        return [
            {"factory_id": "inorg", "tab": "symmetry-lab", "title": "Molecular Symmetry & Character Tables", "reason": "Diagnose point groups, inversion centers & IR/Raman Mutual Exclusion"},
            {"factory_id": "inorg", "tab": "cft-lab", "title": "Crystal Field Splitting & Magnetism", "reason": "Simulate high/low spin crossover, CFSE, mu_eff & Jahn-Teller distortions"},
            {"factory_id": "inorg", "tab": "organomet-lab", "title": "18-Electron Rule & Catalytic Cycles", "reason": "Count metal valence electrons & walk Suzuki, Wilkinson & Grubbs catalytic steps"},
            {"factory_id": "pchem", "tab": "quantum-mo-lab", "title": "Physical Chemistry: Quantum MOs", "reason": "Connect ligand-field orbital mixing cleanly to Hückel/quantum eigenstates"},
        ]
    if any(w in low for w in ("partition function", "huckel", "marcus", "eyring", "clausius", "morse", "statistical mechanics", "phase diagram", "franck-condon", "fugacity", "lever rule")):
        return [
            {"factory_id": "pchem", "tab": "statmech-lab", "title": "Physical Chemistry: Stat Mech & Eyring TST", "reason": "Simulate canonical partition functions, Cv quantum freeze-out & transition-state kinetics"},
            {"factory_id": "pchem", "tab": "quantum-mo-lab", "title": "Huckel pi-MOs & Morse Spectroscopy", "reason": "Solve Frost circles, conjugated stability & anharmonic Franck-Condon vertical shifts"},
            {"factory_id": "quantum", "tab": "wave-lab", "title": "Quantum Mechanics", "reason": "Connect harmonic oscillators and variational stationary states"},
            {"factory_id": "genchem", "tab": "gas-lab", "title": "General Chemistry", "reason": "Ground fundamental enthalpy, entropy & Gibbs spontaneity"},
        ]
    if any(w in low for w in ("pcr", "blot", "sds-page", "crispr", "virolog", "microbiolog", "antibiotic", "pedigree", "plasmid")):
        return [
            {"factory_id": "molbio", "tab": "gel-lab", "title": "Molecular Genetics & Lab Methods", "reason": "Simulate Reducing SDS-PAGE gels, SNoW DRoP blots, Restriction digests & CRISPR"},
            {"factory_id": "molbio", "tab": "micro-lab", "title": "Microbiology & Lac Operon", "reason": "Test Gram+/− envelopes, Baltimore viral blockers & operon regulation"},
            {"factory_id": "cellbio", "tab": "codex", "title": "Cell Biology & Genetics", "reason": "Connect replication mechanisms and organelle trafficking"},
            {"factory_id": "biochem", "tab": "enzyme-lab", "title": "Biochemistry & Medicine", "reason": "Model inhibitor kinetics and amino-acid charge shifts"},
        ]
    if any(w in low for w in ("crispr", "gene", "dna", "protein", "cell", "rna", "enzyme", "drug", "bio", "fold")):
        return [
            {"factory_id": "biochem", "tab": "codex", "title": "Biochemistry & Medicine", "reason": "Connect molecular catalysis, codons & drug binding"},
            {"factory_id": "cellbio", "tab": "codex", "title": "Cell Biology & Genetics", "reason": "Trace genetic expression, repair & cellular pathways"},
            {"factory_id": "orgo", "tab": "codex", "title": "Organic Chemistry", "reason": "Ground covalent mechanisms & biomolecular geometry"},
            {"factory_id": "probstats", "tab": "bayes-lab", "title": "Probability & Stats", "reason": "Quantify signal-to-noise & experimental confidence"},
        ]
    if any(w in low for w in ("reinforcement learning", "bellman", "q-learning", "sarsa", "cliff walking", "ppo", "policy gradient", "actor-critic", "mcts", "alphazero", "world model", "dreamer", "muzero", "rlhf", "reward hacking", "goodhart")):
        return [
            {"factory_id": "rlworld", "tab": "cliff-lab", "title": "Reinforcement Learning & World Models", "reason": "Simulate Bellman slip detours, Q vs SARSA Cliff Walking, AlphaZero PUCT & Goodhart RLHF"},
            {"factory_id": "bayesian", "tab": "bandits-lab", "title": "Active Inference & Bandits", "reason": "Connect exploration regret bounds & Active Inference curiosity directly to RL control"},
            {"factory_id": "control", "tab": "robotics-lab", "title": "Control Theory & LQR Robotics", "reason": "Bridge optimal Bellman dynamic programming cleanly into continuous CARE LQR feedback"},
            {"factory_id": "neuro", "tab": "neuron-lab", "title": "Neuroscience & Dopamine RPE", "reason": "Relate temporal-difference errors δ_t to biological midbrain dopamine prediction signals"},
        ]
    if any(w in low for w in ("transformer", "llm", "interpretability", "attention", "neural", "ai", "agent", "diffusion", "model")):
        return [
            {"factory_id": "llm", "tab": "attn-lab", "title": "Transformers & LLMs", "reason": "Inspect QK^T attention patterns & latent activations live"},
            {"factory_id": "ml", "tab": "opt-lab", "title": "ML & Deep Learning", "reason": "Link loss landscapes, backprop gradients & representation geometry"},
            {"factory_id": "linalg", "tab": "svd-lab", "title": "Visual Linear Algebra", "reason": "See superposition & feature directions as subspaces"},
            {"factory_id": "agents", "tab": "eval-lab", "title": "Agentic AI & Evals", "reason": "Stress-test robustness, eval calibration & safety"},
        ]
    if any(w in low for w in ("truss", "braess", "passive solar", "passivhaus", "tuned mass damper", "base isolation", "skyscraper", "structural engineering", "urban planning", "cantilever", "catenary arch", "seismic damper")):
        return [
            {"factory_id": "architecture", "tab": "truss-lab", "title": "Architecture & Structural Systems", "reason": "Simulate Warren truss loads, Braess traffic equilibria, passive solar eaves & seismic TMDs"},
            {"factory_id": "physics", "tab": "thermo-lab", "title": "Classical Physics & Heat Flow", "reason": "Connect structural statics, resonant harmonic waves & conductive thermal inertia"},
            {"factory_id": "control", "tab": "pid-lab", "title": "Control Theory & Structural Damping", "reason": "Bridge 2-DOF Tuned Mass Damper poles directly to active seismic control"},
            {"factory_id": "networks", "tab": "kuramoto-lab", "title": "Network Science & Urban Flows", "reason": "Relate Wardrop congestion equilibria cleanly to network capacity bottlenecks"},
        ]
    if any(w in low for w in ("elliptic curve", "ecdh", "shamir", "secret sharing", "zero-knowledge", "zero knowledge", "zk-snark", "zk-stark", "schnorr", "fiat-shamir", "pedersen", "learning with errors", "lwe", "lattice cryptography", "babai", "homomorphic")):
        return [
            {"factory_id": "zkcrypto", "tab": "zkp-lab", "title": "Modern Cryptography & Zero-Knowledge", "reason": "Simulate ECDH over F_97, Shamir zero-leakage polynomials, 3-coloring ZKPs & Babai LWE lattices"},
            {"factory_id": "cyber", "tab": "crypto-lab", "title": "Cybersecurity & Cryptography", "reason": "Connect RSA, TLS 1.3 signatures & practical protocol security directly to elliptic curves"},
            {"factory_id": "qcomp", "tab": "bb84-lab", "title": "Quantum Computing & Error Correction", "reason": "Contrast Shor attacks on ECC against post-quantum LWE lattices and BB84 key exchange"},
            {"factory_id": "linalg", "tab": "matrix-lab", "title": "Visual Linear Algebra", "reason": "Inspect orthogonal vs skewed lattice basis vectors, determinants & Closest Vector rounding"},
        ]
    if any(w in low for w in ("quantum computing", "grover", "shor", "qft", "qubit", "bell state", "chsh", "stabilizer", "error correction", "qec", "bb84", "qkd", "no-cloning", "post-quantum", "ml-kem")):
        return [
            {"factory_id": "qcomp", "tab": "grover-lab", "title": "Quantum Computing, Circuits & QEC", "reason": "Simulate Bell CHSH violation, O(√N) Grover amplification, Shor 9-qubit syndromes & BB84 QBER"},
            {"factory_id": "quantum", "tab": "circuit-lab", "title": "Quantum Mechanics", "reason": "Ground single-qubit spinors, Hilbert eigenstates, interference & decoherence physics"},
            {"factory_id": "algorithms", "tab": "bigo-lab", "title": "Algorithms & Complexity", "reason": "Compare classical O(N)/sub-exponential search against O(√N) and O((log N)³) speedups"},
            {"factory_id": "cyber", "tab": "crypto-lab", "title": "Cybersecurity & Cryptography", "reason": "Connect Shor factoring threats to RSA-2048, BB84 key exchange & Post-Quantum Cryptography"},
        ]
    if any(w in low for w in ("topology", "euler characteristic", "gauss-bonnet", "gaussian curvature", "holonomy", "parallel transport", "knot theory", "jones polynomial", "reidemeister", "mobius strip", "persistent homology", "vietoris-rips", "betti number", "poincare conjecture", "borsuk-ulam", "hairy ball")):
        return [
            {"factory_id": "topology", "tab": "euler-lab", "title": "Topology, Differential Geometry & Knot Theory", "reason": "Test Gauss–Bonnet curvature conservation, spherical/hyperbolic holonomy, Jones polynomials & Persistent Homology"},
            {"factory_id": "relativity", "tab": "gravity-lab", "title": "Relativity & Spacetime Geometry", "reason": "Bridge Gaussian curvature and parallel-transport holonomy directly into geodesic spacetime gravity"},
            {"factory_id": "calculus", "tab": "slope-lab", "title": "Visual Calculus & Surfaces", "reason": "Connect smooth partial derivatives, vector fields & surface integrals to curvature"},
            {"factory_id": "networks", "tab": "percolation-lab", "title": "Network Science & Criticality", "reason": "Pair simplicial complexes and Betti cycles with graph connected components"},
        ]
    if any(w in low for w in ("active inference", "free energy principle", "friston", "mcmc", "hamiltonian monte carlo", "metropolis", "do-calculus", "judea pearl", "collider bias", "causal discovery", "thompson sampling", "variational inference", "elbo")):
        return [
            {"factory_id": "bayesian", "tab": "mcmc-lab", "title": "Active Inference, MCMC & Causal Discovery", "reason": "Run Leapfrog HMC, Pearl do(X) causal surgery, Active Inference T-mazes & Thompson bandits"},
            {"factory_id": "probstats", "tab": "bayes-lab", "title": "Probability & Monte Carlo", "reason": "Ground Bayes grids, likelihoods & CLT variance intuition"},
            {"factory_id": "logic", "tab": "causal-lab", "title": "Formal Logic & Causal DAGs", "reason": "Explore contrapositives, colliders & Simpson's paradox foundations"},
            {"factory_id": "neuro", "tab": "neuron-lab", "title": "Neuroscience & Predictive Coding", "reason": "Bridge Variational Free Energy & precision weighting into neural circuits"},
        ]
    if any(w in low for w in ("network science", "small world", "scale-free", "barabasi", "watts-strogatz", "percolation", "kuramoto", "synchronization", "ising model", "pagerank", "phase transition", "hub attack", "graph centrality")):
        return [
            {"factory_id": "networks", "tab": "kuramoto-lab", "title": "Network Science, Percolation & Sync", "reason": "Simulate Small-World shortcuts, targeted hub attacks, 2D percolation & Kuramoto fireflies"},
            {"factory_id": "alife", "tab": "turing-lab", "title": "Artificial Life & Emergence", "reason": "Compare network phase transitions with reaction–diffusion & bioelectric emergence"},
            {"factory_id": "algorithms", "tab": "dp-tree-lab", "title": "Algorithms & Graph Theory", "reason": "Trace BFS shortest paths, spanning clusters & connected components"},
            {"factory_id": "systhink", "tab": "archetype-lab", "title": "Systems Thinking", "reason": "Connect hub fragility and contagion cascades to systemic leverage points"},
        ]
    if any(w in low for w in ("pid", "kalman", "lqr", "control theory", "feedback loop", "root locus", "cybernetics", "inverse kinematics", "robotics", "inverted pendulum", "nyquist stability", "state space")):
        return [
            {"factory_id": "control", "tab": "pid-lab", "title": "Control Theory, Cybernetics & Robotics", "reason": "Simulate PID pendulums, s-plane Root Locus margins, Kalman fusion & 2-link LQR kinematics"},
            {"factory_id": "signals", "tab": "zplane-lab", "title": "Signal Processing & Z-Plane DSP", "reason": "Bridge continuous s-plane poles via z = e^{sT} directly into discrete biquad stability"},
            {"factory_id": "diffeq", "tab": "phase-lab", "title": "Differential Equations & Chaos", "reason": "Inspect eigenvalue stability and nonlinear phase-plane attractors"},
            {"factory_id": "linalg", "tab": "matrix-lab", "title": "Visual Linear Algebra", "reason": "Connect Riccati matrices, controllability ranks & manipulator Jacobians"},
        ]
    if any(w in low for w in ("fourier", "fft", "nyquist", "aliasing", "dsp", "signal processing", "spectrogram", "wavelet", "z-transform", "pole-zero", "bode", "k-space", "mri", "fir filter", "iir filter")):
        return [
            {"factory_id": "signals", "tab": "zplane-lab", "title": "Signal Processing, DSP & Acoustics", "reason": "Design Z-plane filters, test Nyquist aliasing, FFT spectra & 2D k-space masks"},
            {"factory_id": "algorithms", "tab": "bigo-lab", "title": "Algorithms & Patterns", "reason": "Trace Cooley–Tukey divide-and-conquer O(N log N) roots of unity"},
            {"factory_id": "em", "tab": "circuit-lab", "title": "Electromagnetism & Optics", "reason": "Connect RC/RLC circuit impedance & resonance directly to poles and zeros"},
            {"factory_id": "music", "tab": "wave-lab", "title": "Music Theory & Acoustics", "reason": "Pair integer harmonic overtones directly with acoustic spectra"},
        ]
    if any(w in low for w in ("music", "chord", "harmonic", "timbre", "acoustic", "rhythm", "audio")):
        return [
            {"factory_id": "music", "tab": "wave-lab", "title": "Music Theory & Acoustics", "reason": "Inspect overtones, Just vs 12-TET beats & Euclidean rhythms"},
            {"factory_id": "physics", "tab": "waves-lab", "title": "Physics: Waves & Harmonics", "reason": "Ground standing string modes & interference"},
            {"factory_id": "algebra", "tab": "codex", "title": "Visual Algebra: Logs", "reason": "Connect logarithmic decibels & frequency doubling"},
            {"factory_id": "cogpsych", "tab": "codex", "title": "Cognitive Psychology", "reason": "Understand auditory pattern expectation"},
        ]
    if any(w in low for w in ("orbit", "star", "galaxy", "black hole", "planet", "cosmos", "redshift", "astro")):
        return [
            {"factory_id": "astro", "tab": "orbit-lab", "title": "Astronomy & Astrophysics", "reason": "Model Kepler orbits, stellar lifetimes & horizon dilation"},
            {"factory_id": "physics", "tab": "thermo-lab", "title": "Classical Physics", "reason": "Connect gravitation, thermal radiation & energy conservation"},
            {"factory_id": "calculus", "tab": "slope-lab", "title": "Visual Calculus", "reason": "Derive orbital trajectories & escape integrals"},
            {"factory_id": "quantum", "tab": "wave-lab", "title": "Quantum Mechanics", "reason": "Link atomic spectra & nuclear fusion tunneling"},
        ]
    if any(w in low for w in ("geopolit", "empire", "chokepoint", "suez", "malacca", "deterrence", "trade", "alliance")):
        return [
            {"factory_id": "geopolitics", "tab": "trade-lab", "title": "Systems & Geopolitics", "reason": "Test maritime chokepoints, overstretch & deterrence spirals"},
            {"factory_id": "economics", "tab": "gametheory-lab", "title": "Economics & Game Theory", "reason": "Ground comparative advantage, payoffs & incentives"},
            {"factory_id": "logic", "tab": "causal-lab", "title": "Formal Logic & Causality", "reason": "Trace systemic feedback vs counterfactuals"},
            {"factory_id": "probstats", "tab": "bayes-lab", "title": "Probability & Base Rates", "reason": "Calibrate escalation odds and tail-risk buffers"},
        ]
    if any(w in low for w in ("fusion", "plasma", "tokamak", "relativity", "quantum", "superconduct", "thermo", "photon")):
        return [
            {"factory_id": "physics", "tab": "thermo-lab", "title": "Classical Physics & Thermo", "reason": "Ground conservation laws, heat transport & wave mechanics"},
            {"factory_id": "quantum", "tab": "wave-lab", "title": "Quantum Mechanics", "reason": "Explore tunneling barriers, wavefunctions & energy levels"},
            {"factory_id": "calculus", "tab": "slope-lab", "title": "Visual Calculus", "reason": "Rates, differential equations & conserved integrals"},
            {"factory_id": "linalg", "tab": "matrix-lab", "title": "Visual Linear Algebra", "reason": "Eigenmodes, operators & stability matrices"},
        ]
    if any(w in low for w in ("crypto", "rsa", "zero-knowledge", "cipher", "security", "network", "consensus", "algorithm", "complexity")):
        return [
            {"factory_id": "cyber", "tab": "crypto-lab", "title": "Cybersecurity", "reason": "Connect threat models, key exchange & verification protocols"},
            {"factory_id": "algorithms", "tab": "bigo-lab", "title": "Algorithms & Complexity", "reason": "Compare tractable vs exponential search scaling"},
            {"factory_id": "logic", "tab": "truth-lab", "title": "Formal Logic", "reason": "Verify soundness, proofs & invariant guarantees"},
            {"factory_id": "networking", "tab": "handshake-lab", "title": "Networking Internals", "reason": "Inspect distributed packet timing & consensus trade-offs"},
        ]
    if any(w in low for w in ("econ", "market", "game theory", "bias", "decision", "memory", "rhetoric", "policy")):
        return [
            {"factory_id": "economics", "tab": "gametheory-lab", "title": "Economics & Game Theory", "reason": "Model incentives, equilibria & opportunity costs"},
            {"factory_id": "cogpsych", "tab": "bias-lab", "title": "Cognitive Psychology", "reason": "Audit framing effects, memory limits & human heuristics"},
            {"factory_id": "logic", "tab": "causal-lab", "title": "Logic & Causality", "reason": "Untangle confounding variables & causal claims"},
            {"factory_id": "rhetoric", "tab": "codex", "title": "Writing & Rhetoric", "reason": "Sharpen warrants & counterargument steelmans"},
        ]
    return [
        {"factory_id": "calculus", "tab": "codex", "title": "Visual Calculus", "reason": "Rates, limits & accumulation"},
        {"factory_id": "probstats", "tab": "codex", "title": "Probability & Stats", "reason": "Distributions & uncertainty bounds"},
        {"factory_id": "logic", "tab": "codex", "title": "Formal Logic & Causality", "reason": "Proof structure & counterexamples"},
        {"factory_id": "algorithms", "tab": "codex", "title": "Algorithms & Patterns", "reason": "Complexity limits & tractable structure"},
    ]


def _detect_visualizer_kind(topic: str) -> str:
    low = topic.lower()
    if "riemann" in low:
        return "riemann"
    if "p vs np" in low or "p=np" in low or "np-complete" in low or "3-coloring" in low:
        return "p-vs-np"
    if "protein fold" in low or "energy funnel" in low or "levinthal" in low:
        return "protein-folding"
    if "shor" in low or "quantum error" in low or "qec" in low:
        return "quantum-shor"
    if "consciousness" in low or "iit " in low or "global workspace" in low:
        return "consciousness"
    if "abiogenesis" in low or "origin of life" in low or "eigen" in low:
        return "abiogenesis"
    if "fusion" in low or "tokamak" in low or "lawson" in low:
        return "fusion-lawson"
    if "mechanistic interp" in low or "superposition" in low or "sparse autoencoder" in low:
        return "ai-mechinterp"
    if "aging" in low or "longevity" in low or "gompertz" in low:
        return "aging-hallmarks"
    return ""


def _offline_target_payload(topic: str, focus: str, source_text: str) -> dict[str, Any]:
    ctx = focus.strip() or "Core principles, mathematical structure, and why it matters right now"
    excerpt = (source_text or "").strip()[:500]
    lore_links = _infer_lore_links(f"{topic} {ctx} {excerpt}")
    primary = lore_links[0]["title"]
    secondary = lore_links[1]["title"]
    return {
        "subtitle": f"Multi-Depth Target Briefing · {ctx[:110]}",
        "tagline": f"Structured exploration of {topic}: intuitive mental model, formal mechanisms connecting {primary} & {secondary}, and the open research frontier.",
        "why_now": [
            {
                "title": "Why It Matters Now",
                "badge": "Frontier Lens",
                "detail": f"{topic} connects fundamental invariants directly to modern breakthroughs. {excerpt or ctx}",
            },
            {
                "title": "Key Bottleneck / Question",
                "badge": "Open Problem",
                "detail": f"What separates known heuristics in {topic} from an airtight general theory or scalable engineering threshold?",
            },
            {
                "title": "CogWorks Prerequisite Bridge",
                "badge": "Foundations",
                "detail": f"Ground this target by pairing {primary} with {secondary} in the Lore bridge portals below.",
            },
        ],
        "depth_ladder": {
            "intuition": {
                "heading": f"Tier 1 · Intuition — The Big Picture of {topic}",
                "summary": f"Plain-English mental model for {topic} with zero jargon overload.",
                "body": f"**Core Idea:** Think of **{topic}** through competing forces, bottlenecks, and feedback loops.\n\n- **Focus:** {ctx}\n- **Analogy Check:** Ask what breaks first when you scale the main variable by 10x or flip the symmetry constraint.",
            },
            "college": {
                "heading": f"Tier 2 · College Level — Quantitative Framework",
                "summary": f"Connecting {primary} and {secondary} directly to {topic}.",
                "body": f"At the formal undergraduate level, **{topic}** expresses trade-offs with conserved rates, distributions, and boundary conditions.\n\n{excerpt or 'Open any matched Lore factory below for hands-on equations, or connect local Ollama / Gemini AI for custom worked derivations.'}",
            },
            "frontier": {
                "heading": f"Tier 3 · Research Frontier — Open Questions",
                "summary": "Where today's papers and active debates push past textbook theory.",
                "body": f"Current research around **{topic}** centers on edge regimes, sharper bounds, and bridging computational evidence with rigorous proof or real-world deployment.",
            },
        },
        "key_formulas": [
            {
                "label": "Core Scaling Relationship",
                "latex": "y = a \\cdot x^b",
                "note": "Test power-law vs exponential sensitivity in Formula Lab or MathLab.",
            }
        ],
        "lore_links": lore_links,
        "milestones": [
            {"year": "Foundations", "title": "Core Formulation", "detail": f"Early principles behind {topic}."},
            {"year": "Today", "title": "Active Target Frontier", "detail": ctx},
        ],
    }


def create_target_dossier(
    db: Session,
    topic: str,
    focus: str = "",
    source_text: str = "",
) -> dict[str, Any]:
    """Generate and persist a new multi-depth Deep Dive dossier on any hot topic."""
    clean_topic = topic.strip()[:160]
    if not clean_topic:
        raise ValueError("Please enter a target topic title.")

    base_slug = _slugify(clean_topic)
    slug = base_slug
    if db.scalar(select(DeepDiveDossier).where(DeepDiveDossier.slug == slug)):
        slug = f"{base_slug}-{uuid.uuid4().hex[:4]}"

    payload = _offline_target_payload(clean_topic, focus, source_text)
    system_prompt = (
        "You build structured multi-depth learning dossiers for CogWorks Target Deep Dive Zone. "
        "Respond ONLY with valid JSON matching keys: subtitle, tagline, why_now (list of {title, badge, detail}), "
        "depth_ladder ({intuition, college, frontier}, each having {heading, summary, body} with clean Markdown and $...$ math), "
        "key_formulas (list of {label, latex, note}), lore_links (list of {factory_id, tab, title, reason} picking from "
        "orgo, genchem, biochem, physics, quantum, cyber, ml, llm, agents, algorithms, economics, rhetoric, cogpsych, logic, algebra, calculus, linalg, probstats, systems, networking), "
        "milestones (list of {year, title, detail}). Keep math crisp and intuition memorable."
    )
    user_prompt = (
        f"Target Topic: {clean_topic}\n"
        f"Learner Focus: {focus.strip() or 'Full intuition-to-frontier exploration'}\n"
        f"Optional Source Notes:\n{(source_text or '').strip()[:6000]}"
    )

    try:
        raw, _model_used = generate_text(db, system_prompt, user_prompt, temperature=0.3)
        parsed = _extract_json_block(raw)
        if parsed and isinstance(parsed.get("depth_ladder"), dict):
            for key in ("subtitle", "tagline", "why_now", "depth_ladder", "key_formulas", "lore_links", "milestones"):
                if parsed.get(key):
                    if key == "lore_links" and isinstance(parsed[key], list):
                        filtered = [
                            lk for lk in parsed[key]
                            if isinstance(lk, dict) and str(lk.get("factory_id") or "") in VALID_LORE_FACTORIES
                        ]
                        if filtered:
                            payload[key] = filtered
                    else:
                        payload[key] = parsed[key]
    except AiUnavailableError:
        pass

    vis_kind = _detect_visualizer_kind(clean_topic)
    row = DeepDiveDossier(
        slug=slug,
        title=clean_topic,
        subtitle=str(payload["subtitle"])[:250],
        tagline=str(payload["tagline"])[:310],
        accent_color="#38bdf8",
        is_builtin=False,
        has_riemann_lab=(vis_kind == "riemann"),
        visualizer_kind=vis_kind,
        why_now_json=json.dumps(payload["why_now"]),
        depth_ladder_json=json.dumps(payload["depth_ladder"]),
        key_formulas_json=json.dumps(payload["key_formulas"]),
        lore_links_json=json.dumps(payload["lore_links"]),
        milestones_json=json.dumps(payload["milestones"]),
        notes_json="[]",
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return serialize_dossier(row)


def distill_into_dossier(
    db: Session,
    dossier_id: int,
    source_text: str,
    source_label: str = "",
    custom_heading: str = "",
) -> dict[str, Any]:
    """Distill an article, arXiv abstract, or study note directly into a Deep Dive dossier's update feed."""
    row = db.get(DeepDiveDossier, dossier_id)
    if not row:
        raise ValueError(f"Dossier #{dossier_id} not found")

    cleaned = (source_text or "").strip()[:12000]
    if not cleaned:
        raise ValueError("Source text cannot be empty.")

    heading = custom_heading.strip()
    body = ""
    takeaway = ""
    model_used = "offline-extract"

    system_prompt = (
        f"You are distilling new source material into the '{row.title}' Deep Dive dossier. "
        "Extract concrete breakthroughs, intuition, and any $...$ equations without fluff. "
        'Respond ONLY with JSON: {"heading": str, "body": str, "takeaway": str}.'
    )
    user_prompt = f"Preferred heading: {heading or 'Auto crisp heading'}\n\nSource material:\n{cleaned}"

    try:
        raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.25)
        parsed = _extract_json_block(raw)
        if parsed and parsed.get("body"):
            heading = heading or str(parsed.get("heading") or f"Frontier Update: {row.title}")
            body = str(parsed["body"]).strip()
            takeaway = str(parsed.get("takeaway") or "").strip()
        else:
            heading = heading or f"Distilled Update: {source_label or row.title}"
            body = raw.strip()
    except AiUnavailableError:
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", cleaned) if s.strip()]
        bullets = "\n".join(f"- {s}" for s in sentences[:5]) or cleaned[:900]
        heading = heading or f"Distilled Source: {source_label or row.title}"
        body = f"**Key Points Extracted:**\n\n{bullets}"
        takeaway = sentences[0][:220] if sentences else "Saved into dossier."

    notes = _loads_json(row.notes_json, [])
    note_entry = {
        "id": uuid.uuid4().hex[:8],
        "heading": heading[:180],
        "source_label": source_label.strip() or "Direct Drop",
        "body": body,
        "takeaway": takeaway,
        "model_used": model_used,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    notes.insert(0, note_entry)
    row.notes_json = json.dumps(notes)
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return serialize_dossier(row)


def delete_dossier_note(db: Session, dossier_id: int, note_id: str) -> dict[str, Any]:
    row = db.get(DeepDiveDossier, dossier_id)
    if not row:
        raise ValueError(f"Dossier #{dossier_id} not found")
    notes = [n for n in _loads_json(row.notes_json, []) if n.get("id") != note_id]
    row.notes_json = json.dumps(notes)
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return serialize_dossier(row)


def refresh_dossier_lore_links(db: Session, dossier_id: int) -> dict[str, Any]:
    """Re-infer live Lore Play Lab links and visualizer match for any dossier from its text."""
    row = db.get(DeepDiveDossier, dossier_id)
    if not row:
        raise ValueError(f"Dossier #{dossier_id} not found")
    ladder = _loads_json(row.depth_ladder_json, {})
    ladder_text = " ".join(
        f"{v.get('heading', '')} {v.get('summary', '')} {v.get('body', '')}"
        for v in ladder.values()
        if isinstance(v, dict)
    )
    corpus = f"{row.title} {row.subtitle} {row.tagline} {ladder_text}"
    links = _infer_lore_links(corpus)
    row.lore_links_json = json.dumps(links)
    if not row.visualizer_kind:
        detected = _detect_visualizer_kind(f"{row.title} {row.subtitle}")
        if detected:
            row.visualizer_kind = detected
            if detected == "riemann":
                row.has_riemann_lab = True
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return serialize_dossier(row)


def add_dossier_formula(
    db: Session,
    dossier_id: int,
    label: str,
    latex: str,
    note: str = "",
) -> dict[str, Any]:
    """Append a custom clickable formula block to a Deep Dive dossier."""
    row = db.get(DeepDiveDossier, dossier_id)
    if not row:
        raise ValueError(f"Dossier #{dossier_id} not found")
    clean_label = label.strip()[:140]
    clean_latex = latex.strip()[:400]
    if not clean_label or not clean_latex:
        raise ValueError("Formula label and expression are required.")
    formulas = _loads_json(row.key_formulas_json, [])
    formulas.append({
        "label": clean_label,
        "latex": clean_latex,
        "note": note.strip()[:300] or "Open in Formula Lab to inspect curve & derivation.",
    })
    row.key_formulas_json = json.dumps(formulas)
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return serialize_dossier(row)


def delete_dossier(db: Session, dossier_id: int) -> None:
    row = db.get(DeepDiveDossier, dossier_id)
    if not row:
        raise ValueError(f"Dossier #{dossier_id} not found")
    if row.is_builtin:
        raise ValueError("Built-in flagship dossiers cannot be deleted.")
    db.delete(row)
    db.commit()


def mint_dossier_srs_cards(
    db: Session,
    dossier_id: int,
    factory_id: str = "",
) -> dict[str, Any]:
    """Mint key intuition, equation, and frontier bottleneck flashcards into a linked Lore Proving Grounds."""
    from app.core.models import SrsCard
    from app.core.registry import FACTORIES_BY_ID

    row = db.get(DeepDiveDossier, dossier_id)
    if not row:
        raise ValueError(f"Dossier #{dossier_id} not found")

    lore_links = _loads_json(row.lore_links_json, [])
    default_fid = (
        str(lore_links[0].get("factory_id") or "").strip().lower()
        if isinstance(lore_links, list) and lore_links and isinstance(lore_links[0], dict)
        else ""
    )
    target_fid = (factory_id.strip().lower() or default_fid or "ml")
    if target_fid not in FACTORIES_BY_ID:
        raise ValueError(f"Unknown factory '{target_fid}'")

    ladder = _loads_json(row.depth_ladder_json, {})
    formulas = _loads_json(row.key_formulas_json, [])
    why_now = _loads_json(row.why_now_json, [])

    cards_spec: list[tuple[str, str, str, str]] = []

    intuition = ladder.get("intuition") if isinstance(ladder, dict) else None
    if isinstance(intuition, dict) and (intuition.get("summary") or intuition.get("body")):
        back_text = f"{intuition.get('heading', '')}: {intuition.get('summary', '')} {str(intuition.get('body', ''))[:500]}".strip()
        cards_spec.append(
            (
                f"Explain the core intuition behind {row.title} (without relying on jargon)",
                back_text[:850],
                (row.subtitle or row.tagline or row.title)[:240],
                "",
            )
        )

    for kf in (formulas if isinstance(formulas, list) else [])[:2]:
        if not isinstance(kf, dict) or not kf.get("label"):
            continue
        cards_spec.append(
            (
                f"What does the equation '{kf['label']}' capture in {row.title}?",
                str(kf.get("note") or kf.get("latex") or "")[:700],
                f"Deep Dive: {row.title}"[:240],
                str(kf.get("latex") or "")[:250],
            )
        )

    frontier = ladder.get("frontier") if isinstance(ladder, dict) else None
    if isinstance(frontier, dict) and (frontier.get("summary") or frontier.get("heading")):
        hint_src = (
            why_now[0].get("title", "")
            if isinstance(why_now, list) and why_now and isinstance(why_now[0], dict)
            else row.title
        )
        cards_spec.append(
            (
                f"What is the open research frontier bottleneck in {row.title}?",
                f"{frontier.get('heading', '')}: {frontier.get('summary', '')}".strip()[:750],
                str(hint_src or row.title)[:240],
                "",
            )
        )

    if not cards_spec:
        cards_spec.append(
            (
                f"Summarize the central breakthrough and mechanism of {row.title}",
                (row.subtitle or row.tagline or row.title)[:750],
                row.title[:240],
                "",
            )
        )

    minted_ids: list[str] = []
    for front, back, hint, formula_or_smiles in cards_spec:
        card_id = f"deepdive-{row.id}-{uuid.uuid4().hex[:6]}"
        db.add(
            SrsCard(
                id=card_id,
                factory_id=target_fid,
                unit_id=f"{target_fid}-deepdive",
                topic=row.title[:150],
                difficulty="core",
                card_type="deepdive",
                front=front[:400],
                back=back[:850],
                hint=hint[:240],
                formula_or_smiles=formula_or_smiles[:250],
            )
        )
        minted_ids.append(card_id)

    db.commit()
    return {
        "ok": True,
        "minted_ids": minted_ids,
        "minted_now": len(minted_ids),
        "factory_id": target_fid,
        "dossier_title": row.title,
    }


def get_deepdive_summary_metrics(db: Session) -> dict[str, Any]:
    seed_deepdive_data(db)
    rows = db.scalars(select(DeepDiveDossier)).all()
    notes_count = sum(len(_loads_json(r.notes_json, [])) for r in rows)
    flagship_count = sum(1 for r in rows if r.is_builtin)
    return {
        "dossiers": len(rows),
        "distilled_updates": notes_count,
        "flagships": flagship_count,
        "flagship": "4 Flagship Frontiers",
    }


def export_deepdive_snapshot(db: Session) -> dict[str, Any]:
    return {"dossiers": list_dossiers(db)}
