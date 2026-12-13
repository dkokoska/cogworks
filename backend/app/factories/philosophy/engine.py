"""Deterministic simulation engines for Global Philosophy:
1. Intuition & Reflective Equilibrium Engine (East-West thought experiments & contradiction detector)
2. Belief-Web & Epistemology Lab (Quinean web / Munchhausen Trilemma + Popper/Kuhn/Bayes shifts)
3. Veil of Ignorance & Mind/Free-Will Workbench (Rawls/Harsanyi/Nozick/Sen/Ubuntu + AI/Mind matrix)
"""

from __future__ import annotations

import math
from typing import Any

SCHOOL_PROFILES: dict[str, dict[str, str]] = {
    "utilitarian": {
        "id": "utilitarian",
        "name": "Consequentialism & Mohist Impartial Care",
        "tradition": "Bentham / Mill / Mozi / Singer",
        "accent": "#10b981",
        "summary": "Only aggregate welfare consequences matter; moral rules are heuristics unless maximizing total well-being (Jian Ai).",
    },
    "kantian": {
        "id": "kantian",
        "name": "Kantian Deontology & Categorical Duties",
        "tradition": "Immanuel Kant / Christine Korsgaard",
        "accent": "#818cf8",
        "summary": "Rational agents are ends-in-themselves; never sacrifice an innocent person merely as a means to a good outcome.",
    },
    "virtue_confucian": {
        "id": "virtue_confucian",
        "name": "Virtue Ethics, Confucian Ren & Ubuntu",
        "tradition": "Aristotle / Confucius / Mencius / Ubuntu",
        "accent": "#f59e0b",
        "summary": "Flourishing emerges from cultivated character, relational reciprocity (Ren/Shu), and community integrity, not utility spreadsheets.",
    },
    "buddhist_process": {
        "id": "buddhist_process",
        "name": "Madhyamaka / Parfitian Process Reductionism",
        "tradition": "Nāgārjuna / Śāntideva / Derek Parfit",
        "accent": "#ec4899",
        "summary": "Substantial unchanging self (ātman/essence) is an illusion; personal identity dissolves into overlapping causal chains.",
    },
    "physicalist_functionalist": {
        "id": "physicalist_functionalist",
        "name": "Computational Functionalism & Physicalism",
        "tradition": "Putnam / Dennett / Churchland / Turing",
        "accent": "#06b6d4",
        "summary": "Mind and agency supervene on physical causal organization; substrate doesn't block understanding or consciousness.",
    },
    "pragmatist_bayes": {
        "id": "pragmatist_bayes",
        "name": "Evidential Decision Theory & Epistemic Pragmatism",
        "tradition": "Peirce / James / Quine / Nyāya Realism",
        "accent": "#38bdf8",
        "summary": "Focus on predictive track records, reliable epistemic channels (pramāṇas), and pragmatic coherence rather than metaphysical essence.",
    },
    "daoist_perspectival": {
        "id": "daoist_perspectival",
        "name": "Daoist Perspectivalism & Non-Dual Phenomenology",
        "tradition": "Zhuangzi / Adi Śaṅkara / Chalmers (Dual-Aspect)",
        "accent": "#c084fc",
        "summary": "First-person lived perspectives resist flat third-person reduction; fixed labels distort fluid boundary-crossing reality.",
    },
    "libertarian_rights": {
        "id": "libertarian_rights",
        "name": "Lockean Self-Ownership & Constraint Rights",
        "tradition": "John Locke / Robert Nozick /Judith Jarvis Thomson",
        "accent": "#fb7185",
        "summary": "Strict side-constraints bar violating bodily integrity, consented bargains, and authentic non-simulated reality.",
    },
}


