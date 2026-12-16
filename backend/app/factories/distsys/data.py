"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SRS cards for Systems Design & Distributed Architecture."""

from __future__ import annotations

from typing import Any

DISTSYS_UNITS: list[dict[str, Any]] = [
    {
        "id": "ds1-fallacies",
        "code": "Unit 1",
        "title": "8 Fallacies of Distributed Computing, Clocks & Idempotency",
        "subtitle": "Why Networks Drop Packets, Wall Clocks Drift & Retries Need Idempotency Keys",
        "duration_min": 20,
        "accent": "#a855f7",
        "description": "Drop naive single-machine illusions: diagnose partial network partitions, replace NTP wall clocks with Lamport logical causality, and make payment retries safe.",
        "key_concepts": ["Partial Failure", "Idempotency Keys", "At-Least-Once Delivery", "Lamport Logical Clocks", "Vector Clocks"],
    },
    {
        "id": "ds2-cap-pacelc",
        "code": "Unit 2",
        "title": "CAP Theorem, PACELC Tradeoffs & Consistency Models",
        "subtitle": "Linearizability vs Eventual Convergence & What Happens During a Partition",
        "duration_min": 22,
        "accent": "#c084fc",
        "description": "Prove why real partitions force choosing strict consistency (CP stall) or high availability (AP split-brain + CRDT merge)—and why PACELC governs normal low-latency reads.",
        "key_concepts": ["CAP Partition Choice", "PACELC Latency Tradeoff", "Linearizability", "CRDT Conflict-Free Replicas", "Causal Consistency"],
    },
    {
        "id": "ds3-raft-consensus",
        "code": "Unit 3",
        "title": "Raft Consensus, Leader Election & Split-Brain Prevention",
        "subtitle": "Randomized Timeouts, Majority Quorums ⌊N/2⌋+1 & Log Replication Safety",
        "duration_min": 24,
        "accent": "#818cf8",
        "description": "Step through Raft leader terms, survive node crashes automatically, and witness why partitioning into 2+2+1 freezes CP writes safely without corrupting state.",
        "key_concepts": ["Quorum ⌊N/2⌋+1 Overlap", "Monotonic Term Numbers", "Heartbeats & Election Timeout", "Commit Index Safety", "Fencing Tokens"],
    },
    {
        "id": "ds4-sharding-ring",
        "code": "Unit 4",
        "title": "Consistent Hashing Rings, Virtual Nodes & Hotspot Sharding",
        "subtitle": "Stopping Cache Stampedes When Clusters Grow From N to N+1 Servers",
        "duration_min": 22,
        "accent": "#38bdf8",
        "description": "Replace brittle `hash(k) % N` (which reshuffles ~80% of keys on scale-out) with consistent ring topology + virtual nodes slashing migration cleanly down toward `1/(N+1)`.",
        "key_concepts": ["Modulo Hash Stampede", "Consistent Ring Geometry", "Virtual Nodes Load Smoothing", "Write-Ahead Log (WAL)", "Celebrity Hotspot Split"],
    },
    {
        "id": "ds5-queues-tail",
        "code": "Unit 5",
        "title": "M/M/1 Queues, Little's Law & Tail-Latency Amplification",
        "subtitle": "Why Latency Hockey-Sticks Past 85% Utilization & How k-RPC Fanout Multiplies Slow Requests",
        "duration_min": 24,
        "accent": "#f43f5e",
        "description": "Model queue depth L = λW, prevent cascading retry storms via jittered exponential backoff + load shedding, and tame p99 fanout with hedged requests.",
        "key_concepts": ["Little's Law L = λW", "Utilization ρ Hockey-Stick", "p99 Tail Amplification 1−0.99^k", "Load Shedding & Backpressure", "Hedged Requests"],
    },
    {
        "id": "ds6-observability",
        "code": "Unit 6",
        "title": "Event Streams, Saga Transactions & Observability SLOs",
        "subtitle": "Compensating Distributed Sagas, Circuit Breakers & 99.99% Availability Math",
        "duration_min": 20,
        "accent": "#10b981",
        "description": "Replace brittle 2-Phase Locks across microservices with Outbox + compensating Sagas, open Circuit Breakers under slow downstream timeouts, and budget 99.9% SLO burn.",
        "key_concepts": ["2PC Blocking vs Saga", "Transactional Outbox", "Circuit Breaker State Machine", "Token Bucket Rate Limiting", "Error Budgets"],
    },
]

