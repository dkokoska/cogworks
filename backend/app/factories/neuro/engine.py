"""Deterministic biophysical engines for Neuroscience & Brain Circuits:
1. Nernst / GHK Equilibrium, 4-Variable Hodgkin-Huxley Action Potential RK4 & Myelinated Cable Speed
2. Postsynaptic EPSP/IPSP Summation, NMDA Coincidence LTP & Neuropharmacology
3. Retinal On-Center Lateral Inhibition, Brain Lesion Circuits & Sleep EEG Waveforms
"""

from __future__ import annotations

import math
from typing import Any


def _safe_expm1_ratio(num: float, denom_shift: float, scale: float) -> float:
    """Compute num / (exp(denom_shift / scale) - 1) smoothly avoiding 0/0 singularities."""
    x = denom_shift / scale
    if abs(x) < 1e-4:
        return num * scale / denom_shift if abs(denom_shift) > 1e-8 else scale
    x_clamped = max(-40.0, min(40.0, x))
    return num / (math.exp(x_clamped) - 1.0)


def _hh_rates(v: float) -> tuple[float, float, float, float, float, float]:
    """Classical Hodgkin-Huxley 1952 gating kinetics shifted to physiological resting frame (-65 mV rest)."""
    # Relative depolarization u = V - V_rest_hh where V_rest_hh = -65.0 mV
    u = max(-60.0, min(140.0, v + 65.0))
    # alpha_m = 0.1*(25 - u) / (exp((25 - u)/10) - 1)
    am = _safe_expm1_ratio(0.1 * (25.0 - u), 25.0 - u, 10.0) if abs(25.0 - u) > 1e-4 else 1.0
    bm = 4.0 * math.exp(max(-40.0, min(40.0, -u / 18.0)))
    ah = 0.07 * math.exp(max(-40.0, min(40.0, -u / 20.0)))
    bh = 1.0 / (math.exp(max(-40.0, min(40.0, (30.0 - u) / 10.0))) + 1.0)
    an = _safe_expm1_ratio(0.01 * (10.0 - u), 10.0 - u, 10.0) if abs(10.0 - u) > 1e-4 else 0.1
    bn = 0.125 * math.exp(max(-40.0, min(40.0, -u / 80.0)))
    return am, bm, ah, bh, an, bn


