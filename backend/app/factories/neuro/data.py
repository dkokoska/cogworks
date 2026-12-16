"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SRS cards for Neuroscience & Brain Circuits."""

from __future__ import annotations

from typing import Any

NEURO_UNITS: list[dict[str, Any]] = [
    {
        "id": "neuro1-membrane",
        "code": "Unit 1",
        "title": "Resting Potentials, Nernst Equilibria & Goldman-Hodgkin-Katz",
        "subtitle": "Chemical Diffusion vs Electrical Pull, Na⁺/K⁺ ATPase & Hyperkalemia",
        "duration_min": 20,
        "accent": "#06b6d4",
        "description": "See why a resting neuron holds −70 mV like a loaded electrochemical battery—and why changing blood K⁺ shifts resting threshold dramatically more than Na⁺.",
        "key_concepts": ["Nernst Equilibrium E_ion", "GHK Resting −70 mV", "Na⁺/K⁺ 3-Out 2-In Pump", "Resting K⁺ Leak Channels", "Hyperkalemia Depolarization"],
    },
    {
        "id": "neuro2-action-potential",
        "code": "Unit 2",
        "title": "Hodgkin-Huxley Action Potentials, Refractory Gates & Myelin",
        "subtitle": "m/h Sodium Gates, n Potassium Rectifier, TTX Block & Saltatory Nodes",
        "duration_min": 26,
        "accent": "#38bdf8",
        "description": "Drive the live 4-variable Hodgkin-Huxley differential equations: fire all-or-none spikes, jam Nav activation with pufferfish TTX, and multiply speed 20x with myelin sheaths.",
        "key_concepts": ["All-or-None Threshold −55 mV", "Nav m-activation / h-inactivation", "Absolute Refractory Period", "TTX vs TEA Toxins", "Cable λ & Saltatory Myelin"],
    },
    {
        "id": "neuro3-synapses-ltp",
        "code": "Unit 3",
        "title": "Synaptic Integration, SNARE Exocytosis & NMDA Hebbian LTP",
        "subtitle": "EPSP/IPSP Hillock Summation, Mg²⁺ Coincidence Detector & AMPA Plasticity",
        "duration_min": 24,
        "accent": "#a855f7",
        "description": "Sum incoming excitatory glutamatergic and inhibitory GABAergic waves at the axon hillock, then unlock NMDA Mg²⁺ blocks to wire 'cells that fire together'.",
        "key_concepts": ["Ca²⁺-Triggered SNARE Fusion", "Temporal & Spatial Summation", "GABA-A Cl⁻ Inhibition", "NMDA Mg²⁺ Coincidence Gate", "CaMKII -> AMPA LTP"],
    },
    {
        "id": "neuro4-sensory",
        "code": "Unit 4",
        "title": "Sensory Transduction, Lateral Inhibition & Cortical Maps",
        "subtitle": "On-Center / Off-Surround Retinal Contrast, Weber's Law & S1 Homunculus",
        "duration_min": 20,
        "accent": "#10b981",
        "description": "Discover why the nervous system throws away uniform brightness and compresses dynamic range via edge contrast, cochlea tonotopy, and somatosensory cortical magnification.",
        "key_concepts": ["Photoreceptor Dark Hyperpolarization", "On-Center / Off-Surround", "Mach-Band Lateral Inhibition", "Tonotopic Basilar Map", "Weber ΔI/I Scaling"],
    },
    {
        "id": "neuro5-circuits-sleep",
        "code": "Unit 5",
        "title": "Brain Circuits, Classical Lesions & Sleep Consolidation",
        "subtitle": "Patient H.M., Basal Ganglia Go/No-Go, Broca-Wernicke & N3/REM Waves",
        "duration_min": 24,
        "accent": "#f59e0b",
        "description": "Map iconic patient lesions onto anatomical circuits: separate hippocampal declarative memory from cerebellar skill, trace Parkinson's dopamine gating, and inspect sleep EEGs.",
        "key_concepts": ["Hippocampal Ripples (H.M.)", "Direct vs Indirect Basal Ganglia", "Broca vs Wernicke Aphasia", "Ventral What vs Dorsal How", "N2 Spindles, N3 Delta & REM"],
    },
    {
        "id": "neuro6-neuropharm-ai",
        "code": "Unit 6",
        "title": "Neurotransmitters, Neuropharmacology & Brains vs Silicon AI",
        "subtitle": "Dopamine RPE, Serotonin, Benzos & Biological Spike-Timing vs Backprop",
        "duration_min": 20,
        "accent": "#ec4899",
        "description": "Connect molecular agonists and reuptake blockers (SSRIs, Benzos, L-DOPA) to macro behavior—and compare 20-watt spike-based credit assignment against transformer backprop.",
        "key_concepts": ["5 Major Neurotransmitters", "Agonist / Antagonist / Reuptake", "Benzodiazepine GABA Boost", "20W Brain Metabolic Budget", "Local STDP vs Global Backprop"],
    },
]