DISTSYS_LABS: list[dict[str, Any]] = [
    {
        "id": "dslab-1-raft",
        "unit_id": "ds3-raft-consensus",
        "title": "Lab 1 · Partition a 5-Node Raft Cluster & Prevent Split-Brain",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "Survive a leader crash cleanly, then compare CP stall vs AP conflict across 3–2 and 2–2–1 splits.",
        "steps": [
            {"id": "ds1-s1", "title": "Trigger a 2–2–1 Quorum Loss Across CP vs AP", "instruction": "Open Raft & CAP Lab, click '2-2-1 Split (No Quorum)', and toggle CP vs AP.", "intuition": "Because no island holds 3 out of 5 nodes, strict CP safely freezes all writes rather than allowing diverging truths—whereas AP allows divergent islands!", "takeaway": "Majority intersection (2N/2 + 1) makes Raft linearizable even through crashes.", "action": {"tab": "raft-lab", "scenario": "split_2_2_1", "capMode": "cp"}},
        ],
    },
    {
        "id": "dslab-2-sharding",
        "unit_id": "ds4-sharding-ring",
        "title": "Lab 2 · Crush Cache Stampedes Using Consistent Hashing & Virtual Nodes",
        "difficulty": "Core",
        "duration_min": 9,
        "goal": "Cut scale-out cache invalidations from ~80% down to ~20% while balancing load variance.",
        "steps": [
            {"id": "ds2-s1", "title": "Boost Virtual Nodes From 1 to 32 Across 5 Shards", "instruction": "Open Consistent Hashing Lab at 4→5 shards and drag Vnodes from 1 up to 32.", "intuition": "At 1 vnode, ring slices vary wildly; adding 32 vnodes per physical machine slices shard skew down smoothly while moving strictly ~1/(N+1) keys!", "takeaway": "Virtual nodes give both zero cache stampede AND uniform horizontal balance.", "action": {"tab": "sharding-lab", "numServers": 4, "vnodes": 32}},
        ],
    },
    {
        "id": "dslab-3-queue",
        "unit_id": "ds5-queues-tail",
        "title": "Lab 3 · Survive the M/M/1 Utilization Cliff & Fan-Out p99 Storm",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Rescue saturated queues via Backpressure Load Shedding and measure k=20 RPC tail odds.",
        "steps": [
            {"id": "ds3-s1", "title": "Push Utilization ρ → 98% & Flip Load Shedding ON", "instruction": "Open Queueing & Tail Lab at Arrival = 98 req/s (Service = 100 req/s), then toggle Backpressure Shedding ON.", "intuition": "Uncapped queues spike latency straight past 500 ms! Deliberately shedding excess 13 req/s drops healthy requests right back under 70 ms!", "takeaway": "Graceful load shedding protects throughput stability when traffic spikes past capacity.", "action": {"tab": "queue-lab", "arrivalRps": 98, "fanoutK": 20, "backpressure": True}},
        ],
    },
    {
        "id": "dslab-4-synthesis",
        "unit_id": "ds6-observability",
        "title": "Lab 4 · Drill Sagas, PACELC & Reliability Budgets",
        "difficulty": "Core",
        "duration_min": 8,
        "goal": "Master Lamport clocks, CAP/PACELC, consistent rings & tail latency defense.",
        "steps": [
            {"id": "ds4-s1", "title": "Complete Distributed Systems Diagnostics", "instruction": "Run Units 1–6 assessments in Proving Grounds.", "intuition": "Reliable distributed architectures assume failure everywhere and localize blast radius with quorums, rings & backpressure.", "takeaway": "Design for degradation, idempotency & bounded queues from day one.", "action": {"tab": "drills", "unitId": "ds1-fallacies"}},
        ],
    },
]

