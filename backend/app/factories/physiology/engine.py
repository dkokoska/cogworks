"""Deterministic physiological engines for Human Physiology & Organ Systems:
1. Cardiovascular Hemodynamics (Frank-Starling, Pressure-Volume Loop & Poiseuille r⁴ TPR)
2. Respiratory O₂-Hb Bohr Shift (Hill equation) & Renal/ABG Acid-Base Compensation
3. Endocrine Glucose-Insulin-Glucagon Dynamics & Adaptive Primary/Secondary Immunity
"""

from __future__ import annotations

import math
from typing import Any


def analyze_cardio_hemodynamics(
    heart_rate_bpm: float = 72.0,
    preload_edv_ml: float = 120.0,
    afterload_mmhg: float = 90.0,
    contractility: float = 1.0,
    arteriole_radius_factor: float = 1.0,
) -> dict[str, Any]:
    """Simulate LV Pressure-Volume loop, Frank-Starling SV, CO, EF, MAP, and Poiseuille TPR."""
    hr = max(35.0, min(200.0, float(heart_rate_bpm)))
    edv = max(65.0, min(200.0, float(preload_edv_ml)))
    afterload = max(45.0, min(180.0, float(afterload_mmhg)))
    inotropy = max(0.35, min(2.0, float(contractility)))
    r_fac = max(0.45, min(1.8, float(arteriole_radius_factor)))

    # Poiseuille vascular resistance multiplier R ∝ 1 / r^4
    tpr_rel = 1.0 / (r_fac**4)

    # Effective arterial load combines exogenous afterload slider and arteriolar resistance
    effective_afterload = max(45.0, min(210.0, afterload * (0.55 + 0.45 * tpr_rel)))

    # End-systolic elastance Ees scales with contractility (baseline ~ 2.2 mmHg/mL, V0 ~ 10 mL)
    ees = 2.2 * inotropy
    v0 = 10.0
    # Ideal ESV = V0 + effective_afterload / Ees, mildly coupled to preload reserve
    esv_raw = v0 + (effective_afterload / ees) + max(0.0, edv - 135.0) * 0.14
    esv_ml = max(18.0, min(edv - 12.0, esv_raw))

    stroke_volume_ml = max(12.0, edv - esv_ml)
    ejection_fraction_pct = 100.0 * stroke_volume_ml / edv
    cardiac_output_l_min = (hr * stroke_volume_ml) / 1000.0

    # Baseline resting CO = 5.04 L/min (72 bpm * 70 mL), baseline MAP = 93 mmHg
    baseline_co = 5.04
    map_mmhg = max(35.0, min(195.0, 93.0 * (cardiac_output_l_min / baseline_co) * (0.4 + 0.6 * tpr_rel)))
    # Blend slightly with user afterload control so slider feedback is intuitive
    map_mmhg = max(35.0, min(195.0, 0.72 * map_mmhg + 0.28 * afterload))

    pulse_pressure_mmhg = max(14.0, min(95.0, stroke_volume_ml * 0.57 * (0.8 + 0.2 * min(tpr_rel, 2.5))))
    diastolic_mmhg = max(25.0, map_mmhg - pulse_pressure_mmhg / 3.0)
    systolic_mmhg = diastolic_mmhg + pulse_pressure_mmhg

    # Construct 5-anchor LV Pressure-Volume Loop trace (closed polygon)
    edp = max(4.0, min(28.0, 4.0 + 0.055 * max(0.0, edv - 70.0) + (0.08 if inotropy < 0.7 else 0.0) * max(0.0, edv - 100.0)))
    peak_lvp = max(systolic_mmhg + 4.0, effective_afterload + 12.0)
    p_ao_open = max(diastolic_mmhg, 45.0)
    p_ao_close = max(p_ao_open + 6.0, systolic_mmhg * 0.92)
    p_mv_open = max(4.0, edp * 0.65)

    pv_loop: list[dict[str, Any]] = [
        {"vol_ml": round(edv, 1), "pressure_mmhg": round(edp, 1), "phase": "A · End-Diastole (MV Closes)"},
        {"vol_ml": round(edv, 1), "pressure_mmhg": round(p_ao_open, 1), "phase": "B · Isovolumetric Contraction (AV Opens)"},
        {"vol_ml": round((edv + esv_ml) * 0.52, 1), "pressure_mmhg": round(peak_lvp, 1), "phase": "C · Peak Ejection"},
        {"vol_ml": round(esv_ml, 1), "pressure_mmhg": round(p_ao_close, 1), "phase": "D · End-Systole (AV Closes)"},
        {"vol_ml": round(esv_ml, 1), "pressure_mmhg": round(p_mv_open, 1), "phase": "E · Isovolumetric Relaxation (MV Opens)"},
        {"vol_ml": round((edv + esv_ml) * 0.52, 1), "pressure_mmhg": round(edp * 0.78, 1), "phase": "F · Rapid Filling"},
        {"vol_ml": round(edv, 1), "pressure_mmhg": round(edp, 1), "phase": "A · End-Diastole (MV Closes)"},
    ]

    # Frank-Starling curve across EDV 60..190 mL at current contractility & afterload
    starling_curve: list[dict[str, float]] = []
    for v_ed in range(60, 195, 15):
        # Ascending steep limb leveling gently at over-stretch
        raw_sv = (v_ed - (v0 + effective_afterload / ees)) * (1.0 - max(0.0, v_ed - 150.0) * 0.0028)
        sv_pt = max(8.0, min(v_ed - 12.0, raw_sv))
        starling_curve.append({"edv_ml": float(v_ed), "sv_ml": round(sv_pt, 1)})

    if ejection_fraction_pct < 40.0:
        status = "Reduced Ejection Fraction (Systolic Strain)"
    elif map_mmhg > 115.0:
        status = "Hypertensive Afterload Surge"
    elif map_mmhg < 65.0:
        status = "Hypotensive Perfusion Risk"
    elif cardiac_output_l_min >= 8.5:
        status = "Hyperdynamic / Exercise State"
    else:
        status = "Balanced Homeostatic Perfusion"

    intuition = (
        f"EDV {edv:.0f} mL minus ESV {esv_ml:.1f} mL yields SV = {stroke_volume_ml:.1f} mL "
        f"(EF {ejection_fraction_pct:.1f}%). At {hr:.0f} bpm, CO = {cardiac_output_l_min:.2f} L/min; "
        f"arteriole radius {r_fac:.2f}x shifts Poiseuille resistance by {tpr_rel:.2f}x (1/r⁴), driving MAP ~{map_mmhg:.0f} mmHg."
    )

    return {
        "heart_rate_bpm": round(hr, 1),
        "preload_edv_ml": round(edv, 1),
        "esv_ml": round(esv_ml, 1),
        "afterload_mmhg": round(afterload, 1),
        "effective_afterload_mmhg": round(effective_afterload, 1),
        "contractility": round(inotropy, 2),
        "arteriole_radius_factor": round(r_fac, 2),
        "tpr_relative": round(tpr_rel, 3),
        "stroke_volume_ml": round(stroke_volume_ml, 1),
        "ejection_fraction_pct": round(ejection_fraction_pct, 1),
        "cardiac_output_l_min": round(cardiac_output_l_min, 2),
        "map_mmhg": round(map_mmhg, 1),
        "systolic_mmhg": round(systolic_mmhg, 0),
        "diastolic_mmhg": round(diastolic_mmhg, 0),
        "pulse_pressure_mmhg": round(pulse_pressure_mmhg, 0),
        "hemodynamic_status": status,
        "pv_loop": pv_loop,
        "starling_curve": starling_curve,
        "intuition": intuition,
    }