NEURO_LABS: list[dict[str, Any]] = [
    {
        "id": "neurolab-1-hh",
        "unit_id": "neuro2-action-potential",
        "title": "Lab 1 · Fire Hodgkin-Huxley Spikes, Test TTX & Induce Hyperkalemia Block",
        "difficulty": "Foundational",
        "duration_min": 11,
        "goal": "Explore threshold excitability, sodium toxin blockade, and why hyperkalemia paradoxically silences spikes.",
        "steps": [
            {"id": "neuro1-s1", "title": "Fire Clean All-or-None Action Potential", "instruction": "Open Hodgkin-Huxley Neuron Lab with 12 μA/cm² stimulus, 4 mM K⁺, and zero toxin block.", "intuition": "Rapid Nav m-gates open within ~0.3 ms (positive feedback up to +35 mV) before slower h-inactivation and n-delayed K⁺ efflux repolarize membrane voltage.", "takeaway": "The h-gate closing locks forward propagation cleanly in one direction (refractory period).", "action": {"tab": "neuron-lab", "stimUa": 12, "kOutMm": 4, "ttxBlock": 0, "teaBlock": 0, "myelinated": True}},
            {"id": "neuro1-s2", "title": "Administer Pufferfish Tetrodotoxin (TTX)", "instruction": "Slide TTX Na⁺ Block to 0.90 and re-stimulate.", "intuition": "Blocking fast voltage-gated Na⁺ pores leaves only passive leak and K⁺ outward flow—preventing the regenerative depolarizing upstroke completely!", "takeaway": "Without functional Nav channels, sensory stimuli die locally without generating spikes.", "action": {"tab": "neuron-lab", "stimUa": 15, "kOutMm": 4, "ttxBlock": 0.9, "teaBlock": 0}},
            {"id": "neuro1-s3", "title": "Trigger Hyperkalemic Depolarization Block", "instruction": "Clear TTX (0), then crank Extracellular [K⁺] to 14 mM.", "intuition": "Raising outside K⁺ moves E_K less negative, pushing resting membrane to ~−50 mV—chronically locking Nav h-inactivation gates SHUT so the axon goes silent!", "takeaway": "Resting depolarization does not make neurons permanently excitable; sustained depolarization locks h-gates shut!", "action": {"tab": "neuron-lab", "stimUa": 15, "kOutMm": 14, "ttxBlock": 0, "teaBlock": 0}},
        ],
    },
    {
        "id": "neurolab-2-synapse",
        "unit_id": "neuro3-synapses-ltp",
        "title": "Lab 2 · Trigger NMDA Hebbian LTP & Clamp With Benzodiazepine",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Watch fast temporal EPSPs cross threshold and eject NMDA's Mg²⁺ plug—then quench firing via GABA-A potentiation.",
        "steps": [
            {"id": "neuro2-s1", "title": "Demonstrate Hebbian Coincidence Detection (LTP)", "instruction": "Open Synapse & LTP Lab with 4 EPSPs, 1 IPSP, ISI = 6 ms, and Postsynaptic Pairing ON.", "intuition": "Fast glutamate bursts paired with postsynaptic depolarization expel Mg²⁺ from NMDA channels, flooding Ca²⁺ to drive CaMKII phosphorylation and AMPA receptor insertion!", "takeaway": "Neurons require BOTH presynaptic glutamate and postsynaptic depolarization to strengthen weights.", "action": {"tab": "synapse-lab", "epspCount": 4, "ipspCount": 1, "isiMs": 6, "pairedPostDepol": True, "drug": "none"}},
            {"id": "neuro2-s2", "title": "Spread Inputs Out Beyond Time Constant τ", "instruction": "Increase Inter-Stimulus Interval (ISI) to 28 ms.", "intuition": "When inputs arrive slower than the membrane RC time constant τ, prior EPSPs decay before the next arrives—failing threshold summation.", "takeaway": "Synaptic integration computes temporal coincidence, like an analog RC low-pass filter.", "action": {"tab": "synapse-lab", "epspCount": 3, "ipspCount": 0, "isiMs": 28, "pairedPostDepol": False, "drug": "none"}},
            {"id": "neuro2-s3", "title": "Apply Benzodiazepine GABA-A Clamp", "instruction": "Set ISI back to 8 ms with 3 EPSPs + 2 IPSPs and select Benzodiazepine.", "intuition": "Benzodiazepines allosterically heighten GABA-A Cl⁻ channel opening frequency—deepening hyperpolarizing IPSPs to suppress network excitability.", "takeaway": "Benzos modulate endogenous GABA rather than replacing it directly (safer ceiling than barbiturates).", "action": {"tab": "synapse-lab", "epspCount": 3, "ipspCount": 2, "isiMs": 8, "pairedPostDepol": True, "drug": "benzo"}},
        ],
    },
    {
        "id": "neurolab-3-sensory",
        "unit_id": "neuro4-sensory",
        "title": "Lab 3 · Contrast Retinal Edge Amplification & H.M. Memory Lesion",
        "difficulty": "Core",
        "duration_min": 9,
        "goal": "Verify why uniform light suppresses ganglion firing while high-contrast edges explode—and explore clinical lesions.",
        "steps": [
            {"id": "neuro3-s1", "title": "Prove Uniform Floodlight Silences Edge Cells", "instruction": "Open Sensory & Circuits Lab, set Center = 1.0 & Surround = 0.0 (Edge), then move Surround to 1.0 (Uniform Flood).", "intuition": "Horizontal-cell lateral inhibition subtracts surrounding brightness from center output—amplifying Mach-band edges while discarding redundant uniform light!", "takeaway": "Early vision computes local spatial derivatives rather than raw pixel brightness.", "action": {"tab": "circuits-lab", "stimulusCenter": 1.0, "stimulusSurround": 0.0, "circuitId": "hippocampus_memory", "lesionNode": "none"}},
            {"id": "neuro3-s2", "title": "Simulate Patient H.M. Hippocampal Lesion", "instruction": "Select Hippocampal Consolidation circuit and toggle Lesion Active.", "intuition": "Removing bilateral medial temporal lobes leaves STM (~20 s) and basal ganglia motor learning intact while blocking new episodic consolidation cleanly.", "takeaway": "Memory is physically fractionated across separate brain architectures.", "action": {"tab": "circuits-lab", "circuitId": "hippocampus_memory", "lesionNode": "lesion"}},
        ],
    },
    {
        "id": "neurolab-4-sleep",
        "unit_id": "neuro5-circuits-sleep",
        "title": "Lab 4 · Compare N2 Spindles, N3 Delta & REM Sleep Waves",
        "difficulty": "Core",
        "duration_min": 8,
        "goal": "Connect macroscopic scalp EEG rhythms to sleep architecture and synaptic memory replay.",
        "steps": [
            {"id": "neuro4-s1", "title": "Contrast N3 Deep Slow-Wave vs REM Paradoxical EEG", "instruction": "Toggle Sleep EEG stages from Awake Beta through N2 Theta, N3 Delta, and REM.", "intuition": "During N3 slow waves, cortex synchronizes in huge <2 Hz Delta oscillations for glymphatic clearance and fact replay; REM switches to fast desynchronized Beta-like dreaming under spinal muscle atonia!", "takeaway": "Slow-wave sleep stabilizes declarative facts; REM integrates emotional & procedural schema.", "action": {"tab": "circuits-lab", "sleepStage": "n3_delta"}},
            {"id": "neuro4-s2", "title": "Test Action Potentials & Neuro Quizzes", "instruction": "Complete high-yield neurobiology checks in Proving Grounds.", "intuition": "Mastery connects ion channels smoothly upward into behavior and subjective perception.", "takeaway": "Trace voltage -> synapse -> circuit -> mind.", "action": {"tab": "drills", "unitId": "neuro2-action-potential"}},
        ],
    },
]

