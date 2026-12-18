"""Lore Mind, Philosophy, Society & Arts factories."""

from __future__ import annotations

from app.core.spec import FactorySpec
from app.factories.cogpsych.playbook import render_cogpsych_playbook_html
from app.factories.cogpsych.router import (
    export_cogpsych_snapshot,
    get_cogpsych_summary_metrics,
    import_cogpsych_snapshot,
    reset_cogpsych_progress,
    router as cogpsych_router,
    seed_cogpsych_data,
)
from app.factories.design.playbook import render_design_playbook_html
from app.factories.design.router import (
    export_design_snapshot,
    get_design_summary_metrics,
    import_design_snapshot,
    reset_design_progress,
    router as design_router,
    seed_design_data,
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
from app.factories.finlit.playbook import render_finlit_playbook_html
from app.factories.finlit.router import (
    export_finlit_snapshot,
    get_finlit_summary_metrics,
    import_finlit_snapshot,
    reset_finlit_progress,
    router as finlit_router,
    seed_finlit_data,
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
from app.factories.logic.playbook import render_logic_playbook_html
from app.factories.logic.router import (
    export_logic_snapshot,
    get_logic_summary_metrics,
    import_logic_snapshot,
    reset_logic_progress,
    router as logic_router,
    seed_logic_data,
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
from app.factories.neuro.playbook import render_neuro_playbook_html
from app.factories.neuro.router import (
    export_neuro_snapshot,
    get_neuro_summary_metrics,
    import_neuro_snapshot,
    reset_neuro_progress,
    router as neuro_router,
    seed_neuro_data,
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
from app.factories.religion.playbook import render_religion_playbook_html
from app.factories.religion.router import (
    export_religion_snapshot,
    get_religion_summary_metrics,
    import_religion_snapshot,
    reset_religion_progress,
    router as religion_router,
    seed_religion_data,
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
from app.factories.systhink.playbook import render_systhink_playbook_html
from app.factories.systhink.router import (
    export_systhink_snapshot,
    get_systhink_summary_metrics,
    import_systhink_snapshot,
    reset_systhink_progress,
    router as systhink_router,
    seed_systhink_data,
)

LORE_HUMANITIES_FACTORIES: list[FactorySpec] = [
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
        id="design",
        name="Visual Design, Typography & Color Science",
        subtitle="OKLCH vs. HSL Perceptual Luminance & WCAG Contrast, Modular Typographic Grids, Gestalt Grouping & Thin-Lens Camera Optics",
        domain="Society & Arts · Visual Design & Optics",
        description=(
            "Connect human visual perception directly to craft & optical engineering: expose the HSL yellow-vs-blue luminance trap cleanly using Oklab/OKLCH, "
            "tune modular typographic scales and Bringhurst reading measures, test Gestalt whitespace pop-out ratios & compute razor-thin 85mm f/1.4 bokeh vs 24mm hyperfocal DoF."
        ),
        accent_color="#f472b6",
        icon="palette",
        wing="lore",
        status="active",
        tags=["OKLCH & WCAG", "Type Scale & Grid", "Gestalt Pop-Out", "Camera DoF Optics", "Optical Overshoot"],
        highlights=[
            "OKLCH vs. HSL Luminance Sweep & Dark/Light WCAG 2.1 AAA Contrast Checker",
            "Modular Type Scale, 8px Baseline Rhythm & Bringhurst 45–75 ch Measure Lab",
            "Gestalt Proximity, Common Region & Pre-Attentive Accent Pop-Out Simulator",
            "Thin-Lens Camera Optics, Entrance Pupil Bokeh & Hyperfocal Distance Calculator",
        ],
        has_playbook=True,
        has_portable=True,
        summary_metrics_fn=get_design_summary_metrics,
        export_snapshot_fn=export_design_snapshot,
        import_snapshot_fn=import_design_snapshot,
        reset_progress_fn=reset_design_progress,
        render_playbook_fn=render_design_playbook_html,
        router=design_router,
        seed_fn=seed_design_data,
    ),
]
