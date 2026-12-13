import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { ProbStatsLabAction } from "../../core/types";

export const PROBSTATS_CODEX_CHAPTERS: CodexChapter<ProbStatsLabAction>[] = [
  {
    id: "ps-ch-1",
    unitId: "ps1-spaces",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Independence, Pair Collisions & Gambler's Fallacy",
    subtitle: "Why Random Coins Keep No Memory — And 23 People Share Birthdays",
    accent: "#a855f7",
    readMinutes: 5,
    hook: "Flip a fair coin and watch Heads land six times in a row. Does Tails now owe you a cosmic comeback? No—the 7th spin still pays strict 50/50.",
    keyTakeaway:
      "Independent trials reset cleanly every time (`P(A|B) = P(A)`). Randomness naturally creates clusters without cheating, while shared-match problems blow up quadratically because *pairs* grow as `N(N-1)/2`.",
    labId: "ps-lab-1",
    labTitle: "Lab 1: Bust Gambler's Fallacy",
    featuredDemoId: "probstats-mc",
    featuredDemoLabel: "Test Live Coin Runs",
    sections: [
      {
        id: "ps1-memoryless",
        heading: "1. Fair Coins Own Zero Memory",
        body: "Expecting Tails after `HHHHHH` is the classic **Gambler's Fallacy**. The universe tracks zero coin debt! The Law of Large Numbers only makes the *fraction* `Heads / N` settle near `50%` over huge `N` by drowning 6 early heads inside millions of ordinary flips.",
        callout: {
          kind: "myth",
          title: "Myth: Evenly Alternating HTHTHT Looks Truly Random",
          body: "When asked to fake 50 random flips, humans rarely write streaks past 3—whereas genuine independent coin runs hit 5+ streaks >35% of the time!",
        },
        links: [
          { label: "Measure Live Post-Streak Odds", description: "Flip thousands of coins and check odds after 5+ Heads", kind: "sandbox", action: { tab: "montecarlo-lab" } },
          { label: "Open Guided Lab 1", description: "Explore pair collisions & independence cleanly", kind: "lab", action: { tab: "labs", labId: "ps-lab-1" } },
        ],
      },
      {
        id: "ps1-pairs",
        heading: "2. Why 23 Strangers Already Hit >50% Birthday Matches",
        body: "**Count pairs, not heads!** With `23` guests, there are `23 × 22 / 2 = 253` unique pairs checking for matching days. Each miss holds odds `364/365`, so `(364/365)^253 = 0.499` zero-match chance -> **`50.7%` collision!** By 57 guests (`1,596` pairs), collisions top **99%**.",
      },
    ],
  },
  {
    id: "ps-ch-2",
    unitId: "ps2-bayes",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Bayes' Theorem & the Base-Rate Paradox",
    subtitle: "Why a 95% Test Alert Can Still Be False 84% of the Time",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "Suppose a malware detector catches 95% of infections and flags only 5% false alarms. An alert pops up on your laptop. Should you panic? Look at the background Base Rate first!",
    keyTakeaway:
      "Bayes balances True Positives (`Prevalence × Sensitivity`) against False Positives (`(1 - Prevalence) × FPR`). When rare conditions sit at 1% prevalence, 5% false alarms across the 99% healthy crowd easily outnumber true alerts.",
    labId: "ps-lab-2",
    labTitle: "Lab 2: Base-Rate 1,000-Dot Grid",
    featuredDemoId: "probstats-bayes",
    featuredDemoLabel: "Explore 1,000-Dot Bayes Grid",
    sections: [
      {
        id: "ps2-counts",
        heading: "1. Natural Frequencies Beat Confusing Percentages",
        body: "Always picture `1,000` real cases instead of plugging decimals blindly:\n\n| Group (`1,000 Total` at `1%` Rare Prevalence) | Test Positive (`Alert!`) | Test Negative |\n| :--- | :---: | :---: |\n| **10 Actually Affected** (`95%` Sensitivity) | **~9.5 True Positives** | ~0.5 Missed (`FN`) |\n| **990 Clean / Healthy** (`5%` FPR) | **~49.5 False Alarms (`FP`)** | ~940.5 Safe (`TN`) |\n\nOut of `~59` total alarms, only `9.5 / 59 ≈ 16%` are truly positive—`84%` are false alarms!",
        callout: {
          kind: "analogy",
          title: "Searchlight Inside a Huge Safe Crowd",
          body: "Even an ultra-sharp 5% false alarm spotlight lights up nearly 50 innocent bystanders out of 990—swamping the 9 true targets inside a rare 1% needle-in-haystack search.",
        },
        links: [
          { label: "Paint 1,000 Population Icons Live", description: "Slide Prevalence, Sensitivity & FPR cleanly", kind: "sandbox", action: { tab: "bayes-lab" } },
          { label: "Check Bayes Odds Reference", description: "Inspect Likelihood Ratio multiplication in Atlas", kind: "atlas", action: { tab: "atlas", atlasSection: "bayes" } },
        ],
      },
      {
        id: "ps2-odds",
        heading: "2. Why Confirmatory Second Tests Jump Accuracy Fast",
        body: "Use that `16%` Posterior as your brand-new Prior into an independent follow-up test: `0.16` odds (~1:5) × `19` likelihood ratio = `~3.6:1` odds -> **`78%+` Posterior** immediately!",
      },
    ],
  },
  {
    id: "ps-ch-3",
    unitId: "ps3-ev",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Distributions, Expected Value & Calibration",
    subtitle: "Geometric Dry Streaks, Linearity Tricks & Scoring Predictions Honestly",
    accent: "#3b82f6",
    readMinutes: 5,
    hook: "A 5% drop averages once every 20 clears—yet 1 out of 8 players still walks away completely empty-handed after 40 clears. Means alone hide Geometric tails.",
    keyTakeaway:
      "Use `E[X] = Σ x·P(x)` cleanly via Linearity of Expectation without worrying about correlations, while guarding against Geometric miss streaks `(1-p)^N` and uncalibrated 99% overconfidence.",
    labId: "ps-lab-3",
    labTitle: "Lab 3: EV & Geometric Tails",
    sections: [
      {
        id: "ps3-tails",
        heading: "1. Geometric Waiting Times & Skewed Payoffs",
        body: "For independent drops with probability `p`, waiting `k` tries with zero hits scales as `(1 - p)^k`. At `p = 5%`, `(0.95)^60 ≈ 4.6%`—explaining why **Soft + Hard Pity** exists in modern RPGs (`gamedesign`).\n\nMeanwhile, **Linearity of Expectation** guarantees `E[X + Y] = E[X] + E[Y]` holds unconditionally even if `X` and `Y` correlate!",
        links: [
          { label: "Inspect Skewed Distribution Shapes", description: "Contrast Right-Skewed mean vs median in CLT Lab", kind: "sandbox", action: { tab: "clt-lab" } },
          { label: "Browse Classic Distributions Table", description: "Check Bernoulli, Binomial, Geometric & Normal formulas", kind: "atlas", action: { tab: "atlas", atlasSection: "distributions" } },
        ],
      },
    ],
  },
  {
    id: "ps-ch-4",
    unitId: "ps4-variance",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Variance, Tail Risk & the Flaw of Averages",
    subtitle: "Why Mean Latencies Hide Outages & Bimodal Averages Fit Nobody",
    accent: "#f59e0b",
    readMinutes: 5,
    hook: "Stick one hand in boiling water and one hand in ice water: your *average* comfort score looks pleasant—while both hands actually hurt. That is the Flaw of Averages.",
    keyTakeaway:
      "A single average obscures skewness and bimodal splits. Report Median (`p50`) alongside high-tail percentiles (`p95`/`p99`) and Standard Deviation (`σ`) whenever spread matters.",
    labId: "ps-lab-4",
    labTitle: "Lab 4: Flaw of Averages & Skew",
    sections: [
      {
        id: "ps4-skew",
        heading: "1. Right-Skewed Tails vs Bimodal Valleys",
        body: "- **Right Skew (Incomes, API Timeouts):** A small 5% heavy tail rockets Mean way past Median `p50`.\n- **Bimodal U-Shape:** Half the cohort lands low (`0.1`) and half lands high (`0.9`). Mean sits cleanly at `0.5` inside an empty ghost zone!\n- **Independent Variances Add (`σ_total² = σ₁² + σ₂²`):** Standard deviation grows like hypotenuse `√(σ₁² + σ₂²)`, never linearly.",
        links: [
          { label: "Load Bimodal U-Shape at N = 1", description: "See true population clusters sit miles away from Mean", kind: "sandbox", action: { tab: "clt-lab" } },
          { label: "Open Unit 4 Variance Drills", description: "Test skewness and p99 latency intuition", kind: "refresh", action: { tab: "drills", unitId: "ps4-variance" } },
        ],
      },
    ],
  },
  {
    id: "ps-ch-5",
    unitId: "ps5-clt",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "The Central Limit Theorem & √N Scaling",
    subtitle: "Why Averaging Weird Shapes Always Turns Into a Bell Curve",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Sample single flat dice rolls and your histogram stays completely flat—now average 25 rolls together and an unmistakable bell curve locks right into place.",
    keyTakeaway:
      "Averaging `N` independent finite-variance samples narrows spread cleanly by `σ / √N` and morphs virtually any strange skewed or bimodal parent into a predictable Normal bell curve by `N ≈ 30`.",
    labId: "ps-lab-5",
    labTitle: "Lab 5: CLT Bell Curve Morph",
    featuredDemoId: "probstats-clt",
    featuredDemoLabel: "Watch CLT Morph Shapes Live",
    sections: [
      {
        id: "ps5-bell",
        heading: "1. Watch Width Collapse at Exact `1 / √N` Rate",
        body: "**Worked Precision Budget:** Suppose raw single trials swing with `σ = 10%`.\n\n| Sample Size (`N`) | Standard Error (`σ / √N`) | Relative Uncertainty |\n| :---: | :---: | :--- |\n| `1` | `10.0%` | Full jagged parent shape |\n| `4` | `5.0%` | Half width (`4×` cost!) |\n| `16` | `2.5%` | Quarter width (`16×` cost!) |\n| `100` | `1.0%` | Tight 1/10th Normal bell |",
        callout: {
          kind: "analogy",
          title: "The 4× Rule for Every Poll & A/B Test",
          body: "Want half the uncertainty on your website conversion test or game damage balance? You ALWAYS need `2² = 4×` more players, never just twice as many!",
        },
        links: [
          { label: "Watch Uniform & Skewed Shapes Turn Normal", description: "Toggle N = 1 -> 5 -> 30 live in CLT Simulator", kind: "sandbox", action: { tab: "clt-lab" } },
          { label: "Open Guided Lab 5", description: "Verify 1/√N error-bar scaling visually", kind: "lab", action: { tab: "labs", labId: "ps-lab-5" } },
        ],
      },
    ],
  },
  {
    id: "ps-ch-6",
    unitId: "ps6-montecarlo",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Monte Carlo Simulation & Convergence",
    subtitle: "Estimating π, Hard Integrals & RNG Pity By Throwing Random Darts",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "Can't solve a tangled 20-dimensional formula or recursive soft-pity loot equation with pen and paper? Throw 2,000 random simulated runs and measure directly!",
    keyTakeaway:
      "Monte Carlo exchanges messy exact calculus for repeatable random trials converging smoothly via the Law of Large Numbers at predictable `1 / √N` speed—making 100× trials buy 10× tighter precision.",
    labId: "ps-lab-6",
    labTitle: "Lab 6: Monte Carlo Darts & LLN",
    featuredDemoId: "probstats-mc",
    featuredDemoLabel: "Throw Monte Carlo π Darts",
    sections: [
      {
        id: "ps6-darts",
        heading: "1. Estimating π Inside a Square Target",
        body: "Drop uniform `(x, y)` points inside `[0,1] × [0,1]` (`Area = 1.0`). Points obeying `x² + y² <= 1` sit inside a unit quarter-circle (`Area = π / 4`). Therefore `4 × (Hits / Total) -> π ≈ 3.14159` cleanly as throws mount!",
        links: [
          { label: "Throw 2,000+ π Darts Live", description: "Watch live estimate + LLN error trace settle on 3.14", kind: "sandbox", action: { tab: "montecarlo-lab" } },
          { label: "Open Guided Lab 6", description: "Connect Monte Carlo back to game loot & evals", kind: "lab", action: { tab: "labs", labId: "ps-lab-6" } },
        ],
      },
    ],
  },
];