DISTSYS_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "ds-q01", "unit_id": "ds1-fallacies", "question": "When a mobile payment request times out waiting for an HTTP response, why is simply retrying the POST dangerous without an Idempotency Key?", "options": ["HTTP bans JSON", "The server may have ALREADY charged the card and died only sending the ACK—charging the customer TWICE!", "TCP switches ports", "NTP clocks drift backwards"], "correct_index": 1, "explanation": "Network timeouts are ambiguous between 'never arrived' and 'succeeded before ACK dropped'; idempotency deduplicates safely."},
    {"id": "ds-q02", "unit_id": "ds1-fallacies", "question": "Why should distributed databases NEVER rely purely on physical `time.time()` NTP timestamps to establish global write causality?", "options": ["NTP runs in UTC", "Quartz clock skew + sudden backwards NTP steps break real happens-before order across independent nodes!", "Epoch rolls over weekly", "NTP blocks TCP"], "correct_index": 1, "explanation": "Lamport & Vector clocks order causal message chains purely structurally without physical clock trust."},
    {"id": "ds-q03", "unit_id": "ds2-cap-pacelc", "question": "During an active network partition isolating 2 database nodes from 3 peers, what real choice does Brewer's CAP Theorem impose?", "options": ["Pick C & A simultaneously", "Either reject writes on the minority (CP Consistency) OR risk conflicting divergent writes (AP Availability)!", "Recompile SQL schemas", "Double CPU cores"], "correct_index": 1, "explanation": "No magic protocol overcomes cut cables while preserving both single-copy linearizability and 100% write availability."},
    {"id": "ds-q04", "unit_id": "ds2-cap-pacelc", "question": "What does the 'ELC' half of Abadi's PACELC Theorem emphasize even when networks are 100% HEALTHY?", "options": ["Electricity cost", "Even Else (zero partition), replicated systems trade off cross-region synchronous Latency (L) vs strict Consistency (C)!", "Elastic RAM cache", "Encryption ciphers"], "correct_index": 1, "explanation": "Wait for trans-oceanic Raft round-trips (+100 ms L) for strong reads, or return local follower data immediately (C tradeoff)."},
    {"id": "ds-q05", "unit_id": "ds3-raft-consensus", "question": "For a Raft cluster of 7 replicas to guarantee strictly ONE leader per term and zero split-brain, what Quorum size is needed?", "options": ["3 votes", "4 votes (⌊7/2⌋ + 1 = 4 — any two majorities MUST overlap in at least 1 common node!)", "5 votes", "7 votes"], "correct_index": 1, "explanation": "Pigeonhole intersection between any two 4-node subsets guarantees knowledge of prior commits passes forward."},
    {"id": "ds-q06", "unit_id": "ds3-raft-consensus", "question": "What crucial role does a monotonically increasing Fencing Token play when a garbage-collected zombie leader wakes up late?", "options": ["Reboots Linux", "Storage rejects stale writes carrying older epoch/term tokens cleanly—stopping delayed zombie overwrites!", "Compresses logs 10×", "Balances TCP ports"], "correct_index": 1, "explanation": "Lease timers alone cannot defeat arbitrary JVM/OS pauses; storage-checked fencing tokens enforce safety deterministically."},
    {"id": "ds-q07", "unit_id": "ds4-sharding-ring", "question": "Adding a 5th cache node under naive `hash(key) % N` (4 → 5) forces roughly what fraction of cached keys to miss & remigrate simultaneously?", "options": ["20%", "~80% of all keys change remainder `h % 4 != h % 5`, triggering a devastating database thundering-herd stampede!", "5%", "0%"], "correct_index": 1, "explanation": "Changing modulus N alters almost every key's bucket unless a Consistent Hash Ring isolates relocation strictly to 1/(N+1)."},
    {"id": "ds-q08", "unit_id": "ds4-sharding-ring", "question": "Why do production Consistent Hash Rings (Dynamo, Cassandra, Redis Cluster) assign ~16–256 Virtual Nodes per physical server?", "options": ["Virtual nodes multiply RAM", "Averaging dozens of random ring tokens per machine slashes hash-gap skew and smooths rebalancing across heterogeneous disks!", "To double encryption bits", "To hide IP addresses"], "correct_index": 1, "explanation": "A few raw points leave large lucky/unlucky ring gaps; virtual nodes follow Law of Large Numbers smoothness."},
    {"id": "ds-q09", "unit_id": "ds5-queues-tail", "question": "An API gateway fans out every user request across 50 parallel microservices, where each standalone service runs fast 99% of the time (`p99 = 40ms`). Roughly what % of overall user requests touch at least ONE slow node?", "options": ["1.0%", "1 − 0.99⁵⁰ ≈ 39.5% of users get slowed down by the tail! ('Tail at Scale')", "0.02%", "99%"], "correct_index": 1, "explanation": "Even 1% slow odds across k=50 independent calls compounds exponentially into ~40% user-visible sluggishness!"},
    {"id": "ds-q10", "unit_id": "ds5-queues-tail", "question": "By Little's Law L = λ · W, if a payment queue receives 200 req/s and mean latency is 0.5 seconds, how many requests are stacked inside the queue on average?", "options": ["40 requests", "100 requests (200 × 0.5 s)", "400 requests", "10 requests"], "correct_index": 1, "explanation": "Concurrency = Arrival Rate × Residence Time across steady-state queues regardless of arrival shape!"},
    {"id": "ds-q11", "unit_id": "ds5-queues-tail", "question": "Why must microservices NEVER do immediate un-jittered fixed retries against an overloaded database?", "options": ["JSON fails", "Synchronized retry waves multiply incoming λ right during overload ('Metastable Retry Storm')—forcing Jitter + Exponential Backoff + Circuit Breakers!", "CPUs overheat instantly", "DNS deletes caches"], "correct_index": 1, "explanation": "Blind 3× retries double or triple load during partial failures, keeping services pinned past saturation long after traffic drops."},
    {"id": "ds-q12", "unit_id": "ds6-observability", "question": "How does the Transactional Outbox Pattern solve dual-write crashes between updating PostgreSQL and publishing an event to Kafka?", "options": ["Disables Kafka ACK", "Commits business row AND outbox event row INSIDE ONE ATOMIC LOCAL ACID TX, then asynchronously relays outbox rows cleanly!", "Sleeps 10 seconds first", "Drops Failed Messages"], "correct_index": 1, "explanation": "Local single-DB ACID transaction guarantees either both business state and event exist or neither does—no lost/phantom events!"},
]

