"""Curriculum units, presets, atlas, quiz, rubric challenges & 36 SM-2 cards for Network Science, Percolation & Synchronization (networks)."""

from __future__ import annotations

from typing import Any

NETWORKS_UNITS: list[dict[str, Any]] = [
    {
        "id": "net1-smallworld",
        "code": "Unit 1",
        "title": "Small-World Graphs & Six Degrees",
        "subtitle": "Watts–Strogatz Rewiring p, High Local Clustering vs Short Path Bridges & Graph Diameters",
        "duration_min": 22,
        "accent": "#ec4899",
        "description": (
            "Discover how rewiring merely 5% of local ring friendships into long-range shortcuts collapses average shortest path lengths "
            "globally while preserving cozy local triangles—resolving the Six Degrees of Separation paradox."
        ),
        "key_concepts": [
            "Small-World Network",
            "Clustering Coefficient",
            "Shortest Path Length",
            "Watts–Strogatz Rewiring",
            "Weak Ties",
        ],
    },
    {
        "id": "net2-scalefree",
        "code": "Unit 2",
        "title": "Scale-Free Hubs & Targeted Attack Fragility",
        "subtitle": "Barabási–Albert Preferential Attachment P(k) ~ k⁻³, Super-Hubs & Achilles' Heel Vulnerabilities",
        "duration_min": 24,
        "accent": "#f43f5e",
        "description": (
            "Watch rich-get-richer preferential attachment grow heavy power-law hubs that survive random node failures effortlessly—yet shatter abruptly when targeted attacks knock out just the top 5–10% hubs."
        ),
        "key_concepts": [
            "Scale-Free Network",
            "Power-Law Degree Distribution",
            "Preferential Attachment",
            "Random Failure Resilience",
            "Targeted Hub Attack",
        ],
    },
    {
        "id": "net3-percolation",
        "code": "Unit 3",
        "title": "Percolation & Critical Phase Transitions",
        "subtitle": "Lattice Bond/Site Density p, Sharp Giant Component Snap at p_c ≈ 0.593 & Fractal Clusters",
        "duration_min": 24,
        "accent": "#a855f7",
        "description": (
            "Flip open sites across a 2D porous lattice and watch disconnected puddles suddenly coalesce at critical threshold p_c ≈ 0.5927 into one continuous coast-to-coast spanning highway."
        ),
        "key_concepts": [
            "Percolation Threshold",
            "Giant Connected Component",
            "Phase Transition",
            "Critical Exponents",
            "Forest-Fire Tipping Point",
        ],
    },
    {
        "id": "net4-epidemics",
        "code": "Unit 4",
        "title": "Epidemic Contagion & Hub Vaccination",
        "subtitle": "SIR Network Cascades, R₀ Variance Scaling ⟨k²⟩/⟨k⟩ & Acquaintance Immunization Strategy",
        "duration_min": 22,
        "accent": "#fb923c",
        "description": (
            "See why heterogenous scale-free networks drop the epidemic threshold virtually to zero—and why vaccinating top social hubs crushes outbreaks with a fraction of random-vaccination doses."
        ),
        "key_concepts": [
            "SIR Network Cascade",
            "Basic Reproduction R₀",
            "Degree Variance ⟨k²⟩",
            "Targeted Immunization",
            "Friendship Paradox",
        ],
    },
    {
        "id": "net5-kuramoto",
        "code": "Unit 5",
        "title": "Kuramoto Oscillators & Spontaneous Sync",
        "subtitle": "Coupled Phase Fireflies θ̇_i = ω_i + (K/N)Σsin(θ_j−θ_i), Order Parameter r & Critical K_c",
        "duration_min": 25,
        "accent": "#10b981",
        "description": (
            "Simulate fireflies, power-grid generators, and cardiac pacemaker cells with differing natural rhythms locking instantaneously into collective coherence the moment coupling K passes K_c."
        ),
        "key_concepts": [
            "Kuramoto Model",
            "Order Parameter r",
            "Critical Coupling K_c",
            "Phase Locking",
            "Collective Coherence",
        ],
    },
    {
        "id": "net6-ising-pagerank",
        "code": "Unit 6",
        "title": "Ising Criticality & Spectral PageRank",
        "subtitle": "2D Ferromagnet T_c = 2.269 Power Laws, Eigenvalue Centrality & Random-Surfer Damping α",
        "duration_min": 25,
        "accent": "#38bdf8",
        "description": (
            "Compare statistical mechanics on an Ising spin lattice melting across Onsager's exact T_c = 2.269 with spectral PageRank eigenvectors routing authority across directed link graphs."
        ),
        "key_concepts": [
            "Ising Spin Lattice",
            "Curie Criticality T_c",
            "Spectral Gap",
            "PageRank Eigenvector",
            "Teleport Damping α",
        ],
    },
]

TOPOLOGY_PRESETS: list[dict[str, Any]] = [
    {
        "id": "regular_ring",
        "label": "Regular Ring Lattice (p = 0)",
        "model": "watts_strogatz",
        "rewire_p": 0.0,
        "attack_mode": "none",
        "remove_count": 0,
        "note": "Zero shortcuts keep high neighbor clustering alongside slow global path lengths.",
    },
    {
        "id": "small_world_sweetspot",
        "label": "Watts–Strogatz Small World (p = 0.12)",
        "model": "watts_strogatz",
        "rewire_p": 0.12,
        "attack_mode": "none",
        "remove_count": 0,
        "note": "Just ~12% shortcut links slash path distance dramatically while leaving clusters tightly knit!",
    },
    {
        "id": "scale_free_hubs",
        "label": "Barabási–Albert Scale-Free Hubs",
        "model": "barabasi_albert",
        "rewire_p": 0.0,
        "attack_mode": "none",
        "remove_count": 0,
        "note": "Preferential attachment produces a few massive super-hubs routing almost the entire network.",
    },
    {
        "id": "targeted_hub_collapse",
        "label": "Targeted Hub Attack (Top 5 Removed)",
        "model": "barabasi_albert",
        "rewire_p": 0.0,
        "attack_mode": "targeted",
        "remove_count": 5,
        "note": "Removing only the top 5 degree hubs fragments the scale-free giant component severely!",
    },
]

PERCOLATION_PRESETS: list[dict[str, Any]] = [
    {
        "id": "subcritical_islands",
        "label": "Subcritical Islands (p = 0.36)",
        "mode": "percolation",
        "p_open": 0.36,
        "vaccination_mode": "none",
        "vac_pct": 0,
        "note": "Below critical threshold p_c ≈ 0.593, only small isolated patches exist—no global path spans.",
    },
    {
        "id": "critical_threshold",
        "label": "Right at Percolation Threshold (p = 0.59)",
        "mode": "percolation",
        "p_open": 0.59,
        "vaccination_mode": "none",
        "vac_pct": 0,
        "note": "Near p_c = 0.5927, fractal clusters span huge scales where one extra open pore flips connectivity.",
    },
    {
        "id": "supercritical_giant",
        "label": "Supercritical Giant Cluster (p = 0.74)",
        "mode": "percolation",
        "p_open": 0.74,
        "vaccination_mode": "none",
        "vac_pct": 0,
        "note": "Past p_c, a single massive spanning cluster connects top-to-bottom across the lattice.",
    },
    {
        "id": "hub_vaccination_shield",
        "label": "Scale-Free Hub Vaccination Shield (20%)",
        "mode": "epidemic",
        "p_open": 0.6,
        "vaccination_mode": "hub_targeted",
        "vac_pct": 20,
        "note": "Vaccinating the top 20% social hubs fractures superspreading chains far better than random doses.",
    },
]

