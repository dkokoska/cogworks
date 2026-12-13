import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { GeopoliticsLabAction } from "../../core/types";

export const GEOPOLITICS_CODEX_CHAPTERS: CodexChapter<GeopoliticsLabAction>[] = [
  {
    id: "geo-ch-1",
    unitId: "geo1-chokepoints",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Geography, Rivers & Maritime Chokepoints",
    subtitle: "Why Oceans Unite Markets 20x Cheaper Than Roads—Until Narrow Straits Pinch",
    accent: "#fb923c",
    readMinutes: 5,
    hook: "Shipping one heavy container from Shanghai to Rotterdam by sea costs a fraction of trucking it across just one mountain range. Yet every Asia–Europe vessel squeezes through two narrow strips of water!",
    keyTakeaway:
      "Water friction beats land haulage ~`15–20x`, concentrating world commerce through **Malacca (~25%)**, **Hormuz (~20% oil/LNG)**, and **Suez (~12%)**. Blocking Suez forces `+14d` Cape detours that shrink global ship supply!",
    labId: "glab-1-chokepoints",
    labTitle: "Lab 1: Block Straits",
    featuredDemoId: "geopolitics-chokepoints",
    featuredDemoLabel: "Close Suez & Malacca Live to Inspect Global Reroutes",
    sections: [
      {
        id: "geo1-straits",
        heading: "1. Why Narrow Water Controls Vast Continents",
        body: "- **Navigable Rivers:** Connect deep agricultural plains directly into tax hubs (Rhine, Mississippi, Yangtze).\n- **Chokepoint Geometry:** Only 20 miles wide—cheap to blockade, massively costly to bypass.",
        links: [
          { label: "Open Maritime Chokepoint Lab", description: "Toggle Suez, Malacca, Hormuz & Panama live", kind: "sandbox", action: { tab: "trade-lab", blockedPoints: ["suez"] } },
        ],
      },
    ],
  },
  {
    id: "geo-ch-2",
    unitId: "geo2-trade",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Trade Networks & Comparative Advantage",
    subtitle: "Balancing Cost-Optimal Hubs Against Tail-Risk Shocks",
    accent: "#f59e0b",
    readMinutes: 5,
    hook: "Why did ultra-efficient factories run out of `$1` microcontrollers for months after one regional shock, stalling billion-dollar auto plants?",
    keyTakeaway:
      "Ricardo's **Comparative Advantage** unlocks mutual specialization gains, yet pure **Just-in-Time** optimization erases slack buffers—making tight hub-and-spoke networks brittle.",
    labId: "glab-2-trade",
    labTitle: "Lab 2: Trade Resilience",
    sections: [
      {
        id: "geo2-buffers",
        heading: "1. Efficiency vs. Survivability",
        body: "Healthy systems reserve small inventory slack (`Just-in-Case`) and regional redundancy (`China+1 / Friendshoring`) to absorb shocks cleanly.",
        links: [
          { label: "Stress-Test Tariffs & Straits", description: "Slide tariff friction alongside blocked waterways", kind: "sandbox", action: { tab: "trade-lab", blockedPoints: ["hormuz"], tariffPct: 35 } },
        ],
      },
    ],
  },
  {
    id: "geo-ch-3",
    unitId: "geo3-empires",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Fiscal-Military States & Imperial Overstretch",
    subtitle: "Paul Kennedy's Curve: When Border Garrison Costs Outgrow Core Taxes",
    accent: "#ef4444",
    readMinutes: 5,
    hook: "Why do sprawling empires (Late Rome, Habsburg Spain, late Ming) keep conquering borders only to suffer silver coin debasement, debt spirals, and sudden hollowing?",
    keyTakeaway:
      "While core taxable output grows sub-linearly $R^{1.35}$, frontier logistics and garrison overhead compound superlinearly $R^{2.25}$ (**Loss-of-Strength Gradient**)—flipping net surplus negative past the overstretch threshold!",
    labId: "glab-3-overstretch",
    labTitle: "Lab 3: Overstretch Cliff",
    sections: [
      {
        id: "geo3-curve",
        heading: "1. The Sustainable Frontier Curve",
        body: "$$\\text{Net Surplus}(R) = \\text{Revenue}(R^{1.35}) - \\text{Logistics}(R^{2.25})$$\n\nHiking coercive taxes past the core threshold shrinks trade (`Laffer drag`) while frontier wars accelerate deficit spiraling.",
        links: [
          { label: "Plot Imperial Overstretch Live", description: "Drag territory radius past fiscal break-even", kind: "sandbox", action: { tab: "empire-lab", empirePreset: { radius_scale: 2.3, tax_rate_pct: 22, frontier_threat: 60 } } },
        ],
      },
    ],
  },
  {
    id: "geo-ch-4",
    unitId: "geo4-alliances",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Balance of Power & 1914 Alliance Cascades",
    subtitle: "Balancing Coalitions, Buck-Passing & Rigid Mobilization Timetables",
    accent: "#8b5cf6",
    readMinutes: 5,
    hook: "How did a localized assassination in Sarajevo trigger a global multi-million-person conflict across France, Russia, Germany, Britain, and the Ottomans within 37 days?",
    keyTakeaway:
      "**Chain-ganging** binds major powers to reckless allies via rigid offensive timetables, whereas **Balancing** coalitions deter hegemons cleanly when diplomacy retains time buffers.",
    labId: "glab-4-alliances",
    labTitle: "Lab 4: 1914 vs 1962",
    sections: [
      {
        id: "geo4-cascades",
        heading: "1. Time Compression Breeds Panic",
        body: "When mobilization schedules allow zero pause, every capital races to strike first rather than concede the opening frontier.",
        links: [
          { label: "Compare 1914 vs 1962 Presets", description: "Inspect escalation risk inside Deterrence Lab", kind: "sandbox", action: { tab: "deterrence-lab", deterrencePreset: "1914" } },
        ],
      },
    ],
  },
  {
    id: "geo-ch-5",
    unitId: "geo5-deterrence",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Deterrence, Signaling & Thucydides Traps",
    subtitle: "Defusing the Security Dilemma With Costly Signals & Face-Saving Off-Ramps",
    accent: "#06b6d4",
    readMinutes: 5,
    hook: "Two neighbors each buy missile shields strictly out of fear—yet both interpret the neighbor's shield as preparation for a surprise first strike. How do rivals break this loop?",
    keyTakeaway:
      "The **Security Dilemma** and **Thucydides Trap** turn fear self-fulfilling unless leaders deploy **costly credible signals**, private **backchannels**, and **face-saving exit ramps**.",
    labId: "glab-5-deterrence",
    labTitle: "Lab 5: Deterrence Levers",
    sections: [
      {
        id: "geo5-signals",
        heading: "1. Why Hotlines & Redlines Beat Ambiguity",
        body: "Clear, narrow, verifiable redlines prevent accidental probes while dignified concessions (like 1962 Jupiter–Cuba reciprocity) let leaders retreat peacefully.",
        links: [
          { label: "Tune Deterrence & Off-Ramps Live", description: "Lower escalation odds even under sharp power shifts", kind: "sandbox", action: { tab: "deterrence-lab", deterrencePreset: "balanced" } },
        ],
      },
    ],
  },
  {
    id: "geo-ch-6",
    unitId: "geo6-supply",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Energy, Semiconductors & Subsea Corridors",
    subtitle: "21st-Century Bottlenecks in Cleanrooms, Minerals & Fiber Optics",
    accent: "#10b981",
    readMinutes: 5,
    hook: "Over 95% of internet traffic crosses tiny garden-hose-thick subsea glass cables funneled through the same narrow straits mapped by 19th-century steamships.",
    keyTakeaway:
      "Modern geopolitics preserves classic chokepoint mathematics inside **sub-5nm EUV lithography**, **critical mineral refining**, and **subsea cable corridors**, countered only by **strategic reserves** and multi-region redundancy.",
    labId: "glab-6-supply",
    labTitle: "Lab 6: Supply Hubs",
    sections: [
      {
        id: "geo6-modern",
        heading: "1. From Flows to Capex Stockpiles",
        body: "Transitioning toward batteries and AI chips swaps daily crude-tanker dependency for concentrated upfront refining hubs and lithography bottlenecks.",
        links: [
          { label: "Browse Chokepoints Atlas", description: "Compare classic maritime shares side by side", kind: "atlas", action: { tab: "atlas", atlasSection: "chokepoints" } },
        ],
      },
    ],
  },
];