NEURO_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "neuro-q01", "unit_id": "neuro1-membrane", "question": "Why is the resting membrane potential (~−70 mV) far closer to Potassium's E_K (~−90 mV) than Sodium's E_Na (~+60 mV)?", "options": ["Intracellular Na⁺ outnumbers K⁺ 10-to-1", "Resting plasma membranes express roughly 25× more open K⁺ leak channels than Na⁺ leak channels", "Cl⁻ pumps actively push K⁺ outward", "Myelin reverses E_Na polarity"], "correct_index": 1, "explanation": "By the Goldman-Hodgkin-Katz equation, resting voltage sits nearest whichever ion holds dominant resting membrane permeability (K⁺ leak channels)."},
    {"id": "neuro-q02", "unit_id": "neuro1-membrane", "question": "How does moderate acute hyperkalemia (raising extracellular [K⁺] from 4 mM to 12 mM) paradoxically paralyze action potentials?", "options": ["Super-hyperpolarizes rest to −115 mV", "Depolarizes resting voltage above −55 mV permanently, locking voltage-gated Na⁺ h-inactivation gates shut!", "Dissolves myelin instantaneously", "Reverses GABA into glutamate"], "correct_index": 1, "explanation": "Less steep K⁺ outward gradient depolarizes rest; prolonged depolarization closes Nav h-inactivation gates so no sodium current can trigger an upstroke."},
    {"id": "neuro-q03", "unit_id": "neuro2-action-potential", "question": "What prevents an action potential from turning backward and propagating back toward the cell body after passing down an axon?", "options": ["Reverse Cl⁻ valves inside the cytosol", "Trailing membrane stays inside the Absolute Refractory Period while voltage-gated Na⁺ h-inactivation gates remain closed", "Dendrites consume ATP too fast", "Synaptic vesicles absorb backward spikes"], "correct_index": 1, "explanation": "Behind the advancing spike wavefront, Nav h-gates remain inactivated until membrane voltage fully repolarizes, forcing unidirectional forward propagation."},
    {"id": "neuro-q04", "unit_id": "neuro2-action-potential", "question": "By cable theory (λ = √(r_m / r_i), τ = r_m c_m), how does oligodendrocyte/Schwann myelination accelerate conduction velocity so dramatically?", "options": ["Enlarges axonal ATP reserves 100x", "Increases membrane resistance (r_m up) and drops capacitance (c_m down), letting passive depolarization jump between Nodes of Ranvier", "Creates copper-like metallic conduction inside cytoplasm", "Eliminates all voltage-gated K⁺ channels permanently"], "correct_index": 1, "explanation": "Myelin insulates internodes (boosting space constant λ and slashing capacitance τ), forcing rapid saltatory jumping of regenerated spikes node-to-node."},
    {"id": "neuro-q05", "unit_id": "neuro3-synapses-ltp", "question": "Why is the postsynaptic NMDA glutamate receptor called a molecular 'Hebbian coincidence detector' for Long-Term Potentiation (LTP)?", "options": ["It responds solely to GABA plus serotonin", "Opening requires BOTH presynaptic glutamate binding AND sufficient postsynaptic depolarization to expel its Mg²⁺ channel plug, letting Ca²⁺ enter", "It creates new action potentials without Na⁺", "It functions only in glial astrocytes"], "correct_index": 1, "explanation": "Until postsynaptic depolarization electrostatically pushes Mg²⁺ out of the pore, glutamate alone cannot drive Ca²⁺ influx to activate CaMKII and insert extra AMPA receptors."},
    {"id": "neuro-q06", "unit_id": "neuro3-synapses-ltp", "question": "Which divalent cation spike inside the axon terminal directly triggers synaptotagmin/SNARE vesicle fusion to release neurotransmitter?", "options": ["Mg²⁺ efflux", "Voltage-gated Ca²⁺ influx through P/Q & N-type calcium channels", "Fe²⁺ transport", "Extracellular K⁺ surge"], "correct_index": 1, "explanation": "When the AP hits the presynaptic bouton, depolarization opens voltage-gated Ca²⁺ channels; Ca²⁺ binding synaptotagmin snaps v-SNARE/t-SNARE complexes to fuse vesicles."},
    {"id": "neuro-q07", "unit_id": "neuro4-sensory", "question": "What happens to a vertebrate rod/cone photoreceptor's membrane potential the instant a photon isomerizes 11-cis retinal into all-trans retinal?", "options": ["It depolarizes strongly and fires Na⁺ spikes", "PDE activates -> cGMP drops -> cyclic-nucleotide Na⁺/Ca²⁺ channels close -> the photoreceptor HYPERPOLARIZES, cutting dark glutamate release!", "It sheds its outer segment cilia", "It releases histamine into vitreous humor"], "correct_index": 1, "explanation": "Counterintuitively, photoreceptors stay depolarized in the dark ('dark current') and hyperpolarize proportionally when light hits them."},
    {"id": "neuro-q08", "unit_id": "neuro4-sensory", "question": "Why does an On-Center / Off-Surround retinal ganglion cell fire FAR MORE vigorously at a black-white edge than under uniform bright room lighting?", "options": ["Horizontal cells execute lateral inhibition, canceling uniform center+surround illumination while sharpening contrast edges", "Bipolar cells turn off completely at edges", "Saccades invert optic nerves", "Rods work only in red light"], "correct_index": 0, "explanation": "Center-surround subtraction discards uniform DC illumination and maximizes signal at visual luminance transitions (Mach bands)."},
    {"id": "neuro-q09", "unit_id": "neuro5-circuits-sleep", "question": "After bilateral hippocampal resection (Patient H.M.), which form of learning STILL improved smoothly across days despite zero memory of prior sessions?", "options": ["Memorizing new world capitals", "Mirror-star tracing (procedural/striatal-cerebellar motor memory!)", "Recalling yesterday's visitors", "Recognizing brand-new celebrity faces"], "correct_index": 1, "explanation": "Procedural/implicit motor skills rely on basal ganglia & cerebellum, operating independently of hippocampal declarative consolidation."},
    {"id": "neuro-q10", "unit_id": "neuro5-circuits-sleep", "question": "Contrast the classic neurological aphasia profiles resulting from Broca's area (inferior frontal) vs Wernicke's area (posterior superior temporal) lesions:", "options": ["Both produce identical mutism", "Broca's: halting, non-fluent telegraphic output with intact comprehension; Wernicke's: fluent melodic speech emptied of sensible meaning + poor comprehension", "Broca's impairs vision while Wernicke's impairs hearing", "Wernicke's patients are always completely mute"], "correct_index": 1, "explanation": "Broca coordinates motor grammar syntax; Wernicke links auditory word forms to semantic meaning."},
    {"id": "neuro-q11", "unit_id": "neuro6-neuropharm-ai", "question": "How do Benzodiazepines (e.g., diazepam) reduce cortical hyperexcitability without mimicking barbiturate overdose lethality as steeply?", "options": ["They open Cl⁻ channels forcefully even without GABA present", "They act as positive allosteric modulators on GABA-A receptors, increasing Cl⁻ channel opening FREQUENCY ONLY when endogenous GABA binds", "They destroy NMDA receptors", "They accelerate glutamate reuptake 100x"], "correct_index": 1, "explanation": "Because benzos enhance natural GABA bursts rather than forcing open empty channels, their ceiling stays tied to synaptic GABA presence."},
    {"id": "neuro-q12", "unit_id": "neuro6-neuropharm-ai", "question": "In biological cortical plasticity vs deep neural networks, why can't synapses directly execute standard machine-learning Backpropagation?", "options": ["Brains store floating-point 16-bit tensors", "Biological synapses show no symmetrical backward 'weight-transport' wiring or frozen forward pass; they adjust locally via Hebbian/STDP rules + global neuromodulators (e.g. Dopamine RPE)", "Real axons travel backwards at c", "Biological neurons lack nonlinear thresholds"], "correct_index": 1, "explanation": "Real neurons rely on local pre/post spike timing (STDP) gated by three-factor neuromodulatory signals (~20 W total) rather than exact matrix-transpose gradient chains."},
]

