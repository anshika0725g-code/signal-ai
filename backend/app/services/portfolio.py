from typing import Any, Dict, List, Optional

from fastapi import HTTPException

from app.models import (
    PortfolioAddRequest,
    PortfolioHoldingView,
    PortfolioResponse,
    PortfolioRiskWarning,
    SectorExposure,
)
from app.services.market_data import fetch_stock_detail, normalize_ticker, now_ist_iso
from app.services.storage import STARTING_CASH, get_portfolio_state, save_portfolio_state

POSITION_SIZE_LIMIT_PCT = 25.0


def build_portfolio_view() -> PortfolioResponse:
    state = get_portfolio_state()
    starting_balance = float(state.get("starting_balance", STARTING_CASH))
    cash_balance = float(state.get("cash_balance", STARTING_CASH))
    raw_holdings: List[Dict[str, Any]] = state.get("holdings", [])

    enriched: List[Dict[str, Any]] = []
    total_holdings_val = 0.0
    total_invested = 0.0

    for h in raw_holdings:
        ticker = h["ticker"]
        shares = int(h["shares"])
        avg_buy = float(h["avg_buy_price"])
        detail = fetch_stock_detail(ticker)
        current_price = float(detail.current_price) if (detail and detail.current_price) else avg_buy
        sector = detail.sector if detail else h.get("sector", "Indian Equities")
        company_name = detail.company_name if detail else h.get("company_name", ticker)
        max_dd = detail.metrics.max_drawdown_3m_pct if detail else None
        data_mode = detail.data_mode if detail else "DEMO_FALLBACK"

        invested = round(shares * avg_buy, 2)
        cur_val = round(shares * current_price, 2)
        total_invested += invested
        total_holdings_val += cur_val
        enriched.append({
            "ticker": ticker,
            "company_name": company_name,
            "sector": sector,
            "shares": shares,
            "avg_buy_price": round(avg_buy, 2),
            "current_price": round(current_price, 2),
            "invested_value": invested,
            "current_value": cur_val,
            "pnl_amount": round(cur_val - invested, 2),
            "pnl_percent": round(((cur_val - invested) / invested) * 100, 2) if invested > 0 else 0.0,
            "max_drawdown_3m_pct": max_dd,
            "data_mode": data_mode,
            "added_at": h.get("added_at", now_ist_iso()),
        })

    total_portfolio_value = round(cash_balance + total_holdings_val, 2)
    holdings_views: List[PortfolioHoldingView] = []
    sector_totals: Dict[str, float] = {}
    warnings: List[PortfolioRiskWarning] = []
    weighted_dd_sum = 0.0
    weighted_dd_den = 0.0

    for item in enriched:
        alloc_pct = round((item["current_value"] / total_portfolio_value) * 100, 2) if total_portfolio_value > 0 else 0.0
        holdings_views.append(
            PortfolioHoldingView(
                **item,
                allocation_pct=alloc_pct,
            )
        )
        sec = item["sector"]
        sector_totals[sec] = sector_totals.get(sec, 0.0) + item["current_value"]

        if alloc_pct > POSITION_SIZE_LIMIT_PCT:
            warnings.append(
                PortfolioRiskWarning(
                    severity="HIGH",
                    title=f"Position Size Limit Exceeded: {item['ticker']} ({alloc_pct:.1f}%)",
                    detail=f"{item['ticker']} exceeds the {POSITION_SIZE_LIMIT_PCT:.0f}% educational single-stock limit. Consider trimming concentration.",
                )
            )
        if item["max_drawdown_3m_pct"] is not None:
            weighted_dd_sum += item["max_drawdown_3m_pct"] * item["current_value"]
            weighted_dd_den += item["current_value"]
            if item["max_drawdown_3m_pct"] >= 12.0:
                warnings.append(
                    PortfolioRiskWarning(
                        severity="MEDIUM",
                        title=f"Elevated 3M Drawdown in {item['ticker']} (-{item['max_drawdown_3m_pct']:.1f}%)",
                        detail=f"Historical 3-month peak-to-trough drawdown is {item['max_drawdown_3m_pct']:.1f}%.",
                    )
                )

    sector_exposure: List[SectorExposure] = []
    for sec, val in sorted(sector_totals.items(), key=lambda kv: kv[1], reverse=True):
        pct = round((val / total_holdings_val) * 100, 2) if total_holdings_val > 0 else 0.0
        sector_exposure.append(SectorExposure(sector=sec, value=round(val, 2), percentage=pct))
        if pct > 50.0 and len(holdings_views) >= 2:
            warnings.append(
                PortfolioRiskWarning(
                    severity="MEDIUM",
                    title=f"High Sector Concentration: {sec} ({pct:.1f}%)",
                    detail="Over 50% of invested capital is concentrated in one sector, reducing diversification benefits.",
                )
            )

    if len(holdings_views) == 0:
        diversification_score = 0
        warnings.append(
            PortfolioRiskWarning(
                severity="INFO",
                title="Portfolio is 100% Virtual Cash",
                detail="Add NSE stocks from the Dashboard, Stock Analysis, or below to simulate sector allocation and risk limits.",
            )
        )
    elif len(holdings_views) == 1:
        diversification_score = 22
        warnings.append(
            PortfolioRiskWarning(
                severity="MEDIUM",
                title="Single-Stock Concentration Risk",
                detail="Holding only 1 equity exposes the portfolio to idiosyncratic company risk. Target at least 3-4 sectors.",
            )
        )
    else:
        num_sectors = len(sector_totals)
        # Herfindahl diversification index
        weights = [h.current_value / total_holdings_val for h in holdings_views if total_holdings_val > 0]
        hhi = sum(w * w for w in weights) if weights else 1.0
        div_base = int(round((1.0 - hhi) * 85 + min(15, num_sectors * 4)))
        diversification_score = max(15, min(98, div_base))

    total_pnl = round(total_portfolio_value - starting_balance, 2)
    total_pnl_pct = round((total_pnl / starting_balance) * 100, 2) if starting_balance > 0 else 0.0
    port_dd: Optional[float] = round(weighted_dd_sum / weighted_dd_den, 2) if weighted_dd_den > 0 else None

    return PortfolioResponse(
        starting_balance=starting_balance,
        cash_balance=round(cash_balance, 2),
        invested_value=round(total_invested, 2),
        current_holdings_value=round(total_holdings_val, 2),
        total_portfolio_value=total_portfolio_value,
        total_pnl_amount=total_pnl,
        total_pnl_percent=total_pnl_pct,
        position_size_limit_pct=POSITION_SIZE_LIMIT_PCT,
        diversification_score=diversification_score,
        portfolio_max_drawdown_pct=port_dd,
        holdings=holdings_views,
        sector_exposure=sector_exposure,
        risk_warnings=warnings,
        timestamp=now_ist_iso(),
    )


