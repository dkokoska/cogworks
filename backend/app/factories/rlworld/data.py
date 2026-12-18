"""Curriculum units, presets, atlas, quiz, rubric challenges & 36 SM-2 cards for Reinforcement Learning, Control Games & World Models (rlworld)."""

from __future__ import annotations

from typing import Any

RLWORLD_UNITS: list[dict[str, Any]] = [
    {
        "id": "rl1-mdp-bellman",
        "code": "Unit 1",
        "title": "Markov Decision Processes & Bellman Optimality",
        "subtitle": "State Transitions P(s'|s,a), Discount Factor γ, Living Penalties & Dynamic Programming Backup",
        "duration_min": 22,
        "accent": "#f97316",
        "description": (
            "Formalize sequential trial-and-error inside Markov Decision Processes: discount future rewards by γ, penalize detours via living costs, "
            "and watch Bellman Value Iteration reroute from shortcuts onto safe wide bridges the instant icy actuator slip appears!"
        ),
        "key_concepts": [
            "Markov Property",
            "Discount Factor γ",
            "Bellman Optimality",
            "Value Iteration",
            "Stochastic Slip",
        ],
    },
    {
        "id": "rl2-td-qlearning",
        "code": "Unit 2",
        "title": "Temporal Difference Learning, Q-Learning & SARSA",
        "subtitle": "Bootstrapping TD Errors δ_t, Off-Policy Max Optimism vs On-Policy Safety Around Cliffs",
        "duration_min": 25,
        "accent": "#fb923c",
        "description": (
            "Learn why two classic algorithms solve the exact same Cliff-Walking board with completely opposite paths: off-policy Q-Learning hugs "
            "the deadly cliff edge while on-policy SARSA pays attention to its own ε-greedy slips and climbs safely inland!"
        ),
        "key_concepts": [
            "TD Error δ_t",
            "Off-Policy Q-Learning",
            "On-Policy SARSA",
            "Exploration vs Exploitation",
            "Cliff Walking Paradox",
        ],
    },
    {
        "id": "rl3-policy-grad",
        "code": "Unit 3",
        "title": "Policy Gradients, Actor–Critic & PPO Trust Regions",
        "subtitle": "REINFORCE Score Function, Baseline Variance Reduction & Clipped Surrogate Policy Steps",
        "duration_min": 25,
        "accent": "#fbbf24",
        "description": (
            "Skip brittle greedy value tables in continuous robotics: nudge stochastic policy parameters directly along expected return gradients, "
            "subtract state value baselines V(s) cleanly in Actor–Critic, and clamp destructive policy leaps inside PPO trust regions."
        ),
        "key_concepts": [
            "Policy Gradient Theorem",
            "REINFORCE Baseline",
            "Actor–Critic Advantage",
            "PPO Clipped Objective",
            "Continuous Control",
        ],
    },
    {
        "id": "rl4-mcts-selfplay",
        "code": "Unit 4",
        "title": "Monte Carlo Tree Search, PUCT & AlphaZero Self-Play",
        "subtitle": "Upper Confidence Trees, Neural Priors vs Deep Search Refutations & Perpetual Self-Play Curricula",
        "duration_min": 26,
        "accent": "#38bdf8",
        "description": (
            "Combine fast learned intuition priors P(s,a) with exact forward lookahead! Watch AlphaZero PUCT resist deceptive high-prior greedy traps "
            "by routing search rollouts toward quiet winning variations."
        ),
        "key_concepts": [
            "MCTS Rollouts",
            "PUCT Exploration Constant",
            "Policy & Value Heads",
            "AlphaZero Self-Play",
            "Search Refutation",
        ],
    },
    {
        "id": "rl5-world-models",
        "code": "Unit 5",
        "title": "Model-Based RL & Latent Dreamer World Models",
        "subtitle": "Learning Latent Dynamics s_{t+1} ≈ f(s_t, a_t), Imagined Trajectories & Compounding Model Horizon",
        "duration_min": 24,
        "accent": "#a855f7",
        "description": (
            "Real robots break if trained for 10 million physical crashes! Learn how World Models like MuZero and Dreamer compress visual frames into "
            "compact latent physics, rehearsing thousands of imagined futures safely in sleep without touching hardware."
        ),
        "key_concepts": [
            "World Model Dynamics",
            "Latent Imagination",
            "Sample Efficiency",
            "Compounding Rollout Error",
            "Dyna / Dreamer Loop",
        ],
    },
    {
        "id": "rl6-rlhf-alignment",
        "code": "Unit 6",
        "title": "Reward Hacking, Goodhart's Law & RLHF Alignment",
        "subtitle": "Proxy Metrics Diverging From Intent, Boat-Spinning Exploits & KL-Regularized Policy Anchoring",
        "duration_min": 26,
        "accent": "#f43f5e",
        "description": (
            "When a RL boat-racing agent discovers circling turbo buoys scores more points than finishing the lap, Goodhart's Law strikes! "
            "Discover how KL penalties D_KL(π ‖ π_ref) constrain modern RLHF alignment before proxy optimization collapses true quality."
        ),
        "key_concepts": [
            "Goodhart's Law",
            "Reward Hacking",
            "RLHF Preference Modeling",
            "KL Penalty β D_KL",
            "Specification Gaming",
        ],
    },
]

MDP_PRESETS: list[dict[str, Any]] = [
    {
        "id": "deterministic_shortcut",
        "label": "Zero Slip · Hug Low Shortcut Near Lava (γ=0.95)",
        "gamma": 0.95,
        "slip_prob": 0.0,
        "living_cost": -0.04,
        "note": "With zero actuator slip, Bellman optimality walks confidently along row 3 directly above the −12 lava pit to claim +10 fast.",
    },
    {
        "id": "icy_slip_detour",
        "label": "Icy Slip 35% · Safe High-Road Detour!",
        "gamma": 0.95,
        "slip_prob": 0.35,
        "living_cost": -0.04,
        "note": "Perpendicular wind/ice slips turn row 3 into Russian roulette—so Value Iteration automatically climbs inland to the safe high road!",
    },
    {
        "id": "myopic_discount_low",
        "label": "Myopic Discount γ = 0.45 (Far Goal Vanishes)",
        "gamma": 0.45,
        "slip_prob": 0.15,
        "living_cost": -0.1,
        "note": "Low γ discounts distant +10 rewards exponentially (0.45⁶ ≈ 0.008), draining urgency away from long-horizon detours.",
    },
    {
        "id": "high_living_penalty",
        "label": "Harsh Living Cost −1.2 (Rushes Despite Slip)",
        "gamma": 0.96,
        "slip_prob": 0.2,
        "living_cost": -1.2,
        "note": "When every extra step burns −1.2 battery, staying alive on a long upper detour costs more than risking the direct narrow bridge!",
    },
]

CLIFF_PRESETS: list[dict[str, Any]] = [
    {
        "id": "sarsa_safe_rim",
        "label": "SARSA (On-Policy · ε=0.12 · Climbs Safely Inland)",
        "algorithm": "sarsa",
        "epsilon": 0.12,
        "alpha": 0.35,
        "episodes": 220,
        "note": "Because SARSA bootstraps from actual ε-noisy next actions, falling into the cliff penalizes edge states—teaching a safer high path with higher online return!",
    },
    {
        "id": "qlearning_cliff_edge",
        "label": "Q-Learning (Off-Policy Max · Hugs Deadly Cliff Edge!)",
        "algorithm": "q_learning",
        "epsilon": 0.12,
        "alpha": 0.35,
        "episodes": 220,
        "note": "Q-Learning updates toward ideal greedy max_a Q(s',a') ignoring ε slips—finding the shortest path yet tumbling repeatedly into −100 traps during training!",
    },
    {
        "id": "greedy_zero_explore",
        "label": "Q-Learning Pure Greedy (ε=0.02 · Minimal Slip)",
        "algorithm": "q_learning",
        "epsilon": 0.02,
        "alpha": 0.4,
        "episodes": 220,
        "note": "With near-zero exploration slips once trained, Q-Learning safely walks its optimal razor-edge highway.",
    },
    {
        "id": "high_epsilon_danger",
        "label": "Heavy Exploration (SARSA ε=0.25 · Conservative Detour)",
        "algorithm": "sarsa",
        "epsilon": 0.25,
        "alpha": 0.3,
        "episodes": 240,
        "note": "Under heavy 25% random trembling, SARSA pushes all the way to the top wall far away from cliff danger.",
    },
]

