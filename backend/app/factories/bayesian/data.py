"""Curriculum units, presets, atlas, quiz, rubric challenges & 36 SM-2 cards for Active Inference, Bayesian MCMC & Causal Discovery (bayesian)."""

from __future__ import annotations

from typing import Any

BAYESIAN_UNITS: list[dict[str, Any]] = [
    {
        "id": "bay1-conjugate",
        "code": "Unit 1",
        "title": "Bayesian Updating & Conjugate Posteriors",
        "subtitle": "Prior × Likelihood Geometry, Beta–Binomial Evidence Counting & Credible Intervals",
        "duration_min": 20,
        "accent": "#818cf8",
        "description": (
            "Think of inference as shifting belief mass smoothly over parameter space. Conjugate priors turn coin flips, clinical trials, and A/B experiments into exact closed-form Beta updates α' = α + wins, β' = β + losses."
        ),
        "key_concepts": [
            "Bayes Theorem",
            "Conjugate Prior",
            "Posterior Density",
            "Effective Sample Size",
            "Credible Interval",
        ],
    },
    {
        "id": "bay2-mcmc-hmc",
        "code": "Unit 2",
        "title": "MCMC & Hamiltonian Monte Carlo",
        "subtitle": "Metropolis–Hastings Random Walks vs Symplectic Leapfrog HMC, Curvature & Effective Sample Size",
        "duration_min": 26,
        "accent": "#6366f1",
        "description": (
            "Escape high-dimensional probability ridges where naive random walks stall. Inject fictitious momentum p and follow energy gradients ∇log p(θ) with Hamiltonian dynamics so proposals glide seamlessly along narrow curves."
        ),
        "key_concepts": [
            "Metropolis–Hastings",
            "Hamiltonian Monte Carlo",
            "Leapfrog Integrator",
            "Effective Sample Size",
            "Concentration of Measure",
        ],
    },
    {
        "id": "bay3-variational",
        "code": "Unit 3",
        "title": "Variational Inference & The Free Energy Bound",
        "subtitle": "Optimizing Parametric Beliefs q(θ), KL Divergence Direction & ELBO Trade-Off",
        "duration_min": 24,
        "accent": "#a855f7",
        "description": (
            "Turn intractable posterior integrals into fast optimization! Maximize the Evidence Lower Bound (ELBO = Expected Log-Likelihood − KL(q‖p))—the exact negative Variational Free Energy linking machine learning to neuroscience."
        ),
        "key_concepts": [
            "Variational Inference",
            "ELBO Bound",
            "KL Divergence Asymmetry",
            "Mean-Field Approximation",
            "Amortized Inference",
        ],
    },
    {
        "id": "bay4-causal-do",
        "code": "Unit 4",
        "title": "Pearl's Causal DAGs, do(X) & Collider Traps",
        "subtitle": "Seeing P(Y|X) vs Intervening P(Y|do(X)), Simpson Backdoors & Berkson Collider Paradox",
        "duration_min": 25,
        "accent": "#22d3ee",
        "description": (
            "Correlation sees confounders and colliders alike blindly. Learn Judea Pearl's causal surgery—severing incoming edges to evaluate true intervention do(X), and spotting why conditioning on a common effect fabricates fake paradoxes!"
        ),
        "key_concepts": [
            "do-Calculus",
            "Backdoor Criterion",
            "Collider Bias",
            "Simpson's Paradox",
            "Mediator Overcontrol",
        ],
    },
    {
        "id": "bay5-active-inf",
        "code": "Unit 5",
        "title": "Active Inference & Expected Free Energy",
        "subtitle": "Epistemic Information Gain vs Pragmatic Goal Utility, T-Maze Foraging & Predictive Coding",
        "duration_min": 26,
        "accent": "#10b981",
        "description": (
            "Why do curious organisms investigate cues before seizing rewards? Active Inference unifies exploration and exploitation cleanly inside Expected Free Energy G(π) = Epistemic Surprise Reduction + Pragmatic Preference Risk."
        ),
        "key_concepts": [
            "Active Inference",
            "Free Energy Principle",
            "Expected Free Energy",
            "Epistemic Value",
            "Markov Blanket",
        ],
    },
    {
        "id": "bay6-bandits",
        "code": "Unit 6",
        "title": "Thompson Sampling & Explore–Exploit Regret",
        "subtitle": "Probability Matching Over Beta Posteriors, UCB1 Optimism & Non-Stationary Adaptation",
        "duration_min": 22,
        "accent": "#f59e0b",
        "description": (
            "Solve optimal sequential decision-making without wasteful fixed exploration phases. Draw hypotheses straight from live Bayesian posteriors (Thompson Sampling) to minimize logarithmic regret automatically."
        ),
        "key_concepts": [
            "Thompson Sampling",
            "Cumulative Regret",
            "UCB1 Upper Bound",
            "Explore–Exploit Trade-off",
            "Bayesian Optimization",
        ],
    },
]

MCMC_PRESETS: list[dict[str, Any]] = [
    {
        "id": "banana_hmc",
        "label": "Curved Banana Ridge · HMC Glides Cleanly",
        "target": "banana_ridge",
        "sampler": "hmc",
        "step_size": 0.14,
        "leapfrog_steps": 12,
        "note": "Momentum follows the curved gradient contours effortlessly—giving high Effective Sample Size and full U-turn exploration.",
    },
    {
        "id": "banana_mh_stuck",
        "label": "Curved Banana Ridge · MH Random Walk Stalls",
        "target": "banana_ridge",
        "sampler": "mh",
        "step_size": 0.32,
        "leapfrog_steps": 1,
        "note": "Isotropic Metropolis jumps step off the thin curved ridge constantly, forcing tiny steps with heavy autocorrelation!",
    },
    {
        "id": "bimodal_hmc",
        "label": "Two Separated Modes · HMC Exploration",
        "target": "bimodal_gauss",
        "sampler": "hmc",
        "step_size": 0.22,
        "leapfrog_steps": 10,
        "note": "High momentum proposals cross low-density probability valleys between separated Gaussian peaks.",
    },
    {
        "id": "correlated_mh",
        "label": "Tightly Correlated Ellipse · Random Walk Zig-Zag",
        "target": "correlated_diag",
        "sampler": "mh",
        "step_size": 0.28,
        "leapfrog_steps": 1,
        "note": "Strong correlation slows undirected random walks into tiny zig-zag diffusion along the diagonal.",
    },
]

CAUSAL_PRESETS: list[dict[str, Any]] = [
    {
        "id": "confounder_simpson",
        "label": "Confounder Trap (Backdoor Open → Reversal)",
        "scenario": "confounder_simpson",
        "apply_do": False,
        "condition_z": False,
        "note": "Hidden Confounder Z pushes both X and Y in opposite directions, flipping naive correlation negative despite positive true ATE = +1.5!",
    },
    {
        "id": "do_surgery_fix",
        "label": "Apply do(X) Surgery (Sever Z → X)",
        "scenario": "confounder_simpson",
        "apply_do": True,
        "condition_z": False,
        "note": "Intervening with do(X) cuts incoming arrows into X, wiping out Simpson bias cleanly to reveal exact +1.5 causation!",
    },
    {
        "id": "collider_berkson_trap",
        "label": "Collider Paradox (Conditioning on Z Invents Fake Correlation)",
        "scenario": "collider_berkson_trap",
        "apply_do": False,
        "condition_z": True,
        "note": "Even when X and Y are completely independent (True ATE = 0.0), conditioning on common effect Z opens the collider and creates fake −0.75 correlation!",
    },
    {
        "id": "mediator_indirect",
        "label": "Mediator Overcontrol (Blocking Z Hides Indirect Effect)",
        "scenario": "mediator_indirect",
        "apply_do": False,
        "condition_z": True,
        "note": "Conditioning on intermediate mediator Z on path X → Z → Y wipes out the genuine +1.2 indirect causal chain!",
    },
]

