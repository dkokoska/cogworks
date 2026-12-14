"""Deterministic quantitative engines for 3-Statement DCF, Black-Scholes Greeks & Markowitz Efficient Frontier."""

from __future__ import annotations

import math
from typing import Any


def _norm_cdf(x: float) -> float:
    return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))


def _norm_pdf(x: float) -> float:
    return math.exp(-0.5 * x * x) / math.sqrt(2.0 * math.pi)


def simulate_dcf_statements(
    revenue_m: float = 100.0,
    growth_pct: float = 12.0,
    ebit_margin_pct: float = 22.0,
    tax_rate_pct: float = 21.0,
    da_pct: float = 4.0,
    capex_pct: float = 5.0,
    wacc_pct: float = 9.5,
    terminal_g_pct: float = 2.5,
    net_debt_m: float = 40.0,
    shares_m: float = 10.0,
) -> dict[str, Any]:
    """Project 5-year 3-statement Unlevered FCF, Gordon Growth Terminal Value, EV & Implied Share Price."""
    rev = max(5.0, min(5000.0, float(revenue_m)))
    g = max(-10.0, min(50.0, float(growth_pct))) / 100.0
    margin = max(1.0, min(65.0, float(ebit_margin_pct))) / 100.0
    tax = max(0.0, min(45.0, float(tax_rate_pct))) / 100.0
    da_r = max(0.0, min(25.0, float(da_pct))) / 100.0
    capex_r = max(0.0, min(35.0, float(capex_pct))) / 100.0
    term_g = max(0.0, min(5.5, float(terminal_g_pct))) / 100.0
    wacc = max(term_g + 0.008, min(0.25, float(wacc_pct) / 100.0))
    net_debt = max(-500.0, min(2000.0, float(net_debt_m)))
    shares = max(1.0, min(1000.0, float(shares_m)))

    years: list[dict[str, float]] = []
    pv_fcf_sum = 0.0
    cur_rev = rev
    last_fcf = 0.0

    for yr in range(1, 6):
        cur_rev = cur_rev * (1.0 + g)
        ebit = cur_rev * margin
        nopat = ebit * (1.0 - tax)
        da = cur_rev * da_r
        capex = cur_rev * capex_r
        fcf = nopat + da - capex
        df = 1.0 / ((1.0 + wacc) ** yr)
        pv_fcf = fcf * df
        pv_fcf_sum += pv_fcf
        last_fcf = fcf
        years.append(
            {
                "year": float(yr),
                "revenue": round(cur_rev, 2),
                "ebit": round(ebit, 2),
                "nopat": round(nopat, 2),
                "da": round(da, 2),
                "capex": round(capex, 2),
                "ufcf": round(fcf, 2),
                "pv_ufcf": round(pv_fcf, 2),
            }
        )

    terminal_value = (last_fcf * (1.0 + term_g)) / (wacc - term_g)
    pv_terminal = terminal_value / ((1.0 + wacc) ** 5)
    enterprise_value = pv_fcf_sum + pv_terminal
    equity_value = enterprise_value - net_debt
    implied_price = equity_value / shares
    tv_share_pct = (pv_terminal / max(1e-6, enterprise_value)) * 100.0

    # Accounting 3-statement Year 1 cash flow bridge
    y1 = years[0]
    cash_bridge_note = (
        f"Yr-1 Cash Bridge: NOPAT (${y1['nopat']:.1f}M) + non-cash D&A (+${y1['da']:.1f}M) − CapEx (-${y1['capex']:.1f}M) = ${y1['ufcf']:.1f}M Unlevered FCF."
    )

    insight = (
        f"Enterprise Value = ${enterprise_value:.1f}M (5-Yr PV FCF ${pv_fcf_sum:.1f}M + PV Terminal ${pv_terminal:.1f}M [{tv_share_pct:.0f}% of EV]). "
        f"Less ${net_debt:.1f}M Net Debt → Equity = ${equity_value:.1f}M (${implied_price:.2f}/share across {shares:.1f}M shares)."
    )

    return {
        "wacc_pct": round(wacc * 100.0, 2),
        "terminal_g_pct": round(term_g * 100.0, 2),
        "pv_fcf_m": round(pv_fcf_sum, 2),
        "terminal_value_m": round(terminal_value, 2),
        "pv_terminal_m": round(pv_terminal, 2),
        "tv_share_pct": round(tv_share_pct, 1),
        "enterprise_value_m": round(enterprise_value, 2),
        "equity_value_m": round(equity_value, 2),
        "implied_share_price": round(implied_price, 2),
        "years": years,
        "cash_bridge_note": cash_bridge_note,
        "insight": insight,
    }


