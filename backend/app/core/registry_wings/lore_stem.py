"""Lore STEM factories (Math, CS/Cyber, AI Stack, Physics/Space & Chem/Bio)."""

from __future__ import annotations

from app.core.spec import FactorySpec
from app.factories.agents.playbook import render_agents_playbook_html
from app.factories.agents.router import (
    export_agents_snapshot,
    get_agents_summary_metrics,
    import_agents_snapshot,
    reset_agents_progress,
    router as agents_router,
    seed_agents_data,
)
from app.factories.algebra.playbook import render_algebra_playbook_html
from app.factories.algebra.router import (
    export_algebra_snapshot,
    get_algebra_summary_metrics,
    import_algebra_snapshot,
    reset_algebra_progress,
    router as algebra_router,
    seed_algebra_data,
)
from app.factories.algorithms.playbook import render_algorithms_playbook_html
from app.factories.algorithms.router import (
    export_algorithms_snapshot,
    get_algorithms_summary_metrics,
    import_algorithms_snapshot,
    reset_algorithms_progress,
    router as algorithms_router,
    seed_algorithms_data,
)
from app.factories.architecture.playbook import render_architecture_playbook_html
from app.factories.architecture.router import (
    export_architecture_snapshot,
    get_architecture_summary_metrics,
    import_architecture_snapshot,
    reset_architecture_progress,
    router as architecture_router,
    seed_architecture_data,
)
from app.factories.alife.playbook import render_alife_playbook_html
from app.factories.alife.router import (
    export_alife_snapshot,
    get_alife_summary_metrics,
    import_alife_snapshot,
    reset_alife_progress,
    router as alife_router,
    seed_alife_data,
)
from app.factories.analyt.playbook import render_analyt_playbook_html
from app.factories.analyt.router import (
    export_analyt_snapshot,
    get_analyt_summary_metrics,
    import_analyt_snapshot,
    reset_analyt_progress,
    router as analyt_router,
    seed_analyt_data,
)
from app.factories.astro.playbook import render_astro_playbook_html
from app.factories.astro.router import (
    export_astro_snapshot,
    get_astro_summary_metrics,
    import_astro_snapshot,
    reset_astro_progress,
    router as astro_router,
    seed_astro_data,
)
from app.factories.bayesian.playbook import render_bayesian_playbook_html
from app.factories.bayesian.router import (
    export_bayesian_snapshot,
    get_bayesian_summary_metrics,
    import_bayesian_snapshot,
    reset_bayesian_progress,
    router as bayesian_router,
    seed_bayesian_data,
)
from app.factories.biochem.playbook import render_biochem_playbook_html
from app.factories.biochem.router import (
    export_biochem_snapshot,
    get_biochem_summary_metrics,
    import_biochem_snapshot,
    reset_biochem_progress,
    router as biochem_router,
    seed_biochem_data,
)
from app.factories.calculus.playbook import render_calculus_playbook_html
from app.factories.calculus.router import (
    export_calculus_snapshot,
    get_calculus_summary_metrics,
    import_calculus_snapshot,
    reset_calculus_progress,
    router as calculus_router,
    seed_calculus_data,
)
from app.factories.cellbio.playbook import render_cellbio_playbook_html
from app.factories.cellbio.router import (
    export_cellbio_snapshot,
    get_cellbio_summary_metrics,
    import_cellbio_snapshot,
    reset_cellbio_progress,
    router as cellbio_router,
    seed_cellbio_data,
)
from app.factories.comporg.playbook import render_comporg_playbook_html
from app.factories.comporg.router import (
    export_comporg_snapshot,
    get_comporg_summary_metrics,
    import_comporg_snapshot,
    reset_comporg_progress,
    router as comporg_router,
    seed_comporg_data,
)
from app.factories.control.playbook import render_control_playbook_html
from app.factories.control.router import (
    export_control_snapshot,
    get_control_summary_metrics,
    import_control_snapshot,
    reset_control_progress,
    router as control_router,
    seed_control_data,
)
from app.factories.cyber.playbook import render_cyber_playbook_html
from app.factories.cyber.router import (
    export_cyber_snapshot,
    get_cyber_summary_metrics,
    import_cyber_snapshot,
    reset_cyber_progress,
    router as cyber_router,
    seed_cyber_data,
)
from app.factories.diffeq.playbook import render_diffeq_playbook_html
from app.factories.diffeq.router import (
    export_diffeq_snapshot,
    get_diffeq_summary_metrics,
    import_diffeq_snapshot,
    reset_diffeq_progress,
    router as diffeq_router,
    seed_diffeq_data,
)
from app.factories.earthlife.playbook import render_earthlife_playbook_html
from app.factories.earthlife.router import (
    export_earthlife_snapshot,
    get_earthlife_summary_metrics,
    import_earthlife_snapshot,
    reset_earthlife_progress,
    router as earthlife_router,
    seed_earthlife_data,
)
from app.factories.em.playbook import render_em_playbook_html
from app.factories.em.router import (
    export_em_snapshot,
    get_em_summary_metrics,
    import_em_snapshot,
    reset_em_progress,
    router as em_router,
    seed_em_data,
)
from app.factories.genchem.playbook import render_genchem_playbook_html
from app.factories.genchem.router import (
    export_genchem_snapshot,
    get_genchem_summary_metrics,
    import_genchem_snapshot,
    reset_genchem_progress,
    router as genchem_router,
    seed_genchem_data,
)
from app.factories.geometry.playbook import render_geometry_playbook_html
from app.factories.geometry.router import (
    export_geometry_snapshot,
    get_geometry_summary_metrics,
    import_geometry_snapshot,
    reset_geometry_progress,
    router as geometry_router,
    seed_geometry_data,
)
from app.factories.coding.playbook import render_coding_playbook_html
from app.factories.coding.router import (
    export_coding_snapshot,
    get_coding_summary_metrics,
    import_coding_snapshot,
    reset_coding_progress,
    router as coding_router,
    seed_coding_data,
)
from app.factories.geoscience.playbook import render_geoscience_playbook_html
from app.factories.geoscience.router import (
    export_geoscience_snapshot,
    get_geoscience_summary_metrics,
    import_geoscience_snapshot,
    reset_geoscience_progress,
    router as geoscience_router,
    seed_geoscience_data,
)
from app.factories.infotheory.playbook import render_infotheory_playbook_html
from app.factories.infotheory.router import (
    export_infotheory_snapshot,
    get_infotheory_summary_metrics,
    import_infotheory_snapshot,
    reset_infotheory_progress,
    router as infotheory_router,
    seed_infotheory_data,
)
from app.factories.inorg.playbook import render_inorg_playbook_html
from app.factories.inorg.router import (
    export_inorg_snapshot,
    get_inorg_summary_metrics,
    import_inorg_snapshot,
    reset_inorg_progress,
    router as inorg_router,
    seed_inorg_data,
)
from app.factories.linalg.playbook import render_linalg_playbook_html
from app.factories.linalg.router import (
    export_linalg_snapshot,
    get_linalg_summary_metrics,
    import_linalg_snapshot,
    reset_linalg_progress,
    router as linalg_router,
    seed_linalg_data,
)
from app.factories.llm.playbook import render_llm_playbook_html
from app.factories.llm.router import (
    export_llm_snapshot,
    get_llm_summary_metrics,
    import_llm_snapshot,
    reset_llm_progress,
    router as llm_router,
    seed_llm_data,
)
from app.factories.ml.playbook import render_ml_playbook_html
from app.factories.ml.router import (
    export_ml_snapshot,
    get_ml_summary_metrics,
    import_ml_snapshot,
    reset_ml_progress,
    router as ml_router,
    seed_ml_data,
)
from app.factories.molbio.playbook import render_molbio_playbook_html
from app.factories.molbio.router import (
    export_molbio_snapshot,
    get_molbio_summary_metrics,
    import_molbio_snapshot,
    reset_molbio_progress,
    router as molbio_router,
    seed_molbio_data,
)
from app.factories.networking.playbook import render_networking_playbook_html
from app.factories.networking.router import (
    export_networking_snapshot,
    get_networking_summary_metrics,
    import_networking_snapshot,
    reset_networking_progress,
    router as networking_router,
    seed_networking_data,
)
from app.factories.networks.playbook import render_networks_playbook_html
from app.factories.networks.router import (
    export_networks_snapshot,
    get_networks_summary_metrics,
    import_networks_snapshot,
    reset_networks_progress,
    router as networks_router,
    seed_networks_data,
)
from app.factories.orgo.playbook import render_orgo_playbook_html
from app.factories.orgo.router import (
    export_orgo_snapshot,
    get_orgo_summary_metrics,
    import_orgo_snapshot,
    reset_orgo_progress,
    router as orgo_router,
    seed_orgo_data,
)
from app.factories.pchem.playbook import render_pchem_playbook_html
from app.factories.pchem.router import (
    export_pchem_snapshot,
    get_pchem_summary_metrics,
    import_pchem_snapshot,
    reset_pchem_progress,
    router as pchem_router,
    seed_pchem_data,
)
from app.factories.pharma.playbook import render_pharma_playbook_html
from app.factories.pharma.router import (
    export_pharma_snapshot,
    get_pharma_summary_metrics,
    import_pharma_snapshot,
    reset_pharma_progress,
    router as pharma_router,
    seed_pharma_data,
)
from app.factories.physics.playbook import render_physics_playbook_html
from app.factories.physics.router import (
    export_physics_snapshot,
    get_physics_summary_metrics,
    import_physics_snapshot,
    reset_physics_progress,
    router as physics_router,
    seed_physics_data,
)
from app.factories.physiology.playbook import render_physiology_playbook_html
from app.factories.physiology.router import (
    export_physiology_snapshot,
    get_physiology_summary_metrics,
    import_physiology_snapshot,
    reset_physiology_progress,
    router as physiology_router,
    seed_physiology_data,
)
from app.factories.probstats.playbook import render_probstats_playbook_html
from app.factories.probstats.router import (
    export_probstats_snapshot,
    get_probstats_summary_metrics,
    import_probstats_snapshot,
    reset_probstats_progress,
    router as probstats_router,
    seed_probstats_data,
)
from app.factories.qcomp.playbook import render_qcomp_playbook_html
from app.factories.qcomp.router import (
    export_qcomp_snapshot,
    get_qcomp_summary_metrics,
    import_qcomp_snapshot,
    reset_qcomp_progress,
    router as qcomp_router,
    seed_qcomp_data,
)
from app.factories.quantum.playbook import render_quantum_playbook_html
from app.factories.quantum.router import (
    export_quantum_snapshot,
    get_quantum_summary_metrics,
    import_quantum_snapshot,
    reset_quantum_progress,
    router as quantum_router,
    seed_quantum_data,
)
from app.factories.relativity.playbook import render_relativity_playbook_html
from app.factories.relativity.router import (
    export_relativity_snapshot,
    get_relativity_summary_metrics,
    import_relativity_snapshot,
    reset_relativity_progress,
    router as relativity_router,
    seed_relativity_data,
)
from app.factories.rlworld.playbook import render_rlworld_playbook_html
from app.factories.rlworld.router import (
    export_rlworld_snapshot,
    get_rlworld_summary_metrics,
    import_rlworld_snapshot,
    reset_rlworld_progress,
    router as rlworld_router,
    seed_rlworld_data,
)
from app.factories.signals.playbook import render_signals_playbook_html
from app.factories.signals.router import (
    export_signals_snapshot,
    get_signals_summary_metrics,
    import_signals_snapshot,
    reset_signals_progress,
    router as signals_router,
    seed_signals_data,
)
from app.factories.systems.playbook import render_systems_playbook_html
from app.factories.systems.router import (
    export_systems_snapshot,
    get_systems_summary_metrics,
    import_systems_snapshot,
    reset_systems_progress,
    router as systems_router,
    seed_systems_data,
)
from app.factories.topology.playbook import render_topology_playbook_html
from app.factories.topology.router import (
    export_topology_snapshot,
    get_topology_summary_metrics,
    import_topology_snapshot,
    reset_topology_progress,
    router as topology_router,
    seed_topology_data,
)
from app.factories.zkcrypto.playbook import render_zkcrypto_playbook_html
from app.factories.zkcrypto.router import (
    export_zkcrypto_snapshot,
    get_zkcrypto_summary_metrics,
    import_zkcrypto_snapshot,
    reset_zkcrypto_progress,
    router as zkcrypto_router,
    seed_zkcrypto_data,
)

