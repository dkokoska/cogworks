"""Deterministic biostatistics, epidemiology, Kaplan-Meier survival, SDOH & clinical case engines for socpub."""

from __future__ import annotations

import math
from typing import Any

from app.factories.socpub.data import DEV_CLINICAL_CASES, EPI_STUDY_PRESETS, SOC_LENS_CASES

_CASE_MAP = {c["id"]: c for c in SOC_LENS_CASES}
_DEV_MAP = {c["id"]: c for c in DEV_CLINICAL_CASES}
_EPI_MAP = {p["id"]: p for p in EPI_STUDY_PRESETS}


def evaluate_biostats_lab(
    preset: str = "hiv_elisa",
    sensitivity_pct: float = 99.0,
    specificity_pct: float = 98.0,
    prevalence_pct: float = 0.5,
    population_size: int = 10000,
    exposed_disease: int = 18,
    exposed_healthy: int = 182,
    unexposed_disease: int = 3,
    unexposed_healthy: int = 197,
) -> dict[str, Any]:
    """Compute exact 2x2 diagnostic metrics, PPV curve across prevalence, ROC curve & OR/RR/NNT."""
    sens = max(0.01, min(0.999, float(sensitivity_pct) / 100.0))
    spec = max(0.01, min(0.999, float(specificity_pct) / 100.0))
    prev = max(0.0005, min(0.95, float(prevalence_pct) / 100.0))
    pop = max(100, min(100000, int(population_size)))

    disease_total = max(1, round(pop * prev))
    healthy_total = max(1, pop - disease_total)
    tp = min(disease_total, max(0, round(disease_total * sens)))
    fn = max(0, disease_total - tp)
    tn = min(healthy_total, max(0, round(healthy_total * spec)))
    fp = max(0, healthy_total - tn)

    denom_pos = sens * prev + (1.0 - spec) * (1.0 - prev)
    denom_neg = spec * (1.0 - prev) + (1.0 - sens) * prev
    ppv_pct = round(((sens * prev) / max(1e-9, denom_pos)) * 100.0, 2)
    npv_pct = round(((spec * (1.0 - prev)) / max(1e-9, denom_neg)) * 100.0, 2)
    lr_pos = round(sens / max(1e-6, 1.0 - spec), 2)
    lr_neg = round((1.0 - sens) / max(1e-6, spec), 3)
    accuracy_pct = round(((tp + tn) / max(1, tp + fp + fn + tn)) * 100.0, 2)
    pre_test_odds = round(prev / max(1e-6, 1.0 - prev), 4)
    post_test_odds_pos = round(pre_test_odds * lr_pos, 4)

    # Sweep prevalence for PPV-vs-prevalence SVG curve
    sweep_prevs = [0.2, 0.5, 1.0, 2.0, 5.0, 10.0, 15.0, 20.0, 30.0, 40.0, 50.0]
    ppv_curve = []
    for pv in sweep_prevs:
        p = pv / 100.0
        pv_ppv = ((sens * p) / max(1e-9, sens * p + (1.0 - spec) * (1.0 - p))) * 100.0
        pv_npv = ((spec * (1.0 - p)) / max(1e-9, spec * (1.0 - p) + (1.0 - sens) * p)) * 100.0
        ppv_curve.append({"prevalence_pct": pv, "ppv_pct": round(pv_ppv, 2), "npv_pct": round(pv_npv, 2)})

    # Generate smooth ROC curve parameterized by implied Gaussian separation d'
    z_tpr = _norm_ppf(min(0.995, max(0.005, sens)))
    z_fpr = _norm_ppf(min(0.995, max(0.005, 1.0 - spec)))
    d_prime = max(0.15, min(4.2, z_tpr - z_fpr))
    roc_points = [{"fpr": 0.0, "tpr": 0.0}]
    for k in range(1, 20):
        fpr = k / 20.0
        tpr = _norm_cdf(_norm_ppf(fpr) + d_prime)
        roc_points.append({"fpr": round(fpr, 3), "tpr": round(tpr, 3)})
    roc_points.append({"fpr": 1.0, "tpr": 1.0})
    auc = round(
        sum(
            (roc_points[i]["fpr"] - roc_points[i - 1]["fpr"]) * (roc_points[i]["tpr"] + roc_points[i - 1]["tpr"]) * 0.5
            for i in range(1, len(roc_points))
        ),
        3,
    )

    # Exposure / Treatment 2x2 table (a=exp+, b=exp-, c=unexp+, d=unexp-)
    a = max(1, int(exposed_disease))
    b = max(1, int(exposed_healthy))
    c = max(1, int(unexposed_disease))
    d = max(1, int(unexposed_healthy))

    risk_exp = a / (a + b)
    risk_unexp = c / (c + d)
    relative_risk = round(risk_exp / max(1e-9, risk_unexp), 3)
    odds_ratio = round((a * d) / max(1e-9, b * c), 3)
    diff_pct = (risk_unexp - risk_exp) * 100.0
    arr_pct = round(abs(diff_pct), 2)
    is_protective = risk_exp < risk_unexp
    nnt = math.ceil(100.0 / arr_pct) if arr_pct >= 0.05 else 9999
    max_risk = max(risk_exp, risk_unexp) * 100.0
    rare_approx_ok = max_risk < 10.0

    if ppv_pct < 35.0:
        clinical_takeaway = (
            f"Base-Rate Paradox: Despite {sensitivity_pct:.1f}% sensitivity & {specificity_pct:.1f}% specificity, "
            f"{fp:,} false positives overwhelm {tp:,} true positives at {prevalence_pct:.1f}% prevalence (PPV = {ppv_pct:.1f}%). Confirm before treating."
        )
    else:
        clinical_takeaway = (
            f"At {prevalence_pct:.1f}% pre-test prevalence, PPV reaches {ppv_pct:.1f}% (LR+ = {lr_pos:.1f}×; LR− = {lr_neg:.2f}×). "
            f"{'Treatment reduces risk by ' + str(arr_pct) + '% ARR (NNT = ' + str(nnt) + ').' if is_protective else 'Exposure lifts risk with RR = ' + str(relative_risk) + ' and OR = ' + str(odds_ratio) + '.'}"
        )

    return {
        "preset": preset,
        "sensitivity_pct": round(sens * 100.0, 1),
        "specificity_pct": round(spec * 100.0, 1),
        "prevalence_pct": round(prev * 100.0, 2),
        "population_size": pop,
        "tp": tp,
        "fp": fp,
        "fn": fn,
        "tn": tn,
        "ppv_pct": ppv_pct,
        "npv_pct": npv_pct,
        "lr_pos": lr_pos,
        "lr_neg": lr_neg,
        "accuracy_pct": accuracy_pct,
        "pre_test_odds": pre_test_odds,
        "post_test_odds_pos": post_test_odds_pos,
        "auc": auc,
        "ppv_curve": ppv_curve,
        "roc_points": roc_points,
        "exposure_table": {
            "a": a,
            "b": b,
            "c": c,
            "d": d,
            "risk_exposed_pct": round(risk_exp * 100.0, 2),
            "risk_unexposed_pct": round(risk_unexp * 100.0, 2),
            "relative_risk": relative_risk,
            "odds_ratio": odds_ratio,
            "arr_pct": arr_pct,
            "is_protective": is_protective,
            "nnt": nnt,
            "nnt_label": "NNT" if is_protective else "NNH",
            "rare_disease_approx_ok": rare_approx_ok,
        },
        "clinical_takeaway": clinical_takeaway,
    }


