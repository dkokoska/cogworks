"""Personas, curated teach-back concept prompts, and starter example for Feynman Teach-Back Studio."""

from __future__ import annotations

from typing import Any

AUDIENCE_PERSONAS: list[dict[str, str]] = [
    {
        "id": "curious_kid",
        "label": "Curious 12-Year-Old",
        "tagline": "Asks 'wait, why?' whenever jargon or hand-waving hides the real mechanism",
        "voice": "Warm, direct, allergic to undefined buzzwords—wants everyday mental pictures.",
        "accent": "#10b981",
    },
    {
        "id": "skeptical_engineer",
        "label": "Skeptical Engineer",
        "tagline": "Tests edge cases, scaling bottlenecks, boundary conditions & failure modes",
        "voice": "Pragmatic, quantitative, asks where your analogy breaks under stress.",
        "accent": "#38bdf8",
    },
    {
        "id": "socratic_peer",
        "label": "Socratic Peer",
        "tagline": "Pushes on hidden assumptions, counterexamples & missing causal links",
        "voice": "Curious study partner looking for logical bridges and 'how do we know that?'",
        "accent": "#a855f7",
    },
    {
        "id": "executive",
        "label": "Executive Decision-Maker",
        "tagline": "Cuts straight to trade-offs, incentives & the crisp 'so what?' in 60 seconds",
        "voice": "Time-boxed, outcome-focused, asks what changes if this concept is true vs false.",
        "accent": "#f59e0b",
    },
]

CONCEPT_PROMPTS: list[dict[str, str]] = [
    {"id": "gd-canyon", "concept_title": "Why Gradient Descent Zig-Zags in Steep Canyons", "factory_id": "ml", "tab": "opt-lab", "domain": "AI Stack", "nudge": "Explain condition numbers and momentum without leaning on matrix formulas alone."},
    {"id": "attn-qkv", "concept_title": "How Self-Attention Lets Tokens Look Up Context (Q, K, V)", "factory_id": "llm", "tab": "attn-lab", "domain": "AI Stack", "nudge": "Use a library or search analogy—why separate Query from Key instead of one vector?"},
    {"id": "hybrid-rag", "concept_title": "Why Hybrid Search Beats Pure Vector Embeddings on Error Codes", "factory_id": "agents", "tab": "rag-lab", "domain": "AI Stack", "nudge": "Contrast fuzzy semantic similarity with exact lexical matching and Reciprocal Rank Fusion."},
    {"id": "tunneling-wave", "concept_title": "How Quantum Tunneling Lets Particles Slip Through Solid Barriers", "factory_id": "quantum", "tab": "wave-lab", "domain": "Physics & Cyber", "nudge": "Show why wave amplitudes decay exponentially instead of dropping to zero at the wall."},
    {"id": "tls-fs", "concept_title": "Why Ephemeral Diffie–Hellman Gives TLS 1.3 Forward Secrecy", "factory_id": "cyber", "tab": "crypto-lab", "domain": "Physics & Cyber", "nudge": "Walk through what happens years later if a server's long-term private key leaks."},
    {"id": "carnot-ceil", "concept_title": "Why No Heat Engine Can Reach 100% Efficiency (Carnot Limit)", "factory_id": "physics", "tab": "thermo-lab", "domain": "Physics & Thermo", "nudge": "Explain why dumping waste heat to a cold sink is mandatory to reset the cycle."},
    {"id": "deriv-lim", "concept_title": "How a Secant Slope Shrinks Into an Instantaneous Tangent", "factory_id": "calculus", "tab": "slope-lab", "domain": "Foundations", "nudge": "Connect average trip speed vs speedometer reading without saying 'divide by zero'."},
    {"id": "eigen-dir", "concept_title": "What an Eigenvector Actually Is (Without Detailing Characteristic Polynomials)", "factory_id": "linalg", "tab": "matrix-lab", "domain": "Foundations", "nudge": "Describe lines that stay pointing the exact same direction when space stretches or shears."},
    {"id": "bayes-base", "concept_title": "Why a 99% Accurate Test Still Swamps Rare Diseases With False Alarms", "factory_id": "probstats", "tab": "bayes-lab", "domain": "Foundations", "nudge": "Walk through 1,000 real people instead of abstract percentages."},
    {"id": "tcp-aimd", "concept_title": "How TCP Sawtooth Slowdown Keeps the Internet From Collapsing", "factory_id": "networking", "tab": "handshake-lab", "domain": "Foundations", "nudge": "Compare additive probe (+1) vs multiplicative backoff (/2) when packets drop."},
    {"id": "cache-line", "concept_title": "Why Struct-of-Arrays Runs Circles Around Pointer Chasing in CPU Cache", "factory_id": "systems", "tab": "cache-lab", "domain": "Foundations", "nudge": "Picture 64-byte grocery boxes loaded from slow RAM into fast L1 counter space."},
    {"id": "bigo-memo", "concept_title": "How Memoization Collapses Exponential Trees Into Linear Loops", "factory_id": "algorithms", "tab": "bigo-lab", "domain": "Foundations", "nudge": "Explain why overlapping subproblems waste time and how a lookup table fixes it."},
    {"id": "sn2-backside", "concept_title": "Why SN2 Reactions Always Flip Stereochemistry Like an Umbrella", "factory_id": "orgo", "tab": "codex", "domain": "Chem & Bio", "nudge": "Connect orbital antibonding backside attack to steric hindrance in tertiary carbons."},
    {"id": "vsepr-bend", "concept_title": "Why CO₂ Is Nonpolar While Water (H₂O) Has Strong Dipoles", "factory_id": "genchem", "tab": "codex", "domain": "Chem & Bio", "nudge": "Contrast straight 180° tug-of-war cancellation against bent 104.5° lone-pair push."},
    {"id": "comp-inhib", "concept_title": "Competitive vs. Non-Competitive Enzyme Inhibition at Saturating Substrate", "factory_id": "biochem", "tab": "codex", "domain": "Chem & Bio", "nudge": "Explain why flooding the enzyme rescues Vmax against a competitor but never against an allosteric blocker."},
    {"id": "atp-turbine", "concept_title": "How Mitochondria Turn an Oxygen Breath Into a Proton Turbine", "factory_id": "cellbio", "tab": "codex", "domain": "Chem & Bio", "nudge": "Describe oxygen pulling electrons at the end of the chain to pump protons up a dam."},
    {"id": "goodhart-law", "concept_title": "Why Optimizing a Proxy Metric Breaks the Real Goal (Goodhart's Law)", "factory_id": "economics", "tab": "gametheory-lab", "domain": "Core Ideas", "nudge": "Give a crisp incentive example from schools, software, or markets."},
    {"id": "collider-dag", "concept_title": "How Conditioning on a Collider Creates Fake Correlations (Causal DAGs)", "factory_id": "logic", "tab": "causal-lab", "domain": "Core Ideas", "nudge": "Use the classic Hollywood fame vs acting-skill collider or admit-status example."},
]

