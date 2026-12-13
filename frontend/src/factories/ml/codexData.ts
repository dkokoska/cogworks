import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { MlLabAction } from "../../core/types";

export const ML_CODEX_CHAPTERS: CodexChapter<MlLabAction>[] = [
  {
    id: "ml-ch-1",
    unitId: "ml-u1",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Loss Landscapes & Why Optimizers Matter",
    subtitle: "Ravine Condition Numbers, Momentum & AdamW Adaptation",
    accent: "#ec4899",
    readMinutes: 4,
    hook: "Training a neural network is like skiing down a foggy mountain canyon—plain gradient descent pinballs off the steep walls while AdamW glides straight down the valley floor.",
    keyTakeaway:
      "Ill-conditioned loss surfaces stretch steeply along one axis and gently along another, trapping fixed-step SGD in sideways oscillations. Momentum smooths opposite bounces over time, while AdamW scales each coordinate individually by recent gradient variance—converging rapidly across ravines.",
    labId: "ml-lab-1",
    labTitle: "Lab 1: Taming Ravines",
    featuredDemoId: "ml-opt",
    featuredDemoLabel: "Race Optimizers Live",
    sections: [
      {
        id: "ml1-ravine",
        heading: "Why Gradients Don't Always Point Toward the Minimum",
        body: `Think of a narrow oval canyon ($L(x,y) = 0.05 x^2 + 5 y^2$): steep cliffs in $y$, gentle slope in $x$. The steepest-downhill gradient points almost purely perpendicular across the $y$ cliff rather than along the $x$ riverbed!`,
        links: [
          {
            label: "Watch Animated Show Me: Optimizer Race",
            description: "Race Vanilla SGD vs Momentum vs AdamW down the ravine live.",
            kind: "demo",
            demoId: "ml-opt",
          },
          {
            label: "Inspect Vanilla SGD Zig-Zag",
            description: "See raw SGD bounce across canyon contours in 2D.",
            kind: "sandbox",
            action: { tab: "opt-lab", optimizerPreset: { surface: "ill_conditioned_ravine", optimizer: "sgd", lr: 0.22 } },
          },
        ],
      },
      {
        id: "ml1-adamw",
        heading: "Momentum vs. Adaptive Preconditioning (AdamW)",
        body: `1. **Momentum:** Averages past gradients like a heavy bowling ball—left/right wall bounces cancel out while steady downhill progress builds speed.
2. **AdamW:** Tracks both mean gradient ($m_t$) and squared gradient scale ($v_t$) *per parameter*, automatically shrinking step size on jittery steep cliffs while bolding forward on flat axes, plus clean **decoupled weight decay**.`,
        links: [
          {
            label: "Load AdamW Straight-Line Convergence",
            description: "Switch optimizer to AdamW on the exact same steep ravine.",
            kind: "sandbox",
            action: { tab: "opt-lab", optimizerPreset: { surface: "ill_conditioned_ravine", optimizer: "adamw", lr: 0.25 } },
          },
          {
            label: "Open Optimizer Comparison Atlas",
            description: "Compare SGD, Momentum, RMSProp, and AdamW trade-offs.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "optimizers" },
          },
        ],
      },
      {
        id: "ml1-lab",
        heading: "Experiment With Learning Rate Cliff-Edges",
        body: `Too small a learning rate crawls; too big explodes into divergence. Explore the threshold inside Lab 1.`,
        links: [
          {
            label: "Open Guided Lab 1: Taming Ravines",
            description: "Compare isotropic bowls, ravines, and saddle points step by step.",
            kind: "lab",
            action: { tab: "labs", labId: "ml-lab-1" },
          },
        ],
      },
    ],
  },
  {
    id: "ml-ch-2",
    unitId: "ml-u2",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Backpropagation & Curing Vanishing Gradients",
    subtitle: "Chain-Rule Jacobians, Sigmoid Saturation & Residual Highways",
    accent: "#8b5cf6",
    readMinutes: 4,
    hook: "Stack 14 classic sigmoid layers together and the very first layer receives essentially zero learning signal—almost as if the network's ears froze shut.",
    keyTakeaway:
      "Backpropagation multiplies local layer derivatives all the way from the loss backward to layer 1. Because sigmoid's slope maxes out at 0.25, multiplying 10+ layers shrinks gradients exponentially (0.25^12 ≈ 6×10⁻⁸). ReLU, clean variance-preserving initialization, and residual skip connections keep backward signal strong through arbitrary depth.",
    labId: "ml-lab-2",
    labTitle: "Lab 2: Vanishing Gradients",
    sections: [
      {
        id: "ml2-chain",
        heading: "Why Depth Multiplies Tiny Mistakes Exponentially",
        body: `By the calculus chain rule, how strongly layer 1 learns equals the product of every layer Jacobian ahead of it:

$$\\left\\|\\frac{\\partial \\mathcal{L}}{\\partial h_1}\\right\\| \\approx \\prod_{k=1}^{D-1} \\left\\|\\frac{\\partial h_{k+1}}{\\partial h_k}\\right\\|$$

If each factor averages $0.25$ (**Sigmoid** peak slope!), 12 layers shrink the signal below floating-point dust. If each averages $2.0$, gradients **explode** into NaNs!`,
        links: [
          {
            label: "See 12-Layer Sigmoid Gradient Collapse",
            description: "Inspect layer-by-layer backward gradient norms collapsing to ~0.",
            kind: "sandbox",
            action: { tab: "opt-lab", backpropPreset: { activation: "sigmoid", depth: 12, init_scale: 1.0, residual: false } },
          },
          {
            label: "Rescue Depth With ReLU + Residual Skips",
            description: "Toggle skip connections ON and watch gradient flow stay near 1.0 everywhere!",
            kind: "sandbox",
            action: { tab: "opt-lab", backpropPreset: { activation: "relu", depth: 12, init_scale: 1.0, residual: true } },
          },
        ],
      },
      {
        id: "ml2-skip",
        heading: "The 1-Line Miracle: Skip Connections (y = x + F(x))",
        body: `Adding the input directly to the output gives $\\partial y / \\partial x = I + \\partial F / \\partial x$. Notice that **$+I$ identity highway**—gradients always enjoy an unobstructed express lane straight backward regardless of how many blocks you stack!`,
        links: [
          {
            label: "Open Activation Function Reference Atlas",
            description: "Compare Sigmoid, Tanh, ReLU, GELU, and SwiGLU derivatives.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "activations" },
          },
          {
            label: "Open Guided Lab 2: Gradient Flow",
            description: "Explore saturation vs residual propagation interactively.",
            kind: "lab",
            action: { tab: "labs", labId: "ml-lab-2" },
          },
        ],
      },
      {
        id: "ml2-refresh",
        heading: "Refresh Backprop Intuition",
        body: `Cement activation trade-offs and initialization rules anytime.`,
        links: [
          {
            label: "Quick Refresh: Backprop & Gradients",
            description: "Review optional recall cards on chain rule and variance scaling.",
            kind: "refresh",
            action: { tab: "drills", unitId: "ml-u2" },
          },
        ],
      },
    ],
  },
  {
    id: "ml-ch-3",
    unitId: "ml-u3",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Bias–Variance, Ridge & Rare-Event Metrics",
    subtitle: "Why 99.9% Accuracy Fails on Fraud Detection & Overfitting",
    accent: "#06b6d4",
    readMinutes: 5,
    hook: "A fraud detector that simply predicts 'No Fraud' 100% of the time scores 99.8% accuracy—and misses every single thief.",
    keyTakeaway:
      "Total generalization error splits into Bias² (underfitting rigid assumptions), Variance (memorizing training noise), and irreducible noise. L2 Ridge pulls extreme weights back smoothly, while rare-event decisions require Precision–Recall (PR-AUC) and business-cost thresholds instead of naive accuracy.",
    labId: "ml-lab-3",
    labTitle: "Lab 3: Bias–Variance & Metrics",
    featuredDemoId: "ml-overfit",
    featuredDemoLabel: "Break & Rescue Overfitting",
    sections: [
      {
        id: "ml3-bv",
        heading: "Seeing Underfitting vs. Overfitting Live",
        body: `- **High Bias (Degree 1 line):** Too rigid to curve with reality—high error on both train and test.
- **High Variance (Degree 9, $\\lambda=0$):** Passes through every noisy speck by whipping wildly between data points.
- **Ridge Regularization ($\\lambda \\|w\\|^2$):** Keeps 9-degree flexibility where data supports it while smoothly flattening erratic noise spikes.`,
        links: [
          {
            label: "Watch Animated Show Me: Overfitting vs Ridge",
            description: "Animate Degree 1 → Degree 9 chaos → Ridge rescue live.",
            kind: "demo",
            demoId: "ml-overfit",
          },
          {
            label: "Load Wild Degree-9 Overfit Preset",
            description: "Inspect train vs validation error divergence firsthand.",
            kind: "sandbox",
            action: { tab: "gen-lab", bvPreset: { degree: 9, reg_lambda: 0.0, noise: 0.25 } },
          },
        ],
      },
      {
        id: "ml3-prauc",
        heading: "Why PR-AUC Beats ROC-AUC When Positives Are Rare",
        body: `When only 1% of transactions are fraudulent, 99% are negatives—so even a tiny false-positive rate floods human reviewers! **Precision** catches that flood immediately while ROC curves can still look flatteringly high.`,
        callout: {
          kind: "rule",
          title: "Thresholds Aren't Fixed at 0.50!",
          body: "Tune decision cutoffs dynamically based on the real cost of a missed alert vs a false alarm.",
        },
        links: [
          {
            label: "Test 2% Rare-Event Threshold Trade-Off",
            description: "Slide probability thresholds on skewed medical/fraud distributions.",
            kind: "sandbox",
            action: { tab: "gen-lab", threshPreset: { threshold: 0.4, prevalence: 0.02, separation: 1.8 } },
          },
          {
            label: "Check Evaluation Metrics Atlas",
            description: "Compare Accuracy, F1, ROC-AUC, PR-AUC, and Log Loss side-by-side.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "metrics" },
          },
        ],
      },
      {
        id: "ml3-lab",
        heading: "Hands-On Metric Calibration",
        body: `Complete Lab 3 to diagnose variance leaks and pick threshold cutoffs rigorously.`,
        links: [
          {
            label: "Open Guided Lab 3: Generalization",
            description: "Walk through Bias–Variance decomposition and PR curves.",
            kind: "lab",
            action: { tab: "labs", labId: "ml-lab-3" },
          },
        ],
      },
    ],
  },
  {
    id: "ml-ch-4",
    unitId: "ml-u4",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Decision Trees & Gradient Boosting",
    subtitle: "Why Boosted Trees Still Dominate Spreadsheet Tables",
    accent: "#10b981",
    readMinutes: 4,
    hook: "Deep neural nets run chatbots and vision—yet on everyday tabular spreadsheets, ensembles of shallow decision trees still routinely win.",
    keyTakeaway:
      "Single deep trees memorize noise easily. Bagging (Random Forests) averages hundreds of independent noisy trees to slash variance, whereas Gradient Boosting builds tiny sequential trees where each tree specifically predicts—and shrinks—the residual mistakes left behind by earlier trees.",
    labId: "ml-lab-4",
    labTitle: "Lab 4: Bagging vs Boosting",
    sections: [
      {
        id: "ml4-bag",
        heading: "Random Forests: Wisdom of Decorrelated Crowds",
        body: `Each tree sees a random bootstrap sample and a random subset of features at every split. Averaging diverse trees leaves underlying signal intact while cancelling individual tree overfitting!`,
      },
      {
        id: "ml4-boost",
        heading: "Gradient Boosting: Fixing Yesterday's Residuals",
        body: `Rather than growing trees independently, **XGBoost / LightGBM** trains shallow depth-4 trees in series: tree 1 predicts broadly; tree 2 fits the remaining errors (residuals); tree 3 patches tree 2's misses, taking small shrinkage steps ($\\eta = 0.05$) toward accuracy.`,
        callout: {
          kind: "analogy",
          title: "Golf Putts vs. Blindfolded Drivers",
          body: "Bagging averages 100 independent golfers aiming at the flag. Boosting lets 100 careful short putters step up sequentially from wherever the previous shot stopped!",
        },
        links: [
          {
            label: "Open Guided Lab 4: Bagging vs Boosting",
            description: "Contrast variance reduction against sequential bias reduction.",
            kind: "lab",
            action: { tab: "labs", labId: "ml-lab-4" },
          },
        ],
      },
      {
        id: "ml4-drill",
        heading: "Test Tabular Intuition",
        body: `Sharpen when to choose linear models, random forests, or gradient boosting.`,
        links: [
          {
            label: "Quick Refresh: Trees & Boosting",
            description: "Browse flashcards on splitting criteria, OOB error, and learning rate.",
            kind: "refresh",
            action: { tab: "drills", unitId: "ml-u4" },
          },
        ],
      },
    ],
  },
  {
    id: "ml-ch-5",
    unitId: "ml-u5",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Deep Architecture Stabilizers",
    subtitle: "LayerNorm vs BatchNorm, Dropout & Pre-Norm Transformers",
    accent: "#6366f1",
    readMinutes: 4,
    hook: "One subtle ordering swap—putting LayerNorm *before* attention rather than after—made giant modern LLMs train smoothly without warming up for days.",
    keyTakeaway:
      "Deep stacks wobble when layer activation magnitudes drift unpredictably across depth. BatchNorm normalizes across examples (great for CNN images), while LayerNorm normalizes independently across features per token (immune to sequence padding and tiny batch sizes).",
    labId: "ml-lab-5",
    labTitle: "Lab 5: Training Stability",
    sections: [
      {
        id: "ml5-norm",
        heading: "BatchNorm vs. LayerNorm: Which Axis Gets Normalized?",
        body: `- **BatchNorm:** Averages across all batch items for each channel—struggles when batch size $= 1$ or sequence lengths vary!
- **LayerNorm / RMSNorm:** Normalizes each single token vector internally—identical behavior in training and live single-query inference!`,
        links: [
          {
            label: "Inspect Deep Residual Stability Live",
            description: "Test 12-layer gradient stability inside Optimizer & Backprop Lab.",
            kind: "sandbox",
            action: { tab: "opt-lab", backpropPreset: { activation: "relu", depth: 12, init_scale: 1.0, residual: true } },
          },
          {
            label: "Open Guided Lab 5: Architecture Stabilizers",
            description: "Compare Pre-Norm, Post-Norm, and Dropout trade-offs.",
            kind: "lab",
            action: { tab: "labs", labId: "ml-lab-5" },
          },
        ],
      },
      {
        id: "ml5-dropout",
        heading: "Weight Decay + Cosine Warmup",
        body: `Warming the learning rate gently over early steps prevents exploding initial updates while LayerNorm statistics settle, then cosine decay guides weights gently into wide flat minima that generalize better.`,
      },
      {
        id: "ml5-refresh",
        heading: "Lock In Stability Patterns",
        body: `Review key architectural stabilizers in Memory Gym.`,
        links: [
          {
            label: "Quick Refresh: Deep Stabilizers",
            description: "Refresh LayerNorm, RMSNorm, and Pre-Norm concepts.",
            kind: "refresh",
            action: { tab: "drills", unitId: "ml-u5" },
          },
        ],
      },
    ],
  },
  {
    id: "ml-ch-6",
    unitId: "ml-u6",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Representation & Contrastive Learning",
    subtitle: "Embedding Spaces, Cosine Geometry & CLIP Alignment",
    accent: "#14b8a6",
    readMinutes: 4,
    hook: "How AI learns rich mental maps of photos, sound, and language without human labels—simply by pulling matching pairs close and pushing mismatches apart.",
    keyTakeaway:
      "Good representations encode meaning as geometric directions and angles rather than raw pixel/word IDs. Contrastive objectives (InfoNCE / CLIP) normalize embeddings onto a unit hypersphere and maximize cosine similarity between positive pairs against a batch of negatives.",
    labId: "ml-lab-6",
    labTitle: "Lab 6: Contrastive Geometry",
    sections: [
      {
        id: "ml6-cosine",
        heading: "Why Direction (Cosine) Beats Raw Vector Length",
        body: `Raw pixel overlap thinks two night photos look alike even if one shows a dog and the other shows a car. Learned latent vectors align **semantic concepts** along clean angular directions measured by cosine similarity $\\cos(\\theta) = (u \\cdot v) / (\\|u\\|\\|v\\|)$.`,
        links: [
          {
            label: "Open Guided Lab 6: Contrastive Transfer",
            description: "Explore InfoNCE temperature, embedding collapse, and zero-shot heads.",
            kind: "lab",
            action: { tab: "labs", labId: "ml-lab-6" },
          },
        ],
      },
      {
        id: "ml6-clip",
        heading: "Dual Encoders: Teaching Images & Text the Same Coordinate System",
        body: `**CLIP** trains an image encoder and a text encoder side-by-side over millions of caption pairs: matching \`(photo, caption)\` pull toward $+1$, non-matching pairs push away. Once aligned, an image can match *any* fresh text label zero-shot!`,
        callout: {
          kind: "rule",
          title: "Bridge Straight Into Transformers & LLMs",
          body: "Contrastive embeddings feed directly into semantic RAG search and LLM token-unembedding geometry—check Transformers & LLMs Chapter 2 next!",
        },
      },
      {
        id: "ml6-refresh",
        heading: "Refresh Representation Concepts",
        body: `Test your intuition on cosine similarity and contrastive collapse.`,
        links: [
          {
            label: "Quick Refresh: Representations",
            description: "Review flashcards on latent space geometry and transfer.",
            kind: "refresh",
            action: { tab: "drills", unitId: "ml-u6" },
          },
        ],
      },
    ],
  },
];
