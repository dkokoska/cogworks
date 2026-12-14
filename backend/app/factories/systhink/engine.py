"""Deterministic simulation engines and optional on-demand AI ripple enrichment for systhink."""

from __future__ import annotations

import json
import re
from typing import Any, Optional

from sqlalchemy.orm import Session

from app.core.ai_engine import AiUnavailableError, generate_text

STOCK_PRESETS: dict[str, dict[str, Any]] = {
    "supply_bullwhip": {
        "title": "Retail Supply Chain Bullwhip",
        "unit_label": "Units in Warehouse",
        "target_stock": 100.0,
        "inflow_rate": 12.0,
        "outflow_rate": 10.0,
        "delay_steps": 4,
        "feedback_gain": 0.45,
        "shock_label": "+35% sudden retail order surge",
    },
    "tech_debt": {
        "title": "Engineering Velocity vs. Tech Debt Backlog",
        "unit_label": "Open Debt Tickets",
        "target_stock": 100.0,
        "inflow_rate": 11.0,
        "outflow_rate": 10.0,
        "delay_steps": 5,
        "feedback_gain": 0.4,
        "shock_label": "Emergency feature push adds hidden defects",
    },
    "sleep_burnout": {
        "title": "Cognitive Recovery Reserve & Burnout Loop",
        "unit_label": "Recovery Reserve",
        "target_stock": 100.0,
        "inflow_rate": 10.0,
        "outflow_rate": 10.0,
        "delay_steps": 3,
        "feedback_gain": 0.5,
        "shock_label": "3-week crunch drains recovery faster than perceived",
    },
    "fishery_commons": {
        "title": "Coastal Fishery Biomass & Fleet Capacity",
        "unit_label": "Metric Tons Biomass",
        "target_stock": 100.0,
        "inflow_rate": 12.0,
        "outflow_rate": 11.0,
        "delay_steps": 4,
        "feedback_gain": 0.42,
        "shock_label": "New sonar gear lifts catch efficiency +35%",
    },
}


def simulate_stocks_flows(
    preset: str = "supply_bullwhip",
    inflow_rate: float = 12.0,
    outflow_rate: float = 10.0,
    delay_steps: int = 3,
    feedback_gain: float = 0.45,
    shock_step: int = 8,
    steps: int = 36,
) -> dict[str, Any]:
    """Simulate a stock-and-flow system with delayed feedback perception and a step demand/drain shock."""
    meta = STOCK_PRESETS.get(preset, STOCK_PRESETS["supply_bullwhip"])
    target = float(meta["target_stock"])
    delay = max(0, min(12, int(delay_steps)))
    gain = max(0.05, min(1.2, float(feedback_gain)))
    base_in = max(0.0, min(50.0, float(inflow_rate)))
    base_out = max(0.0, min(50.0, float(outflow_rate)))
    shock_t = max(2, min(steps - 4, int(shock_step)))
    n_steps = max(12, min(60, int(steps)))

    stock = target
    history: list[float] = [stock] * max(1, delay + 1)
    points: list[dict[str, float]] = []

    for t in range(n_steps):
        perceived = history[-delay - 1] if delay > 0 else stock
        correction = gain * (target - perceived)
        # Apply gentle net flow bias + feedback correction around equilibrium
        eff_in = max(0.0, min(target * 1.5, base_in + correction))
        eff_out = max(0.0, base_out + (0.35 * base_out if t >= shock_t else 0.0))

        points.append(
            {
                "step": t,
                "stock": round(stock, 2),
                "inflow": round(eff_in, 2),
                "outflow": round(eff_out, 2),
                "perceived_stock": round(perceived, 2),
            }
        )
        stock = max(0.0, stock + eff_in - eff_out)
        history.append(stock)

    stocks_only = [p["stock"] for p in points]
    peak = max(stocks_only)
    low = min(stocks_only)
    overshoot_pct = round(max(0.0, ((peak - target) / target) * 100.0), 1)
    osc_diffs = [abs(stocks_only[i] - stocks_only[i - 1]) for i in range(1, len(stocks_only))]
    oscillation_index = round(sum(osc_diffs) / max(1.0, target), 2)

    if overshoot_pct >= 25.0 or oscillation_index >= 2.6:
        verdict = "Unstable Bullwhip Oscillation"
        diagnosis = (
            f"With a {delay}-step perception delay and {gain:.2f} reaction gain, managers over-correct long after "
            f"actual inventory recovers—peaking at {peak:.1f} ({overshoot_pct:.1f}% overshoot)."
        )
    elif overshoot_pct >= 8.0 or oscillation_index >= 1.2:
        verdict = "Damped Ringing Overshoot"
        diagnosis = (
            f"Moderate {delay}-step lag creates noticeable damped swings after the step shock ({meta['shock_label']}) "
            "before gradually settling."
        )
    else:
        verdict = "Smooth Damped Equilibrium"
        diagnosis = (
            f"Short {delay}-step perception lag allows inflow corrections to track actual drain cleanly without wild swings."
        )

    return {
        "preset": preset if preset in STOCK_PRESETS else "supply_bullwhip",
        "title": meta["title"],
        "unit_label": meta["unit_label"],
        "shock_label": meta["shock_label"],
        "target_stock": target,
        "delay_steps": delay,
        "feedback_gain": round(gain, 2),
        "points": points,
        "peak_stock": round(peak, 2),
        "min_stock": round(low, 2),
        "overshoot_pct": overshoot_pct,
        "oscillation_index": oscillation_index,
        "stability_verdict": verdict,
        "diagnosis": diagnosis,
        "key_takeaway": "Shortening information delays (Meadows #6) stabilizes oscillation far more reliably than yelling harder at gain.",
    }