ACTIVEINF_PRESETS: list[dict[str, Any]] = [
    {
        "id": "active_epistemic_cue",
        "label": "Active Inference (Check Cue → Harvest Reward)",
        "policy_mode": "active_inference",
        "epistemic_weight": 1.0,
        "pragmatic_weight": 1.0,
        "cue_reliability": 0.92,
        "note": "Minimizing Expected Free Energy chooses the 0-reward Cue first to collapse ambiguity—lifting harvest success above 90%!",
    },
    {
        "id": "greedy_blind_gamble",
        "label": "Myopic Pragmatic Gamble (Ignores Curiosity)",
        "policy_mode": "greedy_pragmatic",
        "epistemic_weight": 0.0,
        "pragmatic_weight": 1.0,
        "cue_reliability": 0.92,
        "note": "With zero epistemic value, the agent rejects zero-reward cue checks and gambles blindly at 50/50 trap odds!",
    },
    {
        "id": "pure_curiosity_loop",
        "label": "Pure Epistemic Exploration (Zero Goal Weight)",
        "policy_mode": "pure_epistemic",
        "epistemic_weight": 1.5,
        "pragmatic_weight": 0.0,
        "cue_reliability": 0.95,
        "note": "Without pragmatic reward preferences, curiosity learns the map cleanly yet hesitates to harvest the goal.",
    },
    {
        "id": "noisy_cue_regime",
        "label": "Low Cue Reliability (Noisy Signpost 58%)",
        "policy_mode": "active_inference",
        "epistemic_weight": 1.0,
        "pragmatic_weight": 1.0,
        "cue_reliability": 0.58,
        "note": "When the signpost gives weak noisy hints, Epistemic Information Gain shrinks naturally!",
    },
]

BANDIT_PRESETS: list[dict[str, Any]] = [
    {
        "id": "thompson_optimal",
        "label": "Thompson Sampling (Beta Posterior Matching)",
        "policy": "thompson",
        "epsilon": 0.0,
        "drift_enabled": False,
        "note": "Drawing actions from live Beta posteriors balances optimistic exploration on uncertain arms with rapid exploitation.",
    },
    {
        "id": "ucb1_optimism",
        "label": "UCB1 (Optimism in Face of Uncertainty)",
        "policy": "ucb1",
        "epsilon": 0.0,
        "drift_enabled": False,
        "note": "Adding deterministic √(2 ln t / n_a) upper bounds guarantees systematic log-T regret cleanly.",
    },
    {
        "id": "greedy_stuck",
        "label": "Pure Greedy Trap (ε = 0.0 Stops Too Early)",
        "policy": "epsilon_greedy",
        "epsilon": 0.0,
        "drift_enabled": False,
        "note": "Locking onto whichever arm got an early lucky coin flip wastes massive cumulative regret on suboptimal choices!",
    },
    {
        "id": "drifting_world_thompson",
        "label": "Non-Stationary World Flip at Step 60",
        "policy": "thompson",
        "epsilon": 0.0,
        "drift_enabled": True,
        "note": "When the true best arm swaps mid-flight at t=60, discounted posteriors detect surprises and adapt cleanly.",
    },
]