NEURO_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "neuro-rub-1", "unit_id": "neuro2-action-potential", "topic": "Voltage-Gated m, h, n Choreography & Unidirectional Propagation", "prompt": "Trace the ionic conductances (m, h, n gates) through depolarization, overshoot, repolarization, afterhyperpolarization, and explain why action potentials never bounce backward.", "rubric_criteria": ["Threshold (~−55 mV) triggers fast Nav m-gate positive feedback rushing toward E_Na", "Slightly slower Nav h-inactivation shuts Na⁺ off as slow delayed-rectifier Kv n-gates open toward E_K (hyperpolarization)", "Trailing axonal segment stays in absolute refractory (inactivated h-gates) guaranteeing strictly one-way forward travel"], "model_answer": "Crossing threshold (−55 mV) rapidly opens voltage-gated Na⁺ activation (m) gates, driving an explosive Na⁺ influx up toward +35 mV. Around peak voltage, slower time-dependent h-gates plug the Na⁺ pore while delayed-rectifier K⁺ (n) gates open fully, driving K⁺ out past rest toward E_K (−85 mV afterhyperpolarization). Because immediately trailing membrane sits in its absolute refractory period with h-gates still locked closed, the spike can only ignite unidirectionally ahead."},
    {"id": "neuro-rub-2", "unit_id": "neuro3-synapses-ltp", "topic": "Hebbian LTP & NMDA Mg²⁺ Coincidence Mechanism", "prompt": "Explain step-by-step how 'neurons that fire together wire together' works physically at a glutamatergic dendritic spine using AMPA and NMDA receptors.", "rubric_criteria": ["Presynaptic glutamate opens AMPA Na⁺ channels to depolarize the dendritic spine", "NMDA pore requires BOTH glutamate AND spine depolarization to expel its extracellular Mg²⁺ block", "Unblocked NMDA lets Ca²⁺ enter -> activates CaMKII -> phosphorylates/inserts extra AMPA receptors (LTP)"], "model_answer": "Normal low-frequency glutamate opens AMPA receptors (Na⁺ influx) while NMDA pores stay plugged by extracellular Mg²⁺. When strong/paired presynaptic bursts coincide with postsynaptic depolarization, electrostatic repulsion ejects the Mg²⁺ blocker, letting Ca²⁺ pour through NMDA into the spine. Ca²⁺ binds calmodulin/CaMKII, trafficking extra AMPA receptors into the postsynaptic density so future spikes evoke bigger EPSPs (LTP)."},
    {"id": "neuro-rub-3", "unit_id": "neuro5-circuits-sleep", "topic": "Memory System Fractionation (H.M.) vs Sleep Consolidation", "prompt": "Why did Patient H.M. forget meeting doctors 10 minutes earlier yet get steadily better at mirror-drawing stars over 3 days—and how do N3 and REM sleep organize healthy consolidation?", "rubric_criteria": ["Medial temporal/hippocampal loss eliminates consolidation of new declarative/episodic facts into neocortex", "Working memory (~seconds, PFC) and procedural motor skill learning (basal ganglia/cerebellum) remain spared", "Healthy N3 slow-wave ripples replay episodic traces to cortex while REM consolidates emotional/procedural integration"], "model_answer": "H.M.'s bilateral hippocampal removal severed the rapid episodic binder needed to replay new declarative facts into stable neocortex, causing severe anterograde amnesia. Yet immediate prefrontal working memory (~seconds) and implicit basal-ganglia/cerebellar motor tracks remained intact, allowing smooth mirror-tracing gains. In healthy brains, N3 slow-wave delta/ripple bursts transfer declarative memory while REM stabilizes emotional salience & procedural schema."},
    {"id": "neuro-rub-4", "unit_id": "neuro6-neuropharm-ai", "topic": "Biological Brains (~20W) vs Transformer Backpropagation", "prompt": "Compare how a biological cortex (~86B neurons running on ~20 Watts) learns from experience versus how an LLM learns via backpropagation on megawatt GPU clusters.", "rubric_criteria": ["Biological signaling uses sparse asynchronous all-or-none spikes (~few Hz average), slashing metabolic ATP cost", "Credit assignment relies on local pre/post STDP + global three-factor neuromodulators (Dopamine RPE) instead of exact non-local weight-transpose backprop", "Structural connectivity & memory co-locate inside the same dendritic spine rather than separate HBM/ALU von Neumann buses"], "model_answer": "The human brain computes on ~20 watts because cortical neurons fire sparse digital spikes (~1–5 Hz average) and merge compute directly with analog synaptic memory inside 3D dendritic arbors—eliminating von Neumann data-movement heat. Unlike transformer backpropagation requiring symmetric backward pass error transport across exact layers, cortical learning runs locally via STDP coincidence gated by global dopamine reward-prediction errors and sleep replay."},
]