KURAMOTO_PRESETS: list[dict[str, Any]] = [
    {
        "id": "incoherent_drift",
        "label": "Incoherent Drift (K = 0.35 < Kc)",
        "coupling_k": 0.35,
        "freq_spread": 0.85,
        "note": "Below critical coupling Kc, each oscillator runs on its own frequency; order r stays tiny (~0.15).",
    },
    {
        "id": "critical_onset",
        "label": "Right at Sync Threshold (K = 1.45)",
        "coupling_k": 1.45,
        "freq_spread": 0.85,
        "note": "Partial locking emerges right above Kc ≈ 1.36: core frequencies lock while outliers still slip.",
    },
    {
        "id": "locked_fireflies",
        "label": "Locked Swarm Fireflies (K = 3.2 > Kc)",
        "coupling_k": 3.2,
        "freq_spread": 0.85,
        "note": "Strong mutual pull overrides frequency diversity—pushing order parameter r upward near 0.9+!",
    },
    {
        "id": "wide_spread_unlock",
        "label": "Diverse Spread Breaks Sync (σ = 1.7)",
        "coupling_k": 2.0,
        "freq_spread": 1.7,
        "note": "Doubling intrinsic frequency spread doubles Kc ≈ 2.71, unlocking synchronized clusters cleanly.",
    },
]

ISING_PAGERANK_PRESETS: list[dict[str, Any]] = [
    {
        "id": "ising_ordered",
        "label": "Ising Ordered Ferromagnet (T = 1.5 < Tc)",
        "mode": "ising",
        "temperature": 1.5,
        "damping": 0.85,
        "hub_boost": False,
        "note": "Below Curie temperature Tc = 2.269, neighbor alignment wins over thermal noise (|M| ≈ 1).",
    },
    {
        "id": "ising_critical_tc",
        "label": "Ising Critical Point (T = 2.27 ≈ Tc)",
        "mode": "ising",
        "temperature": 2.27,
        "damping": 0.85,
        "hub_boost": False,
        "note": "At Onsager's exact Tc = 2.269, spin domains form scale-invariant fractals at every zoom size!",
    },
    {
        "id": "ising_disordered",
        "label": "Ising Hot Paramagnet (T = 3.8 > Tc)",
        "mode": "ising",
        "temperature": 3.8,
        "damping": 0.85,
        "hub_boost": False,
        "note": "Thermal entropy overwhelms spin coupling—destroying global magnetization (|M| → 0).",
    },
    {
        "id": "pagerank_authority",
        "label": "Spectral PageRank Authority Graph (α = 0.85)",
        "mode": "pagerank",
        "temperature": 2.27,
        "damping": 0.85,
        "hub_boost": False,
        "note": "Random web surfers transition with probability α=0.85 and teleport uniformly (1−α) to rank authority.",
    },
]

NETWORKS_LABS: list[dict[str, Any]] = [
    {
        "id": "net-lab-1",
        "unit_id": "net1-smallworld",
        "title": "Lab 1: Rewiring Ring Lattices Into Small Worlds",
        "target_tab": "topology-lab",
        "goal": "Measure how a handful of long-range ties shrink global separation while preserving tight cliques.",
        "steps": [
            {
                "id": "net-1-s1",
                "title": "Baseline Regular Ring Clustering & Slow Paths",
                "instruction": "Load 'Regular Ring Lattice' (p = 0) and note both high Clustering and long Average Path Length.",
                "intuition": "All neighbors sit beside each other—clustering stays 0.50, but messages crawl step by step around the ring.",
                "takeaway": "Ordered rings are tight-knit locally yet painfully slow globally.",
                "action": {"tab": "topology-lab", "topologyPreset": "regular_ring"},
            },
            {
                "id": "net-1-s2",
                "title": "Activate 12% Shortcut Bridges",
                "instruction": "Switch to 'Watts–Strogatz Small World' (p = 0.12) and compare path drop against clustering.",
                "intuition": "A few random bridges collapse diameter logarithmically (~log N) long before local triangle cliques dissolve.",
                "takeaway": "Small Worlds unite tight community cliques with global shortcut reach.",
                "action": {"tab": "topology-lab", "topologyPreset": "small_world_sweetspot"},
            },
            {
                "id": "net-1-s3",
                "title": "Explore Continuous Rewiring Sweep",
                "instruction": "Slide Rewire p from 0.00 → 0.08 → 0.60 and watch triangles evaporate only at high p.",
                "intuition": "Path length drops fastest near p ≈ 0.05; clustering lingers high up to p ≈ 0.30.",
                "takeaway": "There is a vast small-world sweet spot between order and pure randomness.",
                "action": {"tab": "topology-lab", "topologyPreset": "small_world_sweetspot"},
            },
        ],
    },
    {
        "id": "net-lab-2",
        "unit_id": "net2-scalefree",
        "title": "Lab 2: Preferential Hubs & Random vs Targeted Attacks",
        "target_tab": "topology-lab",
        "goal": "Compare scale-free resilience under accidental loss against deliberate hub removal.",
        "steps": [
            {
                "id": "net-2-s1",
                "title": "Grow Rich-Get-Richer Super-Hubs",
                "instruction": "Load 'Barabási–Albert Scale-Free Hubs' and inspect Max Degree and the heavy degree histogram tail.",
                "intuition": "New nodes attach proportional to existing degree k_i, producing skewed hub dominance.",
                "takeaway": "Power-law distributions lack a typical scale—rare hubs hold huge connectivity.",
                "action": {"tab": "topology-lab", "topologyPreset": "scale_free_hubs"},
            },
            {
                "id": "net-2-s2",
                "title": "Survive Random Failures Unscathed",
                "instruction": "Set Attack Mode to Random Failure and remove 5 nodes—watch the giant component mostly survive!",
                "intuition": "Since ~85% of nodes are low-degree spokes, random failures almost always miss core hubs.",
                "takeaway": "Scale-free networks exhibit extreme tolerance to random errors.",
                "action": {"tab": "topology-lab", "topologyPreset": "scale_free_hubs"},
            },
            {
                "id": "net-2-s3",
                "title": "Shatter the Graph via Targeted Hub Removal",
                "instruction": "Load 'Targeted Hub Attack' (removing the top 5 degree nodes) and watch the Giant Component plummet.",
                "intuition": "Knocking out the top hubs severs global transit bridges simultaneously.",
                "takeaway": "Robustness to random faults pairs directly with extreme hub fragility under targeted attack.",
                "action": {"tab": "topology-lab", "topologyPreset": "targeted_hub_collapse"},
            },
        ],
    },
    {
        "id": "net-lab-3",
        "unit_id": "net3-percolation",
        "title": "Lab 3: 2D Site Percolation Threshold (p_c ≈ 0.593)",
        "target_tab": "percolation-lab",
        "goal": "Watch disconnected clusters snap sharply into a continuous spanning corridor across p_c.",
        "steps": [
            {
                "id": "net-3-s1",
                "title": "Subcritical Disconnected Patches",
                "instruction": "Load 'Subcritical Islands' (p = 0.36) and confirm zero path spans across the grid.",
                "intuition": "Below p_c, empty gaps block propagation; giant fraction remains tiny.",
                "takeaway": "No global contagion or percolation reaches across subcritical density.",
                "action": {"tab": "percolation-lab", "percolationPreset": "subcritical_islands"},
            },
            {
                "id": "net-3-s2",
                "title": "Hit the Critical Phase Tipping Point",
                "instruction": "Load 'Right at Percolation Threshold' (p = 0.59) and slide p across 0.57–0.62.",
                "intuition": "Correlation length diverges near p_c = 0.5927, producing delicate fractal spanning paths.",
                "takeaway": "Phase transitions jump non-linearly across sharp critical thresholds.",
                "action": {"tab": "percolation-lab", "percolationPreset": "critical_threshold"},
            },
            {
                "id": "net-3-s3",
                "title": "Flood the Supercritical Spanning Cluster",
                "instruction": "Load 'Supercritical Giant Cluster' (p = 0.74) and inspect the highlighted purple spanning cluster.",
                "intuition": "Above p_c, isolated puddles merge explosively into one giant highway.",
                "takeaway": "Adding just a few percent density past p_c unlocks continent-wide connectivity.",
                "action": {"tab": "percolation-lab", "percolationPreset": "supercritical_giant"},
            },
        ],
    },
    {
        "id": "net-lab-4",
        "unit_id": "net4-epidemics",
        "title": "Lab 4: Network Contagion & Targeted Hub Immunization",
        "target_tab": "percolation-lab",
        "goal": "See why acquaintance/hub vaccination halts scale-free epidemics using far fewer doses.",
        "steps": [
            {
                "id": "net-4-s1",
                "title": "Compare No Vaccination vs Random Doses",
                "instruction": "Switch Percolation & Epidemics Lab to SIR Network mode and toggle None vs 20% Random Vaccination.",
                "intuition": "In heavy-tailed contact graphs ⟨k²⟩ dominates R_eff; random vaccines mostly shield low-risk leaves.",
                "takeaway": "Random vaccination struggles against scale-free hub superspreaders.",
                "action": {"tab": "percolation-lab", "percolationPreset": "hub_vaccination_shield"},
            },
            {
                "id": "net-4-s2",
                "title": "Crush Cascades With 20% Hub Targeting",
                "instruction": "Run 'Scale-Free Hub Vaccination Shield' and inspect how sharp attack-rate drops relative to random doses.",
                "intuition": "Removing hubs slashes degree variance ⟨k²⟩ dramatically, dropping effective R below 1.",
                "takeaway": "The Friendship Paradox lets real interventions locate hubs locally without global contact maps.",
                "action": {"tab": "percolation-lab", "percolationPreset": "hub_vaccination_shield"},
            },
            {
                "id": "net-4-s3",
                "title": "Sweep Coverage % for Herd Threshold",
                "instruction": "Sweep Vaccination % from 5% → 40% under both strategies to spot herd-immunity collapse.",
                "intuition": "Targeted hub shields achieve herd immunity with less than half the coverage random needs.",
                "takeaway": "Network topology multiplies public-health intervention efficiency.",
                "action": {"tab": "percolation-lab", "percolationPreset": "hub_vaccination_shield"},
            },
        ],
    },
    {
        "id": "net-lab-5",
        "unit_id": "net5-kuramoto",
        "title": "Lab 5: Kuramoto Coupled Oscillators & Critical Sync",
        "target_tab": "kuramoto-lab",
        "goal": "Drive phase-diverse fireflies past critical coupling Kc to witness spontaneous coherence.",
        "steps": [
            {
                "id": "net-5-s1",
                "title": "Watch Incoherent Phase Scatter",
                "instruction": "Load 'Incoherent Drift' (K = 0.35 < Kc) and watch order parameter r hover near random walk (~0.15).",
                "intuition": "With weak coupling, natural frequency spread pulls phases evenly around the entire unit circle.",
                "takeaway": "Zero global rhythm appears below critical threshold Kc.",
                "action": {"tab": "kuramoto-lab", "kuramotoPreset": "incoherent_drift"},
            },
            {
                "id": "net-5-s2",
                "title": "Cross Kc Into Emergent Sync",
                "instruction": "Load 'Locked Swarm Fireflies' (K = 3.2 > Kc) and watch the cyan order vector shoot toward r > 0.85!",
                "intuition": "Mutual sine coupling slows fast leads and speeds laggards cleanly into a rotating cluster.",
                "takeaway": "Sync needs no conductor—local phase coupling builds global clocks automatically.",
                "action": {"tab": "kuramoto-lab", "kuramotoPreset": "locked_fireflies"},
            },
            {
                "id": "net-5-s3",
                "title": "Break Coherence by Widening Frequency Spread",
                "instruction": "Load 'Diverse Spread Breaks Sync' (σ = 1.7) and note Kc climbs proportionally with frequency variance.",
                "intuition": "Since Kc = √(8/π) σ_ω, more diverse oscillators require stronger coupling to lock.",
                "takeaway": "Synchronization balances coupling strength against intrinsic oscillator diversity.",
                "action": {"tab": "kuramoto-lab", "kuramotoPreset": "wide_spread_unlock"},
            },
        ],
    },
    {
        "id": "net-lab-6",
        "unit_id": "net6-ising-pagerank",
        "title": "Lab 6: Ising Spin Criticality & Spectral PageRank",
        "target_tab": "ising-lab",
        "goal": "Explore 2D magnetic phase melting at Tc=2.269 and compute eigenvector link authority via PageRank.",
        "steps": [
            {
                "id": "net-6-s1",
                "title": "Sweep Ising Spins Past Curie Tc = 2.269",
                "instruction": "Compare 'Ising Ordered' (T=1.5) vs 'Ising Critical Point' (T=2.27) vs 'Ising Hot' (T=3.8).",
                "intuition": "At T=2.27, fractal domains flicker across all lattice scales between ordered magnets and hot disorder.",
                "takeaway": "Universality classes link lattice magnetism directly to percolation and brain criticality.",
                "action": {"tab": "ising-lab", "isingPreset": "ising_critical_tc"},
            },
            {
                "id": "net-6-s2",
                "title": "Run Spectral PageRank Power Iteration",
                "instruction": "Load 'Spectral PageRank Authority Graph' and watch hub links accumulate score above leaf pages.",
                "intuition": "Links act as votes weighted by the voter's own stationary surfer probability πP = π.",
                "takeaway": "PageRank turns random walks on directed graphs into steady-state eigenvector authority.",
                "action": {"tab": "ising-lab", "isingPreset": "pagerank_authority"},
            },
            {
                "id": "net-6-s3",
                "title": "Test Teleport Damping α on Dangling Traps",
                "instruction": "Lower Damping α from 0.85 to 0.50 and observe scores flatten toward uniform 1/N.",
                "intuition": "Random teleportation (1−α) guarantees ergodicity and controls spectral gap convergence speed.",
                "takeaway": "Eigenvalue gap (1 − α) determines how fast power iteration converges reliably.",
                "action": {"tab": "ising-lab", "isingPreset": "pagerank_authority"},
            },
        ],
    },
]