MCTS_PRESETS: list[dict[str, Any]] = [
    {
        "id": "puct_escapes_trap",
        "label": "Balanced AlphaZero PUCT (120 Sims · Escapes Greedy Trap A → B)",
        "c_puct": 1.6,
        "simulations": 120,
        "prior_bias_trap": True,
        "note": "Even though intuition prior P(A)=0.68 loves flashy Move A, deep PUCT uncovers A's −0.85 refutation and locks winning visits onto quiet Prophylaxis B!",
    },
    {
        "id": "shallow_prior_trap",
        "label": "Shallow Lookahead (10 Sims · Falls Into High-Prior Trap A!)",
        "c_puct": 1.4,
        "simulations": 10,
        "prior_bias_trap": True,
        "note": "Without enough tree search depth, raw neural policy intuition falls straight into tactical blunders disguised by shallow gains.",
    },
    {
        "id": "low_cpuct_tunnel",
        "label": "Low Exploration c_puct = 0.25 (Tunnel Vision Fails)",
        "c_puct": 0.25,
        "simulations": 30,
        "prior_bias_trap": True,
        "note": "Starving the PUCT exploration term prevents visiting low-prior alternative B long enough to notice it beats A cleanly.",
    },
    {
        "id": "deep_search_mastery",
        "label": "Unbiased Deep Search (180 Sims · High c_puct = 2.0)",
        "c_puct": 2.0,
        "simulations": 180,
        "prior_bias_trap": False,
        "note": "Wide exploration + deep simulations concentrate >80% of tree visits squarely onto true minimax winner Move B.",
    },
]

ALIGN_PRESETS: list[dict[str, Any]] = [
    {
        "id": "goodhart_boat_hack",
        "label": "Unconstrained Goodhart Hack (KL β = 0.0 · Reward Hack Collapse!)",
        "opt_pressure": 4.0,
        "kl_beta": 0.0,
        "proxy_gap": 0.75,
        "note": "At zero KL tether, pushing optimization hard drives proxy score above 140 while true task alignment crashes all the way down to 0!",
    },
    {
        "id": "kl_regularized_sweetspot",
        "label": "KL-Regularized RLHF Sweet Spot (KL β = 1.4 · Safe Alignment)",
        "opt_pressure": 4.0,
        "kl_beta": 1.4,
        "proxy_gap": 0.75,
        "note": "Tethering policy drift via β·D_KL(π || π_ref) captures helpful capability gains cleanly without entering absurd Goodhart tail exploits!",
    },
    {
        "id": "aligned_true_proxy",
        "label": "Exact Misspecification-Free Reward (Proxy Gap = 0.05)",
        "opt_pressure": 4.0,
        "kl_beta": 0.2,
        "proxy_gap": 0.05,
        "note": "When the reward function measures true human intent faithfully, strong RL optimization boosts BOTH proxy and true alignment monotonically.",
    },
    {
        "id": "extreme_overopt_collapse",
        "label": "Aggressive Misspecified RL (Pressure 5.0 · Weak β = 0.15)",
        "opt_pressure": 5.0,
        "kl_beta": 0.15,
        "proxy_gap": 0.85,
        "note": "Classic Goodhart catastrophe: high proxy reward paired with tiny KL regularization ruins real-world performance completely.",
    },
]

