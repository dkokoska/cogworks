"""Starter built-in case for Decision & Argument Forge."""

from __future__ import annotations

from typing import Any

STARTER_DECISION_CASE: dict[str, Any] = {
    "slug": "structured-gap-year-before-college",
    "title": "Structured Gap Year vs. Direct Fall Enrollment",
    "case_type": "decision",
    "context_text": (
        "A high-school senior accepted to a strong engineering program is debating whether to defer admission "
        "for a 9-month structured fellowship (apprenticeship + independent project + family travel) or start "
        "college immediately this fall while momentum with AP math/physics is fresh."
    ),
    "proposed_action": "Request a 1-year deferred admission only after locking written scholarship carry-over.",
    "is_builtin": True,
    "steelman": {
        "for_case": (
            "Taking a structured gap year compounds maturity, real-world curiosity, and intrinsic motivation before "
            "entering four years of graded coursework. Students with concrete work/project experience show sharper "
            "class participation, higher clarity on their major (saving costly sophomore pivots), and lower burnout."
        ),
        "against_case": (
            "Technical math & physics fluency decays over 12 months away from problem sets without strict discipline, "
            "delaying graduation and early internship pipelines by a full year. Financial aid or specific cohort seats "
            "can also complicate if deferral rules aren't confirmed in writing upfront."
        ),
        "crux": (
            "The real crux isn't 'gap year good vs. bad'—it's whether the 9 months have clear weekly structure, "
            "a technical math keep-warm cadence (e.g. CogWorks Calculus/Linear Algebra), and zero scholarship penalty."
        ),
    },
    "biases": [
        {
            "name": "Status Quo / Social Proof Bias",
            "severity": "medium",
            "evidence": "Feeling rushed because '95% of classmates enroll straight away' rather than optimizing personal readiness.",
            "lore_factory_id": "cogpsych",
            "lore_tab": "bias-lab",
            "lore_title": "Cognitive Bias Arena (CogPsych)",
        },
        {
            "name": "Planning Fallacy on Unstructured Time",
            "severity": "high",
            "evidence": "Assuming ambitious self-study projects happen automatically without concrete external milestones.",
            "lore_factory_id": "cogpsych",
            "lore_tab": "forgetting-lab",
            "lore_title": "Habit & Memory Spacing (CogPsych)",
        },
        {
            "name": "Sunk Opportunity Cost Neglect",
            "severity": "medium",
            "evidence": "Comparing fellowship stipend only against tuition without pricing 1 year of delayed career earnings vs saved major-switch cost.",
            "lore_factory_id": "economics",
            "lore_tab": "market-lab",
            "lore_title": "Opportunity Cost & Trade-offs (Economics)",
        },
        {
            "name": "False Dichotomy Framing",
            "severity": "low",
            "evidence": "Treating 'total break from math' and 'burnout full-time load' as the only two paths.",
            "lore_factory_id": "logic",
            "lore_tab": "truth-lab",
            "lore_title": "Formal Logic & Framing (Logic)",
        },
    ],
    "premortem": [
        {
            "failure_mode": "Drift & Lost Momentum by Month 4",
            "probability_pct": 35,
            "impact": "High",
            "mitigation": "Lock a 3-milestone apprenticeship / portfolio commitment and 4 hr/wk math keep-warm block before deferring.",
        },
        {
            "failure_mode": "Scholarship or Housing Deferral Snag",
            "probability_pct": 15,
            "impact": "High",
            "mitigation": "Get written Registrar + Financial Aid confirmation carrying over merit grants prior to May 1 deposit.",
        },
        {
            "failure_mode": "Peer Cohort Disconnect",
            "probability_pct": 25,
            "impact": "Low",
            "mitigation": "Join admitted-student summer/fall clubs and pre-orient with the incoming class.",
        },
    ],
    "base_rate": {
        "reference_class": "Admitted STEM students taking a structured, mentor-backed deferral (vs unstructured gap year)",
        "prior_pct": 58,
        "evidence_lr": 1.75,
        "notes": "Outside view shows ~85%+ matriculation completion when deferral is pre-approved with a written project plan.",
    },
    "verdict": (
        "Conditional Green Light (Two-Way Door until Deferral Signed): Obtain written merit-aid carry-over + "
        "commit to a structured fellowship calendar; otherwise enroll this fall."
    ),
    "confidence_pct": 74,
    "model_used": "curated-forge",
}