def evaluate_epi_study(
    preset: str = "statin_rct",
    study_type: str = "rct",
    inject_confounder: bool = False,
    inject_recall_bias: bool = False,
    inject_lead_time: bool = False,
    attrition_pct: float = 6.0,
    true_hr: float = 0.68,
) -> dict[str, Any]:
    """Simulate study-design validity, crude vs adjusted effect sizes, biases, and 60-month Kaplan-Meier curves."""
    preset_meta = _EPI_MAP.get(preset)
    st = (study_type or (preset_meta["study_type"] if preset_meta else "rct")).lower()
    if st not in {"rct", "cohort", "case_control", "cross_sectional"}:
        st = "rct"

    hr = max(0.35, min(2.8, float(true_hr)))
    attrition = max(0.0, min(45.0, float(attrition_pct)))

    active_biases: list[dict[str, str]] = []
    confound_mult = 1.0
    if inject_confounder and st != "rct":
        confound_mult = 1.72 if hr <= 1.25 else 1.45
        active_biases.append(
            {
                "name": "Unmeasured Confounding",
                "direction": "Inflates apparent exposure risk away from true causal effect",
                "fix": "Randomization, stratification, restriction, or multivariable regression.",
            }
        )
    elif inject_confounder and st == "rct":
        confound_mult = 1.04
        active_biases.append(
            {
                "name": "Confounder Blunted by Randomization",
                "direction": "Random allocation balances even unmeasured confounders across arms",
                "fix": "Verify Table 1 baseline balance & intention-to-treat analysis.",
            }
        )

    recall_mult = 1.0
    if inject_recall_bias:
        if st == "case_control":
            recall_mult = 1.38
            active_biases.append(
                {
                    "name": "Differential Recall Bias",
                    "direction": "Cases ruminate and over-report past exposures vs healthy controls (+38% OR inflation)",
                    "fix": "Use blinded medical/pharmacy records rather than retrospective self-report.",
                }
            )
        else:
            recall_mult = 1.08
            active_biases.append(
                {
                    "name": "Mild Recall / Reporting Drift",
                    "direction": "Retrospective questionnaires mildly widen confidence intervals",
                    "fix": "Collect exposure prospectively before outcome develops.",
                }
            )

    if attrition >= 15.0:
        active_biases.append(
            {
                "name": "Differential Attrition Bias",
                "direction": f"{attrition:.0f}% loss to follow-up selectively removes sicker or side-effect-intolerant subjects",
                "fix": "Analyze with Intention-to-Treat (ITT) + sensitivity imputation.",
            }
        )

    lead_shift_months = 14 if inject_lead_time else 0
    if inject_lead_time:
        active_biases.append(
            {
                "name": "Lead-Time Bias (+14 months early detection)",
                "direction": "Stretches post-diagnosis survival clock without extending actual lifespan",
                "fix": "Compare age-specific all-cause mortality in an RCT rather than 5-year post-dx survival.",
            }
        )

    adjusted_effect = round(hr, 2)
    crude_effect = round(hr * confound_mult * recall_mult, 2)

    if st == "rct":
        valid_measure = "Relative Risk (RR), Hazard Ratio & NNT"
        base_internal = 94
        base_external = 72
    elif st == "cohort":
        valid_measure = "Relative Risk (RR) & Incidence Rate"
        base_internal = 82
        base_external = 86
    elif st == "case_control":
        valid_measure = "Odds Ratio (OR) ONLY — no incidence"
        base_internal = 70
        base_external = 78
    else:
        valid_measure = "Prevalence Ratio ONLY — no causality"
        base_internal = 52
        base_external = 88

    bias_penalty = (
        (16 if (inject_confounder and st != "rct") else 0)
        + (14 if (inject_recall_bias and st == "case_control") else (4 if inject_recall_bias else 0))
        + (10 if inject_lead_time else 0)
        + max(0, int((attrition - 8.0) * 0.7))
    )
    internal_validity = max(22, min(98, base_internal - bias_penalty))
    external_validity = max(35, min(96, base_external - (8 if attrition > 20 else 0)))

    # Build 60-month Kaplan-Meier survival step trajectory
    base_lambda = 0.018
    tx_lambda = base_lambda * hr
    months = [0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60]
    km_series = []
    for m in months:
        s_ctrl = math.exp(-base_lambda * m) * 100.0
        effective_m = max(0, m - lead_shift_months)
        s_tx = math.exp(-tx_lambda * effective_m) * 100.0 if effective_m > 0 else 100.0
        km_series.append(
            {
                "month": m,
                "treatment_pct": round(s_tx, 1),
                "control_pct": round(s_ctrl, 1),
            }
        )

    median_ctrl_mo = round(math.log(2.0) / base_lambda, 1)
    median_tx_true_mo = round(math.log(2.0) / tx_lambda, 1)
    median_tx_apparent_mo = round(median_tx_true_mo + lead_shift_months, 1)
    true_gain_mo = round(median_tx_true_mo - median_ctrl_mo, 1)
    apparent_gain_mo = round(median_tx_apparent_mo - median_ctrl_mo, 1)

    takeaway = (
        f"{st.upper().replace('_', '-')}: Valid metric = {valid_measure}. "
        f"Crude = {crude_effect:.2f} vs Adjusted = {adjusted_effect:.2f}"
        + (f" (Lead-time inflates apparent gain to +{apparent_gain_mo} mo vs true {true_gain_mo:+.1f} mo!)." if inject_lead_time else ".")
    )

    return {
        "preset": preset,
        "study_type": st,
        "valid_measure": valid_measure,
        "crude_effect": crude_effect,
        "adjusted_effect": adjusted_effect,
        "internal_validity_score": internal_validity,
        "external_validity_score": external_validity,
        "active_biases": active_biases,
        "kaplan_meier": km_series,
        "median_control_mo": median_ctrl_mo,
        "median_treatment_apparent_mo": median_tx_apparent_mo,
        "median_treatment_true_mo": median_tx_true_mo,
        "apparent_survival_gain_mo": apparent_gain_mo,
        "true_survival_gain_mo": true_gain_mo,
        "clinical_takeaway": takeaway,
    }