def _hill_saturation(po2: float, p50: float, hill_n: float) -> float:
    if po2 <= 0.0:
        return 0.0
    pn = po2**hill_n
    return 100.0 * pn / (pn + p50**hill_n)


def analyze_resp_renal(
    pao2_mmhg: float = 95.0,
    ph: float = 7.40,
    paco2_mmhg: float = 40.0,
    hco3_meq: float = 24.0,
    temp_c: float = 37.0,
    bpg_factor: float = 1.0,
    hb_type: str = "adult",
) -> dict[str, Any]:
    """Compute Bohr-shifted O2-Hb dissociation curve, O2 unloading, ABG Henderson-Hasselbalch pH & Winter's rule."""
    po2 = max(5.0, min(120.0, float(pao2_mmhg)))
    blood_ph = max(6.8, min(7.8, float(ph)))
    co2 = max(12.0, min(95.0, float(paco2_mmhg)))
    hco3 = max(6.0, min(50.0, float(hco3_meq)))
    temp = max(32.0, min(42.0, float(temp_c)))
    bpg = max(0.3, min(2.0, float(bpg_factor)))
    carrier = hb_type if hb_type in {"adult", "fetal", "myoglobin"} else "adult"

    # Standard physiological Bohr shift model for Adult HbA (baseline P50 = 26.8 mmHg)
    if carrier == "myoglobin":
        base_p50 = 2.8
        hill_n = 1.0
        effective_p50 = 2.8
    elif carrier == "fetal":
        base_p50 = 19.0
        hill_n = 2.7
        bohr_shift = -10.5 * (blood_ph - 7.40) + 0.09 * (co2 - 40.0) + 0.9 * (temp - 37.0) + 2.8 * (bpg - 1.0)
        effective_p50 = max(10.0, min(42.0, base_p50 + bohr_shift))
    else:
        base_p50 = 26.8
        hill_n = 2.8
        bohr_shift = -18.0 * (blood_ph - 7.40) + 0.14 * (co2 - 40.0) + 1.45 * (temp - 37.0) + 6.5 * (bpg - 1.0)
        effective_p50 = max(14.0, min(56.0, base_p50 + bohr_shift))

    o2_curve: list[dict[str, float]] = []
    for p in range(0, 125, 5):
        pf = float(p)
        o2_curve.append(
            {
                "po2_mmhg": pf,
                "saturation_pct": round(_hill_saturation(pf, effective_p50, hill_n), 2),
                "baseline_adult_pct": round(_hill_saturation(pf, 26.8, 2.8), 2),
            }
        )

    arterial_sat_pct = _hill_saturation(po2, effective_p50, hill_n)
    venous_sat_pct = _hill_saturation(40.0, effective_p50, hill_n)
    o2_unloaded_pct = max(0.0, arterial_sat_pct - venous_sat_pct)

    # ABG Henderson-Hasselbalch: pH = 6.1 + log10([HCO3-] / (0.03 * PaCO2))
    calculated_ph = 6.1 + math.log10(hco3 / (0.03 * co2))
    winters_expected_paco2 = 1.5 * hco3 + 8.0

    # Primary acid-base classification
    if 7.35 <= calculated_ph <= 7.45 and 35.0 <= co2 <= 45.0 and 22.0 <= hco3 <= 26.0:
        disorder = "Normal Acid-Base Homeostasis"
        compensation = "Balanced CO₂ ventilation and renal HCO₃⁻ reabsorption."
    elif calculated_ph < 7.35:
        if co2 > 45.0 and hco3 >= 22.0:
            disorder = "Respiratory Acidosis"
            compensation = (
                "Acute uncompensated CO₂ retention."
                if hco3 <= 26.5
                else "Renal compensation active (proximal tubular HCO₃⁻ retention + H⁺/NH₄⁺ excretion)."
            )
        elif hco3 < 22.0:
            disorder = "Metabolic Acidosis"
            if abs(co2 - winters_expected_paco2) <= 2.5:
                compensation = f"Appropriate Kussmaul respiratory compensation (PaCO₂ matches Winter's ~{winters_expected_paco2:.1f} mmHg)."
            elif co2 > winters_expected_paco2 + 2.5:
                compensation = f"Concurrent Respiratory Acidosis (PaCO₂ > Winter's {winters_expected_paco2:.1f} mmHg)."
            else:
                compensation = f"Hyperventilating below Winter's expected {winters_expected_paco2:.1f} mmHg."
        else:
            disorder = "Mixed Acidosis"
            compensation = "Both elevated PaCO₂ and depressed HCO₃⁻ drive acidemia."
    elif calculated_ph > 7.45:
        if co2 < 35.0 and hco3 <= 26.0:
            disorder = "Respiratory Alkalosis"
            compensation = (
                "Acute hyperventilation blowing off CO₂."
                if hco3 >= 21.5
                else "Renal compensation excreting HCO₃⁻."
            )
        elif hco3 > 26.0:
            disorder = "Metabolic Alkalosis"
            compensation = (
                "Respiratory hypoventilation retaining CO₂."
                if co2 > 44.0
                else "Uncompensated bicarbonate excess / H⁺ loss."
            )
        else:
            disorder = "Mixed Alkalosis"
            compensation = "Concurrent hypocapnia and bicarbonate excess."
    else:
        disorder = "Compensated Acid-Base State"
        compensation = "pH sits inside 7.35–7.45 despite shifted PaCO₂/HCO₃⁻ pair."

    shift_dir = "Neutral"
    if carrier != "myoglobin":
        if effective_p50 > base_p50 + 1.0:
            shift_dir = "Right Shift (Lower Affinity · Easier O₂ Unloading)"
        elif effective_p50 < base_p50 - 1.0:
            shift_dir = "Left Shift (Higher Affinity · Tighter O₂ Hold)"

    intuition = (
        f"P50 = {effective_p50:.1f} mmHg ({shift_dir}). At PaO₂ {po2:.0f} mmHg, {carrier.upper()} saturation is "
        f"{arterial_sat_pct:.1f}% vs {venous_sat_pct:.1f}% in venous capillaries (net {o2_unloaded_pct:.1f}% unloaded). "
        f"ABG pH = {calculated_ph:.2f} -> {disorder}."
    )

    return {
        "hb_type": carrier,
        "p50_mmhg": round(effective_p50, 2),
        "baseline_p50_mmhg": base_p50,
        "shift_direction": shift_dir,
        "arterial_sat_pct": round(arterial_sat_pct, 1),
        "venous_sat_pct": round(venous_sat_pct, 1),
        "o2_unloaded_pct": round(o2_unloaded_pct, 1),
        "calculated_ph": round(calculated_ph, 3),
        "paco2_mmhg": round(co2, 1),
        "hco3_meq": round(hco3, 1),
        "winters_expected_paco2": round(winters_expected_paco2, 1),
        "primary_disorder": disorder,
        "compensation_note": compensation,
        "o2_curve": o2_curve,
        "intuition": intuition,
    }