THOUGHT_EXPERIMENTS: list[dict[str, Any]] = [
    {
        "id": "trolley_switch",
        "title": "1. Trolley Spur Switch",
        "origin": "Philippa Foot (1967) / Judith Jarvis Thomson",
        "prompt": "A runaway trolley speeds toward five trapped workers. You stand by a lever that diverts it onto a side spur where one worker stands.",
        "question": "Do you pull the lever?",
        "choices": [
            {
                "id": "pull_switch",
                "label": "Pull the lever (save 5, lose 1)",
                "weights": {"utilitarian": 30, "pragmatist_bayes": 15, "virtue_confucian": 10},
            },
            {
                "id": "do_not_pull",
                "label": "Do not interfere (refuse active killing)",
                "weights": {"kantian": 25, "libertarian_rights": 25, "daoist_perspectival": 10},
            },
        ],
    },
    {
        "id": "transplant_surgeon",
        "title": "2. Harvest Transplant Dilemma",
        "origin": "Judith Jarvis Thomson (1976)",
        "prompt": "Five patients need organ transplants or they will die today. A healthy traveler walks in for a routine checkup—nobody would trace it if you harvested their organs.",
        "question": "Do you sacrifice the healthy traveler to save five?",
        "choices": [
            {
                "id": "refuse_harvest",
                "label": "Strictly refuse (person is an end-in-themselves)",
                "weights": {"kantian": 32, "libertarian_rights": 30, "virtue_confucian": 22},
            },
            {
                "id": "approve_harvest",
                "label": "Harvest to save 5 lives net (+4 welfare)",
                "weights": {"utilitarian": 35},
            },
        ],
    },
    {
        "id": "experience_machine",
        "title": "3. Nozick's Experience Machine",
        "origin": "Robert Nozick (1974) / Zhuangzi Comparison",
        "prompt": "Super-neuroscientists offer to plug your brain into an Experience Machine giving you a lifetime of bliss, friendships, and triumphs indistinguishable from reality—no one inside knows.",
        "question": "Do you plug in for life?",
        "choices": [
            {
                "id": "stay_unplugged",
                "label": "Refuse — reality & authentic agency matter beyond felt pleasure",
                "weights": {"kantian": 20, "virtue_confucian": 26, "libertarian_rights": 24, "daoist_perspectival": 18},
            },
            {
                "id": "plug_in",
                "label": "Plug in — conscious well-being is all that ultimately counts",
                "weights": {"utilitarian": 28, "pragmatist_bayes": 12},
            },
        ],
    },
    {
        "id": "ship_of_theseus",
        "title": "4. Ship of Theseus & Teletransporter",
        "origin": "Plutarch / Nāgārjuna (Milindapañha Chariot) / Derek Parfit",
        "prompt": "A Mars Teletransporter scans your exact atomic connectome, vaporizes your Earth body, and reconstructs your mind/memories cleanly on Mars. Later, a malfunction leaves the Earth original alive too!",
        "question": "What happens to 'you'?",
        "choices": [
            {
                "id": "no_deep_self",
                "label": "No deep ego-fact exists: only Psychological Continuity R (Relation R)",
                "weights": {"buddhist_process": 36, "physicalist_functionalist": 24, "pragmatist_bayes": 14},
            },
            {
                "id": "original_only",
                "label": "Only the continuous biological Earth body is truly you; copy is a twin",
                "weights": {"libertarian_rights": 18, "kantian": 14, "virtue_confucian": 12},
            },
            {
                "id": "both_perspectives",
                "label": "Perspectivally indeterminate: conventional label splits while empty of fixed essence",
                "weights": {"buddhist_process": 28, "daoist_perspectival": 30},
            },
        ],
    },
    {
        "id": "newcomb_box",
        "title": "5. Newcomb's Predictor Paradox",
        "origin": "William Newcomb / Robert Nozick (1969)",
        "prompt": "An accurate AI Omega (99% track record) puts $1,000 in Box A (transparent) and either $1,000,000 or $0 in Box B (opaque)—based ONLY on what it predicted yesterday you will choose.",
        "question": "Do you one-box (take only Box B) or two-box (take both)?",
        "choices": [
            {
                "id": "one_box",
                "label": "One-box ($1M expected via Evidential/Causal Correlation)",
                "weights": {"pragmatist_bayes": 32, "utilitarian": 22},
            },
            {
                "id": "two_box",
                "label": "Two-box (Box B is already fixed, so A+B dominates causally)",
                "weights": {"libertarian_rights": 18, "physicalist_functionalist": 18, "kantian": 12},
            },
        ],
    },
    {
        "id": "marys_room",
        "title": "6. Mary's Black-and-White Room",
        "origin": "Frank Jackson (1982) / Advaita Witness Critique",
        "prompt": "Mary is a super-neuroscientist raised in a monochrome room. She knows EVERY physical equation, cone opsin wavelength, and V4 neural firing pattern for red. One day she steps outside and sees a red tomato.",
        "question": "Does Mary learn a new non-physical fact about experience?",
        "choices": [
            {
                "id": "new_qualia_fact",
                "label": "Yes — first-person qualia escape third-person physical equations",
                "weights": {"daoist_perspectival": 34, "kantian": 14},
            },
            {
                "id": "ability_only",
                "label": "No new ontological fact — only a new practical skill / mode of presentation",
                "weights": {"physicalist_functionalist": 34, "pragmatist_bayes": 20},
            },
        ],
    },
    {
        "id": "chinese_room",
        "title": "7. Searle's Chinese Room & Frontier LLMs",
        "origin": "John Searle (1980) vs. Alan Turing",
        "prompt": "An operator who speaks zero Chinese follows a giant English rulebook matching incoming Chinese glyphs to outgoing replies so fluently that native speakers think a mind lives inside the room.",
        "question": "Does the whole room-plus-rulebook system genuinely understand?",
        "choices": [
            {
                "id": "syntax_not_semantics",
                "label": "No — pure syntax/symbol shuffling never creates semantic understanding",
                "weights": {"daoist_perspectival": 26, "kantian": 20, "virtue_confucian": 14},
            },
            {
                "id": "system_understands",
                "label": "Yes — the whole functional system understands even though the clerk alone does not",
                "weights": {"physicalist_functionalist": 36, "pragmatist_bayes": 22, "buddhist_process": 14},
            },
        ],
    },
    {
        "id": "zhuangs_butterfly",
        "title": "8. Zhuangzi's Butterfly & Dream Pivot",
        "origin": "Zhuangzi (~300 BCE) / Descartes' Demon",
        "prompt": "Zhuangzi wakes from dreaming vividly that he was a fluttering butterfly—not knowing whether he is Zhuangzi who dreamed of a butterfly, or a butterfly dreaming he is Zhuangzi.",
        "question": "How should philosophy treat radical illusion / simulation scenarios?",
        "choices": [
            {
                "id": "perspectival_pivot",
                "label": "Embrace Perspective Switching (Wuwei): rigid waking/dream binaries hide transformation",
                "weights": {"daoist_perspectival": 34, "buddhist_process": 24},
            },
            {
                "id": "pramana_pragmatic",
                "label": "Test epistemic coherence (Nyāya Pramāṇa / Predictive Compression) inside experience",
                "weights": {"pragmatist_bayes": 30, "physicalist_functionalist": 18},
            },
            {
                "id": "cogito_foundation",
                "label": "Anchor on indubitable first-person thinking consciousness ('Cogito' / Witness)",
                "weights": {"kantian": 22, "virtue_confucian": 12},
            },
        ],
    },
]