DISTSYS_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "ds-rub-1", "unit_id": "ds3-raft-consensus", "topic": "Raft Quorums, CAP Partitions & Zombie Fencing", "prompt": "Explain why a 5-node Raft cluster survives 2 crashes cleanly, why splitting 2–2–1 stops writes under CP, and why Fencing Tokens beat lease timers against paused zombie leaders.", "rubric_criteria": ["Computes Majority Quorum 3 allowing up to 2 failures", "Demonstrates split 2-2-1 lacks quorum 3 forcing CP availability pause to avoid split-brain", "Explains storage-verified monotonic fencing tokens blocking delayed GC-paused leaders"], "model_answer": "With 5 nodes, Quorum = ⌊5/2⌋ + 1 = 3 guarantees every majority intersects any prior majority, tolerating up to 2 failures. When cut into 2-2-1 islands, zero groups reach 3 votes, so CP Raft halts writes cleanly rather than diverging (AP conflict). Even for healthy leaders, arbitrary OS/GC pauses can outlive lease clocks—so storage layers enforce monotonic Term/Fencing tokens rejecting stale zombie writes safely."},
    {"id": "ds-rub-2", "unit_id": "ds4-sharding-ring", "topic": "Consistent Hashing Rings vs Modulo Stampedes", "prompt": "Explain why scaling a sharded Redis fleet from 4 to 5 servers causes an ~80% miss storm under hash % N, and how Consistent Hashing with Virtual Nodes fixes both migration volume and shard balance.", "rubric_criteria": ["Quantifies ~(N)/(N+1) key relocation under modulo scaling", "Describes hash-ring clockwise successor placement reducing relocation to ~1/(N+1)", "Explains virtual nodes averaging uneven arc gaps and accommodating beefier nodes cleanly"], "model_answer": "Modulo routing ties every key's destination tightly to exact divisor N: jumping 4 → 5 remaps ~80% of keys instantly, triggering database collapse. Mapping both servers and keys onto a 32-bit hash ring moves strictly ~20% keys owned by the new slice. Adding 16–64 virtual tokens per physical server irons out statistical clustering skew so load stays balanced without stampedes."},
    {"id": "ds-rub-3", "unit_id": "ds5-queues-tail", "topic": "Taming the M/M/1 Utilization Cliff & Tail at Scale", "prompt": "Explain why response latency explodes past 85–90% utilization in M/M/1 queues, how k=50 parallel RPC fanout inflates p99 slow rates (1 − 0.99^k), and contrast Hedged Requests vs Load Shedding.", "rubric_criteria": ["Uses W = 1/(μ(1−ρ)) showing hyperbolic asymptote near ρ → 1", "Computes compound tail risk 1 − (1−p)^k reaching ~40% across 50 RPCs", "Explains load shedding capping utilization + jittered backoff + hedged tail cancellation"], "model_answer": "Queue wait scales inversely with (1−ρ), exploding steeply past ~85% utilization. Worse, fanout architectures turn a tiny 1% single-node slow glitch into 1−0.99⁵⁰ ≈ 39.5% slow user loads. Resilient gateways combine bounded queues + rapid Load Shedding (holding effective ρ <= 0.85), jittered backoff, and brief Hedged Requests querying a backup replica after p95 elapses."},
    {"id": "ds-rub-4", "unit_id": "ds6-observability", "topic": "Outbox Atomicity, Sagas & Availability Budgets", "prompt": "Contrast blocking Two-Phase Commit (2PC) against compensating Sagas + Transactional Outbox across distributed microservices, and compute monthly downtime budget for 'Four Nines' (99.99%).", "rubric_criteria": ["Explains 2PC coordinator lock blocking failure vs local ACID + Saga compensations", "Describes atomic business + outbox commit eliminating DB↔Kafka dual-write bugs", "Computes 99.99% monthly budget ≈ 4.3 minutes across 43,200 minutes"], "model_answer": "Two-Phase Commit freezes locks across networks whenever coordinators crash mid-commit. Sagas decompose multi-service workflows into local ACID steps paired with idempotent compensating actions on downstream failure, backed by the Transactional Outbox so DB changes and Kafka messages commit atomically together. Finally, a 99.99% SLO leaves merely ~4.32 minutes of error budget per 30-day month—demanding automated circuit breakers rather than human paging."},
]