NETWORKS_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "net-q1",
        "unit_id": "net1-smallworld",
        "question": "In the Watts–Strogatz model, what happens when you rewire merely 2–10% of edges in a regular ring lattice?",
        "options": [
            "Local clustering drops to zero instantly before path length changes.",
            "Average shortest path length collapses sharply while local clustering remains almost unchanged.",
            "Every node becomes disconnected into isolated pairs.",
            "Degree distribution turns into an exact scale-free power law.",
        ],
        "correct_index": 1,
        "explanation": "Rewiring a few edges adds global highway shortcuts that shrink average distance logarithmically while barely denting local triangle density.",
    },
    {
        "id": "net-q2",
        "unit_id": "net1-smallworld",
        "question": "Why did Mark Granovetter call distant acquaintances 'Strong Bridges / Weak Ties' in social diffusion networks?",
        "options": [
            "They are weak because they never transmit messages.",
            "Close friends already share the same clustered triangle, whereas weak ties bridge separate cliques with novel information.",
            "Weak ties increase graph diameter quadratically.",
            "Only degree-1 leaves carry weak ties.",
        ],
        "correct_index": 1,
        "explanation": "Edges inside dense triangles carry redundant local chatter; sparse long-range bridges connect separate communities cleanly.",
    },
    {
        "id": "net-q3",
        "unit_id": "net2-scalefree",
        "question": "Which two dynamical ingredients generate a Barabási–Albert scale-free power-law degree distribution P(k) ~ k⁻³?",
        "options": [
            "Fixed node count and uniform random rewiring.",
            "Continuous network growth PLUS preferential attachment ('rich-get-richer' probability proportional to degree).",
            "Planar grid embedding with nearest-neighbor 4-links.",
            "Anti-preferential repulsion away from hubs.",
        ],
        "correct_index": 1,
        "explanation": "Neither growth alone nor fixed-size attachment produces scale-free tails—both ongoing addition AND preferential edge probability k_i/Σk_j are required.",
    },
    {
        "id": "net-q4",
        "unit_id": "net2-scalefree",
        "question": "How do Barabási–Albert scale-free networks respond differently to random node failures vs targeted hub attacks?",
        "options": [
            "Random failures shatter them faster than targeted hub attacks.",
            "They tolerate heavy random node loss smoothly, yet fragment precipitously when just a small fraction of highest-degree hubs is removed.",
            "Both random failure and hub removal behave identically.",
            "Removing hubs increases average path length only past 90% loss.",
        ],
        "correct_index": 1,
        "explanation": "Most nodes are low-degree spokes so random hits miss hubs; targeted attacks sever the rare super-hubs holding the giant component together.",
    },
    {
        "id": "net-q5",
        "unit_id": "net3-percolation",
        "question": "On an infinite 2D square lattice under site percolation, what happens near open-site fraction p_c ≈ 0.5927?",
        "options": [
            "Spans grow smoothly linearly from p = 0 to p = 1 with no critical jump.",
            "Disconnected finite patches undergo a sharp critical phase transition into a single infinite spanning cluster.",
            "The lattice turns bipartite at p = 0.9.",
            "Clustering rises to 1.0.",
        ],
        "correct_index": 1,
        "explanation": "Below p_c, all clusters are finite; crossing p_c ≈ 0.5927 snaps correlation length to infinity and births a spanning cluster immediately.",
    },
    {
        "id": "net-q6",
        "unit_id": "net3-percolation",
        "question": "At the exact percolation threshold p ≈ p_c, what geometric structure does the incipient spanning cluster display?",
        "options": [
            "A dense solid Euclidean square.",
            "A scale-invariant fractal object containing holes and dead-end branches across every length scale.",
            "An empty isolated grid.",
            "A 1D straight wire.",
        ],
        "correct_index": 1,
        "explanation": "Critical percolation clusters exhibit self-similar fractal dimension D ≈ 91/48 ≈ 1.896 in 2D right at p_c.",
    },
    {
        "id": "net-q7",
        "unit_id": "net4-epidemics",
        "question": "Why does the epidemic threshold vanish (λ_c = ⟨k⟩ / ⟨k²⟩ → 0) on infinite scale-free contact networks with diverging ⟨k²⟩?",
        "options": [
            "Because low-degree leaves never get infected.",
            "Because super-hubs own vast second-moment degree variance ⟨k²⟩, keeping infection chains alive even for tiny transmission rates.",
            "Because preferential attachment kills path shortcuts.",
            "Because random graphs have higher variance than power-law hubs.",
        ],
        "correct_index": 1,
        "explanation": "Effective reproduction scales with the average degree of infected neighbors: ⟨k²⟩/⟨k⟩ explodes cleanly whenever P(k) ~ k⁻³ diverges in variance.",
    },
    {
        "id": "net-q8",
        "unit_id": "net4-epidemics",
        "question": "How does the 'Friendship Paradox' let public-health teams locate and vaccinate hubs WITHOUT owning a full global contact graph?",
        "options": [
            "Vaccinate people with zero friends first.",
            "Sample random people and ask each to nominate a random friend—friends have strictly higher mean degree due to degree-biased sampling.",
            "Vaccinate strictly along alphabetical birth order.",
            "Wait until R₀ exceeds 10 before dosing.",
        ],
        "correct_index": 1,
        "explanation": "Sampling an endpoint of a random edge samples individuals proportional to degree k, heavily enriching super-spreaders automatically.",
    },
    {
        "id": "net-q9",
        "unit_id": "net5-kuramoto",
        "question": "Inside the Kuramoto synchronization model, what does order parameter r = |(1/N) Σ e^{iθ_j}| measure?",
        "options": [
            "Total network edge density.",
            "Global phase coherence: r ≈ 0 signals scattered incoherent phases, while r → 1 indicates tight collective phase locking.",
            "Average shortest path length between fireflies.",
            "Temperature divided by Curie Tc.",
        ],
        "correct_index": 1,
        "explanation": "Complex order parameter re^{iψ} averages unit phasors on the circle; scattered vectors cancel near 0 while aligned clocks sum cleanly toward 1.",
    },
    {
        "id": "net-q10",
        "unit_id": "net5-kuramoto",
        "question": "If natural frequencies among coupled generators follow a Gaussian distribution of standard deviation σ_ω, doubling σ_ω does what to critical coupling Kc?",
        "options": [
            "Cuts Kc in half.",
            "Doubles Kc (since Kc = √(8/π)·σ_ω), requiring twice as much coupling strength to pull diverse clocks into sync.",
            "Leaves Kc unchanged.",
            "Forces r = 1 for all K > 0.",
        ],
        "correct_index": 1,
        "explanation": "Critical onset Kc scales linearly with the spread of natural frequencies—more diverse clocks fight harder against mutual locking.",
    },
    {
        "id": "net-q11",
        "unit_id": "net6-ising-pagerank",
        "question": "In the 2D Ising spin lattice without an external magnetic field, what macroscopic transition occurs as temperature cools below Onsager's Tc ≈ 2.269?",
        "options": [
            "Global magnetization jumps from random |M| ≈ 0 into spontaneous ferromagnetic symmetry breaking (|M| → 1).",
            "Spins freeze in checkerboard antiferromagnetic alternation with |M| = 0.",
            "Thermal noise explodes to infinity.",
            "Lattice size shrinks cleanly.",
        ],
        "correct_index": 0,
        "explanation": "Below Tc, coupling energy J dominates thermal entropy k_B T, locking vast spin domains into aligned ferromagnetic order.",
    },
    {
        "id": "net-q12",
        "unit_id": "net6-ising-pagerank",
        "question": "Why does Spectral PageRank introduce the random teleportation probability (1 − α) ≈ 0.15 alongside link following α = 0.85?",
        "options": [
            "To double ranking scores past 1.0.",
            "To prevent rank sinks (dangling dead ends) and disconnected cycles, guaranteeing a unique stationary eigenvector via power iteration.",
            "To turn directed web graphs into undirected rings.",
            "To slow convergence from geometric to O(2ⁿ).",
        ],
        "correct_index": 1,
        "explanation": "Adding small uniform teleportation turns any directed web graph into an irreducible, aperiodic Markov chain with spectral gap ≥ (1 − α).",
    },
]