def simulate_archetype_loop(
    archetype: str = "shifting_burden",
    short_term_fix: float = 0.75,
    fundamental_invest: float = 0.25,
    shared_extractors: int = 6,
    carrying_capacity: float = 100.0,
    steps: int = 24,
) -> dict[str, Any]:
    """Simulate a canonical System Archetype plus its causal loop diagram topology."""
    arch = archetype if archetype in {"shifting_burden", "limits_growth", "tragedy_commons", "cobra_effect"} else "shifting_burden"
    st_fix = max(0.0, min(1.0, float(short_term_fix)))
    root_inv = max(0.0, min(1.0, float(fundamental_invest)))
    extractors = max(1, min(20, int(shared_extractors)))
    cap = max(20.0, min(500.0, float(carrying_capacity)))
    n_steps = max(10, min(40, int(steps)))

    series: list[dict[str, float]] = []

    if arch == "shifting_burden":
        symptom = 55.0
        root_cap = 65.0
        dependency = 25.0
        for t in range(n_steps):
            series.append(
                {
                    "step": t,
                    "primary": round(symptom, 1),
                    "capacity": round(root_cap, 1),
                    "side_effect": round(dependency, 1),
                }
            )
            relief = st_fix * 14.0
            atrophy = st_fix * 3.8
            rehab = root_inv * 4.5
            root_cap = max(10.0, min(100.0, root_cap + rehab - atrophy))
            dependency = max(0.0, min(100.0, dependency + st_fix * 4.2 - root_inv * 2.5))
            underlying_pressure = max(5.0, (100.0 - root_cap) * 0.42 + dependency * 0.12)
            symptom = max(5.0, min(100.0, symptom + underlying_pressure - relief - root_inv * 6.0))

        trap = dependency > 55.0 or root_cap < 45.0
        return {
            "archetype": arch,
            "title": "Shifting the Burden",
            "subtitle": "Quick symptomatic fixes relieve pressure today while hollowing out fundamental capability.",
            "trap_triggered": trap,
            "series_labels": {"primary": "Symptom Stress", "capacity": "Root Capability", "side_effect": "Patch Addiction"},
            "series": series,
            "nodes": [
                {"id": "symptom", "label": "Problem Symptom", "x": 210, "y": 130},
                {"id": "quickfix", "label": "Quick Patch / Overtime", "x": 80, "y": 55},
                {"id": "root", "label": "Root Refactor / Sleep", "x": 340, "y": 55},
                {"id": "side", "label": "Atrophy & Dependency", "x": 210, "y": 215},
            ],
            "edges": [
                {"from_id": "symptom", "to_id": "quickfix", "polarity": "+", "loop": "B"},
                {"from_id": "quickfix", "to_id": "symptom", "polarity": "-", "loop": "B"},
                {"from_id": "symptom", "to_id": "root", "polarity": "+", "delay": True, "loop": "B"},
                {"from_id": "root", "to_id": "symptom", "polarity": "-", "delay": True, "loop": "B"},
                {"from_id": "quickfix", "to_id": "side", "polarity": "+", "loop": "R"},
                {"from_id": "side", "to_id": "root", "polarity": "-", "loop": "R"},
            ],
            "loops": [
                {"code": "B1", "name": "Fast Relief Loop", "kind": "B", "summary": "Urgent patches temporarily suppress symptoms."},
                {"code": "B2", "name": "Delayed Root Solution", "kind": "B", "summary": "Fundamental capability takes several steps to strengthen."},
                {"code": "R1", "name": "Capability Erosion", "kind": "R", "summary": "Relying on patches quietly weakens root resilience."},
            ],
            "diagnosis": (
                "Addiction Trap Active: Root capability fell while quick-fix dependency climbed."
                if trap
                else "Balanced Recovery: Root investment outpaces quick-fix erosion."
            ),
            "escape_lever": "Use temporary fixes strictly as a timed bridge while ring-fencing dedicated budget for the root solution.",
            "related_studios": ["decision", "cogpsych", "systems"],
        }

    if arch == "limits_growth":
        primary = 18.0
        bottleneck = 10.0
        for t in range(n_steps):
            series.append(
                {
                    "step": t,
                    "primary": round(primary, 1),
                    "capacity": round(max(10.0, cap - bottleneck * 0.5), 1),
                    "side_effect": round(bottleneck, 1),
                }
            )
            push = (0.18 + st_fix * 0.25) * primary * (1.0 - primary / (cap * 1.1))
            drag = (bottleneck / max(20.0, cap)) * primary * 0.36
            primary = max(2.0, min(cap * 1.15, primary + push - drag))
            bottleneck = max(2.0, min(cap, bottleneck + (primary * 0.14) - (root_inv * 14.0)))

        trap = bottleneck > cap * 0.55
        return {
            "archetype": arch,
            "title": "Limits to Growth",
            "subtitle": "Accelerating expansion feeds a hidden balancing bottleneck unless the constraint expands.",
            "trap_triggered": trap,
            "series_labels": {"primary": "Growth / Output", "capacity": "Headroom", "side_effect": "Constraint Drag"},
            "series": series,
            "nodes": [
                {"id": "engine", "label": "Growth Action", "x": 90, "y": 95},
                {"id": "perf", "label": "Performance / Users", "x": 220, "y": 95},
                {"id": "limit", "label": "Support / Ops Bottleneck", "x": 350, "y": 95},
                {"id": "cap", "label": "Headroom Investment", "x": 220, "y": 195},
            ],
            "edges": [
                {"from_id": "engine", "to_id": "perf", "polarity": "+", "loop": "R"},
                {"from_id": "perf", "to_id": "engine", "polarity": "+", "loop": "R"},
                {"from_id": "perf", "to_id": "limit", "polarity": "+", "delay": True, "loop": "B"},
                {"from_id": "limit", "to_id": "perf", "polarity": "-", "loop": "B"},
                {"from_id": "cap", "to_id": "limit", "polarity": "-", "loop": "B"},
            ],
            "loops": [
                {"code": "R1", "name": "Virtuous Growth Engine", "kind": "R", "summary": "Early wins generate momentum and resources."},
                {"code": "B1", "name": "Constraint Pushback", "kind": "B", "summary": "Backlog, quality erosion, or saturation brakes growth."},
            ],
            "diagnosis": (
                "Growth Stalled Against Bottleneck: Pushing harder without relieving capacity triggers rising drag."
                if trap
                else "Healthy Scaling: Constraint headroom keeps pace with expansion."
            ),
            "escape_lever": "Find the limiting factor ahead of saturation (Theory of Constraints) instead of whipping the growth engine.",
            "related_studios": ["diffeq", "economics", "distsys"],
        }

    if arch == "tragedy_commons":
        pool = cap
        harvest_per_actor = 3.2 + st_fix * 2.5
        for t in range(n_steps):
            total_draw = extractors * harvest_per_actor * (pool / cap)
            series.append(
                {
                    "step": t,
                    "primary": round(pool, 1),
                    "capacity": round(cap, 1),
                    "side_effect": round(total_draw, 1),
                }
            )
            regen = 0.22 * pool * (1.0 - pool / cap) + root_inv * 9.0
            pool = max(0.0, min(cap, pool + regen - total_draw))

        trap = pool < cap * 0.35
        return {
            "archetype": arch,
            "title": "Tragedy of the Commons",
            "subtitle": "Privately captured upside + socialized depletion cost exhausts a shared resource.",
            "trap_triggered": trap,
            "series_labels": {"primary": "Shared Pool Remaining", "capacity": "Carrying Cap", "side_effect": "Total Extraction"},
            "series": series,
            "nodes": [
                {"id": "net", "label": "Actor Gain", "x": 95, "y": 65},
                {"id": "act", "label": "Individual Activity", "x": 95, "y": 175},
                {"id": "tot", "label": "Total Extraction", "x": 240, "y": 175},
                {"id": "pool", "label": "Shared Commons", "x": 355, "y": 115},
            ],
            "edges": [
                {"from_id": "net", "to_id": "act", "polarity": "+", "loop": "R"},
                {"from_id": "act", "to_id": "tot", "polarity": "+", "loop": "B"},
                {"from_id": "tot", "to_id": "pool", "polarity": "-", "delay": True, "loop": "B"},
                {"from_id": "pool", "to_id": "net", "polarity": "+", "loop": "B"},
            ],
            "loops": [
                {"code": "R1", "name": "Individual Extraction", "kind": "R", "summary": "Each actor gets +100% of marginal unit drawn."},
                {"code": "B1", "name": "Delayed Pool Collapse", "kind": "B", "summary": "Shared pool falls below regeneration threshold."},
            ],
            "diagnosis": (
                f"Commons Exhausted ({pool:.1f} left): {extractors} extractors depleted regeneration faster than recovery."
                if trap
                else f"Sustainable Yield Maintained ({pool:.1f} left): Governance/regeneration balances draw."
            ),
            "escape_lever": "Enforce transparent usage limits, Ostrom community governance, or internalize depletion cost per actor.",
            "related_studios": ["economics", "earthlife", "lawhist"],
        }

    # cobra_effect
    reported_clean = 30.0
    actual_problem = 45.0
    gaming = 10.0 + st_fix * 20.0
    for t in range(n_steps):
        series.append(
            {
                "step": t,
                "primary": round(actual_problem, 1),
                "capacity": round(reported_clean, 1),
                "side_effect": round(gaming, 1),
            }
        )
        gaming = max(0.0, min(100.0, gaming + st_fix * 4.8 - root_inv * 4.5))
        reported_clean = max(5.0, min(100.0, reported_clean + (st_fix * 3.0) - (actual_problem * 0.03)))
        actual_problem = max(5.0, min(120.0, actual_problem + (gaming * 0.11) - (root_inv * 5.0)))

    trap = gaming > 45.0 or actual_problem > 65.0
    return {
        "archetype": arch,
        "title": "The Cobra Effect (Goodhart Gaming)",
        "subtitle": "Paying rewards strictly on a proxy metric inspires actors to breed the underlying problem.",
        "trap_triggered": trap,
        "series_labels": {"primary": "True Problem Severity", "capacity": "Reported KPI", "side_effect": "Metric Gaming"},
        "series": series,
        "nodes": [
            {"id": "goal", "label": "High-Stakes Bounty", "x": 95, "y": 65},
            {"id": "game", "label": "Proxy Gaming", "x": 240, "y": 65},
            {"id": "kpi", "label": "Reported KPI (Looks Good)", "x": 360, "y": 135},
            {"id": "real", "label": "Actual Problem Worsens", "x": 210, "y": 200},
        ],
        "edges": [
            {"from_id": "goal", "to_id": "game", "polarity": "+", "loop": "R"},
            {"from_id": "game", "to_id": "kpi", "polarity": "+", "loop": "R"},
            {"from_id": "game", "to_id": "real", "polarity": "+", "delay": True, "loop": "R"},
            {"from_id": "real", "to_id": "goal", "polarity": "+", "loop": "R"},
        ],
        "loops": [
            {"code": "R1", "name": "Gaming Spiral", "kind": "R", "summary": "High rewards divert effort from real outcomes to proxy score optimization."},
            {"code": "R2", "name": "Hidden Blowback", "kind": "R", "summary": "Leadership sees rising KPIs while actual system quality deteriorates."},
        ],
        "diagnosis": (
            "Perverse Incentive Blowback: Reported KPI rose while true system health got worse."
            if trap
            else "Aligned Incentives: Guardrail audits keep gaming low."
        ),
        "escape_lever": "Pair output rewards with opposing quality guardrails and rotate or audit high-stakes proxies.",
        "related_studios": ["economics", "decision", "agents"],
    }