def add_to_portfolio(req: PortfolioAddRequest) -> PortfolioResponse:
    base_ticker, _ = normalize_ticker(req.ticker)
    detail = fetch_stock_detail(base_ticker)
    if not detail or not detail.current_price or detail.current_price <= 0:
        raise HTTPException(status_code=404, detail=f"Unable to resolve valid price for ticker '{req.ticker}'.")

    price = float(detail.current_price)
    if req.shares is not None:
        shares = int(req.shares)
    elif req.allocation_amount is not None:
        shares = int(req.allocation_amount // price)
        if shares < 1:
            raise HTTPException(
                status_code=400,
                detail=f"Allocation ₹{req.allocation_amount:,.2f} is below 1 share price of ₹{price:,.2f} for {base_ticker}.",
            )
    else:
        raise HTTPException(status_code=400, detail="Provide either 'shares' or 'allocation_amount'.")

    cost = round(shares * price, 2)
    state = get_portfolio_state()
    cash = float(state.get("cash_balance", STARTING_CASH))
    if cost > cash:
        raise HTTPException(
            status_code=400,
            detail=f"Insufficient virtual cash (₹{cash:,.2f} available) for {shares} shares of {base_ticker} (₹{cost:,.2f}).",
        )

    holdings: List[Dict[str, Any]] = state.get("holdings", [])
    existing = next((h for h in holdings if h["ticker"].upper() == base_ticker), None)
    if existing:
        prev_shares = int(existing["shares"])
        prev_avg = float(existing["avg_buy_price"])
        new_total_shares = prev_shares + shares
        new_avg = ((prev_shares * prev_avg) + cost) / new_total_shares
        existing["shares"] = new_total_shares
        existing["avg_buy_price"] = round(new_avg, 2)
        existing["sector"] = detail.sector
        existing["company_name"] = detail.company_name
    else:
        holdings.append({
            "ticker": base_ticker,
            "company_name": detail.company_name,
            "sector": detail.sector,
            "shares": shares,
            "avg_buy_price": round(price, 2),
            "added_at": now_ist_iso(),
        })

    state["cash_balance"] = round(cash - cost, 2)
    state["holdings"] = holdings
    save_portfolio_state(state)
    return build_portfolio_view()


def remove_from_portfolio(ticker: str) -> PortfolioResponse:
    base_ticker, _ = normalize_ticker(ticker)
    state = get_portfolio_state()
    holdings: List[Dict[str, Any]] = state.get("holdings", [])
    target = next((h for h in holdings if h["ticker"].upper() == base_ticker), None)
    if not target:
        raise HTTPException(status_code=404, detail=f"{base_ticker} is not currently in your virtual portfolio.")

    detail = fetch_stock_detail(base_ticker)
    sell_price = float(detail.current_price) if (detail and detail.current_price) else float(target["avg_buy_price"])
    proceeds = round(int(target["shares"]) * sell_price, 2)

    state["cash_balance"] = round(float(state.get("cash_balance", 0.0)) + proceeds, 2)
    state["holdings"] = [h for h in holdings if h["ticker"].upper() != base_ticker]
    save_portfolio_state(state)
    return build_portfolio_view()


def reset_portfolio() -> PortfolioResponse:
    save_portfolio_state({
        "starting_balance": STARTING_CASH,
        "cash_balance": STARTING_CASH,
        "holdings": [],
    })
    return build_portfolio_view()