EXPERIMENTS_BY_ID: dict[str, dict[str, Any]] = {e["id"]: e for e in THOUGHT_EXPERIMENTS}


def evaluate_reflective_equilibrium(choices: dict[str, str]) -> dict[str, Any]:
    """Compute global philosophical alignment, pairwise moral/metaphysical tensions, and counter-arguments."""
    raw_scores: dict[str, float] = {k: 0.0 for k in SCHOOL_PROFILES}
    max_possible: dict[str, float] = {k: 0.0 for k in SCHOOL_PROFILES}

    for exp in THOUGHT_EXPERIMENTS:
        for school_id in SCHOOL_PROFILES:
            best_for_exp = max(c["weights"].get(school_id, 0) for c in exp["choices"])
            max_possible[school_id] += best_for_exp

    selected: dict[str, str] = {}
    for exp in THOUGHT_EXPERIMENTS:
        exp_id = exp["id"]
        default_choice = exp["choices"][0]["id"]
        chosen_id = choices.get(exp_id, default_choice)
        choice_obj = next((c for c in exp["choices"] if c["id"] == chosen_id), exp["choices"][0])
        selected[exp_id] = choice_obj["id"]
        for school_id, w in choice_obj["weights"].items():
            raw_scores[school_id] += float(w)

    school_results: list[dict[str, Any]] = []
    for school_id, meta in SCHOOL_PROFILES.items():
        denom = max(max_possible[school_id], 1.0)
        pct = round(min(100.0, (raw_scores[school_id] / denom) * 100.0), 1)
        school_results.append(
            {
                "id": school_id,
                "name": meta["name"],
                "tradition": meta["tradition"],
                "accent": meta["accent"],
                "summary": meta["summary"],
                "alignment_pct": pct,
            }
        )
    school_results.sort(key=lambda x: x["alignment_pct"], reverse=True)

    # Detect explicit Reflective Equilibrium tensions (Rawls' narrow vs wide equilibrium stress test)
    tensions: list[dict[str, str]] = []
    if selected.get("trolley_switch") == "pull_switch" and selected.get("transplant_surgeon") == "refuse_harvest":
        tensions.append(
            {
                "id": "deontological_means_split",
                "title": "Pull Switch vs. Refuse Transplant Split",
                "severity": "Classic Normative Tension",
                "explanation": (
                    "You save 5 lives at the cost of 1 on the trolley tracks, yet forbid sacrificing 1 traveler in the hospital. "
                    "To resolve this in Rawlsian Reflective Equilibrium, you must endorse a moral boundary like Thomson/Kant's "
                    "'Do Not Use a Person Directly as a Means' or Aquinas's Doctrine of Double Effect."
                ),
                "reconciliation": "Adopt Threshold Deontology or Doctrine of Double Effect; pure Act Utilitarianism collapses here.",
            }
        )
    if selected.get("trolley_switch") == "pull_switch" and selected.get("experience_machine") == "stay_unplugged":
        tensions.append(
            {
                "id": "hedonism_vs_authenticity",
                "title": "Consequence Math vs. Non-Hedonic Authenticity",
                "severity": "Value Theory Tension",
                "explanation": (
                    "In the Trolley Switch you prioritized net welfare outcomes, yet you refused Nozick's Experience Machine "
                    "even though it maximizes felt pleasure. Your morality values real-world agency, contact with truth, or Confucian authenticity—not pure hedonism."
                ),
                "reconciliation": "Shift from Benthamite Hedonic Utilitarianism to Preference/Capabilities Pluralism (Sen / Mill's higher pleasures).",
            }
        )
    if selected.get("marys_room") == "new_qualia_fact" and selected.get("chinese_room") == "system_understands":
        tensions.append(
            {
                "id": "qualia_vs_functionalism",
                "title": "Non-Physical Qualia vs. Functionalist Room Split",
                "severity": "Philosophy of Mind Clash",
                "explanation": (
                    "Claiming Mary discovers a non-physical fact implies physics/syntax leaves out subjective qualia—yet awarding "
                    "genuine understanding to Searle's Chinese Room endorses functional sufficiency. Can pure symbol manipulation carry qualia?"
                ),
                "reconciliation": "Either adopt Panpsychism / Russellian Monism (intrinsic properties accompany information) or treat understanding as functional without qualia.",
            }
        )
    if selected.get("marys_room") == "ability_only" and selected.get("chinese_room") == "syntax_not_semantics":
        tensions.append(
            {
                "id": "physicalist_vs_anti_ai",
                "title": "Physicalism on Humans vs. Biological Skepticism on AI",
                "severity": "Substrate Tension",
                "explanation": (
                    "You held that physical/neural states fully account for Mary's color experience, yet rejected computational symbol manipulation "
                    "in the Chinese Room. You owe an account of what special causal glue carbon neurons possess that rulebooks lack."
                ),
                "reconciliation": "Invoke Searle's 'Biological Naturalism' (causal powers of wet neurobiology) or grounded sensorimotor embodiment.",
            }
        )
    if selected.get("ship_of_theseus") == "original_only" and selected.get("newcomb_box") == "one_box":
        tensions.append(
            {
                "id": "body_continuity_vs_evidential_copy",
                "title": "Biological Identity vs. Predictor Correlation",
                "severity": "Metaphysics of Agency Tension",
                "explanation": (
                    "Insisting on strict biological uniqueness in teletransportation clashes slightly with trusting Omega's structural model "
                    "of your rational algorithm in Newcomb's Paradox (which treats your decision procedure as substrate-invariant)."
                ),
                "reconciliation": "Distinguish numerical bodily identity (biological continuity) from decision-theoretic predictive symmetry.",
            }
        )
    if selected.get("zhuangs_butterfly") == "cogito_foundation" and selected.get("ship_of_theseus") == "no_deep_self":
        tensions.append(
            {
                "id": "cogito_vs_anatta",
                "title": "Descartes' Substantive Cogito vs. Buddhist Anattā",
                "severity": "East–West Selfhood Clash",
                "explanation": (
                    "Anchoring certainty in an indubitable thinking 'I' directly opposes Parfit and Nāgārjuna's insight that there is no permanent witness "
                    "outside passing thoughts—only 'thoughts think', as Lichtenberg corrected Descartes."
                ),
                "reconciliation": "Adopt Advaita/Kantian transcendental apperception (structural unity without permanent ego-substance) or drop Cogito permanence.",
            }
        )

    equilibrium_score = max(25.0, round(98.0 - len(tensions) * 14.5, 1))
    top_school = school_results[0]
    runner_up = school_results[1]

    east_west_bridge = (
        f"Your profile aligns closest with {top_school['name']} ({top_school['alignment_pct']}%) "
        f"with secondary resonance in {runner_up['name']} ({runner_up['alignment_pct']}%). "
        "Notice how Western Analytic puzzles (Trolley, Mary's Room, Newcomb) converge directly onto Asian traditions: "
        "Parfit's Relation R mirrors Buddhist Pratītyasamutpāda, Nozick's authenticity critique echoes Confucian cultivation (Ren), "
        "and Zhuangzi's butterfly turns Descartes' demon into perspectival fluidity."
    )

    return {
        "equilibrium_score": equilibrium_score,
        "tension_count": len(tensions),
        "selected": selected,
        "top_school": top_school,
        "runner_up": runner_up,
        "schools": school_results,
        "tensions": tensions,
        "east_west_bridge": east_west_bridge,
    }


