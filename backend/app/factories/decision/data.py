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