LEVERAGE_CATALOG: list[dict[str, Any]] = [
    {"level": 12, "name": "Constants, Parameters & Numbers", "tier": "Shallow (Physical/Numeric)", "impact": 22, "durability": 18, "resistance": 78},
    {"level": 11, "name": "Size of Stabilizing Buffers", "tier": "Physical Structure", "impact": 42, "durability": 55, "resistance": 40},
    {"level": 10, "name": "Physical Material Flows & Nodes", "tier": "Physical Structure", "impact": 48, "durability": 68, "resistance": 65},
    {"level": 9, "name": "Length of Delays Relative to Rates", "tier": "Feedback Timing", "impact": 60, "durability": 66, "resistance": 48},
    {"level": 8, "name": "Strength of Balancing Feedback Loops", "tier": "Feedback Design", "impact": 66, "durability": 70, "resistance": 52},
    {"level": 7, "name": "Gain Around Reinforcing Loops", "tier": "Feedback Design", "impact": 74, "durability": 72, "resistance": 58},
    {"level": 6, "name": "Structure of Information Flows", "tier": "Rules & Information", "impact": 84, "durability": 82, "resistance": 32},
    {"level": 5, "name": "Rules, Incentives & Constraints", "tier": "Rules & Information", "impact": 88, "durability": 86, "resistance": 62},
    {"level": 4, "name": "Power to Self-Organize & Evolve", "tier": "Rules & Information", "impact": 91, "durability": 90, "resistance": 64},
    {"level": 3, "name": "Goal of the System", "tier": "Purpose & Paradigm", "impact": 95, "durability": 93, "resistance": 74},
    {"level": 2, "name": "Mindset / Paradigm Creating the System", "tier": "Purpose & Paradigm", "impact": 98, "durability": 96, "resistance": 84},
    {"level": 1, "name": "Power to Transcend Paradigms", "tier": "Purpose & Paradigm", "impact": 99, "durability": 98, "resistance": 88},
]