BELIEF_WEB_NODES: list[dict[str, Any]] = [
    {"id": "logic_axioms", "label": "Logic & Non-Contradiction", "layer": "core", "base_conf": 96.0, "x": 320, "y": 140},
    {"id": "sense_data", "label": "Immediate Sense Experience", "layer": "periphery", "base_conf": 88.0, "x": 115, "y": 80},
    {"id": "causal_laws", "label": "Physics & Causal Regularities", "layer": "middle", "base_conf": 86.0, "x": 320, "y": 55},
    {"id": "testimony_canon", "label": "Testimony & Historical Record", "layer": "periphery", "base_conf": 72.0, "x": 525, "y": 80},
    {"id": "scientific_theory", "label": "Theoretical Models (e.g., Gravity / QM)", "layer": "middle", "base_conf": 84.0, "x": 520, "y": 215},
    {"id": "moral_norms", "label": "Moral Intuitions & Rights", "layer": "middle", "base_conf": 76.0, "x": 120, "y": 215},
    {"id": "everyday_belief", "label": "Everyday World Belief (External Objects)", "layer": "periphery", "base_conf": 90.0, "x": 320, "y": 245},
]

BELIEF_WEB_EDGES: list[tuple[str, str]] = [
    ("logic_axioms", "causal_laws"),
    ("logic_axioms", "scientific_theory"),
    ("logic_axioms", "moral_norms"),
    ("sense_data", "everyday_belief"),
    ("sense_data", "scientific_theory"),
    ("causal_laws", "scientific_theory"),
    ("causal_laws", "everyday_belief"),
    ("testimony_canon", "scientific_theory"),
    ("testimony_canon", "moral_norms"),
    ("everyday_belief", "moral_norms"),
]