NEURO_SRS_CARDS: list[dict[str, str]] = [
    {"id": "neuro-srs-01", "unit_id": "neuro1-membrane", "topic": "Nernst Equilibrium Formula", "difficulty": "easy", "card_type": "Formula", "front": "State the 37°C Nernst equilibrium potential formula and typical neuronal values for E_K and E_Na.", "back": "E_ion = (61.5 mV / z) log10([out]/[in]). E_K ≈ −90 mV (K⁺ high inside); E_Na ≈ +60 mV (Na⁺ high outside).", "hint": "61.5 / z * log10(out/in)", "formula_or_smiles": "E = (61.5/z) log10([out]/[in])"},
    {"id": "neuro-srs-02", "unit_id": "neuro1-membrane", "topic": "Na+/K+ ATPase Stoichiometry", "difficulty": "easy", "card_type": "Recall", "front": "Exact ion count, directions, and electrogenic role of the Na⁺/K⁺-ATPase pump per ATP molecule?", "back": "Pumps 3 Na⁺ OUT and 2 K⁺ IN per ATP hydrolyzed—actively maintaining steep chemical gradients and adding ~−4 mV direct electrogenic negativity.", "hint": "3-2-1 Nokia (3 Na out, 2 K in, 1 ATP)", "formula_or_smiles": "3 Na⁺ Out : 2 K⁺ In / ATP"},
    {"id": "neuro-srs-03", "unit_id": "neuro1-membrane", "topic": "GHK Resting Permeability", "difficulty": "medium", "card_type": "Concept", "front": "Why does extracellular [K⁺] change shift resting membrane potential dramatically while [Na⁺] changes barely move rest?", "back": "Goldman-Hodgkin-Katz weights each ion by membrane permeability (P_K : P_Na ≈ 25 : 1 at rest), anchoring resting voltage tightly to K⁺.", "hint": "Resting leak channels = K⁺", "formula_or_smiles": "V_rest ≈ −70 mV (K⁺ dominated)"},
    {"id": "neuro-srs-04", "unit_id": "neuro1-membrane", "topic": "Hyperkalemia Paralysis Paradox", "difficulty": "medium", "card_type": "Clinical", "front": "Why does severe hyperkalemia (high blood K⁺) cause cardiac/skeletal paralysis instead of hyper-spiking?", "back": "Sustained resting depolarization (~−50 mV) locks voltage-gated Na⁺ h-inactivation gates shut, blocking new action potentials ('depolarization block').", "hint": "h-gates close under chronic depol", "formula_or_smiles": "↑[K⁺]out -> Chronic Depol -> h-Block"},
    {"id": "neuro-srs-05", "unit_id": "neuro2-action-potential", "topic": "Hodgkin-Huxley Gate Roles", "difficulty": "medium", "card_type": "Concept", "front": "Match the three Hodgkin-Huxley gating variables (m, h, n) to their channels and speed.", "back": "m: fast Nav activation (opens on depol); h: slower Nav inactivation (plugs pore ~1 ms later); n: slow delayed-rectifier Kv activation (repolarizes membrane).", "hint": "Na needs m open AND h open", "formula_or_smiles": "g_Na ∝ m³h  |  g_K ∝ n⁴"},
    {"id": "neuro-srs-06", "unit_id": "neuro2-action-potential", "topic": "Absolute vs Relative Refractory", "difficulty": "easy", "card_type": "Distinction", "front": "Distinguish the molecular causes of the Absolute vs Relative Refractory Periods.", "back": "Absolute: Nav h-inactivation gates locked shut -> NO stimulus can fire a spike (ensures one-way travel). Relative: h-gates reset, but lingering open Kv n-gates hyperpolarize voltage -> needs STRONGER stimulus.", "hint": "h-closed vs K⁺ overshoot", "formula_or_smiles": "Abs = Nav Locked | Rel = Hyperpol"},
    {"id": "neuro-srs-07", "unit_id": "neuro2-action-potential", "topic": "TTX vs TEA Toxins", "difficulty": "easy", "card_type": "Pharmacology", "front": "How do Pufferfish Tetrodotoxin (TTX) and Tetraethylammonium (TEA) dissect an action potential?", "back": "TTX clogs voltage-gated Na⁺ channels (kills depolarizing upstroke cleanly). TEA clogs voltage-gated K⁺ channels (prolongs plateau repolarization).", "hint": "TTX stops Na⁺ up; TEA delays K⁺ down", "formula_or_smiles": "TTX -> No Upstroke | TEA -> Long Peak"},
    {"id": "neuro-srs-08", "unit_id": "neuro2-action-potential", "topic": "Saltatory Conduction Biophysics", "difficulty": "medium", "card_type": "Physics", "front": "State how myelin changes membrane capacitance (c_m), resistance (r_m), space constant λ, and conduction velocity.", "back": "Myelin raises r_m (~100×) and drops c_m (~50×) -> boosts space constant λ so passive charge races between unmyelinated Nodes of Ranvier (saltatory jumping at 60–120 m/s!).", "hint": "Less charge wasted charging wall", "formula_or_smiles": "λ = √(r_m / r_i),  v_myel ∝ d"},
    {"id": "neuro-srs-09", "unit_id": "neuro3-synapses-ltp", "topic": "Presynaptic Ca²⁺ Exocytosis", "difficulty": "easy", "card_type": "Recall", "front": "What links an arriving terminal action potential to vesicular neurotransmitter release within <0.5 ms?", "back": "Depolarization opens presynaptic voltage-gated Ca²⁺ channels; Ca²⁺ binds synaptotagmin to trigger v-/t-SNARE membrane fusion.", "hint": "Zero Ca²⁺ = zero synaptic transmission", "formula_or_smiles": "AP -> VGCC Ca²⁺ -> SNARE Release"},
    {"id": "neuro-srs-10", "unit_id": "neuro3-synapses-ltp", "topic": "AMPA vs NMDA Glutamate", "difficulty": "medium", "card_type": "Concept", "front": "Contrast AMPA vs NMDA ionotropic glutamate receptors in excitatory transmission and memory formation.", "back": "AMPA: fast Na⁺ pore driving ordinary EPSP depolarization. NMDA: coincidence detector requiring BOTH glutamate AND postsynaptic depolarization to eject Mg²⁺ so Ca²⁺ drives LTP!", "hint": "AMPA depolarizes -> clears NMDA Mg²⁺", "formula_or_smiles": "Glutamate + Depol -> Clear Mg²⁺ -> Ca²⁺"},
    {"id": "neuro-srs-11", "unit_id": "neuro3-synapses-ltp", "topic": "GABA-A vs Glycine Cl⁻ Brake", "difficulty": "easy", "card_type": "Recall", "front": "How do fast inhibitory GABA-A (brain) and Glycine (spinal cord) receptors suppress postsynaptic firing?", "back": "They open ligand-gated Cl⁻ channels (E_Cl ≈ −75 mV), clamping/hyperpolarizing the axon hillock away from −55 mV threshold (shunting inhibition).", "hint": "Cl⁻ influx = IPSP", "formula_or_smiles": "GABA-A / Gly -> Cl⁻ In -> IPSP"},
    {"id": "neuro-srs-12", "unit_id": "neuro3-synapses-ltp", "topic": "Spatial vs Temporal Summation", "difficulty": "easy", "card_type": "Distinction", "front": "Contrast temporal vs spatial summation of subthreshold EPSPs at the axon hillock.", "back": "Temporal: rapid repeated spikes at ONE synapse overlap within τ = RC. Spatial: simultaneous spikes from MULTIPLE distinct dendrites add algebraically at the hillock.", "hint": "Rate in time vs Sum across space", "formula_or_smiles": "Σ(EPSPs + IPSPs) >= −55 mV"},
    {"id": "neuro-srs-13", "unit_id": "neuro4-sensory", "topic": "Phototransduction Paradox", "difficulty": "medium", "card_type": "Sensory", "front": "Do retinal rods and cones depolarize or hyperpolarize when struck by light, and why?", "back": "HYPERPOLARIZE! Light converts 11-cis -> all-trans retinal, activating transducin/PDE to hydrolyze cGMP -> closing dark-open Na⁺/Ca²⁺ channels -> cutting dark glutamate release.", "hint": "Light shuts the dark Na⁺ leak off", "formula_or_smiles": "Light -> ↑PDE -> ↓cGMP -> Hyperpol"},
    {"id": "neuro-srs-14", "unit_id": "neuro4-sensory", "topic": "On-Center Lateral Inhibition", "difficulty": "medium", "card_type": "Sensory", "front": "Why do On-Center / Off-Surround retinal ganglion cells sharpen object contours cleanly (Mach bands)?", "back": "Horizontal cells feed lateral inhibition from illuminated surround receptors onto center synapses, canceling uniform background illumination and amplifying luminance edges.", "hint": "Edges pop; flat light subtracts", "formula_or_smiles": "Rate ∝ Center − Surround"},
    {"id": "neuro-srs-15", "unit_id": "neuro4-sensory", "topic": "Cochlear Tonotopy", "difficulty": "easy", "card_type": "Sensory", "front": "How does the basilar membrane mechanically separate high-pitched (20 kHz) vs low-pitched (20 Hz) sound frequencies?", "back": "Stiff narrow BASE near the oval window resonates with HIGH frequencies; wide floppy APEX far inside resonates with LOW frequencies.", "hint": "Base = High treble; Apex = Low bass", "formula_or_smiles": "Stiff Base (High f) -> Floppy Apex (Low f)"},
    {"id": "neuro-srs-16", "unit_id": "neuro4-sensory", "topic": "Somatosensory Homunculus", "difficulty": "easy", "card_type": "Neuroanatomy", "front": "Why do fingertips and lips occupy huge cortical area in primary somatosensory cortex (S1) relative to the torso?", "back": "Cortical magnification tracks mechanoreceptor density (two-point discrimination), not raw skin surface area.", "hint": "Resolution drives cortex space", "formula_or_smiles": "Cortical Area ∝ Receptor Density"},
    {"id": "neuro-srs-17", "unit_id": "neuro5-circuits-sleep", "topic": "Patient H.M. Dissociation", "difficulty": "easy", "card_type": "Clinical", "front": "What double dissociation did Patient H.M.'s hippocampal surgery prove about human memory architecture?", "back": "Hippocampus is essential for consolidating new declarative/episodic memory, whereas prefrontal working memory (~seconds) and striatal/cerebellar procedural skills run independently!", "hint": "Facts lost; mirror skill gained", "formula_or_smiles": "Hippocampus = Episodic | Striatum = Skill"},
    {"id": "neuro-srs-18", "unit_id": "neuro5-circuits-sleep", "topic": "Basal Ganglia Go vs No-Go", "difficulty": "medium", "card_type": "Circuits", "front": "How does Substantia Nigra dopamine tilt the Basal Ganglia toward initiating voluntary movement?", "back": "Dopamine EXCITES D1 Direct ('Go') pathway and INHIBITS D2 Indirect ('No-Go') brake, disinhibiting thalamus -> motor cortex; dopamine loss causes Parkinsonian bradykinesia.", "hint": "D1 Go + / D2 Brake −", "formula_or_smiles": "DA -> ↑D1 Go, ↓D2 No-Go"},
    {"id": "neuro-srs-19", "unit_id": "neuro5-circuits-sleep", "topic": "Broca vs Wernicke Aphasia", "difficulty": "easy", "card_type": "Clinical", "front": "Compare speech fluency and comprehension in Broca's vs Wernicke's aphasia.", "back": "Broca (frontal): non-fluent, effortful broken grammar, intact comprehension. Wernicke (temporal): fluent normal cadence, meaningless 'word salad', poor comprehension.", "hint": "Broca = Broken output; Wernicke = Word salad", "formula_or_smiles": "Broca (BA44/45) vs Wernicke (BA22)"},
    {"id": "neuro-srs-20", "unit_id": "neuro5-circuits-sleep", "topic": "Sleep N3 vs REM Roles", "difficulty": "medium", "card_type": "Sleep", "front": "Contrast brain rhythms, autonomic paralysis, and memory jobs across N3 Delta slow-wave vs REM sleep.", "back": "N3 (high-amplitude 1–3 Hz Delta): hippocampal-cortical declarative replay + GH + glymphatic clearance. REM (desynchronized Beta-like EEG + glycinergic spinal atonia): dreaming & procedural/emotional synthesis.", "hint": "N3 = Deep slow declarative; REM = Paralyzed dream", "formula_or_smiles": "N3 Delta (Facts) | REM Beta+Atonia (Dreams)"},
    {"id": "neuro-srs-21", "unit_id": "neuro6-neuropharm-ai", "topic": "Big-5 Neurotransmitters", "difficulty": "easy", "card_type": "Pharmacology", "front": "Summarize core CNS/PNS roles of Glutamate, GABA, Acetylcholine, Dopamine, and Serotonin.", "back": "Glu: primary CNS fast excitation | GABA: primary CNS inhibition | ACh: NMJ muscle + cortex attention | DA: reward prediction error & basal ganglia motor | 5-HT: mood/arousal modulation.", "hint": "Glu (+) vs GABA (−) carry 90% traffic", "formula_or_smiles": "Glu/GABA = Fast | ACh/DA/5HT = Modulators"},
    {"id": "neuro-srs-22", "unit_id": "neuro6-neuropharm-ai", "topic": "Dopamine Reward Prediction Error", "difficulty": "medium", "card_type": "Computational", "front": "Does phasic VTA dopamine encode raw pleasure OR Reward Prediction Error (RPE)?", "back": "Reward Prediction Error: δ = Actual Reward − Expected Reward! Spikes on unexpected surprise, stays flat on fully predicted reward, and dips below baseline if expected reward fails.", "hint": "TD-learning δ error signal", "formula_or_smiles": "δ = R_actual − R_expected"},
    {"id": "neuro-srs-23", "unit_id": "neuro6-neuropharm-ai", "topic": "SSRI & AChE Mechanisms", "difficulty": "easy", "card_type": "Pharmacology", "front": "Contrast how SSRIs and Acetylcholinesterase (AChE) inhibitors both amplify synaptic signaling differently.", "back": "SSRIs block presynaptic SERT reuptake pumps so serotonin stays longer in the cleft; AChE inhibitors stop enzymatic ACh cleavage in the cleft (boosting NMJ & cortical ACh).", "hint": "Pump block vs Enzyme block", "formula_or_smiles": "SSRI = Pump Block | AChEi = Esterase Block"},
    {"id": "neuro-srs-24", "unit_id": "neuro6-neuropharm-ai", "topic": "Spike STDP vs Backprop", "difficulty": "medium", "card_type": "Computational", "front": "State the millisecond causality rule of Spike-Timing-Dependent Plasticity (STDP).", "back": "Pre fires JUST BEFORE Post (causal +10 ms) -> LTP strengthens synapse; Post fires BEFORE Pre (−10 ms, acausal) -> LTD weakens synapse!", "hint": "Causal order builds weight", "formula_or_smiles": "Pre→Post (+Δw) | Post→Pre (−Δw)"},
]

