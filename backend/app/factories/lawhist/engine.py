"""Deterministic computational engines for Voting Paradoxes, Constitutional Veto Checks & Institutional Economics."""

from __future__ import annotations

from typing import Any

_VOTING_PRESETS: dict[str, dict[str, Any]] = {
    "spoiler_effect": {
        "label": "Spoiler Effect & Condorcet Compromise (B)",
        "description": "Candidate A wins Plurality (40%), even though 60% of voters prefer B over A! IRV, Borda, and Condorcet all crown consensus B.",
        "ballots": [
            {"ranking": ["A", "B", "C"], "weight": 40},
            {"ranking": ["B", "C", "A"], "weight": 35},
            {"ranking": ["C", "B", "A"], "weight": 25},
        ],
    },
    "condorcet_cycle": {
        "label": "Condorcet Paradox / Arrow Cycle (A > B > C > A)",
        "description": "Perfectly rational individual rankings combine into an intransitive societal cycle: A beats B, B beats C, and C beats A!",
        "ballots": [
            {"ranking": ["A", "B", "C"], "weight": 36},
            {"ranking": ["B", "C", "A"], "weight": 34},
            {"ranking": ["C", "A", "B"], "weight": 30},
        ],
    },
    "polarized_center": {
        "label": "Center-Squeeze Elimination (IRV Eliminates True Majority Beat-All)",
        "description": "Moderate candidate B finishes last in first-choice votes (24%), so both Plurality and IRV eliminate B—despite B crushing A and C 62–38 head-to-head!",
        "ballots": [
            {"ranking": ["A", "B", "C"], "weight": 38},
            {"ranking": ["B", "C", "A"], "weight": 24},
            {"ranking": ["C", "B", "A"], "weight": 38},
        ],
    },
    "consensus_majority": {
        "label": "Clear Majority Agreement (All 4 Rules Converge)",
        "description": "With >50% outright first-choice support, Plurality, IRV, Borda, and Condorcet all agree cleanly on A.",
        "ballots": [
            {"ranking": ["A", "B", "C"], "weight": 58},
            {"ranking": ["B", "C", "A"], "weight": 27},
            {"ranking": ["C", "B", "A"], "weight": 15},
        ],
    },
}


