"""Knowledge Factory registry and suite metadata for CogWorks."""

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
from app.factories.astro.playbook import render_astro_playbook_html
from app.factories.astro.router import (
    export_astro_snapshot,
    get_astro_summary_metrics,
    import_astro_snapshot,
    reset_astro_progress,
    router as astro_router,
    seed_astro_data,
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
from app.factories.cissp.playbook import render_cissp_playbook_html
from app.factories.cissp.router import (
    export_cissp_snapshot,
    get_cissp_summary_metrics,
    import_cissp_snapshot,
    reset_cissp_progress,
    router as cissp_router,
    seed_cissp_data,
)
from app.factories.cogpsych.playbook import render_cogpsych_playbook_html
from app.factories.cogpsych.router import (
    export_cogpsych_snapshot,
    get_cogpsych_summary_metrics,
    import_cogpsych_snapshot,
    reset_cogpsych_progress,
    router as cogpsych_router,
    seed_cogpsych_data,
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
from app.factories.culinary.playbook import render_culinary_playbook_html
from app.factories.culinary.router import (
    export_culinary_snapshot,
    get_culinary_summary_metrics,
    import_culinary_snapshot,
    reset_culinary_progress,
    router as culinary_router,
    seed_culinary_data,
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
from app.factories.decision.playbook import build_decision_playbook_html
from app.factories.decision.router import router as decision_router
from app.factories.decision.service import (
    export_decision_snapshot,
    get_decision_summary_metrics,
    seed_decision_data,
)
from app.factories.deepdive.playbook import build_deepdive_playbook_html
from app.factories.deepdive.router import router as deepdive_router
from app.factories.deepdive.service import (
    export_deepdive_snapshot,
    get_deepdive_summary_metrics,
    seed_deepdive_data,
)
from app.factories.lsat.playbook import render_lsat_playbook_html
from app.factories.lsat.router import (
    export_lsat_snapshot,
    get_lsat_summary_metrics,
    import_lsat_snapshot,
    reset_lsat_progress,
    router as lsat_router,
    seed_lsat_data,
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
from app.factories.distiller.playbook import build_distiller_playbook_html
from app.factories.distiller.router import router as distiller_router
from app.factories.distiller.service import (
    export_distiller_snapshot,
    get_distiller_summary_metrics,
)
from app.factories.distsys.playbook import render_distsys_playbook_html
from app.factories.distsys.router import (
    export_distsys_snapshot,
    get_distsys_summary_metrics,
    import_distsys_snapshot,
    reset_distsys_progress,
    router as distsys_router,
    seed_distsys_data,
)
from app.factories.feynman.playbook import build_feynman_playbook_html
from app.factories.feynman.router import router as feynman_router
from app.factories.finlit.playbook import render_finlit_playbook_html
from app.factories.finlit.router import (
    export_finlit_snapshot,
    get_finlit_summary_metrics,
    import_finlit_snapshot,
    reset_finlit_progress,
    router as finlit_router,
    seed_finlit_data,
)
from app.factories.feynman.service import (
    export_feynman_snapshot,
    get_feynman_summary_metrics,
    seed_feynman_data,
)
from app.factories.mathlab.playbook import build_mathlab_playbook_html
from app.factories.mathlab.router import router as mathlab_router
from app.factories.mathlab.service import (
    export_mathlab_snapshot,
    get_mathlab_summary_metrics,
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
from app.factories.pchem.playbook import render_pchem_playbook_html
from app.factories.pchem.router import (
    export_pchem_snapshot,
    get_pchem_summary_metrics,
    import_pchem_snapshot,
    reset_pchem_progress,
    router as pchem_router,
    seed_pchem_data,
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
from app.factories.analyt.playbook import render_analyt_playbook_html
from app.factories.analyt.router import (
    export_analyt_snapshot,
    get_analyt_summary_metrics,
    import_analyt_snapshot,
    reset_analyt_progress,
    router as analyt_router,
    seed_analyt_data,
)
from app.factories.chemqual.playbook import render_chemqual_playbook_html
from app.factories.chemqual.router import (
    export_chemqual_snapshot,
    get_chemqual_summary_metrics,
    import_chemqual_snapshot,
    reset_chemqual_progress,
    router as chemqual_router,
    seed_chemqual_data,
)
from app.factories.economics.playbook import render_economics_playbook_html
from app.factories.economics.router import (
    export_economics_snapshot,
    get_economics_summary_metrics,
    import_economics_snapshot,
    reset_economics_progress,
    router as economics_router,
    seed_economics_data,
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
from app.factories.gamedesign.playbook import render_gamedesign_playbook_html
from app.factories.gamedesign.router import (
    export_gamedesign_snapshot,
    get_gamedesign_summary_metrics,
    import_gamedesign_snapshot,
    reset_gamedesign_progress,
    router as gamedesign_router,
    seed_gamedesign_data,
)
from app.factories.gameeng.playbook import render_gameeng_playbook_html
from app.factories.gameeng.router import (
    export_gameeng_snapshot,
    get_gameeng_summary_metrics,
    import_gameeng_snapshot,
    reset_gameeng_progress,
    router as gameeng_router,
    seed_gameeng_data,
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
from app.factories.geopolitics.playbook import render_geopolitics_playbook_html
from app.factories.geopolitics.router import (
    export_geopolitics_snapshot,
    get_geopolitics_summary_metrics,
    import_geopolitics_snapshot,
    reset_geopolitics_progress,
    router as geopolitics_router,
    seed_geopolitics_data,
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
from app.factories.inkwell.playbook import render_inkwell_playbook_html
from app.factories.inkwell.router import (
    export_inkwell_snapshot,
    get_inkwell_summary_metrics,
    import_inkwell_snapshot,
    reset_inkwell_progress,
    router as inkwell_router,
    seed_inkwell_data,
)
from app.factories.lawhist.playbook import render_lawhist_playbook_html
from app.factories.lawhist.router import (
    export_lawhist_snapshot,
    get_lawhist_summary_metrics,
    import_lawhist_snapshot,
    reset_lawhist_progress,
    router as lawhist_router,
    seed_lawhist_data,
)
from app.factories.lingart.playbook import render_lingart_playbook_html
from app.factories.lingart.router import (
    export_lingart_snapshot,
    get_lingart_summary_metrics,
    import_lingart_snapshot,
    reset_lingart_progress,
    router as lingart_router,
    seed_lingart_data,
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
from app.factories.logic.playbook import render_logic_playbook_html
from app.factories.logic.router import (
    export_logic_snapshot,
    get_logic_summary_metrics,
    import_logic_snapshot,
    reset_logic_progress,
    router as logic_router,
    seed_logic_data,
)
from app.factories.mcat.playbook import build_mcat_playbook_html
from app.factories.mcat.router import (
    export_mcat_snapshot,
    get_mcat_summary_metrics,
    import_mcat_snapshot,
    reset_mcat_progress,
    router as mcat_router,
    seed_mcat_data,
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
from app.factories.music.playbook import render_music_playbook_html
from app.factories.music.router import (
    export_music_snapshot,
    get_music_summary_metrics,
    import_music_snapshot,
    reset_music_progress,
    router as music_router,
    seed_music_data,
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
from app.factories.neuro.playbook import render_neuro_playbook_html
from app.factories.neuro.router import (
    export_neuro_snapshot,
    get_neuro_summary_metrics,
    import_neuro_snapshot,
    reset_neuro_progress,
    router as neuro_router,
    seed_neuro_data,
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
from app.factories.philosophy.playbook import render_philosophy_playbook_html
from app.factories.philosophy.router import (
    export_philosophy_snapshot,
    get_philosophy_summary_metrics,
    import_philosophy_snapshot,
    reset_philosophy_progress,
    router as philosophy_router,
    seed_philosophy_data,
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
from app.factories.matfluid.playbook import render_matfluid_playbook_html
from app.factories.matfluid.router import (
    export_matfluid_snapshot,
    get_matfluid_summary_metrics,
    import_matfluid_snapshot,
    reset_matfluid_progress,
    router as matfluid_router,
    seed_matfluid_data,
)
from app.factories.quantfin.playbook import render_quantfin_playbook_html
from app.factories.quantfin.router import (
    export_quantfin_snapshot,
    get_quantfin_summary_metrics,
    import_quantfin_snapshot,
    reset_quantfin_progress,
    router as quantfin_router,
    seed_quantfin_data,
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
from app.factories.religion.playbook import render_religion_playbook_html
from app.factories.religion.router import (
    export_religion_snapshot,
    get_religion_summary_metrics,
    import_religion_snapshot,
    reset_religion_progress,
    router as religion_router,
    seed_religion_data,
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
from app.factories.rhetoric.playbook import render_rhetoric_playbook_html
from app.factories.rhetoric.router import (
    export_rhetoric_snapshot,
    get_rhetoric_summary_metrics,
    import_rhetoric_snapshot,
    reset_rhetoric_progress,
    router as rhetoric_router,
    seed_rhetoric_data,
)
from app.factories.scoop.playbook import render_scoop_playbook_html
from app.factories.scoop.router import (
    export_scoop_snapshot,
    get_scoop_summary_metrics,
    import_scoop_snapshot,
    reset_scoop_progress,
    router as scoop_router,
    seed_scoop_data,
)
from app.factories.socpub.playbook import render_socpub_playbook_html
from app.factories.socpub.router import (
    export_socpub_snapshot,
    get_socpub_summary_metrics,
    import_socpub_snapshot,
    reset_socpub_progress,
    router as socpub_router,
    seed_socpub_data,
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
from app.factories.systhink.playbook import render_systhink_playbook_html
from app.factories.systhink.router import (
    export_systhink_snapshot,
    get_systhink_summary_metrics,
    import_systhink_snapshot,
    reset_systhink_progress,
    router as systhink_router,
    seed_systhink_data,
)

SUITE_META: dict[str, str] = {
    "id": "cogworks",
    "name": "CogWorks",
    "tagline": "Forge (Tools & Craft), Press (Writing & Publishing), Lore (University Disciplines) & Missions (Deep Dives & Exams)",
    "version": "3.1.2",
}

REGISTERED_FACTORIES: list[FactorySpec] = [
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
        id="culinary",
        name="Kitchen & Flavor Chemistry",
        subtitle="Maillard Crusts, Emulsions, Flavor Receptors & Fermentation",
        domain="Applied Craft · Everyday Cooking",
        description=(
            "Interactive Maillard vs caramelization pan heat-moisture-pH simulator, creamy mayo vs broken sauce emulsion microstructure lab, "
            "and RDKit Flavor Explorer for vanillin, capsaicin (TRPV1), menthol (TRPM8) & citrus terpenes."
        ),
        accent_color="#f97316",
        icon="flame",
        wing="forge",
        status="active",
        tags=["Maillard Crust", "Emulsions", "TRPV1 / TRPM8", "RDKit Flavor", "Codex"],
        highlights=[
            "Break the 100°C moisture stall & test alkaline pH browning live",
            "Inspect droplet coalescence vs lecithin stabilization in real time",
            "Explore Capsaicin heat vs Menthol cold & spice cLogP solubility",
            "24 flashcards + 6 Codex chapters + 6 guided kitchen labs",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_culinary_summary_metrics,
        export_snapshot_fn=export_culinary_snapshot,
        import_snapshot_fn=import_culinary_snapshot,
        reset_progress_fn=reset_culinary_progress,
        render_playbook_fn=render_culinary_playbook_html,
        router=culinary_router,
        seed_fn=seed_culinary_data,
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
        id="inkwell",
        name="Inkwell Writing Studio",
        subtitle="Analytic Rubric Grading, AI Usage Odds & Dual-Judge Coaching",
        domain="Writing & Rhetoric",
        description=(
            "Artifact-first grading and writing coach workbench: 6-Trait & custom rubric matrices, "
            "AI Usage Odds stylometrics, local vs. cloud Dual-Judge calibration, batch grading, and cohort insights."
        ),
        accent_color="#8b5cf6",
        icon="pen",
        wing="press",
        status="active",
        tags=["6-Trait Rubric", "AI Usage Odds", "Dual-Judge", "Batch & Exports", "Cohort Insights"],
        highlights=[
            "Built-in 125-pt Expository, Argumentative & Literary rubrics + file extractor",
            "Live Flesch-Kincaid grade, burstiness & AI Usage Odds oral verification prompts",
            "Multi-file Batch Queue + SpeedGrader, Printable Sheets & Canvas CSV exports",
            "Scoped Assignment / Class / Student diagnostics & structured mini-lesson plans",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_inkwell_summary_metrics,
        export_snapshot_fn=export_inkwell_snapshot,
        import_snapshot_fn=import_inkwell_snapshot,
        reset_progress_fn=reset_inkwell_progress,
        render_playbook_fn=render_inkwell_playbook_html,
        router=inkwell_router,
        seed_fn=seed_inkwell_data,
    ),
    FactorySpec(
        id="cissp",
        name="CISSP Mastery Studio",
        subtitle="8-Domain Adaptive CAT Exam, Manager Lens Arena & Security Model Labs",
        domain="Security Leadership · ISC2 Cert",
        description=(
            "Goal-driven ISC2 CISSP Mission Studio: Rasch-adaptive 8-domain CAT exam simulator, "
            "'Think Like a Manager' dilemma arena, Risk/BCP ROI & Formal Security Model sandboxes, and AI CISO coaching."
        ),
        accent_color="#f59e0b",
        icon="shield-check",
        wing="missions",
        status="active",
        tags=["Adaptive CAT", "Manager Lens", "Risk & BCP", "Bell-LaPadula / Biba", "32 SM-2 Cards"],
        highlights=[
            "48-question adaptive CAT engine calibrated to official 8 ISC2 domain weights (700/1000 pass bar)",
            "10 'Think Like a Manager' FIRST/BEST dilemmas contrasting executive priority vs technician traps",
            "Live Quantitative Risk (SLE/ALE/ROI), MTD/RTO/WRT timeline & Bell-LaPadula/Biba/Clark-Wilson labs",
            "8-Domain Codex with direct drill links + 32 SM-2 cards + Socratic AI CISO Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_cissp_summary_metrics,
        export_snapshot_fn=export_cissp_snapshot,
        import_snapshot_fn=import_cissp_snapshot,
        reset_progress_fn=reset_cissp_progress,
        render_playbook_fn=render_cissp_playbook_html,
        router=cissp_router,
        seed_fn=seed_cissp_data,
    ),
    FactorySpec(
        id="deepdive",
        name="Target Deep Dive Zone",
        subtitle="9 Flagship Frontiers (Riemann, P vs NP, Folding, QEC, Consciousness, Life, Fusion, AI Interp & Aging)",
        domain="Frontier Research · Living Dossiers",
        description=(
            "Lock onto 9 flagship frontier dossiers—Riemann Hypothesis, P vs NP, Protein Folding, Quantum QEC/Shor, "
            "Consciousness & IIT Φ, Abiogenesis, Fusion Confinement, AI Interpretability & Aging—each with bespoke visualizers, 3-Tier Depth Ladders & Lore bridges."
        ),
        accent_color="#06b6d4",
        icon="target",
        wing="missions",
        status="active",
        tags=["9 Flagships", "Fusion & Interp", "Consciousness Φ", "Origin of Life", "Longevity"],
        highlights=[
            "9 Built-In Flagships: Riemann Zeta, P vs NP, HP Folding, Shor QEC, IIT Φ, Abiogenesis, Lawson Fusion, SAE Interp & Gompertz Aging",
            "Every dossier scales seamlessly from Intuition -> College Math -> Research Frontier",
            "Launch New Target Deep Dive matches relevant Lore factories automatically",
            "One-click 'Teach Back in Feynman' bridge & Distill Drop for papers or PDFs",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_deepdive_summary_metrics,
        export_snapshot_fn=export_deepdive_snapshot,
        render_playbook_fn=build_deepdive_playbook_html,
        router=deepdive_router,
        seed_fn=seed_deepdive_data,
    ),
    FactorySpec(
        id="distiller",
        name="Source Distiller Studio",
        subtitle="Ingest Papers & Photos -> Study Briefs, Formula Lab & One-Click SRS Minting",
        domain="Knowledge Synthesis · Applied Studio",
        description=(
            "Drop in articles, textbook pages, lecture transcripts, PDFs, DOCX, or photos to extract key claims, "
            "clickable Formula Lab equations, glossary terms, and mint SM-2 flashcards or Codex/Deep Dive notes."
        ),
        accent_color="#14b8a6",
        icon="file-search",
        wing="forge",
        status="active",
        tags=["PDF & Photo OCR", "Claim Extractor", "Mint SM-2 Cards", "Send to Codex", "Send to Deep Dive"],
        highlights=[
            "Multi-file TXT, MD, DOCX, PDF & multi-photo OCR extraction workbench",
            "Synthesizes structured summary, core claims, glossary, and clickable Formula Lab math",
            "One-click Mint Selected to any Lore factory's SM-2 Spaced Repetition deck",
            "Direct bridges push distilled notes into Codex chapters or Target Deep Dive dossiers",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_distiller_summary_metrics,
        export_snapshot_fn=export_distiller_snapshot,
        render_playbook_fn=build_distiller_playbook_html,
        router=distiller_router,
    ),
    FactorySpec(
        id="decision",
        name="Decision & Argument Forge",
        subtitle="Steelman Both Sides, Bias Radar, Pre-Mortems & Bayesian EV Matrix",
        domain="Critical Thinking · Applied Studio",
        description=(
            "Stress-test real life decisions, claims, and articles with Steelman For/Against + The Crux, "
            "Cognitive Bias & Fallacy Radar linked to CogWorks Lore, Pre-Mortem failure tables, and Expected Value + Bayesian EV modeling."
        ),
        accent_color="#f43f5e",
        icon="scale",
        wing="forge",
        status="active",
        tags=["Steelman & Crux", "Bias Radar", "Pre-Mortem", "Bayesian EV", "Two-Way Doors"],
        highlights=[
            "Starter decision & AI Forge structuring any dilemma or claim into Steelman For vs. Against",
            "Cognitive Bias & Fallacy detector deep-linking straight to Logic, CogPsych, Economics & ProbStats labs",
            "Pre-Mortem failure probability table & reversibility check (Two-Way vs One-Way Door)",
            "Interactive Bayesian Prior -> Posterior & Expected Value / Regret-Weighted Utility Canvas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_decision_summary_metrics,
        export_snapshot_fn=export_decision_snapshot,
        render_playbook_fn=build_decision_playbook_html,
        router=decision_router,
        seed_fn=seed_decision_data,
    ),
    FactorySpec(
        id="mathlab",
        name="Formula & Graph Workbench",
        subtitle="1D Curves & Derivatives, 2D Contours + Gradient Vectors & Local SymPy Tutor",
        domain="Mathematics · Applied Studio",
        description=(
            "Type any equation or 2-variable landscape to graph live 1D curves + f'(x) derivatives + roots "
            "or 2D heatmaps + gradient vector fields alongside SymPy rule-by-rule steps and local Ollama tutoring."
        ),
        accent_color="#6366f1",
        icon="sigma",
        wing="forge",
        status="active",
        tags=["1D / 2D Plotter", "Gradient Field", "SymPy Rule Steps", "Plug-in Eval", "Local Ollama Tutor"],
        highlights=[
            "Live SymPy + math 1D curve/derivative/extrema plotter & 2D contour heatmap + gradient vector field",
            "Full rule-by-rule derivation breakdown (Power, Chain, Sum, Quadratic, Symbolic Isolation)",
            "Plug-in numeric variable evaluator, Copy LaTeX, and persistent Saved Worksheets",
            "One-click Explain Locally narrates verified SymPy steps via local ollama/gemma4:e4b",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_mathlab_summary_metrics,
        export_snapshot_fn=export_mathlab_snapshot,
        render_playbook_fn=build_mathlab_playbook_html,
        router=mathlab_router,
    ),
    FactorySpec(
        id="feynman",
        name="Feynman Teach-Back Studio",
        subtitle="Explain Concepts in Plain Words -> Spot Hand-Waving, Hidden Assumptions & Lore Jumps",
        domain="Pure Learning · Applied Studio",
        description=(
            "Teach any idea back to a Curious 12-Year-Old, Skeptical Engineer, Socratic Peer, or Executive—with zero grades. "
            "Spots jargon leaks and hand-waving phrases, probes hidden assumptions, tracks Pass #2 revisions, and jumps straight to Lore."
        ),
        accent_color="#10b981",
        icon="speech",
        wing="forge",
        status="active",
        tags=["Zero Grades", "4 Personas", "Jargon Detector", "Revision Loop", "Lore Jumps"],
        highlights=[
            "Zero grades & zero numeric scores: pure curiosity and mechanism clarity feedback",
            "4 distinct audience personas (12-Year-Old, Skeptical Engineer, Socratic Peer, Executive)",
            "Automatic hand-waving & jargon detector plus clickable Pass #2 follow-up questions",
            "18 curated Lore starter prompts + 1-click jumps from any Codex chapter or Deep Dive",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_feynman_summary_metrics,
        export_snapshot_fn=export_feynman_snapshot,
        render_playbook_fn=build_feynman_playbook_html,
        router=feynman_router,
        seed_fn=seed_feynman_data,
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
        id="gamedesign",
        name="Game Design, Feel & UE5 Gameplay",
        subtitle="Playable Input Feel, Hitstop Juice, GAS Combat Math & Pity Economy",
        domain="Game Development · Design & Feel",
        description=(
            "Live playable 60fps Canvas platformer & combat dummy tuning Coyote Time, Jump Buffer, GravityScale, Hitstop & Trauma Shake, "
            "paired with UE5 GAS stacking TTK curves and 500-run Loot Pity Monte Carlo simulations."
        ),
        accent_color="#f43f5e",
        icon="gamepad",
        wing="forge",
        status="active",
        tags=["Playable Canvas", "Coyote & Hitstop", "UE5 GAS Math", "Pity RNG", "6-Ch Codex"],
        highlights=[
            "Playable Canvas jumper + sparring dummy with Celeste-Tight & Souls-Like presets",
            "Live UE5 CharacterMovementComponent parameter translation & Animated Show Me bubbles",
            "Additive vs Multiplicative GAS buff TTK curves & 500-trial Loot Pity Monte Carlo chart",
            "24 spaced-repetition cards + 6 Codex chapters + AI Game Director Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_gamedesign_summary_metrics,
        export_snapshot_fn=export_gamedesign_snapshot,
        import_snapshot_fn=import_gamedesign_snapshot,
        reset_progress_fn=reset_gamedesign_progress,
        render_playbook_fn=render_gamedesign_playbook_html,
        router=gamedesign_router,
        seed_fn=seed_gamedesign_data,
    ),
    FactorySpec(
        id="gameeng",
        name="Game Engineering & UE5 Systems",
        subtitle="AI Pathfinding & Vision Cones, Procedural Worlds, Physics Loops & Netcode",
        domain="Game Development · Systems Engineering",
        description=(
            "Paintable BFS vs Dijkstra vs A* grid race & 2D Stealth Guard raycast FOV arena, "
            "seeded Cellular Caves / BSP Dungeons / Perlin Biomes (UE5 PCG), and live Ping/Reconciliation/Hitbox-Rewind simulator."
        ),
        accent_color="#38bdf8",
        icon="boxes",
        wing="forge",
        status="active",
        tags=["A* & NavMesh", "Stealth Vision Raycast", "PCG Procgen", "Netcode Rewind", "6-Ch Codex"],
        highlights=[
            "Paint mud/walls live and watch BFS blunder straight into swamps while A* routes cleanly",
            "Live playable Stealth Guard FOV dot-product + pillar occlusion line-of-sight arena",
            "Interactive Cellular Caves, BSP Dungeons & Perlin Biomes + 60-tick Netcode Replication canvas",
            "24 spaced-repetition cards + 6 Codex chapters + AI Engine Architect Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_gameeng_summary_metrics,
        export_snapshot_fn=export_gameeng_snapshot,
        import_snapshot_fn=import_gameeng_snapshot,
        reset_progress_fn=reset_gameeng_progress,
        render_playbook_fn=render_gameeng_playbook_html,
        router=gameeng_router,
        seed_fn=seed_gameeng_data,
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
        id="economics",
        name="Economics & Game Theory",
        subtitle="Opportunity Cost, Market Equilibrium, Incentives, Nash Equilibria & Real Yield",
        domain="Core Ideas · Incentives & Strategy",
        description=(
            "Shift Demand & Supply curves into Price Ceiling shortages, run 20-round Prisoner's Dilemma tournaments, "
            "and watch inflation silently bend compounding real wealth vs Rule-of-72 targets."
        ),
        accent_color="#eab308",
        icon="scale",
        wing="lore",
        status="active",
        tags=["Price Ceilings", "Goodhart's Law", "Tit-for-Tat", "Nash Equilibria", "Real Yield"],
        highlights=[
            "Supply & Demand shock visualizer with binding price ceiling shortages",
            "Iterated Prisoner's Dilemma Arena (Tit-for-Tat vs Always Defect)",
            "Nominal vs Inflation purchasing power curves + Rule of 72",
            "24 spaced-repetition cards + 6 Codex chapters + Economics Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_economics_summary_metrics,
        export_snapshot_fn=export_economics_snapshot,
        import_snapshot_fn=import_economics_snapshot,
        reset_progress_fn=reset_economics_progress,
        render_playbook_fn=render_economics_playbook_html,
        router=economics_router,
        seed_fn=seed_economics_data,
    ),
    FactorySpec(
        id="rhetoric",
        name="Writing, Rhetoric & Argument Lab",
        subtitle="Contestable Theses, Steelmanning, Logical Warrants, Clarity Cuts & Burstiness",
        domain="Core Ideas · Rhetoric & Craft",
        description=(
            "Assemble Claim -> Evidence -> Warrant -> Steelman argument blueprints, slice bureaucratic bloat >65% with Zinsser cuts, "
            "and plot sentence Burstiness waveforms bridging directly into Inkwell Studio."
        ),
        accent_color="#ec4899",
        icon="feather",
        wing="forge",
        status="active",
        tags=["Toulmin Model", "Steelmanning", "Clarity Cuts", "Burstiness", "Inkwell Companion"],
        highlights=[
            "4-part Argument Assembler with live Warrant & Steelman scoring",
            "3-pass Zinsser Clarity Trimmer cutting zombie nouns >65%",
            "Sentence Burstiness Canvas plotting uniform AI vs varied human cadence",
            "24 spaced-repetition cards + 6 Codex chapters + Rhetoric Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_rhetoric_summary_metrics,
        export_snapshot_fn=export_rhetoric_snapshot,
        import_snapshot_fn=import_rhetoric_snapshot,
        reset_progress_fn=reset_rhetoric_progress,
        render_playbook_fn=render_rhetoric_playbook_html,
        router=rhetoric_router,
        seed_fn=seed_rhetoric_data,
    ),
    FactorySpec(
        id="cogpsych",
        name="Cognitive Psych, Memory & Decision Science",
        subtitle="4-Slot Working Memory Chunking, SM-2 Forgetting Curves, Attention & Biases",
        domain="Core Ideas · Mind & Learning",
        description=(
            "Compare 1-night Cramming decay against CogWorks' own SM-2 spacing curves, pack 12 digits inside 3 chunks, "
            "and trigger Prospect Theory's ~2x loss framing flips & high-anchor pulls."
        ),
        accent_color="#8b5cf6",
        icon="lightbulb",
        wing="lore",
        status="active",
        tags=["4-Chunk Cap", "SM-2 Spacing", "Attention Residue", "System 1 vs 2", "Loss Aversion"],
        highlights=[
            "30-day Ebbinghaus Forgetting Curve vs CogWorks SM-2 Spacing canvas",
            "Working Memory Chunking + Context-Switch Attention Residue simulator",
            "Anchoring Pull & Loss-Framing Prospect Theory interactive arena",
            "24 spaced-repetition cards + 6 Codex chapters + Decision Science Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_cogpsych_summary_metrics,
        export_snapshot_fn=export_cogpsych_snapshot,
        import_snapshot_fn=import_cogpsych_snapshot,
        reset_progress_fn=reset_cogpsych_progress,
        render_playbook_fn=render_cogpsych_playbook_html,
        router=cogpsych_router,
        seed_fn=seed_cogpsych_data,
    ),
    FactorySpec(
        id="logic",
        name="Formal Logic, Causal Reasoning & Critical Thinking",
        subtitle="Truth Tables, Contrapositives, Causal DAG Colliders, Simpson's Paradox & Calibration",
        domain="Core Ideas · Logic & Causality",
        description=(
            "Prove P->Q equivalent strictly to ~Q->~P, invert pooled rankings cleanly inside Simpson's Paradox, "
            "and watch conditioning on Causal DAG Colliders manufacture fake selection bias!"
        ),
        accent_color="#10b981",
        icon="git-merge",
        wing="lore",
        status="active",
        tags=["Contrapositives", "Causal DAGs", "Collider Bias", "Simpson's Paradox", "Falsifiability"],
        highlights=[
            "Truth Table prover exposing Converse Fallacies & De Morgan symmetry",
            "Simpson's Paradox hospital weight slider flipping subgroup vs pooled winners",
            "Fork Confounder vs Chain vs Collider DAG selection bias explorer",
            "24 spaced-repetition cards + 6 Codex chapters + Logic Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_logic_summary_metrics,
        export_snapshot_fn=export_logic_snapshot,
        import_snapshot_fn=import_logic_snapshot,
        reset_progress_fn=reset_logic_progress,
        render_playbook_fn=render_logic_playbook_html,
        router=logic_router,
        seed_fn=seed_logic_data,
    ),
    FactorySpec(
        id="music",
        name="Music Theory, Acoustics & Sound Synthesis",
        subtitle="Harmonic Series, Just vs. 12-TET Ratios, Voice Leading & Euclidean Polyrhythms",
        domain="Core Ideas & Culture",
        description=(
            "Sculpt live composite waveforms across 8 harmonics, measure Just vs 12-TET acoustic beats in cents, "
            "and spin dual-ring Bjorklund Euclidean grooves with WebAudio playback."
        ),
        accent_color="#d946ef",
        icon="music",
        wing="lore",
        status="active",
        tags=["Harmonic Synth", "Just vs 12-TET", "Euclidean Rhythms", "Decibels", "6-Ch Codex"],
        highlights=[
            "Interactive 8-harmonic WebAudio + Canvas tone & spectral centroid shaper",
            "Live 5:4 / 3:2 Just Intonation vs 12-TET acoustic beating detector & triad player",
            "Dual-ring Euclidean E(k,n) polyrhythm wheel (Tresillo, 3:4, Bembé) with live playhead",
            "24 spaced-repetition cards + 6 Codex chapters + AI Music Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_music_summary_metrics,
        export_snapshot_fn=export_music_snapshot,
        import_snapshot_fn=import_music_snapshot,
        reset_progress_fn=reset_music_progress,
        render_playbook_fn=render_music_playbook_html,
        router=music_router,
        seed_fn=seed_music_data,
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
        id="geopolitics",
        name="History of Systems, Trade & Geopolitics",
        subtitle="Maritime Chokepoints, Imperial Overstretch Curves, Alliance Cascades & Deterrence",
        domain="Core Ideas & Culture",
        description=(
            "Close maritime chokepoints (Suez, Malacca, Hormuz, Panama) to see shipping reroute spikes, "
            "plot Paul Kennedy's Imperial Overstretch cost-revenue cliff, and test 1914 vs 1962 Deterrence spirals."
        ),
        accent_color="#fb923c",
        icon="globe",
        wing="lore",
        status="active",
        tags=["Maritime Chokepoints", "Imperial Overstretch", "Security Dilemma", "Supply Chains", "6-Ch Codex"],
        highlights=[
            "Interactive global maritime chokepoint toggles computing +days detour & resilience",
            "Fiscal surplus vs superlinear frontier logistics plotter exposing the Overstretch tip-over",
            "Security Dilemma & 1914 vs 1962 Deterrence escalation simulator with diplomacy levers",
            "24 spaced-repetition cards + 6 Codex chapters + AI Systems Historian Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_geopolitics_summary_metrics,
        export_snapshot_fn=export_geopolitics_snapshot,
        import_snapshot_fn=import_geopolitics_snapshot,
        reset_progress_fn=reset_geopolitics_progress,
        render_playbook_fn=render_geopolitics_playbook_html,
        router=geopolitics_router,
        seed_fn=seed_geopolitics_data,
    ),
    FactorySpec(
        id="religion",
        name="Comparative Religion & World Traditions",
        subtitle="Axial Lineages, Axiomatic Ethics, Dialectical Thinkers & Mind-Tech",
        domain="Core Ideas & Culture",
        description=(
            "Compare 16 religious & secular worldviews (incl. Joseph Smith & LDS, Stoicism, Humanism & Effective Altruism) across 4,000 years, "
            "pit Aquinas, Nāgārjuna, Maimonides & Hume head-to-head on 9 ethical/metaphysical dilemmas, "
            "and simulate Kuramoto ritual synchrony, free-rider defense & 0.1 Hz contemplative mind-tech."
        ),
        accent_color="#fbbf24",
        icon="landmark",
        wing="lore",
        status="active",
        tags=["16-Worldview Matrix", "Philosophy of Religion", "Costly Signaling", "Mind-Tech", "7-Ch Codex"],
        highlights=[
            "Lineage & Schism Timeline scrubbing 2200 BCE -> Today (Rabbinic, Nicene, Sunni/Shia, LDS, Zen, Khalsa)",
            "Full 16-Worldview 6-Axis Radar + Dialectical Dilemma Arena (Aquinas vs Nāgārjuna, Joseph Smith, EA 10%)",
            "Kuramoto Ritual Synchrony & 2D CREDs Phase Map + 0.1 Hz Interactive Breath Pacer",
            "24 spaced-repetition cards + 7 Codex chapters + 6 Philosophy of Religion Credence Arenas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_religion_summary_metrics,
        export_snapshot_fn=export_religion_snapshot,
        import_snapshot_fn=import_religion_snapshot,
        reset_progress_fn=reset_religion_progress,
        render_playbook_fn=render_religion_playbook_html,
        router=religion_router,
        seed_fn=seed_religion_data,
    ),
    FactorySpec(
        id="philosophy",
        name="Global Philosophy: Epistemology, Ethics & Mind",
        subtitle="Reflective Equilibrium, Belief-Webs, Veil of Ignorance, Qualia & East–West Canons",
        domain="Core Ideas & Mind",
        description=(
            "Stress-test your own moral and consciousness intuitions across East–West thought experiments, shock a Quinean Web of Belief "
            "against the Münchhausen Trilemma & Kuhn/Popper shifts, design societies behind Rawls' Veil of Ignorance, and compare 18 global thinkers."
        ),
        accent_color="#c084fc",
        icon="scroll",
        wing="lore",
        status="active",
        tags=["Reflective Equilibrium", "Quine & Nyāya", "Rawls & Sen", "AI Mind & Qualia", "7-Ch Codex"],
        highlights=[
            "Intuition & Reflective Equilibrium Engine detecting contradictions across 8 thought experiments",
            "Quinean Belief-Web / Münchhausen Trilemma + Popper vs. Kuhn vs. Bayes paradigm shift lab",
            "Rawls' Veil of Ignorance vs. Nozick vs. Sen/Ubuntu + Mind, AI & Free-Will ontology matrix",
            "24 spaced-repetition cards + 7 Codex chapters + 8 PhilPapers-style Open Problem credence arenas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_philosophy_summary_metrics,
        export_snapshot_fn=export_philosophy_snapshot,
        import_snapshot_fn=import_philosophy_snapshot,
        reset_progress_fn=reset_philosophy_progress,
        render_playbook_fn=render_philosophy_playbook_html,
        router=philosophy_router,
        seed_fn=seed_philosophy_data,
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
        id="mcat",
        name="MCAT Mastery Studio",
        subtitle="4-Section AAMC Exam (472–528), CARS Passage Trainer, Peptide pI & Kinetics Labs",
        domain="Pre-Med · AAMC Mission",
        description=(
            "Target-driven MCAT 472–528 prep workbench: passage & discrete simulator across CPBS/CARS/BBLS/PSBB "
            "linking weak topics straight to Lore studios, interactive CARS highlighter, Peptide pI & Poiseuille/Lineweaver-Burk labs."
        ),
        accent_color="#14b8a6",
        icon="stethoscope",
        wing="missions",
        status="active",
        tags=["472–528 Scale", "CARS Trainer", "Peptide pI Lab", "Lineweaver-Burk", "32 SM-2 Cards"],
        highlights=[
            "32 AAMC-style passage & discrete questions across CPBS, CARS, BBLS & PSBB (472–528 readiness)",
            "CARS Passage Studio with clickable paragraph highlighting & Main-Idea / Within-Text / Beyond-Text diagnosis",
            "Live Henderson-Hasselbalch Buffer, Peptide pI Gel Migration & Lineweaver-Burk + Poiseuille r⁴ labs",
            "4-Section Codex + 20 Amino Acids Cheat Grid + 32 SM-2 cards + Socratic MCAT Coach",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_mcat_summary_metrics,
        export_snapshot_fn=export_mcat_snapshot,
        import_snapshot_fn=import_mcat_snapshot,
        reset_progress_fn=reset_mcat_progress,
        render_playbook_fn=build_mcat_playbook_html,
        router=mcat_router,
        seed_fn=seed_mcat_data,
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
        id="neuro",
        name="Neuroscience & Brain Circuits",
        subtitle="Nernst Batteries, Hodgkin-Huxley Spikes, NMDA LTP, Sensory Edges & Sleep Circuits",
        domain="Philosophy & Mind · Brain",
        description=(
            "Integrate 4-variable Hodgkin-Huxley action potentials (TTX block, hyperkalemia paralysis & myelin speed), "
            "trigger NMDA Mg²⁺ Hebbian LTP & benzo inhibition, test retinal lateral inhibition & lesion syndromes like Patient H.M."
        ),
        accent_color="#06b6d4",
        icon="brain-circuit",
        wing="lore",
        status="active",
        tags=["Hodgkin-Huxley", "NMDA & LTP", "TTX / Benzos", "Patient H.M. & EEG", "MCAT High-Yield"],
        highlights=[
            "Real 4-ODE Hodgkin-Huxley RK4 simulator with Nernst/GHK rest, TTX/TEA toxins & saltatory myelin",
            "Axon Hillock EPSP/IPSP Summation + NMDA Mg²⁺ Coincidence LTP & Neuropharmacology Bench",
            "Retinal On-Center Lateral Inhibition + 5 Brain Lesion Networks + N2/N3/REM Sleep EEG Explorer",
            "24 spaced-repetition cards + 6 Codex chapters + Clinical Case Studies & Pioneers Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_neuro_summary_metrics,
        export_snapshot_fn=export_neuro_snapshot,
        import_snapshot_fn=import_neuro_snapshot,
        reset_progress_fn=reset_neuro_progress,
        render_playbook_fn=render_neuro_playbook_html,
        router=neuro_router,
        seed_fn=seed_neuro_data,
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
        id="lawhist",
        name="World History, Law & Institutions",
        subtitle="Rule of Law, Constitutional Veto Checks, Voting Paradoxes, Coase Theorem & Institutions",
        domain="Society & Arts · Law & History",
        description=(
            "Compare Plurality spoilers, IRV center-squeeze & Condorcet cycles (Arrow's Impossibility), stress-test constitutional veto gates, "
            "prove Coase Theorem bargaining under transaction friction & model 100-year inclusive vs extractive growth."
        ),
        accent_color="#f43f5e",
        icon="gavel",
        wing="lore",
        status="active",
        tags=["Rule of Law", "Arrow & Condorcet", "Checks & Balances", "Coase Theorem", "Inclusive Growth"],
        highlights=[
            "Multi-System Voting & Arrow Paradox Lab (Plurality, IRV, Borda & Pairwise Condorcet)",
            "Constitutional Checks & Judicial Review Simulator across Presidential, Parliamentary & Autocratic Rules",
            "Coase Liability Bargaining Table + 100-Year Inclusive vs Extractive Institutional Trajectory",
            "24 spaced-repetition cards + 6 Codex chapters + Landmark Codes & Pioneers Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_lawhist_summary_metrics,
        export_snapshot_fn=export_lawhist_snapshot,
        import_snapshot_fn=import_lawhist_snapshot,
        reset_progress_fn=reset_lawhist_progress,
        render_playbook_fn=render_lawhist_playbook_html,
        router=lawhist_router,
        seed_fn=seed_lawhist_data,
    ),
    FactorySpec(
        id="lingart",
        name="Linguistics, Language & Visual Architecture",
        subtitle="IPA F1/F2 Vowels, Grimm's Consonant Shift, Syntax Parse Trees, Perspective & Arch Statics",
        domain="Society & Arts · Language & Form",
        description=(
            "Plot F1/F2 acoustic formants across the IPA Vowel Trapezoid, trace PIE→English Grimm's Law shifts, rewire hierarchical syntax ambiguity trees, "
            "& compare stone lintel tensile cracks against Pointed Gothic thrust and Golden Ratio perspective."
        ),
        accent_color="#2dd4bf",
        icon="languages",
        wing="lore",
        status="active",
        tags=["IPA Vowel Space", "Grimm's Law", "Syntax Trees", "Gothic Arch Thrust", "Perspective & φ"],
        highlights=[
            "Acoustic IPA Vowel Trapezoid (F1 × F2) + Grimm's Law PIE→Latin→English Cognate Tracker",
            "Hierarchical Constituency Parse Tree Studio resolving PP-Attachment & Chomsky's Syntactic Autonomy",
            "Arch vs Lintel Structural Statics Bench (wL²/8 vs H=wL²/8h) + 1-Point Linear Perspective & Color Harmonies",
            "24 spaced-repetition cards + 6 Codex chapters + Canons & Architectural Pioneers Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_lingart_summary_metrics,
        export_snapshot_fn=export_lingart_snapshot,
        import_snapshot_fn=import_lingart_snapshot,
        reset_progress_fn=reset_lingart_progress,
        render_playbook_fn=render_lingart_playbook_html,
        router=lingart_router,
        seed_fn=seed_lingart_data,
    ),
    FactorySpec(
        id="quantfin",
        name="Quantitative Finance & Accounting Mechanics",
        subtitle="3-Statement DCF Waterfall, Black-Scholes Option Greeks & Markowitz Efficient Frontier",
        domain="Applied Craft · Finance & Valuation",
        description=(
            "Link Income Statement, Balance Sheet & Free Cash Flow in a live DCF Valuation Engine, "
            "stress-test Black-Scholes option Delta/Gamma/Vega/Theta payoffs, and solve the Markowitz Sharpe-optimal frontier."
        ),
        accent_color="#10b981",
        icon="candlestick",
        wing="forge",
        status="active",
        tags=["3-Statement DCF", "WACC & Terminal Value", "Black-Scholes Greeks", "Markowitz Frontier", "Codex"],
        highlights=[
            "Live 5-year Revenue/EBITDA→UFCF→Enterprise Value & Equity Bridge Waterfall",
            "Interactive Black-Scholes European Option Payoff, Delta, Gamma, Theta & Vega Greeks",
            "Two-asset & risk-free Markowitz Capital Allocation Line + Maximum Sharpe Portfolio Solver",
            "24 spaced-repetition cards + 6 Codex chapters + Pioneers & Paradoxes Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_quantfin_summary_metrics,
        export_snapshot_fn=export_quantfin_snapshot,
        import_snapshot_fn=import_quantfin_snapshot,
        reset_progress_fn=reset_quantfin_progress,
        render_playbook_fn=render_quantfin_playbook_html,
        router=quantfin_router,
        seed_fn=seed_quantfin_data,
    ),
    FactorySpec(
        id="matfluid",
        name="Materials Science & Fluid/Aero Mechanics",
        subtitle="Stress-Strain Yield Curves, Bernoulli Lift/Drag Airfoils & Carnot/Otto Heat Engines",
        domain="Applied Craft · Materials & Aero",
        description=(
            "Pull tensile Stress-Strain curves across steel, aluminum, titanium, CFRP & elastomer up to necking and fracture, "
            "sweep angle-of-attack until airfoil stall, and trace Carnot/Otto/Brayton P-V engine efficiency loops."
        ),
        accent_color="#38bdf8",
        icon="wind",
        wing="forge",
        status="active",
        tags=["Stress-Strain", "Young's Modulus", "Reynolds & Stall", "Carnot/Otto P-V", "Codex"],
        highlights=[
            "Real-time Stress-Strain tensile testing with Elastic Modulus, Yield Strength & Toughness",
            "Aerodynamic Lift/Drag Polar & Angle-of-Attack Stall Inspector across Mach/Reynolds regimes",
            "Thermodynamic Otto, Diesel, Brayton & Carnot P-V cycle efficiency & work simulator",
            "24 spaced-repetition cards + 6 Codex chapters + Materials Specs & Paradoxes Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_matfluid_summary_metrics,
        export_snapshot_fn=export_matfluid_snapshot,
        import_snapshot_fn=import_matfluid_snapshot,
        reset_progress_fn=reset_matfluid_progress,
        render_playbook_fn=render_matfluid_playbook_html,
        router=matfluid_router,
        seed_fn=seed_matfluid_data,
    ),
    FactorySpec(
        id="distsys",
        name="Systems Design & Distributed Architecture",
        subtitle="Raft Leader Consensus, Consistent Hash Ring Rebalancing & Little's Law Backpressure",
        domain="Applied Craft · Distributed Systems",
        description=(
            "Inject network partitions and node failures into a 5-node Raft cluster to test quorum safety, "
            "measure consistent-hash ring key movement with virtual nodes, and tune Little's Law queue latency under bursts."
        ),
        accent_color="#a855f7",
        icon="server-cog",
        wing="forge",
        status="active",
        tags=["Raft Consensus", "Consistent Hashing", "Little's Law", "p99 Tail Latency", "Codex"],
        highlights=[
            "5-node Raft Election & Log Replication Simulator with split-brain partition safety checks",
            "Consistent Hash Ring Balancer comparing virtual-node variance vs naive modulo reshuffling",
            "Little's Law & Token-Bucket Backpressure Bench revealing p99 knee explosion & retries",
            "24 spaced-repetition cards + 6 Codex chapters + Systems Laws & Pioneers Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_distsys_summary_metrics,
        export_snapshot_fn=export_distsys_snapshot,
        import_snapshot_fn=import_distsys_snapshot,
        reset_progress_fn=reset_distsys_progress,
        render_playbook_fn=render_distsys_playbook_html,
        router=distsys_router,
        seed_fn=seed_distsys_data,
    ),
    FactorySpec(
        id="lsat",
        name="LSAT Mastery Studio",
        subtitle="120–180 Logical Reasoning Simulator, Comparative RC & Contrapositive / Negation Labs",
        domain="Law & Reasoning · LSAC Mission",
        description=(
            "Drill post-2024 5-choice Logical Reasoning & Comparative Reading Comprehension on a 120–180 scale, "
            "chain formal contrapositives, run the Necessary Assumption Negation Test, and jump directly to Logic/Law Lore foundations."
        ),
        accent_color="#e11d48",
        icon="book-check",
        wing="missions",
        status="active",
        tags=["120–180 Scale", "Conditional Chains", "Negation Test", "Comparative RC", "24 SM-2 Cards"],
        highlights=[
            "18 high-rigor A–E Logical Reasoning & Reading Comprehension drills with strikethrough elimination",
            "Interactive Contrapositive Chain & Necessary Assumption Negation-Test logic workbench",
            "2 highlightable Comparative Jurisprudence & Causal Evidence RC passages",
            "24 SM-2 flashcards + 4-chapter Strategy Codex + Socratic LSAT Coach + Lore remediation",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_lsat_summary_metrics,
        export_snapshot_fn=export_lsat_snapshot,
        import_snapshot_fn=import_lsat_snapshot,
        reset_progress_fn=reset_lsat_progress,
        render_playbook_fn=render_lsat_playbook_html,
        router=lsat_router,
        seed_fn=seed_lsat_data,
    ),
    FactorySpec(
        id="finlit",
        name="Financial Literacy, Markets & Equity Analysis",
        subtitle="Multi-Factor Quality/Value Screening, OHLCV & SEC Form 4 Filings, Risk Sizing & Fee Drag",
        domain="Society & Arts · Markets & Literacy",
        description=(
            "Build practical market fluency from first principles: separate durable ROIC Compounders from Value Traps, "
            "confirm breakouts with volume & open-market Form 4 cluster buys vs 10b5-1 noise, and tame -50% drawdowns with position sizing."
        ),
        accent_color="#22c55e",
        icon="wallet",
        wing="lore",
        status="active",
        tags=["Multi-Factor", "Value Traps", "OHLCV & S/R", "SEC Form 4", "Position Sizing"],
        highlights=[
            "Multi-Factor Value, Quality (ROIC+FCF), Momentum & Leverage Screener with Value-Trap Alerts",
            "OHLCV Breakout/Capitulation Tape + SEC Form 4 Cluster Buy vs 10b5-1 & SBC Dilution Lab",
            "Stop-Based Position Sizing, Multi-Tranche Scaling, Drawdown Asymmetry & 30-Yr Fee Drag Simulator",
            "24 spaced-repetition cards + 6 Codex chapters + Investing Pioneers & Paradoxes Atlas",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_finlit_summary_metrics,
        export_snapshot_fn=export_finlit_snapshot,
        import_snapshot_fn=import_finlit_snapshot,
        reset_progress_fn=reset_finlit_progress,
        render_playbook_fn=render_finlit_playbook_html,
        router=finlit_router,
        seed_fn=seed_finlit_data,
    ),
    FactorySpec(
        id="scoop",
        name="Scoop Publishing Studio",
        subtitle="Turn Inkwell Essays & Stories into Newspapers, Magazines & Newsletters",
        domain="Publishing · Editorial Desk",
        description=(
            "Compose print-ready Broadsheet Newspapers, Editorial Magazines, and Clean Newsletters from Inkwell student essays "
            "or external stories—complete with selectable paper stock, Gemini editorial illustrations, AI Managing Editor polish, and standalone HTML/PDF/Markdown export."
        ),
        accent_color="#f59e0b",
        icon="newspaper",
        wing="press",
        status="active",
        tags=["Broadsheet", "Magazine", "Newsletter", "Inkwell Bridge", "Print & HTML"],
        highlights=[
            "One-click essay import directly from Inkwell + Markdown/Text upload & original story composer",
            "3 live layouts (Broadsheet Newspaper, Editorial Magazine, Newsletter) × 3 paper stocks (Newsprint, Cream, Dark)",
            "Photo uploads + on-demand Gemini Nano Banana 2.1 editorial illustrations + AI Managing Editor headline & copy-edit polish",
            "1-click Print / Save PDF, self-contained offline HTML edition export & Newsletter Markdown digest",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_scoop_summary_metrics,
        export_snapshot_fn=export_scoop_snapshot,
        import_snapshot_fn=import_scoop_snapshot,
        reset_progress_fn=reset_scoop_progress,
        render_playbook_fn=render_scoop_playbook_html,
        router=scoop_router,
        seed_fn=seed_scoop_data,
    ),
    FactorySpec(
        id="systhink",
        name="Systems Thinking & Mental Models",
        subtitle="Stocks & Delays, Causal Loop Builder, 12 Leverage Points & 2nd/3rd-Order Ripples",
        domain="Core Ideas · Systems & Strategy",
        description=(
            "Master complex feedback loops from first principles: expose delay-driven bullwhip oscillations, "
            "diagnose Shifting the Burden & Commons traps or build custom R/B loops, climb Meadows' 12 Leverage Points, and trace 2nd/3rd-order ripples."
        ),
        accent_color="#14b8a6",
        icon="workflow",
        wing="lore",
        status="active",
        tags=["Stocks & Delays", "Causal Loops", "Meadows 12 Levers", "2nd/3rd-Order", "Weaving Lattice"],
        highlights=[
            "Stocks, Flows & Delay Bullwhip Simulator across Supply Chains, Tech Debt, Sleep & Fisheries",
            "Causal Loop & Archetype Lab + interactive Custom R/B Loop Builder",
            "Donella Meadows' 12 Leverage Points Arena contrasting #12 parameters vs #6 info & #3 goals",
            "Second/Third-Order Ripple Mapper with Chesterton's Fence audit & 1-click Decision Forge / Feynman handoffs",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_systhink_summary_metrics,
        export_snapshot_fn=export_systhink_snapshot,
        import_snapshot_fn=import_systhink_snapshot,
        reset_progress_fn=reset_systhink_progress,
        render_playbook_fn=render_systhink_playbook_html,
        router=systhink_router,
        seed_fn=seed_systhink_data,
    ),
    FactorySpec(
        id="socpub",
        name="Sociology, Behavior & Public Health",
        subtitle="Biostatistics, Epidemiology, Social Determinants, Development & Clinical Psych",
        domain="Society, Health & Clinical Evidence",
        description=(
            "Pre-Med & clinical evidence studio uniting diagnostic Bayes paradoxes (Sensitivity, Specificity, PPV/NPV, OR/RR, NNT), "
            "RCT vs Case-Control epidemiology & Kaplan-Meier survival curves, sociological health paradigms, SDOH equity levers, lifespan development & DSM-5 clinical cases."
        ),
        accent_color="#06b6d4",
        icon="heart-pulse",
        wing="lore",
        status="active",
        tags=["Biostats & PPV", "Epi & KM Survival", "Sociology Lenses", "SDOH Equity", "DSM-5 & Dev Psych"],
        highlights=[
            "Diagnostic 2×2 & Prevalence Paradox Lab with live PPV-vs-prevalence, ROC curve & OR/RR/NNT calculator",
            "Epidemiology & Kaplan-Meier Lab contrasting RCT, Cohort & Case-Control under confounding and lead-time bias",
            "Sociological Lens & SDOH Intervention Lab (Functionalism, Conflict, Symbolic, Constructionism + equity levers)",
            "Interactive Piaget/Erikson/Kohlberg/DSM-5 clinical case matcher, 24 SM-2 cards & bidirectional MCAT PSBB links",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_socpub_summary_metrics,
        export_snapshot_fn=export_socpub_snapshot,
        import_snapshot_fn=import_socpub_snapshot,
        reset_progress_fn=reset_socpub_progress,
        render_playbook_fn=render_socpub_playbook_html,
        router=socpub_router,
        seed_fn=seed_socpub_data,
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
        id="chemqual",
        name="Chem PhD Quals & Oral Defense",
        subtitle="4-Division Written Quals, 2nd-Year Oral Committee Arena, Chalk-Talks & JACS/GRFP Link",
        domain="Chem PhD · Qualifying Mission",
        description=(
            "Target-driven Doctoral Qualifying Exam Mission Studio uniting a 4-division ACS/PhD exam simulator "
            "(Organic/PhysOrg, P-Chem/Quantum, Inorganic/Catalysis, Analytical/2D NMR), an interactive 2nd-Year Oral Committee Defense "
            "evaluator with adversarial professor follow-ups, rapid 60-second chalk-talk drills, and 24 high-yield qual cards."
        ),
        accent_color="#f97316",
        icon="flask",
        wing="missions",
        status="active",
        tags=["4-Div Quals", "Oral Committee", "Chalk Talks", "Readiness Sync", "24 Qual Cards"],
        highlights=[
            "Pick-Your-Track & Broad ACS Qual Exam Simulator across Div I–IV with direct Lore deep-links",
            "2nd-Year Oral Committee Defense Arena scoring experimental controls & thermodynamic defense + AI Pushback",
            "8 Rapid Chalk-Talk Drills covering Woodward-Hoffmann, Franck-Condon, Vaska 16e- & Randles-Sevcik",
            "Integrated PhD Readiness Tracker aggregating Lore SM-2 mastery alongside 24 Qualifying Cards & Playbook",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_chemqual_summary_metrics,
        export_snapshot_fn=export_chemqual_snapshot,
        import_snapshot_fn=import_chemqual_snapshot,
        reset_progress_fn=reset_chemqual_progress,
        render_playbook_fn=render_chemqual_playbook_html,
        router=chemqual_router,
        seed_fn=seed_chemqual_data,
    ),
]

FACTORIES_BY_ID: dict[str, FactorySpec] = {f.id: f for f in REGISTERED_FACTORIES}
ACTIVE_FACTORIES: list[FactorySpec] = [f for f in REGISTERED_FACTORIES if f.status == "active"]