LEVERAGE_SCENARIOS: dict[str, dict[str, Any]] = {
    "product_team": {
        "title": "Software Velocity & On-Call Burnout",
        "before": {"Shipping Speed": "Stalled", "Bug Escape Rate": "18%", "Team Burnout": "High"},
        "moves": {
            12: "Tweak sprint story-point estimates or mandate 10% more hours.",
            11: "Maintain a 20% engineering sprint slack buffer for triage and recovery.",
            10: "Physically decouple monolithic deploy queues into independent services.",
            9: "Cut CI/CD test feedback delay from 4 hours down to 4 minutes.",
            8: "Add automatic canary rollback when p99 error rates spike.",
            7: "Throttle unchecked feature intake before tech-debt rework compounds.",
            6: "Put live customer crash & support ticket telemetry directly on feature PRs.",
            5: "Grant on-call teams unilateral power to halt feature merges when error budget depletes.",
            4: "Allow cross-functional squads to split and re-architect team boundaries autonomously.",
            3: "Shift team goal from 'Features Shipped per Week' to 'Verified Customer Outcomes with Zero Regression'.",
            2: "Adopt the reliability paradigm: stability and speed are complements via fast learning loops.",
            1: "Hold every process framework lightly and run continuous meta-experiments on how work flows.",
        },
    },
    "hospital_er": {
        "title": "Hospital ER Gridlock & Wait Times",
        "before": {"Avg Wait Time": "4.6 hrs", "Readmissions": "14%", "Staff Turnover": "High"},
        "moves": {
            12: "Issue memo instructing nurses to triage 15% faster.",
            11: "Reserve flexible discharge lounge buffer beds for recovering patients.",
            10: "Reconfigure physical fast-track lanes separating low-acuity sprains from acute trauma.",
            9: "Cut lab turnaround & bed-cleaning handoff delays by half.",
            8: "Trigger surge staffing automatically when waiting-room queue crosses threshold.",
            7: "Interrupt frequent-flyer bouncebacks with preventative home follow-up.",
            6: "Give paramedics and ER desks real-time regional ICU/ward discharge visibility.",
            5: "Align hospital-to-clinic reimbursement rules around 30-day patient recovery rather than bed turnover.",
            4: "Empower charge nurses and pharmacy teams to run local rapid workflow experiments.",
            3: "Redefine ER goal from 'Patients Processed/Shift' to 'Timely Right-Setting Care & 30-Day Health'.",
            2: "Shift paradigm from isolated acute crises to continuous community health logistics.",
            1: "Treat every triage protocol as a testable hypothesis rather than fixed dogma.",
        },
    },
    "urban_traffic": {
        "title": "Urban Gridlock & Commute Reliability",
        "before": {"Rush Delay": "+42 min", "Transit Share": "16%", "Emissions": "High"},
        "moves": {
            12: "Raise parking meter fines by $5 or slightly lengthen green-light timers.",
            11: "Add real-time emergency shoulder & park-and-ride buffer capacity.",
            10: "Build dedicated protected bus-rapid-transit and protected bike networks.",
            9: "Coordinate dynamic signal timing and express transit frequency to cut transfer waits.",
            8: "Use automated dynamic congestion pricing that rises proportionally with lane density.",
            7: "Slow sprawl feedback loops that require two-car commutes for every errand.",
            6: "Show live door-to-door trip time & carbon cost side-by-side for car vs rail on navigation apps.",
            5: "Eliminate mandatory minimum parking quotas and convert curb space to loading & transit lanes.",
            4: "Let neighborhoods pilot street closures and mixed-use zoning locally.",
            3: "Change city goal from 'Maximizing Vehicle Throughput' to 'Maximizing People-Access Within 15 Min'.",
            2: "Shift urban paradigm from 'Cities are for moving cars' to 'Cities are places worth staying in'.",
            1: "Adapt street uses seasonally without permanent ideological lock-in.",
        },
    },
    "personal_focus": {
        "title": "Deep Work, Attention & Habit Sustainability",
        "before": {"Deep Work/Day": "0.9 hrs", "Context Switches": "48/day", "Evening Fatigue": "High"},
        "moves": {
            12: "Try harder to resist checking phone through sheer willpower quotas.",
            11: "Protect an untouchable 90-minute morning calendar buffer before opening chat.",
            10: "Physically charge phone in another room away from the desk.",
            9: "Batch inbox/Slack checks into two fixed windows instead of instant interruptions.",
            8: "Add friction blockers and hard wind-down curfews when focus quality drops.",
            7: "Break the intermittent dopamine refresh loop by turning screen grayscale.",
            6: "Log exact uninterrupted block minutes and attention residue visibly at day-end.",
            5: "Publish clear team SLA norms (async by default, urgent calls only via phone).",
            4: "Let your weekly schedule self-adapt around peak biological chronotype hours.",
            3: "Switch daily goal from 'Inbox Zero / Busy Hours' to 'One Meaningful Completed Artifact'.",
            2: "Adopt the craftsperson mindset: fragmented busyness is noise, deep focus is output.",
            1: "Review and rewrite personal systems monthly as life seasons shift.",
        },
    },
}