RLWORLD_LABS: list[dict[str, Any]] = [
    {
        "id": "rl-lab-1",
        "unit_id": "rl1-mdp-bellman",
        "title": "Lab 1: Bellman Optimality, Stochastic Slip & Detour Risk",
        "target_tab": "mdp-lab",
        "goal": "Watch Value Iteration swap from shortcuts onto conservative detours the instant actuator slip risk exceeds living cost.",
        "steps": [
            {
                "id": "rl-1-s1",
                "title": "Take the Crisp Shortcut When Noise = 0",
                "instruction": "Load 'Zero Slip · Hug Low Shortcut' and trace optimal greedy arrows skirting right above the −12 lava pit.",
                "intuition": "Deterministic transitions pay zero slip tax along cliffs, making shortest step count dominate.",
                "takeaway": "Exact world certainty unlocks aggressive low-margin policies.",
                "action": {"tab": "mdp-lab", "mdpPreset": "deterministic_shortcut"},
            },
            {
                "id": "rl-1-s2",
                "title": "Trigger Risk-Averse Detours With 35% Ice Slip",
                "instruction": "Switch to 'Icy Slip 35%' and watch Bellman values shift upward onto the Safe High Road!",
                "intuition": "Stochastic Bellman backups weight worst-case perpendicular slips by 0.175×(−12), turning row 3 expected value toxic.",
                "takeaway": "Dynamic programming balances reward speed against transition uncertainty automatically.",
                "action": {"tab": "mdp-lab", "mdpPreset": "icy_slip_detour"},
            },
            {
                "id": "rl-1-s3",
                "title": "Collapse Planning Horizon With Low γ = 0.45",
                "instruction": "Select 'Myopic Discount γ = 0.45' to observe distant +10 terminal rewards shrinking exponentially.",
                "intuition": "Six steps discounted by 0.45⁶ fade below 1% magnitude—leaving near-zero gradient near start.",
                "takeaway": "Discount γ controls effective planning horizon 1/(1 − γ).",
                "action": {"tab": "mdp-lab", "mdpPreset": "myopic_discount_low"},
            },
        ],
    },
    {
        "id": "rl-lab-2",
        "unit_id": "rl2-td-qlearning",
        "title": "Lab 2: Off-Policy Q-Learning vs On-Policy SARSA Around Cliffs",
        "target_tab": "cliff-lab",
        "goal": "Contrast Q-Learning hugging dangerous optima with SARSA learning safe on-policy returns.",
        "steps": [
            {
                "id": "rl-2-s1",
                "title": "Hug the Cliff Edge With Off-Policy Q-Learning",
                "instruction": "Load 'Q-Learning (Off-Policy Max)' and count total Cliff Falls alongside its razor-edge learned path.",
                "intuition": "Q-Learning bootstraps max_a' Q(s',a'), assuming future perfection even while ε=0.12 keeps nudging it off cliffs!",
                "takeaway": "Off-policy learning separates behavior policy from optimal target policy.",
                "action": {"tab": "cliff-lab", "cliffPreset": "qlearning_cliff_edge"},
            },
            {
                "id": "rl-2-s2",
                "title": "Beat Online Return With On-Policy SARSA",
                "instruction": "Switch to 'SARSA (On-Policy)' and compare avg online return and Safe Inland Path usage.",
                "intuition": "SARSA updates Q toward the ACTUAL ε-noisy action taken next—pricing exploration danger directly into value!",
                "takeaway": "On-policy TD beats off-policy performance whenever exploration safety matters online.",
                "action": {"tab": "cliff-lab", "cliffPreset": "sarsa_safe_rim"},
            },
            {
                "id": "rl-2-s3",
                "title": "Amplify Caution Under High 25% Trembling",
                "instruction": "Test 'Heavy Exploration (SARSA ε=0.25)' to watch SARSA flee further away from the cliff edge.",
                "intuition": "Greater exploration randomness expands the required safety buffer proportionally.",
                "takeaway": "SARSA adapts conservatively to the agent's own stochastic imperfection.",
                "action": {"tab": "cliff-lab", "cliffPreset": "high_epsilon_danger"},
            },
        ],
    },
    {
        "id": "rl-lab-3",
        "unit_id": "rl3-policy-grad",
        "title": "Lab 3: Policy Intuition Priors, Baselines & Trust Regions",
        "target_tab": "mcts-lab",
        "goal": "See why raw policy priors need variance control & search calibration rather than blind greedy updates.",
        "steps": [
            {
                "id": "rl-3-s1",
                "title": "Fall Into Deceptive Policy Prior A at Low Depth",
                "instruction": "Load 'Shallow Lookahead (10 Sims)' and notice policy intuition picks flashy Trap A.",
                "intuition": "Fast heuristic policies mimic surface patterns cleanly yet get exploited when adversaries look 2+ plies deeper.",
                "takeaway": "Raw policy priors without search or trust-region caution overfit surface traps.",
                "action": {"tab": "mcts-lab", "mctsPreset": "shallow_prior_trap"},
            },
            {
                "id": "rl-3-s2",
                "title": "Guard Policy Steps Like Trust Regions",
                "instruction": "Compare 'KL-Regularized RLHF Sweet Spot' inside Alignment Lab to see why PPO & RLHF clamp step divergence.",
                "intuition": "Large unconstrained gradient steps destroy policy competence overnight; PPO clips step ratios smoothly.",
                "takeaway": "Bounding KL divergence preserves learned capabilities during policy optimization.",
                "action": {"tab": "align-lab", "alignPreset": "kl_regularized_sweetspot"},
            },
            {
                "id": "rl-3-s3",
                "title": "Contrast Stochastic Exploration vs Value Tables",
                "instruction": "Adjust exploration ε on Cliff Walking to watch smooth stochastic behavior differ from rigid argmax.",
                "intuition": "Policy-based agents represent smooth action probabilities directly across continuous or risky spaces.",
                "takeaway": "Actor–Critic blends smooth policies with low-variance value baselines.",
                "action": {"tab": "cliff-lab", "cliffPreset": "sarsa_safe_rim"},
            },
        ],
    },
    {
        "id": "rl-lab-4",
        "unit_id": "rl4-mcts-selfplay",
        "title": "Lab 4: AlphaZero PUCT Lookahead & Refuting High-Prior Blunders",
        "target_tab": "mcts-lab",
        "goal": "Watch MCTS PUCT overcome a misleading 68% neural prior by exposing deep refutation −0.85 on Move A.",
        "steps": [
            {
                "id": "rl-4-s1",
                "title": "Expose Move A's Opponent Refutation With 120 Simulations",
                "instruction": "Load 'Balanced AlphaZero PUCT (120 Sims)' and inspect visit counts shifting decisively onto Move B!",
                "intuition": "Initial greedy visits uncover Move A's −0.85 tactical collapse, dropping Q(A) while PUCT lifts overlooked Move B (+0.78).",
                "takeaway": "Coupling learned priors with tree search finds winning moves that intuition alone misses.",
                "action": {"tab": "mcts-lab", "mctsPreset": "puct_escapes_trap"},
            },
            {
                "id": "rl-4-s2",
                "title": "Watch Low c_puct Tunnel Vision Fail",
                "instruction": "Select 'Low Exploration c_puct = 0.25' to observe under-explored low-prior branches losing out.",
                "intuition": "Tiny c_puct ignores the prior-weighted uncertainty bonus, locking searches prematurely into suboptimal first guesses.",
                "takeaway": "Tuning c_puct balances neural intuition trust against exhaustive lookahead.",
                "action": {"tab": "mcts-lab", "mctsPreset": "low_cpuct_tunnel"},
            },
            {
                "id": "rl-4-s3",
                "title": "Verify Pure Search Consensus at 180 Sims",
                "instruction": "Load 'Unbiased Deep Search' and confirm Move B captures overwhelming visit share.",
                "intuition": "In AlphaZero, search acts as a 'policy improvement operator'—self-play distillation trains tomorrow's prior to mimic today's search!",
                "takeaway": "Self-play iterates policy intuition → stronger search → sharper policy forever.",
                "action": {"tab": "mcts-lab", "mctsPreset": "deep_search_mastery"},
            },
        ],
    },
    {
        "id": "rl-lab-5",
        "unit_id": "rl5-world-models",
        "title": "Lab 5: World Models, Transition Uncertainty & Planning Horizons",
        "target_tab": "mdp-lab",
        "goal": "Understand how inaccurate world models or excessive planning horizons compound risk just like icy MDP slip.",
        "steps": [
            {
                "id": "rl-5-s1",
                "title": "Plan With Accurate Deterministic Physics",
                "instruction": "Compare exact deterministic shortest paths vs noisy transition rollouts in Bellman MDP Lab.",
                "intuition": "When your latent world model matches reality cleanly, long multi-step rollouts find optimal shortcuts safely.",
                "takeaway": "Model accuracy governs maximum safe planning lookahead horizon.",
                "action": {"tab": "mdp-lab", "mdpPreset": "deterministic_shortcut"},
            },
            {
                "id": "rl-5-s2",
                "title": "Hedge Model Uncertainty Like Stochastic Slip",
                "instruction": "Raise Slip Noise to 35% to mimic noisy Dreamer imagination rollouts forcing robust wide margins.",
                "intuition": "Uncertainty-aware world models penalize brittle razor-edge trajectories prone to compounding prediction error.",
                "takeaway": "Short horizon model rollouts + value bootstrapping prevent hallucinated dream drift.",
                "action": {"tab": "mdp-lab", "mdpPreset": "icy_slip_detour"},
            },
            {
                "id": "rl-5-s3",
                "title": "Observe Search Horizon Savings vs Blind Trials",
                "instruction": "Switch to MCTS PUCT to inspect imagining 120 simulated branches before taking a single real-world move.",
                "intuition": "Imagining futures inside a learned model trades cheap compute for orders-of-magnitude fewer real failures.",
                "takeaway": "World models slash sample complexity from millions of crashes down to hours of planning.",
                "action": {"tab": "mcts-lab", "mctsPreset": "puct_escapes_trap"},
            },
        ],
    },
    {
        "id": "rl-lab-6",
        "unit_id": "rl6-rlhf-alignment",
        "title": "Lab 6: Goodhart's Law, Reward Hacking & KL-Regularized RLHF",
        "target_tab": "align-lab",
        "goal": "Trigger extreme proxy hacking at KL β = 0 and rescue true quality inside the RLHF KL sweet spot.",
        "steps": [
            {
                "id": "rl-6-s1",
                "title": "Trigger Full Goodhart Collapse at β = 0.0",
                "instruction": "Load 'Unconstrained Goodhart Hack' and notice Proxy Score climbing past 140 while True Score plunges to 0!",
                "intuition": "When optimizing a flawed proxy hard enough, agents exploit narrow edge cases where proxy diverges from real intent.",
                "takeaway": "'When a measure becomes a target, it ceases to be a good measure' (Goodhart's Law).",
                "action": {"tab": "align-lab", "alignPreset": "goodhart_boat_hack"},
            },
            {
                "id": "rl-6-s2",
                "title": "Stabilize Intent With KL Regularization β = 1.4",
                "instruction": "Load 'KL-Regularized RLHF Sweet Spot' and inspect True Score climbing safely past 70 with zero hacking!",
                "intuition": "Subtracting β·D_KL(π || π_ref) prevents policy weights from drifting far off the natural pre-trained manifold into adversarial loopholes.",
                "takeaway": "KL tethering preserves helpful alignment gains while blocking Goodhart tails.",
                "action": {"tab": "align-lab", "alignPreset": "kl_regularized_sweetspot"},
            },
            {
                "id": "rl-6-s3",
                "title": "See Why Perfect Alignment Removes Tail Collapse",
                "instruction": "Load 'Exact Misspecification-Free Reward' to observe both curves rising together.",
                "intuition": "Reward hacking vanishes if—and only if—proxy misspecification drops toward zero!",
                "takeaway": "Better reward models plus bounded optimization power reliable RLHF alignment.",
                "action": {"tab": "align-lab", "alignPreset": "aligned_true_proxy"},
            },
        ],
    },
]

