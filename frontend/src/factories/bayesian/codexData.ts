import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { BayesianLabAction } from "../../core/types";

export const BAYESIAN_CODEX_CHAPTERS: CodexChapter<BayesianLabAction>[] = [
  {
    id: "bayesian-ch1-conjugate",
    unitId: "bay1-conjugate",
    chapterNum: 1,
    code: "Unit 1 · Conjugate Beliefs",
    title: "Shifting Belief Geometry & Exact Beta–Binomial Updates",
    subtitle: "Prior Pseudo-Counts, Evidence Likelihood Ratios & Credible Intervals Over Parameters",
    accent: "#818cf8",
    readMinutes: 6,
    hook: "Every Beta(α, β) prior acts like α−1 prior coin wins and β−1 prior losses—letting exact sequential belief updating reduce to integer counting.",
    keyTakeaway:
      "**Conjugate updating** blends prior inertia with likelihood counts cleanly; **95% Credible Intervals** quantify direct posterior odds $P(\\theta \\in I \\mid D) = 0.95$.",
    featuredDemoId: "bayesian-bandits",
    featuredDemoLabel: "Watch Beta Curves Sharpen",
    labId: "bay-lab-1",
    labTitle: "Lab 1: Beta–Binomial Posteriors",
    sections: [
      {
        id: "bay-1-conj",
        heading: "1. Pseudo-Counts vs Empirical Pulls",
        body: "Strong priors resist noisy outliers across small samples yet surrender smoothly when likelihood observations pile up.",
        links: [
          {
            label: "Inspect Live Beta Posteriors",
            description: "Watch Thompson Sampling sharpen Beta curves over 120 pulls",
            kind: "sandbox",
            action: { tab: "bandits-lab", banditPreset: "thompson_optimal" },
          },
        ],
      },
    ],
  },
  {
    id: "bayesian-ch2-mcmc",
    unitId: "bay2-mcmc-hmc",
    chapterNum: 2,
    code: "Unit 2 · MCMC & HMC",
    title: "Why Random Walks Stall & Symplectic Momentum Glides",
    subtitle: "High-D Concentration of Measure, Metropolis–Hastings & Leapfrog Hamiltonian Monte Carlo",
    accent: "#6366f1",
    readMinutes: 7,
    hook: "Isotropic Metropolis proposals bounce helplessly off curved banana probability canyons—whereas HMC gives particles physical momentum to surf effortlessly down contours.",
    keyTakeaway:
      "In high dimensions mass concentrates on a thin **typical set** away from modes. **HMC** integrates $\\nabla \\log p(\\theta)$ via reversible **Leapfrog** steps for huge **ESS**.",
    featuredDemoId: "bayesian-mcmc",
    featuredDemoLabel: "Surf Banana Ridge With HMC",
    labId: "bay-lab-2",
    labTitle: "Lab 2: MH vs Leapfrog HMC",
    sections: [
      {
        id: "bay-2-hmc",
        heading: "1. Gradients Replace Blind Guessing",
        body: "Pairing fictitious momentum with exact gradient forces conserves Hamiltonian energy along level sets, pushing Effective Sample Size multiples higher.",
        links: [
          {
            label: "Compare MH Stall vs HMC Glide",
            description: "Run both samplers on the Rosenbrock banana curve",
            kind: "sandbox",
            action: { tab: "mcmc-lab", mcmcPreset: "banana_hmc" },
          },
        ],
      },
    ],
  },
  {
    id: "bayesian-ch3-variational",
    unitId: "bay3-variational",
    chapterNum: 3,
    code: "Unit 3 · ELBO & Free Energy",
    title: "Turning Impossible Posterior Integrals Into Free Energy Bounds",
    subtitle: "Maximizing ELBO = Fit − Complexity, Reverse KL Mode-Seeking & Variational Free Energy",
    accent: "#a855f7",
    readMinutes: 7,
    hook: "Whenever MCMC grows too slow for millisecond biological brains, optimizing an Evidence Lower Bound gives a tight real-time perceptual belief!",
    keyTakeaway:
      "$\\log p(x) = \\text{ELBO}(q) + \\mathrm{KL}(q \\| p)$. Minimizing Variational Free Energy $F = -\\text{ELBO}$ fits observations while keeping $q$ tight to prior Occam complexity.",
    featuredDemoId: "bayesian-activeinf",
    featuredDemoLabel: "Explore Free Energy T-Maze",
    labId: "bay-lab-3",
    labTitle: "Lab 3: ELBO & Variational Bounds",
    sections: [
      {
        id: "bay-3-elbo",
        heading: "1. Reverse KL Zero-Forcing Behavior",
        body: "Variational KL(q‖p) penalizes placing mass where true density vanishes—preferring one crisp confident peak over spanning empty multimodal gaps.",
        links: [
          {
            label: "Inspect Expected Free Energy Split",
            description: "Balance epistemic curiosity against pragmatic utility",
            kind: "sandbox",
            action: { tab: "activeinf-lab", activeInfPreset: "active_epistemic_cue" },
          },
        ],
      },
    ],
  },
  {
    id: "bayesian-ch4-causal",
    unitId: "bay4-causal-do",
    chapterNum: 4,
    code: "Unit 4 · Pearl's do-Calculus",
    title: "Causal Surgery do(X) & The Berkson Collider Paradox",
    subtitle: "Seeing P(Y|X) vs Intervening P(Y|do(X)), Simpson Backdoors & Overcontrol Traps",
    accent: "#22d3ee",
    readMinutes: 7,
    hook: "Throwing extra variables into a regression doesn't play it safe—conditioning on a common effect ('Collider') literally invents fake correlations out of thin air!",
    keyTakeaway:
      "Use **$do(X)$ surgery** to sever incoming arrows into treatments. Adjust pre-treatment confounders, NEVER condition on **colliders** ($X \\to Z \\leftarrow Y$) or **mediators** ($X \\to Z \\to Y$).",
    featuredDemoId: "bayesian-causal",
    featuredDemoLabel: "Sever Backdoors With do(X)",
    labId: "bay-lab-4",
    labTitle: "Lab 4: Causal Surgery & Colliders",
    sections: [
      {
        id: "bay-4-dag",
        heading: "1. Why Seeing ≠ Doing",
        body: "Backdoor confounders flow unconditionally unless blocked; colliders start safely blocked until conditioning accidentally opens them.",
        links: [
          {
            label: "Trigger Collider Paradox Live",
            description: "Toggle Condition on Z to see zero ATE invert",
            kind: "sandbox",
            action: { tab: "causal-lab", causalPreset: "collider_berkson_trap" },
          },
        ],
      },
    ],
  },
  {
    id: "bayesian-ch5-activeinf",
    unitId: "bay5-active-inf",
    chapterNum: 5,
    code: "Unit 5 · Active Inference",
    title: "Curiosity & Goal-Directed Survival Under One Free Energy Law",
    subtitle: "Expected Free Energy G(π) = Pragmatic Risk + Epistemic Info Gain & Markov Blankets",
    accent: "#10b981",
    readMinutes: 7,
    hook: "Why does an Active Inference agent visit a completely empty signpost before rushing to reward? Because collapsing entropy first turns 50/50 traps into 92% certainty.",
    keyTakeaway:
      "Minimizing **Expected Free Energy** $G(\\pi)$ scores zero-reward exploratory cues favorably whenever expected **Epistemic Information Gain** outweighs action cost.",
    featuredDemoId: "bayesian-activeinf",
    featuredDemoLabel: "Launch T-Maze Forager",
    labId: "bay-lab-5",
    labTitle: "Lab 5: Active Inference T-Maze",
    sections: [
      {
        id: "bay-5-efe",
        heading: "1. Precision-Gated Curiosity",
        body: "When signposts become noisy (~55% reliable), mutual information gain shrinks cleanly and the agent switches back smoothly to pragmatic action.",
        links: [
          {
            label: "Race Active Inference vs Blind Gamble",
            description: "Compare harvest success rates cleanly",
            kind: "sandbox",
            action: { tab: "activeinf-lab", activeInfPreset: "active_epistemic_cue" },
          },
        ],
      },
    ],
  },
  {
    id: "bayesian-ch6-bandits",
    unitId: "bay6-bandits",
    chapterNum: 6,
    code: "Unit 6 · Thompson Bandits",
    title: "Balancing Exploration & Exploitation With Live Posterior Draws",
    subtitle: "Probability Matching, UCB1 Confidence Bounds, Greedy Lock-In & Discounted Drift",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "One early unlucky miss traps a naive greedy optimizer forever—while drawing once per arm from live Beta posteriors achieves optimal O(ln T) regret effortlessly.",
    keyTakeaway:
      "**Thompson Sampling** explores wide-variance uncertain arms naturally and concentrates cleanly on winners at $O(\\ln T)$ regret—adapting to flips via posterior discounting.",
    featuredDemoId: "bayesian-bandits",
    featuredDemoLabel: "Race Thompson vs Greedy",
    labId: "bay-lab-6",
    labTitle: "Lab 6: Bandit Regret Races",
    sections: [
      {
        id: "bay-6-ts",
        heading: "1. Surviving Non-Stationary Shifts",
        body: "Adding exponential forgetting $\\gamma < 1$ stops stale pseudo-counts from locking out newly improved options after step-change flips.",
        links: [
          {
            label: "Test Non-Stationary World Flip",
            description: "Watch Thompson adapt after step 60",
            kind: "sandbox",
            action: { tab: "bandits-lab", banditPreset: "drifting_world_thompson" },
          },
        ],
      },
    ],
  },
];