def simulate_leverage_points(
    scenario: str = "product_team",
    intervention_level: int = 12,
    effort_budget: int = 50,
) -> dict[str, Any]:
    """Evaluate a systemic intervention along Donella Meadows' 12 Leverage Points."""
    scen_key = scenario if scenario in LEVERAGE_SCENARIOS else "product_team"
    scen = LEVERAGE_SCENARIOS[scen_key]
    lvl = max(1, min(12, int(intervention_level)))
    budget = max(10, min(100, int(effort_budget)))
    meta = next(item for item in LEVERAGE_CATALOG if item["level"] == lvl)

    effort_factor = 0.72 + (budget / 100.0) * 0.35
    impact_score = min(100, int(round(meta["impact"] * effort_factor)))
    durability_score = min(100, int(round(meta["durability"] * (0.82 + budget / 500.0))))
    resistance_risk = meta["resistance"]

    if lvl >= 11:
        after = {k: f"{v} (Quick rebound)" for k, v in scen["before"].items()}
        why = "Parameter adjustments leave the underlying feedback rules untouched, so homeostasis pulls outcomes right back toward baseline."
    elif lvl >= 7:
        after = {k: f"Moderately Improved (-{int(impact_score * 0.35)}%)" for k in scen["before"]}
        why = "Adjusting delays, buffers, and loop gains softens overshoot and improves shock absorption cleanly."
    elif lvl >= 4:
        after = {k: f"Structurally Better (-{int(impact_score * 0.6)}%)" for k in scen["before"]}
        why = "Rewiring information visibility and rules aligns actor self-interest directly with healthy outcomes."
    else:
        after = {k: f"Transformed (-{int(impact_score * 0.78)}%)" for k in scen["before"]}
        why = "Redefining the system's core goal or mindset restructures every rule, buffer, and parameter beneath it."

    return {
        "scenario": scen_key,
        "scenario_title": scen["title"],
        "intervention_level": lvl,
        "level_name": meta["name"],
        "tier": meta["tier"],
        "concrete_move": scen["moves"][lvl],
        "impact_score": impact_score,
        "durability_score": durability_score,
        "resistance_risk": resistance_risk,
        "before_metrics": scen["before"],
        "after_metrics": after,
        "why_it_works": why,
        "all_levels": [
            {
                "level": item["level"],
                "name": item["name"],
                "tier": item["tier"],
                "impact": item["impact"],
                "durability": item["durability"],
                "move_preview": scen["moves"][item["level"]],
            }
            for item in LEVERAGE_CATALOG
        ],
    }