STARTER_THINKING_PIPELINE: dict[str, Any] = {
    "slug": "strangler-fig-vs-full-rewrite",
    "title": "Core Platform Rewrite vs. Strangler-Fig Incremental Migration",
    "problem_statement": (
        "Our core monolith slows new feature delivery and suffers periodic deploy regressions. Leadership is weighing a "
        "6-month ground-up rewrite in parallel vs. carving seams incrementally using the Strangler-Fig pattern while "
        "continuing to ship customer requests."
    ),
    "proposed_action": "Adopt an 8-week Strangler-Fig pilot on the billing seam with strict rollback gates.",
    "domain": "systems",
    "is_builtin": True,
    "current_step": 4,
    "status": "completed",
    "lens1_systems": {
        "stocks": "Engineering capacity, production bug backlog, and customer trust (slow-moving stock).",
        "delays": "12-to-24-week lag between architectural choices and real production incident feedback.",
        "archetype": "Shifting the Burden + Worse Before Better",
        "leverage_point": "#5 Rules & #6 Information Flows: shadow-traffic parity metrics + strict WIP cap on parallel rewrites.",
        "ripples_1st": "Freeze net-new monolith modules on the billing domain while shipping the first strangler API slice.",
        "ripples_2nd": "Feature teams split attention less; edge-case parity bugs surface early under shadow traffic instead of cutover night.",
        "ripples_3rd": "If the billing seam stays clean for 2 quarters, subsequent seams compound velocity without risking the whole company.",
        "notes": "Watch dual-write sync bugs during transition; sunset old endpoints automatically once 30d zero-diff holds.",
    },
    "lens2_biases": {
        "biases": [
            "Greenfield Optimism / Planning Fallacy (new system looks clean because edge cases haven't been re-discovered yet)",
            "Sunk Cost vs. Shiny Object Bias (underpricing 5 years of battle-tested production bug fixes already encoded in the monolith)",
        ],
        "causal_check": "Does the monolith bottleneck come from code coupling or unclear ownership & missing CI telemetry?",
        "falsifier": "If two consecutive 4-week strangler seams miss latency or parity SLOs, pause extraction and fix shared data schemas first.",
        "notes": "Distinguish genuine architectural friction from deployment-pipeline friction (which can be fixed in 2 weeks).",
    },
    "lens3_steelman": {
        "for_case": "Incremental Strangler-Fig preserves compounding revenue, tests assumptions weekly against live traffic, and stays reversible.",
        "against_case": "A half-migrated hybrid can briefly carry two deployment pipelines and dual-schema complexity if seams aren't bounded.",
        "crux": "Can we carve one clean seam behind an idempotent API contract within 6–8 weeks without doubling ops load?",
        "premortem": "Failure mode: teams keep hacking the old monolith alongside the rewrite, turning a 6-month project into an 18-month freeze.",
        "verdict": "Go with bounded Strangler-Fig Seam #1 (Two-Way Door); review parity telemetry at Week 6 before scheduling Seam #2.",
        "notes": "Require explicit deprecation date for every legacy endpoint replaced.",
    },
    "lens4_feynman": {
        "plain_summary": (
            "Rewriting a live plane mid-flight fails because the old code hides hundreds of quiet fixes for weird edge cases. "
            "Instead, build one clean modern engine bay beside the old one, send copies of real traffic there first to verify "
            "it matches, flip the switch on one slice, and repeat."
        ),
        "analogy": "Replacing a busy city bridge lane-by-lane with live sensor checks instead of demolishing the whole crossing first.",
        "jargon_stripped": "Removed 'micro-kernel paradigm shift'; stated exact seam boundary, shadow traffic parity, and Week-6 gate.",
        "action_checklist": [
            "Publish the 1-page interface contract for Seam #1 (Billing) by Friday",
            "Run 14 days of shadow-traffic diff logging with automated parity alerts",
            "Hold Week-6 Go/No-Go gate review before extracting Seam #2",
        ],
        "notes": "Ready to circulate to engineering leads and executive sponsors.",
    },
    "model_used": "curated-pipeline",
}