DISTSYS_SRS_CARDS: list[dict[str, str]] = [
    {"id": "ds-srs-01", "unit_id": "ds1-fallacies", "topic": "Idempotency Keys", "difficulty": "easy", "card_type": "Reliability", "front": "What does making an API endpoint Idempotent guarantee when unreliable networks retry POSTs?", "back": "Executing the exact request N times yields the EXACT same server state as executing it once (using client-supplied Idempotency Keys stored atomically).", "hint": "f(f(x)) = f(x) deduplication", "formula_or_smiles": "Retry N× == Once (Safe!)"},
    {"id": "ds-srs-02", "unit_id": "ds1-fallacies", "topic": "Lamport Logical Clocks", "difficulty": "medium", "card_type": "Ordering", "front": "State the Happens-Before rule of a Lamport Logical Clock counter.", "back": "Each local event increments L += 1; sending attaches L; receiving sets L = max(L_local, L_msg) + 1. Thus A → B guarantees L(A) < L(B) cleanly!", "hint": "max(local, msg) + 1", "formula_or_smiles": "A → B ⇒ L(A) < L(B)"},
    {"id": "ds-srs-03", "unit_id": "ds1-fallacies", "topic": "Why Physical NTP Clocks Break Causality", "difficulty": "easy", "card_type": "Fallacy", "front": "Why shouldn't distributed logs resolve conflicting writes via raw client wall-clock timestamps (Last-Write-Wins)?", "back": "Quartz oscillator drift + NTP backward jumps silently discard newer real writes whose sender's physical clock ran 200ms slow!", "hint": "Clock skew loses writes silently", "formula_or_smiles": "Wall Time Skew → Silent Loss"},
    {"id": "ds-srs-04", "unit_id": "ds1-fallacies", "topic": "At-Least-Once vs Exactly-Once Myth", "difficulty": "medium", "card_type": "Semantics", "front": "How do systems like Kafka/Stripe achieve effective 'Exactly-Once Processing' across unreliable links?", "back": "Pure physical network packets are NEVER exactly-once: pair At-Least-Once retries + Idempotent deduplication keys at consumers!", "hint": "At-Least-Once + Idempotency", "formula_or_smiles": "At-Least-Once + Dedup ≈ Exactly-Once"},
    {"id": "ds-srs-05", "unit_id": "ds2-cap-pacelc", "topic": "CAP Theorem Choice", "difficulty": "easy", "card_type": "Theorem", "front": "When a network Partition (P) splits nodes, what two clean guarantees remain mutually exclusive under CAP?", "back": "Consistency (C: every read returns most recent write or fails) vs Availability (A: every surviving node serves non-error responses, risking stale/divergent state).", "hint": "Partition forces CP vs AP", "formula_or_smiles": "P ⇒ Choose CP or AP"},
    {"id": "ds-srs-06", "unit_id": "ds2-cap-pacelc", "topic": "PACELC Normal-Operation Tradeoff", "difficulty": "medium", "card_type": "Framework", "front": "Extend CAP via PACELC: even WITHOUT network partitions (Else), what two properties do DBs still trade off?", "back": "Latency (L: instant async local reply) vs Consistency (C: wait for multi-zone quorum replication round-trip)! Dynamo/Cassandra choose PA/EL; Spanner chooses PC/EC.", "hint": "Partition? A/C. Else? L/C.", "formula_or_smiles": "If P→(A|C) Else→(L|C)"},
    {"id": "ds-srs-07", "unit_id": "ds2-cap-pacelc", "topic": "CRDT Strong Eventual Convergence", "difficulty": "hard", "card_type": "Data Structs", "front": "What algebraic properties allow CRDTs (Conflict-free Replicated Data Types) to merge AP writes without central consensus locks?", "back": "Commutative, Associative & Idempotent merge operations (Join-Semilattice) guarantee ALL replicas holding the same updates converge identically regardless of arrival order!", "hint": "ACID-free commutative join", "formula_or_smiles": "Commutative + Idempotent Merge"},
    {"id": "ds-srs-08", "unit_id": "ds2-cap-pacelc", "topic": "Linearizability vs Serializability", "difficulty": "hard", "card_type": "Precision", "front": "Contrast Single-Object Linearizability from Multi-Row ACID Serializability.", "back": "Linearizability is a REAL-TIME recency guarantee on 1 register; Serializability guarantees multi-row transactions act as SOME serial order (often lacking real-time bounds unless Strict-Serializable!).", "hint": "Real-time single-key vs Multi-row isolation", "formula_or_smiles": "Strict Serial = Serial + Linearizable"},
    {"id": "ds-srs-09", "unit_id": "ds3-raft-consensus", "topic": "Raft Majority Quorum Formula", "difficulty": "easy", "card_type": "Formula", "front": "For a cluster of N Raft nodes, write exact Majority Quorum size Q and max crash tolerance F.", "back": "Q = ⌊N/2⌋ + 1 ;  F = ⌊(N − 1)/2⌋ (so 5 nodes survive F = 2 crashes with Q = 3; 7 nodes survive F = 3!).", "hint": "5→3 survives 2; 3→2 survives 1", "formula_or_smiles": "Q = ⌊N/2⌋ + 1 | F = ⌊(N−1)/2⌋"},
    {"id": "ds-srs-10", "unit_id": "ds3-raft-consensus", "topic": "Randomized Election Timeouts", "difficulty": "easy", "card_type": "Raft", "front": "Why does Raft stagger follower election timers randomly (e.g., 150–300 ms) instead of fixed intervals?", "back": "Simultaneous candidate bursts split votes infinitely (`split-vote`); jitter lets one follower trigger RequestVote cleanly first and claim majority!", "hint": "Breaks live-lock split votes", "formula_or_smiles": "Random Timer → Fast Single Leader"},
    {"id": "ds-srs-11", "unit_id": "ds3-raft-consensus", "topic": "Split-Brain Disaster", "difficulty": "easy", "card_type": "Failure", "front": "What happens if an administrator misconfigures a 4-node cluster to commit with a 2-node 'Half-Quorum'?", "back": "A 2–2 network split elects TWO independent Leaders simultaneously—causing conflicting dual writes and unrecoverable Split-Brain corruption!", "hint": "Two disjoint groups can't both hold majority", "formula_or_smiles": "Minority Commit ⇒ Split-Brain"},
    {"id": "ds-srs-12", "unit_id": "ds3-raft-consensus", "topic": "Fencing Tokens Against GC Pauses", "difficulty": "medium", "card_type": "Safety", "front": "Why isn't an in-memory lease timestamp sufficient to prevent a stale paused leader from corrupting shared disk?", "back": "A thread can freeze inside a 10-sec Stop-The-World GC pause right AFTER checking its lease—and write blindly! Monotonic Fencing Tokens checked atomically by storage defeat it cleanly.", "hint": "Storage rejects old epoch token", "formula_or_smiles": "Token_new > Token_old Rejects Zombie"},
    {"id": "ds-srs-13", "unit_id": "ds4-sharding-ring", "topic": "Consistent Ring Relocation Fraction", "difficulty": "easy", "card_type": "Formula", "front": "When scaling from N to N+1 nodes, what fraction of keys move in Consistent Hashing vs naive Modulo `h % N`?", "back": "Consistent Ring moves ~1/(N+1) (~20% going 4→5); Naive `h % N` reshuffles nearly ~(N)/(N+1) (~80% stampede!).", "hint": "1/(N+1) vs ~N/(N+1)", "formula_or_smiles": "Ring Moves ≈ 1/(N+1)"},
    {"id": "ds-srs-14", "unit_id": "ds4-sharding-ring", "topic": "Virtual Nodes Purpose", "difficulty": "medium", "card_type": "Sharding", "front": "Give TWO operational benefits of placing 32–128 Virtual Nodes per server on a Consistent Hash Ring.", "back": "1) Crushes statistical hot-spot arc variance cleanly across small fleets; 2) Lets beefier 2× RAM servers hold 2× as many ring tokens automatically!", "hint": "Smooth skew + weighted heterogeneity", "formula_or_smiles": "Vnodes ↓ Skew CV & Support Weights"},
    {"id": "ds-srs-15", "unit_id": "ds4-sharding-ring", "topic": "Celebrity Hotspot Salting", "difficulty": "medium", "card_type": "Scaling", "front": "Even with perfect Consistent Hashing, how do you stop 10M views/sec on ONE viral key (`celebrity_post`) from melting Shard #3?", "back": "Append randomized salt suffix (`key#00..#09`) across N shards for hot reads/writes and aggregate cleanly—splitting single-key hot spots across cores!", "hint": "Random shard salting", "formula_or_smiles": "Salt(HotKey, 0..k) Fans Out Load"},
    {"id": "ds-srs-16", "unit_id": "ds4-sharding-ring", "topic": "Write-Ahead Log (WAL) Append Speed", "difficulty": "easy", "card_type": "Storage", "front": "Why do Raft, Kafka & Postgres ALL write sequentially to an append-only WAL before touching random B-Tree pages?", "back": "Sequential disk appends run orders-of-magnitude faster than random disk seeks while guaranteeing durable crash recovery via log replay!", "hint": "Sequential IO beats random writes + crash-safe", "formula_or_smiles": "WAL Append + Replay = Durability"},
    {"id": "ds-srs-17", "unit_id": "ds5-queues-tail", "topic": "Little's Law Formula", "difficulty": "easy", "card_type": "Formula", "front": "State Little's Law connecting Mean Queue Size L, Throughput λ, and Mean Wait/Response Time W.", "back": "L = λ · W — holds universally across steady-state single queues, thread pools, and entire factories cleanly!", "hint": "Items in box == Arrival Rate × Time in box", "formula_or_smiles": "L = λ · W"},
    {"id": "ds-srs-18", "unit_id": "ds5-queues-tail", "topic": "M/M/1 Utilization Hockey-Stick", "difficulty": "medium", "card_type": "Formula", "front": "Write M/M/1 Mean Response Time W as Utilization ρ = λ/μ approaches 1.0.", "back": "W = 1 / (μ · (1 − ρ)) — running servers at 95% utilization multiplies latency 10× higher than 50%!", "hint": "1/(1 − ρ) blows up past 85%", "formula_or_smiles": "W = 1 / (μ (1 − ρ))"},
    {"id": "ds-srs-19", "unit_id": "ds5-queues-tail", "topic": "Tail at Scale Amplification", "difficulty": "medium", "card_type": "Formula", "front": "Each shard hits slow p99 with probability 1%. Calling k = 40 shards in parallel hits slow tail at what probability?", "back": "P(slow) = 1 − (1 − 0.01)⁴⁰ = 1 − 0.669 = 33.1% of requests get delayed!", "hint": "Complement 1 − (1 − p)^k", "formula_or_smiles": "P_slow = 1 − (1 − p)^k"},
    {"id": "ds-srs-20", "unit_id": "ds5-queues-tail", "topic": "Backpressure & Load Shedding", "difficulty": "easy", "card_type": "Resilience", "front": "Why do healthy queues return `HTTP 503` Load Shedding immediately past queue bounds instead of letting timeouts wait 30 seconds?", "back": "Dropped early in 1 ms frees CPU cleanly so the healthy 85% keeps returning fast replies; infinite queues waste CPU finishing timed-out zombie callers!", "hint": "Fail fast to save goodput", "formula_or_smiles": "Bounded Queue + Fail Fast 503"},
    {"id": "ds-srs-21", "unit_id": "ds6-observability", "topic": "Transactional Outbox Pattern", "difficulty": "medium", "card_type": "Patterns", "front": "How do you atomically update a SQL order AND emit an event to Kafka cleanly without 2PC locks?", "back": "Write the Order row AND an Outbox Event row inside ONE local DB transaction; a background relay ships outbox messages idempotently!", "hint": "Local ACID DB tx stores event too", "formula_or_smiles": "Single ACID Tx: State + OutboxRow"},
    {"id": "ds-srs-22", "unit_id": "ds6-observability", "topic": "Saga Compensating Transactions", "difficulty": "medium", "card_type": "Patterns", "front": "In a distributed Flight+Hotel+Car Saga, what happens when Step 3 fails after Steps 1–2 already committed?", "back": "No global rollback exists—Saga executes inverse Compensating Transactions backward (`Cancel Hotel`, `Refund Flight`) idempotently!", "hint": "Forward recovery via backward undo actions", "formula_or_smiles": "T1, T2, Fail T3 → C2, C1"},
    {"id": "ds-srs-23", "unit_id": "ds6-observability", "topic": "Circuit Breaker State Machine", "difficulty": "easy", "card_type": "Resilience", "front": "Name the 3 states of a resilient Circuit Breaker protecting slow downstream dependencies.", "back": "CLOSED (normal flow) → OPEN (fail fast immediately after error spike) → HALF-OPEN (probe 1 canary call cleanly after cooldown!).", "hint": "Closed → Open → Half-Open", "formula_or_smiles": "Closed ↔ Open ↔ Half-Open"},
    {"id": "ds-srs-24", "unit_id": "ds6-observability", "topic": "Four Nines (99.99%) Error Budget", "difficulty": "easy", "card_type": "SRE", "front": "How many total minutes of downtime per 30-day month (~43,200 min) does a 'Four Nines' (99.99%) SLO permit?", "back": "0.01% × 43,200 min = merely 4.32 MINUTES per month—forcing automated zero-human failover!", "hint": "10^-4 × 43,200 min", "formula_or_smiles": "99.99% ⇒ 4.32 min/mo Budget"},
]