NEURO_TRANSMITTERS: list[dict[str, str]] = [
    {"name": "Glutamate", "family": "Amino Acid (Fast Excitatory)", "receptors": "AMPA, Kainate, NMDA (ionotropic); mGluR", "clearance": "EAAT glial reuptake -> Glutamine cycle", "role": "Primary rapid cortical excitation (~80% cortex synapses) & NMDA Hebbian LTP memory gate."},
    {"name": "GABA", "family": "Amino Acid (Fast Inhibitory)", "receptors": "GABA-A (Cl⁻ pore), GABA-B (K⁺/Ca²⁺ GPCR)", "clearance": "GAT1/3 reuptake -> GABA transaminase", "role": "Primary cortical inhibition; benzodiazepines & alcohol amplify GABA-A Cl⁻ clamping."},
    {"name": "Acetylcholine (ACh)", "family": "Small Ester", "receptors": "Nicotinic (NMJ Na⁺/K⁺), Muscarinic (GPCR)", "clearance": "Rapid synaptic AChE hydrolysis", "role": "All skeletal muscle NMJ contraction, autonomic ganglia, parasympathetic rest & REM/attention."},
    {"name": "Dopamine (DA)", "family": "Catecholamine", "receptors": "D1-like (Gs ↑cAMP) & D2-like (Gi ↓cAMP)", "clearance": "DAT reuptake + COMT/MAO breakdown", "role": "Nigrostriatal Go/No-Go motor initiation (Parkinson's) & VTA mesolimbic Reward Prediction Error."},
    {"name": "Serotonin (5-HT)", "family": "Indolamine", "receptors": "5-HT₁..₇ (mostly GPCR; 5-HT₃ ionotropic)", "clearance": "SERT reuptake (SSRI target) + MAO", "role": "Raphe nuclei mood stability, circadian/sleep architecture & appetite regulation."},
    {"name": "Norepinephrine (NE)", "family": "Catecholamine", "receptors": "α1 (Gq), α2 (Gi), β1/β2 (Gs)", "clearance": "NET reuptake + MAO/COMT", "role": "Locus coeruleus vigilance/arousal gain & postganglionic sympathetic fight-or-flight tone."},
]