def analyze_epistemology_lab(
    mode: str = "trilemma_web",
    architecture: str = "coherentism",
    shock_node_id: str = "sense_data",
    skeptic_pressure: float = 60.0,
    anomaly_rate: float = 35.0,
    paradigm_inertia: float = 65.0,
    prior_confidence: float = 80.0,
    likelihood_ratio: float = 0.45,
) -> dict[str, Any]:
    """Run Quinean Web of Belief / Munchhausen Trilemma or Popper vs Kuhn vs Bayes simulations."""
    if mode == "science_shift":
        anom = max(5.0, min(95.0, anomaly_rate))
        inertia = max(10.0, min(95.0, paradigm_inertia))
        prior = max(0.05, min(0.95, prior_confidence / 100.0))
        lr = max(0.08, min(1.5, likelihood_ratio))

        epochs: list[dict[str, Any]] = []
        p = prior
        cum_anom = 0.0
        popper_falsified_epoch: int | None = None
        kuhnian_shift_epoch: int | None = None

        for ep in range(1, 21):
            # Each epoch injects anomaly signal scaled by anom / 100
            shock = (anom / 100.0) * (1.0 + 0.08 * math.sin(ep * 0.7))
            cum_anom += shock * 12.0
            # Bayesian update: hypothesis H loses credibility when lr < 1 under anomaly observations
            eff_lr = max(0.05, lr ** (shock * 1.45))
            p = (p * eff_lr) / (p * eff_lr + (1.0 - p))

            crisis_level = min(100.0, round((cum_anom / max(18.0, inertia * 0.85)) * 45.0, 1))
            if popper_falsified_epoch is None and shock >= 0.45 and ep >= 2:
                popper_falsified_epoch = ep
            if kuhnian_shift_epoch is None and crisis_level >= 85.0:
                kuhnian_shift_epoch = ep

            epochs.append(
                {
                    "epoch": ep,
                    "bayesian_posterior_pct": round(p * 100.0, 1),
                    "kuhnian_crisis_pct": crisis_level,
                    "cumulative_anomalies": round(cum_anom, 1),
                    "popper_status": "Falsified" if popper_falsified_epoch is not None and ep >= popper_falsified_epoch else "Corroborated",
                    "kuhn_phase": (
                        "Revolutionary Shift"
                        if kuhnian_shift_epoch is not None and ep >= kuhnian_shift_epoch
                        else ("Model Crisis" if crisis_level >= 55.0 else "Normal Science")
                    ),
                }
            )

        lakatos_belt_strain = min(100.0, round((anom * 0.85) + (100.0 - prior_confidence) * 0.25, 1))
        synthesis = (
            "Popper's falsificationism declares a theory dead at the first clean anomaly, yet real science shields its Hard Core behind "
            "a Lakatosian protective belt of auxiliary hypotheses until cumulative crisis fractures paradigm inertia (Kuhn). "
            "Bayesianism smooths the curve continuously—explaining why anomalous Mercury perihelion shifts lingered until Einstein offered a rival prior."
        )
        return {
            "mode": "science_shift",
            "epochs": epochs,
            "popper_falsified_epoch": popper_falsified_epoch,
            "kuhnian_shift_epoch": kuhnian_shift_epoch,
            "final_bayesian_pct": epochs[-1]["bayesian_posterior_pct"],
            "lakatos_belt_strain": lakatos_belt_strain,
            "synthesis": synthesis,
        }

    # Default: trilemma_web (Quinean Web of Belief + Munchhausen Trilemma)
    pressure = max(0.0, min(100.0, skeptic_pressure))
    adj: dict[str, list[str]] = {n["id"]: [] for n in BELIEF_WEB_NODES}
    for u, v in BELIEF_WEB_EDGES:
        adj[u].append(v)
        adj[v].append(u)

    target_id = shock_node_id if shock_node_id in adj else "sense_data"
    dist_map: dict[str, int] = {target_id: 0}
    queue = [target_id]
    while queue:
        cur = queue.pop(0)
        for nxt in adj[cur]:
            if nxt not in dist_map:
                dist_map[nxt] = dist_map[cur] + 1
                queue.append(nxt)

    # Different epistemic architectures redistribute shocks across the Quinean web differently
    arch_profiles = {
        "foundationalism": {
            "title": "Classical Foundationalism (Descartes / Locke)",
            "trilemma_horn": "Horn 1: Dogmatic Halt (Axiomatic Stopping Point)",
            "decay_factor": 0.42,
            "core_shield": 0.35,
            "gettier_risk": "Low on core axioms; High if perceptual links fail silently.",
            "note": "Shocks to a bedrock node (like sense_data or logic_axioms) cascade catastrophically downward, yet upper theories survive if an alternative axiom holds.",
        },
        "coherentism": {
            "title": "Quinean Holistic Coherentism (Quine / Neurath's Boat)",
            "trilemma_horn": "Horn 2: Mutual Circularity / Holistic Adjustment",
            "decay_factor": 0.72,
            "core_shield": 0.65,
            "gettier_risk": "Moderate: internally consistent illusions can still decouple from external truth.",
            "note": "No belief is immune—not even logic in extreme quantum paradoxes—so shock spreads horizontally across Neurath's Boat to absorb error cheaply.",
        },
        "infinitism": {
            "title": "Epistemic Infinitism (Peter Klein)",
            "trilemma_horn": "Horn 3: Infinite Non-Repeating Justification Chain",
            "decay_factor": 0.58,
            "core_shield": 0.50,
            "gettier_risk": "Moderate–High: finite human minds never traverse an infinite chain in real time.",
            "note": "Demands an endless chain of new reasons whenever challenged; under high skeptical pressure every node drifts toward suspended judgment (Pyrrhonian epoché).",
        },
        "pragmatism_fallibilism": {
            "title": "Nyāya Pramāṇa & Pragmatic Fallibilism (Peirce / Gautama)",
            "trilemma_horn": "Pragmatic Exit: Reliable Channels + Actionable Verification",
            "decay_factor": 0.48,
            "core_shield": 0.78,
            "gettier_risk": "Lowest: tests belief against independent pramāṇas (perception, inference, reliable testimony) & successful action.",
            "note": "Indian Nyāya and American Pragmatism sidestep Descartes' demon by treating doubt as only meaningful where genuine practical failure arises.",
        },
    }
    arch_info = arch_profiles.get(architecture, arch_profiles["coherentism"])

    nodes_out: list[dict[str, Any]] = []
    total_drop = 0.0
    for n in BELIEF_WEB_NODES:
        d = dist_map.get(n["id"], 3)
        base = n["base_conf"]
        shield = arch_info["core_shield"] if n["layer"] == "core" else (0.55 if n["layer"] == "middle" else 0.15)
        attenuation = (arch_info["decay_factor"] ** d) * (1.0 - shield * 0.45)
        if architecture == "infinitism" and pressure > 50:
            attenuation += 0.12
        drop = min(base - 8.0, (pressure * 0.78) * attenuation)
        after = round(max(5.0, base - drop), 1)
        total_drop += base - after
        nodes_out.append(
            {
                "id": n["id"],
                "label": n["label"],
                "layer": n["layer"],
                "x": n["x"],
                "y": n["y"],
                "before_conf": base,
                "after_conf": after,
                "drop": round(base - after, 1),
                "distance_from_shock": d,
            }
        )

    mean_confidence = round(sum(n["after_conf"] for n in nodes_out) / len(nodes_out), 1)
    return {
        "mode": "trilemma_web",
        "architecture": architecture,
        "architecture_title": arch_info["title"],
        "trilemma_horn": arch_info["trilemma_horn"],
        "gettier_risk": arch_info["gettier_risk"],
        "shock_node_id": target_id,
        "mean_confidence": mean_confidence,
        "total_web_strain": round(total_drop, 1),
        "nodes": nodes_out,
        "edges": [{"source": u, "target": v} for u, v in BELIEF_WEB_EDGES],
        "east_west_note": arch_info["note"],
    }


