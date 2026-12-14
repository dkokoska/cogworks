"""Quantitative engines for Financial Literacy, Equity Screening, Technicals/Filings & Sizing/Compounding."""

from __future__ import annotations

from typing import Any


def simulate_equity_screener(
    preset: str = "quality_compounder",
    fwd_pe: float = 22.0,
    rev_growth_pct: float = 16.0,
    fcf_margin_pct: float = 24.0,
    roic_pct: float = 26.0,
    debt_ebitda: float = 0.8,
    rel_strength_pct: float = 18.0,
) -> dict[str, Any]:
    """Score Value, Quality, Momentum & Balance Sheet health and diagnose Value Traps vs Quality Compounders."""
    presets = {
        "quality_compounder": (24.0, 16.0, 26.0, 28.0, 0.6, 18.0),
        "deep_value": (10.5, 6.0, 14.0, 16.0, 1.2, 4.0),
        "value_trap": (6.5, -9.0, 2.0, 4.5, 4.8, -32.0),
        "hypergrowth_bubble": (65.0, 38.0, 4.0, 11.0, 2.2, 42.0),
    }
    if preset != "custom" and preset in presets:
        fwd_pe, rev_growth_pct, fcf_margin_pct, roic_pct, debt_ebitda, rel_strength_pct = presets[preset]

    pe = max(3.0, min(120.0, float(fwd_pe)))
    g = max(-25.0, min(60.0, float(rev_growth_pct)))
    fcf = max(-20.0, min(55.0, float(fcf_margin_pct)))
    roic = max(-10.0, min(60.0, float(roic_pct)))
    lev = max(0.0, min(8.0, float(debt_ebitda)))
    rs = max(-60.0, min(80.0, float(rel_strength_pct)))

    peg_ratio = round(pe / max(1.0, g), 2) if g > 0 else 99.0

    # 0..100 sub-scores
    value_score = round(max(5.0, min(100.0, 105.0 - pe * 1.9 + (10.0 if 0.5 <= peg_ratio <= 1.5 else 0.0))), 1)
    quality_score = round(max(0.0, min(100.0, roic * 2.1 + fcf * 1.45)), 1)
    momentum_score = round(max(0.0, min(100.0, 50.0 + rs * 0.85 + g * 0.6)), 1)
    balance_score = round(max(0.0, min(100.0, 96.0 - lev * 15.5)), 1)

    composite = round(0.25 * value_score + 0.35 * quality_score + 0.20 * momentum_score + 0.20 * balance_score, 1)

    warnings: list[str] = []
    if roic < 10.0:
        warnings.append(f"Low ROIC ({roic:.1f}%) trails ~10% Cost of Capital — growth destroys economic value!")
    if g < 0.0:
        warnings.append(f"Contracting Revenue ({g:+.1f}% YoY) — cheap headline P/E masks melting earnings base.")
    if lev > 3.0:
        warnings.append(f"Heavy Debt/EBITDA ({lev:.1f}×) leaves razor-thin margin of safety in downturns.")
    if fcf < 5.0:
        warnings.append(f"Weak Free Cash Flow Margin ({fcf:.1f}%) signals heavy CapEx/working-capital cash drain.")
    if peg_ratio > 2.5 and pe > 30.0:
        warnings.append(f"Rich Valuation (Fwd P/E {pe:.1f}×, PEG {peg_ratio:.2f}) leaves high multiple-compression risk.")

    if roic >= 18.0 and fcf >= 15.0 and lev <= 2.0 and pe <= 34.0:
        verdict = "Quality Compounder (High Moat + Healthy Cash Conversion)"
    elif g < 0.0 or (roic < 9.0 and pe < 12.0) or lev >= 3.5:
        verdict = "Value Trap Warning (Low Optical Multiple + Deteriorating Fundamentals)"
    elif pe <= 15.0 and fcf >= 10.0 and roic >= 12.0:
        verdict = "Deep Value Bargain (Underpriced Durable Cash Flows)"
    else:
        verdict = "Priced-For-Perfection Growth (Monitor Valuation Multiple & Cash Conversion)"

    factor_bars = [
        {"factor": "Quality (ROIC+FCF)", "score": quality_score},
        {"factor": "Value (P/E+PEG)", "score": value_score},
        {"factor": "Balance Sheet", "score": balance_score},
        {"factor": "Momentum (RS+Rev)", "score": momentum_score},
    ]

    insight = (
        f"Composite Multi-Factor Score = {composite}/100 ({verdict}). "
        f"Fwd P/E {pe:.1f}× (PEG {peg_ratio if peg_ratio < 90 else 'N/A (Neg Growth)'}), "
        f"ROIC {roic:.1f}%, FCF Margin {fcf:.1f}%, Debt/EBITDA {lev:.1f}×."
    )

    return {
        "preset": preset,
        "fwd_pe": round(pe, 1),
        "rev_growth_pct": round(g, 1),
        "fcf_margin_pct": round(fcf, 1),
        "roic_pct": round(roic, 1),
        "debt_ebitda": round(lev, 1),
        "rel_strength_pct": round(rs, 1),
        "peg_ratio": peg_ratio,
        "value_score": value_score,
        "quality_score": quality_score,
        "momentum_score": momentum_score,
        "balance_score": balance_score,
        "composite_score": composite,
        "verdict": verdict,
        "warnings": warnings,
        "factor_bars": factor_bars,
        "insight": insight,
    }