RIPPLE_PRESETS: dict[str, dict[str, Any]] = {
    "cobra_bounty": {
        "action": "Offer a $500 cash bonus for every production bug or cobra reported & closed.",
        "domain": "policy",
        "first_order": [
            "Ticket closure spikes immediately (+40% first month).",
            "Surface backlog counts drop quickly on dashboards.",
        ],
        "second_order": [
            "Actors split large issues into dozens of tiny tickets—or deliberately introduce easy-to-catch bugs.",
            "Deep root-cause refactoring stalls because prevention earns zero bounty.",
        ],
        "third_order": [
            "Total hidden system defects exceed pre-bounty levels once audits run.",
            "Team trust erodes and the company abandons incentives altogether—leaving lingering fragility.",
        ],
        "dominant_loop": "Reinforcing Proxy-Gaming Loop (Goodhart's Law + Cobra Effect)",
        "hidden_risk": "Paying directly for problem removal creates an economic market for manufacturing the problem.",
        "chesterton_check": "Ask whether slow natural bug reduction already protected code-review standards before gating rewards.",
        "guardrail": "Never tie individual bonuses to isolated defect counts; pair deploy throughput with customer escape-rate & review audits.",
        "related_studios": ["decision", "economics", "logic"],
    },
    "highway_lane": {
        "action": "Add two new highway lanes on the main metro commuter corridor.",
        "domain": "systems",
        "first_order": [
            "Average rush-hour speeds rise and bottleneck backups shrink immediately after opening.",
            "Initial commuters celebrate saved morning minutes.",
        ],
        "second_order": [
            "Drivers shift departure times back into peak rush hour and switch off rail/transit.",
            "New outer-ring suburban subdivisions pencil out because the corridor feels faster.",
        ],
        "third_order": [
            "Total vehicle miles traveled climb until rush-hour travel delay equilibrates right back at ~42 minutes.",
            "Higher road maintenance debt + weakened transit frequency lock everyone into car dependency.",
        ],
        "dominant_loop": "Induced Demand Balancing Equilibrium + Transit Death Spiral (R)",
        "hidden_risk": "Equilibrium is set by people's travel-time budget, not asphalt width.",
        "chesterton_check": "Audit whether existing peak bottlenecks throttled downstream city street intersections cleanly.",
        "guardrail": "Convert added or existing lanes to dynamic congestion tolling / dedicated rapid transit so throughput scales with people, not cars.",
        "related_studios": ["economics", "diffeq", "geopolitics"],
    },
    "rto_mandate": {
        "action": "Enforce a strict uniform 5-day Return-to-Office badge-swipe mandate across all teams.",
        "domain": "business",
        "first_order": [
            "Office badge-swipe occupancy jumps above 90% within two weeks.",
            "Spontaneous hallway check-ins increase inside headquarters.",
        ],
        "second_order": [
            "Top senior specialists with competing market offers disproportionately exit (adverse selection).",
            "'Coffee badging' emerges: workers swipe in briefly to satisfy the proxy, then go home.",
        ],
        "third_order": [
            "Compliance improves on paper while institutional knowledge drains to rivals, leaving slower delivery.",
            "Rigid uniform mandates fail Ashby's Requisite Variety across creative vs operational teams.",
        ],
        "dominant_loop": "Adverse Attrition Selection (R) + Proxy Metric Gaming",
        "hidden_risk": "Measured physical presence replaces actual output visibility while pushing highest-mobility talent out.",
        "chesterton_check": "Identify what genuine mentorship/onboarding gap prompted the mandate before applying a blunt rule.",
        "guardrail": "Anchor intentional in-person team sprints (2-3 core days) while measuring team delivery outcomes rather than turnstile minutes.",
        "related_studios": ["decision", "cogpsych", "economics"],
    },
    "zero_buffer_jit": {
        "action": "Eliminate all safety inventory & engineering slack to maximize short-term capital efficiency.",
        "domain": "business",
        "first_order": [
            "Working capital improves and quarterly unit margin rises immediately.",
            "Idle warehouse & calendar utilization metrics look ultra-lean.",
        ],
        "second_order": [
            "Minor weather, port, or supplier glitches propagate instantly across every downstream stage (no buffer).",
            "Teams scramble into costly expedited air-freight and emergency firefighting overtime.",
        ],
        "third_order": [
            "Single-source fragility halts multi-week revenue during macro disruptions, wiping out 5 years of saved buffer costs.",
        ],
        "dominant_loop": "Efficiency-to-Fragility Spiral (Shifting the Burden onto Firefighting)",
        "hidden_risk": "Zero buffers strip Meadows #11 shock absorbers while keeping global propagation delays intact.",
        "chesterton_check": "Check which critical single-source components lacked dual suppliers before cutting stock.",
        "guardrail": "Keep lean flow on commodity parts while holding strategic Meadows #11 buffers on long-lead choke components.",
        "related_studios": ["geopolitics", "distsys", "quantfin"],
    },
    "sleep_caffeine": {
        "action": "Cut sleep from 7.5 to 5.5 hours nightly and compensate with double afternoon espresso.",
        "domain": "habits",
        "first_order": [
            "Gain ~2 extra waking hours immediately for urgent projects or study.",
            "Caffeine masks daytime drowsiness via adenosine receptor blockade.",
        ],
        "second_order": [
            "6-hour caffeine half-life disrupts deep slow-wave sleep architecture even if you fall asleep fast.",
            "Working memory drops from 4 chunks down to ~2 chunks, triggering avoidable rework errors.",
        ],
        "third_order": [
            "Rework + mood friction burn more hours than the extra 2 waking hours ever saved, locking in chronic burnout.",
        ],
        "dominant_loop": "Shifting the Burden (Stimulant Relief Erodes Recovery Stock)",
        "hidden_risk": "Alertness perception lags actual cognitive depletion by days.",
        "chesterton_check": "Recognize night sleep as active synaptic pruning & memory consolidation—not idle downtime.",
        "guardrail": "Enforce a hard 10-hour caffeine cutoff before bed and measure deep work error rates rather than raw hours awake.",
        "related_studios": ["cogpsych", "neuro", "physiology"],
    },
}


