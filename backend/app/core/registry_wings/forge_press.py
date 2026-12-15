"""Forge (Tools & Craft) & Press (Writing & Publishing) factories."""

from __future__ import annotations

from app.core.spec import FactorySpec
from app.factories.culinary.playbook import render_culinary_playbook_html
from app.factories.culinary.router import (
    export_culinary_snapshot,
    get_culinary_summary_metrics,
    import_culinary_snapshot,
    reset_culinary_progress,
    router as culinary_router,
    seed_culinary_data,
)
from app.factories.decision.playbook import build_decision_playbook_html
from app.factories.decision.router import router as decision_router
from app.factories.decision.service import (
    export_decision_snapshot,
    get_decision_summary_metrics,
    seed_decision_data,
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
from app.factories.feynman.service import (
    export_feynman_snapshot,
    get_feynman_summary_metrics,
    seed_feynman_data,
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
from app.factories.inkwell.playbook import render_inkwell_playbook_html
from app.factories.inkwell.router import (
    export_inkwell_snapshot,
    get_inkwell_summary_metrics,
    import_inkwell_snapshot,
    reset_inkwell_progress,
    router as inkwell_router,
    seed_inkwell_data,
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
from app.factories.mathlab.playbook import build_mathlab_playbook_html
from app.factories.mathlab.router import router as mathlab_router
from app.factories.mathlab.service import (
    export_mathlab_snapshot,
    get_mathlab_summary_metrics,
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

FORGE_PRESS_FACTORIES: list[FactorySpec] = [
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
]