def simulate_technicals_filings(
    regime: str = "breakout_accumulation",
    rsi_14: float = 58.0,
    price_vs_ma200_pct: float = 8.0,
    vol_ratio: float = 1.8,
    form4_cluster_buys: int = 3,
    is_10b5_1_sale: bool = False,
    sbc_pct_rev: float = 4.0,
) -> dict[str, Any]:
    """Simulate OHLCV candle price structure, Support/Resistance levels, RSI, Volume & SEC Form 4 insider signal."""
    reg = regime if regime in {"breakout_accumulation", "capitulation_reversal", "dead_cat_trap", "range_bound"} else "breakout_accumulation"
    rsi = max(12.0, min(90.0, float(rsi_14)))
    ma_dist = max(-35.0, min(40.0, float(price_vs_ma200_pct)))
    v_rat = max(0.3, min(4.0, float(vol_ratio)))
    buys = max(0, min(8, int(form4_cluster_buys)))
    sbc = max(0.0, min(25.0, float(sbc_pct_rev)))

    if reg == "breakout_accumulation":
        closes = [92, 93, 94, 93.5, 95, 96, 95.5, 97, 98, 97.5, 99, 100, 101.5, 104, 106.5, 109.0]
        support_lvl = 97.5
        resistance_lvl = 102.0
    elif reg == "capitulation_reversal":
        closes = [118, 115, 111, 106, 99, 93, 86, 82, 79, 81, 83, 84.5, 86, 88, 90.5, 93.0]
        support_lvl = 79.0
        resistance_lvl = 99.0
    elif reg == "dead_cat_trap":
        closes = [122, 119, 114, 107, 98, 91, 87, 90, 93, 95, 92.5, 89, 86, 83, 80.5, 78.0]
        support_lvl = 86.0
        resistance_lvl = 96.0
    else:  # range_bound
        closes = [100, 102, 104, 103, 101, 99, 98, 100, 103, 104.5, 102, 100, 98.5, 99.5, 101, 101.5]
        support_lvl = 98.0
        resistance_lvl = 105.0

    candles: list[dict[str, float]] = []
    for idx, c in enumerate(closes):
        prev = closes[idx - 1] if idx > 0 else c - 0.8
        op = round(prev + (0.2 if c >= prev else -0.2), 2)
        hi = round(max(op, c) + 1.4, 2)
        lo = round(min(op, c) - 1.3, 2)
        vol = round((v_rat if idx >= 12 else 0.95) * (1.25 if abs(c - prev) > 3.5 else 1.0), 2)
        candles.append({"bar": float(idx + 1), "open": op, "high": hi, "low": lo, "close": round(c, 2), "vol": vol})

    tech_score = 50.0
    if ma_dist > 0:
        tech_score += min(18.0, ma_dist * 1.1)
    else:
        tech_score += max(-22.0, ma_dist * 0.9)
    if 45.0 <= rsi <= 68.0:
        tech_score += 12.0
    elif rsi > 76.0:
        tech_score -= 10.0  # overbought stretch
    elif rsi <= 30.0 and reg == "capitulation_reversal":
        tech_score += 8.0   # washed-out bounce potential
    if v_rat >= 1.4 and reg in {"breakout_accumulation", "capitulation_reversal"}:
        tech_score += 12.0
    elif v_rat < 0.8 and reg == "dead_cat_trap":
        tech_score -= 12.0
    tech_score = round(max(5.0, min(98.0, tech_score)), 1)

    if buys >= 3 and sbc <= 6.0:
        insider_signal = f"Bullish SEC Form 4 Cluster ({buys} Executives Open-Market Cash Buys · Low SBC {sbc:.1f}%)"
    elif is_10b5_1_sale and buys == 0 and sbc <= 8.0:
        insider_signal = f"Neutral Scheduled 10b5-1 Tax/Diversification Sales (Often False-Alarm Noise · SBC {sbc:.1f}%)"
    elif sbc > 10.0:
        insider_signal = f"Dilution Red Flag: Stock-Based Comp = {sbc:.1f}% of Revenue eroding per-share cash flow!"
    else:
        insider_signal = f"Mixed / Moderate Insider Tape ({buys} Cluster Buys · SBC {sbc:.1f}% of Revenue)"

    if reg == "breakout_accumulation" and v_rat >= 1.3 and ma_dist > 0:
        setup_verdict = "Confirmed Accumulation Breakout (Price Above S/R + High Volume Confirmation)"
    elif reg == "capitulation_reversal" and buys >= 2:
        setup_verdict = "High-Conviction Capitulation Recovery (Washed-Out RSI + Insider Skin-in-the-Game)"
    elif reg == "dead_cat_trap" or (ma_dist < -10.0 and v_rat < 0.9):
        setup_verdict = "Weak Bounce / Overhead Supply Trap (Below Declining 200-DMA on Fading Volume)"
    else:
        setup_verdict = "Consolidation Range (Wait for High-Volume Break Above Resistance or Support Bounce)"

    insight = f"{setup_verdict}. Tech Score {tech_score}/100 (RSI={rsi:.0f}, MA200 dist {ma_dist:+.1f}%, Vol {v_rat:.1f}×). Filings: {insider_signal}."

    return {
        "regime": reg,
        "rsi_14": rsi,
        "price_vs_ma200_pct": ma_dist,
        "vol_ratio": v_rat,
        "form4_cluster_buys": buys,
        "is_10b5_1_sale": bool(is_10b5_1_sale),
        "sbc_pct_rev": sbc,
        "support_lvl": support_lvl,
        "resistance_lvl": resistance_lvl,
        "technical_score": tech_score,
        "insider_signal": insider_signal,
        "setup_verdict": setup_verdict,
        "candles": candles,
        "insight": insight,
    }