DISTSYS_LAWS: list[dict[str, str]] = [
    {"name": "Raft Majority Quorum", "value": "⌊N/2⌋ + 1 (3 of 5 | 4 of 7)", "meaning": "Guarantees overlapping leader terms with zero split-brain corruption."},
    {"name": "Consistent Ring Migration", "value": "~1/(N+1) keys moved vs ~N/(N+1)", "meaning": "Stops database cache-miss stampedes when scaling nodes horizontally."},
    {"name": "Little's Law", "value": "L = λ · W", "meaning": "Mean queue concurrency strictly equals Arrival Rate × Mean Latency."},
    {"name": "M/M/1 Latency Wall", "value": "W = 1 / (μ · (1 − ρ))", "meaning": "Drives exponential latency blowup above ~85% server utilization."},
    {"name": "Tail Amplification (k Fanout)", "value": "P_slow = 1 − (1 − p)^k", "meaning": "Turns tiny 1% single-RPC glitches into ~39% slow user requests at k=50."},
]

DISTSYS_PARADOXES: list[dict[str, str]] = [
    {"title": "Helpful Retries Can Keep a Crashed System Dead Forever", "paradox": "Traffic drops back down to normal after a 2-second hiccup—yet CPU stays pegged 100% crashing indefinitely!", "resolution": "Metastable Retry Storm: un-jittered client retries triple effective λ into a saturated queue until exponential backoff + load shedding break the cycle."},
    {"title": "Dropping Requests Intentionally Makes Throughput HIGHER", "paradox": "Returning HTTP 503 drops incoming work—so why does Goodput (successful user tasks/sec) jump steeply upward?", "resolution": "Finishing slow work for clients who already timed out burns 100% CPU for 0% value; fail-fast load shedding rescues the remaining 85%!"},
    {"title": "Faster Sub-Millisecond Nodes Still Yield 39% Slow Pages", "paradox": "Every shard answers median queries in 2 ms with 99% reliability—yet 1 in 3 page loads stalls!", "resolution": "Tail-at-Scale fanout across 40+ parallel shard calls hits at least one slow p99 node 33% of the time."},
    {"title": "Perfect NTP Clocks Still Lose Concurrent Edits", "paradox": "Every datacenter server syncs NTP every minute—yet Last-Write-Wins still drops customer cart items!", "resolution": "Sub-second clock drift + NTP backwards ticks break wall-clock ordering; only Logical Clocks / CRDTs track true causality."},
]