BAYESIAN_LABS: list[dict[str, Any]] = [
    {
        "id": "bay-lab-1",
        "unit_id": "bay1-conjugate",
        "title": "Lab 1: Beta–Binomial Beliefs & Thompson Posteriors",
        "target_tab": "bandits-lab",
        "goal": "Watch live Beta(α, β) posterior distributions sharpen as arm wins accumulate sequentially.",
        "steps": [
            {
                "id": "bay-1-s1",
                "title": "Observe Wide Prior Uncertainty Shrink",
                "instruction": "Load 'Thompson Sampling' and inspect the tall narrow Beta peak around best Arm 3 vs broad low-count arms.",
                "intuition": "Higher sample count (α + β) sharpens variance proportionally to 1/√n—eliminating guesswork cleanly.",
                "takeaway": "Posterior width encodes exact epistemic uncertainty over hidden success probabilities.",
                "action": {"tab": "bandits-lab", "banditPreset": "thompson_optimal"},
            },
            {
                "id": "bay-1-s2",
                "title": "Expose Early-Locking Greedy Failure",
                "instruction": "Switch to 'Pure Greedy Trap (ε = 0)' and note cumulative regret climbing linearly forever!",
                "intuition": "Without uncertainty sampling, early bad luck on the true best arm locks greedy agents out permanently.",
                "takeaway": "Point estimates alone discard critical epistemic variance.",
                "action": {"tab": "bandits-lab", "banditPreset": "greedy_stuck"},
            },
            {
                "id": "bay-1-s3",
                "title": "Adapt Across Non-Stationary Shifts",
                "instruction": "Enable Non-Stationary World Flip at Step 60 and observe discounted Thompson re-discovering the swapped arm.",
                "intuition": "Forgetting factors cap effective sample memory so shifting reality can override stale priors.",
                "takeaway": "Adaptive Bayesian updating discounts ancient trials in changing environments.",
                "action": {"tab": "bandits-lab", "banditPreset": "drifting_world_thompson"},
            },
        ],
    },
    {
        "id": "bay-lab-2",
        "unit_id": "bay2-mcmc-hmc",
        "title": "Lab 2: Metropolis Random Walks vs Hamiltonian Monte Carlo",
        "target_tab": "mcmc-lab",
        "goal": "Contrast isotropic diffusion stalling on curved banana ridges against physics-guided HMC leapfrog trajectories.",
        "steps": [
            {
                "id": "bay-2-s1",
                "title": "Watch Random-Walk MH Stall on Curves",
                "instruction": "Load 'Curved Banana Ridge · MH Random Walk Stalls' and note high Lag-1 Autocorrelation and low ESS.",
                "intuition": "Circular random proposals miss thin curved manifolds in ~90% of attempts unless shrunk down to tiny crawling steps.",
                "takeaway": "High-dimensional curvature breaks naive random-walk MCMC via concentration of measure.",
                "action": {"tab": "mcmc-lab", "mcmcPreset": "banana_mh_stuck"},
            },
            {
                "id": "bay-2-s2",
                "title": "Skate Down the Ridge With HMC",
                "instruction": "Switch to 'Curved Banana Ridge · HMC Glides Cleanly' and watch Acceptance + ESS jump dramatically!",
                "intuition": "Fictitious momentum coupled with analytic ∇log p turns proposals into curved energy-conserving orbits.",
                "takeaway": "Gradient-informed physics proposals generate distant, near-independent posterior samples fast.",
                "action": {"tab": "mcmc-lab", "mcmcPreset": "banana_hmc"},
            },
            {
                "id": "bay-2-s3",
                "title": "Hop Across Bimodal Valleys",
                "instruction": "Select 'Two Separated Modes · HMC Exploration' and adjust Leapfrog Steps to span both probability peaks.",
                "intuition": "Too-short trajectories oscillate inside one basin; balanced leapfrogs bridge low-density gaps cleanly.",
                "takeaway": "Tuning step size ε and trajectory length L avoids U-turn backtracks.",
                "action": {"tab": "mcmc-lab", "mcmcPreset": "bimodal_hmc"},
            },
        ],
    },
    {
        "id": "bay-lab-3",
        "unit_id": "bay3-variational",
        "title": "Lab 3: ELBO, Variational Bounds & Surprise Minimization",
        "target_tab": "activeinf-lab",
        "goal": "Connect Variational Free Energy (ELBO) precision and uncertainty collapse inside Active Inference.",
        "steps": [
            {
                "id": "bay-3-s1",
                "title": "Decompose Expected Free Energy Into Two Drives",
                "instruction": "Load 'Active Inference (Check Cue → Harvest Reward)' and compare Epistemic vs Pragmatic terms.",
                "intuition": "Minimizing expected surprise balances reducing model entropy (epistemic gain) with matching preferred outcomes (pragmatic value).",
                "takeaway": "Both learning and goal-seeking emerge as complementary faces of one Free Energy objective.",
                "action": {"tab": "activeinf-lab", "activeInfPreset": "active_epistemic_cue"},
            },
            {
                "id": "bay-3-s2",
                "title": "Watch Cue Certainty Shrink Under Noise",
                "instruction": "Load 'Low Cue Reliability (58%)' and watch Epistemic Value drop toward zero as noise obscures the hint.",
                "intuition": "When a sensor conveys almost zero mutual information I(o; s), curious agents refuse to waste energy checking it!",
                "takeaway": "Precision-weighted information gain adapts curiosity automatically to signal quality.",
                "action": {"tab": "activeinf-lab", "activeInfPreset": "noisy_cue_regime"},
            },
            {
                "id": "bay-3-s3",
                "title": "Avoid Pure Curiosity Without Goals",
                "instruction": "Test 'Pure Epistemic Exploration (Pragmatic = 0)' to observe endless information seeking without harvesting.",
                "intuition": "Zero pragmatic preference values winning food no higher than touching a trap once everything is known.",
                "takeaway": "Homeostatic preferences provide essential grounding alongside information gain.",
                "action": {"tab": "activeinf-lab", "activeInfPreset": "pure_curiosity_loop"},
            },
        ],
    },
    {
        "id": "bay-lab-4",
        "unit_id": "bay4-causal-do",
        "title": "Lab 4: Causal Surgery do(X) & Collider Paradoxes",
        "target_tab": "causal-lab",
        "goal": "Cut incoming backdoors on Confounders and catch why conditioning on Colliders invents phantom correlations.",
        "steps": [
            {
                "id": "bay-4-s1",
                "title": "Catch Confounder Simpson Reversal",
                "instruction": "Load 'Confounder Trap' and compare Observational Effect (−0.60) against True ATE (+1.50).",
                "intuition": "Hidden node Z pushes X up while dragging Y down, painting a deceptive backward correlation in observational data.",
                "takeaway": "Conditioning alone without identifying DAG structure reverses genuine treatment signs.",
                "action": {"tab": "causal-lab", "causalPreset": "confounder_simpson"},
            },
            {
                "id": "bay-4-s2",
                "title": "Sever Backdoors With do(X) Surgery",
                "instruction": "Click 'Apply do(X) Surgery' (cutting Z → X) and verify Estimated Effect snaps to exact True ATE (+1.50)!",
                "intuition": "Physical intervention sets X externally, breaking any dependency from upstream confounders.",
                "takeaway": "Seeing P(Y|X) ≠ Doing P(Y|do(X)) whenever backdoor paths exist.",
                "action": {"tab": "causal-lab", "causalPreset": "do_surgery_fix"},
            },
            {
                "id": "bay-4-s3",
                "title": "Trigger & Fix Berkson's Collider Trap",
                "instruction": "Load 'Collider Paradox' (X → Z ← Y) and toggle Condition on Z OFF vs ON to see bias vanish/appear.",
                "intuition": "In a collider, X and Y start completely unlinked—conditioning on shared consequence Z opens 'explaining-away' bias!",
                "takeaway": "Never condition blindly on every measured variable; conditioning on colliders fabricates falsehoods.",
                "action": {"tab": "causal-lab", "causalPreset": "collider_berkson_trap"},
            },
        ],
    },
    {
        "id": "bay-lab-5",
        "unit_id": "bay5-active-inf",
        "title": "Lab 5: Active Inference T-Maze Epistemic Foraging",
        "target_tab": "activeinf-lab",
        "goal": "Contrast curious Active Inference against blind myopic utility maximizers inside uncertain worlds.",
        "steps": [
            {
                "id": "bay-5-s1",
                "title": "Compare Blind Gambling vs Cue Seeking",
                "instruction": "Toggle 'Myopic Pragmatic Gamble' vs 'Active Inference' and compare long-run harvest rates (~50% vs ~92%).",
                "intuition": "Standard RL without exploration bonus rejects 0-reward cues immediately; EFE rewards resolving hidden state entropy first.",
                "takeaway": "Epistemic action converts dangerous 50/50 ambiguity into confident exploitation.",
                "action": {"tab": "activeinf-lab", "activeInfPreset": "greedy_blind_gamble"},
            },
            {
                "id": "bay-5-s2",
                "title": "Inspect Belief Collapse After Observing Cue",
                "instruction": "Run 'Active Inference' and verify posterior belief snaps from 50/50 toward 92% confidence after checking Cue.",
                "intuition": "Entropy shrinks from ln(2) ≈ 0.69 nats down near 0.28 nats in one epistemic step.",
                "takeaway": "Actions serve as active experiments sculpting internal beliefs cleanly.",
                "action": {"tab": "activeinf-lab", "activeInfPreset": "active_epistemic_cue"},
            },
            {
                "id": "bay-5-s3",
                "title": "Balance Epistemic & Pragmatic Sliders",
                "instruction": "Slide Epistemic Curiosity down from 1.0 → 0.1 to locate exact indifference tipping point vs Immediate Gamble.",
                "intuition": "Expected Free Energy ranks competing policies continuously on common nats units.",
                "takeaway": "One unified functional governs curiosity and utility without ad-hoc ε hacks.",
                "action": {"tab": "activeinf-lab", "activeInfPreset": "active_epistemic_cue"},
            },
        ],
    },
    {
        "id": "bay-lab-6",
        "unit_id": "bay6-bandits",
        "title": "Lab 6: Regret Minimizers (Thompson vs UCB1 vs ε-Greedy)",
        "target_tab": "bandits-lab",
        "goal": "Benchmark Bayesian posterior probability matching against deterministic optimism bounds over 120 pulls.",
        "steps": [
            {
                "id": "bay-6-s1",
                "title": "Race Thompson Against UCB1",
                "instruction": "Switch cleanly between Thompson Sampling and UCB1 across 120 trials to inspect Optimal Pick % and Regret curves.",
                "intuition": "Both attain optimal O(ln T) cumulative regret, automatically fading bad arms while focusing pulls on top contenders.",
                "takeaway": "Posterior uncertainty drives sublinear regret cleanly without tuning brittle schedules.",
                "action": {"tab": "bandits-lab", "banditPreset": "thompson_optimal"},
            },
            {
                "id": "bay-6-s2",
                "title": "Check UCB1 Confidence Margin",
                "instruction": "Select UCB1 Optimism and inspect arm pick balance across early exploration steps.",
                "intuition": "UCB1 pulls rarely-tried arms whenever √(2 ln t / n_a) exceeds empirical gaps.",
                "takeaway": "Optimism in the face of uncertainty guarantees every arm gets tested proportionally.",
                "action": {"tab": "bandits-lab", "banditPreset": "ucb1_optimism"},
            },
            {
                "id": "bay-6-s3",
                "title": "Test Adaptive Non-Stationary Tracking",
                "instruction": "Toggle Non-Stationary World Flip ON and verify regret bends flat again after adapting to the post-step-60 swap.",
                "intuition": "Keeping Bayesian plasticity alive prevents permanent stagnation when world reward odds flip.",
                "takeaway": "Discounted Thompson Sampling bridges exploration theory cleanly to online non-stationary control.",
                "action": {"tab": "bandits-lab", "banditPreset": "drifting_world_thompson"},
            },
        ],
    },
]