NETWORKS_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "net-rub-1",
        "unit_id": "net1-smallworld",
        "topic": "Watts–Strogatz Shortcuts & Small-World Trade-Off",
        "prompt": "Explain why random Erdős–Rényi graphs also have tiny path lengths (~ln N) yet fail to model real social/neural networks—and how Watts–Strogatz rewiring bridges the gap.",
        "rubric_criteria": [
            "Contrast random ER tiny clustering C ~ p with high real-world triadic closure C",
            "Explain how small rewiring fraction p collapses average path distance L(p) rapidly",
            "Show clustering C(p) stays high ~C(0)(1−p)^3 across small p, creating the Small-World regime",
        ],
        "model_answer": "An Erdős–Rényi graph achieves short log N average paths, but its clustering coefficient C ≈ ⟨k⟩/N vanishes toward zero—meaning your friends almost never know each other. Watts & Strogatz started from a high-clustering ring lattice and rewired fraction p of links. Even tiny p (0.02–0.10) inserts long-range bridges that halve or quarter global path length L(p) immediately while preserving ~70–90% of local triangles C(p), capturing real brain connectomes and social cliques cleanly.",
    },
    {
        "id": "net-rub-2",
        "unit_id": "net2-scalefree",
        "topic": "Scale-Free Robustness & Targeted Attack Fragility",
        "prompt": "Compare how an internet backbone or metabolic network built by preferential attachment behaves under random component failure versus coordinated adversary hub attacks.",
        "rubric_criteria": [
            "Connect growth + preferential attachment to heavy-tailed P(k) ~ k⁻³ hub dominance",
            "Explain why random removal mostly hits ubiquitous low-degree leaves",
            "Explain why removing just 5–10% top-degree hubs collapses giant component connectivity",
        ],
        "model_answer": "Preferential attachment grows a power-law topology dominated by a small elite of massive super-hubs alongside huge numbers of low-degree spokes. Under random node failures, most hits land harmlessly on low-degree leaves, leaving giant-component connectivity intact even at heavy loss. Conversely, targeted attacks aiming at the top 5–10% degree hubs sever global transit trunks simultaneously—shattering path connectivity catastrophically.",
    },
    {
        "id": "net-rub-3",
        "unit_id": "net3-percolation",
        "topic": "Critical Percolation Thresholds & Fractal Spans",
        "prompt": "Use 2D percolation threshold p_c ≈ 0.593 to explain why wildfire suppression or porous catalyst design shows sudden 'all-or-nothing' transitions rather than smooth linear scaling.",
        "rubric_criteria": [
            "Define order parameter (giant cluster fraction P_∞) above and below p_c",
            "Explain correlation length divergence and scale-free fractal spanning clusters near p_c",
            "Connect slight tree-density/pore reduction past p_c to sharp global containment",
        ],
        "model_answer": "Below p_c ≈ 0.5927, connected tree/pore clusters stay strictly bounded in radius, making continent-wide percolation probability zero. Right at p_c, clusters become scale-invariant fractals whose correlation length diverges—meaning tiny +/- 2% density nudges toggle between isolated containment and system-wide runaway cascades.",
    },
    {
        "id": "net-rub-4",
        "unit_id": "net4-epidemics",
        "topic": "Epidemic Moment ⟨k²⟩/⟨k⟩ & Friendship-Paradox Vaccination",
        "prompt": "Show why vaccinating 20% of hub individuals halts cascades far more effectively than vaccinating 20% randomly—and how to find hubs using local acquaintance ties.",
        "rubric_criteria": [
            "Identify R_eff dependence on second degree moment ⟨k²⟩/⟨k⟩",
            "Show targeted hub removal crashes ⟨k²⟩ cleanly whereas random leaves ⟨k²⟩ high",
            "Explain Friendship-Paradox / acquaintance sampling (pick neighbor of random node) proportionality to k",
        ],
        "model_answer": "In heterogeneous contact networks, outbreak threshold scales inversely with ⟨k²⟩/⟨k⟩ because high-degree super-spreaders both catch and re-broadcast pathogens vastly more often than mean-degree nodes. Random vaccination mostly hits low-degree leaves; targeting top hubs shrinks ⟨k²⟩ exponentially. Even without a central registry, asking random individuals to vaccinate one random acquaintance exploits the Friendship Paradox—sampling hubs with probability proportional to their degree k.",
    },
    {
        "id": "net-rub-5",
        "unit_id": "net5-kuramoto",
        "topic": "Kuramoto Coherence Threshold K_c & Self-Organization",
        "prompt": "Derive the intuition behind Kuramoto's order parameter phase transition as coupling strength K increases across biological fireflies or continental AC power grids.",
        "rubric_criteria": [
            "Write Kuramoto phase ODE θ̇_i = ω_i + (K/N) Σ sin(θ_j − θ_i)",
            "Show rewrite via complex mean field θ̇_i = ω_i + K r sin(ψ − θ_i)",
            "Explain positive feedback loop once r > 0 above K_c pulling core oscillators into phase lock",
        ],
        "model_answer": "Substituting order parameter r e^{iψ} = (1/N)Σ e^{iθ_j} reveals that each oscillator sees only the collective mean field: θ̇_i = ω_i + K r sin(ψ − θ_i). When K < K_c, frequency spread scatters phases so r ≈ 0 and mutual pull vanishes. Once K exceeds K_c = √(8/π)σ_ω (for Gaussian ω), tiny coherence nucleates r > 0, creating stronger collective torque that recruits progressively more oscillators into a positive-feedback phase lock.",
    },
    {
        "id": "net-rub-6",
        "unit_id": "net6-ising-pagerank",
        "topic": "Ising Criticality & Spectral PageRank Damping",
        "prompt": "Compare how local coupling / thermal competition on an Ising lattice mirrors global random-surfer PageRank eigenvector flow on web graphs.",
        "rubric_criteria": [
            "Explain Ising exchange alignment J vs thermal entropy k_B T tipping across Tc=2.269",
            "Explain power-iteration spectral flow π_{t+1} = α π_t P + (1−α)/N",
            "Connect eigenvector spectral gap (1−α) to correlation scale and convergence rate",
        ],
        "model_answer": "In the 2D Ising lattice, local spin alignment J battles thermal randomness T; right at Tc = 2.269, correlation scales span the entire grid as large domains form and melt simultaneously. Similarly, PageRank models global authority emerging from repeated local hyperlink transitions π_{t+1} = α π_t P + (1−α)/N: damping factor α controls how deeply influence propagates through multi-hop cycles before uniform teleportation resets trap loops, fixing convergence speed via eigenvalue gap (1 − α).",
    },
]

