import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { NeuroLabAction } from "../../core/types";

export const NEURO_CODEX_CHAPTERS: CodexChapter<NeuroLabAction>[] = [
  {
    id: "neuro-ch1-membrane",
    unitId: "neuro1-membrane",
    chapterNum: 1,
    code: "Chapter 1 · Resting Bioelectricity",
    title: "Nernst Ion Batteries, Na⁺/K⁺ ATPase & Why Blood K⁺ Controls Threshold",
    subtitle: "How Leaky K⁺ Channels Set −70 mV Across a 5-Nanometer Lipid Bilayer",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "Every resting neuron stores ~70 millivolts across a membrane barely 5 nanometers thick—an electric field exceeding 14 million volts per meter, right below dielectric breakdown!",
    keyTakeaway:
      "Because resting membranes hold ~25× more open K⁺ leak channels than Na⁺ leak channels, Goldman-Hodgkin-Katz anchors V_rest near K⁺ equilibrium (~−90 mV), making extracellular [K⁺] far more potent than [Na⁺] in shifting excitability.",
    featuredDemoId: "neuro-hh",
    featuredDemoLabel: "Test Hyperkalemia Block",
    labId: "neurolab-1-hh",
    labTitle: "Lab 1: Ion Batteries & Hodgkin-Huxley",
    sections: [
      {
        id: "neuro-1-nernst",
        heading: "1. Diffusion vs Electric Pull: The Nernst & GHK Equations",
        body: "The **Na⁺/K⁺-ATPase** continuously pumps **3 Na⁺ OUT** and **2 K⁺ IN** per ATP, creating steep chemical batteries. Each ion seeks its **Nernst Equilibrium (`E_ion = (61.5 mV / z) log10([out]/[in])`)**: `E_K ≈ −90 mV`, `E_Na ≈ +60 mV`. Under **Goldman-Hodgkin-Katz (GHK)**, resting permeability is overwhelmingly `P_K >> P_Na`, pinning resting voltage around `−70 mV`.",
      },
      {
        id: "neuro-1-hyperk",
        heading: "2. The Hyperkalemia Paradox: Chronic Depolarization Paralysis",
        body: "Raising extracellular `[K⁺]` from 4 mM toward 12–14 mM makes `E_K` less negative, pushing resting voltage up toward `−50 mV`. Paradoxically, instead of non-stop firing, sustained depolarization locks **voltage-gated Na⁺ `h`-inactivation gates SHUT**, causing flaccid paralysis and cardiac arrest (**Depolarization Block**)!",
        links: [
          {
            label: "Crank Extracellular [K⁺] to 14 mM",
            description: "Watch resting potential climb and h-gates lock spikes out cleanly",
            kind: "sandbox",
            action: { tab: "neuron-lab", kOutMm: 14, stimUa: 15 },
          },
        ],
      },
    ],
  },
  {
    id: "neuro-ch2-ap",
    unitId: "neuro2-action-potential",
    chapterNum: 2,
    code: "Chapter 2 · Hodgkin-Huxley & Myelin",
    title: "m/h/n Ion Choreography, Refractory Directionality & Saltatory Speed",
    subtitle: "Four Differential Equations Driving Every Thought at 120 Meters Per Second",
    accent: "#38bdf8",
    readMinutes: 7,
    hook: "Squeezing one squid axon inside glass electrodes in 1952, Hodgkin & Huxley captured four kinetic curves that still predict every nerve impulse, pufferfish toxin, and heart beat today.",
    keyTakeaway:
      "Fast Nav m-gates create an explosive all-or-none upstroke above −55 mV, while trailing Nav h-gate inactivation enforces one-way conduction and myelin cuts capacitance so spikes leap node-to-node.",
    featuredDemoId: "neuro-hh",
    featuredDemoLabel: "Fire Hodgkin-Huxley RK4 Trace",
    labId: "neurolab-1-hh",
    labTitle: "Lab 1: Action Potential & Toxin Lab",
    sections: [
      {
        id: "neuro-2-hh",
        heading: "1. Fast m-Open, Time-Delayed h-Plug & Slow n-Rectifier",
        body: "At threshold (`~−55 mV`), voltage-gated Na⁺ **m-gates** snap open in 0.2 ms (`g_Na ∝ m³h`), slamming voltage toward `+35 mV`. Just 1 ms later, slower **h-gates** plug the Na⁺ inner mouth while delayed-rectifier K⁺ **n-gates** (`g_K ∝ n⁴`) open to plunge voltage back down past rest (**afterhyperpolarization**). Blocking Na⁺ with **Tetrodotoxin (TTX)** erases the upstroke; blocking K⁺ with **TEA** stretches a plateau.",
        links: [
          {
            label: "Administer TTX & TEA Inside Hodgkin-Huxley Lab",
            description: "Inspect live m, h, n gating fractions across real ODE spikes",
            kind: "sandbox",
            action: { tab: "neuron-lab", stimUa: 15, ttxBlock: 0.9 },
          },
        ],
      },
      {
        id: "neuro-2-cable",
        heading: "2. Cable Theory λ & Oligodendrocyte / Schwann Saltatory Jumping",
        body: "Unmyelinated axons leak charge continually across lipid capacitance (`v ∝ √d`). Wrapping 40+ turns of **Myelin** jumps membrane resistance `r_m` ~100× and slashes capacitance `c_m` ~50×—extending space constant **`λ = √(r_m / r_i)`** so current leaps across insulated internodes from **Node of Ranvier** to Node at 60–120 m/s!",
      },
    ],
  },
  {
    id: "neuro-ch3-synapses",
    unitId: "neuro3-synapses-ltp",
    chapterNum: 3,
    code: "Chapter 3 · Synapses & Hebbian LTP",
    title: "Ca²⁺ SNARE Exocytosis, Hillock Summation & NMDA Coincidence Learning",
    subtitle: "How Millisecond Ion Spikes Rewrite Dendritic Weights for Decades",
    accent: "#a855f7",
    readMinutes: 7,
    hook: "A neuron receives 10,000 incoming inputs simultaneously—some screaming 'Fire!' with glutamate, others whispering 'Wait!' with GABA. How does one single axon hillock vote, and remember winning patterns?",
    keyTakeaway:
      "The axon hillock integrates decaying EPSPs and Cl⁻ IPSPs in space and time; when fast glutamate coincides with postsynaptic depolarization, NMDA expels its Mg²⁺ plug to flood Ca²⁺ and insert extra AMPA receptors (LTP).",
    featuredDemoId: "neuro-ltp",
    featuredDemoLabel: "Unlock NMDA Mg²⁺ Coincidence",
    labId: "neurolab-2-synapse",
    labTitle: "Lab 2: Synapse Summation & LTP",
    sections: [
      {
        id: "neuro-3-summation",
        heading: "1. Ca²⁺-Triggered SNARE Fusion & Hillock Algebra",
        body: "When an impulse reaches the bouton, **voltage-gated Ca²⁺** influx snaps synaptotagmin and **SNARE** proteins to fuse vesicles within 200 microseconds. **AMPA** Na⁺ EPSPs pull the axon hillock toward `−55 mV`, while **GABA-A** / **Glycine** Cl⁻ channels clamp toward `−75 mV`. Tight **Inter-Stimulus Intervals (< τ = RC)** sum temporally across time; distributed synapses sum spatially.",
      },
      {
        id: "neuro-3-nmda",
        heading: "2. NMDA Mg²⁺ Coincidence Detector ('Fire Together, Wire Together')",
        body: "At rest, extracellular **Mg²⁺** plugs the postsynaptic **NMDA** pore. Only when presynaptic glutamate AND strong postsynaptic depolarization happen *together* is Mg²⁺ electrostatically ejected—letting **Ca²⁺** enter to switch on **CaMKII**, trafficking brand-new **AMPA** channels into the spine (**Long-Term Potentiation**).",
        links: [
          {
            label: "Trigger LTP & Apply Benzodiazepines",
            description: "Watch rapid EPSPs eject Mg²⁺ or get clamped by GABA-A enhancement",
            kind: "sandbox",
            action: { tab: "synapse-lab", epspCount: 4, ipspCount: 1, isiMs: 6, pairedPostDepol: true, drug: "none" },
          },
        ],
      },
    ],
  },
  {
    id: "neuro-ch4-sensory",
    unitId: "neuro4-sensory",
    chapterNum: 4,
    code: "Chapter 4 · Sensory Transduction & Contrast",
    title: "Photoreceptor Dark Current, Lateral Inhibition & Tonotopic Cortex Maps",
    subtitle: "Why Eyes Detect Edges Instead of Pixels & Ears Map Pitch Spatially",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Stare at a uniformly bright white wall and retinal ganglion cells barely whisper—step past a sharp dark edge and they roar at 80 Hz. Why did evolution throw away uniform brightness?",
    keyTakeaway:
      "Sensory organs compress vast physical ranges via logarithmic Weber scaling and horizontal-cell lateral inhibition (center-surround subtraction), dedicating prime cortical real estate purely to contrast and density.",
    featuredDemoId: "neuro-circuits",
    featuredDemoLabel: "Test Retinal Edge Contrast",
    labId: "neurolab-3-sensory",
    labTitle: "Lab 3: Receptive Fields & Edges",
    sections: [
      {
        id: "neuro-4-retina",
        heading: "1. Rods Hyperpolarize in Light & Ganglia Subtract Surrounds",
        body: "Counterintuitively, vertebrate rods/cones release glutamate continuously in the DARK! Photons flip 11-*cis* retinal -> *all-trans*, activating transducin/PDE to chop **cGMP**—closing Na⁺/Ca²⁺ channels and **hyperpolarizing** the photoreceptor. Downstream, horizontal cells feed **lateral inhibition** from surrounding receptors into **On-Center / Off-Surround** ganglion cells, canceling flat floodlight and amplifying crisp Mach-band edges.",
        links: [
          {
            label: "Slide Center vs Surround Illumination",
            description: "Compare focused edge spots against uniform room lighting",
            kind: "sandbox",
            action: { tab: "circuits-lab", stimulusCenter: 1.0, stimulusSurround: 0.0 },
          },
        ],
      },
      {
        id: "neuro-4-ear-s1",
        heading: "2. Cochlear Place-Coding & Somatosensory Magnification",
        body: "Inside the cochlea's **Organ of Corti**, stiff narrow base fibers vibrate to high treble (20 kHz) while floppy wide apex fibers track low bass (20 Hz)—a biological mechanical Fourier analyzer. In S1 somatosensory cortex, fingers and lips dwarf torso skin area purely by **mechanoreceptor density**.",
      },
    ],
  },
  {
    id: "neuro-ch5-circuits",
    unitId: "neuro5-circuits-sleep",
    chapterNum: 5,
    code: "Chapter 5 · Brain Circuits & Sleep",
    title: "Patient H.M., Basal Ganglia Motor Gates, Language Poles & Sleep Waves",
    subtitle: "How Focal Neurological Lesions Fractionate Mind Into Modular Subsystems",
    accent: "#f59e0b",
    readMinutes: 7,
    hook: "After surgeons removed Patient H.M.'s hippocampi in 1953, he forgot doctors within minutes—yet steadily mastered mirror-drawing a star over three days without ever remembering seeing the test!",
    keyTakeaway:
      "Lesion double dissociations reveal separate parallel memory (hippocampal episodic vs striatal procedural), motor (D1 Go vs D2 No-Go), language (Broca syntax vs Wernicke semantics), and N3/REM sleep replay circuits.",
    featuredDemoId: "neuro-circuits",
    featuredDemoLabel: "Simulate H.M. & Sleep Waves",
    labId: "neurolab-3-sensory",
    labTitle: "Lab 3 & 4: Circuits & Sleep EEG",
    sections: [
      {
        id: "neuro-5-lesions",
        heading: "1. Lesion Map: Hippocampus, Basal Ganglia & Arcuate Fasciculus",
        body: "**Medial Temporal / Hippocampus** binds rapid declarative facts before N3/REM replay into neocortex; losing it causes anterograde amnesia while sparing prefrontal working memory and **Basal Ganglia / Cerebellar** motor skills. **Substantia Nigra** dopamine boosts D1 **Direct ('Go')** and quiets D2 **Indirect ('No-Go')**—losing it creates Parkinson's rigidity. **Broca's** frontal lesions break speech grammar while **Wernicke's** temporal lesions break semantic comprehension.",
        links: [
          {
            label: "Toggle Patient H.M. & Parkinson's Lesions",
            description: "Compare healthy networks vs focal circuit breakdowns + Sleep EEG",
            kind: "sandbox",
            action: { tab: "circuits-lab", circuitId: "hippocampus_memory", lesionNode: "lesion", sleepStage: "n3_delta" },
          },
        ],
      },
      {
        id: "neuro-5-sleep",
        heading: "2. N2 Spindles, N3 Slow-Wave Replay & REM Paradoxical Atonia",
        body: "Scalp EEG steps from alert **Beta (14–30 Hz)** -> relaxed eyes-closed **Alpha (8–12 Hz)** -> light **N2 Theta** with sleep spindles/K-complexes -> deep high-amplitude **N3 Delta (0.5–4 Hz)** driving hippocampal declarative consolidation & glymphatic waste wash -> **REM**, where desynchronized Beta dreaming runs atop glycinergic spinal muscle paralysis!",
      },
    ],
  },
  {
    id: "neuro-ch6-pharm-ai",
    unitId: "neuro6-neuropharm-ai",
    chapterNum: 6,
    code: "Chapter 6 · Neuropharmacology & Silicon AI",
    title: "Dopamine RPE, SSRI/Benzo Kinetics & Why Cortex Runs on 20 Watts",
    subtitle: "Connecting Molecular Synapses to Mood, Addiction & Neuromorphic Efficiency",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "A frontier LLM training cluster draws tens of megawatts across separated HBM and compute dies; a biological brain adapts continually on ~20 watts—less than a ceiling bulb.",
    keyTakeaway:
      "Psychiatric & neurological drugs modulate synthesis (L-DOPA), receptor gain (Benzos on GABA-A), or cleft clearance (SSRIs, AChEi), while cortex learns locally via three-factor STDP + Dopamine Prediction Error rather than global backprop.",
    featuredDemoId: "neuro-ltp",
    featuredDemoLabel: "Test Neuropharmacology Agents",
    labId: "neurolab-2-synapse",
    labTitle: "Lab 2: Synapse Drug Modulators",
    sections: [
      {
        id: "neuro-6-pharm",
        heading: "1. Receptors, Reuptake Pumps & Dopamine Prediction Errors",
        body: "**SSRIs** inhibit presynaptic **SERT** pumps to increase serotonin dwell time; **AChE inhibitors** preserve ACh at neuromuscular junctions and cortical cholinergic nuclei; **L-DOPA** crosses the blood-brain barrier to replenish striatal dopamine. Crucially, phasic VTA dopamine tracks **Reward Prediction Error (`δ = R_actual − R_expected`)**—the exact temporal-difference learning signal adopted in reinforcement learning!",
      },
      {
        id: "neuro-6-ai",
        heading: "2. Sparse Spike STDP vs Global Matrix Backpropagation",
        body: "Real synapses don't wait for frozen symmetric backward weight-transpose passes. They update in place using **Spike-Timing-Dependent Plasticity (STDP)**: if presynaptic spikes lead postsynaptic spikes by ~10 ms, weights strengthen (**LTP**); reverse causal order weakens them (**LTD**), co-locating memory and compute inside every dendritic spine.",
      },
    ],
  },
];