BAYESIAN_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "bay-q1",
        "unit_id": "bay1-conjugate",
        "question": "If your prior over a coin's heads probability is Beta(2, 2) and you observe 7 Heads and 1 Tail, what exact analytical posterior emerges?",
        "options": [
            "Beta(7, 1) — ignoring prior data.",
            "Beta(9, 3) — exact pseudo-count addition α'=2+7, β'=2+1.",
            "Normal(0.875, 0.1).",
            "Beta(2, 2) unchanged.",
        ],
        "correct_index": 1,
        "explanation": "Beta priors are conjugate to Binomial likelihoods: α_post = α_prior + k_wins and β_post = β_prior + k_losses cleanly.",
    },
    {
        "id": "bay-q2",
        "unit_id": "bay1-conjugate",
        "question": "How does a Bayesian 95% Credible Interval fundamentally differ from a Frequentist 95% Confidence Interval?",
        "options": [
            "Bayesian credible intervals give the direct probability P(θ ∈ [a, b] | data) = 0.95 conditional on observed data.",
            "Bayesian intervals never use sample data.",
            "Confidence intervals always measure posterior probability of parameters directly.",
            "They are always numerically incompatible on Gaussian models.",
        ],
        "correct_index": 0,
        "explanation": "Treating parameters θ as random variables yields a genuine probability distribution over θ given your actual observations.",
    },
    {
        "id": "bay-q3",
        "unit_id": "bay2-mcmc-hmc",
        "question": "Why does isotropic Random-Walk Metropolis–Hastings fail drastically in high dimensions or along curved 'banana' manifolds?",
        "options": [
            "Because volume concentrates in thin shells away from the mode ('typical set'), so undirected jumps land outside typical density and get rejected unless step size shrinks to zero.",
            "Because Metropolis ignores likelihood ratios.",
            "Because it guarantees independent zero-autocorrelation samples.",
            "Because random walks require analytic gradients.",
        ],
        "correct_index": 0,
        "explanation": "Random spherical steps point orthogonally to thin typical-set ridges exponentially often in high dimensions, crippling Effective Sample Size.",
    },
    {
        "id": "bay-q4",
        "unit_id": "bay2-mcmc-hmc",
        "question": "How does Hamiltonian Monte Carlo (HMC) overcome slow random-walk diffusion along correlated posterior ridges?",
        "options": [
            "It throws away the target log-density.",
            "It augments θ with momentum p and integrates symplectic Leapfrog steps guided by ∇log p(θ), gliding great distances at ~65–90% acceptance!",
            "It sorts MCMC samples alphabetically.",
            "It averages prior distributions linearly.",
        ],
        "correct_index": 1,
        "explanation": "Following gradient forces converts random guesses into energy-conserving orbits hugging the high-probability typical set manifold.",
    },
    {
        "id": "bay-q5",
        "unit_id": "bay3-variational",
        "question": "Which two opposing forces balance inside the Evidence Lower Bound (ELBO) = E_q[log p(x|z)] − KL(q(z) ‖ p(z))?",
        "options": [
            "Maximizing model fit/accuracy on observations MINUS a complexity penalty pulling variational beliefs q toward the prior p.",
            "Training loss squared minus step size.",
            "Acceptance rate times leapfrog count.",
            "Mean squared error plus inverse variance.",
        ],
        "correct_index": 0,
        "explanation": "Maximizing ELBO (equivalently minimizing Variational Free Energy) fits data accurately while avoiding overfitting via Occam-razor KL complexity cost.",
    },
    {
        "id": "bay-q6",
        "unit_id": "bay3-variational",
        "question": "When fitting a unimodal Gaussian q(z) to a bimodal posterior p(z|x) by minimizing reverse KL(q ‖ p), what hallmark behavior occurs?",
        "options": [
            "Mean-averaging stretches q broad across zero density between peaks.",
            "Mode-seeking ('zero-forcing') locks q cleanly onto one high-density mode while avoiding placing mass in zero-density valleys.",
            "KL diverges uniformly to negative infinity.",
            "Variational inference runs exact MCMC transitions.",
        ],
        "correct_index": 1,
        "explanation": "Because KL(q‖p) weighs ratios log(q/p) by q, putting q > 0 where p ≈ 0 costs huge penalty—forcing q to hug a single mode tightly.",
    },
    {
        "id": "bay-q7",
        "unit_id": "bay4-causal-do",
        "question": "Graphically, what operation defines Judea Pearl's intervention do(X = x₀) on a Causal Bayesian Network?",
        "options": [
            "Adding extra edges from Z into X.",
            "Mutilating the DAG by deleting ALL incoming parent edges into X and clamping X = x₀, while keeping downstream arrows intact.",
            "Conditioning blindly on all descendants of Y.",
            "Reversing every arrow in the graph.",
        ],
        "correct_index": 1,
        "explanation": "Intervening overrides X's natural causal parents—blocking all backdoor confounding paths entering X cleanly.",
    },
    {
        "id": "bay-q8",
        "unit_id": "bay4-causal-do",
        "question": "Suppose talent (X) and looks (Y) are completely independent in the general population, yet both increase admission to an elite school Z (X → Z ← Y). What happens if you sample ONLY admitted students (conditioning on collider Z)?",
        "options": [
            "X and Y remain independent.",
            "A spurious negative correlation appears ('Berkson's Collider Bias'): knowing someone at Z lacks X implies they must possess extra Y!",
            "Z becomes independent of both X and Y.",
            "Confounding amplifies true positive causation.",
        ],
        "correct_index": 1,
        "explanation": "Unlike chains or forks—which are *blocked* by conditioning on Z—a collider (X → Z ← Y) is naturally blocked until you condition on Z, opening 'explaining-away' correlation!",
    },
    {
        "id": "bay-q9",
        "unit_id": "bay5-active-inf",
        "question": "Inside Karl Friston's Active Inference, why does an agent minimize Expected Free Energy G(π) choose a zero-reward Cue before entering a T-Maze reward arm?",
        "options": [
            "Because cues carry huge immediate food calories.",
            "Because G(π) explicitly includes Epistemic Value (Expected Information Gain) reducing ambiguity over hidden states before choosing the reward door!",
            "Because active inference maximizes expected surprise.",
            "Because KL divergence forbids ever taking pragmatic actions.",
        ],
        "correct_index": 1,
        "explanation": "Expected Free Energy combines Pragmatic risk (distance from preferred food) and Epistemic ambiguity reduction—naturally motivating exploratory information-gathering!",
    },
    {
        "id": "bay-q10",
        "unit_id": "bay5-active-inf",
        "question": "What role does a 'Markov Blanket' play separating a self-organizing agent from its external environment?",
        "options": [
            "A physical barrier blocking all photons.",
            "The set of sensory and active states conditionally decoupling internal brain states from external world states: s_int ⊥ s_ext | (sensory, active).",
            "A uniform prior distribution Beta(1,1).",
            "A Kalman forgetting coefficient.",
        ],
        "correct_index": 1,
        "explanation": "All causal exchanges between internal beliefs and outside reality pass cleanly through sensory inputs and active actuator states on the blanket.",
    },
    {
        "id": "bay-q11",
        "unit_id": "bay6-bandits",
        "question": "How does Thompson Sampling balance exploration and exploitation in a multi-armed bandit?",
        "options": [
            "Always picks whichever arm has the highest historical sample mean (ε = 0).",
            "Samples one hypothetical true mean θ_a ~ Beta(α_a, β_a) from each arm's live posterior and pulls argmax θ_a—naturally exploring wide-uncertainty arms!",
            "Flips an unbiased coin uniformly forever.",
            "Waits 1,000 pulls before updating priors.",
        ],
        "correct_index": 1,
        "explanation": "Sampling from each arm's posterior selects each option in exact proportion to its Bayesian probability of actually being the best arm.",
    },
    {
        "id": "bay-q12",
        "unit_id": "bay6-bandits",
        "question": "What asymptotic growth rate characterizes Cumulative Regret under both UCB1 and Thompson Sampling on stationary bandits?",
        "options": [
            "Linear O(T) forever like ε-greedy with constant ε.",
            "Optimal logarithmic O(ln T) (sublinear regret—meaning average per-step error converges to 0).",
            "Quadratic O(T²).",
            "Exponential O(2^T).",
        ],
        "correct_index": 1,
        "explanation": "Lai & Robbins proved no algorithm can beat Ω(ln T) asymptotically, and both Thompson Sampling and UCB1 achieve O(ln T) cleanly.",
    },
]