def analyze_hodgkin_huxley(
    stim_ua_cm2: float = 12.0,
    pulse_ms: float = 2.0,
    extracellular_k_mm: float = 4.0,
    ttx_block: float = 0.0,
    tea_block: float = 0.0,
    myelinated: bool = True,
    axon_diameter_um: float = 10.0,
) -> dict[str, Any]:
    """Integrate the 4-ODE Hodgkin-Huxley model via RK4 + compute Nernst/GHK & cable conduction."""
    i_stim_amp = max(0.0, min(40.0, float(stim_ua_cm2)))
    p_ms = max(0.5, min(20.0, float(pulse_ms)))
    k_out = max(1.5, min(20.0, float(extracellular_k_mm)))
    ttx = max(0.0, min(1.0, float(ttx_block)))
    tea = max(0.0, min(1.0, float(tea_block)))
    diam = max(1.0, min(20.0, float(axon_diameter_um)))
    is_myel = bool(myelinated)

    # Nernst equilibrium potentials at 37°C (61.5 mV factor)
    k_in = 140.0
    na_out = 145.0
    na_in = 12.0
    e_k = 61.5 * math.log10(k_out / k_in)  # ~ -94.9 mV at 4 mM; shifts depolarized in hyperkalemia!
    e_na = 61.5 * math.log10(na_out / na_in)  # ~ +66.6 mV

    # Goldman-Hodgkin-Katz resting membrane potential (P_K : P_Na : P_Cl = 1 : 0.04 : 0.45)
    cl_in = 10.0
    cl_out = 110.0
    ghk_num = 1.0 * k_out + 0.04 * na_out + 0.45 * cl_in
    ghk_den = 1.0 * k_in + 0.04 * na_in + 0.45 * cl_out
    v_rest_ghk = 61.5 * math.log10(ghk_num / ghk_den)

    # Couple HH K+ reversal to [K+]out shift relative to 4.0 mM baseline
    e_k_baseline_diff = 61.5 * math.log10(k_out / 4.0)
    e_na_hh = 50.0
    e_k_hh = -77.0 + e_k_baseline_diff
    e_l_hh = -54.387 + 0.35 * e_k_baseline_diff

    g_na_max = 120.0 * (1.0 - ttx)
    g_k_max = 36.0 * (1.0 - tea)
    g_l = 0.3
    cm = 1.0

    # Initialize near steady state under current extracellular K+
    v = -65.0 + 0.85 * e_k_baseline_diff
    am0, bm0, ah0, bh0, an0, bn0 = _hh_rates(v)
    m = am0 / (am0 + bm0)
    h = ah0 / (ah0 + bh0)
    n = an0 / (an0 + bn0)

    dt = 0.02  # 20 microseconds RK4 step (numerically rock-solid)
    total_ms = 24.0
    steps = int(total_ms / dt)
    sample_every = max(1, steps // 160)

    def _derivs(t_cur: float, st: tuple[float, float, float, float]) -> tuple[float, float, float, float]:
        vv, mm, hh, nn = st
        am, bm, ah, bh, an, bn = _hh_rates(vv)
        i_ext = i_stim_amp if 2.0 <= t_cur <= (2.0 + p_ms) else 0.0
        i_na = g_na_max * (mm**3) * hh * (vv - e_na_hh)
        i_k = g_k_max * (nn**4) * (vv - e_k_hh)
        i_l = g_l * (vv - e_l_hh)
        dv = (i_ext - i_na - i_k - i_l) / cm
        dm = am * (1.0 - mm) - bm * mm
        dh = ah * (1.0 - hh) - bh * hh
        dn = an * (1.0 - nn) - bn * nn
        return dv, dm, dh, dn

    trace: list[dict[str, float]] = []
    peak_mv = v
    min_mv = v
    spike_count = 0
    above_thresh = False

    for step_idx in range(steps + 1):
        t_cur = step_idx * dt
        if v > peak_mv:
            peak_mv = v
        if v < min_mv:
            min_mv = v
        if not above_thresh and v >= -10.0:
            above_thresh = True
            spike_count += 1
        elif above_thresh and v < -35.0:
            above_thresh = False

        if step_idx % sample_every == 0:
            trace.append(
                {
                    "t_ms": round(t_cur, 2),
                    "v_mv": round(v, 2),
                    "m_gate": round(m, 3),
                    "h_gate": round(h, 3),
                    "n_gate": round(n, 3),
                }
            )

        k1 = _derivs(t_cur, (v, m, h, n))
        k2 = _derivs(t_cur + 0.5 * dt, (v + 0.5 * dt * k1[0], m + 0.5 * dt * k1[1], h + 0.5 * dt * k1[2], n + 0.5 * dt * k1[3]))
        k3 = _derivs(t_cur + 0.5 * dt, (v + 0.5 * dt * k2[0], m + 0.5 * dt * k2[1], h + 0.5 * dt * k2[2], n + 0.5 * dt * k2[3]))
        k4 = _derivs(t_cur + dt, (v + dt * k3[0], m + dt * k3[1], h + dt * k3[2], n + dt * k3[3]))

        v = max(-120.0, min(90.0, v + (dt / 6.0) * (k1[0] + 2.0 * k2[0] + 2.0 * k3[0] + k4[0])))
        m = max(0.0, min(1.0, m + (dt / 6.0) * (k1[1] + 2.0 * k2[1] + 2.0 * k3[1] + k4[1])))
        h = max(0.0, min(1.0, h + (dt / 6.0) * (k1[2] + 2.0 * k2[2] + 2.0 * k3[2] + k4[2])))
        n = max(0.0, min(1.0, n + (dt / 6.0) * (k1[3] + 2.0 * k2[3] + 2.0 * k3[3] + k4[3])))

    fired = spike_count > 0 or peak_mv >= 0.0

    # Cable theory constants: myelin increases R_m ~100x and lowers C_m ~50x -> huge lambda & speed jump
    if is_myel:
        lambda_mm = round(1.8 * math.sqrt(diam), 2)
        tau_ms = 0.85
        conduction_velocity_m_s = round(6.0 * diam, 1)  # Hursh factor ~6 m/s per μm myelinated
        conduction_mode = "Saltatory Conduction (Nodes of Ranvier)"
    else:
        lambda_mm = round(0.35 * math.sqrt(diam), 2)
        tau_ms = 12.0
        conduction_velocity_m_s = round(1.1 * math.sqrt(diam), 1)  # continuous ∝ √d
        conduction_mode = "Continuous Unmyelinated Propagation"

    if ttx >= 0.7:
        state_label = "Voltage-Gated Na⁺ Channel Block (TTX)"
    elif k_out >= 10.0 and not fired:
        state_label = "Hyperkalemic Depolarization Block (h-gate inactivated)"
    elif fired and tea >= 0.7:
        state_label = "Prolonged Repolarization Plateau (TEA K⁺ Block)"
    elif fired:
        state_label = f"All-or-None Spike Fired ({spike_count}× · Peak {peak_mv:+.1f} mV)"
    else:
        state_label = "Subthreshold Electrotonic Decay"

    intuition = (
        f"GHK rest = {v_rest_ghk:.1f} mV (E_K = {e_k:.1f} mV, E_Na = +{e_na:.1f} mV). "
        f"Status: {state_label}. {conduction_mode} carries spikes at {conduction_velocity_m_s:.1f} m/s (λ = {lambda_mm:.2f} mm)."
    )

    return {
        "e_k_mv": round(e_k, 1),
        "e_na_mv": round(e_na, 1),
        "v_rest_ghk_mv": round(v_rest_ghk, 1),
        "peak_mv": round(peak_mv, 1),
        "min_mv": round(min_mv, 1),
        "fired": fired,
        "spike_count": spike_count,
        "state_label": state_label,
        "myelinated": is_myel,
        "conduction_mode": conduction_mode,
        "lambda_mm": lambda_mm,
        "tau_ms": tau_ms,
        "conduction_velocity_m_s": conduction_velocity_m_s,
        "trace": trace,
        "intuition": intuition,
    }


def analyze_synapse_ltp(
    epsp_count: int = 3,
    ipsp_count: int = 1,
    isi_ms: float = 8.0,
    paired_post_depol: bool = True,
    drug: str = "none",
) -> dict[str, Any]:
    """Simulate temporal/spatial EPSP+IPSP summation at the axon hillock, NMDA coincidence & neuropharmacology."""
    n_epsp = max(0, min(8, int(epsp_count)))
    n_ipsp = max(0, min(6, int(ipsp_count)))
    isi = max(2.0, min(35.0, float(isi_ms)))
    paired = bool(paired_post_depol)
    pharma = drug if drug in {"none", "benzo", "ssri", "ldopa", "ache_inhibitor"} else "none"

    epsp_amp = 9.0
    epsp_tau = 12.0
    ipsp_amp = -7.5
    ipsp_tau = 15.0
    drug_mechanism = "Baseline physiologic vesicular release & reuptake."

    if pharma == "benzo":
        ipsp_amp = -14.5
        ipsp_tau = 26.0
        drug_mechanism = "Benzodiazepine binds GABA-A allosteric site -> boosts Cl⁻ opening frequency & IPSP hyperpolarization."
    elif pharma == "ssri":
        epsp_tau = 19.0
        epsp_amp = 10.2
        drug_mechanism = "SSRI blocks SERT reuptake transporter -> raises cleft serotonin dwell time and modulatory excitability."
    elif pharma == "ldopa":
        epsp_amp = 11.4
        drug_mechanism = "L-DOPA boosts nigrostriatal D1/D2 dopamine synthesis -> amplifies corticostriatal direct-pathway gain."
    elif pharma == "ache_inhibitor":
        epsp_amp = 12.2
        epsp_tau = 24.0
        drug_mechanism = "Acetylcholinesterase inhibitor slows ACh breakdown -> sustains nicotinic/muscarinic cholinergic EPSPs."

    v_rest = -70.0
    thresh = -55.0
    # Compute voltage trace t = 0..100 ms in 1 ms steps
    epsp_times = [8.0 + k * isi for k in range(n_epsp)]
    ipsp_times = [10.0 + k * (isi * 1.05) for k in range(n_ipsp)]

    trace: list[dict[str, float]] = []
    peak_mv = v_rest
    ca_cumulative = 0.0

    for t in range(101):
        tf = float(t)
        depol = 0.0
        for t0 in epsp_times:
            if tf >= t0:
                depol += epsp_amp * ((tf - t0) / 3.0) * math.exp(1.0 - (tf - t0) / epsp_tau) if (tf - t0) < 3.0 else epsp_amp * math.exp(-(tf - t0 - 3.0) / epsp_tau)
        for t0 in ipsp_times:
            if tf >= t0:
                depol += ipsp_amp * math.exp(-(tf - t0) / ipsp_tau)

        v_cur = max(-90.0, min(35.0, v_rest + depol))
        if v_cur > peak_mv:
            peak_mv = v_cur

        # NMDA Mg2+ block releases cleanly when BOTH presynaptic glutamate AND postsynaptic depolarization (> -42 mV or paired) converge
        nmda_open = 0.0
        if n_epsp >= 2 and (v_cur >= -44.0 or (paired and v_cur >= -56.0)):
            nmda_open = max(0.0, min(1.0, (v_cur + 58.0) / 30.0 + (0.35 if paired else 0.0)))
            ca_cumulative += nmda_open

        trace.append(
            {
                "t_ms": tf,
                "v_mv": round(v_cur, 2),
                "ca_influx": round(nmda_open, 3),
            }
        )

    fired_spike = peak_mv >= thresh

    if pharma == "benzo" and not fired_spike:
        plasticity_state = "Inhibited (GABAergic Cl⁻ Clamp)"
        ltp_weight = 0.85
    elif ca_cumulative >= 4.5 and (paired or peak_mv >= -42.0):
        plasticity_state = "LTP Potentiated (NMDA Ca²⁺ -> CaMKII -> AMPA Insertion)"
        ltp_weight = round(min(2.25, 1.35 + ca_cumulative * 0.025), 2)
    elif fired_spike:
        plasticity_state = "Spike Fired (Marginal Ca²⁺ Window)"
        ltp_weight = 1.15
    else:
        plasticity_state = "Subthreshold (Mg²⁺ Plug Remains Inside NMDA Pore)"
        ltp_weight = 1.0

    intuition = (
        f"Hillock peaks at {peak_mv:.1f} mV (threshold {thresh:.0f} mV) across {n_epsp} EPSPs vs {n_ipsp} IPSPs spaced at {isi:.0f} ms. "
        f"{plasticity_state} (synaptic weight {ltp_weight:.2f}x)."
    )

    return {
        "peak_mv": round(peak_mv, 1),
        "threshold_mv": thresh,
        "fired_spike": fired_spike,
        "ltp_weight_multiplier": ltp_weight,
        "plasticity_state": plasticity_state,
        "drug": pharma,
        "drug_mechanism": drug_mechanism,
        "trace": trace,
        "intuition": intuition,
    }


_BRAIN_CIRCUITS: dict[str, dict[str, Any]] = {
    "hippocampus_memory": {
        "id": "hippocampus_memory",
        "title": "Hippocampal–Neocortical Declarative Consolidation",
        "nodes": ["Entorhinal Cortex", "Dentate Gyrus", "CA3 Recurrent Loop", "CA1 Output", "Neocortex"],
        "normal_function": "Encodes rapid episodic/spatial maps cleanly via CA3 auto-association, then replays ripples during N3/REM sleep into long-term neocortical networks.",
        "lesion_target": "Bilateral Medial Temporal Lobe / Hippocampus (Patient H.M.)",
        "lesion_syndrome": "Dense anterograde declarative amnesia (cannot form new episodic facts), YET intact working memory (~seconds) and intact cerebellar/striatal procedural motor learning!",
    },
    "basal_ganglia_motor": {
        "id": "basal_ganglia_motor",
        "title": "Basal Ganglia Direct (Go) vs Indirect (No-Go) Motor Gate",
        "nodes": ["Motor Cortex", "Striatum (D1/D2)", "Substantia Nigra (DA)", "GPi / Thalamic Brake", "Premotor Action"],
        "normal_function": "Dopamine excites D1 Direct pathway (Go) and suppresses D2 Indirect brake (No-Go), cleanly releasing selected actions while silencing unwanted tremor.",
        "lesion_target": "Substantia Nigra Pars Compacta Dopamine Neurons (Parkinson's)",
        "lesion_syndrome": "Overactive thalamic inhibition produces bradykinesia (slow initiation), cogwheel rigidity, and resting pill-rolling tremor; L-DOPA restores striatal dopamine.",
    },
    "broca_wernicke_language": {
        "id": "broca_wernicke_language",
        "title": "Arcuate Fasciculus & Dual-Pole Language Network",
        "nodes": ["Primary Auditory / Visual", "Wernicke Area (BA 22)", "Arcuate Fasciculus", "Broca Area (BA 44/45)", "Articulatory Motor"],
        "normal_function": "Posterior superior temporal Wernicke's cortex maps meaning/comprehension, streaming phonological plans along the arcuate fasciculus to inferior frontal Broca's motor syntax generator.",
        "lesion_target": "Wernicke vs Broca Selective Lesion",
        "lesion_syndrome": "Broca damage -> non-fluent, telegraphic, effortful speech with intact comprehension. Wernicke damage -> fluent grammatical 'word salad' with impaired comprehension.",
    },
    "visual_dual_streams": {
        "id": "visual_dual_streams",
        "title": "Visual V1 Dorsal ('Where/How') & Ventral ('What') Streams",
        "nodes": ["Retina Ganglion", "Thalamus LGN", "Primary V1 Striate", "Ventral Temporal ('What')", "Dorsal Parietal ('How/Where')"],
        "normal_function": "Retinal center-surround signals relay through LGN to V1 edge columns, splitting into Ventral object/face recognition (FFA) and Dorsal visuomotor action guidance.",
        "lesion_target": "Ventral Fusiform / Inferior Temporal vs Dorsal Parietal",
        "lesion_syndrome": "Ventral damage -> Visual Agnosia / Prosopagnosia (cannot recognize faces yet reaches accurately around obstacles); Dorsal damage -> Optic Ataxia.",
    },
    "autonomic_hpa": {
        "id": "autonomic_hpa",
        "title": "Amygdala–Prefrontal Fear & Autonomic Arousal Loop",
        "nodes": ["Thalamic Sensory Shortcut", "Amygdala Central Nucleus", "vmPFC Top-Down Brake", "Brainstem Sympathetic / vagus", "HPA Cortisol"],
        "normal_function": "Fast amygdala threat detection mobilizes sympathetic fight-or-flight in milliseconds while ventromedial PFC evaluates safety context to extinguish false alarms.",
        "lesion_target": "vmPFC Under-Inhibition / Bilateral Amygdala Loss",
        "lesion_syndrome": "vmPFC hypoactivity leaves fear extinction impaired (hypervigilance); bilateral amygdala calcifications abolish conditioned fear response while leaving explicit memory intact.",
    },
}

_SLEEP_PROFILES: dict[str, dict[str, Any]] = {
    "awake_beta": {"label": "Awake Focused (Beta · 14–30 Hz)", "freq_hz": 22.0, "amp_uv": 18.0, "role": "Desynchronized prefrontal thalamocortical firing during active problem solving."},
    "relaxed_alpha": {"label": "Relaxed Eyes Closed (Alpha · 8–12 Hz)", "freq_hz": 10.0, "amp_uv": 38.0, "role": "Synchronized occipital idling rhythm disappearing as soon as eyes inspect visual input."},
    "n2_theta": {"label": "N2 Light Sleep (Theta + Spindles · 4–7 Hz)", "freq_hz": 5.5, "amp_uv": 52.0, "role": "Sleep spindles (12–14 Hz bursts) & K-complexes protect sleep and gate memory consolidation."},
    "n3_delta": {"label": "N3 Slow-Wave Deep Sleep (Delta · 0.5–4 Hz)", "freq_hz": 1.8, "amp_uv": 95.0, "role": "High-amplitude slow waves coordinate hippocampal sharp-wave ripples, GH release & glymphatic waste clearance."},
    "rem": {"label": "REM Paradoxical Sleep (Sawtooth Beta · Muscle Atonia)", "freq_hz": 18.0, "amp_uv": 24.0, "role": "Vivid dreaming, acetylcholine surge, brain stem glycinergic spinal atonia & emotional/procedural synthesis."},
}


def analyze_brain_circuits(
    circuit_id: str = "hippocampus_memory",
    lesion_node: str = "none",
    sleep_stage: str = "rem",
    stimulus_center: float = 1.0,
    stimulus_surround: float = 0.0,
) -> dict[str, Any]:
    """Simulate retinal center-surround lateral inhibition, brain lesion networks & EEG sleep waveforms."""
    c_val = max(0.0, min(1.0, float(stimulus_center)))
    s_val = max(0.0, min(1.0, float(stimulus_surround)))
    baseline_hz = 25.0
    ganglion_firing_hz = max(2.0, min(120.0, baseline_hz + 55.0 * c_val - 42.0 * s_val))

    if c_val >= 0.7 and s_val <= 0.2:
        receptive_verdict = "Maximal On-Center Excitation (Crisp Light Edge Detected!)"
    elif c_val <= 0.2 and s_val >= 0.7:
        receptive_verdict = "Strong Off-Surround Inhibition (Dark Contrast Boundary)"
    elif abs(c_val - s_val) < 0.2:
        receptive_verdict = "Lateral Inhibition Cancels Uniform Illumination (Only Edges Matter!)"
    else:
        receptive_verdict = "Graded Mixed Center-Surround Response"

    # Build 1D Mach-band contrast spatial profile across step luminance edge
    mach_profile: list[dict[str, float]] = []
    for idx in range(21):
        lum = 0.2 if idx < 10 else 0.9
        left_lum = 0.2 if idx - 1 < 10 else 0.9
        right_lum = 0.2 if idx + 1 < 10 else 0.9
        perceived = 0.55 * lum + 1.15 * lum - 0.55 * (0.5 * (left_lum + right_lum))
        mach_profile.append({"pos": float(idx), "luminance": round(lum, 2), "perceived_response": round(perceived, 3)})

    circuit = _BRAIN_CIRCUITS.get(circuit_id, _BRAIN_CIRCUITS["hippocampus_memory"])
    lesion_active = lesion_node != "none" and lesion_node != ""

    st_key = sleep_stage if sleep_stage in _SLEEP_PROFILES else "rem"
    sp = _SLEEP_PROFILES[st_key]
    eeg_waveform: list[dict[str, float]] = []
    for idx in range(81):
        t_sec = idx * 0.015  # 1.2 s trace
        base_wave = sp["amp_uv"] * math.sin(2.0 * math.pi * sp["freq_hz"] * t_sec)
        harmonic = 0.28 * sp["amp_uv"] * math.cos(2.0 * math.pi * (sp["freq_hz"] * 1.7) * t_sec)
        spindle = (26.0 * math.sin(2.0 * math.pi * 13.0 * t_sec) if (st_key == "n2_theta" and 0.45 <= t_sec <= 0.85) else 0.0)
        eeg_waveform.append({"t_ms": round(t_sec * 1000.0, 1), "uv": round(base_wave + harmonic + spindle, 1)})

    intuition = (
        f"Retinal ganglion fires at {ganglion_firing_hz:.0f} Hz ({receptive_verdict}). "
        f"{circuit['lesion_syndrome'] if lesion_active else circuit['normal_function']}"
    )

    return {
        "ganglion_firing_hz": round(ganglion_firing_hz, 1),
        "receptive_verdict": receptive_verdict,
        "mach_profile": mach_profile,
        "circuit": circuit,
        "lesion_active": lesion_active,
        "sleep_stage": st_key,
        "sleep_profile": sp,
        "eeg_waveform": eeg_waveform,
        "intuition": intuition,
    }