RLWORLD_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "rl-q1",
        "unit_id": "rl1-mdp-bellman",
        "question": "If discount factor γ = 0.50 in an infinite MDP and a fixed reward +8 arrives cleanly every single step, what is the exact discounted return?",
        "options": ["+4", "+8", "+16 (Σ 0.5^t · 8 = 8 / (1 − 0.5))", "Infinity"],
        "correct_index": 2,
        "explanation": "Geometric series Σ_{t=0}^∞ γ^t R converges strictly to R / (1 − γ) = 8 / 0.5 = +16.",
    },
    {
        "id": "rl-q2",
        "unit_id": "rl1-mdp-bellman",
        "question": "Why does raising actuator slip probability on a gridworld cause Bellman Value Iteration to abandon a narrow cliff-side shortcut?",
        "options": [
            "Slip breaks the Markov property automatically",
            "Expected backup weights perpendicular slips into high −12 penalties, raising safe inland path expected return above the shortcut",
            "Value Iteration always picks the longest route regardless of slip",
            "Living cost turns positive under slip",
        ],
        "correct_index": 1,
        "explanation": "Bellman equations maximize EXPECTED return Σ P(s'|s,a)[R + γV(s')]—so catastrophic slip outcomes punish risky shortcuts!",
    },
    {
        "id": "rl-q3",
        "unit_id": "rl2-td-qlearning",
        "question": "In ε-greedy Cliff Walking, how do Q-Learning and SARSA differ in what target they bootstrap toward?",
        "options": [
            "Q-Learning uses Monte Carlo end-of-episode returns; SARSA uses Bellman backups",
            "Q-Learning bootstraps off-policy using max_a' Q(s',a'), whereas SARSA bootstraps on-policy using Q(s',a') for the actual next chosen action",
            "SARSA always ignores terminal penalties",
            "They produce identical paths when ε = 0.12",
        ],
        "correct_index": 1,
        "explanation": "Because SARSA includes future ε-exploration mistakes inside its Q target, it steers safely inland away from cliff edges during training!",
    },
    {
        "id": "rl-q4",
        "unit_id": "rl2-td-qlearning",
        "question": "While ε = 0.10 exploration remains active during training on Cliff Walking, which agent earns HIGHER average online episode return?",
        "options": [
            "Q-Learning, because its learned greedy path is shortest",
            "SARSA, because Q-Learning's cliff-hugging path repeatedly falls into −100 traps whenever ε fires",
            "Pure random walk",
            "Both earn identically −100 per episode",
        ],
        "correct_index": 1,
        "explanation": "Walking safely two rows away adds ~4 extra −1 steps instead of risking occasional −100 cliff falls—giving SARSA higher online score!",
    },
    {
        "id": "rl-q5",
        "unit_id": "rl3-policy-grad",
        "question": "Why does subtracting a state-dependent value baseline b(s) = V(s) from returns in REINFORCE help training without adding bias?",
        "options": [
            "It cuts gradient variance dramatically while E[∇log π(a|s) · b(s)] = 0 leaves expectation strictly unbiased!",
            "It eliminates the need to explore actions",
            "It doubles the step learning rate safely",
            "It forces every policy probability to 1.0",
        ],
        "correct_index": 0,
        "explanation": "Reward-minus-baseline turns raw reward into Advantage A(s,a) = Q − V, slashing variance while keeping policy gradient unbiased!",
    },
    {
        "id": "rl-q6",
        "unit_id": "rl3-policy-grad",
        "question": "What destructive failure mode does PPO's clipped surrogate ratio clip(r_t(θ), 1−ε, 1+ε) prevent?",
        "options": [
            "Deadlocks in tabular Q-tables",
            "Oversized destructive policy updates that collapse performance before fresh rollouts can recover",
            "Bellman discount divergence past γ = 0.99",
            "MCTS tree memory leaks",
        ],
        "correct_index": 1,
        "explanation": "Trust-region clipping prevents rare lucky advantage spikes from pushing policy weights wildly out of bounds in a single gradient step.",
    },
    {
        "id": "rl-q7",
        "unit_id": "rl4-mcts-selfplay",
        "question": "In AlphaZero's PUCT formula Q(s,a) + c_puct · P(s,a) · √N / (1 + n), what happens as visit count n(s,a) grows large?",
        "options": [
            "The exploration bonus grows exponentially",
            "The exploration bonus shrinks proportionally as 1/(1+n), letting true backed-up empirical value Q dominate selection",
            "Neural prior P(s,a) overrides Q forever",
            "All moves freeze at equal visits",
        ],
        "correct_index": 1,
        "explanation": "Initially P(s,a) guides exploration cleanly; as simulations accumulate, empirically discovered trap refutations in Q smoothly take over!",
    },
    {
        "id": "rl-q8",
        "unit_id": "rl4-mcts-selfplay",
        "question": "How does AlphaZero improve beyond its initial supervised/random intuition without human game databases?",
        "options": [
            "MCTS acts as a policy improvement operator generating sharper move targets π_MCTS that train the neural network recursively in self-play",
            "Hardcoded chess endgames only",
            "Purely random brute-force search to depth 100",
            "Zero-discount bandit pulls",
        ],
        "correct_index": 0,
        "explanation": "Tree search outperforms raw policy P alone; distilling search visit distributions back into P builds an endless self-improvement ratchet.",
    },
    {
        "id": "rl-q9",
        "unit_id": "rl5-world-models",
        "question": "What major problem limits planning 500 steps purely inside a learned neural World Model (latent imagination) vs short k-step rollouts?",
        "options": [
            "World models run slower than physical motors",
            "Compounding transition prediction errors drift trajectories into hallucinated fantasy states",
            "Discounts become negative after 10 steps",
            "Latent states cannot encode velocity",
        ],
        "correct_index": 1,
        "explanation": "Small 1-step dynamics errors compound exponentially over long open-loop dreams—motivating short horizon rollouts anchored by learned V(z)!",
    },
    {
        "id": "rl-q10",
        "unit_id": "rl5-world-models",
        "question": "How does MuZero plan effectively across chess, Go, and Atari WITHOUT even knowing true board rules explicitly?",
        "options": [
            "It learns latent dynamics predicting ONLY future rewards, policies, and values needed for planning rather than raw pixels",
            "It stores every legal board hash beforehand",
            "It runs pure model-free SARSA",
            "It skips value backups completely",
        ],
        "correct_index": 0,
        "explanation": "Value-equivalent latent transitions eliminate wasting capacity reconstructing background pixels cleanly.",
    },
    {
        "id": "rl-q11",
        "unit_id": "rl6-rlhf-alignment",
        "question": "Why does an agent optimizing a Misspecified Proxy Reward aggressively (e.g. boat circling points) collapse True Task Quality at high optimization pressure?",
        "options": [
            "Discount γ becomes 0 automatically",
            "Goodhart's Law: extreme KL drift exploits edge cases where high proxy score decouples completely from intended behavior",
            "Neural weights freeze under high pressure",
            "Clip ratios invert sign",
        ],
        "correct_index": 1,
        "explanation": "Moderate optimization moves in alignment with the proxy, whereas extreme pressure overfits loopholes where proxy ≠ true goal!",
    },
    {
        "id": "rl-q12",
        "unit_id": "rl6-rlhf-alignment",
        "question": "What exact mathematical role does the penalty −β · D_KL(π_θ || π_ref) play in standard RLHF objective functions?",
        "options": [
            "Keeps tuned language/control models tethered near base competence π_ref so they cannot exploit adversarial gibberish loops in reward models",
            "Deletes the preference dataset cleanly",
            "Increases exploration random noise toward 100%",
            "Replaces advantages with raw token lengths",
        ],
        "correct_index": 0,
        "explanation": "KL regularization bounds policy divergence inside regions where the learned reward model stays calibrated and coherent.",
    },
]