STARTER_FEYNMAN_SESSION: dict[str, Any] = {
    "slug": "gradient-descent-canyon-kid",
    "concept_title": "Why Gradient Descent Zig-Zags in Steep Canyons",
    "source_factory_id": "ml",
    "audience_persona": "curious_kid",
    "user_explanation": (
        "Imagine walking downhill in thick fog along a narrow canyon. The valley floor slopes gently forward toward the camp, "
        "but the left and right canyon walls are super steep. Because you only step straight opposite the steepest slope under your boots, "
        "your step basically hits the steep side wall, shoots you across to the opposite wall, and obviously wastes energy zig-zagging "
        "instead of rolling steadily down the canyon riverbed. Momentum helps because it smooths out the side-to-side bounces."
    ),
    "revision_count": 1,
    "model_used": "feynman-curated-seed",
    "is_builtin": True,
    "audit": {
        "clarity_summary": (
            "Strong physical analogy—the foggy steep-walled canyon paints the geometry immediately. "
            "Two spots lean on 'basically' / 'obviously' instead of showing WHY a large step overshoots the opposite wall, "
            "and 'Momentum' can be grounded in a rolling heavy object."
        ),
        "what_landed": [
            "The foggy canyon contrast immediately separates steep cross-walls from the shallow forward valley without needing eigenvalues.",
            "Pinpointing local slope under your boots clearly explains why an optimizer lacks a bird's-eye view of the riverbed.",
        ],
        "hand_waving": [
            {
                "phrase": "your step basically hits the steep side wall",
                "issue": "'basically' skips the link between wall steepness and fixed step size (learning rate).",
                "probe": "If you took tiny 1-inch steps, would you still slam into the opposite wall—or why does step size matter?",
            },
            {
                "phrase": "obviously wastes energy zig-zagging",
                "issue": "'obviously' asks the listener to take the overshoot on faith.",
                "probe": "Wait—if the slope points into the canyon bottom, why didn't I just stop at the bottom of the V instead of flying up the other side?",
            },
        ],
        "hidden_assumptions": [
            "Assumes step size is fixed (or too large relative to the steep wall curvature) rather than scaled per-axis.",
            "Mentions Momentum as a fix without explaining why opposite left/right pushes cancel while consistent forward pushes add up.",
        ],
        "follow_up_questions": [
            "Why doesn't the walker just stop in the middle of the riverbed—what actually makes them overshoot onto the opposite wall?",
            "Why would turning up the step size help reach camp faster along the flat riverbed, yet make the wall bouncing explode?",
            "In plain words, what does Momentum remember from the last few steps that cancels the wall bounces?",
        ],
        "lore_jumps": [
            {
                "factory_id": "ml",
                "tab": "opt-lab",
                "title": "ML & Deep Learning · Optimizer Landscape Lab",
                "reason": "Test Vanilla SGD zig-zag vs Momentum & AdamW directly on L(x,y) = 0.05 x^2 + 5 y^2.",
            },
            {
                "factory_id": "calculus",
                "tab": "gradient-lab",
                "title": "Visual Calculus · 2D Gradient Hill Lab",
                "reason": "Inspect gradient vectors perpendicular to contour lines.",
            },
        ],
        "next_challenge": "Add 2 sentences explaining overshoot via step size * steep slope, and picture Momentum as a heavy bowling ball!",
    },
}