NETWORKS_LANDMARKS: list[dict[str, str]] = [
    {
        "title": "Leonhard Euler — Seven Bridges of Königsberg (1736)",
        "finding": "Abstracted city islands and river bridges into pure topological nodes and edges, proving no Eulerian walk existed from vertex degree parities.",
        "lesson": "Network topology solves structural reachability independent of Euclidean shape or distance.",
    },
    {
        "title": "Paul Erdős & Alfréd Rényi — Random Graph Phase Transitions (1959)",
        "finding": "Proved adding random edges triggers an abrupt percolation emergence of a Giant Connected Component cleanly at average degree ⟨k⟩ = 1.",
        "lesson": "Global connectivity snaps into existence at sharp critical edge densities rather than growing uniformly.",
    },
    {
        "title": "Duncan Watts & Steven Strogatz — Small-World Networks (1998)",
        "finding": "Showed rewiring just ~1–10% of ring edges shrinks average distance from linear O(N) to logarithmic O(ln N) while retaining dense cliques.",
        "lesson": "Biological brains, C. elegans connectomes & power grids combine high modularity with global shortcut reach.",
    },
    {
        "title": "Albert-László Barabási & Réka Albert — Scale-Free Preferential Attachment (1999)",
        "finding": "Revealed power-law degree hubs across the Web, citations & protein interactions, proving simultaneous error tolerance and attack fragility.",
        "lesson": "Hub structure governs both viral super-spreading and targeted infrastructure defense.",
    },
    {
        "title": "Yoshiki Kuramoto — Coupled Oscillator Synchronization (1975)",
        "finding": "Solved the exact mean-field phase transition where heterogeneous clocks self-synchronize spontaneously past critical coupling K_c.",
        "lesson": "Emergent biological rhythms—from heart pacemakers to flashing fireflies—arise from symmetric phase coupling.",
    },
    {
        "title": "Sergey Brin & Larry Page — PageRank Spectral Markov Chains (1998)",
        "finding": "Ranked web authority as the dominant stationary eigenvector of random-walk link following plus small teleport damping α = 0.85.",
        "lesson": "Recursive neighbor importance turns hyperlink voting into tractable linear-algebraic spectral flow.",
    },
]

NETWORKS_LIBRARY: list[dict[str, str]] = [
    {
        "title": "Networks (2nd Edition)",
        "author": "Mark Newman",
        "category": "Definitive Modern Reference",
        "why": "Clear mathematical coverage of centrality, PageRank, small worlds, preferential attachment, percolation & cascades.",
    },
    {
        "title": "Sync: How Order Emerges From Chaos in the Universe, Nature, and Daily Life",
        "author": "Steven Strogatz",
        "category": "Synchronization & Small Worlds",
        "why": "Masterful intuitive journey across firefly locking, Kuramoto mathematics & Six Degrees of Separation.",
    },
    {
        "title": "Network Science",
        "author": "Albert-László Barabási",
        "category": "Scale-Free & Dynamics",
        "why": "Rich visual synthesis of power laws, hub robustness, percolation theory & network epidemics.",
    },
    {
        "title": "Statistical Mechanics: Entropy, Order Parameters, and Complexity",
        "author": "James P. Sethna",
        "category": "Phase Transitions & Ising",
        "why": "Bridges 2D Ising criticality, renormalization universality & complex lattice phenomena.",
    },
]