def _deterministic_custom_ripples(action: str, domain: str, horizon_months: int) -> dict[str, Any]:
    """Produce a domain-aware deterministic 1st/2nd/3rd-order system cascade without requiring AI."""
    clean_action = (action or "Proposed policy or strategic shift").strip()[:280]
    dom = (domain or "general").strip().lower()
    lower = clean_action.lower()

    is_metric = any(k in lower for k in ("kpi", "metric", "bonus", "quota", "target", "score", "bounty", "mandate"))
    is_cut = any(k in lower for k in ("cut", "remove", "delete", "eliminate", "ban", "stop", "reduce", "layoff"))
    is_speed = any(k in lower for k in ("faster", "rush", "overtime", "scale", "expand", "add", "double"))

    first_order = [
        f"Immediate visible movement on the headline target tied to: \"{clean_action[:110]}\".",
        "Short-term compliance or throughput spikes before affected actors have adapted routines.",
    ]

    if is_metric:
        second_order = [
            "Actors optimize strictly for the measured proxy while deprioritizing unmeasured quality or collaboration.",
            "Edge cases and gaming loopholes emerge wherever incentives carry high stakes (Goodhart's Law).",
        ]
        third_order = [
            "Leadership confidence in dashboard metrics rises while underlying system health quietly diverges over "
            f"{horizon_months} months.",
        ]
        loop = "Goodhart Proxy-Gaming Loop (R) vs. Unmeasured Quality Erosion"
        guardrail = "Pair the headline metric with a hard countervailing quality/health guardrail and periodic qualitative audits."
    elif is_cut:
        second_order = [
            "Removing an existing buffer, step, or safeguard shifts stress onto adjacent teams or silent edge cases.",
            "Hidden workarounds proliferate informally to replace the missing check.",
        ]
        third_order = [
            f"Within {horizon_months} months, a rare tail shock exposes the eliminated buffer (Chesterton's Fence hazard) at 5× recovery cost.",
        ]
        loop = "Buffer Depletion & Shifting the Burden onto Firefighting"
        guardrail = "Run a Chesterton's Fence pilot first—verify what failure mode the legacy buffer prevented before permanent removal."
    elif is_speed:
        second_order = [
            "Faster upstream output pushes queues directly into the nearest downstream bottleneck (Limits to Growth).",
            "Rework, coordination drag, or induced demand absorbs part of the initial capacity gain.",
        ]
        third_order = [
            f"Over {horizon_months} months, system equilibrium settles around the true limiting constraint unless bottlenecks expand alongside growth.",
        ]
        loop = "Limits to Growth Balancing Pushback + Bottleneck Queue Buildup"
        guardrail = "Expand downstream capacity & cut feedback delays before ramping upstream speed."
    else:
        second_order = [
            "Stakeholders adapt habits, schedules, and incentives around the new rule—shifting pressure to neighboring loops.",
            "Delayed side-effects surface once initial novelty wears off.",
        ]
        third_order = [
            f"Across {horizon_months} months, new equilibria settle that differ significantly from static 1st-order projections.",
        ]
        loop = f"Adaptive Feedback Redistribution ({dom.title()})"
        guardrail = "Define one leading counter-metric and schedule a 30/90-day assumption audit."

    return {
        "scenario": "custom",
        "action": clean_action,
        "domain": dom,
        "horizon_months": horizon_months,
        "first_order": first_order,
        "second_order": second_order,
        "third_order": third_order,
        "dominant_loop": loop,
        "hidden_risk": "Static linear projections miss actor adaptation, time delays, and boundary spillovers.",
        "chesterton_check": "Verify what balancing function the status quo currently serves before irreversible rollout.",
        "guardrail": guardrail,
        "ai_enriched": False,
        "related_studios": ["decision", "logic", "feynman"],
    }