def simulate_black_scholes(
    spot: float = 100.0,
    strike: float = 100.0,
    vol_pct: float = 25.0,
    years: float = 1.0,
    rate_pct: float = 4.5,
    option_type: str = "call",
) -> dict[str, Any]:
    """Compute exact analytic Black-Scholes Call/Put values, Put-Call Parity, Greeks & Spot payoff curve."""
    s = max(10.0, min(500.0, float(spot)))
    k = max(10.0, min(500.0, float(strike)))
    sigma = max(0.02, min(1.5, float(vol_pct) / 100.0))
    t = max(0.02, min(10.0, float(years)))
    r = max(0.0, min(0.20, float(rate_pct) / 100.0))
    opt = "put" if str(option_type).lower() == "put" else "call"

    sqrt_t = math.sqrt(t)
    d1 = (math.log(s / k) + (r + 0.5 * sigma * sigma) * t) / (sigma * sqrt_t)
    d2 = d1 - sigma * sqrt_t

    disc_k = k * math.exp(-r * t)
    call_price = s * _norm_cdf(d1) - disc_k * _norm_cdf(d2)
    put_price = disc_k * _norm_cdf(-d2) - s * _norm_cdf(-d1)

    active_price = call_price if opt == "call" else put_price
    intrinsic = max(0.0, s - k) if opt == "call" else max(0.0, k - s)
    time_value = max(0.0, active_price - intrinsic)

    delta = _norm_cdf(d1) if opt == "call" else (_norm_cdf(d1) - 1.0)
    gamma = _norm_pdf(d1) / (s * sigma * sqrt_t)
    vega_1pct = (s * _norm_pdf(d1) * sqrt_t) / 100.0
    theta_annual = -(s * _norm_pdf(d1) * sigma) / (2.0 * sqrt_t) - (
        r * disc_k * _norm_cdf(d2) if opt == "call" else -r * disc_k * _norm_cdf(-d2)
    )
    theta_daily = theta_annual / 365.0
    rho_1pct = (k * t * math.exp(-r * t) * (_norm_cdf(d2) if opt == "call" else -_norm_cdf(-d2))) / 100.0

    # Sweep curve across Spot from 0.6*K to 1.4*K
    curve: list[dict[str, float]] = []
    for i in range(25):
        sp = k * (0.6 + 0.8 * (i / 24.0))
        sp_d1 = (math.log(sp / k) + (r + 0.5 * sigma * sigma) * t) / (sigma * sqrt_t)
        sp_d2 = sp_d1 - sigma * sqrt_t
        val = (
            sp * _norm_cdf(sp_d1) - disc_k * _norm_cdf(sp_d2)
            if opt == "call"
            else disc_k * _norm_cdf(-sp_d2) - sp * _norm_cdf(-sp_d1)
        )
        payoff = max(0.0, sp - k) if opt == "call" else max(0.0, k - sp)
        curve.append({"spot": round(sp, 2), "bs_price": round(val, 2), "expiry_payoff": round(payoff, 2)})

    parity_gap = abs((call_price - put_price) - (s - disc_k))

    insight = (
        f"Black–Scholes {opt.upper()} (S=${s:.0f}, K=${k:.0f}, σ={sigma*100:.0f}%, T={t:.2f}y) = ${active_price:.2f} "
        f"(Intrinsic ${intrinsic:.2f} + Time Value ${time_value:.2f}). Delta={delta:.3f}, Gamma={gamma:.4f}, Daily Theta=${theta_daily:.3f}."
    )

    return {
        "option_type": opt,
        "spot": s,
        "strike": k,
        "vol_pct": round(sigma * 100.0, 1),
        "years": t,
        "rate_pct": round(r * 100.0, 2),
        "call_price": round(call_price, 2),
        "put_price": round(put_price, 2),
        "active_price": round(active_price, 2),
        "intrinsic": round(intrinsic, 2),
        "time_value": round(time_value, 2),
        "d1": round(d1, 3),
        "d2": round(d2, 3),
        "delta": round(delta, 3),
        "gamma": round(gamma, 4),
        "vega_1pct": round(vega_1pct, 3),
        "theta_daily": round(theta_daily, 3),
        "rho_1pct": round(rho_1pct, 3),
        "parity_gap": round(parity_gap, 6),
        "curve": curve,
        "insight": insight,
    }