NETWORKS_GLOSSARY: list[dict[str, str]] = [
    {"term": "Small-World Network", "definition": "Graph combining high local clustering C with logarithmic shortest paths L ~ ln N."},
    {"term": "Clustering Coefficient", "definition": "Fraction of a node's neighbor pairs that are directly connected to one another (triangle density)."},
    {"term": "Six Degrees of Separation", "definition": "Empirical phenomenon that short bridge ties place global human social pairs ~6 hops apart."},
    {"term": "Scale-Free Network", "definition": "Heavy-tailed graph whose degree distribution decays as a power law P(k) ~ k⁻ᵞ without a characteristic hub cap."},
    {"term": "Preferential Attachment", "definition": "Growth rule connecting new arrivals proportionally to existing node degree ('rich-get-richer')."},
    {"term": "Targeted Hub Attack", "definition": "Deliberate removal of highest-degree vertices, fragmenting scale-free giant components rapidly."},
    {"term": "Percolation Threshold (p_c)", "definition": "Critical site/bond occupancy (~0.5927 on 2D square lattice) where a continuous spanning path emerges."},
    {"term": "Giant Connected Component", "definition": "Single connected subgraph containing an O(N) macroscopic fraction of total vertices."},
    {"term": "Correlation Length", "definition": "Characteristic spatial diameter of finite connected clusters, diverging to infinity at criticality."},
    {"term": "Epidemic Moment ⟨k²⟩", "definition": "Mean squared contact degree; boosts contagion R_eff via hub variance beyond average degree ⟨k⟩."},
    {"term": "Friendship Paradox", "definition": "On average across any non-regular network, your friends have strictly more friends than you do."},
    {"term": "Kuramoto Model", "definition": "Canonical phase ODE coupling N oscillators of varying speeds θ̇_i = ω_i + (K/N)Σsin(θ_j−θ_i)."},
    {"term": "Order Parameter (r)", "definition": "Mean unit-circle vector length r ∈ [0, 1] measuring instantaneous phase alignment among oscillators."},
    {"term": "Critical Coupling (K_c)", "definition": "Minimum interaction strength required to nucleate collective synchronization against frequency spread."},
    {"term": "Ising Model", "definition": "Lattice of binary ±1 magnetic spins trading neighbor alignment J against thermal entropy k_B T."},
    {"term": "Curie Temperature (T_c)", "definition": "Exact 2D Ising phase boundary T_c ≈ 2.269 where spontaneous global magnetization melts."},
    {"term": "PageRank Eigenvector", "definition": "Stationary probability vector π of a damped random walk measuring recursive link authority."},
    {"term": "Teleport Damping (α)", "definition": "Link-following probability (typically 0.85) paired with (1−α) uniform resets preventing trap sinks."},
]

NETWORKS_RELATED_VIDEOS: list[dict[str, str]] = [
    {
        "youtube_id": "t-_VPRCtiUg",
        "title": "The Surprising Secret of Synchronization (feat. Steven Strogatz)",
        "channel": "Veritasium",
        "focus": "Visual deep dive into fireflies, metronomes, Millennium Bridge sway & the Kuramoto sync transition.",
    },
    {
        "youtube_id": "CYlon2tvywA",
        "title": "Can You Really Reach Anyone in 6 Steps? (Small Worlds)",
        "channel": "Veritasium",
        "focus": "Watts–Strogatz shortcuts, weak ties & why tight clusters still span Earth in 6 hops.",
    },
    {
        "youtube_id": "PzYSwuWDZjg",
        "title": "PageRank: A Trillion Dollar Algorithm",
        "channel": "Reducible",
        "focus": "Random-surfer Markov chains, damping α=0.85 traps & eigenvector convergence visually explained.",
    },
    {
        "youtube_id": "1kx8hcELyVw",
        "title": "Melanie Mitchell: Complexity, Scaling & Adaptive Networks",
        "channel": "Santa Fe Institute",
        "focus": "How simple local network interactions produce collective intelligence and systemic phase transitions.",
    },
]