DISTSYS_PIONEERS: list[dict[str, str]] = [
    {"id": "lamport", "name": "Leslie Lamport", "era": "1978–Present", "tradition": "Distributed Time & Consensus", "core_idea": "Unified Happened-Before Logical Clocks, Byzantine Generals & Paxos state-machine replication."},
    {"id": "brewer", "name": "Eric Brewer", "era": "2000", "tradition": "CAP Theorem", "core_idea": "Formalized the fundamental Consistency–Availability–Partition tradeoff behind modern cloud databases."},
    {"id": "karger", "name": "David Karger et al.", "era": "1997", "tradition": "Consistent Hashing", "core_idea": "Invented ring-mapped virtual hashing at MIT/Akamai to stop web-cache scaling stampedes."},
    {"id": "ongaro_ousterhout", "name": "Diego Ongaro & John Ousterhout", "era": "2014", "tradition": "Raft Consensus", "core_idea": "Decomposed Paxos into understandable Leader Election, Log Replication & Safety invariants powering etcd/CockroachDB."},
    {"id": "dean_barroso", "name": "Jeff Dean & Luiz André Barroso", "era": "2013", "tradition": "Tail at Scale Systems", "core_idea": "Exposed fanout tail latency amplification and pioneered hedged requests & tied micro-requests at Google scale."},
]

