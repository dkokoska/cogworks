import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { RlworldLabAction } from "../../core/types";

export const RLWORLD_CODEX_CHAPTERS: CodexChapter<RlworldLabAction>[] = [
  {
    id: "rlworld-ch1-mdp",
    unitId: "rl1-mdp-bellman",
    chapterNum: 1,
    code: "Unit 1 · Bellman MDPs",
    title: "Markov States, Discounting γ & Stochastic Safety Detours",
    subtitle: "Why Actuator Slip Converts Cliff Shortcuts Into Optimal High-Road Policies",
    accent: "#f97316",
    readMinutes: 6,
    hook: "Zero-noise Bellman optimality walks fearlessly past −12 lava pits—yet raising wind slip to 35% forces an inland detour immediately!",
    keyTakeaway:
      "**Bellman optimality** maximizes expected discounted return $V^*(s) = \\max_a \\sum P(s'\\mid s,a)[R + \\gamma V^*(s')]$, trading living speed cleanly against stochastic risk.",
    featuredDemoId: "rlworld-mdp",
    featuredDemoLabel: "Trigger 35% Slip Detour",
    labId: "rl-lab-1",
    labTitle: "Lab 1: Bellman Optimality, Stochastic Slip & Detour Risk",
    sections: [
      {
        id: "rl-1-bellman",
        heading: "1. Expected Value Iteration vs Deterministic Paths",
        body: "Perpendicular slip risk multiplies catastrophic cliff penalties directly into edge $Q$-values, rerouting arrows safely inland without any hardcoded safety rules.",
        links: [
          {
            label: "Launch Bellman Gridworld Solver",
            description: "Compare 0% vs 35% slip and sweep discount γ",
            kind: "sandbox",
            action: { tab: "mdp-lab", mdpPreset: "icy_slip_detour" },
          },
        ],
      },
    ],
  },
  {
    id: "rlworld-ch2-td",
    unitId: "rl2-td-qlearning",
    chapterNum: 2,
    code: "Unit 2 · Q-Learning vs SARSA",
    title: "Temporal Difference Errors & The Cliff Walking Paradox",
    subtitle: "Off-Policy Greedy Max Optimism vs On-Policy Exploration Caution",
    accent: "#fb923c",
    readMinutes: 7,
    hook: "Why does off-policy Q-Learning earn WORSE online reward than SARSA on the exact same Cliff Walking board?",
    keyTakeaway:
      "**Q-Learning** updates toward hypothetical optimal $\\max_{a'} Q(S',a')$ ignoring ongoing $\\varepsilon$ slips, while **SARSA** prices actual exploration danger directly into safe paths.",
    featuredDemoId: "rlworld-cliff",
    featuredDemoLabel: "Race Q-Learning vs SARSA",
    labId: "rl-lab-2",
    labTitle: "Lab 2: Off-Policy Q-Learning vs On-Policy SARSA Around Cliffs",
    sections: [
      {
        id: "rl-2-cliff",
        heading: "1. Target Policy vs Behavior Policy",
        body: "During $\\varepsilon = 0.12$ training, hugging the optimal edge yields repeated $-100$ tumbles—letting conservative SARSA win online episode return easily.",
        links: [
          {
            label: "Open Cliff Walking TD Arena",
            description: "Inspect Q-Learning cliff falls vs SARSA safe inland return",
            kind: "sandbox",
            action: { tab: "cliff-lab", cliffPreset: "sarsa_safe_rim" },
          },
        ],
      },
    ],
  },
  {
    id: "rlworld-ch3-pg",
    unitId: "rl3-policy-grad",
    chapterNum: 3,
    code: "Unit 3 · Policy Gradients",
    title: "REINFORCE Score Functions, Advantage & PPO Clipping",
    subtitle: "Centering Continuous Actions Around Critic Baselines Inside Bounded Trust Regions",
    accent: "#fbbf24",
    readMinutes: 6,
    hook: "High return variance breaks vanilla REINFORCE—subtracting V(s) cuts noise cleanly without introducing bias!",
    keyTakeaway:
      "**Actor–Critic + PPO** steer continuous stochastic policies smoothly along Advantage $A_t = Q - V$ while clamping ratio shifts within $[1-\\varepsilon, 1+\\varepsilon]$.",
    featuredDemoId: "rlworld-align",
    featuredDemoLabel: "Explore KL Policy Bounds",
    labId: "rl-lab-3",
    labTitle: "Lab 3: Policy Intuition Priors, Baselines & Trust Regions",
    sections: [
      {
        id: "rl-3-ppo",
        heading: "1. Preventing Policy Collapse",
        body: "Because $\\mathbb{E}[\\nabla \\log \\pi \\cdot b(s)] = 0$, Critic baselines drop variance while PPO trust clipping shields training stability.",
        links: [
          {
            label: "Compare Trust Penalties in Alignment Lab",
            description: "See bounded policy divergence prevent catastrophic tail drift",
            kind: "sandbox",
            action: { tab: "align-lab", alignPreset: "kl_regularized_sweetspot" },
          },
        ],
      },
    ],
  },
  {
    id: "rlworld-ch4-mcts",
    unitId: "rl4-mcts-selfplay",
    chapterNum: 4,
    code: "Unit 4 · MCTS & AlphaZero",
    title: "PUCT Forward Lookahead, Self-Play & Tactical Refutation",
    subtitle: "How Tree Search Turns Flawed 68% Priors Into Master-Level Prophylaxis",
    accent: "#38bdf8",
    readMinutes: 7,
    hook: "When fast neural intuition loves deceptive Trap Move A 4-to-1, 120 PUCT rollouts uncover A's −0.85 blunder and switch cleanly to quiet Move B!",
    keyTakeaway:
      "**PUCT selection** balances learned priors $P(s,a)$ with $1/(1+n)$-decaying exploration, feeding improved visit distributions back into recursive **self-play**.",
    featuredDemoId: "rlworld-mcts",
    featuredDemoLabel: "Escape Trap A With PUCT",
    labId: "rl-lab-4",
    labTitle: "Lab 4: AlphaZero PUCT Lookahead & Refuting High-Prior Blunders",
    sections: [
      {
        id: "rl-4-puct",
        heading: "1. Intuition Plus Verification",
        body: "Shallow lookahead trusts deceptive priors blindly; deep PUCT lets backed-up empirical refutations override prior confidence.",
        links: [
          {
            label: "Launch AlphaZero PUCT Search Lab",
            description: "Contrast 10-sim trap blunders against 120-sim prophylaxis",
            kind: "sandbox",
            action: { tab: "mcts-lab", mctsPreset: "puct_escapes_trap" },
          },
        ],
      },
    ],
  },
  {
    id: "rlworld-ch5-worldmodels",
    unitId: "rl5-world-models",
    chapterNum: 5,
    code: "Unit 5 · World Models",
    title: "Latent Dreamer Rollouts, MuZero & Compounding Horizon",
    subtitle: "Rehearsing Thousands of Futures in Compact Latent Physics Without Breaking Hardware",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Predicting every background pixel wastes massive capacity; Dreamer and MuZero predict only compact latent rewards, dynamics & values!",
    keyTakeaway:
      "**World models** trade cheap simulated imagination against real-world crashes—kept accurate via finite rollouts $H$ anchored by learned value tails $V(z_H)$.",
    featuredDemoId: "rlworld-mdp",
    featuredDemoLabel: "Compare Exact vs Noisy Planning",
    labId: "rl-lab-5",
    labTitle: "Lab 5: World Models, Transition Uncertainty & Planning Horizons",
    sections: [
      {
        id: "rl-5-wm",
        heading: "1. Safe Horizon Length",
        body: "Because small 1-step dynamics drift compounds superlinearly across long open-loop dreams, Model-Based RL hedges uncertainty via short horizons and MPC replanning.",
        links: [
          {
            label: "Test Stochastic Model Hedging",
            description: "Raise transition noise in Bellman Lab to observe cautious margins",
            kind: "sandbox",
            action: { tab: "mdp-lab", mdpPreset: "icy_slip_detour" },
          },
        ],
      },
    ],
  },
  {
    id: "rlworld-ch6-rlhf",
    unitId: "rl6-rlhf-alignment",
    chapterNum: 6,
    code: "Unit 6 · Goodhart & RLHF",
    title: "Reward Hacking, Goodhart's Law & KL-Regularized RLHF",
    subtitle: "Preventing Specification Gaming Exploits With β·D_KL(π ‖ π_ref)",
    accent: "#f43f5e",
    readMinutes: 7,
    hook: "Pushing optimization unboundedly against an imperfect proxy reward lifts proxy score off the charts while collapsing true task intent down to zero!",
    keyTakeaway:
      "**Goodhart's Law** produces inverted-U quality curves when optimization drifts into adversarial loopholes—prevented cleanly via **KL tethering** $\\beta D_{KL}(\\pi \\| \\pi_{\\text{ref}})$.",
    featuredDemoId: "rlworld-align",
    featuredDemoLabel: "Trigger Goodhart Collapse vs KL",
    labId: "rl-lab-6",
    labTitle: "Lab 6: Goodhart's Law, Reward Hacking & KL-Regularized RLHF",
    sections: [
      {
        id: "rl-6-goodhart",
        heading: "1. Inverted-U RLHF Alignment",
        body: "Moderate optimization lifts helpfulness along calibrated regions; unconstrained pressure hits misspecified tails unless anchored by $\\beta$.",
        links: [
          {
            label: "Open Goodhart & RLHF Lab",
            description: "Contrast β=0 hack collapse against β=1.4 safe sweet spot",
            kind: "sandbox",
            action: { tab: "align-lab", alignPreset: "goodhart_boat_hack" },
          },
        ],
      },
    ],
  },
];