def evaluate_soc_lens(
    case_id: str = "uncontrolled_asthma",
    paradigm: str = "conflict",
    income_support: float = 50.0,
    clinic_access: float = 50.0,
    neighborhood_safety: float = 50.0,
    health_literacy: float = 50.0,
) -> dict[str, Any]:
    """Compute Sociological Paradigm diagnosis & 5-domain Social Determinants of Health projection."""
    case = _CASE_MAP.get(case_id) or SOC_LENS_CASES[0]
    p_key = paradigm if paradigm in case["paradigms"] else "conflict"
    lens = case["paradigms"][p_key]
    base = case["baseline_sdoh"]

    def _lift(base_val: float, lever_pct: float, weight: float = 0.45) -> int:
        delta = (max(0.0, min(100.0, float(lever_pct))) - 50.0) * weight
        return max(12, min(98, round(base_val + delta)))

    economic = _lift(base["economic"], income_support, 0.55)
    healthcare = _lift(base["healthcare"], clinic_access, 0.60)
    neighborhood = _lift(base["neighborhood"], neighborhood_safety, 0.55)
    education = _lift(base["education"], health_literacy, 0.50)
    social_community = max(15, min(96, round(base["social_community"] + (clinic_access - 50) * 0.15 + (income_support - 50) * 0.15)))

    composite = round((economic + education + healthcare + neighborhood + social_community) / 5.0, 1)
    readmission_risk_pct = round(max(6.0, min(48.0, 42.0 - (composite * 0.34))), 1)
    life_expectancy_delta_yrs = round((composite - 50.0) * 0.14, 1)

    return {
        "case_id": case["id"],
        "case_title": case["title"],
        "patient_context": case["patient_context"],
        "paradigm": p_key,
        "lens": lens,
        "sdoh_scores": {
            "economic": economic,
            "education": education,
            "healthcare": healthcare,
            "neighborhood": neighborhood,
            "social_community": social_community,
        },
        "composite_sdoh_index": composite,
        "projected_readmission_risk_pct": readmission_risk_pct,
        "life_expectancy_delta_yrs": life_expectancy_delta_yrs,
        "mcat_key_terms": case["mcat_key_terms"],
    }


def check_dev_clinical_case(case_id: str, selected_index: int) -> dict[str, Any]:
    case = _DEV_MAP.get(case_id)
    if not case:
        raise ValueError(f"Unknown case '{case_id}'")
    correct_idx = int(case["correct_index"])
    is_correct = int(selected_index) == correct_idx
    return {
        "case_id": case["id"],
        "is_correct": is_correct,
        "correct_index": correct_idx,
        "explanation": case["explanation"],
        "mcat_trap": case["mcat_trap"],
    }


def _norm_cdf(x: float) -> float:
    return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))


def _norm_ppf(p: float) -> float:
    """Acklam-free Newton approximation for inverse standard normal CDF (p in (0, 1))."""
    p = max(1e-4, min(1.0 - 1e-4, p))
    x = 0.0
    for _ in range(14):
        err = _norm_cdf(x) - p
        pdf = math.exp(-0.5 * x * x) / math.sqrt(2.0 * math.pi)
        x -= err / max(1e-9, pdf)
    return x