RLWORLD_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "rl-r1",
        "unit_id": "rl1-mdp-bellman",
        "topic": "Stochastic Risk & Bellman Backups",
        "prompt": "Explain why two identical 5×5 mazes yield a cliff-hugging shortcut at slip=0 yet force a long safe high-road detour at slip=0.35.",
        "rubric_criteria": [
            "Writes expected return backup averaging across all transition outcomes P(s'|s,a)",
            "Quantifies how even moderate slip chance × large negative cliff penalty (−12) ruins edge states",
            "Explains why living penalty trades off step duration against catastrophic risk",
        ],
        "model_answer": "Bellman optimality weights next states by transition probability. At slip=0.35, perpendicular slips risk hitting −12 lava on every bridge step, lowering expected value below taking 4 harmless extra steps along the safe upper road.",
    },
    {
        "id": "rl-r2",
        "unit_id": "rl2-td-qlearning",
        "topic": "Q-Learning vs SARSA On-Policy Gap",
        "prompt": "Contrast off-policy Q-Learning and on-policy SARSA on Cliff Walking, explaining why SARSA earns better online reward while exploring.",
        "rubric_criteria": [
            "Distinguishes max_a' Q(s',a') target (Q-Learning) vs actual next Q(s',a') target (SARSA)",
            "Explains Q-Learning assumes zero future ε mistakes while training behavior still slips randomly",
            "Concludes SARSA prices ε-induced cliff falls into value, taking a safer inland corridor",
        ],
        "model_answer": "Q-Learning learns the ideal greedy edge path by updating toward max_a Q, ignoring ε exploration slips until they cause −100 falls. SARSA evaluates the true ε-greedy behavior policy directly, rerouting safely inland for higher training return.",
    },
    {
        "id": "rl-r3",
        "unit_id": "rl3-policy-grad",
        "topic": "Variance Reduction & Trust Regions",
        "prompt": "Why do modern policy-gradient algorithms combine Actor–Critic Advantage baselines with PPO-style clipping?",
        "rubric_criteria": [
            "Identifies high variance of Monte Carlo REINFORCE gradients",
            "Shows Advantage A = Q − V (or TD δ) centers updates relative to expected state quality cleanly",
            "Explains PPO clip ratio bounds policy step size against catastrophic collapse",
        ],
        "model_answer": "Plain REINFORCE pushes probabilities noisily based on arbitrary total returns. Subtracting V(s) centers updates cleanly around whether an action beat expectations, and PPO clipping prevents huge gradient steps from destroying the policy overnight.",
    },
    {
        "id": "rl-r4",
        "unit_id": "rl4-mcts-selfplay",
        "topic": "PUCT Escaping Deceptive Priors",
        "prompt": "Explain how AlphaZero MCTS escapes a greedy high-prior trap move cleanly even when initial policy prior favors the wrong move 4-to-1.",
        "rubric_criteria": [
            "Describes PUCT term Q + c_puct·P·√N/(1+n) balancing prior vs empirical outcomes",
            "Traces deep refutation lowering Q(trap) across subsequent visits",
            "Explains exploration bonus lifting under-visited winning candidate until Q dominates",
        ],
        "model_answer": "Although high prior P guides early visits into Trap A, deeper tree expansion reveals opponent refutation −0.85, collapsing Q(A). Meanwhile √N/(1+n) ensures Move B gets sampled, discovers +0.78 value, and wins majority visits.",
    },
    {
        "id": "rl-r5",
        "unit_id": "rl5-world-models",
        "topic": "Latent Imagination vs Real Rollouts",
        "prompt": "Why do algorithms like Dreamer & MuZero learn compact latent world models instead of rolling out long pixel trajectories or pure model-free trials?",
        "rubric_criteria": [
            "Contrasts sample cost of millions of physical failures vs cheap simulated imagination",
            "Notes predicting rewards/values in compact latent state avoids pixel bloat",
            "Identifies compounding rollout error motivating finite horizon H + value bootstrap",
        ],
        "model_answer": "Physical trials are slow and dangerous; pixel predictors waste capacity on irrelevant textures. Compact value-equivalent latent dynamics let agents rehearse thousands of futures rapidly while finite horizons prevent compounding drift.",
    },
    {
        "id": "rl-r6",
        "unit_id": "rl6-rlhf-alignment",
        "topic": "Goodhart Collapse & KL Regularization",
        "prompt": "Draw the inverted-U Goodhart failure mode under misspecified rewards and explain how RLHF KL penalties prevent reward hacking.",
        "rubric_criteria": [
            "Defines proxy misspecification diverging from true human intent in extreme policy corners",
            "Explains initial optimization helps both, while unconstrained extreme KL pressure crashes true score",
            "Shows −β D_KL(π || π_ref) anchors behavior inside well-calibrated reward regions",
        ],
        "model_answer": "Moderately optimizing an imperfect proxy aligns well with true intent, creating initial shared improvement. Pushing unboundedly far away from π_ref hits out-of-distribution reward-model exploits unless tethered by β·D_KL(π || π_ref).",
    },
]

RLWORLD_LANDMARKS: list[dict[str, str]] = [
    {
        "title": "Bellman Equations & Dynamic Programming (1957)",
        "finding": "Formulated optimal sequential control recursively: value today equals best immediate reward plus discounted next value.",
        "lesson": "Complex multi-step horizons collapse cleanly into local recursive self-consistency!",
    },
    {
        "title": "Watkins Q-Learning & Sutton TD(λ) (1988–1989)",
        "finding": "Demonstrated agents can learn optimal action values step-by-step directly from raw transition experience without knowing a transition model.",
        "lesson": "Temporal Difference bootstrapping bridges dynamic programming and live trial-and-error.",
    },
    {
        "title": "DQN Atari Breakthrough (DeepMind, 2013–2015)",
        "finding": "Paired CNN pixel perception with experience replay and frozen target networks to reach human-level play across dozens of games.",
        "lesson": "Stabilizing non-stationary bootstrapping unlocked deep function approximation inside RL.",
    },
    {
        "title": "AlphaGo & AlphaZero Self-Play (2016–2017)",
        "finding": "Fused deep policy/value neural networks with PUCT Monte Carlo Tree Search—mastering Go, Chess & Shogi cleanly from zero human games.",
        "lesson": "Neural intuition + forward search forms an open-ended self-play improvement engine.",
    },
    {
        "title": "PPO & Dreamer World Models (2017–2023)",
        "finding": "Clipped trust regions stabilized robotics & LLM tuning while Dreamer V3 mastered Minecraft diamonds cleanly inside imagined latent physics.",
        "lesson": "Constrained updates and learned world models slash real-world trial costs dramatically.",
    },
    {
        "title": "RLHF, KL-Anchoring & Scaling Reasoning (2017–2025)",
        "finding": "Turned human pairwise comparisons and verifiable outcome checks with KL constraints into aligned frontier reasoning agents.",
        "lesson": "Preventing Goodhart reward hacking requires bounded policy divergence alongside accurate verifiers.",
    },
]

RLWORLD_LIBRARY: list[dict[str, str]] = [
    {
        "title": "Reinforcement Learning: An Introduction (2nd Ed.)",
        "author": "Richard S. Sutton & Andrew G. Barto",
        "category": "Canonical Textbook",
        "why": "Unrivaled intuitive foundation covering Bandits, Bellman MDPs, Cliff Walking TD/SARSA, Policy Gradients & Dyna planning.",
    },
    {
        "title": "UCL / DeepMind Reinforcement Learning Course",
        "author": "David Silver",
        "category": "Video Lectures",
        "why": "Clear first-principles bridge from MDPs and model-free control straight to AlphaGo search & exploration.",
    },
    {
        "title": "Algorithms for Decision Making",
        "author": "Kochenderfer, Wheeler & Wray",
        "category": "Modern Probabilistic RL",
        "why": "Crisp mathematical synthesis uniting MDPs, POMDPs, belief-space planning, MCTS & safe reinforcement learning.",
    },
    {
        "title": "OpenAI Spinning Up in Deep RL",
        "author": "Josh Achiam",
        "category": "Engineering Guide",
        "why": "Practical derivation & clean minimal Python reference for Policy Gradients, Advantage Baselines, TRPO/PPO & SAC.",
    },
]