def _gini(values: list[float]) -> float:
    n = len(values)
    if n == 0 or sum(values) <= 0:
        return 0.0
    sorted_vals = sorted(values)
    cum = 0.0
    for i, val in enumerate(sorted_vals, start=1):
        cum += i * val
    total = sum(sorted_vals)
    return round((2.0 * cum) / (n * total) - (n + 1.0) / n, 3)


def analyze_contract_and_mind(
    mode: str = "veil",
    inequality_spread: float = 65.0,
    risk_aversion: float = 70.0,
    luck_weight: float = 60.0,
    tax_redistribution: float = 35.0,
    growth_penalty: float = 20.0,
    physical_determinism: float = 75.0,
    substrate_independence: float = 65.0,
    qualia_irreducibility: float = 55.0,
    self_continuity: float = 40.0,
) -> dict[str, Any]:
    """Simulate Rawls' Veil of Ignorance social contracts OR Mind/AI/Free-Will ontology matrix."""
    if mode == "mind_freewill":
        det = max(0.0, min(100.0, physical_determinism))
        sub = max(0.0, min(100.0, substrate_independence))
        qual = max(0.0, min(100.0, qualia_irreducibility))
        cont = max(0.0, min(100.0, self_continuity))

        theories = [
            {
                "id": "compatibilism",
                "name": "Compatibilism (Frankfurt / Dennett / Stoics)",
                "fit_pct": round(max(5.0, min(99.0, 0.45 * det + 0.35 * (100 - qual * 0.3) + 0.20 * cont)), 1),
                "summary": "Freedom means acting from your own endorsed values uncoerced—not breaking physics. Determinism does not destroy moral accountability.",
            },
            {
                "id": "hard_determinism",
                "name": "Hard Incompatibilism / Determinism (Spinoza / Sapolsky)",
                "fit_pct": round(max(5.0, min(99.0, 0.70 * det + 0.30 * (100 - cont))), 1),
                "summary": "Every desire stems from prior genetics and environment you never authored; retributive blame collapses into compassionate quarantine.",
            },
            {
                "id": "libertarian_free_will",
                "name": "Libertarian Agent Causation (Kane / Chisholm)",
                "fit_pct": round(max(5.0, min(99.0, 0.65 * (100 - det) + 0.35 * cont)), 1),
                "summary": "Genuine responsibility requires indeterministic branching where an agent could have chosen otherwise under identical history.",
            },
            {
                "id": "functionalism_ai",
                "name": "Computational Functionalism (Turing / Putnam)",
                "fit_pct": round(max(5.0, min(99.0, 0.65 * sub + 0.35 * (100 - qual))), 1),
                "summary": "Silicon or carbon makes no principled difference; global workspace architecture + causal modeling suffices for mind.",
            },
            {
                "id": "panpsychism",
                "name": "Panpsychism / Dual-Aspect Monism (Chalmers / Spinoza)",
                "fit_pct": round(max(5.0, min(99.0, 0.60 * qual + 0.40 * sub)), 1),
                "summary": "Proto-experiential interiority sits inside fundamental physical fields so consciousness doesn't emerge 'from zero'.",
            },
            {
                "id": "buddhist_anatta_illusionism",
                "name": "Anattā / Predictive Illusionism (Nāgārjuna / Frankish)",
                "fit_pct": round(max(5.0, min(99.0, 0.55 * (100 - cont) + 0.45 * det * 0.75)), 1),
                "summary": "The solid 'executive ego' is a user-interface simulation compiled by overlapping sub-processes with no fixed inner ghost.",
            },
        ]
        theories.sort(key=lambda x: x["fit_pct"], reverse=True)
        pan_top = theories[0]["id"] == "panpsychism"

        entities = [
            {
                "id": "human_adult",
                "name": "Healthy Human Adult",
                "agency_score": round(max(15.0, 88.0 - det * 0.35 if theories[0]["id"] == "hard_determinism" else 86.0), 1),
                "phenomenal_prob": round(min(99.0, 92.0 + qual * 0.05), 1),
                "moral_patiency": 98.0,
                "verdict": "Full moral patient; agency interpreted as reasons-responsiveness unless Hard Determinism dominates.",
            },
            {
                "id": "frontier_llm_agent",
                "name": "Frontier Autonomous AI Agent",
                "agency_score": round(min(96.0, 28.0 + sub * 0.62), 1),
                "phenomenal_prob": round(max(4.0, min(92.0, sub * 0.68 - qual * 0.25 + 12.0)), 1),
                "moral_patiency": round(max(8.0, min(90.0, sub * 0.55 - qual * 0.15 + 15.0)), 1),
                "verdict": "High functional agency under substrate independence; low phenomenal certainty when qualia resist silicon reduction.",
            },
            {
                "id": "split_brain_patient",
                "name": "Corpus Callosotomy (Split-Brain)",
                "agency_score": 68.0,
                "phenomenal_prob": 92.0,
                "moral_patiency": 98.0,
                "verdict": "Two semi-independent streams dismantle Descartes' indivisible soul—favoring Parfit / Buddhist Anattā process models.",
            },
            {
                "id": "teletransported_clone",
                "name": "Mars Teletransported Copy",
                "agency_score": round(min(95.0, 50.0 + sub * 0.40), 1),
                "phenomenal_prob": round(min(96.0, 55.0 + sub * 0.35), 1),
                "moral_patiency": 95.0,
                "verdict": "Shares full functional & psychological continuity R while challenging biological persistence.",
            },
            {
                "id": "thermostat",
                "name": "Simple Feedback Thermostat",
                "agency_score": 12.0,
                "phenomenal_prob": round(min(45.0, 2.0 + qual * 0.35 if pan_top else 3.0), 1),
                "moral_patiency": round(8.0 if pan_top else 1.0, 1),
                "verdict": "Controls one variable with zero world-model; only strong panpsychists assign non-zero proto-experience.",
            },
        ]

        return {
            "mode": "mind_freewill",
            "top_theory": theories[0],
            "theories": theories,
            "entities": entities,
            "bridge_note": (
                "Compare Stoic/Spinozan determinism and Buddhist Anattā directly with modern neuroscience & AI agency: "
                "once you relax the demand for a ghost-like uncaused soul, moral focus shifts from cosmic blame to forward-looking harm prevention and AI alignment."
            ),
        }

    # Default: Rawls' Veil of Ignorance social contract workbench
    spread = max(10.0, min(95.0, inequality_spread))
    risk = max(0.0, min(100.0, risk_aversion))
    luck = max(0.0, min(100.0, luck_weight))
    tax = max(0.0, min(70.0, tax_redistribution)) / 100.0
    drag = max(0.0, min(50.0, growth_penalty)) / 100.0

    # Baseline market distribution across 5 quintiles (before redistribution)
    base_market = [
        max(8.0, 46.0 - spread * 0.36),
        max(18.0, 62.0 - spread * 0.22),
        74.0,
        min(145.0, 86.0 + spread * 0.35),
        min(240.0, 100.0 + spread * 1.15),
    ]
    nozick_q = [round(v * (1.0 - (luck / 100.0) * 0.08), 1) for v in base_market]

    def apply_contract(tax_rate: float) -> list[float]:
        efficiency = max(0.55, 1.0 - drag * (tax_rate ** 1.35) * 1.4)
        pool = sum(v * tax_rate for v in base_market) * efficiency
        demogrant = pool / 5.0
        # Difference principle directs slightly more of pool toward lower quintiles if tax_rate > 0.35
        weights = [1.45, 1.15, 0.95, 0.80, 0.65] if tax_rate >= 0.35 else [1.0, 1.0, 1.0, 1.0, 1.0]
        return [round(v * (1.0 - tax_rate) * efficiency + demogrant * w, 1) for v, w in zip(base_market, weights)]

    harsanyi_tax = min(0.65, max(0.10, tax * 0.85 + 0.12 * (1.0 - drag)))
    rawls_tax = min(0.70, max(0.28, tax + 0.18 * (risk / 100.0)))

    harsanyi_q = apply_contract(harsanyi_tax)
    rawls_q = apply_contract(rawls_tax)

    def crra_utility(xs: list[float], r_pct: float) -> float:
        gamma = 0.25 + (r_pct / 100.0) * 2.2
        vals = []
        for x in xs:
            xc = max(1.0, x)
            if abs(gamma - 1.0) < 0.08:
                vals.append(math.log(xc) * 20.0)
            else:
                vals.append(((xc ** (1.0 - gamma)) / (1.0 - gamma)) * 12.0 + 40.0)
        return round(sum(vals) / len(vals), 2)

    contracts = [
        {
            "id": "rawls_maximin",
            "name": "Rawlsian Veil & Difference Principle",
            "accent": "#c084fc",
            "quintiles": rawls_q,
            "floor_q1": rawls_q[0],
            "mean_welfare": round(sum(rawls_q) / 5.0, 1),
            "gini": _gini(rawls_q),
            "veil_score": round(rawls_q[0] * (0.4 + 0.6 * (risk / 100.0)) + (sum(rawls_q) / 5.0) * 0.25, 1),
            "rationale": "Assumes you don't know your talent or birth zip code—maximizing the worst-off quintile's floor (Q1) before allowing top inequality.",
        },
        {
            "id": "harsanyi_utilitarian",
            "name": "Harsanyi Expected-Utility / Mohist Balance",
            "accent": "#10b981",
            "quintiles": harsanyi_q,
            "floor_q1": harsanyi_q[0],
            "mean_welfare": round(sum(harsanyi_q) / 5.0, 1),
            "gini": _gini(harsanyi_q),
            "veil_score": round((sum(harsanyi_q) / 5.0) * 0.65 + harsanyi_q[0] * (0.35 * (risk / 100.0)), 1),
            "rationale": "Behind the Veil with 1-in-5 equiprobability, maximizes average expected welfare balanced against marginal utility of income.",
        },
        {
            "id": "nozick_entitlement",
            "name": "Nozickian Entitlement / Self-Ownership",
            "accent": "#fb7185",
            "quintiles": nozick_q,
            "floor_q1": nozick_q[0],
            "mean_welfare": round(sum(nozick_q) / 5.0, 1),
            "gini": _gini(nozick_q),
            "veil_score": round((sum(nozick_q) / 5.0) * 0.45 + (100.0 - luck) * 0.55 - (risk * 0.22), 1),
            "rationale": "Rejects end-state pattern redistribution if holdings arose via just acquisition & voluntary exchange—treating forced taxation like labor coercion.",
        },
    ]
    contracts_sorted = sorted(contracts, key=lambda c: c["veil_score"], reverse=True)

    sen_capabilities_floor = round((rawls_q[0] * 0.6 + harsanyi_q[0] * 0.4) * 1.05, 1)
    ubuntu_solidarity_index = round(max(10.0, 100.0 - _gini(rawls_q) * 120.0 + luck * 0.15), 1)

    return {
        "mode": "veil",
        "winner": contracts_sorted[0],
        "contracts": contracts,
        "quintile_labels": ["Q1 Bottom 20%", "Q2 Lower-Mid", "Q3 Middle", "Q4 Upper-Mid", "Q5 Top 20%"],
        "sen_capabilities_floor": sen_capabilities_floor,
        "ubuntu_solidarity_index": ubuntu_solidarity_index,
        "expected_utility_rawls": crra_utility(rawls_q, risk),
        "expected_utility_harsanyi": crra_utility(harsanyi_q, risk),
        "critique": (
            f"At risk aversion {risk:.0f}% and birth-luck weight {luck:.0f}%, behind the Veil of Ignorance rational choosers prefer "
            f"{contracts_sorted[0]['name']} (Q1 Floor = {contracts_sorted[0]['floor_q1']}, Mean = {contracts_sorted[0]['mean_welfare']}, Gini = {contracts_sorted[0]['gini']}). "
            "Notice Amartya Sen's twist: goods aren't enough—you must compare actual Capabilities (health, literacy, mobility), echoing Ubuntu ('I am because we are')."
        ),
    }