NEURO_CASE_STUDIES: list[dict[str, str]] = [
    {"patient": "Patient H.M. (Henry Molaison, 1953)", "lesion": "Bilateral medial temporal lobe / hippocampus", "insight": "Destroyed consolidation of new declarative facts while sparing immediate working memory and multi-day striatal/cerebellar motor skills."},
    {"patient": "Phineas Gage (1848)", "lesion": "Left ventromedial / orbitofrontal cortex", "insight": "Preserved sensory-motor IQ & speech while destroying social emotion regulation, impulse control & future value planning."},
    {"patient": "Broca's 'Tan' (Louis Leborgne, 1861)", "lesion": "Left inferior frontal gyrus (Broca's Area)", "insight": "Proved cortical localization of language syntax: patient understood instructions cleanly yet could utter only single syllables."},
    {"patient": "Sperry–Gazzaniga Split-Brain", "lesion": "Severed Corpus Callosum", "insight": "Revealed left-hemisphere verbal interpreter confabulation vs independent right-hemisphere visuospatial perception."},
    {"patient": "Blindsight (V1 Damage)", "lesion": "Primary Visual Cortex (V1) unilateral", "insight": "Patients report complete conscious blindness in one hemifield yet reach/dodge moving objects above chance via superior colliculus subcortical paths!"},
]