def analyze_endo_immune(
    mode: str = "glucose",
    carb_load_g: float = 75.0,
    insulin_sensitivity: float = 1.0,
    beta_cell_capacity: float = 1.0,
    exposure_type: str = "primary",
    antigen_dose: float = 1.0,
) -> dict[str, Any]:
    """Simulate either post-meal Glucose-Insulin-Glucagon feedback or Primary vs Secondary immune memory kinetics."""
    clean_mode = "immune" if mode == "immune" else "glucose"

    if clean_mode == "glucose":
        carbs = max(0.0, min(150.0, float(carb_load_g)))
        sens = max(0.15, min(1.8, float(insulin_sensitivity)))
        beta = max(0.05, min(1.5, float(beta_cell_capacity)))

        baseline_glucose = 90.0 + (1.0 - min(sens, 1.0)) * 35.0 + (1.0 - min(beta, 1.0)) * 55.0
        glucose = baseline_glucose
        insulin = 8.0 * beta / max(0.35, sens * 0.8 + 0.2)
        glucagon = 72.0

        series: list[dict[str, float]] = []
        peak_glucose = glucose
        two_hr_glucose = glucose

        dt = 5.0  # 5-minute steps over 360 min
        for step in range(73):
            t_min = step * dt
            # Gut absorption wave peaking around ~40-50 min
            gut_rate = (carbs / 75.0) * 3.1 * (t_min / 38.0) * math.exp(1.0 - t_min / 38.0) if t_min > 0 else 0.0
            # Hepatic glycogenolysis driven by glucagon and suppressed by insulin
            hepatic_out = max(0.0, 0.85 * (glucagon / 70.0) - 0.55 * (insulin / 40.0))
            # Peripheral GLUT4 glucose uptake driven by active insulin * sensitivity
            uptake = max(0.1, (0.011 * insulin * sens) * (glucose / 95.0))
            # Glucosuria overflow above renal threshold ~180 mg/dL
            renal_spill = max(0.0, (glucose - 180.0) * 0.014)

            glucose = max(55.0, min(420.0, glucose + (gut_rate + hepatic_out - uptake - renal_spill) * dt * 0.55))
            # Pancreatic beta-cell secretion proportional to glucose excess * beta capacity
            target_insulin = 6.0 + beta * max(0.0, glucose - 75.0) * (0.95 if sens >= 0.7 else 1.45)
            insulin = max(1.0, insulin + (target_insulin - insulin) * 0.22)
            # Pancreatic alpha-cell glucagon rises cleanly in fasting / low glucose and drops post-meal
            target_glucagon = max(25.0, 115.0 - 0.55 * glucose - 0.45 * insulin + (22.0 if beta < 0.25 else 0.0))
            glucagon = max(20.0, glucagon + (target_glucagon - glucagon) * 0.2)

            if glucose > peak_glucose:
                peak_glucose = glucose
            if int(t_min) == 120:
                two_hr_glucose = glucose

            if step % 2 == 0:  # 37 points (every 10 min)
                series.append(
                    {
                        "t_min": float(t_min),
                        "glucose_mg_dl": round(glucose, 1),
                        "insulin_uu_ml": round(insulin, 1),
                        "glucagon_pg_ml": round(glucagon, 1),
                    }
                )

        if carbs < 10.0:
            ogtt_status = "Fasting Glucagon-Dominated State"
        elif two_hr_glucose >= 200.0:
            ogtt_status = "Hyperglycemic Diabetic Range (>=200 mg/dL at 2h)"
        elif two_hr_glucose >= 140.0:
            ogtt_status = "Impaired Glucose Tolerance (140–199 mg/dL at 2h)"
        else:
            ogtt_status = "Normal Insulin-Mediated Clearance (<140 mg/dL at 2h)"

        intuition = (
            f"Peak glucose reaches {peak_glucose:.0f} mg/dL and settles to {two_hr_glucose:.0f} mg/dL at 2 hours ({ogtt_status}). "
            f"Sensitivity {sens:.2f}x × Beta-Cell {beta:.2f}x governs GLUT4 muscle clearance."
        )
        return {
            "mode": "glucose",
            "peak_glucose_mg_dl": round(peak_glucose, 1),
            "two_hr_glucose_mg_dl": round(two_hr_glucose, 1),
            "ogtt_status": ogtt_status,
            "glucose_series": series,
            "intuition": intuition,
        }

    # Immune mode: Primary vs Secondary humoral + T-cell kinetics over 28 days
    exp_type = "secondary" if exposure_type == "secondary" else "primary"
    dose = max(0.4, min(2.0, float(antigen_dose)))
    immune_series: list[dict[str, float]] = []

    peak_igg = 0.0
    peak_igm = 0.0
    peak_viral = 0.0

    for day in range(29):
        d = float(day)
        if exp_type == "primary":
            viral = dose * 85.0 * ((d / 6.0) ** 2.2) * math.exp(1.0 - (d / 6.0)) if d > 0 else 8.0 * dose
            igm = dose * 58.0 * max(0.0, ((d - 3.5) / 5.5)) * math.exp(max(-10.0, 1.0 - max(0.0, d - 3.5) / 5.5)) if d > 3.5 else 0.0
            igg = dose * 75.0 * max(0.0, ((d - 6.5) / 8.5)) * math.exp(max(-10.0, 1.0 - max(0.0, d - 6.5) / 8.5)) if d > 6.5 else 0.0
            memory_cells = min(100.0, max(0.0, (d - 5.0) * 4.5))
        else:
            # Anamnestic secondary response: ~1-2 day lag, ~5x higher IgG, rapid viral suppression
            viral = dose * 24.0 * ((d / 2.2) ** 1.6) * math.exp(1.0 - (d / 2.2)) if d > 0 else 8.0 * dose
            igm = dose * 52.0 * max(0.0, ((d - 2.0) / 4.0)) * math.exp(max(-10.0, 1.0 - max(0.0, d - 2.0) / 4.0)) if d > 2.0 else 0.0
            igg = dose * 380.0 * max(0.0, ((d - 1.2) / 5.2)) * math.exp(max(-10.0, 1.0 - max(0.0, d - 1.2) / 5.2)) if d > 1.2 else 8.0
            memory_cells = min(220.0, 45.0 + max(0.0, (d - 1.0) * 12.0))

        peak_igg = max(peak_igg, igg)
        peak_igm = max(peak_igm, igm)
        peak_viral = max(peak_viral, viral)

        immune_series.append(
            {
                "day": d,
                "viral_load": round(viral, 1),
                "igm_titer": round(igm, 1),
                "igg_titer": round(igg, 1),
                "memory_b_cells": round(memory_cells, 1),
            }
        )

    intuition = (
        f"{'Secondary anamnestic' if exp_type == 'secondary' else 'Primary naive'} response: "
        f"Peak IgG reaches {peak_igg:.0f} units vs IgM {peak_igm:.0f} units, holding peak antigen burden to {peak_viral:.0f}."
    )
    return {
        "mode": "immune",
        "exposure_type": exp_type,
        "peak_igg_titer": round(peak_igg, 1),
        "peak_igm_titer": round(peak_igm, 1),
        "peak_viral_load": round(peak_viral, 1),
        "lag_days": 1.5 if exp_type == "secondary" else 6.5,
        "immune_series": immune_series,
        "intuition": intuition,
    }
