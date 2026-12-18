import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { NetworksLabAction } from "../../core/types";

export const NETWORKS_CODEX_CHAPTERS: CodexChapter<NetworksLabAction>[] = [
  {
    id: "networks-ch1-smallworld",
    unitId: "net1-smallworld",
    chapterNum: 1,
    code: "Unit 1 · Small Worlds",
    title: "Rewiring Ring Lattices Into Six Degrees of Separation",
    subtitle: "Watts–Strogatz Shortcuts, Granovetter's Weak Ties & High Clustering Without Giant Diameters",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "Rewire merely 5% of your neighborhood grid edges into random long-distance links and path distance collapses across the planet while cozy local friend circles remain intact.",
    keyTakeaway:
      "**Small-World graphs** marry high local triadic clustering ($C \\gg C_{\\text{ER}}$) with short logarithmic path distances ($L \\sim \\ln N$). Sparse **weak ties** bridging clusters dominate global diffusion speed.",
    featuredDemoId: "networks-topology",
    featuredDemoLabel: "Rewire Ring Into Small World",
    labId: "net-lab-1",
    labTitle: "Lab 1: Rewiring Ring Lattices",
    sections: [
      {
        id: "net-1-sw",
        heading: "1. Path Collapse vs Triangle Survival",
        body: "At rewiring probability $p \\approx 0.1$, global path length already approaches random-graph speed while local clustering stays near $0.35+$—explaining human connectomes and airport hubs.",
        links: [
          {
            label: "Compare Ring Lattice vs Small World",
            description: "Sweep rewiring probability p from 0 to 0.5 live",
            kind: "sandbox",
            action: { tab: "topology-lab", topologyPreset: "small_world_sweetspot" },
          },
        ],
      },
    ],
  },
  {
    id: "networks-ch2-scalefree",
    unitId: "net2-scalefree",
    chapterNum: 2,
    code: "Unit 2 · Scale-Free Hubs",
    title: "Preferential Attachment & The Achilles' Heel of Hubs",
    subtitle: "Barabási–Albert Power Laws P(k) ~ k⁻³, Random Fault Tolerance & Targeted Hub Collapse",
    accent: "#f43f5e",
    readMinutes: 7,
    hook: "Knock out 20% of random nodes on the Internet and packets route cleanly around broken spokes—yet knock out just the top 5% hubs and the giant component fractures immediately.",
    keyTakeaway:
      "Growth plus **preferential attachment** ($\\Pi(k_i) \\propto k_i$) grows heavy power-law hubs ($P(k) \\sim k^{-3}$) with diverging variance $\\langle k^2 \\rangle$—robust to random noise yet exquisitely fragile to hub attacks.",
    featuredDemoId: "networks-topology",
    featuredDemoLabel: "Launch Targeted Hub Attack",
    labId: "net-lab-2",
    labTitle: "Lab 2: Preferential Hubs & Attacks",
    sections: [
      {
        id: "net-2-sf",
        heading: "1. Error Tolerance vs Attack Fragility",
        body: "When most vertices sit as low-degree spokes, random faults almost always strike leaves. Targeted adversary removal of top degree nodes severs multi-cluster hubs at once.",
        links: [
          {
            label: "Test Targeted Hub Collapse Live",
            description: "Compare Random Failure vs Targeted Hub removal",
            kind: "sandbox",
            action: { tab: "topology-lab", topologyPreset: "targeted_hub_collapse" },
          },
        ],
      },
    ],
  },
  {
    id: "networks-ch3-percolation",
    unitId: "net3-percolation",
    chapterNum: 3,
    code: "Unit 3 · Percolation Thresholds",
    title: "All-or-Nothing Spanning Jumps Across Critical Density p_c",
    subtitle: "2D Lattice Site Density p_c ≈ 0.5927, Diverging Correlation Length & Fractal Clusters",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Drill random pores across rock or clear firebreaks through timber: below 59% openness nothing crosses, yet nudging 2% past p_c welds every puddle into one continental highway.",
    keyTakeaway:
      "**Percolation** turns local site randomness into a sharp phase transition at $p_c \\approx 0.5927$ (2D square site) where correlation length diverges and fractal spanning paths emerge cleanly.",
    featuredDemoId: "networks-percolation",
    featuredDemoLabel: "Cross Critical p_c ≈ 0.593",
    labId: "net-lab-3",
    labTitle: "Lab 3: 2D Site Percolation",
    sections: [
      {
        id: "net-3-perc",
        heading: "1. Why Tipping Points Jump Explosively",
        body: "Near criticality, giant component probability follows universal scaling $P_\\infty \\sim (p - p_c)^\\beta$, turning microscopic local links into macroscopic structural transitions.",
        links: [
          {
            label: "Sweep Density Across p_c",
            description: "Watch the spanning cluster snap into existence",
            kind: "sandbox",
            action: { tab: "percolation-lab", percolationPreset: "critical_threshold" },
          },
        ],
      },
    ],
  },
  {
    id: "networks-ch4-epidemics",
    unitId: "net4-epidemics",
    chapterNum: 4,
    code: "Unit 4 · Network Epidemics",
    title: "Why Hub Variance Erases Random-Mixing Epidemic Bounds",
    subtitle: "Second Moment ⟨k²⟩/⟨k⟩ Amplification & Exploiting the Friendship Paradox to Shield Hubs",
    accent: "#fb923c",
    readMinutes: 6,
    hook: "Your friends almost certainly have more friends than you do—and exploiting that simple graph paradox lets epidemiologists crush outbreaks with a fraction of random vaccines.",
    keyTakeaway:
      "In heterogeneous networks, reproduction scales with excess degree $\\langle k^2 \\rangle / \\langle k \\rangle$. **Acquaintance vaccination** samples nodes proportional to $k$, neutralizing super-spreader hubs fast.",
    featuredDemoId: "networks-percolation",
    featuredDemoLabel: "Shield Social Hubs Live",
    labId: "net-lab-4",
    labTitle: "Lab 4: SIR Contagion & Hub Shields",
    sections: [
      {
        id: "net-4-epi",
        heading: "1. Targeted Immunization vs Random Dosing",
        body: "Removing 20% top hubs drops effective reproduction cleanly while 20% random dosing leaves super-spreader bridges untouched.",
        links: [
          {
            label: "Run Hub Vaccination Comparison",
            description: "Contrast Random vs Hub-Targeted immunization",
            kind: "sandbox",
            action: { tab: "percolation-lab", percolationPreset: "hub_vaccination_shield" },
          },
        ],
      },
    ],
  },
  {
    id: "networks-ch5-kuramoto",
    unitId: "net5-kuramoto",
    chapterNum: 5,
    code: "Unit 5 · Kuramoto Sync",
    title: "Spontaneous Synchronization From Fireflies to Power Grids",
    subtitle: "Coupled Phase ODEs θ̇_i = ω_i + (K/N)Σsin(θ_j−θ_i), Order Vector r & Threshold K_c",
    accent: "#10b981",
    readMinutes: 7,
    hook: "Thousands of swamp fireflies drift asynchronously at dusk—until mutual phase nudges push coupling past threshold Kc and an entire riverbank flashes together in unison.",
    keyTakeaway:
      "The **Kuramoto model** collapses N-body pairwise sines into one collective mean field $\\dot{\\theta}_i = \\omega_i + K r \\sin(\\psi - \\theta_i)$. Above $K_c = \\sqrt{8/\\pi}\\,\\sigma_\\omega$, order parameter $r$ surges spontaneously.",
    featuredDemoId: "networks-kuramoto",
    featuredDemoLabel: "Sync Kuramoto Fireflies",
    labId: "net-lab-5",
    labTitle: "Lab 5: Kuramoto Fireflies",
    sections: [
      {
        id: "net-5-kur",
        heading: "1. Phase-Locked Core vs Drifting Outliers",
        body: "Raising frequency diversity $\\sigma_\\omega$ raises the coupling barrier $K_c$ linearly—explaining why grid generators must hold tight frequency droop before synchronizing.",
        links: [
          {
            label: "Cross Kc Into Emergent Sync",
            description: "Sweep K and σ while watching the cyan order vector r",
            kind: "sandbox",
            action: { tab: "kuramoto-lab", kuramotoPreset: "locked_fireflies" },
          },
        ],
      },
    ],
  },
  {
    id: "networks-ch6-ising-pagerank",
    unitId: "net6-ising-pagerank",
    chapterNum: 6,
    code: "Unit 6 · Ising & PageRank",
    title: "Curie Criticality on Spin Lattices & Spectral Link Authority",
    subtitle: "Onsager's Tc = 2.269 Fractal Domains, Markov Random Surfers & Eigenvalue Convergence α",
    accent: "#38bdf8",
    readMinutes: 7,
    hook: "The exact mathematical spirit deciding whether a 2D crystal melts at T = 2.269 or a brain hits peak criticality mirrors how Google's random surfer converges across billions of web hyperlinks.",
    keyTakeaway:
      "On 2D **Ising lattices**, heating across $T_c \\approx 2.269$ melts ferromagnetic domains through scale-invariant fractals; in **PageRank**, teleportation $\\alpha \\approx 0.85$ ensures unique convergence at geometric rate $|\\lambda_2| \\le \\alpha$.",
    featuredDemoId: "networks-ising",
    featuredDemoLabel: "Sweep Ising Tc & PageRank",
    labId: "net-lab-6",
    labTitle: "Lab 6: Ising Spins & PageRank",
    sections: [
      {
        id: "net-6-ipr",
        heading: "1. Critical Slowing & Spectral Gaps",
        body: "Teleport probability $(1 - \\alpha)$ caps worst-case relaxation length on directed graphs, eliminating rank sinks and ensuring convergence in under 50 power iterations.",
        links: [
          {
            label: "Explore 2D Ising Tc & Spectral Flow",
            description: "Flip between Metropolis spins and directed PageRank",
            kind: "sandbox",
            action: { tab: "ising-lab", isingPreset: "ising_critical_tc" },
          },
        ],
      },
    ],
  },
];