DISTSYS_GLOSSARY: list[dict[str, str]] = [
    {"term": "CAP Theorem", "category": "Consistency", "intuition": "Under a real network cut (P), distributed stores must sacrifice either strict Consistency (CP) or full Availability (AP)."},
    {"term": "Raft Quorum", "category": "Consensus", "intuition": "Majority subset ⌊N/2⌋ + 1 ensuring overlapping elections prevent two simultaneous leaders ('split-brain')."},
    {"term": "Consistent Hashing", "category": "Sharding", "intuition": "Ring key placement + virtual nodes limiting cache relocation strictly toward ~1/(N+1) on node changes."},
    {"term": "Little's Law", "category": "Queueing", "intuition": "Average requests inside a system L equals arrival throughput λ multiplied by average residence latency W."},
    {"term": "Tail Latency Fanout", "category": "Scale Physics", "intuition": "Calling k parallel microservices multiplies slow odds via 1 − (1 − p)^k unless hedged or cached."},
    {"term": "Backpressure", "category": "Resilience", "intuition": "Signaling upstream callers or failing fast via load shedding to preserve latency below utilization collapse."},
]

DISTSYS_LIBRARY: list[dict[str, str]] = [
    {"title": "Designing Data-Intensive Applications", "author": "Martin Kleppmann", "category": "Canonical Bible", "why": "Unmatched first-principles synthesis of replication, Raft/Paxos consensus, sharding, streaming & transactions."},
    {"title": "The Tail at Scale", "author": "Jeffrey Dean & Luiz André Barroso", "category": "Seminal Paper", "why": "Crystal-clear diagnosis of k-fanout p99 explosion and practical hedged request defenses."},
    {"title": "In Search of an Understandable Consensus Algorithm (Raft)", "author": "Diego Ongaro & John Ousterhout", "category": "Consensus Paper", "why": "Readable blueprint behind leader terms, majority quorums & log commitment rules."},
    {"title": "Site Reliability Engineering (SRE Book)", "author": "Beyer, Jones, Petoff & Murphy", "category": "Operations & SLOs", "why": "Defines error budgets, cascading overload failures, load shedding & graceful degradation."},
]


def get_full_distsys_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "distsys",
        "title": "Systems Design & Distributed Architecture",
        "subtitle": "Raft Consensus & CAP, Consistent Hashing Rings & M/M/1 Queueing Tail Latency",
        "units": DISTSYS_UNITS,
        "labs": DISTSYS_LABS,
        "quiz_questions": DISTSYS_QUIZ_QUESTIONS,
        "rubric_challenges": DISTSYS_RUBRIC_CHALLENGES,
        "srs_cards": DISTSYS_SRS_CARDS,
        "glossary": DISTSYS_GLOSSARY,
        "laws": DISTSYS_LAWS,
        "paradoxes": DISTSYS_PARADOXES,
        "pioneers": DISTSYS_PIONEERS,
        "library": DISTSYS_LIBRARY,
    }