LORE_STEM_FACTORIES: list[FactorySpec] = [
    FactorySpec(
        id="orgo",
        name="Organic Chemistry",
        subtitle="Mechanisms, Stereochemistry, Synthesis & Spectroscopy",
        domain="Chemistry & Molecular Sciences",
        description=(
            "Interactive curved-arrow reaction stepper, RDKit stereocenter & SMARTS inspector, "
            "SN2/SN1/E2/E1 simulator, unknown IR + 1H NMR structure puzzles, and SM-2 mastery deck."
        ),
        accent_color="#10b981",
        icon="flask",
        wing="lore",
        status="active",
        tags=["RDKit 2D", "Mechanisms", "IR / 1H NMR", "SM-2 SRS", "Socratic AI"],
        highlights=[
            "10 curved-arrow mechanisms + energy diagrams",
            "6 unknown spectroscopy puzzles with RDKit SVG candidates",
            "Live SMILES stereocenter (R/S) & functional group analyzer",
            "30 spaced-repetition cards + AI rubric grading",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_orgo_summary_metrics,
        export_snapshot_fn=export_orgo_snapshot,
        import_snapshot_fn=import_orgo_snapshot,
        reset_progress_fn=reset_orgo_progress,
        render_playbook_fn=render_orgo_playbook_html,
        router=orgo_router,
        seed_fn=seed_orgo_data,
    ),
    FactorySpec(
        id="genchem",
        name="General & Physical Chemistry",
        subtitle="VSEPR 3D Shapes, Phase Diagrams, Equilibrium & Live Titration",
        domain="Chemistry & Physical Foundations",
        description=(
            "Interactive VSEPR 3D polarity & dipole lab, Water & CO₂ supercritical phase explorer, "
            "live acid-base titration curves with color indicators, and Le Chatelier equilibrium shifts."
        ),
        accent_color="#0ea5e9",
        icon="beaker",
        wing="lore",
        status="active",
        tags=["VSEPR 3D", "Phase Diagrams", "Titration", "Le Chatelier", "Codex"],
        highlights=[
            "Inspect why lone pairs bend water (104.5°) & how CO₂ cancels dipoles",
            "Cross Water & CO₂ triple points into Supercritical Fluid live",
            "Watch buffer plateaus & color-changing titration indicators live",
            "24 flashcards + 6 Codex chapters + 6 guided labs",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_genchem_summary_metrics,
        export_snapshot_fn=export_genchem_snapshot,
        import_snapshot_fn=import_genchem_snapshot,
        reset_progress_fn=reset_genchem_progress,
        render_playbook_fn=render_genchem_playbook_html,
        router=genchem_router,
        seed_fn=seed_genchem_data,
    ),
    FactorySpec(
        id="biochem",
        name="Biochemistry & Molecular Medicine",
        subtitle="Enzymes, Drug Inhibitors, DNA→Protein Mutations & BBB Design",
        domain="Chemistry & Life Sciences",
        description=(
            "Interactive Michaelis–Menten enzyme kinetics vs drug inhibitors, live DNA→mRNA→Protein codon & sickle-cell mutation bench, "
            "and RDKit Lipinski / Blood–Brain Barrier analyzer for real medicines."
        ),
        accent_color="#8b5cf6",
        icon="dna",
        wing="lore",
        status="active",
        tags=["Michaelis–Menten", "DNA → Protein", "Lipinski Ro5", "BBB / CNS", "Codex"],
        highlights=[
            "Compare Competitive vs Non-Competitive vs Uncompetitive drug curves live",
            "Trigger Silent, Missense (Sickle-Cell), Nonsense & Frameshift DNA swaps",
            "Check RDKit 2D Drug-Likeness & BBB scores on Caffeine, Aspirin & Penicillin",
            "24 flashcards + 6 Codex chapters + 6 guided biochem labs",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_biochem_summary_metrics,
        export_snapshot_fn=export_biochem_snapshot,
        import_snapshot_fn=import_biochem_snapshot,
        reset_progress_fn=reset_biochem_progress,
        render_playbook_fn=render_biochem_playbook_html,
        router=biochem_router,
        seed_fn=seed_biochem_data,
    ),
    FactorySpec(
        id="quantum",
        name="Quantum Mechanics",
        subtitle="Wavefunctions, Tunneling, Bloch Sphere & Entanglement",
        domain="Physics & Quantum Computing",
        description=(
            "Interactive 1D Schrödinger well & superposition solver, rectangular barrier tunneling simulator, "
            "3D Bloch sphere gate workbench, and 2-qubit entanglement circuit statevector analyzer."
        ),
        accent_color="#06b6d4",
        icon="atom",
        wing="lore",
        status="active",
        tags=["Schrödinger", "Tunneling", "Bloch Sphere", "Bell Pairs", "SM-2 SRS"],
        highlights=[
            "1D particle-in-a-box psi(x) & |psi|^2 interference visualizer",
            "Exact barrier tunneling T/R calculator & evanescent decay",
            "Live single-qubit Bloch sphere + 2-qubit entanglement purity",
            "24 spaced-repetition cards + 6 guided quantum labs",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_quantum_summary_metrics,
        export_snapshot_fn=export_quantum_snapshot,
        import_snapshot_fn=import_quantum_snapshot,
        reset_progress_fn=reset_quantum_progress,
        render_playbook_fn=render_quantum_playbook_html,
        router=quantum_router,
        seed_fn=seed_quantum_data,
    ),
    FactorySpec(
        id="cyber",
        name="Cybersecurity",
        subtitle="TLS 1.3, Crypto, JWT, OWASP Patching & SOC Triage",
        domain="Security & Systems",
        description=(
            "Interactive TLS 1.3 handshake & misconfiguration grader, live JWT forgery inspector, "
            "PBKDF2/entropy lab, 6 OWASP code-patch challenges, and 4 SOC MITRE ATT&CK log scenarios."
        ),
        accent_color="#f59e0b",
        icon="shield",
        wing="lore",
        status="active",
        tags=["TLS 1.3", "JWT & KDF", "OWASP Patch", "SOC ATT&CK", "SM-2 SRS"],
        highlights=[
            "Interactive JWT alg:none & HMAC tamper lab + PBKDF2 entropy",
            "TLS 1.3 4-flight handshake stepper & security grade auditor",
            "6 real OWASP vulnerable snippets + 4 SOC log triage alerts",
            "24 spaced-repetition cards + 6 guided defense labs",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_cyber_summary_metrics,
        export_snapshot_fn=export_cyber_snapshot,
        import_snapshot_fn=import_cyber_snapshot,
        reset_progress_fn=reset_cyber_progress,
        render_playbook_fn=render_cyber_playbook_html,
        router=cyber_router,
        seed_fn=seed_cyber_data,
    ),
    FactorySpec(
        id="ml",
        name="ML & Deep Learning Foundations",
        subtitle="Optimizers, Gradient Flow, Generalization & Representation Geometry",
        domain="Artificial Intelligence · Fundamentals",
        description=(
            "Interactive 2D loss-surface optimizer trajectories (SGD vs Momentum vs AdamW), "
            "backprop Jacobian norm stepper, Ridge polynomial bias-variance curve fitter, and rare-event PR-AUC tuner."
        ),
        accent_color="#ec4899",
        icon="brain",
        wing="lore",
        status="active",
        tags=["SGD vs AdamW", "Backprop", "Bias–Variance", "PR-AUC", "SM-2 SRS"],
        highlights=[
            "Live 2D loss contours comparing SGD oscillation vs AdamW adaptation",
            "14-layer forward activation & backward gradient flow visualizer",
            "Exact Gaussian-elimination Ridge curve fitting + PR/ROC threshold lab",
            "24 spaced-repetition cards + 6 guided ML fundamentals labs",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_ml_summary_metrics,
        export_snapshot_fn=export_ml_snapshot,
        import_snapshot_fn=import_ml_snapshot,
        reset_progress_fn=reset_ml_progress,
        render_playbook_fn=render_ml_playbook_html,
        router=ml_router,
        seed_fn=seed_ml_data,
    ),
    FactorySpec(
        id="llm",
        name="Transformers & LLMs",
        subtitle="Tokenization, Self-Attention, Sampling, KV Cache & Quantization",
        domain="Artificial Intelligence · Foundation Models",
        description=(
            "Interactive N x N self-attention heatmap with causal masks and attention sinks, "
            "2D semantic embedding analogy playground, live Top-K/Top-P logit shaper, and Q4/KV-cache VRAM calculator."
        ),
        accent_color="#6366f1",
        icon="cpu",
        wing="lore",
        status="active",
        tags=["Self-Attention", "Top-P / Temp", "KV Cache", "Q4_K_M & LoRA", "SM-2 SRS"],
        highlights=[
            "Inspect exact QK^T/sqrt(d_k) heatmaps across syntax, recency & sink heads",
            "Live logits -> repeat penalty -> Top-K & Nucleus Top-P probability reshaper",
            "GPU VRAM estimator for weights, GQA KV-cache (-ctk/-ctv q8_0) & QLoRA",
            "24 spaced-repetition cards + 6 guided Transformer intuition labs",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_llm_summary_metrics,
        export_snapshot_fn=export_llm_snapshot,
        import_snapshot_fn=import_llm_snapshot,
        reset_progress_fn=reset_llm_progress,
        render_playbook_fn=render_llm_playbook_html,
        router=llm_router,
        seed_fn=seed_llm_data,
    ),
    FactorySpec(
        id="agents",
        name="Agentic AI, RAG & Evals",
        subtitle="Hybrid Retrieval, Context Engineering, Trace Debugging & Calibrated Evals",
        domain="Artificial Intelligence · Systems",
        description=(
            "Interactive chunking + BM25 vs Dense vs Hybrid RRF sandbox, "
            "5 broken multi-step agent execution trace debugging scenarios, and an 8-case Golden Eval Judge-Bias detector."
        ),
        accent_color="#14b8a6",
        icon="bot",
        wing="lore",
        status="active",
        tags=["Hybrid RRF RAG", "Trace Debug", "Golden Evals", "Prompt Security", "SM-2 SRS"],
        highlights=[
            "Compare BM25, Dense & Hybrid RRF recall on exact error codes vs prose",
            "Patch 5 broken agent traces (retry loops, context rot, indirect injection)",
            "Expose verbosity bias illusions on an 8-case Golden Eval harness",
            "24 spaced-repetition cards + 6 guided AI systems engineering labs",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_agents_summary_metrics,
        export_snapshot_fn=export_agents_snapshot,
        import_snapshot_fn=import_agents_snapshot,
        reset_progress_fn=reset_agents_progress,
        render_playbook_fn=render_agents_playbook_html,
        router=agents_router,
        seed_fn=seed_agents_data,
    ),
    FactorySpec(
        id="linalg",
        name="Visual Linear Algebra & Vectors",
        subtitle="Matrix Warps, Eigenvectors, Dot Projections & SVD Geometry",
        domain="Foundations · Math",
        description=(
            "Drag transformed basis arrows î and ĵ across warped grids, spot invariant eigenvector rays & det=0 collapse, "
            "align stealth FOV / LLM cosine vectors, and compress scatter clouds live with PCA & SVD."
        ),
        accent_color="#3b82f6",
        icon="compass",
        wing="lore",
        status="active",
        tags=["Basis Warps", "Determinants", "Dot / Cosine", "Eigenvectors", "PCA & SVD"],
        highlights=[
            "Drag basis handles î & ĵ live to compute determinants, rank & mirror inversions",
            "Dot product & projection lens spanning Geometry, UE5 Stealth Cones & LLM Embeddings",
            "Paint 2D clouds to extract orthogonal PC1/PC2 axes & Rank-1 SVD compression",
            "24 spaced-repetition cards + 6 Codex chapters + Ch.0 shared foundation root",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_linalg_summary_metrics,
        export_snapshot_fn=export_linalg_snapshot,
        import_snapshot_fn=import_linalg_snapshot,
        reset_progress_fn=reset_linalg_progress,
        render_playbook_fn=render_linalg_playbook_html,
        router=linalg_router,
        seed_fn=seed_linalg_data,
    ),
    FactorySpec(
        id="probstats",
        name="Probability, Statistics & Monte Carlo",
        subtitle="Bayes Base Rates, Central Limit Theorem & Simulation Intuition",
        domain="Foundations · Math & Data",
        description=(
            "Inspect 1,000 population dots to defeat base-rate neglect, morph skewed & bimodal shapes into Gaussian bell curves "
            "at 1/√N speed, and estimate π live on an interactive Monte Carlo dartboard."
        ),
        accent_color="#a855f7",
        icon="bar-chart",
        wing="lore",
        status="active",
        tags=["Bayes 1000-Grid", "Central Limit", "Monte Carlo π", "Gambler's Fallacy", "6-Ch Codex"],
        highlights=[
            "1,000-dot Bayes Icon Array showing why false alarms swamp rare 1% detections",
            "Watch Right-Skewed & Bimodal parents turn Normal at N=15–30 in CLT Lab",
            "Live π dartboard + coin-streak post-run probability tracker",
            "24 spaced-repetition cards + 6 Codex chapters + AI Probability Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_probstats_summary_metrics,
        export_snapshot_fn=export_probstats_snapshot,
        import_snapshot_fn=import_probstats_snapshot,
        reset_progress_fn=reset_probstats_progress,
        render_playbook_fn=render_probstats_playbook_html,
        router=probstats_router,
        seed_fn=seed_probstats_data,
    ),
    FactorySpec(
        id="networking",
        name="Networking & Internet Internals",
        subtitle="TCP Congestion, DNS Resolution, HTTP/2 Streams & CIDR Routing",
        domain="Foundations · Systems",
        description=(
            "Trace TCP 3-way handshakes & drop packets into AIMD cwnd sawtooth curves, walk cold recursive DNS hops vs TTL cache hits, "
            "contrast HTTP/1.1 vs HTTP/2 multiplexing, and slice live IPv4 binary CIDR masks."
        ),
        accent_color="#22c55e",
        icon="network",
        wing="lore",
        status="active",
        tags=["TCP AIMD", "Recursive DNS", "HTTP/2 & QUIC", "CIDR Masks", "Longest Prefix"],
        highlights=[
            "Interactive SYN-ACK ladder paired with live packet-drop AIMD congestion chart",
            "Trace cold Root → TLD → Authoritative DNS hops vs instant cache hits & HTTP/2 streams",
            "Slide IPv4 /16–/30 masks live and test Longest-Prefix-Match router tables",
            "24 spaced-repetition cards + 6 Codex chapters + AI Systems Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_networking_summary_metrics,
        export_snapshot_fn=export_networking_snapshot,
        import_snapshot_fn=import_networking_snapshot,
        reset_progress_fn=reset_networking_progress,
        render_playbook_fn=render_networking_playbook_html,
        router=networking_router,
        seed_fn=seed_networking_data,
    ),
    FactorySpec(
        id="physics",
        name="Classical Physics & Thermodynamics",
        subtitle="Kinematics, Collisions, Incline Forces, Waves/Harmonics, Heat Flow & Circuits",
        domain="Physics · Core Mechanics & Thermo",
        description=(
            "Launch Earth/Moon/Drag projectiles, collide carts & balance incline FBDs, test rollercoaster KE/PE, "
            "cancel waves at 180°, race Fourier heat bars, and spin Faraday induction loops."
        ),
        accent_color="#eab308",
        icon="zap",
        wing="lore",
        status="active",
        tags=["Projectiles & Drag", "Collisions & FBD", "Standing Harmonics", "Fourier & Carnot", "Faraday Loops"],
        highlights=[
            "Earth vs Moon projectile launcher + Collisions, Incline FBD & Rollercoaster KE/PE workbench",
            "Wave tank superposition (180° silence, acoustic beats & n=1..5 standing string nodes)",
            "Copper vs Cast Iron heat race + Ohm Series/Parallel & spinning-coil Faraday EMF lab",
            "24 spaced-repetition cards + 6 Codex chapters + Landmark Experiments & Thinkers Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_physics_summary_metrics,
        export_snapshot_fn=export_physics_snapshot,
        import_snapshot_fn=import_physics_snapshot,
        reset_progress_fn=reset_physics_progress,
        render_playbook_fn=render_physics_playbook_html,
        router=physics_router,
        seed_fn=seed_physics_data,
    ),
    FactorySpec(
        id="algebra",
        name="Visual Algebra, Ratios & Logarithms",
        subtitle="Proportions, Intersecting Lines, Exponents, pH Logs & Parabolas",
        domain="Foundations · Math Base",
        description=(
            "Drag live slopes until lines snap perpendicular or lock parallel, watch negative powers fold into fractions "
            "and flip axes into logarithmic decibel/pH sliders, and steer parabolas straight by vertex (h, k)."
        ),
        accent_color="#14b8a6",
        icon="sigma",
        wing="lore",
        status="active",
        tags=["Slopes & Systems", "Negative Powers", "pH / dB Logs", "Parabola Vertex", "6-Ch Codex"],
        highlights=[
            "Interactive Line Intersection & Parallel Deadlock canvas linking to Matrices",
            "Live Linear vs Log-scale pH/decibel compression zoomer",
            "Parabola vertex (h, k) & discriminant 2->1->0 root sweeper",
            "24 spaced-repetition cards + 6 Codex chapters + Algebra Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_algebra_summary_metrics,
        export_snapshot_fn=export_algebra_snapshot,
        import_snapshot_fn=import_algebra_snapshot,
        reset_progress_fn=reset_algebra_progress,
        render_playbook_fn=render_algebra_playbook_html,
        router=algebra_router,
        seed_fn=seed_algebra_data,
    ),
    FactorySpec(
        id="calculus",
        name="Visual Calculus & Change",
        subtitle="Secant -> Tangent Limits, Riemann Accumulation & 2D Gradient Hills",
        domain="Foundations · Math Base",
        description=(
            "Slide Δx toward zero until secants lock onto instant tangents, pack Riemann rectangles until area error vanishes, "
            "and drop hikers down 2D contour valleys comparing Gradient Ascent vs Descent."
        ),
        accent_color="#6366f1",
        icon="trending-up",
        wing="lore",
        status="active",
        tags=["Limits & Tangents", "Chain Rule", "Riemann Area", "2D Gradients", "6-Ch Codex"],
        highlights=[
            "Dynamic Secant -> Tangent zooming limit explorer linking straight to Physics kinematics",
            "Left vs Midpoint Riemann trapezoid area converges seamlessly under integrals",
            "2D contour gradient hill linking steep slope vectors directly to ML Gradient Descent",
            "24 spaced-repetition cards + 6 Codex chapters + Calculus Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_calculus_summary_metrics,
        export_snapshot_fn=export_calculus_snapshot,
        import_snapshot_fn=import_calculus_snapshot,
        reset_progress_fn=reset_calculus_progress,
        render_playbook_fn=render_calculus_playbook_html,
        router=calculus_router,
        seed_fn=seed_calculus_data,
    ),
    FactorySpec(
        id="systems",
        name="Systems, Memory & C++ Architecture",
        subtitle="Stack vs Heap Pointers, CPU Cache Lines, Data-Oriented Structs & GC Hitches",
        domain="Foundations · Systems",
        description=(
            "Allocate Stack frames vs long-lived Heap pointers, race Row-Major cache bursts against Pointer-Chasing stalls, "
            "and compare C++ deterministic RAII against Garbage Collector stop-the-world 16.6ms spikes."
        ),
        accent_color="#06b6d4",
        icon="cpu",
        wing="lore",
        status="active",
        tags=["Stack vs Heap", "L1 Cache Lines", "AoS vs SoA", "60Hz Frame Pacing", "RAII & GC"],
        highlights=[
            "Live Stack Frame unwind vs Heap pointer & dangling-pointer trap visualizer",
            "Sequential vs Strided RAM access latency comparator",
            "60Hz UE5/Game frame pacing simulator catching Stop-the-World GC hitches",
            "24 spaced-repetition cards + 6 Codex chapters + Systems Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_systems_summary_metrics,
        export_snapshot_fn=export_systems_snapshot,
        import_snapshot_fn=import_systems_snapshot,
        reset_progress_fn=reset_systems_progress,
        render_playbook_fn=render_systems_playbook_html,
        router=systems_router,
        seed_fn=seed_systems_data,
    ),
    FactorySpec(
        id="cellbio",
        name="Cell Biology & Genetics",
        subtitle="Organelles, Membrane Osmosis, Mitochondrial ATP Turbines, DNA & Punnett Crosses",
        domain="Chemistry & Life · Bio Base",
        description=(
            "Watch phospholipid bilayers swell or shrivel under Hypo/Iso/Hypertonic osmotic particle collisions, "
            "spin ATP Synthase with O₂ (~32 ATP vs 2 ATP), and simulate 100 Mendelian Punnett offspring live."
        ),
        accent_color="#22c55e",
        icon="dna",
        wing="lore",
        status="active",
        tags=["Membrane Osmosis", "ATP Turbine", "DNA & Central Dogma", "Punnett Odds", "6-Ch Codex"],
        highlights=[
            "Animated particle Osmosis chamber explaining 0.9% IV saline & crenation",
            "Oxygen vs Anaerobic Sprint (~32 vs 2 ATP) H⁺ proton turbine sandbox",
            "Interactive 2×2 Punnett Cross + 100-offspring Mendelian probability sampler",
            "24 spaced-repetition cards + 6 Codex chapters + Cell Bio Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_cellbio_summary_metrics,
        export_snapshot_fn=export_cellbio_snapshot,
        import_snapshot_fn=import_cellbio_snapshot,
        reset_progress_fn=reset_cellbio_progress,
        render_playbook_fn=render_cellbio_playbook_html,
        router=cellbio_router,
        seed_fn=seed_cellbio_data,
    ),
    FactorySpec(
        id="algorithms",
        name="Algorithms & Data Structures",
        subtitle="Big-O Scaling Curves, Hash Maps, Binary Search, Graphs & Dynamic Programming",
        domain="Foundations · Computing & Patterns",
        description=(
            "Race Big-O curves visually from O(1) to O(2^n), step exact Binary Search halving vs Hash bucket probes, "
            "and watch Memoization prune exponential recursion call trees straight down to linear passes."
        ),
        accent_color="#06b6d4",
        icon="git-branch",
        wing="lore",
        status="active",
        tags=["Big-O Curves", "Hash O(1)", "Binary Search", "BFS / DFS DAGs", "DP Memoization"],
        highlights=[
            "Live Big-O growth race comparing Linear vs Log10 compression",
            "Interactive 64-slot Binary Search halving vs Hash Table lookup",
            "Fibonacci Recursion Call Tree collapsing instantly with DP Memo Cache",
            "24 spaced-repetition cards + 6 Codex chapters + Algorithms Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_algorithms_summary_metrics,
        export_snapshot_fn=export_algorithms_snapshot,
        import_snapshot_fn=import_algorithms_snapshot,
        reset_progress_fn=reset_algorithms_progress,
        render_playbook_fn=render_algorithms_playbook_html,
        router=algorithms_router,
        seed_fn=seed_algorithms_data,
    ),
    FactorySpec(
        id="em",
        name="Electromagnetism, Circuits & Optics",
        subtitle="Coulomb Fields, Gauss Flux, RC/RLC Impedance, Faraday AC & Fiber-Optic TIR",
        domain="Physics · EM & Optics",
        description=(
            "Map 2D Coulomb dipole vector fields & Gauss flux, time RC charging curves & tune RLC resonance, "
            "watch AC generator EMF lead flux by 90°, and trap lasers via Total Internal Reflection or cancel glare in thin films."
        ),
        accent_color="#38bdf8",
        icon="magnet",
        wing="lore",
        status="active",
        tags=["2D Electric Fields", "Gauss Flux", "RC & RLC Resonance", "Faraday AC EMF", "Snell TIR & Lenses"],
        highlights=[
            "2D Electrostatic Vector Field Sandbox + Gauss's Law enclosed flux & probe voltage readout",
            "Live RC exponential timer, Series/Parallel RLC impedance & spinning-coil Faraday AC waveforms",
            "Ray & Wave Optics Bench: fiber-optic TIR critical angles, thin-lens flip & quarter-wave AR films",
            "24 spaced-repetition cards + 6 Codex chapters + EM Pioneers & Experiments Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_em_summary_metrics,
        export_snapshot_fn=export_em_snapshot,
        import_snapshot_fn=import_em_snapshot,
        reset_progress_fn=reset_em_progress,
        render_playbook_fn=render_em_playbook_html,
        router=em_router,
        seed_fn=seed_em_data,
    ),
    FactorySpec(
        id="relativity",
        name="Relativity, Spacetime & Particle Physics",
        subtitle="Minkowski Cones, Twin Paradox, GPS Clock Drift, Lensing, Fe-56 & Standard Model",
        domain="Physics · Relativity & Matter",
        description=(
            "Watch Minkowski ct'/x' axes scissor toward light cones and break Twin Paradox symmetry, balance −7.2 μs/day SR "
            "against +45.9 μs/day GR inside GPS satellites, climb the Fe-56 Binding Peak, and explore all 17 Standard Model fields."
        ),
        accent_color="#f472b6",
        icon="clock",
        wing="lore",
        status="active",
        tags=["Minkowski Cones", "Twin Paradox", "GPS (+38.7 μs/d)", "Fe-56 Binding", "Standard Model"],
        highlights=[
            "Interactive Minkowski Spacetime diagram showing tilted simultaneity slices & Twin Paradox turnaround",
            "Real Earth GPS satellite SR vs GR clock drift (+38.7 μs/day) + Schwarzschild starlight lensing",
            "Iron-56 Binding Energy curve (D-T fusion vs U-235 fission) + interactive 17-particle Standard Model",
            "24 spaced-repetition cards + 6 Codex chapters + Einstein/Meitner/Noether Thinkers Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_relativity_summary_metrics,
        export_snapshot_fn=export_relativity_snapshot,
        import_snapshot_fn=import_relativity_snapshot,
        reset_progress_fn=reset_relativity_progress,
        render_playbook_fn=render_relativity_playbook_html,
        router=relativity_router,
        seed_fn=seed_relativity_data,
    ),
    FactorySpec(
        id="physiology",
        name="Human Physiology & Organ Systems",
        subtitle="Cardio PV Loops, Poiseuille Flow, Bohr O₂ Curves, Nephron Countercurrent & Immunity",
        domain="Chem & Bio · Organ Systems",
        description=(
            "Pump Left Ventricular Pressure-Volume loops & trace Frank-Starling preload vs Poiseuille r⁴ arteriolar tone, "
            "drive Hemoglobin O₂ Bohr shifts & Winter's renal/ABG compensation, and compare Type 1/2 glucose loops + IgG immune memory."
        ),
        accent_color="#f43f5e",
        icon="heart-pulse",
        wing="lore",
        status="active",
        tags=["PV Loops & r⁴", "Bohr O₂ Curve", "Nephron & ABG", "Endocrine & IgG", "MCAT High-Yield"],
        highlights=[
            "Live LV Pressure-Volume Loop + Frank-Starling Curve & Poiseuille 1/r⁴ Hemodynamics",
            "Hill O₂-Hb Bohr Shift (Adult HbA / Fetal HbF / Myoglobin) + Winter's ABG Compensation",
            "Post-Meal Glucose-Insulin-Glucagon Curves (T1D / T2D / Fasted) + Primary vs Secondary IgG Memory",
            "24 spaced-repetition cards + 6 Codex chapters + Organ Physics & Paradox Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_physiology_summary_metrics,
        export_snapshot_fn=export_physiology_snapshot,
        import_snapshot_fn=import_physiology_snapshot,
        reset_progress_fn=reset_physiology_progress,
        render_playbook_fn=render_physiology_playbook_html,
        router=physiology_router,
        seed_fn=seed_physiology_data,
    ),
    FactorySpec(
        id="diffeq",
        name="Differential Equations, Chaos & Complex Systems",
        subtitle="Phase Portraits, Trace-Determinant Bifurcations, SIR / Lotka-Volterra & Lorenz Chaos",
        domain="Math · Dynamics & Chaos",
        description=(
            "Classify damped springs, centers & saddles via Trace-Determinant eigenvalues, flatten SIR epidemic waves past 1 − 1/R₀, "
            "orbit Lotka-Volterra cycles, and watch Feigenbaum period-doubling erupt into Lorenz butterfly chaos."
        ),
        accent_color="#f97316",
        icon="spline",
        wing="lore",
        status="active",
        tags=["Phase Portraits", "Trace-Det Plane", "SIR Herd R₀", "Feigenbaum Tree", "Lorenz Butterfly"],
        highlights=[
            "2D Linear Phase Portrait RK4 Vector Field + Eigenvalue Trace-Determinant Classifier",
            "SIR Epidemic Wave & Herd Immunity (1 − 1/R₀) + Lotka-Volterra Predator-Prey Cycles",
            "Logistic Period-Doubling Bifurcation Scatter + Dual-Trajectory Lorenz Chaos Explorer",
            "24 spaced-repetition cards + 6 Codex chapters + Paradoxes & Pioneers Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_diffeq_summary_metrics,
        export_snapshot_fn=export_diffeq_snapshot,
        import_snapshot_fn=import_diffeq_snapshot,
        reset_progress_fn=reset_diffeq_progress,
        render_playbook_fn=render_diffeq_playbook_html,
        router=diffeq_router,
        seed_fn=seed_diffeq_data,
    ),
    FactorySpec(
        id="infotheory",
        name="Information Theory & Discrete Math",
        subtitle="Shannon Entropy, Huffman Prefix Trees, KL Divergence, Perplexity & Hamming (7,4)",
        domain="Math · Bits & Discrete",
        description=(
            "Measure missing information via H(X), build zero-comma prefix Huffman trees, minimize Cross-Entropy & Forward/Reverse KL divergence "
            "(LLM Perplexity 2^H), test Shannon-Hartley Mbps ceilings & repair corrupted wires with Hamming (7,4) syndromes."
        ),
        accent_color="#10b981",
        icon="binary",
        wing="lore",
        status="active",
        tags=["Shannon H(X)", "Huffman Trees", "KL & Perplexity", "Hamming (7,4) ECC", "Discrete & Modulo"],
        highlights=[
            "Live Shannon Entropy H(X) Calculator + Bottom-Up Optimal Prefix Huffman Codebook Tree",
            "True P vs Model Q Cross-Entropy H(P,Q), Forward/Reverse KL Asymmetry & LLM Perplexity 2^H",
            "Shannon-Hartley & BSC Channel Capacity + Clickable 7-Bit Hamming (7,4) Syndrome Auto-Repair",
            "24 spaced-repetition cards + 6 Codex chapters + Combinatorics & Cryptography Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_infotheory_summary_metrics,
        export_snapshot_fn=export_infotheory_snapshot,
        import_snapshot_fn=import_infotheory_snapshot,
        reset_progress_fn=reset_infotheory_progress,
        render_playbook_fn=render_infotheory_playbook_html,
        router=infotheory_router,
        seed_fn=seed_infotheory_data,
    ),
    FactorySpec(
        id="comporg",
        name="Digital Logic, Silicon & Computer Architecture",
        subtitle="MOSFET Switches, Universal NAND, 4-Bit Ripple ALU & 5-Stage RISC Pipelined CPUs",
        domain="CS & Cyber · Architecture",
        description=(
            "Probe CMOS PMOS/NMOS conduction & quadratic αCV²f power, wire universal NAND XOR trees, "
            "trigger 4-bit two's-complement overflow (V = c3 ⊕ c4), and eliminate RAW hazards in a 5-stage RISC pipeline."
        ),
        accent_color="#818cf8",
        icon="circuit-board",
        wing="lore",
        status="active",
        tags=["CMOS & αCV²f", "Universal NAND", "4-Bit ALU", "5-Stage Pipeline", "Caches & Amdahl"],
        highlights=[
            "CMOS Transistor Conduction + Truth Table + Quadratic Dynamic Power Lab",
            "4-Bit Ripple-Carry Full-Adder Chain + Z / N / C / V Overflow Flag Bench",
            "5-Stage RISC IF/ID/EX/MEM/WB Pipeline Gantt Simulator with Forwarding & BTB",
            "24 spaced-repetition cards + 6 Codex chapters + Hardware Constants & Pioneers Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_comporg_summary_metrics,
        export_snapshot_fn=export_comporg_snapshot,
        import_snapshot_fn=import_comporg_snapshot,
        reset_progress_fn=reset_comporg_progress,
        render_playbook_fn=render_comporg_playbook_html,
        router=comporg_router,
        seed_fn=seed_comporg_data,
    ),
    FactorySpec(
        id="earthlife",
        name="Evolution, Ecology & Earth Systems",
        subtitle="Population Genetics, Wright–Fisher Drift, Hawk–Dove ESS, Trophic Cascades & Climate EBM",
        domain="Chem & Bio · Life & Earth",
        description=(
            "Contrast Hardy–Weinberg balancing selection against Wright–Fisher genetic drift, solve Maynard Smith's Hawk–Dove ESS, "
            "collapse Yellowstone trophic cascades, and compute Stefan–Boltzmann Earth radiative equilibrium & CO₂ forcing."
        ),
        accent_color="#84cc16",
        icon="sprout",
        wing="lore",
        status="active",
        tags=["PopGen & Drift", "Hawk–Dove ESS", "Trophic Cascade", "Climate EBM", "Deep Time"],
        highlights=[
            "Natural Selection Equilibrium vs Seeded Wright–Fisher Genetic Drift Simulator",
            "Evolutionary Game Theory (Hawk–Dove ESS V/C) + Yellowstone Wolf–Elk–Willow Cascade",
            "Stefan–Boltzmann Bare-Rock (-18.3°C), Myhre CO₂ Forcing & Snowball Earth Lab",
            "24 spaced-repetition cards + 6 Codex chapters + Deep-Time Constants & Pioneers Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_earthlife_summary_metrics,
        export_snapshot_fn=export_earthlife_snapshot,
        import_snapshot_fn=import_earthlife_snapshot,
        reset_progress_fn=reset_earthlife_progress,
        render_playbook_fn=render_earthlife_playbook_html,
        router=earthlife_router,
        seed_fn=seed_earthlife_data,
    ),
    FactorySpec(
        id="molbio",
        name="Molecular Genetics, Lab Methods & Microbiology",
        subtitle="SDS-PAGE & Blots, PCR/CRISPR, Pedigrees & Linkage, Operons & Viral/Microbial Mechanisms",
        domain="Chem & Bio · Molecular & Micro",
        description=(
            "Pre-Med bench & BBLS mastery studio uniting Reducing vs Non-Reducing SDS-PAGE & SNoW DRoP blots, "
            "circular vs linear restriction digests + RT-qPCR ΔΔCt, 3-generation clinical pedigrees & linkage (cM) mapping, "
            "E. coli Lac operon CAP-cAMP logic & Gram+/− / Baltimore viral pharmacology."
        ),
        accent_color="#14b8a6",
        icon="dna",
        wing="lore",
        status="active",
        tags=["SDS-PAGE & Blots", "PCR & CRISPR", "Pedigrees & cM", "Lac Operon", "Gram+/− & Viruses"],
        highlights=[
            "Virtual Electrophoresis & Blot Lab contrasting Native, Non-Reducing & Reducing SDS-PAGE + Circular vs Linear digests",
            "Interactive 3-Generation Clinical Pedigree Solver (rule-out proofs) + 3-point chromosome Linkage (cM) mapper",
            "Pathogen & Antimicrobial Target Matcher (Gram− LPS Vancomycin barrier, NRTIs, RdRp) + Lac Operon switchboard",
            "6 Codex chapters, 12 MCQs, 6 rubric prompts, 24 SM-2 cards & reverse MCAT BBLS links",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_molbio_summary_metrics,
        export_snapshot_fn=export_molbio_snapshot,
        import_snapshot_fn=import_molbio_snapshot,
        reset_progress_fn=reset_molbio_progress,
        render_playbook_fn=render_molbio_playbook_html,
        router=molbio_router,
        seed_fn=seed_molbio_data,
    ),
    FactorySpec(
        id="pchem",
        name="Physical Chemistry: Stat Mech, Quantum MOs & Dynamics",
        subtitle="Partition Functions & Freeze-Out, Huckel pi-MOs & Frost Circles, Morse Spectroscopy, Phase Lever Rules & Marcus Theory",
        domain="Chem & Bio · Physical Chemistry",
        description=(
            "Graduate & ACS physical chemistry studio uniting canonical partition functions Q and vibrational heat-capacity freeze-out, "
            "Huckel pi-MO Frost circles with 2D structures, Morse anharmonicity & Franck-Condon shifts, "
            "binary eutectic/azeotrope lever rules, Eyring TST & the Marcus Inverted Region."
        ),
        accent_color="#f97316",
        icon="flame",
        wing="lore",
        status="active",
        tags=["Partition Functions", "Huckel & Frost", "Morse & Franck-Condon", "Phase & Lever Rule", "Eyring & Marcus"],
        highlights=[
            "Partition Function & Eyring TST Lab sweeping 50 K–2500 K across H2, N2, CO2, H2O & CH4 to reveal quantum Cv freeze-out",
            "Huckel pi-MO & Frost Circle Solver with 2D RDKit structure cards, plus Morse Anharmonic Oscillator & Franck-Condon shifts",
            "Binary Phase T-x Lever-Rule Visualizer (eutectic Sn/Pb, azeotrope EtOH/H2O) & Marcus Inverted Region kinetics",
            "6 Codex chapters, 10 PhD-qual MCQs, 4 rubric challenges, 24 SM-2 cards & Chem PhD Guided Track",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_pchem_summary_metrics,
        export_snapshot_fn=export_pchem_snapshot,
        import_snapshot_fn=import_pchem_snapshot,
        reset_progress_fn=reset_pchem_progress,
        render_playbook_fn=render_pchem_playbook_html,
        router=pchem_router,
        seed_fn=seed_pchem_data,
    ),
    FactorySpec(
        id="inorg",
        name="Inorganic, Symmetry & Organometallic Chemistry",
        subtitle="Point Groups & Character Tables, Crystal/Ligand Field Splitting & Magnetism, 18-Electron Counting & Catalytic Cycles",
        domain="Chem & Bio · Inorganic & Catalysis",
        description=(
            "Graduate & ACS inorganic chemistry studio uniting point-group symmetry & character tables (IR/Raman Mutual Exclusion), "
            "Crystal & Ligand Field d-orbital splitting with spin crossover, Jahn-Teller & color wheels, "
            "and 18-electron organometallic counting alongside Suzuki, Wilkinson & Grubbs catalytic loops."
        ),
        accent_color="#06b6d4",
        icon="atom",
        wing="lore",
        status="active",
        tags=["Point Groups & CT", "Crystal Field & Spin", "Jahn-Teller & Color", "18-Electron Rule", "Suzuki & Wilkinson"],
        highlights=[
            "Symmetry Classifier & Character Table Viewer diagnosing polarity, chirality & IR/Raman Mutual Exclusion",
            "Crystal Field Simulator sweeping Oh / Td / Square-Planar, d1–d10 & Spectrochemical Series ligands for CFSE, mu_eff & color",
            "18-Electron Counter & Catalytic Cycle Stepper walking Suzuki-Miyaura, Wilkinson, Grubbs & Monsanto intermediates",
            "6 Codex chapters, 10 PhD-qual MCQs, 4 rubric challenges, 24 SM-2 cards & Chem PhD Guided Track",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_inorg_summary_metrics,
        export_snapshot_fn=export_inorg_snapshot,
        import_snapshot_fn=import_inorg_snapshot,
        reset_progress_fn=reset_inorg_progress,
        render_playbook_fn=render_inorg_playbook_html,
        router=inorg_router,
        seed_fn=seed_inorg_data,
    ),
    FactorySpec(
        id="analyt",
        name="Analytical Chemistry & Structure Elucidation",
        subtitle="2D NMR (COSY/HSQC/HMBC), HRMS Isotopes, Van Deemter Chromatography & Cyclic Voltammetry",
        domain="Chem & Bio · Analytical & Spec",
        description=(
            "Graduate & ACS instrumental analysis studio uniting 2D NMR & HRMS Unknown Structure Elucidation (Nitrogen Rule & Cl/Br envelopes), "
            "Van Deemter plate height & Purnell chromatographic resolution across GC/HPLC/UHPLC, "
            "and Cyclic Voltammetry duck curves (59/n mV, Randles-Sevcik) alongside OLS LOD/LOQ & Grubbs outlier tests."
        ),
        accent_color="#ec4899",
        icon="beaker",
        wing="lore",
        status="active",
        tags=["2D NMR & HRMS", "Cl/Br & N-Rule", "Van Deemter & UHPLC", "Cyclic Voltammetry", "LOD & Grubbs G"],
        highlights=[
            "2D NMR & HRMS Unknown Detective with 6 unknowns, guarded 2D RDKit SVG reveals & live Binomial Cl/Br Isotope Calculator",
            "Chromatography & Van Deemter Lab comparing 5 um HPLC, 1.7 um UHPLC & capillary GC with Purnell Rs + dual-peak Gaussian trace",
            "Cyclic Voltammetry Duck Curve (59/n mV, Nicholson psi, Randles-Sevcik) + OLS LOD/LOQ & Grubbs Outlier Lab",
            "6 Codex chapters, 10 PhD-qual MCQs, 4 rubric challenges, 24 SM-2 cards & Chem PhD Track extension",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_analyt_summary_metrics,
        export_snapshot_fn=export_analyt_snapshot,
        import_snapshot_fn=import_analyt_snapshot,
        reset_progress_fn=reset_analyt_progress,
        render_playbook_fn=render_analyt_playbook_html,
        router=analyt_router,
        seed_fn=seed_analyt_data,
    ),
    FactorySpec(
        id="astro",
        name="Astronomy, Orbits & Astrophysics",
        subtitle="Keplerian Slingshots, Stellar H–R Lifecycles, Redshift & Black-Hole Relativity",
        domain="Physics, Space & Cyber",
        description=(
            "Animate eccentric Kepler orbits & equal-area sweeps, forge stars across the H–R diagram (M^3.5 burn rate & Wien color), "
            "and stretch Hubble H-alpha spectra alongside Schwarzschild event-horizon time dilation."
        ),
        accent_color="#818cf8",
        icon="orbit",
        wing="lore",
        status="active",
        tags=["Kepler Orbits", "H–R Diagram", "Hubble Redshift", "Black Holes", "6-Ch Codex"],
        highlights=[
            "Live 2D elliptical orbit animator computing perihelion/aphelion speeds & Kepler sweeps",
            "Stellar H–R Mass slider showing M^3.5 luminosity, Wien peak color & remnant fate",
            "Hubble z = v/c H-alpha spectral shifter + Schwarzschild r/R_s clock dilation gauge",
            "24 spaced-repetition cards + 6 Codex chapters + AI Astrophysics Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_astro_summary_metrics,
        export_snapshot_fn=export_astro_snapshot,
        import_snapshot_fn=import_astro_snapshot,
        reset_progress_fn=reset_astro_progress,
        render_playbook_fn=render_astro_playbook_html,
        router=astro_router,
        seed_fn=seed_astro_data,
    ),
    FactorySpec(
        id="alife",
        name="Artificial Life, Morphogenesis & Emergence",
        subtitle="Lenia Automata, Turing Patterns, Bioelectric Regeneration & Open-Ended Evolution",
        domain="Life & Emergence · Frontier Science",
        description=(
            "Explore emergence from local rules: step Conway B3/S23 and continuous Lenia Orbium solitons, "
            "paint Gray–Scott Turing mitosis & coral patterns, rewire 18-segment bioelectric planarian morphospace with 0% DNA edits, "
            "and cross deceptive evolutionary fitness valleys via Lehman–Stanley Novelty Search."
        ),
        accent_color="#34d399",
        icon="sprout",
        wing="lore",
        status="active",
        tags=["Lenia Solitons", "Turing Patterns", "Bioelectric V_mem", "Novelty Search", "36 SM-2 Cards"],
        highlights=[
            "Live Conway B3/S23 & Continuous Lenia Orbium convolution sandbox with Gaussian growth plot",
            "60fps Gray–Scott reaction–diffusion dish + clickable (f, k) morphospace phase map",
            "Levin-style Bioelectric Planarian Regeneration Lab proving persistent 2-head memory across repeat cuts",
            "Open-Ended Evolution landscape racing Objective selection against Novelty Search & Hybrid QD",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_alife_summary_metrics,
        export_snapshot_fn=export_alife_snapshot,
        import_snapshot_fn=import_alife_snapshot,
        reset_progress_fn=reset_alife_progress,
        render_playbook_fn=render_alife_playbook_html,
        router=alife_router,
        seed_fn=seed_alife_data,
    ),
    FactorySpec(
        id="signals",
        name="Signal Processing, DSP & Acoustics",
        subtitle="WebAudio Fourier Spectrograms, Nyquist Aliasing, Z-Plane Filters & 2D FFT Denoising",
        domain="Physics & Space · Signals & DSP",
        description=(
            "Synthesize harmonics with live WebAudio & FFT waterfalls, break Nyquist sampling into backward aliases & test Hann windows, "
            "drag Z-plane conjugate poles/zeros across Bode & impulse curves, and paint 2D k-space masks to strip scanlines & extract edges."
        ),
        accent_color="#22d3ee",
        icon="radio",
        wing="lore",
        status="active",
        tags=["WebAudio FFT", "Nyquist Aliasing", "Z-Plane Poles", "2D k-Space", "36 SM-2 Cards"],
        highlights=[
            "Live WebAudio Fourier Synthesizer + Radix-2 FFT Magnitude Spectrum + rolling Waterfall Spectrogram",
            "Interactive Nyquist Aliasing phantom-wave visualizer paired with Rectangular/Hann/Blackman window leakage tests",
            "Draggable Z-Plane Pole–Zero unit circle with live Bode gain/phase, h[n] impulse stems & WebAudio noise audition",
            "Paintable 2D Image k-Space FFT workstation erasing periodic stripes, denoising clouds & isolating edges live",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_signals_summary_metrics,
        export_snapshot_fn=export_signals_snapshot,
        import_snapshot_fn=import_signals_snapshot,
        reset_progress_fn=reset_signals_progress,
        render_playbook_fn=render_signals_playbook_html,
        router=signals_router,
        seed_fn=seed_signals_data,
    ),
    FactorySpec(
        id="control",
        name="Control Theory, Cybernetics & Robotics",
        subtitle="PID Hover & Pendulums, s-Plane Root Locus, Kalman Sensor Fusion & 2-Link LQR Robotics",
        domain="Physics & Space · Control & Robotics",
        description=(
            "Tune rocket hover & inverted pendulum PIDs with wind gusts and anti-windup, steer s-plane poles across "
            "Gain/Phase/Delay stability boundaries, fuse drifting IMU + noisy GPS through Kalman tunnels, and pilot "
            "a 2-link robot arm through inverse kinematics singularities with optimal CARE LQR feedback."
        ),
        accent_color="#f59e0b",
        icon="compass",
        wing="lore",
        status="active",
        tags=["PID & Pendulum", "Root Locus", "Kalman Fusion", "2-Link IK / LQR", "36 SM-2 Cards"],
        highlights=[
            "Live 60fps PID Rocket Hover & Inverted Pendulum Canvas with Wind Gusts & Anti-Windup clamps",
            "Complex s-Plane Root Locus & Transport Delay analyzer computing Gain, Phase & Delay stability margins",
            "Kalman Sensor Fusion lab blending drifting IMU & noisy GPS with live 2σ tunnel blackout tracking",
            "Draggable 2-Link Robot Inverse Kinematics & CARE LQR Workbench exposing Jacobian singularities",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_control_summary_metrics,
        export_snapshot_fn=export_control_snapshot,
        import_snapshot_fn=import_control_snapshot,
        reset_progress_fn=reset_control_progress,
        render_playbook_fn=render_control_playbook_html,
        router=control_router,
        seed_fn=seed_control_data,
    ),
    FactorySpec(
        id="networks",
        name="Network Science, Percolation & Synchronization",
        subtitle="Small Worlds, Scale-Free Hub Attacks, 2D Percolation Thresholds, Kuramoto Sync & PageRank",
        domain="Math · Networks & Phase Transitions",
        description=(
            "Rewire ring lattices into Small Worlds, shatter scale-free hubs under targeted attacks vs random faults, "
            "cross the 2D site percolation tipping point (p_c ≈ 0.593) and herd-shield epidemics, synchronize Kuramoto fireflies "
            "past critical coupling Kc, and sweep 2D Ising criticality alongside spectral PageRank."
        ),
        accent_color="#ec4899",
        icon="share-2",
        wing="lore",
        status="active",
        tags=["Small Worlds", "Hub Attacks", "Percolation pc", "Kuramoto Sync", "36 SM-2 Cards"],
        highlights=[
            "Watts–Strogatz Rewiring & Barabási–Albert Random Fault vs Targeted Hub Attack Graph Visualizer",
            "2D Site Percolation Spanning Lattice (p_c = 0.5927) paired with Targeted Hub SIR Vaccination",
            "Live 60fps Kuramoto Coupled Oscillator Firefly Swarm sweeping across Critical Coupling Kc",
            "2D Ising Metropolis Spin Lattice (T_c = 2.269) & Directed Spectral PageRank Flow Workbench",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_networks_summary_metrics,
        export_snapshot_fn=export_networks_snapshot,
        import_snapshot_fn=import_networks_snapshot,
        reset_progress_fn=reset_networks_progress,
        render_playbook_fn=render_networks_playbook_html,
        router=networks_router,
        seed_fn=seed_networks_data,
    ),
    FactorySpec(
        id="bayesian",
        name="Active Inference, Bayesian MCMC & Causal Discovery",
        subtitle="Leapfrog HMC, Pearl do(X) Surgery, Expected Free Energy T-Mazes & Thompson Bandits",
        domain="AI Stack · Bayesian & Causal",
        description=(
            "Contrast random-walk Metropolis stalls against gradient-guided Hamiltonian Monte Carlo on curved banana ridges, "
            "cut causal confounder backdoors via do(X) surgery while catching Berkson collider bias, minimize Expected Free Energy "
            "in epistemic T-mazes, and benchmark Thompson Sampling against UCB1 and trapped greedy bandits."
        ),
        accent_color="#818cf8",
        icon="sparkles",
        wing="lore",
        status="active",
        tags=["Leapfrog HMC", "do(X) Surgery", "Active Inference", "Thompson Bandits", "36 SM-2 Cards"],
        highlights=[
            "Interactive Curved Banana Ridge & Bimodal Posterior Canvas comparing Random-Walk MH vs Symplectic HMC",
            "Pearl Causal DAG Scissors performing do(X) Surgery & exposing Simpson Confounders vs Berkson Colliders",
            "Active Inference T-Maze balancing Epistemic Information Gain against Pragmatic Expected Free Energy",
            "4-Arm Bernoulli Bandit Race plotting live Beta(α, β) posterior curves & non-stationary drift adaptation",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_bayesian_summary_metrics,
        export_snapshot_fn=export_bayesian_snapshot,
        import_snapshot_fn=import_bayesian_snapshot,
        reset_progress_fn=reset_bayesian_progress,
        render_playbook_fn=render_bayesian_playbook_html,
        router=bayesian_router,
        seed_fn=seed_bayesian_data,
    ),
    FactorySpec(
        id="topology",
        name="Topology, Differential Geometry & Knot Theory",
        subtitle="Euler Characteristic, Gauss–Bonnet Curvature, Parallel-Transport Holonomy, Jones Polynomials & Persistent Homology",
        domain="Math · Topology & Geometry",
        description=(
            "Stretch surfaces without tearing to verify V − E + F = 2 − 2g invariance, dent domes into saddles while keeping "
            "Gauss–Bonnet ∬K dA locked at 2πχ, trace +90° spherical vs hyperbolic holonomy, test knot chirality via Jones polynomials, "
            "and compute exact GF(2) Persistent Homology barcodes across Vietoris–Rips point clouds."
        ),
        accent_color="#c084fc",
        icon="orbit",
        wing="lore",
        status="active",
        tags=["Gauss–Bonnet", "Holonomy", "Knot Theory", "Persistent Homology", "36 SM-2 Cards"],
        highlights=[
            "Interactive 3D Surface Euler V−E+F & Gauss–Bonnet Curvature Conservation Simulator across Genus 0, 1, 2 & Möbius",
            "Parallel-Transport Geodesic Triangle Holonomy Lab contrasting Spherical K=+1, Flat K=0 & Poincaré Disk K=−1",
            "Knot Chirality & Reidemeister I Workbench with Fox 3-Coloring & Normalized Jones Polynomial V_K(t)",
            "Vietoris–Rips Point-Cloud Filtrator computing exact GF(2) Betti Numbers (β₀, β₁) & Persistence Barcodes",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_topology_summary_metrics,
        export_snapshot_fn=export_topology_snapshot,
        import_snapshot_fn=import_topology_snapshot,
        reset_progress_fn=reset_topology_progress,
        render_playbook_fn=render_topology_playbook_html,
        router=topology_router,
        seed_fn=seed_topology_data,
    ),
    FactorySpec(
        id="qcomp",
        name="Quantum Computing, Circuits & Error Correction",
        subtitle="Bell Entanglement & CHSH Nonlocality, Grover Search, QFT & Shor Factoring, Stabilizer QEC & BB84 Crypto",
        domain="CS & Cyber · Quantum Computation",
        description=(
            "Build Bell and GHZ entangled states to violate Bell's CHSH limit up to 2√2, race O(√N) Grover amplitude "
            "amplification past over-rotation traps, decode stabilizer syndromes that beat No-Cloning on Shor's 9-qubit code, "
            "and catch eavesdropper QBER alarms in BB84 quantum cryptography."
        ),
        accent_color="#2dd4bf",
        icon="cpu",
        wing="lore",
        status="active",
        tags=["Bell / CHSH", "Grover √N", "Stabilizer QEC", "BB84 QKD", "36 SM-2 Cards"],
        highlights=[
            "Multi-Qubit Circuit Entanglement & CHSH Nonlocality Simulator tracking von Neumann entropy S(ρ_A)",
            "Grover Oracle Phase-Flip & Inversion-About-Mean Search exposing O(√N) peaks & over-rotation traps",
            "3-Qubit Bit/Phase & Shor 9-Qubit Stabilizer QEC Lab contrasting X/Z/Y syndromes vs physical error threshold",
            "BB84 Photon Key Exchange Simulator trapping Eve wiretaps past the 11% Shor–Preskill bound",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_qcomp_summary_metrics,
        export_snapshot_fn=export_qcomp_snapshot,
        import_snapshot_fn=import_qcomp_snapshot,
        reset_progress_fn=reset_qcomp_progress,
        render_playbook_fn=render_qcomp_playbook_html,
        router=qcomp_router,
        seed_fn=seed_qcomp_data,
    ),
    FactorySpec(
        id="rlworld",
        name="Reinforcement Learning, Control Games & World Models",
        subtitle="Bellman MDPs, Q-Learning vs SARSA Cliffs, AlphaZero PUCT Trees, World Models & Goodhart RLHF",
        domain="AI Stack · Reinforcement Learning",
        description=(
            "Watch Bellman Value Iteration swap from risky shortcuts onto safe detours under actuator slip, pit off-policy "
            "Q-Learning against on-policy SARSA on Cliff Walking, guide AlphaZero PUCT search past deceptive priors, and "
            "halt Goodhart reward hacking with KL-regularized RLHF."
        ),
        accent_color="#f97316",
        icon="gamepad-2",
        wing="lore",
        status="active",
        tags=["Bellman MDP", "Q vs SARSA", "MCTS PUCT", "RLHF Alignment", "36 SM-2 Cards"],
        highlights=[
            "5×5 Stochastic Lava-Bridge Bellman Value Iteration Heatmap & Greedy Detour Trajectory Tracer",
            "4×8 Cliff Walking Arena comparing Off-Policy Q-Learning falls vs On-Policy SARSA online return",
            "AlphaZero PUCT Search Tree Workbench overcoming high-prior tactical blunders via lookahead",
            "Goodhart's Law Inverted-U Over-Optimization Visualizer with KL β Alignment Regularizer",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_rlworld_summary_metrics,
        export_snapshot_fn=export_rlworld_snapshot,
        import_snapshot_fn=import_rlworld_snapshot,
        reset_progress_fn=reset_rlworld_progress,
        render_playbook_fn=render_rlworld_playbook_html,
        router=rlworld_router,
        seed_fn=seed_rlworld_data,
    ),
    FactorySpec(
        id="zkcrypto",
        name="Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices",
        subtitle="Elliptic Curve ECDH, Shamir Secret Sharing, Zero-Knowledge 3-Coloring & Schnorr Proofs, and LWE Lattice Crypto",
        domain="CS & Cyber · Cryptography & Zero-Knowledge",
        description=(
            "Trace Elliptic Curve Diffie–Hellman point hops modulo F_97, prove Shamir threshold reconstruction vs zero-leakage "
            "polynomial ambiguity, challenge Zero-Knowledge 3-coloring soundness, and contrast orthogonal vs skewed LWE lattice bases."
        ),
        accent_color="#e879f9",
        icon="shield",
        wing="lore",
        status="active",
        tags=["ECC / ECDH", "Shamir Threshold", "Zero-Knowledge", "LWE Lattices", "36 SM-2 Cards"],
        highlights=[
            "F_97 Elliptic Curve ECDH Secret Agreement & Cyclic Order Boundary Playground",
            "Mod-257 Shamir Threshold Secretariat vs Exact Zero-Leakage Rival Polynomials",
            "Interactive 6-Node 3-Coloring ZKP Soundness Amplifier ((8/9)^R vs Simulator)",
            "2D Lattice Babai Rounding CVP & LWE Goldilocks Noise Window Explorer",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_zkcrypto_summary_metrics,
        export_snapshot_fn=export_zkcrypto_snapshot,
        import_snapshot_fn=import_zkcrypto_snapshot,
        reset_progress_fn=reset_zkcrypto_progress,
        render_playbook_fn=render_zkcrypto_playbook_html,
        router=zkcrypto_router,
        seed_fn=seed_zkcrypto_data,
    ),
    FactorySpec(
        id="architecture",
        name="Architecture, Structures & Urban Systems",
        subtitle="2D Truss Stress Solver, Braess's Paradox Traffic Equilibrium, Passive Solar Thermal Envelope & Seismic Tuned Mass Dampers",
        domain="Applied Craft · Structures & Urban Engineering",
        description=(
            "Trace Method-of-Joints tension and compression across 11 Warren truss struts, witness Braess's Paradox slow selfish commuters "
            "unless closed or tolled, calibrate seasonal solar eaves against concrete thermal mass, and split resonant skyscraper sway via Tuned Mass Dampers."
        ),
        accent_color="#fbbf24",
        icon="compass",
        wing="lore",
        status="active",
        tags=["Warren Truss", "Braess Paradox", "Passive Solar", "Seismic TMD", "36 SM-2 Cards"],
        highlights=[
            "11-Member 2D Warren Truss Statics Solver with Depth-Ratio FoS Stress Scaling",
            "Braess's Paradox Traffic Diamond with Wardrop Equilibrium & Pigouvian Tolls",
            "73° Summer vs 27° Winter Solstice Passive Solar Overhang & Thermal Mass Simulator",
            "Den Hartog Tuned Mass Damper (Taipei 101) & Elastomeric Base Isolation Spectrum",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_architecture_summary_metrics,
        export_snapshot_fn=export_architecture_snapshot,
        import_snapshot_fn=import_architecture_snapshot,
        reset_progress_fn=reset_architecture_progress,
        render_playbook_fn=render_architecture_playbook_html,
        router=architecture_router,
        seed_fn=seed_architecture_data,
    ),
    FactorySpec(
        id="pharma",
        name="Pharmacology, Dosing & Immunology",
        subtitle="PK/PD Therapeutic Window & Loading Doses, Hill Agonist/Antagonist Curves, Adaptive Clonal Immunity & Antibiotic Resistance",
        domain="Chem & Bio · Pharmacology & Immunology",
        description=(
            "Simulate multi-dose 1-compartment loading boluses and renal accumulation, contrast competitive vs non-competitive Hill curves, "
            "race primary clonal delays against secondary vaccine memory, and witness Mutant Selection Windows breed antibiotic resistance."
        ),
        accent_color="#14b8a6",
        icon="heart-pulse",
        wing="lore",
        status="active",
        tags=["PK/PD Dosing", "Hill Receptors", "Vaccine Memory", "AMR Selection", "36 SM-2 Cards"],
        highlights=[
            "72-Hour Multi-Dose PK Accumulation with Instant Loading Bolus & Renal Toxicity",
            "Semi-Log Hill Receptor Sigmoids comparing Competitive Shift vs Non-Competitive E_max Drop",
            "24-Day Adaptive Clonal Immunity ODE contrasting Naive Illness vs Silent Memory",
            "14-Day Bacterial Resistance Evolution Inside Mutant Selection Windows vs Dual Combo",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_pharma_summary_metrics,
        export_snapshot_fn=export_pharma_snapshot,
        import_snapshot_fn=import_pharma_snapshot,
        reset_progress_fn=reset_pharma_progress,
        render_playbook_fn=render_pharma_playbook_html,
        router=pharma_router,
        seed_fn=seed_pharma_data,
    ),
    FactorySpec(
        id="geometry",
        name="Visual Geometry, Trigonometry & Spatial Intuition",
        subtitle="Unit Circle & Radians, Law of Cosines & Triangle Proofs, Conic Sections & Eccentricity, and 3D Square–Cube Scaling",
        domain="Foundations · Math Base",
        description=(
            "Build spatial intuition before calculus & vectors: prove Euclidean 180° interiors visually, bridge Pythagoras to Law of Cosines, "
            "unroll Unit Circle rotations smoothly into waves, sweep eccentricity e from circles to hyperbolas, and test Galileo's k²/k³ scaling."
        ),
        accent_color="#38bdf8",
        icon="compass",
        wing="lore",
        status="active",
        tags=["Unit Circle & Waves", "Law of Cosines", "Conics & Orbits", "3D Square–Cube", "Precursor Foundation"],
        highlights=[
            "Live Unit Circle + Sinusoid Wave Unroller with Radian Arc Length & ASTC Quadrant Signs",
            "Interactive Law of Cosines & Triangle Solver proving Pythagoras & Acute/Obtuse Transitions",
            "Conic Sections Polar Explorer sweeping Eccentricity e from Circles cleanly to Hyperbolic Slingshots",
            "Rotated 3D Wireframe Projector proving Galileo's k² Surface vs k³ Volume Scaling",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_geometry_summary_metrics,
        export_snapshot_fn=export_geometry_snapshot,
        import_snapshot_fn=import_geometry_snapshot,
        reset_progress_fn=reset_geometry_progress,
        render_playbook_fn=render_geometry_playbook_html,
        router=geometry_router,
        seed_fn=seed_geometry_data,
    ),
    FactorySpec(
        id="coding",
        name="Programming Foundations & How Code Runs",
        subtitle="Execution Traces, Reference Aliasing, Call Stack Frames, Short-Circuit Logic & Collection Big-O Intuition",
        domain="Foundations · CS Base",
        description=(
            "Demystify how code executes step by step in RAM before diving into algorithms & systems: trace mutable references vs copies, "
            "push and unwind LIFO call stacks, spot missing-base-case overflows, fix O(n²) loops via hash buckets & write short-circuit guards."
        ),
        accent_color="#10b981",
        icon="binary",
        wing="lore",
        status="active",
        tags=["Execution Traces", "Call Stack & Recursion", "Short-Circuit Logic", "Arrays vs HashMaps", "Precursor Foundation"],
        highlights=[
            "Step-by-Step Line Interpreter exposing b=a List Reference Aliasing vs .copy() Isolation",
            "LIFO Call Stack Visualizer comparing Naive O(2^n) Fibonacci vs Memoized Cache Hits & Stack Overflow",
            "Boolean Short-Circuit & De Morgan Analyzer preventing Null Dereferences cleanly",
            "Memory & Big-O Comparator across Contiguous Arrays, Linked Lists & O(1) Hash Tables",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_coding_summary_metrics,
        export_snapshot_fn=export_coding_snapshot,
        import_snapshot_fn=import_coding_snapshot,
        reset_progress_fn=reset_coding_progress,
        render_playbook_fn=render_coding_playbook_html,
        router=coding_router,
        seed_fn=seed_coding_data,
    ),
    FactorySpec(
        id="geoscience",
        name="Earth Science, Geology & Weather Systems",
        subtitle="Plate Tectonics & Subduction, P/S Seismic Shadow Tomography, Coriolis Winds & Rain Shadows, and Carbon–AMOC Climate",
        domain="Physics & Space · Earth & Atmosphere",
        description=(
            "Decode our dynamic planet from core to stratosphere: simulate subduction trenches vs Himalayan uplift, probe the liquid outer core via "
            "104° S-wave shadows, steer Coriolis trade winds & orographic rain shadows, and balance CO₂ forcing, ice-albedo & Atlantic AMOC sinking."
        ),
        accent_color="#f97316",
        icon="globe",
        wing="lore",
        status="active",
        tags=["Plate Tectonics", "Seismic Waves", "Coriolis & Rain Shadows", "AMOC Climate", "Earth Foundation"],
        highlights=[
            "Cross-Section Plate Simulator contrasting Subduction Trenches, Himalayan Collisions & Basalt Ridges",
            "Seismic Wave & Core Shadow Studio proving Liquid Iron Core via 104° S-Wave Blockage",
            "Coriolis & Orographic Weather Engine pairing 2Ω sin φ Spin with Wet -6.5 vs Dry +9.8 °C/km Rain Shadows",
            "Planetary Climate & AMOC Box tracking 5.35 ln(CO₂/280) Forcing, Ice-Albedo & Meltwater Collapse",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_geoscience_summary_metrics,
        export_snapshot_fn=export_geoscience_snapshot,
        import_snapshot_fn=import_geoscience_snapshot,
        reset_progress_fn=reset_geoscience_progress,
        render_playbook_fn=render_geoscience_playbook_html,
        router=geoscience_router,
        seed_fn=seed_geoscience_data,
    ),
]