BAYESIAN_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "bay-rub-1",
        "unit_id": "bay1-conjugate",
        "topic": "Sequential Bayesian Updating & Prior Sensitivity",
        "prompt": "Compare a Beta(1,1) flat prior against a strong skeptical Beta(20, 20) prior across 10 observations vs 1,000 observations.",
        "rubric_criteria": [
            "Show pseudo-count update α'=α+wins, β'=β+losses",
            "Explain how strong prior weight (40 pseudo-trials) resists 10 noisy observations cleanly",
            "Show likelihood data dominates monotonically as n → 1,000",
        ],
        "model_answer": "With Beta(α, β) conjugacy, the prior behaves exactly like (α + β − 2) prior pseudo-observations. Against 10 real flips, a strong Beta(20, 20) prior carries 4× more inertia than the sample, pulling extreme small-N swings safely toward 0.5. By n = 1,000 flips, however, likelihood counts swamp 40 pseudo-trials by 25:1, ensuring independent observers converge to matching posteriors.",
    },
    {
        "id": "bay-rub-2",
        "unit_id": "bay2-mcmc-hmc",
        "topic": "Why HMC Crushes Random-Walk MH on High-Dimensional Ridges",
        "prompt": "Explain geometrically why concentration of measure defeats Metropolis–Hastings in D = 1,000 dimensions and how HMC symplectic momentum fixes it.",
        "rubric_criteria": [
            "Explain 'typical set' where differential volume r^{D−1} meets decaying density exp(−r²/2)",
            "Show isotropic spherical MH steps leave the thin typical shell almost every proposal",
            "Show gradient force ∇log p turns Leapfrog orbits tangent along the curved typical set",
        ],
        "model_answer": "In high dimensions, almost zero probability mass lives near the mode (tiny volume) or far outside (tiny density); instead it concentrates inside a narrow 'typical set' shell. Isotropic MH steps jump off-shell orthogonally unless tiny O(1/√D) steps crawl along. HMC augments θ with momentum p and integrates gradients ∇log p(θ) along energy contours—sliding huge distances tangentially around the curved manifold with ~80% acceptance.",
    },
    {
        "id": "bay-rub-3",
        "unit_id": "bay3-variational",
        "topic": "ELBO Optimization & KL(q ‖ p) Asymmetry",
        "prompt": "Derive why minimizing Variational Free Energy KL(q(z) ‖ p(z|x)) equals maximizing the ELBO, and explain the practical consequence of reverse KL mode-seeking.",
        "rubric_criteria": [
            "Expand log p(x) = ELBO(q) + KL(q(z) ‖ p(z|x))",
            "Identify ELBO = Reconstruction E_q[log p(x|z)] − Complexity KL(q(z) ‖ p(z))",
            "Contrast reverse KL zero-forcing mode hug against forward KL mass-covering",
        ],
        "model_answer": "Since marginal evidence log p(x) is constant in q and KL(q‖p) ≥ 0, ELBO forms a strict lower bound on log evidence; driving ELBO up forces KL(q‖p) down cleanly. Because reverse KL integrates q(z) log[q(z)/p(z|x)], q strongly avoids regions where p is near zero—hugging a single clean mode rather than blurring across empty valleys between multimodal peaks (as forward KL does).",
    },
    {
        "id": "bay-rub-4",
        "unit_id": "bay4-causal-do",
        "topic": "Seeing vs Intervening & The Collider Paradox",
        "prompt": "Contrast the rules for opening vs blocking confounding forks (X ← Z → Y) versus colliders (X → Z ← Y) when estimating causal effect X → Y.",
        "rubric_criteria": [
            "State confounders transmit spurious flow unless conditioned on or cut by do(X)",
            "State colliders are NATURALLY blocked and conditioning on Z OPENS spurious correlation",
            "Warn against naive 'control for everything measured' regressions",
        ],
        "model_answer": "Confounder forks X ← Z → Y leak non-causal association unconditionally, so either intervening via do(X) or adjusting/stratifying on Z closes the backdoor cleanly. Colliders X → Z ← Y work completely backwards: they start naturally d-separated, and conditioning/filtering on shared effect Z triggers 'explaining-away' Berkson bias! Blindly tossing all covariates into a regression risks opening hidden colliders and blocking mediators.",
    },
    {
        "id": "bay-rub-5",
        "unit_id": "bay5-active-inf",
        "topic": "Expected Free Energy Unifying Curiosity & Utility",
        "prompt": "Walk through how Expected Free Energy G(π) motivates checking a 0-reward T-maze Cue before picking an arm, and when it stops checking noisy cues.",
        "rubric_criteria": [
            "Separate G(π) = Epistemic Ambiguity/Info Gain term + Pragmatic Risk/Goal term",
            "Show Cue has 0 immediate reward yet large KL mutual info reducing hidden state entropy",
            "Show falling cue reliability shrinks mutual information until blind pragmatic gambles win",
        ],
        "model_answer": "Active Inference selects policies π minimizing Expected Free Energy G(π), which combines negative Epistemic Value (expected KL shift between prior and post-observation state beliefs) with Pragmatic risk against preferred food states. Checking a reliable cue earns zero immediate reward yet earns large epistemic credit by collapsing 50/50 arm uncertainty—raising step-2 reward odds near 92%. If the signpost turns noisy (~55%), information gain drops below step cost and direct action dominates cleanly.",
    },
    {
        "id": "bay-rub-6",
        "unit_id": "bay6-bandits",
        "topic": "Thompson Probability Matching vs Greedy Stagnation",
        "prompt": "Explain why pure greedy (ε=0) fails linearly on stochastic bandits and why Thompson Sampling matches optimal O(ln T) regret without hyper-parameter schedules.",
        "rubric_criteria": [
            "Show pure greedy risks permanent lock onto inferior arms from early luck",
            "Explain posterior random draws P(a = optimal) match probability matching cleanly",
            "Connect vanishing posterior variance on well-tested arms to automatic explore-to-exploit decay",
        ],
        "model_answer": "With ε=0 greedy selection, an arm whose first pull happens to lose gets locked beneath a lucky mediocre arm forever, racking up O(T) linear regret. Thompson Sampling draws candidate payoffs straight from each arm's Beta posterior: rarely-pulled arms own broad tails capable of occasionally drawing high samples, guaranteeing exploration early—while once the superior arm builds huge α+β precision, draws concentrate sharply on it to achieve O(ln T) asymptotic optimality.",
    },
]

BAYESIAN_LANDMARKS: list[dict[str, str]] = [
    {
        "title": "Thomas Bayes & Pierre-Simon Laplace — Inverse Probability (1763 / 1774)",
        "finding": "Inverted likelihood conditional probabilities into formal posterior belief updates driven by prior odds × evidence likelihood.",
        "lesson": "Inference quantifies calibrated degrees of belief updating continuously as data arrive.",
    },
    {
        "title": "Nicholas Metropolis & W.K. Hastings — Markov Chain Monte Carlo (1953 / 1970)",
        "finding": "Replaced hopeless multi-dimensional integration sums with stationary reversible random-walk Markov chains matching arbitrary targets.",
        "lesson": "Sampling proportional to unnormalized densities solves Bayes without ever computing exact marginal denominators Z.",
    },
    {
        "title": "Simon Duane & Radford Neal — Hamiltonian Monte Carlo (1987 / 2011)",
        "finding": "Embedded target log-densities as gravitational potential wells and integrated symplectic Leapfrog physics trajectories.",
        "lesson": "Gradients plus momentum turn high-dimensional MCMC from slow diffusion into effortless manifold gliding.",
    },
    {
        "title": "Judea Pearl — Structural Causal Models & do-Calculus (2000)",
        "finding": "Formalized graphical DAG d-separation, backdoor adjustment, colliders & formal algebraic rules separating Seeing from Doing.",
        "lesson": "No amount of observational big data resolves interventions without structural causal assumptions.",
    },
    {
        "title": "Karl Friston — Free Energy Principle & Active Inference (2006–Present)",
        "finding": "Unified perception (Variational ELBO minimization) and curiosity-driven action (Expected Free Energy minimization) across adaptive agents.",
        "lesson": "Curiosity and homeostatic survival emerge cleanly as complementary reductions of expected surprise.",
    },
    {
        "title": "William R. Thompson & Modern Bandit Theory (1933 / 2011)",
        "finding": "Posterior probability matching—ignored for decades—was proven asymptotically optimal O(ln T) across online recommendation and clinical trials.",
        "lesson": "Randomized draws from live Bayesian uncertainty balance explore vs exploit gracefully.",
    },
]

BAYESIAN_LIBRARY: list[dict[str, str]] = [
    {
        "title": "Statistical Rethinking (2nd Edition)",
        "author": "Richard McElreath",
        "category": "Bayesian Modeling & Causal DAGs",
        "why": "Unites HMC intuition, posterior predictive checks, colliders & causal identification effortlessly.",
    },
    {
        "title": "The Book of Why",
        "author": "Judea Pearl & Dana Mackenzie",
        "category": "Causality & do-Calculus",
        "why": "Crisp visual narrative of the Ladder of Causation, Simpson backdoors, colliders & counterfactuals.",
    },
    {
        "title": "Active Inference: The Free Energy Principle in Mind, Brain, and Behavior",
        "author": "Thomas Parr, Giovanni Pezzulo & Karl Friston",
        "category": "Active Inference & FEP",
        "why": "Rigorous gateway connecting Variational Free Energy, T-maze epistemic cues & predictive neuroscience.",
    },
    {
        "title": "Probabilistic Machine Learning: Advanced Topics",
        "author": "Kevin P. Murphy",
        "category": "MCMC, VI & Bandits",
        "why": "Comprehensive mathematical depth on Leapfrog HMC, ELBO bounds & Bayesian decision theory.",
    },
]

