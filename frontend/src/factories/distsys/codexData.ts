import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { DistsysLabAction } from "../../core/types";

export const DISTSYS_CODEX_CHAPTERS: CodexChapter<DistsysLabAction>[] = [
  {
    id: "ds-ch1-fallacies",
    unitId: "ds1-fallacies",
    chapterNum: 1,
    code: "Chapter 1 · Distributed Realities",
    title: "The Fallacies of Distributed Computing, Clocks & Idempotency",
    subtitle: "Why Physical Time Lies Across Racks and Every Retry Must Be Safe",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Wait—if NTP syncs two cloud machines within milliseconds, why do distributed databases refuse to trust wall-clock timestamps to order financial transfers?",
    keyTakeaway:
      "Networks drop packets asynchronously, GC pauses freeze threads cleanly mid-heartbeat, and NTP clocks jump backward—making **monotonic Lamport/hybrid logical ordering** & **idempotency keys** non-negotiable.",
    labId: "dslab-1-raft",
    labTitle: "Lab 1: Raft Quorum & CAP Split",
    sections: [
      {
        id: "ds-1-retries",
        heading: "1. At-Least-Once vs. Exactly-Once Effects",
        body: "True `exactly-once` physical delivery does not exist over unreliable links; systems combine `at-least-once` retries with deterministic **Idempotency Keys** & Write-Ahead Logs so duplicate deliveries never double-charge.",
      },
    ],
  },
  {
    id: "ds-ch2-cap",
    unitId: "ds2-cap-pacelc",
    chapterNum: 2,
    code: "Chapter 2 · CAP & PACELC",
    title: "Quorum Intersection, Split-Brain Partitions & Latency vs. Consistency",
    subtitle: "Choosing Between Freezing Minority Writes (CP) and Merging Divergent State (AP)",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "When a fiber cut slices your 5-node cluster into islands of 2, 2, and 1, what physically happens to incoming client writes?",
    keyTakeaway:
      "Network partitions **P** always happen; under a partition, **CP** halts minority/quorum-less islands to forbid stale split-brain, whereas **AP** serves writes everywhere and resolves conflicts later (`PACELC`).",
    featuredDemoId: "distsys-raft",
    featuredDemoLabel: "Trigger 2-2-1 Split Across CP vs AP",
    labId: "dslab-1-raft",
    labTitle: "Lab 1: Raft Quorum & CAP Split",
    sections: [
      {
        id: "ds-2-quorum",
        heading: "1. Majority Quorum Math (⌊N/2⌋ + 1)",
        body: "Why odd sizes `3, 5, 7`? Two strict majorities in an `N`-node cluster always share at least 1 overlapping node cleanly—ensuring any newly elected leader observes the latest committed write.",
        links: [
          {
            label: "Trigger 2-2-1 Quorum Freeze",
            description: "Inspect CP stall vs AP divergent log writes",
            kind: "sandbox",
            action: { tab: "raft-lab", scenario: "split_2_2_1", capMode: "cp" },
          },
        ],
      },
    ],
  },
  {
    id: "ds-ch3-raft",
    unitId: "ds3-raft-consensus",
    chapterNum: 3,
    code: "Chapter 3 · Raft Consensus",
    title: "Leader Terms, Log Replication & Fencing Stale Leaders",
    subtitle: "How etcd, CockroachDB, Consul & TiKV Agree on Linearizable History",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "How does a cluster stop a zombie leader—just waking up from a 10-second Java GC freeze—from overwriting committed newer logs?",
    keyTakeaway:
      "Every RPC carries monotonically rising **Term** numbers and **Log Matching** index checks; minority nodes instantly reject stale lower-term requests (`fencing`), preserving linearizability.",
    featuredDemoId: "distsys-raft",
    featuredDemoLabel: "Inspect 3-2 Partition Split",
    labId: "dslab-1-raft",
    labTitle: "Lab 1: Raft Quorum & CAP Split",
    sections: [
      {
        id: "ds-3-elections",
        heading: "1. Randomized Election Timeouts",
        body: "Followers wait random `150–300 ms` silence intervals before declaring Candidate elections—preventing infinite symmetric split votes cleanly without global coordination.",
      },
    ],
  },
  {
    id: "ds-ch4-sharding",
    unitId: "ds4-sharding-ring",
    chapterNum: 4,
    code: "Chapter 4 · Sharding & Virtual Rings",
    title: "Consistent Hashing Rings, Virtual Nodes & Hot-Key Cache Stampedes",
    subtitle: "Why Adding 1 Cache Node Under `hash % N` Invalidates 80%+ of Keys",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Why did naive modulo sharding melt databases across early Dynamo/Memcached deployments every time a server crashed or scaled up?",
    keyTakeaway:
      "**Consistent Hashing** arranges keys and servers on a `0..2³²−1` ring so scaling `N → N+1` moves only `~1/(N+1)` keys cleanly, while **virtual nodes** slice variance CV from >40% down near <8%!",
    featuredDemoId: "distsys-sharding",
    featuredDemoLabel: "Scale 4 → 5 Shards With 32 Vnodes",
    labId: "dslab-2-sharding",
    labTitle: "Lab 2: Consistent Hash Ring",
    sections: [
      {
        id: "ds-4-vnodes",
        heading: "1. Balancing Shard Skew With Vnodes",
        body: "Raise `vnodes_per_server` from `1` up to `32` inside Lab 2 to watch load coefficient-of-variation collapse without causing cache stampedes.",
        links: [
          {
            label: "Boost Virtual Nodes 1 → 32",
            description: "Compare Naive % N vs Ring key migration live",
            kind: "sandbox",
            action: { tab: "sharding-lab", numServers: 4, vnodes: 32 },
          },
        ],
      },
    ],
  },
  {
    id: "ds-ch5-queues",
    unitId: "ds5-queues-tail",
    chapterNum: 5,
    code: "Chapter 5 · Queueing & Tail Latency",
    title: "Little's Law, the ρ → 1 Hockey-Stick & Fan-Out Tail Amplification",
    subtitle: "Why Running Fleet CPUs at 95% Utilization Triggers Cascading Timeouts",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "If each microservice answers 99% of calls in <40 ms, why does an API fanning out to k = 50 microservices make >39% of user page loads slow?",
    keyTakeaway:
      "M/M/1 response time scales inversely with headroom `1/(μ(1−ρ))`, while parallel fan-out hits slow tails with probability `1 − (1 − p)^k`; **load shedding** & **hedged requests** cap blast radius cleanly.",
    featuredDemoId: "distsys-queue",
    featuredDemoLabel: "Defeat 98% Queue Collapse via Shedding",
    labId: "dslab-3-queue",
    labTitle: "Lab 3: Queueing & Backpressure Bench",
    sections: [
      {
        id: "ds-5-shed",
        heading: "1. Failing Fast Saves Goodput",
        body: "Toggle **Backpressure Load Shedding ON** at 98 req/s arrival to drop 13 req/s in 1 ms so the healthy 85% finishes smoothly under 70 ms rather than timing out everyone.",
        links: [
          {
            label: "Simulate 98% Load & Shed Excess",
            description: "Watch queue depth L = λW collapse cleanly back to health",
            kind: "sandbox",
            action: { tab: "queue-lab", arrivalRps: 98, fanoutK: 20, backpressure: true },
          },
        ],
      },
    ],
  },
  {
    id: "ds-ch6-observability",
    unitId: "ds6-observability",
    chapterNum: 6,
    code: "Chapter 6 · Resilience & SLOs",
    title: "Transactional Outboxes, Sagas, Circuit Breakers & Four-Nines Budgets",
    subtitle: "Architecting Graceful Degradation Under Inevitable Partial Failures",
    accent: "#a855f7",
    readMinutes: 5,
    hook: "A `99.99%` availability promise allows just **4.32 minutes** of downtime per 30-day month—less time than it takes an engineer to open a laptop!",
    keyTakeaway:
      "Durable distributed workflows avoid brittle two-phase commit locks by pairing local ACID **Transactional Outboxes** with compensating **Sagas** and self-tripping **Circuit Breakers**.",
    labId: "dslab-4-synthesis",
    labTitle: "Lab 4: Distributed Systems Drills",
    sections: [
      {
        id: "ds-6-slo",
        heading: "1. Error Budgets & Automated Failover",
        body: "Closed → Open → Half-Open circuit breakers halt retry storms instantaneously so saturated downstream services recover without cascading blackouts.",
      },
    ],
  },
];
