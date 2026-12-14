import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { LawhistLabAction } from "../../core/types";

export const LAWHIST_CODEX_CHAPTERS: CodexChapter<LawhistLabAction>[] = [
  {
    id: "lh-ch1-ruleoflaw",
    unitId: "lh1-ruleoflaw",
    chapterNum: 1,
    code: "Chapter 1 · Rule of Law",
    title: "From Written Publicity to Magna Carta Due Process",
    subtitle: "Separating Rule OF Law From Arbitrary Decree",
    accent: "#f43f5e",
    readMinutes: 6,
    hook: "A dictator writing harsh statutes acts 'by law'—yet lacks the Rule of Law. What single structural boundary flips coercion into liberty?",
    keyTakeaway:
      "**Rule of Law** requires laws to be **public, prospective, general**, and independently enforced *against rulers themselves* (cemented by Magna Carta Clause 39 and *stare decisis* / civil codification).",
    labId: "lhlab-4-synthesis",
    labTitle: "Lab 4: Institutional Synthesis",
    sections: [
      {
        id: "lh-1-due",
        heading: "1. Why General Prospective Rules Unlock Commerce",
        body: "When merchants and citizens trust that no sheriff can seize assets retroactively without due process (`habeas corpus`), investment horizons expand from months to decades.",
      },
    ],
  },
  {
    id: "lh-ch2-constitutions",
    unitId: "lh2-constitutions",
    chapterNum: 2,
    code: "Chapter 2 · Checks & Balances",
    title: "Madisonian Veto Players, Parliamentary Fusion & Judicial Review",
    subtitle: "Federalist #51 Equilibrium vs Policy Gridlock",
    accent: "#fb7185",
    readMinutes: 6,
    hook: "Adding extra legislative chambers and court vetoes protects minority rights—yet slows down crisis legislation. How do republics tune the knob?",
    keyTakeaway:
      "Every independent **Veto Player** (Upper Senate, Executive Veto, Independent Courts under *Marbury v. Madison*) raises the consensus threshold required to abridge liberties cleanly.",
    featuredDemoId: "lawhist-checks",
    featuredDemoLabel: "Test Constitutional Checks",
    labId: "lhlab-2-checks",
    labTitle: "Lab 2: Constitutional Veto Gates",
    sections: [
      {
        id: "lh-2-veto",
        heading: "1. Presidential Separation vs Autocratic Decree",
        body: "Test `Rights Curtailment` inside Constitutional Checks Lab: watch independent judges strike unconstitutional bills even after legislative passage—then strip judicial independence to see Safeguards collapse.",
        links: [
          {
            label: "Strike Down Rights Curtailment via Courts",
            description: "Inspect 4 veto gates defending entrenched rights",
            kind: "sandbox",
            action: { tab: "checks-lab", systemType: "presidential", billType: "rights_curtailment", bicameral: true, judiciary: true },
          },
        ],
      },
    ],
  },
  {
    id: "lh-ch3-voting",
    unitId: "lh3-voting",
    chapterNum: 3,
    code: "Chapter 3 · Voting & Arrow",
    title: "Condorcet Cycles, Spoiler Effects & Arrow's Impossibility Theorem",
    subtitle: "Why No Ranked Voting System Can Satisfy Every Fairness Axiom Simultaneously",
    accent: "#f59e0b",
    readMinutes: 7,
    hook: "Can three rational voters combine crisp non-contradictory preferences `(A>B>C)`, `(B>C>A)`, `(C>A>B)` into a group that prefers `A>B`, `B>C`, AND `C>A` simultaneously?",
    keyTakeaway:
      "Plurality suffers **Spoiler splits**, IRV suffers **Center-Squeeze**, and **Arrow's Theorem** proves even pairwise Condorcet tournaments cannot escape societal cycles across 3+ candidates.",
    featuredDemoId: "lawhist-voting",
    featuredDemoLabel: "Trigger Condorcet Cycle",
    labId: "lhlab-1-voting",
    labTitle: "Lab 1: Voting Paradoxes",
    sections: [
      {
        id: "lh-3-arrow",
        heading: "1. Plurality vs IRV vs Borda vs Pairwise Condorcet",
        body: "Run identical ballots through all four tally rules in Voting Lab: watch Plurality elect `A` despite 60% preferring `B`, or summon a pure cyclical loop where whoever controls the vote order dictates the outcome!",
        links: [
          {
            label: "Launch Condorcet Cycle (A > B > C > A)",
            description: "Inspect Arrow's Impossibility on live ballots",
            kind: "sandbox",
            action: { tab: "voting-lab", preset: "condorcet_cycle" },
          },
          {
            label: "Expose Plurality Spoiler Effect",
            description: "Compare Plurality 'A' vs Condorcet/IRV 'B'",
            kind: "sandbox",
            action: { tab: "voting-lab", preset: "spoiler_effect" },
          },
        ],
      },
    ],
  },
  {
    id: "lh-ch4-lawecon",
    unitId: "lh4-law-econ",
    chapterNum: 4,
    code: "Chapter 4 · Law & Economics",
    title: "The Coase Theorem, Transaction Friction & Hand Negligence",
    subtitle: "When Private Deals Work Around Any Law—And When Courts Must Pick Defaults Wisely",
    accent: "#eab308",
    readMinutes: 6,
    hook: "Suppose a factory makes `$120` profit, emits `$90` smoke damage to a neighbor's farm, and can buy a `$40` filter. Does it matter who owns the legal clean-air right?",
    keyTakeaway:
      "With **$0 transaction costs**, private bargaining installs the `$40` filter regardless of legal right (**Coase Invariance**). Once real legal/collective-action costs rise past `$50`, bargaining fails—forcing law to assign duties to the **least-cost avoider**.",
    featuredDemoId: "lawhist-coase",
    featuredDemoLabel: "Test Coase & Institutions",
    labId: "lhlab-3-coase",
    labTitle: "Lab 3: Coase & Institutions",
    sections: [
      {
        id: "lh-4-coase",
        heading: "1. Property Rules, Liability Rules & Friction",
        body: "Drag Transaction Cost from `$0` up to `$65` in Coase Lab to watch mutual side-payments freeze immediately, leaving society stuck with `$90` pollution harm.",
        links: [
          {
            label: "Freeze Coase Bargaining at $65 Friction",
            description: "See transaction costs block an obvious $40 filter fix",
            kind: "sandbox",
            action: { tab: "institutions-lab", mode: "coase", txCost: 65, entitlement: "polluter_right" },
          },
        ],
      },
    ],
  },
  {
    id: "lh-ch5-institutions",
    unitId: "lh5-institutions",
    chapterNum: 5,
    code: "Chapter 5 · Why Nations Thrive",
    title: "Inclusive vs Extractive Institutions & Ostrom's Commons Rules",
    subtitle: "1688 Credible Commitment, Creative Destruction & Polycentric Self-Governance",
    accent: "#10b981",
    readMinutes: 7,
    hook: "Two halves of the exact same border city (Nogales) share climate, soil, and culture—why do incomes diverge 3× across the fence?",
    keyTakeaway:
      "**Inclusive institutions** (broad secure property + pluralistic political entry) compound innovation across centuries, while **extractive elites** stifle new technology out of fear of creative destruction.",
    labId: "lhlab-3-coase",
    labTitle: "Lab 3: 100-Yr Institutional Growth",
    sections: [
      {
        id: "lh-5-ar",
        heading: "1. Critical Junctures & Commons Design",
        body: "Simulate 100-year GDP/capita & Gini paths cleanly, and study Elinor Ostrom's 8 polycentric principles proving local communities manage shared forests & fisheries without Leviathans.",
        links: [
          {
            label: "Compare Inclusive vs Extractive 100-Yr Paths",
            description: "Inspect compounding GDP and Gini divergence curves",
            kind: "sandbox",
            action: { tab: "institutions-lab", mode: "institutions", propSec: 0.2, broadAcc: 0.2, eliteExt: 0.8 },
          },
        ],
      },
    ],
  },
  {
    id: "lh-ch6-intl",
    unitId: "lh6-intl-law",
    chapterNum: 6,
    code: "Chapter 6 · International Law",
    title: "Westphalian Sovereignty, Geneva Conventions & Jus Cogens",
    subtitle: "How Anarchic States Cooperate Through Reciprocity Without a World Police Force",
    accent: "#6366f1",
    readMinutes: 5,
    hook: "With no global police force arresting violating states, why do 99% of aviation, shipping, and bilateral trade agreements hold daily?",
    keyTakeaway:
      "Anchored in **1648 Westphalian sovereignty**, states enforce compliance via iterated **Tit-for-Tat reciprocity** and bond reputation—while **Jus Cogens** bans slavery, torture, and genocide universally.",
    labId: "lhlab-4-synthesis",
    labTitle: "Lab 4: Institutional Synthesis",
    sections: [
      {
        id: "lh-6-intl",
        heading: "1. Jus ad Bellum vs Jus in Bello",
        body: "Even during armed conflict, Geneva's *Jus in Bello* shields non-combatant civilians and POWs unconditionally—separate from whether starting war (*Jus ad Bellum*) was legal.",
      },
    ],
  },
];