BAYESIAN_GLOSSARY: list[dict[str, str]] = [
    {"term": "Conjugate Prior", "definition": "Prior family whose product with a likelihood stays inside the exact same analytic family (e.g., Beta–Binomial)."},
    {"term": "Metropolis–Hastings", "definition": "MCMC algorithm proposing random transitions and accepting with min(1, π(θ')q(θ|θ')/[π(θ)q(θ'|θ)])."},
    {"term": "Hamiltonian Monte Carlo (HMC)", "definition": "Gradient-informed MCMC integrating auxiliary momentum variables via symplectic Leapfrog steps."},
    {"term": "Effective Sample Size (ESS)", "definition": "Number of truly independent draws equivalent to an autocorrelated MCMC chain."},
    {"term": "Concentration of Measure", "definition": "High-dimensional geometry forcing mass onto a narrow thin 'typical set' ring away from modes."},
    {"term": "Variational Inference", "definition": "Casting Bayesian posterior approximation as deterministic optimization over tractable parametric distributions q(θ)."},
    {"term": "ELBO (Evidence Lower Bound)", "definition": "Expectation E_q[log p(x,z)] − E_q[log q(z)], equal to log evidence minus KL(q‖p)."},
    {"term": "KL Divergence", "definition": "Asymmetric relative entropy measuring bits/nats lost approximating p via q; zero-forcing under reverse KL."},
    {"term": "do-Calculus Intervention", "definition": "Mutilating a causal DAG by removing incoming arrows into X and fixing X = x₀ experimentally."},
    {"term": "Backdoor Criterion", "definition": "Graphic test specifying covariates Z sufficient to block all non-causal confounder paths from X to Y."},
    {"term": "Collider Bias", "definition": "Spurious association induced between independent parents X and Y by conditioning on their shared effect Z."},
    {"term": "Simpson's Paradox", "definition": "Aggregate trend reversal driven by neglected confounder weights until stratified or intervened properly."},
    {"term": "Active Inference", "definition": "Selecting actions and beliefs that jointly minimize Variational & Expected Free Energy."},
    {"term": "Expected Free Energy G(π)", "definition": "Policy score combining Epistemic Information Gain and Pragmatic Preference alignment."},
    {"term": "Epistemic Value", "definition": "Expected reduction in hidden-state entropy from gathering a new informative observation."},
    {"term": "Markov Blanket", "definition": "Sensory + active boundary isolating internal model states statistically from external world states."},
    {"term": "Thompson Sampling", "definition": "Bayesian bandit rule sampling hypothetical rewards from each arm's posterior and picking the winner."},
    {"term": "Cumulative Regret", "definition": "Total shortfall accumulated over T steps relative to always pulling the single best clairvoyant arm."},
]

BAYESIAN_RELATED_VIDEOS: list[dict[str, str]] = [
    {
        "youtube_id": "HZGCoVF3YvM",
        "title": "Bayes Theorem, the Geometry of Changing Beliefs",
        "channel": "3Blue1Brown",
        "focus": "Visual area intuition behind prior belief updating and likelihood ratio evidence geometry.",
    },
    {
        "youtube_id": "yCv2N7wGDCw",
        "title": "Metropolis–Hastings MCMC Visually Explained",
        "channel": "Ritvikmath",
        "focus": "Detailed step-by-step walk through Markov transition proposals, detailed balance & MCMC convergence.",
    },
    {
        "youtube_id": "yApmR-c_hKU",
        "title": "Markov Chain Monte Carlo Intuition",
        "channel": "Ritvikmath",
        "focus": "Why intractable Bayesian integrals become effortless stationary random walks.",
    },
    {
        "youtube_id": "e8qJsk1j2zE",
        "title": "Joscha Bach: World Models, Predictive Processing & Computational Minds",
        "channel": "Lex Fridman",
        "focus": "Deep dialogue on predictive coding, Bayesian world models, coherence & adaptive agency.",
    },
]