NETWORKS_SRS_CARDS: list[dict[str, str]] = [
    # Unit 1: Small Worlds (6 cards)
    {"id": "net-u1-1", "unit_id": "net1-smallworld", "topic": "Watts–Strogatz Regime", "difficulty": "core", "card_type": "concept", "front": "What dual structural hallmark distinguishes a Small-World network from both regular rings and Erdős–Rényi random graphs?", "back": "Simultaneously high local clustering C (like a lattice ring) AND tiny logarithmic shortest path distance L ~ ln N (like a random graph).", "hint": "Shortcuts link local cliques.", "formula_or_smiles": "C_SW ≫ C_ER  &  L_SW ~ ln N"},
    {"id": "net-u1-2", "unit_id": "net1-smallworld", "topic": "Small-World Rewiring Window", "difficulty": "intermediate", "card_type": "application", "front": "Why does rewiring only ~5% of ring edges produce massive path reduction long before clustering collapses?", "back": "Each random shortcut cuts diameters globally across neighborhoods (reducing L steeply), while triangle density decays slowly as (1−p)³.", "hint": "One bridge halves half-ring travel.", "formula_or_smiles": "C(p) ≈ C(0)(1 − p)³"},
    {"id": "net-u1-3", "unit_id": "net1-smallworld", "topic": "Clustering Coefficient", "difficulty": "core", "card_type": "formula", "front": "Write the local clustering coefficient C_i for a node of degree k_i >= 2 with E_i edges directly between its neighbors.", "back": "C_i = 2 E_i / [k_i (k_i − 1)], the ratio of actual neighbor-to-neighbor triangles to maximum possible neighbor pairs.", "hint": "Denominator is k_i choose 2.", "formula_or_smiles": "C_i = 2E_i / (k_i(k_i−1))"},
    {"id": "net-u1-4", "unit_id": "net1-smallworld", "topic": "Weak Ties Theorem", "difficulty": "core", "card_type": "concept", "front": "In Granovetter's 'Strength of Weak Ties', why do casual acquaintances find jobs faster than close best friends?", "back": "Close friends sit inside dense triangles already sharing identical job leads; weak ties bridge distant clusters cleanly.", "hint": "Bridges escape redundant local cliques.", "formula_or_smiles": "Bridge = zero triangle closure"},
    {"id": "net-u1-5", "unit_id": "net1-smallworld", "topic": "ER Graph Clustering", "difficulty": "intermediate", "card_type": "formula", "front": "Why does expected clustering vanish as O(1/N) in large sparse Erdős–Rényi random graphs G(N, p)?", "back": "Probability p = ⟨k⟩ / (N − 1) that two neighbors link stays uniform and tiny (~1/N) regardless of shared friend.", "hint": "No spatial or triadic bias exists.", "formula_or_smiles": "C_ER = ⟨k⟩ / (N − 1)"},
    {"id": "net-u1-6", "unit_id": "net1-smallworld", "topic": "Milgram Chain Length", "difficulty": "core", "card_type": "concept", "front": "Even when path length is ~6 globally, why must search agents still exploit greedy cues (geography/profession) to route messages?", "back": "Short paths exist topologically, but decentralized searchers only see local neighborhoods—needing homophily gradients to find bridges.", "hint": "Existence vs decentralized navigability (Kleinberg).", "formula_or_smiles": "L ~ log N  vs routing cost"},

    # Unit 2: Scale-Free & Attacks (6 cards)
    {"id": "net-u2-1", "unit_id": "net2-scalefree", "topic": "BA Attachment Rule", "difficulty": "core", "card_type": "formula", "front": "Write the Barabási–Albert preferential attachment probability Π(k_i) that a new arriving node links to existing vertex i.", "back": "Π(k_i) = k_i / Σ_j k_j, linear in current degree k_i ('rich-get-richer').", "hint": "Normalized by twice the edge count.", "formula_or_smiles": "Π(k_i) = k_i / Σ_j k_j"},
    {"id": "net-u2-2", "unit_id": "net2-scalefree", "topic": "Power-Law Degree Exponent", "difficulty": "intermediate", "card_type": "formula", "front": "What asymptotic power-law exponent γ emerges cleanly from classic Barabási–Albert preferential attachment?", "back": "P(k) ~ k⁻³ (γ = 3), decaying polynomially rather than exponentially like Poisson random graphs.", "hint": "γ = 3 implies infinite degree variance ⟨k²⟩.", "formula_or_smiles": "P(k) ~ k⁻³"},
    {"id": "net-u2-3", "unit_id": "net2-scalefree", "topic": "Robust Yet Fragile Paradox", "difficulty": "core", "card_type": "concept", "front": "Contrast scale-free tolerance under random component failure against deliberate targeted attacks.", "back": "Most nodes have low degree, so random crashes leave hubs intact (~error-tolerant). Targeting top 5–10% hubs shreds transit trunks immediately.", "hint": "Heavy tail creates rare critical choke hubs.", "formula_or_smiles": "Random tolerant | Targeted fragile"},
    {"id": "net-u2-4", "unit_id": "net2-scalefree", "topic": "Why Exponential Fails Power-Laws", "difficulty": "intermediate", "card_type": "concept", "front": "Why do Poisson/ER random graphs NEVER produce mega-hubs 100× wider than the mean degree?", "back": "Poisson tails decay super-exponentially e^{−⟨k⟩}/k!, confining virtually all nodes tightly around ⟨k⟩ ± √⟨k⟩.", "hint": "Check tail decay of Poisson vs k⁻³.", "formula_or_smiles": "e^{−k} ≪ k⁻³"},
    {"id": "net-u2-5", "unit_id": "net2-scalefree", "topic": "First-Mover Hub Advantage", "difficulty": "core", "card_type": "application", "front": "Under preferential attachment, how does arrival time t_i affect expected node degree k_i(t)?", "back": "k_i(t) ∝ (t / t_i)^{1/2} — early nodes accumulate multiplicative hub advantages unless fitness factors overtake.", "hint": "Older nodes compound edges longer.", "formula_or_smiles": "k_i(t) ~ (t/t_i)^{0.5}"},
    {"id": "net-u2-6", "unit_id": "net2-scalefree", "topic": "Second Moment Divergence", "difficulty": "advanced", "card_type": "formula", "front": "For degree exponent 2 < γ ≤ 3, why does ⟨k⟩ remain finite while ⟨k²⟩ diverges with system size N?", "back": "∫ k·k⁻³ dk converges like 1/k_min, whereas ∫ k²·k⁻³ dk = ∫ k⁻¹ dk grows logarithmically ~ ln N without bound!", "hint": "Integrate k^{2−γ}.", "formula_or_smiles": "⟨k²⟩ ~ ln N → ∞ (γ=3)"},

    # Unit 3: Percolation & Phase Transitions (6 cards)
    {"id": "net-u3-1", "unit_id": "net3-percolation", "topic": "2D Site Percolation Threshold", "difficulty": "core", "card_type": "formula", "front": "State the critical site occupancy threshold p_c on a 2D square lattice where a spanning giant component emerges.", "back": "p_c ≈ 0.5927 (for bonds on the exact dual square lattice, p_c = 1/2 by self-duality).", "hint": "About ~59.3% open squares.", "formula_or_smiles": "p_c ≈ 0.5927 (site)"},
    {"id": "net-u3-2", "unit_id": "net3-percolation", "topic": "ER Giant Component Birth", "difficulty": "core", "card_type": "formula", "front": "At what exact average degree ⟨k⟩ does a Giant Connected Component first emerge in an Erdős–Rényi random graph?", "back": "⟨k⟩_c = 1! Below average degree 1, every component stays logarithmic O(ln N); past ⟨k⟩ = 1, a macroscopic O(N) giant forms.", "hint": "Molloy–Reed branching factor = 1.", "formula_or_smiles": "⟨k⟩_c = 1  (ER)"},
    {"id": "net-u3-3", "unit_id": "net3-percolation", "topic": "Universal Power Scaling", "difficulty": "advanced", "card_type": "formula", "front": "How does giant cluster probability P_∞ scale right above critical density (p > p_c)?", "back": "P_∞ ~ (p − p_c)^β, with non-analytic universal exponent β = 5/36 ≈ 0.139 in 2D regardless of grid shape!", "hint": "Universality class ignores micro lattice shape.", "formula_or_smiles": "P_∞ ∝ (p − p_c)^β"},
    {"id": "net-u3-4", "unit_id": "net3-percolation", "topic": "Subcritical vs Supercritical", "difficulty": "core", "card_type": "concept", "front": "Contrast cluster size distribution below p_c vs far above p_c.", "back": "Below p_c, cluster sizes drop off exponentially around finite correlation length ξ; above p_c, one macroscopic spanning giant absorbs almost every connected node.", "hint": "All-or-nothing connectivity jump.", "formula_or_smiles": "ξ ~ |p − p_c|^{-ν}"},
    {"id": "net-u3-5", "unit_id": "net3-percolation", "topic": "Explosive vs Smooth Percolation", "difficulty": "intermediate", "card_type": "concept", "front": "Why do real infrastructure failures and cascades show abrupt cliff behavior around critical load thresholds?", "back": "Shedding failed node loads increases stress on remaining edges (dependent cascading failures), sharpening transition cliffs dramatically.", "hint": "Interdependent networks sharpen tipping points.", "formula_or_smiles": "p > p_c ⇒ cascade risk"},
    {"id": "net-u3-6", "unit_id": "net3-percolation", "topic": "2D Bond Self-Duality", "difficulty": "advanced", "card_type": "concept", "front": "How does planar duality prove exact 2D square bond percolation p_c = 0.5 without computer simulation?", "back": "Every horizontal open edge crosses a dual vertical edge; top-bottom crossing on primal fails iff left-right crossing on complementary dual succeeds cleanly by symmetry.", "hint": "Dual grid of a square grid is identical.", "formula_or_smiles": "p_c = 1 − p_c ⇒ p_c = 1/2"},

    # Unit 4: Network Epidemics (6 cards)
    {"id": "net-u4-1", "unit_id": "net4-epidemics", "topic": "Degree-Weighted R₀", "difficulty": "intermediate", "card_type": "formula", "front": "How does degree heterogeneity modify the epidemic invasion threshold T_c on an arbitrary configuration-model graph?", "back": "T_c = ⟨k⟩ / (⟨k²⟩ − ⟨k⟩). Large hub variance ⟨k²⟩ drives required transmissibility T_c down dramatically!", "hint": "Check Molloy–Reed neighbor excess degree.", "formula_or_smiles": "T_c = ⟨k⟩ / (⟨k²⟩ − ⟨k⟩)"},
    {"id": "net-u4-2", "unit_id": "net4-epidemics", "topic": "Friendship Paradox Math", "difficulty": "core", "card_type": "formula", "front": "Quantify how much more connected the average friend of a random person is across any network with degree variance Var(k) > 0.", "back": "⟨k_friend⟩ = ⟨k²⟩ / ⟨k⟩ = ⟨k⟩ + Var(k)/⟨k⟩, strictly exceeding population average ⟨k⟩ whenever degrees vary!", "hint": "Divide second moment by first moment.", "formula_or_smiles": "⟨k_friend⟩ = ⟨k⟩ + Var(k)/⟨k⟩"},
    {"id": "net-u4-3", "unit_id": "net4-epidemics", "topic": "Acquaintance Immunization", "difficulty": "core", "card_type": "application", "front": "Why does vaccinating friends of random individuals crush outbreaks even with zero centralized hub list?", "back": "Picking a neighbor along a random link naturally selects individuals with probability proportional to degree k, concentrating doses on hubs!", "hint": "Exploits Friendship Paradox automatically.", "formula_or_smiles": "P(picked neighbor) ∝ k"},
    {"id": "net-u4-4", "unit_id": "net4-epidemics", "topic": "Herd Immunity Threshold", "difficulty": "core", "card_type": "formula", "front": "Under uniform random mixing, what immune fraction p_H reduces R_eff = (1 − p_H) R₀ below 1?", "back": "p_H = 1 − 1/R₀, whereas targeted hub vaccination lowers effective R₀ sharply below this uniform fraction.", "hint": "Set (1−p)R₀ = 1.", "formula_or_smiles": "p_H = 1 − 1/R₀"},
    {"id": "net-u4-5", "unit_id": "net4-epidemics", "topic": "SIR Dynamics Compartments", "difficulty": "core", "card_type": "concept", "front": "Contrast Susceptible–Infected–Recovered (SIR) waves against SIS persistence on contact graphs.", "back": "SIR burns out to zero active infected (S + I + R = N) as immunity builds, whereas SIS stabilizes cleanly at an endemic equilibrium when β > λ_c.", "hint": "Permanent immunity vs reinfection.", "formula_or_smiles": "SIR burnout vs SIS endemic"},
    {"id": "net-u4-6", "unit_id": "net4-epidemics", "topic": "Complex vs Simple Contagion", "difficulty": "intermediate", "card_type": "concept", "front": "Why do behaviors or memes ('complex contagion') spread faster on clustered small-world triangles than sparse random bridges?", "back": "Simple viruses infect on 1 contact; risky behavioral adoption demands social reinforcement from ≥2 already-adopted local neighbors!", "hint": "Centola's complex contagion threshold.", "formula_or_smiles": "Reinforcement ≥ 2 neighbors"},

    # Unit 5: Kuramoto Sync (6 cards)
    {"id": "net-u5-1", "unit_id": "net5-kuramoto", "topic": "Kuramoto Governing ODE", "difficulty": "core", "card_type": "formula", "front": "Write the all-to-all Kuramoto phase update equation for N oscillators with natural frequencies ω_i and coupling K.", "back": "dθ_i/dt = ω_i + (K/N) Σ_{j=1}^N sin(θ_j − θ_i).", "hint": "Sine pulls trailing oscillators forward.", "formula_or_smiles": "θ̇_i = ω_i + (K/N)Σsin(θ_j−θ_i)"},
    {"id": "net-u5-2", "unit_id": "net5-kuramoto", "topic": "Mean-Field Order Rewrite", "difficulty": "intermediate", "card_type": "formula", "front": "Rewrite Kuramoto's pairwise sum explicitly in terms of collective amplitude r and mean phase ψ.", "back": "θ̇_i = ω_i + K r sin(ψ − θ_i), showing each oscillator responds strictly to global order amplitude r!", "hint": "Expand Im(e^{-iθ_i} r e^{iψ}).", "formula_or_smiles": "θ̇_i = ω_i + K r sin(ψ − θ_i)"},
    {"id": "net-u5-3", "unit_id": "net5-kuramoto", "topic": "Gaussian Critical Coupling", "difficulty": "advanced", "card_type": "formula", "front": "Give Kuramoto's exact analytical critical threshold K_c when frequencies ω_i are Gaussian distributed with spread σ_ω.", "back": "K_c = 2 / [π g(0)] = √(8/π) σ_ω ≈ 1.596 σ_ω.", "hint": "g(0) = 1/(σ√(2π)).", "formula_or_smiles": "K_c = √(8/π) · σ_ω"},
    {"id": "net-u5-4", "unit_id": "net5-kuramoto", "topic": "Locked vs Drifting Split", "difficulty": "intermediate", "card_type": "concept", "front": "Right above K_c (0 < r < 1), what two distinct oscillator populations coexist?", "back": "Slow-to-mid frequency oscillators (|ω_i| ≤ K r) lock permanently in phase with ψ, while extreme frequency outliers drift continuously around the circle.", "hint": "Compare |ω_i| to max restoring force Kr.", "formula_or_smiles": "|ω_i| ≤ K r ⇒ phase-locked"},
    {"id": "net-u5-5", "unit_id": "net5-kuramoto", "topic": "Zero-Drift Symmetry Frame", "difficulty": "core", "card_type": "concept", "front": "Why can Kuramoto simulations always shift into a rotating frame with mean frequency ⟨ω⟩ = 0 without losing physics?", "back": "Shifting all θ_i → θ_i − ⟨ω⟩t cancels global rotation cleanly while preserving every pairwise phase difference θ_j − θ_i identically!", "hint": "Only sin(θ_j − θ_i) appears.", "formula_or_smiles": "Δθ invariant under ω₀ shift"},
    {"id": "net-u5-6", "unit_id": "net5-kuramoto", "topic": "Millennium Bridge Feedback", "difficulty": "core", "card_type": "application", "front": "How did London's Millennium Footbridge collapse into sideways wobble on opening day via Kuramoto physics?", "back": "Lateral bridge sway subtly pushed walkers' footsteps into step coherence r > 0, magnifying sideways horizontal force synchronously until K > K_c!", "hint": "Crowd + deck formed coupled feedback.", "formula_or_smiles": "Positive lateral sync loop"},

    # Unit 6: Ising & Spectral PageRank (6 cards)
    {"id": "net-u6-1", "unit_id": "net6-ising-pagerank", "topic": "2D Ising Curie Point", "difficulty": "core", "card_type": "formula", "front": "State Lars Onsager's exact 2D square-lattice Ising critical temperature T_c (with J = 1, k_B = 1).", "back": "T_c = 2 / ln(1 + √2) ≈ 2.269185.", "hint": "Approximately 2.27.", "formula_or_smiles": "T_c = 2 / ln(1+√2) ≈ 2.269"},
    {"id": "net-u6-2", "unit_id": "net6-ising-pagerank", "topic": "Metropolis Acceptance Rule", "difficulty": "intermediate", "card_type": "formula", "front": "In Markov-Chain Monte Carlo simulation of the Ising model, when does Metropolis accept a single-spin flip costing energy ΔE?", "back": "Always if ΔE ≤ 0; otherwise with Boltzmann probability exp(−ΔE / T), reproducing exact canonical Gibbs equilibrium!", "hint": "Detailed balance satisfies Gibbs weights.", "formula_or_smiles": "P = min(1, e^{−ΔE/T})"},
    {"id": "net-u6-3", "unit_id": "net6-ising-pagerank", "topic": "Criticality Brain Hypothesis", "difficulty": "intermediate", "card_type": "concept", "front": "Why do computational neuroscientists tune neural cortical models right near the Ising-like critical point T ≈ T_c?",
        "back": "Criticality maximizes simultaneous dynamic range, mutual information transmission, and scale-free neural avalanche memory without freezing or seizing!",
        "hint": "Edge between frozen quiet and runaway seizure.",
        "formula_or_smiles": "Max dynamic range at T_c"},
    {"id": "net-u6-4", "unit_id": "net6-ising-pagerank", "topic": "PageRank Recursive Equation", "difficulty": "core", "card_type": "formula", "front": "Write the damped PageRank stationary eigenvector update on N web pages with damping factor α.", "back": "π_j = (1 − α)/N + α Σ_{i→j} π_i / d_out(i).", "hint": "Random surfer follows link w/ prob α or teleports.", "formula_or_smiles": "π = α π P + (1−α)/N · 1"},
    {"id": "net-u6-5", "unit_id": "net6-ising-pagerank", "topic": "Spider Traps & Dangling Nodes", "difficulty": "core", "card_type": "trap", "front": "What goes wrong with undamped (α = 1.0) web surfer PageRank on graphs with dead ends or isolated two-node loops?", "back": "Surfer probability leaks out of dead ends toward zero or gets permanently trapped inside 2-page mutual-citation sink cycles!", "hint": "Teleportation (1−α) fixes both.", "formula_or_smiles": "0 < α < 1 forces ergodicity"},
    {"id": "net-u6-6", "unit_id": "net6-ising-pagerank", "topic": "Spectral Convergence Rate", "difficulty": "advanced", "card_type": "formula", "front": "What guarantees fast geometric power-iteration convergence speed of the Google PageRank matrix G = α P + (1−α) E?", "back": "Perron–Frobenius shows subdominant eigenvalue |λ₂| ≤ α = 0.85 cleanly, cutting error by ≤ 0.85^t (~50 steps reach 10⁻⁴ precision regardless of billions of nodes!).", "hint": "Second eigenvalue ≤ α cleanly!", "formula_or_smiles": "|λ₂(G)| ≤ α"},
]


def get_full_networks_curriculum() -> dict[str, Any]:
    """Return full curriculum payload for Network Science, Percolation & Synchronization."""
    return {
        "factory_id": "networks",
        "title": "Network Science, Percolation & Synchronization",
        "subtitle": "Small Worlds, Scale-Free Hub Attacks, 2D Site Percolation, Kuramoto Fireflies & Ising / PageRank",
        "units": NETWORKS_UNITS,
        "labs": NETWORKS_LABS,
        "topology_presets": TOPOLOGY_PRESETS,
        "percolation_presets": PERCOLATION_PRESETS,
        "kuramoto_presets": KURAMOTO_PRESETS,
        "ising_pagerank_presets": ISING_PAGERANK_PRESETS,
        "quiz_questions": NETWORKS_QUIZ_QUESTIONS,
        "rubric_challenges": NETWORKS_RUBRIC_CHALLENGES,
        "srs_cards": NETWORKS_SRS_CARDS,
        "landmarks": NETWORKS_LANDMARKS,
        "library": NETWORKS_LIBRARY,
        "glossary": NETWORKS_GLOSSARY,
        "related_videos": NETWORKS_RELATED_VIDEOS,
    }
