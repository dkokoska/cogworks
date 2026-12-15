"""Missions (Deep Dives & Exams) factories."""

from __future__ import annotations

from app.core.spec import FactorySpec
from app.factories.chemqual.playbook import render_chemqual_playbook_html
from app.factories.chemqual.router import (
    export_chemqual_snapshot,
    get_chemqual_summary_metrics,
    import_chemqual_snapshot,
    reset_chemqual_progress,
    router as chemqual_router,
    seed_chemqual_data,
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
from app.factories.mcat.playbook import build_mcat_playbook_html
from app.factories.mcat.router import (
    export_mcat_snapshot,
    get_mcat_summary_metrics,
    import_mcat_snapshot,
    reset_mcat_progress,
    router as mcat_router,
    seed_mcat_data,
)

MISSION_FACTORIES: list[FactorySpec] = [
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