def simulate_sizing_compounding(
    mode: str = "sizing",
    account_usd: float = 100000.0,
    risk_pct: float = 1.0,
    entry_price: float = 100.0,
    stop_price: float = 92.0,
    tranches: int = 3,
    win_rate_pct: float = 48.0,
    reward_risk_r: float = 2.2,
    monthly_contrib: float = 1000.0,
    years: int = 30,
    annual_ret_pct: float = 8.5,
    fee_pct: float = 0.85,
    inflation_pct: float = 2.8,
) -> dict[str, Any]:
    """Calculate stop-based Position Sizing, Multi-Tranche scaling, Trade Expectancy, Drawdown Asymmetry & Fee Drag."""
    acct = max(1000.0, min(10_000_000.0, float(account_usd)))
    r_pct = max(0.25, min(5.0, float(risk_pct)))
    entry = max(1.0, min(5000.0, float(entry_price)))
    stop = max(0.5, min(entry - 0.5, float(stop_price)))
    n_tr = max(1, min(4, int(tranches)))
    win_p = max(10.0, min(90.0, float(win_rate_pct))) / 100.0
    rr = max(0.5, min(8.0, float(reward_risk_r)))

    risk_dollars = round(acct * (r_pct / 100.0), 2)
    stop_dist_per_sh = entry - stop
    stop_distance_pct = round((stop_dist_per_sh / entry) * 100.0, 2)
    max_shares = int(risk_dollars // max(0.01, stop_dist_per_sh))
    position_value = round(max_shares * entry, 2)
    position_pct = round((position_value / acct) * 100.0, 1)

    expectancy_r = round(win_p * rr - (1.0 - win_p) * 1.0, 3)
    expectancy_dollars = round(expectancy_r * risk_dollars, 2)

    tranche_plan: list[dict[str, float | str]] = []
    if n_tr == 1:
        tranche_plan.append({"step": "Tranche 1 (100%)", "target_price": round(entry, 2), "shares": float(max_shares), "dollars": position_value})
    else:
        weights = {2: [0.5, 0.5], 3: [0.4, 0.35, 0.25], 4: [0.35, 0.3, 0.2, 0.15]}[n_tr]
        for idx, w in enumerate(weights):
            sh = max(1, int(round(max_shares * w)))
            px = round(entry * (1.0 - 0.03 * idx), 2)
            tranche_plan.append({"step": f"Tranche {idx + 1} ({int(w*100)}%)", "target_price": px, "shares": float(sh), "dollars": round(sh * px, 2)})

    drawdown_curve = [
        {"loss_pct": float(lp), "recovery_needed_pct": round((lp / (100.0 - lp)) * 100.0, 1)}
        for lp in (10, 20, 30, 40, 50, 60, 75, 90)
    ]

    # Compounding & Fee Drag (Nominal Low-Fee 0.05% vs Selected Fee % vs Real Inflation-Adjusted)
    yrs = max(5, min(45, int(years)))
    mo = max(0.0, min(25000.0, float(monthly_contrib)))
    r_nom = float(annual_ret_pct) / 100.0
    fee = max(0.0, min(3.0, float(fee_pct))) / 100.0
    inf = max(0.0, min(8.0, float(inflation_pct))) / 100.0

    r_low_mo = (r_nom - 0.0005) / 12.0
    r_sel_mo = (r_nom - fee) / 12.0
    r_real_mo = max(-0.02, ((1.0 + r_nom - fee) / (1.0 + inf) - 1.0)) / 12.0

    b_low, b_sel, b_real = acct * 0.25, acct * 0.25, acct * 0.25  # start with 25% of portfolio or $25k seed baseline
    wealth_curve: list[dict[str, float]] = [{"year": 0.0, "low_fee_usd": round(b_low, 0), "selected_fee_usd": round(b_sel, 0), "real_usd": round(b_real, 0)}]
    for y in range(1, yrs + 1):
        for _ in range(12):
            b_low = b_low * (1.0 + r_low_mo) + mo
            b_sel = b_sel * (1.0 + r_sel_mo) + mo
            b_real = b_real * (1.0 + r_real_mo) + mo
        if y % 3 == 0 or y == yrs:
            wealth_curve.append({"year": float(y), "low_fee_usd": round(b_low, 0), "selected_fee_usd": round(b_sel, 0), "real_usd": round(b_real, 0)})

    fee_drag_dollars = round(max(0.0, b_low - b_sel), 0)
    final_real_usd = round(b_real, 0)

    insight = (
        f"Risk budget ${risk_dollars:,.0f} ({r_pct:.2f}% cap) with {stop_distance_pct:.1f}% stop → {max_shares:,} shares (${position_value:,.0f}, {position_pct:.1f}% of account). "
        f"Expectancy = {expectancy_r:+.2f}R (${expectancy_dollars:+,.0f}/trade). "
        f"Over {yrs}y, {fee_pct:.2f}% annual fee vs 0.05% index erodes ${fee_drag_dollars:,.0f}!"
    )

    return {
        "mode": mode,
        "account_usd": acct,
        "risk_pct": r_pct,
        "risk_dollars": risk_dollars,
        "entry_price": entry,
        "stop_price": stop,
        "stop_distance_pct": stop_distance_pct,
        "max_shares": max_shares,
        "position_value": position_value,
        "position_pct": position_pct,
        "tranches": n_tr,
        "tranche_plan": tranche_plan,
        "expectancy_r": expectancy_r,
        "expectancy_dollars": expectancy_dollars,
        "drawdown_curve": drawdown_curve,
        "years": yrs,
        "fee_pct": fee_pct,
        "fee_drag_dollars": fee_drag_dollars,
        "final_low_fee_usd": round(b_low, 0),
        "final_selected_fee_usd": round(b_sel, 0),
        "final_real_usd": final_real_usd,
        "wealth_curve": wealth_curve,
        "insight": insight,
    }