BAYESIAN_SRS_CARDS: list[dict[str, str]] = [
    # Unit 1: Conjugate Updating (6 cards)
    {"id": "bay-u1-1", "unit_id": "bay1-conjugate", "topic": "Beta–Binomial Update", "difficulty": "core", "card_type": "formula", "front": "Given a Beta(α, β) prior over success rate θ, what exact posterior follows k wins and n−k losses?", "back": "Beta(α + k, β + n − k)! Prior hyperparameters act identically to α−1 wins and β−1 prior losses.", "hint": "Simply add empirical counts.", "formula_or_smiles": "Beta(α+k, β+n−k)"},
    {"id": "bay-u1-2", "unit_id": "bay1-conjugate", "topic": "Prior Pseudo-Sample Strength", "difficulty": "core", "card_type": "concept", "front": "How strong is a Beta(20, 20) prior relative to incoming binomial observations?", "back": "Its effective sample size is α + β = 40 pseudo-trials—requiring ~40+ fresh flips before data outweigh prior belief.", "hint": "Sum alpha and beta.", "formula_or_smiles": "n_eff = α + β"},
    {"id": "bay-u1-3", "unit_id": "bay1-conjugate", "topic": "Evidence Integral Obstruction", "difficulty": "core", "card_type": "concept", "front": "Why does analytic Bayes fail outside conjugate families in high dimensions?", "back": "Evaluating marginal evidence Z = ∫ p(y|θ)p(θ)dθ requires intractable multi-dimensional integrals across arbitrary geometry.", "hint": "Denominator Z needs full parameter space integration.", "formula_or_smiles": "Z = ∫ p(y, θ) dθ"},
    {"id": "bay-u1-4", "unit_id": "bay1-conjugate", "topic": "Credible vs Confidence", "difficulty": "intermediate", "card_type": "concept", "front": "Explain why a Bayesian 95% Credible Interval makes a direct probability claim about θ whereas Frequentist CI does not.", "back": "Bayes computes P(a ≤ θ ≤ b | data) = 0.95 directly over fixed observed data; Frequentist CI guarantees long-run coverage across hypothetical repeated samples.", "hint": "Fixed data vs fixed parameter.", "formula_or_smiles": "P(θ ∈ I | D) = 0.95"},
    {"id": "bay-u1-5", "unit_id": "bay1-conjugate", "topic": "Bayes Ratio Cancellation", "difficulty": "intermediate", "card_type": "formula", "front": "How does dividing unnormalized posteriors p(θ')p(y|θ') / [p(θ)p(y|θ)] avoid Z in MCMC?", "back": "Unknown marginal constant Z = ∫ p(y|θ)p(θ)dθ appears identically in both numerator and denominator and cancels out cleanly!", "hint": "Ratios ignore normalizing constants.", "formula_or_smiles": "p(θ'|D)/p(θ|D) = p(θ',D)/p(θ,D)"},
    {"id": "bay-u1-6", "unit_id": "bay1-conjugate", "topic": "Posterior Predictive", "difficulty": "advanced", "card_type": "formula", "front": "How do Bayesians forecast a brand-new unseen point y_new rigorously without plugging in a single θ_MAP estimate?", "back": "Integrate predictions across the entire posterior uncertainty: p(y_new | D) = ∫ p(y_new | θ) p(θ | D) dθ.", "hint": "Average likelihoods over posterior draws.", "formula_or_smiles": "∫ p(y_new|θ) p(θ|D) dθ"},

    # Unit 2: MCMC & HMC (6 cards)
    {"id": "bay-u2-1", "unit_id": "bay2-mcmc-hmc", "topic": "Detailed Balance Condition", "difficulty": "intermediate", "card_type": "formula", "front": "What sufficient reversibility condition ensures transition kernel T converges cleanly to target π(θ)?", "back": "Detailed balance: π(θ) T(θ → θ') = π(θ') T(θ' → θ), making flow between any pair symmetrically zero at equilibrium.", "hint": "Net probability flux = 0.", "formula_or_smiles": "π(θ)T(θ→θ') = π(θ')T(θ'→θ)"},
    {"id": "bay-u2-2", "unit_id": "bay2-mcmc-hmc", "topic": "High-D Typical Set", "difficulty": "intermediate", "card_type": "concept", "front": "Why doesn't the mode (MAP) represent typical random draws of a 1,000-D Gaussian?", "back": "Volume dV ∝ r^{999} explodes away from the origin while density exp(−r²/2) drops—concentrating almost 100% of probability mass in a thin shell at radius √D!", "hint": "Product of shell volume × density.", "formula_or_smiles": "Typical radius ≈ σ√D"},
    {"id": "bay-u2-3", "unit_id": "bay2-mcmc-hmc", "topic": "Hamiltonian Augmentation", "difficulty": "core", "card_type": "formula", "front": "How does HMC convert negative log-posterior density U(θ) = −log p(θ, D) into smooth particle trajectories?", "back": "Add Gaussian momentum p ~ N(0, M) and integrate H(θ, p) = U(θ) + ½ pᵀM⁻¹p via Hamilton's symplectic equations!", "hint": "Potential U + Kinetic K = total Hamiltonian.", "formula_or_smiles": "H(θ,p) = −log p(θ,D) + ½pᵀM⁻¹p"},
    {"id": "bay-u2-4", "unit_id": "bay2-mcmc-hmc", "topic": "Symplectic Leapfrog Advantage", "difficulty": "advanced", "card_type": "concept", "front": "Why must HMC use a reversible symplectic Leapfrog integrator instead of naive Euler steps?", "back": "Euler drifts upward in energy and loses volume preservation; Leapfrog preserves exact phase-space volume and rebounds energy bounds cleanly for reversible Metropolis checks!", "hint": "Liouville volume conservation.", "formula_or_smiles": "|det J_leapfrog| = 1"},
    {"id": "bay-u2-5", "unit_id": "bay2-mcmc-hmc", "topic": "Effective Sample Size (ESS)", "difficulty": "core", "card_type": "formula", "front": "How does serial autocorrelation ρ_k across MCMC steps reduce raw sample count N to Effective Sample Size?", "back": "ESS = N / (1 + 2 Σ_{k≥1} ρ_k); strong random-walk autocorrelation ρ₁ = 0.9 cuts 1,000 samples down below ~50 independent draws!", "hint": "Positive autocorrelation inflates Monte Carlo SE.", "formula_or_smiles": "ESS = N / (1 + 2 Σ ρ_k)"},
    {"id": "bay-u2-6", "unit_id": "bay2-mcmc-hmc", "topic": "U-Turn & Divergent Step Trap", "difficulty": "intermediate", "card_type": "trap", "front": "What happens in HMC when Leapfrog step size ε exceeds steep local posterior funnel curvature?", "back": "Numerical discretization energy spikes violently ('divergent transition'), signaling that regions like Neal's Funnel are being skipped blindly unless step size shrinks or reparameterizes!", "hint": "Watch ΔH spikes in tight bottlenecks.", "formula_or_smiles": "|H_end − H_0| ≫ 1 ⇒ Divergent"},

    # Unit 3: Variational Inference & ELBO (6 cards)
    {"id": "bay-u3-1", "unit_id": "bay3-variational", "topic": "Exact Evidence Identity", "difficulty": "intermediate", "card_type": "formula", "front": "Write the fundamental decomposition linking log marginal likelihood log p(x), ELBO(q), and posterior KL.", "back": "log p(x) = ELBO(q) + KL(q(z) ‖ p(z|x)). Since KL ≥ 0, ELBO strictly lower-bounds log p(x) cleanly!", "hint": "Difference equals posterior gap KL(q‖p).", "formula_or_smiles": "log p(x) = ELBO + KL(q‖p)"},
    {"id": "bay-u3-2", "unit_id": "bay3-variational", "topic": "ELBO Accuracy vs Complexity", "difficulty": "core", "card_type": "formula", "front": "Rewrite ELBO(q) to expose its data-fit term and complexity penalty cleanly.", "back": "ELBO(q) = E_q[log p(x|z)] − KL(q(z) ‖ p(z)), trading expected data log-likelihood against prior deviation.", "hint": "Reconstruction minus Occam prior cost.", "formula_or_smiles": "ELBO = E_q[log p(x|z)] − KL(q‖p)"},
    {"id": "bay-u3-3", "unit_id": "bay3-variational", "topic": "Zero-Forcing Reverse KL", "difficulty": "intermediate", "card_type": "concept", "front": "Why does Variational Inference minimizing KL(q ‖ p) under-estimate variance and lock onto one peak of a bimodal posterior?", "back": "The integrand q log(q/p) forbids assigning q > 0 where p ≈ 0 (zero-forcing), forcing unimodal q neatly inside a single mode rather than spanning low-density gaps.", "hint": "Reverse KL punishes false support massively.", "formula_or_smiles": "KL(q‖p) ⇒ mode-seeking"},
    {"id": "bay-u3-4", "unit_id": "bay3-variational", "topic": "Forward KL Mass-Covering", "difficulty": "intermediate", "card_type": "concept", "front": "Contrast minimizing forward KL(p ‖ q) against variational reverse KL(q ‖ p).", "back": "Forward KL weights p log(p/q) by target p, forcing q to stretch broadly over every mode cleanly even across empty valleys ('zero-avoiding').", "hint": "Used in Moment Matching / Expectation Propagation.", "formula_or_smiles": "KL(p‖q) ⇒ mass-covering"},
    {"id": "bay-u3-5", "unit_id": "bay3-variational", "topic": "Mean-Field Factoring", "difficulty": "core", "card_type": "formula", "front": "What simplifying assumption defines Mean-Field Variational Inference?", "back": "Factorizing the approximating posterior completely across blocks: q(z₁,…,z_m) = Π_j q_j(z_j), trading off cross-correlations for linear speed.", "hint": "Assumes independent posterior marginals.", "formula_or_smiles": "q(z) = Π q_j(z_j)"},
    {"id": "bay-u3-6", "unit_id": "bay3-variational", "topic": "Variational Free Energy Link", "difficulty": "advanced", "card_type": "concept", "front": "How does Karl Friston's Variational Free Energy F relate numerically to the machine-learning ELBO?", "back": "Variational Free Energy is literally F = −ELBO = KL(q‖p) − log p(x) ≥ −log p(x), upper-bounding sensory surprisal!", "hint": "Minimizing F = Maximizing ELBO.", "formula_or_smiles": "F(q) = −ELBO(q)"},

    # Unit 4: Causal Discovery & do(X) (6 cards)
    {"id": "bay-u4-1", "unit_id": "bay4-causal-do", "topic": "Seeing vs Intervening", "difficulty": "core", "card_type": "formula", "front": "When does observational conditioning P(Y | X) differ sharply from interventional P(Y | do(X))?", "back": "Whenever open backdoor paths (confounders X ← Z → Y) or selection colliders cause statistical dependence unrelated to directed arrows X → Y.", "hint": "Think Ladder of Causation rungs 1 vs 2.", "formula_or_smiles": "P(Y|X) ≠ P(Y|do(X))"},
    {"id": "bay-u4-2", "unit_id": "bay4-causal-do", "topic": "DAG Surgery Rule", "difficulty": "core", "card_type": "concept", "front": "How do you modify a structural causal graph to represent intervention do(X = x)?", "back": "Delete all incoming edges pointing into X cleanly while setting X = x, leaving outgoing causal consequences undisturbed.", "hint": "Graph mutilation cuts parents of X.", "formula_or_smiles": "G_{\\bar{X}}: remove pa(X) → X"},
    {"id": "bay-u4-3", "unit_id": "bay4-causal-do", "topic": "Collider d-Separation Trap", "difficulty": "intermediate", "card_type": "trap", "front": "Given X → Z ← Y with X and Y originally independent, what happens when you regress Y ~ X + Z controlling for Z?", "back": "Conditioning on collider Z opens the path between X and Y, inducing spurious Berkson bias ('explaining away') even when true causal effect is zero!", "hint": "Never condition on common effects!", "formula_or_smiles": "X → Z ← Y: Z given ⇒ biased"},
    {"id": "bay-u4-4", "unit_id": "bay4-causal-do", "topic": "Mediator Overcontrol Bias", "difficulty": "intermediate", "card_type": "trap", "front": "If you want the total causal effect of drug X on survival Y along pathway X → blood_pressure(Z) → Y, should you condition on Z?", "back": "NO! Conditioning on post-treatment mediator Z blocks the very causal mechanism through which the drug works, hiding genuine indirect effects.", "hint": "Only adjust for pre-treatment confounders.", "formula_or_smiles": "X → Z → Y: don't condition Z"},
    {"id": "bay-u4-5", "unit_id": "bay4-causal-do", "topic": "Backdoor Adjustment Formula", "difficulty": "advanced", "card_type": "formula", "front": "Write Pearl's Backdoor Adjustment formula when covariate set Z blocks all backdoor paths without opening colliders.", "back": "P(Y | do(X=x)) = Σ_z P(Y | X=x, Z=z) P(Z=z).", "hint": "Weighted average over marginal confounder strata P(Z).", "formula_or_smiles": "Σ_z P(Y|x,z)P(z)"},
    {"id": "bay-u4-6", "unit_id": "bay4-causal-do", "topic": "Causal Identifiability Limit", "difficulty": "core", "card_type": "concept", "front": "Can any automated statistical algorithm discover all causal directions uniquely from passive observational data alone?", "back": "No — Markov-equivalent DAGs (like A→B→C vs A←B←C) produce identical joint distributions unless intervened on or anchored by colliders/non-Gaussian noise.", "hint": "v-structures (colliders) are identifiable; forks/chains are equivalent.", "formula_or_smiles": "Skeleton + v-structures"},

    # Unit 5: Active Inference & FEP (6 cards)
    {"id": "bay-u5-1", "unit_id": "bay5-active-inf", "topic": "Expected Free Energy Split", "difficulty": "intermediate", "card_type": "formula", "front": "Name the two core additive terms inside Expected Free Energy G(π) guiding policy choice π.", "back": "1) Epistemic Value (expected KL info gain collapsing hidden state ambiguity) and 2) Pragmatic Value (expected match to prior goal preferences).", "hint": "Curiosity + Goal Fulfillment.", "formula_or_smiles": "G(π) = Risk − InfoGain"},
    {"id": "bay-u5-2", "unit_id": "bay5-active-inf", "topic": "T-Maze Epistemic Policy", "difficulty": "core", "card_type": "application", "front": "Why does an Active Inference rat run to an empty informative signpost before choosing Left or Right food arms?", "back": "Because inspecting a reliable cue slashes state entropy by ~log 2 nats—yielding strongly negative G(π_cue) well below risky 50/50 gambling!", "hint": "Entropy collapse unlocks confident step-2 reward.", "formula_or_smiles": "H(s|o_cue) ≪ H(s)"},
    {"id": "bay-u5-3", "unit_id": "bay5-active-inf", "topic": "Epistemic Precision Drop", "difficulty": "intermediate", "card_type": "application", "front": "What happens to an Active Inference agent's curiosity if an information cue degrades into 50% random noise?", "back": "Expected mutual information between observation and hidden state collapses to zero, leaving zero epistemic bonus to justify detouring past direct action.", "hint": "Noisy likelihood matrix A ≈ uniform.", "formula_or_smiles": "I(s; o_noise) → 0"},
    {"id": "bay-u5-4", "unit_id": "bay5-active-inf", "topic": "Action–Perception Loop", "difficulty": "core", "card_type": "concept", "front": "How do Perception and Action cooperate cleanly inside Predictive Processing / FEP?", "back": "Perception updates internal beliefs q(s) to fit incoming sensations, while Action changes the physical world so future sensations match preferred predictions!", "hint": "Change mind vs change world.", "formula_or_smiles": "Belief fit ⊕ World sampling"},
    {"id": "bay-u5-5", "unit_id": "bay5-active-inf", "topic": "Markov Blanket Boundary", "difficulty": "core", "card_type": "concept", "front": "Why are sensory and active states called a 'Markov Blanket' for living systems?",
        "back": "Conditional on blanket (sensory + action) variables, internal neural dynamics depend ONLY on the blanket rather than directly sensing remote external states.",
        "hint": "Statistical boundary enabling autonomous identity.",
        "formula_or_smiles": "μ ⊥ ψ | (s, a)",
    },
    {"id": "bay-u5-6", "unit_id": "bay5-active-inf", "topic": "Precision Weighting (Attention)", "difficulty": "advanced", "card_type": "concept", "front": "In predictive coding, how does inverse variance ('precision' Π = 1/σ²) behave cognitively?", "back": "High precision amplifies prediction-error signals (selective attention / sensory gain), whereas low precision relies heavily on top-down priors.", "hint": "Precision = gain on prediction errors.", "formula_or_smiles": "Gain ∝ Π = 1/σ²"},

    # Unit 6: Thompson Sampling & Bandits (6 cards)
    {"id": "bay-u6-1", "unit_id": "bay6-bandits", "topic": "Thompson Probability Matching", "difficulty": "core", "card_type": "concept", "front": "Describe the two-line Thompson Sampling loop at step t for K arms with Beta posteriors.", "back": "1) Sample θ̂_a ~ Beta(α_a, β_a) once per arm; 2) Pull argmax_a θ̂_a, observe r ∈ {0,1}, and increment α_a += r, β_a += (1−r).", "hint": "Sample once, act greedy on the sample.", "formula_or_smiles": "a_t = argmax θ̂_a ~ p(θ|D)"},
    {"id": "bay-u6-2", "unit_id": "bay6-bandits", "topic": "UCB1 Confidence Formula", "difficulty": "intermediate", "card_type": "formula", "front": "Write the Upper Confidence Bound index that UCB1 maximizes across arms a at round t.", "back": "I_a(t) = μ̂_a + √[(2 ln t) / n_a], pairing empirical mean reward with a fading exploration bonus for under-pulled arms.", "hint": "Uncertainty bonus decays ~1/√n_a.", "formula_or_smiles": "μ̂_a + √(2 ln t / n_a)"},
    {"id": "bay-u6-3", "unit_id": "bay6-bandits", "topic": "Pure Greedy Risk", "difficulty": "core", "card_type": "trap", "front": "Why does an ε = 0 greedy policy incur catastrophic O(T) linear regret on noisy clinical trials?", "back": "If the truly superior treatment gets unlucky on trial #1 while a mediocre drug wins, pure greedy never re-tests the first arm ever again!", "hint": "Zero variance = zero second chances.", "formula_or_smiles": "Greedy(ε=0) ⇒ O(T) risk"},
    {"id": "bay-u6-4", "unit_id": "bay6-bandits", "topic": "Non-Stationary Discounting", "difficulty": "intermediate", "card_type": "application", "front": "How do you modify Beta Thompson Sampling when arm payout rates can shift unexpectedly mid-horizon?", "back": "Multiply pseudo-counts by decay γ < 1 each round (α' = γα + r, β' = γβ + 1−r) or slide a recent window so stale counts forget cleanly.", "hint": "Cap maximum effective sample memory.", "formula_or_smiles": "α ← γα + r  (γ < 1)"},
    {"id": "bay-u6-5", "unit_id": "bay6-bandits", "topic": "Constant ε-Greedy Regret", "difficulty": "core", "card_type": "formula", "front": "Why does constant ε-greedy suffer O(T) linear regret even after identifying the best arm clearly?",
        "back": "Because forced random ε exploration keeps pulling dead losing arms at steady linear rate ε·t forever instead of tapering down!",
        "hint": "Contrast fixed ε vs O(ln T).",
        "formula_or_smiles": "Fixed ε ⇒ Regret ~ εΔ·T",
    },
    {"id": "bay-u6-6", "unit_id": "bay6-bandits", "topic": "Contextual Bandits Leap", "difficulty": "advanced", "card_type": "concept", "front": "What upgrades a multi-armed bandit cleanly into a Contextual Bandit (used in personalized recs and medical dosing)?", "back": "Observing feature vector x_t before pulling so posterior weights θ_a model conditional payoffs E[r | x_t, a] per context rather than one flat mean.", "hint": "Bridge between flat bandits & full RL.", "formula_or_smiles": "r_t ≈ f(x_t, a_t) + noise"},
]


def get_full_bayesian_curriculum() -> dict[str, Any]:
    """Return full curriculum payload for Active Inference, Bayesian MCMC & Causal Discovery."""
    return {
        "factory_id": "bayesian",
        "title": "Active Inference, Bayesian MCMC & Causal Discovery",
        "subtitle": "Hamiltonian Monte Carlo, Causal do(X) Surgery, Active Inference T-Maze & Thompson Bandits",
        "units": BAYESIAN_UNITS,
        "labs": BAYESIAN_LABS,
        "mcmc_presets": MCMC_PRESETS,
        "causal_presets": CAUSAL_PRESETS,
        "activeinf_presets": ACTIVEINF_PRESETS,
        "bandit_presets": BANDIT_PRESETS,
        "quiz_questions": BAYESIAN_QUIZ_QUESTIONS,
        "rubric_challenges": BAYESIAN_RUBRIC_CHALLENGES,
        "srs_cards": BAYESIAN_SRS_CARDS,
        "landmarks": BAYESIAN_LANDMARKS,
        "library": BAYESIAN_LIBRARY,
        "glossary": BAYESIAN_GLOSSARY,
        "related_videos": BAYESIAN_RELATED_VIDEOS,
    }