def simulate_markowitz_portfolio(
    ret_a_pct: float = 11.0,
    vol_a_pct: float = 20.0,
    ret_b_pct: float = 6.0,
    vol_b_pct: float = 10.0,
    corr: float = 0.0,
    rf_pct: float = 4.0,
    weight_a: float = 0.5,
) -> dict[str, Any]:
    """Sweep 2-asset Markowitz portfolio weights to locate Min-Variance, Max-Sharpe Tangency & Diversification gains."""
    ra = float(ret_a_pct)
    va = max(1.0, float(vol_a_pct))
    rb = float(ret_b_pct)
    vb = max(1.0, float(vol_b_pct))
    rho = max(-0.98, min(0.99, float(corr)))
    rf = float(rf_pct)
    wa_sel = max(0.0, min(1.0, float(weight_a)))

    def _stats(w: float) -> tuple[float, float, float]:
        wb = 1.0 - w
        rp = w * ra + wb * rb
        var_p = (w * va) ** 2 + (wb * vb) ** 2 + 2.0 * w * wb * rho * va * vb
        vp = math.sqrt(max(0.0001, var_p))
        sharpe = (rp - rf) / vp
        return round(rp, 2), round(vp, 2), round(sharpe, 3)

    frontier: list[dict[str, float]] = []
    min_var_pt = {"w_a": 0.0, "ret": 0.0, "vol": 999.0, "sharpe": 0.0}
    max_sharpe_pt = {"w_a": 0.0, "ret": 0.0, "vol": 0.0, "sharpe": -999.0}

    for i in range(41):
        w = i / 40.0
        rp, vp, sh = _stats(w)
        pt = {"w_a": round(w, 3), "ret": rp, "vol": vp, "sharpe": sh}
        frontier.append(pt)
        if vp < min_var_pt["vol"]:
            min_var_pt = pt
        if sh > max_sharpe_pt["sharpe"]:
            max_sharpe_pt = pt

    sel_ret, sel_vol, sel_sharpe = _stats(wa_sel)
    linear_vol = wa_sel * va + (1.0 - wa_sel) * vb
    diversification_saved = round(max(0.0, linear_vol - sel_vol), 2)

    insight = (
        f"Correlation ρ={rho:+.2f}: At {wa_sel*100:.0f}% Equity A / {(1-wa_sel)*100:.0f}% Bond B → E[R]={sel_ret:.2f}%, Volatility={sel_vol:.2f}% "
        f"(saves {diversification_saved:.2f}% risk vs naive weighted sum!), Sharpe={sel_sharpe:.2f}. Max-Sharpe Tangency sits at {max_sharpe_pt['w_a']*100:.0f}% A!"
    )

    return {
        "ret_a_pct": ra,
        "vol_a_pct": va,
        "ret_b_pct": rb,
        "vol_b_pct": vb,
        "corr": rho,
        "rf_pct": rf,
        "weight_a": wa_sel,
        "selected": {"ret": sel_ret, "vol": sel_vol, "sharpe": sel_sharpe},
        "diversification_saved_pct": diversification_saved,
        "min_variance": min_var_pt,
        "max_sharpe": max_sharpe_pt,
        "frontier": frontier,
        "insight": insight,
    }