def map_ripple_effects(
    scenario: str = "cobra_bounty",
    custom_action: str = "",
    custom_domain: str = "general",
    horizon_months: int = 24,
    use_ai: bool = False,
    db: Optional[Session] = None,
) -> dict[str, Any]:
    """Map 1st-, 2nd-, and 3rd-order consequences for presets or custom actions (deterministic or optional AI)."""
    horizon = max(3, min(120, int(horizon_months)))
    if scenario != "custom" and scenario in RIPPLE_PRESETS:
        p = RIPPLE_PRESETS[scenario]
        return {
            "scenario": scenario,
            "action": p["action"],
            "domain": p["domain"],
            "horizon_months": horizon,
            "first_order": p["first_order"],
            "second_order": p["second_order"],
            "third_order": p["third_order"],
            "dominant_loop": p["dominant_loop"],
            "hidden_risk": p["hidden_risk"],
            "chesterton_check": p["chesterton_check"],
            "guardrail": p["guardrail"],
            "ai_enriched": False,
            "related_studios": p["related_studios"],
        }

    base = _deterministic_custom_ripples(custom_action, custom_domain, horizon)
    if use_ai and db is not None and (custom_action or "").strip():
        system_prompt = (
            "You are a Systems Thinking & Second-Order Effects analyst trained on Donella Meadows and Charlie Munger. "
            "Return ONLY valid JSON predicting concrete 1st-, 2nd-, and 3rd-order systemic ripples."
        )
        user_prompt = (
            f"Proposed Action/Rule: {base['action']}\nDomain: {base['domain']}\nHorizon: {horizon} months\n\n"
            "Return JSON ONLY:\n"
            "{\n"
            '  "first_order": ["2 crisp immediate effects"],\n'
            '  "second_order": ["2 actor-adaptation / incentive-shift ripples"],\n'
            '  "third_order": ["2 long-horizon equilibrium consequences"],\n'
            '  "dominant_loop": "Short name of main Reinforcing or Balancing loop",\n'
            '  "hidden_risk": "One-sentence blindspot warning",\n'
            '  "chesterton_check": "What purpose might the old state have served?",\n'
            '  "guardrail": "Practical counter-metric or safeguard"\n'
            "}"
        )
        try:
            raw, _ = generate_text(db, system_prompt, user_prompt, temperature=0.35)
            cleaned = (raw or "").strip()
            fence = re.match(r"^```(?:json)?\s*(.*?)\s*```$", cleaned, re.DOTALL | re.IGNORECASE)
            if fence:
                cleaned = fence.group(1).strip()
            start = cleaned.find("{")
            end = cleaned.rfind("}")
            if start >= 0 and end > start:
                parsed = json.loads(cleaned[start : end + 1])
                if isinstance(parsed, dict) and isinstance(parsed.get("first_order"), list):
                    for key in ("first_order", "second_order", "third_order"):
                        vals = [str(x).strip()[:240] for x in (parsed.get(key) or []) if str(x).strip()][:3]
                        if vals:
                            base[key] = vals
                    for key in ("dominant_loop", "hidden_risk", "chesterton_check", "guardrail"):
                        if str(parsed.get(key) or "").strip():
                            base[key] = str(parsed[key]).strip()[:260]
                    base["ai_enriched"] = True
        except (AiUnavailableError, Exception):
            pass

    return base