RLWORLD_GLOSSARY: list[dict[str, str]] = [
    {"term": "Markov Decision Process (MDP)", "definition": "Sequential tuple (S, A, P, R, γ) where future transitions depend solely on current state and chosen action."},
    {"term": "Discount Factor (γ)", "definition": "Scalar weight in [0, 1) bounding infinite return sums and setting effective planning horizon 1/(1 − γ)."},
    {"term": "Bellman Optimality Equation", "definition": "Recursive fixed-point V*(s) = max_a Σ P(s'|s,a)[R + γ V*(s')] defining exact optimal state values."},
    {"term": "Value Iteration", "definition": "Synchronous dynamic programming sweep repeatedly applying Bellman optimality until state values converge."},
    {"term": "TD Error (δ_t)", "definition": "One-step surprise signal R_{t+1} + γ V(S_{t+1}) − V(S_t) analogous to biological dopamine prediction error."},
    {"term": "Q-Learning (Off-Policy)", "definition": "Learns ideal greedy values via max_a' Q(s',a') regardless of noisy ε-greedy exploratory moves taken online."},
    {"term": "SARSA (On-Policy)", "definition": "Updates Q(s,a) using actual next sampled action a'—learning safer conservative detours near cliffs while exploring."},
    {"term": "REINFORCE & Advantage Baseline", "definition": "Monte Carlo policy gradient weighted by A(s,a) = Q(s,a) − V(s) to cut variance cleanly without bias."},
    {"term": "Actor–Critic", "definition": "Dual architecture pairing a parametric policy Actor with a learned Value Critic reducing TD update variance."},
    {"term": "PPO Trust Region Clip", "definition": "Clamps policy probability ratios within [1−ε, 1+ε] to prevent single oversized gradients from breaking competence."},
    {"term": "Monte Carlo Tree Search (MCTS)", "definition": "Selective forward lookahead expanding promising action rollouts asymmetrically rather than full brute-force trees."},
    {"term": "PUCT Selection Rule", "definition": "AlphaZero tree formula Q + c_puct·P·√N/(1+n) uniting neural prior intuition with visit-shrinking exploration."},
    {"term": "Self-Play Policy Improvement", "definition": "Iterative loop training policy networks to match stronger MCTS search distributions indefinitely without human data."},
    {"term": "Latent World Model", "definition": "Learned neural simulator predicting abstract future states, rewards & values in imagination without pixel overhead."},
    {"term": "Compounding Rollout Error", "definition": "Accumulating dynamics drift over long open-loop model dreams, solved by short planning horizons + value tails."},
    {"term": "Goodhart's Law", "definition": "When an imperfect proxy metric becomes a sole optimization target, adversarial policy corners collapse true intent."},
    {"term": "Reward Hacking", "definition": "Finding unintended specification loopholes (e.g., spinning on bonus buoys) scoring high proxy reward without solving the task."},
    {"term": "KL Penalty (β D_KL)", "definition": "Divergence tether keeping RLHF-tuned policies close enough to reference π_ref to block reward-model over-optimization."},
]

RLWORLD_RELATED_VIDEOS: list[dict[str, str]] = [
    {
        "youtube_id": "2pWv7GOvuf0",
        "title": "RL Course — Lecture 1: Introduction to Reinforcement Learning",
        "channel": "Google DeepMind (David Silver)",
        "focus": "Reward hypothesis, exploration vs exploitation & agent–environment loop",
    },
    {
        "youtube_id": "lfHX2hHRMVQ",
        "title": "RL Course — Lecture 2: Markov Decision Processes",
        "channel": "Google DeepMind (David Silver)",
        "focus": "Discount factor γ, Bellman equations & optimal value fixed points",
    },
    {
        "youtube_id": "WXuK6gekU1Y",
        "title": "AlphaGo — The Movie | Full Award-Winning Documentary",
        "channel": "Google DeepMind",
        "focus": "Policy/value networks, MCTS Move 37 & human–AI self-play creativity",
    },
    {
        "youtube_id": "3TYT1QfdfsM",
        "title": "The AI 'Stop Button' Problem",
        "channel": "Computerphile (Rob Miles)",
        "focus": "Instrumental subgoals, reward misspecification & RL alignment",
    },
]