NEURO_THINKERS: list[dict[str, str]] = [
    {"id": "cajal", "name": "Santiago Ramón y Cajal", "era": "1852–1934", "tradition": "Neuron Doctrine", "core_idea": "Used Golgi silver stains to prove the brain consists of discrete individual neurons across synaptic gaps, not one fused syncytium."},
    {"id": "hodgkin_huxley", "name": "Alan Hodgkin & Andrew Huxley", "era": "1952 Nobel", "tradition": "Biophysical Electrophysiology", "core_idea": "Voltage-clamped giant squid axons to derive the 4 coupled ODEs describing every action potential spike."},
    {"id": "hebb", "name": "Donald Hebb", "era": "1904–1985", "tradition": "Synaptic Cell Assemblies", "core_idea": "Predicted coincidence synaptic strengthening ('cells that fire together wire together') decades before NMDA receptors were isolated."},
    {"id": "kandel", "name": "Eric Kandel", "era": "1929–present", "tradition": "Molecular Memory", "core_idea": "Traced habituation and sensitization inside Aplysia straight down to cAMP/PKA/CREB synaptic protein growth."},
    {"id": "hubel_wiesel", "name": "David Hubel & Torsten Wiesel", "era": "1981 Nobel", "tradition": "Visual Cortex Columns", "core_idea": "Discovered orientation-selective V1 columns and critical-period ocular dominance plasticity."},
    {"id": "milner", "name": "Brenda Milner", "era": "1918–present", "tradition": "Memory Architecture", "core_idea": "Studied Patient H.M. systematically to establish separate declarative vs procedural memory systems."},
]

NEURO_GLOSSARY: list[dict[str, str]] = [
    {"term": "Nernst Potential", "category": "Electrophysiology", "intuition": "Exact voltage (61.5/z log10([out]/[in])) where electrical pull balances concentration diffusion cleanly for one ion."},
    {"term": "Action Potential", "category": "Excitability", "intuition": "Self-propagating all-or-none ~100 mV regenerative spike driven by fast Na⁺ m-gates and reset by Na⁺ h-closure + K⁺ n-opening."},
    {"term": "Hodgkin-Huxley", "category": "Biophysics", "intuition": "Landmark 4-variable differential model linking membrane capacitance and time/voltage-gated Na⁺/K⁺ conductances."},
    {"term": "Saltatory Conduction", "category": "Cable Theory", "intuition": "Action potentials leaping rapidly node-to-node between myelin sheaths where membrane capacitance is tiny."},
    {"term": "Myelin Sheath", "category": "Neuroanatomy", "intuition": "Lipid-rich glial wrapping (oligodendrocytes in CNS, Schwann in PNS) boosting space constant λ and conduction speed 20x+."},
    {"term": "Long-Term Potentiation", "category": "Synaptic Plasticity", "intuition": "Persistent strengthening of synaptic efficacy after coincident pre/post firing unlocks NMDA Ca²⁺ influx to insert AMPA receptors."},
    {"term": "Lateral Inhibition", "category": "Sensory Coding", "intuition": "Neighboring inhibitory interneurons suppress flat background illumination to razor-sharpen edges and spatial contrast."},
    {"term": "Direct / Indirect Pathway", "category": "Motor Circuits", "intuition": "Dopamine-tuned basal ganglia Go vs Brake competition gating voluntary cortical actions."},
    {"term": "Broca vs Wernicke", "category": "Language", "intuition": "Frontal syntax articulation engine vs posterior temporal semantic comprehension hub connected by the arcuate fasciculus."},
    {"term": "Spike-Timing Plasticity (STDP)", "category": "Computational Neuro", "intuition": "Causal millisecond learning rule: pre-before-post strengthens connections; post-before-pre weakens them."},
]

NEURO_LIBRARY: list[dict[str, str]] = [
    {"title": "Principles of Neural Science", "author": "Eric R. Kandel, John D. Koester, Sarah H. Mack & Steven A. Siegelbaum", "category": "Comprehensive Bible", "why": "The definitive deep survey bridging membrane ion channels, vision/motor circuits, memory molecules & consciousness."},
    {"title": "Neuroscience", "author": "Dale Purves et al.", "category": "Core Undergraduate", "why": "Crystal-clear illustrations of Hodgkin-Huxley kinetics, center-surround vision, and clinical lesion syndromes."},
    {"title": "Neuroscience: Exploring the Brain", "author": "Mark F. Bear, Barry W. Connors & Michael A. Paradiso", "category": "Intuition Builder", "why": "Energetic, curiosity-driven tour from resting ion batteries straight into neurotransmitters and psychiatric pharmacology."},
    {"title": "Theoretical Neuroscience", "author": "Peter Dayan & L.F. Abbott", "category": "Computational & Math", "why": "Derives Hodgkin-Huxley, cable equations, neural decoding, STDP, and dopamine TD-learning cleanly from math."},
    {"title": "The Man Who Mistook His Wife for a Hat", "author": "Oliver Sacks", "category": "Clinical Case Studies", "why": "Unforgettable real-world neurological dissociation stories revealing how localized brain networks construct everyday perception."},
]


def get_full_neuro_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "neuro",
        "title": "Neuroscience & Brain Circuits",
        "subtitle": "Nernst Batteries, Hodgkin-Huxley Spikes, NMDA LTP, Sensory Edges & Cognitive Circuits",
        "units": NEURO_UNITS,
        "labs": NEURO_LABS,
        "quiz_questions": NEURO_QUIZ_QUESTIONS,
        "rubric_challenges": NEURO_RUBRIC_CHALLENGES,
        "srs_cards": NEURO_SRS_CARDS,
        "glossary": NEURO_GLOSSARY,
        "neurotransmitters": NEURO_TRANSMITTERS,
        "case_studies": NEURO_CASE_STUDIES,
        "thinkers": NEURO_THINKERS,
        "library": NEURO_LIBRARY,
    }