def simulate_voting_systems(
    preset: str = "spoiler_effect",
    ballots: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Compare Plurality, Instant-Runoff (IRV), Borda Count, and Pairwise Condorcet over ranked ballots."""
    candidates = ["A", "B", "C"]
    cfg = _VOTING_PRESETS.get(preset, _VOTING_PRESETS["spoiler_effect"])
    active_preset = preset if preset in _VOTING_PRESETS else "spoiler_effect"

    raw_ballots = ballots if (ballots and len(ballots) > 0) else cfg["ballots"]
    clean_ballots: list[dict[str, Any]] = []
    for b in raw_ballots:
        ranking = [str(x).upper() for x in b.get("ranking", []) if str(x).upper() in candidates]
        for c in candidates:
            if c not in ranking:
                ranking.append(c)
        w = max(0, int(round(float(b.get("weight", 0)))))
        if w > 0:
            clean_ballots.append({"ranking": ranking[:3], "weight": w})

    if not clean_ballots:
        clean_ballots = _VOTING_PRESETS["spoiler_effect"]["ballots"]

    total_votes = sum(b["weight"] for b in clean_ballots)

    # 1. Plurality (First-choice votes only)
    plurality_scores = {c: 0 for c in candidates}
    for b in clean_ballots:
        plurality_scores[b["ranking"][0]] += b["weight"]
    plurality_winner = max(candidates, key=lambda c: (plurality_scores[c], -candidates.index(c)))

    # 2. Instant-Runoff Voting (IRV)
    remaining = list(candidates)
    irv_rounds: list[dict[str, Any]] = []
    irv_winner = remaining[0]
    while len(remaining) > 1:
        tally = {c: 0 for c in remaining}
        for b in clean_ballots:
            top = next((x for x in b["ranking"] if x in remaining), None)
            if top:
                tally[top] += b["weight"]
        top_cand = max(remaining, key=lambda c: tally[c])
        if tally[top_cand] * 2 > total_votes:
            irv_rounds.append({"round": len(irv_rounds) + 1, "tally": dict(tally), "eliminated": None, "leader": top_cand})
            irv_winner = top_cand
            break
        elim = min(remaining, key=lambda c: (tally[c], -remaining.index(c)))
        irv_rounds.append({"round": len(irv_rounds) + 1, "tally": dict(tally), "eliminated": elim, "leader": top_cand})
        remaining.remove(elim)
    else:
        irv_winner = remaining[0]

    # 3. Borda Count (2 pts 1st, 1 pt 2nd, 0 pts 3rd)
    borda_scores = {c: 0 for c in candidates}
    for b in clean_ballots:
        borda_scores[b["ranking"][0]] += 2 * b["weight"]
        borda_scores[b["ranking"][1]] += 1 * b["weight"]
    borda_winner = max(candidates, key=lambda c: (borda_scores[c], -candidates.index(c)))

    # 4. Pairwise Condorcet Matrix
    pairwise: dict[str, dict[str, int]] = {c: {o: 0 for o in candidates} for c in candidates}
    for b in clean_ballots:
        rk = b["ranking"]
        w = b["weight"]
        for i in range(3):
            for j in range(i + 1, 3):
                pairwise[rk[i]][rk[j]] += w

    beats: dict[str, list[str]] = {c: [] for c in candidates}
    for c1 in candidates:
        for c2 in candidates:
            if c1 != c2 and pairwise[c1][c2] > pairwise[c2][c1]:
                beats[c1].append(c2)

    condorcet_winner = next((c for c in candidates if len(beats[c]) == 2), None)
    has_cycle = condorcet_winner is None
    spoiler_detected = condorcet_winner is not None and plurality_winner != condorcet_winner

    if has_cycle:
        insight = (
            f"Condorcet Cycle / Arrow Paradox! Pairwise majorities spin in a loop "
            f"(A>B {pairwise['A']['B']}–{pairwise['B']['A']}, B>C {pairwise['B']['C']}–{pairwise['C']['B']}, C>A {pairwise['C']['A']}–{pairwise['A']['C']}): "
            f"Plurality picks {plurality_winner}, Borda picks {borda_winner}, and NO candidate can beat all others head-to-head."
        )
    elif spoiler_detected:
        insight = (
            f"Spoiler Effect Detected! Plurality crowns {plurality_winner} ({plurality_scores[plurality_winner]} votes), "
            f"even though Condorcet head-to-head majorities prove {condorcet_winner} beats EVERY rival ({beats[condorcet_winner]})."
        )
    else:
        insight = (
            f"Plurality={plurality_winner}, IRV={irv_winner}, Borda={borda_winner}, Condorcet={condorcet_winner}. "
            + (f"Notice {irv_winner} != Condorcet {condorcet_winner} (Center-Squeeze elimination!)." if irv_winner != condorcet_winner else "All four democratic rules converge cleanly.")
        )

    return {
        "preset": active_preset if not ballots else "custom",
        "label": cfg["label"] if not ballots else "Custom Ranked Ballots",
        "description": cfg["description"] if not ballots else "Live evaluation of custom ranked ballot weights across four voting systems.",
        "total_votes": total_votes,
        "ballots": clean_ballots,
        "plurality_scores": plurality_scores,
        "plurality_winner": plurality_winner,
        "irv_rounds": irv_rounds,
        "irv_winner": irv_winner,
        "borda_scores": borda_scores,
        "borda_winner": borda_winner,
        "pairwise": pairwise,
        "beats": beats,
        "condorcet_winner": condorcet_winner,
        "has_cycle": has_cycle,
        "spoiler_detected": spoiler_detected,
        "insight": insight,
    }


def simulate_constitutional_checks(
    system_type: str = "presidential",
    bill_type: str = "rights_curtailment",
    bicameral: bool = True,
    independent_judiciary: bool = True,
    supermajority_override: bool = True,
    emergency_decree: bool = False,
) -> dict[str, Any]:
    """Model legislative, executive, and judicial veto gates across constitutional architectures."""
    sys_t = system_type if system_type in {"presidential", "parliamentary", "autocracy"} else "presidential"
    b_type = bill_type if bill_type in {"ordinary_budget", "rights_curtailment", "court_packing", "emergency_tax"} else "rights_curtailment"

    stages: list[dict[str, str]] = []
    veto_players = 1

    if sys_t == "autocracy":
        stages = [
            {"stage": "1. Rubber-Stamp Assembly", "actor": "Loyalist Chamber", "decision": "PASS", "note": "Single-party whip approves executive draft automatically."},
            {"stage": "2. Supreme Leader Decree", "actor": "Unchecked Executive", "decision": "ENACTED", "note": "Zero independent veto gates block decree."},
            {"stage": "3. Subordinated Courts", "actor": "Dependent Judiciary", "decision": "NO REVIEW", "note": "Judges lack tenure security to strike unconstitutional orders."},
        ]
        bill_outcome = "Decreed Unilaterally"
        rights_score = 15
        gridlock_score = 5
        rule_of_law = 12
    else:
        is_abuses = b_type in ("rights_curtailment", "court_packing")
        # 1. Lower Chamber
        stages.append({"stage": "1. Lower House", "actor": "Simple Majority (51%)", "decision": "PASS", "note": "Governing coalition / faction clears simple majority vote."})
        # 2. Upper Senate (if bicameral)
        if bicameral:
            veto_players += 1
            senate_blocks = b_type == "court_packing" and sys_t == "presidential"
            stages.append(
                {
                    "stage": "2. Upper Senate",
                    "actor": "Federal / Staggered Chamber",
                    "decision": "BLOCK" if senate_blocks else "PASS",
                    "note": "Regional staggered seats halt partisan court-packing." if senate_blocks else "Clears upper chamber (narrowly)." if is_abuses else "Approves budget framework.",
                }
            )
            if senate_blocks:
                bill_outcome = "Blocked by Checks"
                return {
                    "system_type": sys_t,
                    "bill_type": b_type,
                    "veto_players": veto_players + (1 if independent_judiciary else 0) + (1 if sys_t == "presidential" else 0),
                    "bill_outcome": bill_outcome,
                    "rights_safeguard_score": 88,
                    "gridlock_risk_score": 68,
                    "rule_of_law_index": 90,
                    "stages": stages,
                    "insight": "Bicameral Upper Senate veto stalled partisan court-packing before executive signature.",
                }

        # 3. Executive Assent / Veto
        if emergency_decree:
            stages.append({"stage": "3. Executive Action", "actor": "Emergency Decree Bypass", "decision": "DECREED", "note": "Executive claims Article emergency powers bypassing legislative consent."})
        elif sys_t == "presidential":
            veto_players += 1
            exec_veto = b_type == "ordinary_budget" and False  # president pushes rights/emergency, or may veto opposition bills
            stages.append({"stage": "3. Executive Signature", "actor": "Separately Elected President", "decision": "SIGN", "note": "Co-originated or allied executive signs statute unless opposition split forces override."})
        else:
            stages.append({"stage": "3. Prime Minister / Cabinet", "actor": "Fused Executive-Legislature", "decision": "ENACT", "note": "Parliamentary fusion merges lower-house majority with Cabinet—low gridlock, fewer veto points."})

        # 4. Supermajority requirement note for override checks
        if supermajority_override:
            stages.append({"stage": "4. Legislative Supermajority", "actor": "2/3 Override Threshold", "decision": "PRESERVED", "note": "Prevents bare 51% factions from effortlessly overriding vetoes or rewriting core rules."})

        # 5. Independent Judicial Review (Marbury v. Madison)
        if independent_judiciary:
            veto_players += 1
            if is_abuses or emergency_decree:
                stages.append(
                    {
                        "stage": "5. Constitutional Court",
                        "actor": "Life/Fixed-Tenure Judiciary",
                        "decision": "STRUCK DOWN",
                        "note": "Marbury judicial review voids bill under entrenched Bill of Rights protections!",
                    }
                )
                bill_outcome = "Struck Down by Judiciary"
            else:
                stages.append(
                    {
                        "stage": "5. Constitutional Court",
                        "actor": "Independent Judiciary",
                        "decision": "UPHELD",
                        "note": "Ordinary fiscal statute stays cleanly inside constitutional bounds.",
                    }
                )
                bill_outcome = "Enacted"
        else:
            stages.append(
                {
                    "stage": "5. Courts (Weakened Review)",
                    "actor": "No Constitutional Strike Power",
                    "decision": "DEFER",
                    "note": "Without independent judicial review, parliamentary/executive majorities override core rights cleanly.",
                }
            )
            bill_outcome = "Decreed Unilaterally" if emergency_decree else "Enacted"

        rights_score = 40 + (20 if bicameral else 0) + (30 if independent_judiciary else 0) + (10 if sys_t == "presidential" else 0) - (25 if emergency_decree else 0)
        rights_score = max(10, min(98, rights_score))
        gridlock_score = 20 + (22 if bicameral else 0) + (25 if sys_t == "presidential" else 0) + (12 if supermajority_override else 0)
        gridlock_score = max(10, min(92, gridlock_score))
        rule_of_law = round(0.65 * rights_score + 0.35 * (100 - (30 if emergency_decree else 0)))

    insight = (
        f"{sys_t.title()} constitution on '{b_type.replace('_', ' ')}' ({veto_players} active veto player(s)): outcome = {bill_outcome}. "
        f"Rights Safeguard = {rights_score}/100 | Gridlock Risk = {gridlock_score}/100 | Rule of Law = {rule_of_law}/100."
    )

    return {
        "system_type": sys_t,
        "bill_type": b_type,
        "veto_players": veto_players,
        "bill_outcome": bill_outcome,
        "rights_safeguard_score": rights_score,
        "gridlock_risk_score": gridlock_score,
        "rule_of_law_index": rule_of_law,
        "stages": stages,
        "insight": insight,
    }


def simulate_institutions_coase(
    mode: str = "coase",
    factory_profit: float = 120.0,
    farm_damage: float = 90.0,
    filter_cost: float = 40.0,
    tx_cost: float = 0.0,
    entitlement: str = "polluter_right",
    property_security: float = 0.85,
    broad_access: float = 0.85,
    elite_extraction: float = 0.15,
) -> dict[str, Any]:
    """Evaluate Coase Theorem bargaining under transaction friction & 100-year Acemoglu-Robinson institutional growth."""
    active_mode = "institutions" if mode == "institutions" else "coase"

    # 1. Coase Theorem Liability & Transaction Costs
    profit = max(20.0, min(300.0, float(factory_profit)))
    damage = max(10.0, min(250.0, float(farm_damage)))
    f_cost = max(5.0, min(200.0, float(filter_cost)))
    t_cost = max(0.0, min(150.0, float(tx_cost)))
    ent = "victim_right" if entitlement == "victim_right" else "polluter_right"

    surplus_no_filter = profit - damage
    surplus_filter = profit - f_cost
    surplus_shutdown = 0.0
    best_val = max(surplus_no_filter, surplus_filter, surplus_shutdown)
    if best_val == surplus_filter:
        socially_optimal = "Install Filter"
    elif best_val == surplus_no_filter:
        socially_optimal = "Run Unfiltered"
    else:
        socially_optimal = "Shut Factory Down"

    # Bargaining check depending on initial legal default
    if ent == "polluter_right":
        # Default action: Run Unfiltered (Factory earns profit, Farm loses -damage)
        default_action = "Run Unfiltered"
        # Potential gain from switching to optimal
        gross_gain = best_val - surplus_no_filter
        net_bargain_gain = gross_gain - t_cost
        bargained = net_bargain_gain > 0 and socially_optimal != default_action
        actual_outcome = socially_optimal if bargained else default_action
        if bargained and socially_optimal == "Install Filter":
            payment = round((f_cost + damage) / 2.0, 1)
            transfer_note = f"Farm pays Factory ~${payment:.1f} (split between ${f_cost:.0f} filter & ${damage:.0f} avoided damage) minus ${t_cost:.0f} legal tx friction."
        elif bargained and socially_optimal == "Shut Factory Down":
            payment = round((profit + damage) / 2.0, 1)
            transfer_note = f"Farm pays Factory ~${payment:.1f} to halt production, saving net ${net_bargain_gain:.1f} total wealth."
        else:
            transfer_note = "Zero private deal occurs" + (f" (tx cost ${t_cost:.0f} kills ${gross_gain:.0f} gain!)" if gross_gain > 0 else " (default already optimal).")
    else:
        # Victim has clean air right: Default action = Shut Factory Down (0, 0) unless Factory pays Farm
        default_action = "Shut Factory Down"
        gross_gain = best_val - 0.0
        net_bargain_gain = gross_gain - t_cost
        bargained = net_bargain_gain > 0 and socially_optimal != default_action
        actual_outcome = socially_optimal if bargained else default_action
        if bargained and socially_optimal == "Install Filter":
            transfer_note = f"Factory buys filter (${f_cost:.0f}) and keeps operating cleanly with ${net_bargain_gain:.1f} net surplus!"
        elif bargained and socially_optimal == "Run Unfiltered":
            payment = round((profit + damage) / 2.0, 1)
            transfer_note = f"Factory compensates Farm ~${payment:.1f} for residual smoke damage; net social gain = ${net_bargain_gain:.1f}."
        else:
            transfer_note = "Factory remains shut down" + (f" because ${t_cost:.0f} transaction costs swamp the ${gross_gain:.0f} gain!" if gross_gain > 0 else ".")

    coase_efficiency_achieved = actual_outcome == socially_optimal
    realized_surplus = round((best_val if coase_efficiency_achieved else (surplus_no_filter if actual_outcome == "Run Unfiltered" else 0.0)) - (t_cost if bargained else 0.0), 1)

    # 2. Acemoglu-Robinson 100-Year Inclusive vs Extractive Trajectory
    sec = max(0.05, min(1.0, float(property_security)))
    acc = max(0.05, min(1.0, float(broad_access)))
    ext = max(0.0, min(0.95, float(elite_extraction)))

    inclusiveness = max(0.0, min(1.0, 0.5 * sec + 0.5 * acc - 0.65 * ext))
    decade_growth_rate = -0.02 + 0.24 * inclusiveness  # -2% stagnation to +22% per decade compounding
    gdp = 100.0
    series: list[dict[str, float]] = []
    for dec in range(11):
        year = dec * 10
        gini = round(max(0.24, min(0.82, 0.28 + 0.52 * ext - 0.14 * acc + 0.02 * dec * (ext - 0.4))), 3)
        series.append(
            {
                "year": float(year),
                "gdp_index": round(gdp, 1),
                "gini": gini,
                "innovation_rate": round(max(0.1, (inclusiveness * 5.2)), 2),
            }
        )
        # Extractive growth bursts exhaust after year 30 without creative destruction
        effective_r = decade_growth_rate if (inclusiveness > 0.35 or dec < 3) else -0.03 * ext
        gdp = max(35.0, gdp * (1.0 + effective_r))

    if inclusiveness >= 0.55:
        regime = "Inclusive Virtuous Circle (Creative Destruction)"
    elif inclusiveness >= 0.30:
        regime = "Mixed / Bottlenecked Transition"
    else:
        regime = "Extractive Vicious Circle (Stagnation)"

    final_pt = series[-1]
    if active_mode == "coase":
        insight = (
            f"Coase Liability ({ent.replace('_', ' ')}): socially optimal = '{socially_optimal}' (surplus ${best_val:.0f}). "
            f"With ${t_cost:.0f} transaction friction, outcome settles on '{actual_outcome}' — "
            + ("Coase Efficiency Holds!" if coase_efficiency_achieved else "Transaction Costs Trap Society in Inefficiency!")
        )
    else:
        insight = (
            f"{regime}: after 100 years, Inclusive/Extractive balance yields GDP/capita index = {final_pt['gdp_index']:.1f} "
            f"and Gini inequality = {final_pt['gini']:.2f}."
        )

    return {
        "mode": active_mode,
        "entitlement": ent,
        "tx_cost": t_cost,
        "socially_optimal": socially_optimal,
        "optimal_surplus": round(best_val, 1),
        "actual_outcome": actual_outcome,
        "realized_surplus": realized_surplus,
        "bargained": bargained,
        "coase_efficiency_achieved": coase_efficiency_achieved,
        "transfer_note": transfer_note,
        "inclusiveness_index": round(inclusiveness, 3),
        "regime": regime,
        "final_gdp_index": final_pt["gdp_index"],
        "final_gini": final_pt["gini"],
        "series": series,
        "insight": insight,
    }