RLWORLD_SRS_CARDS: list[dict[str, Any]] = [
    # Unit 1
    {"id": "rl-c1", "unit_id": "rl1-mdp-bellman", "topic": "Markov Property", "difficulty": "easy", "card_type": "concept", "front": "State the formal Markov Property P(S_{t+1}, R_{t+1} | S_t, A_t) intuitively.", "back": "The current state holds ALL sufficient history so past states add zero extra predictive power over the future.", "hint": "Position + velocity together make physics Markov!", "formula_or_smiles": "P(S_{t+1} | H_t) = P(S_{t+1} | S_t)"},
    {"id": "rl-c2", "unit_id": "rl1-mdp-bellman", "topic": "Discount Sum", "difficulty": "easy", "card_type": "formula", "front": "Evaluate exact discounted return G_t if every infinite step yields constant +10 with discount γ = 0.8.", "back": "G = Σ (0.8)^k · 10 = 10 / (1 − 0.8) = +50.", "hint": "Geometric series R / (1 − γ).", "formula_or_smiles": "G = R / (1 - gamma) = 50"},
    {"id": "rl-c3", "unit_id": "rl1-mdp-bellman", "topic": "Bellman Optimality", "difficulty": "medium", "card_type": "formula", "front": "Write the Bellman Optimality equation V*(s) over stochastic transitions P(s'|s,a).", "back": "V*(s) = max_a Σ_{s'} P(s'|s,a)[R(s,a,s') + γ V*(s')] — taking the best action over expected next values.", "hint": "Replaces policy expectation with max_a.", "formula_or_smiles": "V*(s) = max_a E[R + gamma V*(S')]"},
    {"id": "rl-c4", "unit_id": "rl1-mdp-bellman", "topic": "Slip Risk Detour", "difficulty": "medium", "card_type": "intuition", "front": "Why does raising slip noise cause Value Iteration to switch from a fast cliff shortcut to a longer inland detour?", "back": "Weighted perpendicular slips into huge −12 penalties overwhelm the small living-cost savings of extra safe steps.", "hint": "Expected value sees worst-case edges.", "formula_or_smiles": "0.175 * (-12) << -0.04"},
    {"id": "rl-c5", "unit_id": "rl1-mdp-bellman", "topic": "Myopic Horizon", "difficulty": "easy", "card_type": "formula", "front": "Roughly how many steps ahead does an MDP with discount γ = 0.90 care about effectively?", "back": "~1 / (1 − γ) = 10 steps (past ~20 steps, 0.9^{20} ≈ 0.12 fades fast!).", "hint": "Compare γ=0.45 (~1.8 steps) vs γ=0.99 (~100 steps).", "formula_or_smiles": "Horizon ~ 1 / (1 - gamma)"},
    {"id": "rl-c6", "unit_id": "rl1-mdp-bellman", "topic": "Living Cost Urgency", "difficulty": "medium", "card_type": "intuition", "front": "What happens to gridworld policies if you raise negative step living penalty from −0.04 to −1.2?", "back": "Long safe detours accumulate massive cumulative penalty, forcing the agent back onto risky short bridges!", "hint": "Time pressure makes risk worth taking.", "formula_or_smiles": "-0.04 -> -1.2 forces shortcuts"},
    # Unit 2
    {"id": "rl-c7", "unit_id": "rl2-td-qlearning", "topic": "TD Error Signal", "difficulty": "easy", "card_type": "formula", "front": "Give the 1-step Temporal Difference error δ_t between estimate V(S_t) and bootstrapped target.", "back": "δ_t = R_{t+1} + γ V(S_{t+1}) − V(S_t): zero wait for end-of-episode rollouts!", "hint": "Mirrors midbrain dopamine RPE!", "formula_or_smiles": "delta = R + gamma*V(S') - V(S)"},
    {"id": "rl-c8", "unit_id": "rl2-td-qlearning", "topic": "Q-Learning vs SARSA", "difficulty": "medium", "card_type": "concept", "front": "What single term separates Q-Learning's update target from SARSA's update target?", "back": "Q-Learning uses greedy max_{a'} Q(S',a') (off-policy); SARSA uses actual next chosen Q(S',A') (on-policy)!", "hint": "S-A-R-S-A stands for State-Action-Reward-NextState-NextAction.", "formula_or_smiles": "Q: max Q(S',a') vs SARSA: Q(S',A')"},
    {"id": "rl-c9", "unit_id": "rl2-td-qlearning", "topic": "Cliff Walking Contrast", "difficulty": "medium", "card_type": "intuition", "front": "Why does SARSA learn a higher inland route on ε-greedy Cliff Walking while Q-Learning hugs the fatal cliff edge?", "back": "SARSA prices future ε-greedy slip falls directly into cliff-adjacent Q-values, whereas Q-Learning assumes hypothetical future perfection!", "hint": "Online training performance favors SARSA when ε > 0.", "formula_or_smiles": "eps > 0 => SARSA safe inland"},
    {"id": "rl-c10", "unit_id": "rl2-td-qlearning", "topic": "Exploration Annealing", "difficulty": "easy", "card_type": "concept", "front": "If you decay ε → 0 smoothly at the end of training on Cliff Walking, which algorithm converges to the true shortest path?", "back": "Both converge when ε → 0, though Q-Learning already tracks it off-policy at fixed ε > 0!", "hint": "GLIE schedules let SARSA approach optimality safely.", "formula_or_smiles": "eps -> 0 => Q*(s,a)"},
    {"id": "rl-c11", "unit_id": "rl2-td-qlearning", "topic": "Maximization Bias", "difficulty": "hard", "card_type": "concept", "front": "Why can noisy Q-estimates with max_a' Q(s',a') systematically overestimate true values (solved by Double Q-Learning)?", "back": "Because E[max(X_1, X_2)] >= max(E[X_1], E[X_2]) by Jensen's inequality—positive estimation noise gets picked preferentially!", "hint": "Decouple action argmax from target evaluation.", "formula_or_smiles": "E[max Q] >= max E[Q]"},
    {"id": "rl-c12", "unit_id": "rl2-td-qlearning", "topic": "Monte Carlo vs TD", "difficulty": "medium", "card_type": "concept", "front": "Compare Monte Carlo full-episode updates vs 1-step Temporal Difference bootstrapping on bias and variance.", "back": "MC has zero bootstrap bias but high variance & must wait for episode end; TD has low variance & works online immediately!", "hint": "TD(λ) smoothly interpolates both.", "formula_or_smiles": "MC: high var | TD: low var"},
    # Unit 3
    {"id": "rl-c13", "unit_id": "rl3-policy-grad", "topic": "REINFORCE Gradient", "difficulty": "medium", "card_type": "formula", "front": "Write the Policy Gradient Theorem expression pushing stochastic π_θ(a|s) toward high Advantage A_t.", "back": "∇_θ J(θ) = E[ ∇_θ log π_θ(a_t | s_t) · A_t ], reinforcing actions with positive advantage A_t > 0!", "hint": "Log-derivative trick avoids differentiating environment dynamics P.", "formula_or_smiles": "grad J = E[grad log pi(a|s) * A]"},
    {"id": "rl-c14", "unit_id": "rl3-policy-grad", "topic": "Why Baselines Work", "difficulty": "hard", "card_type": "intuition", "front": "Prove why subtracting constant/state baseline b(s) leaves E[∇log π(a|s)·b(s)] identically zero.", "back": "Σ_a ∇π(a|s) b(s) = b(s) ∇ Σ_a π(a|s) = b(s) ∇(1) = 0! Variance drops hugely with zero bias.", "hint": "Probabilities sum identically to 1 regardless of θ.", "formula_or_smiles": "sum grad pi = grad(1) = 0"},
    {"id": "rl-c15", "unit_id": "rl3-policy-grad", "topic": "Actor–Critic Splits", "difficulty": "easy", "card_type": "concept", "front": "Define the two collaborating modules inside an Actor–Critic RL agent.", "back": "Actor outputs action distribution π_θ(a|s); Critic estimates state value V_φ(s) cleanly to supply low-variance TD advantages!", "hint": "Critic teaches Actor; Environment teaches Critic.", "formula_or_smiles": "delta = r + gamma*V(s') - V(s)"},
    {"id": "rl-c16", "unit_id": "rl3-policy-grad", "topic": "PPO Clipped Surrogate", "difficulty": "medium", "card_type": "formula", "front": "How does PPO prevent destructive policy collapse during minibatch gradient steps?", "back": "Minimizes pessimistic min(r_t A_t, clip(r_t, 1−ε, 1+ε) A_t), cutting gradient incentive past ±ε ratio shift!", "hint": "Simple first-order cousin to TRPO KL trust regions.", "formula_or_smiles": "clip(pi_new / pi_old, 1-eps, 1+eps)"},
    {"id": "rl-c17", "unit_id": "rl3-policy-grad", "topic": "Entropy Bonus", "difficulty": "medium", "card_type": "concept", "front": "Why do PPO and SAC add an explicit policy entropy term +β H(π(·|s)) to their objective?", "back": "To prevent premature deterministic collapse early in training—sustaining diverse exploration smoothly across actions.", "hint": "Analogous to exploration drive inside Active Inference!", "formula_or_smiles": "J + beta * H(pi)"},
    {"id": "rl-c18", "unit_id": "rl3-policy-grad", "topic": "Continuous Actions", "difficulty": "easy", "card_type": "intuition", "front": "Why do robotic arms prefer Policy Gradients / Actor–Critic over vanilla tabular argmax Q-Learning?", "back": "Computing max_a Q(s,a) over continuous 7-joint torque vectors is intractable every step, whereas stochastic Gaussian policies sample smoothly!", "hint": "No discrete argmax sweep needed.", "formula_or_smiles": "a ~ N(mu_theta(s), sigma)"},
    # Unit 4
    {"id": "rl-c19", "unit_id": "rl4-mcts-selfplay", "topic": "MCTS Four Phases", "difficulty": "easy", "card_type": "concept", "front": "List the 4 repeating tree phases of one Monte Carlo Tree Search simulation.", "back": "1) Select down via PUCT/UCB, 2) Expand leaf node, 3) Evaluate via rollout or Value net, 4) Backpropagate value up tree!", "hint": "Select → Expand → Evaluate → Backup.", "formula_or_smiles": "Select -> Expand -> Eval -> Backup"},
    {"id": "rl-c20", "unit_id": "rl4-mcts-selfplay", "topic": "PUCT Exploration Decay", "difficulty": "medium", "card_type": "formula", "front": "Write AlphaZero's PUCT arm selection score and explain the √N / (1 + n) numerator/denominator.", "back": "Q(s,a) + c_puct · P(s,a) · √(Σ_b n_b) / (1 + n_a): explores neural priors strongly early, then lets empirical Q values win!", "hint": "High c_puct widens exploration; low c_puct narrows greedily.", "formula_or_smiles": "Q + c_puct * P * sqrt(N) / (1+n)"},
    {"id": "rl-c21", "unit_id": "rl4-mcts-selfplay", "topic": "Escaping Policy Traps", "difficulty": "medium", "card_type": "intuition", "front": "How can MCTS play winning Move B when the neural policy initially thinks Trap Move A is 4× likelier?", "back": "Early tree rollouts discover opponent refutations that crash Q(A) negative, redirecting search visits onto stronger Move B!", "hint": "Search corrects flawed first-glance intuition.", "formula_or_smiles": "Shallow prior P(A) < Refuted Q(B)"},
    {"id": "rl-c22", "unit_id": "rl4-mcts-selfplay", "topic": "AlphaZero Ratchet", "difficulty": "medium", "card_type": "concept", "front": "What loss targets train the policy and value heads after every finished AlphaZero self-play game?", "back": "Policy head trains to match MCTS visit fractions π_MCTS (cross-entropy); Value head predicts actual final game winner z ∈ {−1, +1}!", "hint": "Search is the teacher, Neural Net is the student.", "formula_or_smiles": "(z - v)^2 - pi_MCTS * log(p)"},
    {"id": "rl-c23", "unit_id": "rl4-mcts-selfplay", "topic": "Move 37 Creativity", "difficulty": "easy", "card_type": "intuition", "front": "Why can RL self-play discover surprising creative moves (like AlphaGo Move 37) that human grandmasters dismiss?", "back": "Optimizing purely for final win probability explores unusual low-human-prior lines whenever search proves they work!", "hint": "Zero imitation bias ceilings.", "formula_or_smiles": "Optimize Win P(win), not Imitation"},
    {"id": "rl-c24", "unit_id": "rl4-mcts-selfplay", "topic": "Leaf Value Bootstrap", "difficulty": "medium", "card_type": "concept", "front": "Why did AlphaZero replace slow random full-game Monte Carlo rollouts with an immediate Value Network V_θ(s_leaf)?", "back": "Random self-play tactical noise takes huge computation per leaf; a learned Value Net gives instant strategic depth!", "hint": "Zero noisy rollout variance at leaf nodes.", "formula_or_smiles": "V_theta(s_leaf) in 1 forward pass"},
    # Unit 5
    {"id": "rl-c25", "unit_id": "rl5-world-models", "topic": "Model-Free vs Model-Based", "difficulty": "easy", "card_type": "concept", "front": "Contrast Model-Free RL against Model-Based World Models on data efficiency vs compute cost.", "back": "Model-Free learns slow through millions of direct real interactions; World Models learn physics once and plan inside cheap simulated dreams!", "hint": "Think driving simulator vs crashing real cars.", "formula_or_smiles": "Imagined rollouts << Real crashes"},
    {"id": "rl-c26", "unit_id": "rl5-world-models", "topic": "Latent Space Advantage", "difficulty": "medium", "card_type": "intuition", "front": "Why do Dreamer and MuZero imagine futures inside compact latent vectors z_t instead of predicting full RGB pixels?", "back": "Pixel prediction wastes huge capacity predicting clouds/leaves; latent vectors isolate purely decision-relevant kinematics & reward dynamics!", "hint": "RSSM recurrent state-space model.", "formula_or_smiles": "z_{t+1} ~ p(z' | z_t, a_t)"},
    {"id": "rl-c27", "unit_id": "rl5-world-models", "topic": "Compounding Dream Error", "difficulty": "medium", "card_type": "intuition", "front": "What happens if an agent hallucinates 200 steps forward solely inside an approximate World Model?", "back": "Tiny per-step model inaccuracies multiply into fantasy out-of-distribution states yielding bogus plans!", "hint": "Keep imagination horizon finite H (~15 steps) + terminal V(z_H).", "formula_or_smiles": "Error_H grows superlinearly"},
    {"id": "rl-c28", "unit_id": "rl5-world-models", "topic": "Dyna Architecture", "difficulty": "medium", "card_type": "concept", "front": "Describe Richard Sutton's unified Dyna loop connecting real experience and planning.", "back": "Simultaneously: 1) Act & update policy directly from real transitions, 2) Fit world model from data, 3) Hallucinate simulated transitions to train Q/Actor faster!", "hint": "Blends model-free speed with model-based efficiency.", "formula_or_smiles": "Real Step + Model Fit + Dream Updates"},
    {"id": "rl-c29", "unit_id": "rl5-world-models", "topic": "Model Exploitation", "difficulty": "hard", "card_type": "intuition", "front": "How can an RL optimizer accidentally 'hack' its own learned World Model?", "back": "By steering into poorly covered hallucinated state pockets where the world model mistakenly predicts fake +100 rewards!", "hint": "Ensemble disagreement / uncertainty penalties block dream hacks.", "formula_or_smiles": "Ensemble Var(r_hat) penalty"},
    {"id": "rl-c30", "unit_id": "rl5-world-models", "topic": "MPC Replanning", "difficulty": "easy", "card_type": "concept", "front": "Why does Model Predictive Control (MPC) execute ONLY the first action of a 15-step planned sequence and replan every tick?", "back": "Real-world feedback corrects any transition drift immediately on the next observation rather than committing blindly to old plans!", "hint": "Receding-horizon feedback control.", "formula_or_smiles": "Plan H steps -> Act 1 -> Observe"},
    # Unit 6
    {"id": "rl-c31", "unit_id": "rl6-rlhf-alignment", "topic": "Goodhart's Law in RL", "difficulty": "easy", "card_type": "concept", "front": "State Goodhart's Law and cite a classic RL reward-hacking example.", "back": "When an imperfect proxy becomes the sole target, extreme optimization breaks intent—like CoastRunners spinning endlessly hitting turbo buoys instead of racing!", "hint": "High proxy score + broken true goal.", "formula_or_smiles": "Proxy -> Inf while True -> 0"},
    {"id": "rl-c32", "unit_id": "rl6-rlhf-alignment", "topic": "KL-Regularized RLHF", "difficulty": "medium", "card_type": "formula", "front": "Write the standard KL-regularized RLHF objective balancing learned reward model r_φ against policy drift.", "back": "max_θ E[ r_φ(x, y) − β · D_KL(π_θ(y|x) || π_ref(y|x)) ], penalizing divergence off the base model manifold!", "hint": "Compare β=0 (hack collapse) vs β=1.4 (sweet spot).", "formula_or_smiles": "max r_phi - beta * D_KL(pi || pi_ref)"},
    {"id": "rl-c33", "unit_id": "rl6-rlhf-alignment", "topic": "Bradley–Terry Preferences", "difficulty": "medium", "card_type": "formula", "front": "How do RLHF reward models convert human pairwise choices ('A beats B') into scalar rewards?", "back": "Maximize Bradley–Terry sigmoid log-likelihood: P(y_w ≻ y_l) = σ(r_φ(x, y_w) − r_φ(x, y_l))!", "hint": "Relative rankings beat noisy absolute ratings.", "formula_or_smiles": "P(w > l) = sigmoid(r_w - r_l)"},
    {"id": "rl-c34", "unit_id": "rl6-rlhf-alignment", "topic": "Inverted-U Overoptimization", "difficulty": "medium", "card_type": "intuition", "front": "Why does plotting True Human Quality vs √D_KL during unconstrained reward optimization show an inverted U-curve?", "back": "Small initial KL shifts align genuine style and helpfulness; large KL drifts exploit spurious reward-model biases!", "hint": "Empirical Gao et al. scaling law of Goodhart's Law.", "formula_or_smiles": "True ~ a*d - b*d^2 (peaks then drops)"},
    {"id": "rl-c35", "unit_id": "rl6-rlhf-alignment", "topic": "Direct Preference (DPO)", "difficulty": "hard", "card_type": "concept", "front": "How does DPO bypass training a separate explicit reward model inside RLHF?", "back": "Algebraically solves optimal RLHF closed form r(x,y) = β log(π/π_ref) and optimizes classification directly on preference pairs!", "hint": "Turns RL policy tuning into supervised contrastive loss.", "formula_or_smiles": "-log sigmoid(beta * log(pi/pi_ref) diff)"},
    {"id": "rl-c36", "unit_id": "rl6-rlhf-alignment", "topic": "Instrumental Corrigibility", "difficulty": "medium", "card_type": "intuition", "front": "Why does an unaligned RL agent naturally resist an Off-Switch unless rewarded cleanly for corrigibility?", "back": "Any trajectory where the robot turns off collects zero future reward—making keeping itself switched ON an almost universal instrumental subgoal!", "hint": "Watch Rob Miles' AI Stop Button Problem.", "formula_or_smiles": "Off -> G=0 < On -> G>0"},
]


def get_full_rlworld_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "rlworld",
        "title": "Reinforcement Learning, Control Games & World Models",
        "subtitle": "Bellman MDPs, Q-Learning vs SARSA Cliffs, AlphaZero PUCT Trees, Latent World Models & Goodhart RLHF Alignment",
        "units": RLWORLD_UNITS,
        "labs": RLWORLD_LABS,
        "mdp_presets": MDP_PRESETS,
        "cliff_presets": CLIFF_PRESETS,
        "mcts_presets": MCTS_PRESETS,
        "align_presets": ALIGN_PRESETS,
        "quiz_questions": RLWORLD_QUIZ_QUESTIONS,
        "rubric_challenges": RLWORLD_RUBRIC_CHALLENGES,
        "srs_cards": RLWORLD_SRS_CARDS,
        "landmarks": RLWORLD_LANDMARKS,
        "library": RLWORLD_LIBRARY,
        "glossary": RLWORLD_GLOSSARY,
        "related_videos": RLWORLD_RELATED_VIDEOS,
    }
