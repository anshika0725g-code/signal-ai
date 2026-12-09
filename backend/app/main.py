import os
import uuid
from typing import List

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from app.models import (
    AnalysisHistoryItem,
    AnalyzeRequest,
    MarketOverviewResponse,
    PortfolioAddRequest,
    PortfolioRemoveRequest,
    PortfolioResponse,
    ResearchReport,
    ShockAddRequest,
    ShockFeedItem,
    ShockRerunRequest,
    ShockRerunResponse,
    StockDetailResponse,
    StockHistoryResponse,
)
from app.services.agents import build_shock_comparison, generate_research_report
from app.services.market_data import (
    fetch_market_overview,
    fetch_stock_detail,
    fetch_stock_history,
    normalize_ticker,
    now_ist_iso,
)
from app.services.portfolio import (
    add_to_portfolio,
    build_portfolio_view,
    remove_from_portfolio,
    reset_portfolio,
)
from app.services.storage import (
    add_shock_item,
    clear_shocks_for_ticker,
    get_latest_report_for_ticker,
    get_report_by_id,
    get_shocks_for_ticker,
    list_reports,
    save_report,
)
from app.services.verification import assess_shock_item

load_dotenv()

app = FastAPI(
    title="SIGNAL AI API",
    description="Autonomous multi-agent Indian stock market research platform (Educational MVP).",
    version="1.0.0",
)

cors_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check():
    has_gemini = bool(os.getenv("GEMINI_API_KEY", "").strip())
    return {
        "status": "ok",
        "service": "SIGNAL AI Backend",
        "ai_mode": "GEMINI_LIVE" if has_gemini else "DETERMINISTIC_FALLBACK",
        "gemini_configured": has_gemini,
        "timestamp": now_ist_iso(),
    }


@app.get("/api/market/overview", response_model=MarketOverviewResponse)
def get_market_overview():
    return fetch_market_overview()


@app.get("/api/stock/{ticker}", response_model=StockDetailResponse)
def get_stock_detail(ticker: str):
    detail = fetch_stock_detail(ticker)
    if not detail:
        raise HTTPException(
            status_code=404,
            detail=f"Could not retrieve market data for ticker '{ticker}'. Try an NSE symbol like RELIANCE, TCS, INFY, HDFCBANK, ICICIBANK, or SBIN.",
        )
    return detail


@app.get("/api/stock/{ticker}/history", response_model=StockHistoryResponse)
def get_stock_history(ticker: str, period: str = Query(default="3mo")):
    hist = fetch_stock_history(ticker, period=period)
    if not hist.points:
        raise HTTPException(
            status_code=404,
            detail=f"No historical price series available for '{ticker}'.",
        )
    return hist


@app.post("/api/analyze", response_model=ResearchReport)
def analyze_stock(req: AnalyzeRequest):
    base_ticker, _ = normalize_ticker(req.ticker)
    detail = fetch_stock_detail(base_ticker)
    if not detail:
        raise HTTPException(
            status_code=404,
            detail=f"Unable to analyze '{req.ticker}': market data not found.",
        )
    shocks = get_shocks_for_ticker(base_ticker)
    report = generate_research_report(detail, shocks=shocks, horizon=req.horizon)
    save_report(report)
    return report


@app.get("/api/history", response_model=List[AnalysisHistoryItem])
def get_analysis_history():
    reports = list_reports()
    return [
        AnalysisHistoryItem(
            report_id=r.report_id,
            ticker=r.ticker,
            company_name=r.company_name,
            sector=r.sector,
            analyzed_at=r.analyzed_at,
            forecast_direction=r.judge_agent.forecast_direction,
            probability_estimate=r.judge_agent.probability_estimate,
            risk_level=r.judge_agent.risk_level,
            verification_confidence=r.verification.overall_confidence,
            ai_mode=r.ai_mode,
            data_mode=r.data_mode,
            current_price=r.current_price,
        )
        for r in reports
    ]


@app.get("/api/history/{report_id}", response_model=ResearchReport)
def get_single_report(report_id: str):
    report = get_report_by_id(report_id)
    if not report:
        raise HTTPException(status_code=404, detail=f"Report '{report_id}' not found.")
    return report


@app.get("/api/portfolio", response_model=PortfolioResponse)
def get_portfolio():
    return build_portfolio_view()


@app.post("/api/portfolio", response_model=PortfolioResponse)
def post_portfolio(req: PortfolioAddRequest):
    return add_to_portfolio(req)


@app.post("/api/portfolio/remove", response_model=PortfolioResponse)
def post_portfolio_remove(req: PortfolioRemoveRequest):
    return remove_from_portfolio(req.ticker)


@app.post("/api/portfolio/reset", response_model=PortfolioResponse)
def post_portfolio_reset():
    return reset_portfolio()


@app.get("/api/market-shock/{ticker}", response_model=List[ShockFeedItem])
def get_market_shock_feed(ticker: str):
    base_ticker, _ = normalize_ticker(ticker)
    return get_shocks_for_ticker(base_ticker)


@app.post("/api/market-shock", response_model=List[ShockFeedItem])
def add_market_shock(req: ShockAddRequest):
    base_ticker, _ = normalize_ticker(req.ticker)
    suspicious, reasons, status, note, category = assess_shock_item(
        headline=req.headline,
        content=req.content,
        source_name=req.source_name,
        source_url=req.source_url,
    )
    item = ShockFeedItem(
        id=f"shock-{uuid.uuid4().hex[:8]}",
        ticker=base_ticker,
        headline=req.headline.strip(),
        content=req.content.strip(),
        source_name=req.source_name.strip(),
        source_url=req.source_url.strip() if req.source_url else None,
        event_category=category,
        submitted_at=now_ist_iso(),
        suspicious=suspicious,
        injection_reasons=reasons,
        verification_status=status,
        verification_note=note,
    )
    return add_shock_item(item)


@app.post("/api/market-shock/clear/{ticker}")
def clear_market_shocks(ticker: str):
    base_ticker, _ = normalize_ticker(ticker)
    clear_shocks_for_ticker(base_ticker)
    return {"status": "cleared", "ticker": base_ticker}


@app.post("/api/market-shock/rerun", response_model=ShockRerunResponse)
def rerun_with_market_shock(req: ShockRerunRequest):
    base_ticker, _ = normalize_ticker(req.ticker)
    detail = fetch_stock_detail(base_ticker)
    if not detail:
        raise HTTPException(status_code=404, detail=f"Unable to resolve stock '{req.ticker}'.")

    before_report = (
        get_report_by_id(req.baseline_report_id)
        if req.baseline_report_id
        else get_latest_report_for_ticker(base_ticker)
    )
    shocks = get_shocks_for_ticker(base_ticker)
    horizon = before_report.judge_agent.time_horizon if before_report else "3 Months"
    after_report = generate_research_report(detail, shocks=shocks, horizon=horizon)
    save_report(after_report)

    comparison = build_shock_comparison(before_report, after_report, shocks)
    return ShockRerunResponse(
        before_report=before_report,
        after_report=after_report,
        comparison=comparison,
    )
