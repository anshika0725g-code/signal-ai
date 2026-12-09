from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field


DataMode = Literal["LIVE_OR_DELAYED", "HISTORICAL", "DEMO_FALLBACK"]
VerificationStatus = Literal["verified", "partially_verified", "unverified"]
ForecastDirection = Literal["Bullish", "Neutral", "Bearish"]
RiskLevel = Literal["Low", "Moderate", "High"]
AIMode = Literal["GEMINI_LIVE", "DETERMINISTIC_FALLBACK"]


class MarketIndex(BaseModel):
    symbol: str
    name: str
    price: Optional[float] = None
    change: Optional[float] = None
    change_percent: Optional[float] = None
    data_mode: DataMode
    data_source: str
    timestamp: str


class StockSummaryCard(BaseModel):
    ticker: str
    yf_symbol: str
    company_name: str
    sector: str
    price: Optional[float] = None
    change: Optional[float] = None
    change_percent: Optional[float] = None
    market_cap: Optional[float] = None
    pe_ratio: Optional[float] = None
    data_mode: DataMode
    data_source: str
    timestamp: str


class MarketOverviewResponse(BaseModel):
    indices: List[MarketIndex]
    suggested_stocks: List[StockSummaryCard]
    market_status_note: str
    timestamp: str


class HistoricalPoint(BaseModel):
    date: str
    open: float
    high: float
    low: float
    close: float
    volume: int


class NewsItem(BaseModel):
    id: str
    title: str
    publisher: str
    url: Optional[str] = None
    published_at: str
    summary: Optional[str] = None
    source_type: Literal["yfinance_news", "user_shock_feed", "demo_reference"] = "yfinance_news"
    suspicious: bool = False
    injection_reasons: List[str] = Field(default_factory=list)
    verification_status: VerificationStatus = "partially_verified"


class StockMetrics(BaseModel):
    pe_ratio: Optional[float] = None
    forward_pe: Optional[float] = None
    pb_ratio: Optional[float] = None
    market_cap: Optional[float] = None
    fifty_two_week_high: Optional[float] = None
    fifty_two_week_low: Optional[float] = None
    dividend_yield: Optional[float] = None
    roe: Optional[float] = None
    profit_margin: Optional[float] = None
    revenue_growth: Optional[float] = None
    debt_to_equity: Optional[float] = None
    beta: Optional[float] = None
    return_1m_pct: Optional[float] = None
    return_3m_pct: Optional[float] = None
    annualized_volatility_pct: Optional[float] = None
    max_drawdown_3m_pct: Optional[float] = None


class StockDetailResponse(BaseModel):
    ticker: str
    yf_symbol: str
    company_name: str
    exchange: str
    sector: str
    industry: str
    currency: str = "INR"
    current_price: Optional[float] = None
    previous_close: Optional[float] = None
    change: Optional[float] = None
    change_percent: Optional[float] = None
    day_high: Optional[float] = None
    day_low: Optional[float] = None
    volume: Optional[int] = None
    description: str
    metrics: StockMetrics
    news: List[NewsItem]
    data_mode: DataMode
    data_source: str
    data_notice: str
    timestamp: str


class StockHistoryResponse(BaseModel):
    ticker: str
    yf_symbol: str
    period: str
    points: List[HistoricalPoint]
    data_mode: DataMode
    data_source: str
    timestamp: str


class SourceItem(BaseModel):
    id: str
    name: str
    url: Optional[str] = None
    source_type: str
    retrieved_at: str
    checked: bool
    note: str


class ClaimVerification(BaseModel):
    claim: str
    agent: Literal["Bull Researcher", "Bear Researcher", "Judge Agent", "Shock Feed"]
    status: VerificationStatus
    source_ids: List[str]
    evidence_note: str


class SecurityAlert(BaseModel):
    item_id: str
    headline: str
    severity: Literal["HIGH", "MEDIUM", "LOW"]
    reason: str
    action_taken: str


class VerificationReport(BaseModel):
    overall_confidence: int = Field(ge=0, le=100)
    confidence_label: str
    sources: List[SourceItem]
    claims: List[ClaimVerification]
    security_alerts: List[SecurityAlert]
    untrusted_data_policy: str


class AgentFindings(BaseModel):
    agent_name: str
    stance: str
    headline: str
    summary: str
    key_points: List[str]
    confidence_note: str


class JudgeConclusion(BaseModel):
    headline: str
    balanced_thesis: str
    forecast_direction: ForecastDirection
    probability_estimate: int = Field(ge=5, le=95)
    probability_basis: str
    probability_disclaimer: str
    time_horizon: str
    risk_level: RiskLevel
    supporting_evidence: List[str]
    beginner_explanation: str


class ResearchReport(BaseModel):
    report_id: str
    ticker: str
    yf_symbol: str
    company_name: str
    sector: str
    analyzed_at: str
    current_price: Optional[float] = None
    price_change_pct: Optional[float] = None
    data_mode: DataMode
    data_source: str
    ai_mode: AIMode
    ai_model_label: str
    company_overview: str
    bull_agent: AgentFindings
    bear_agent: AgentFindings
    judge_agent: JudgeConclusion
    verification: VerificationReport
    applied_shock_ids: List[str] = Field(default_factory=list)
    educational_disclaimer: str


class AnalyzeRequest(BaseModel):
    ticker: str = Field(..., min_length=1, max_length=32)
    horizon: str = Field(default="3 Months", max_length=40)


class ShockFeedItem(BaseModel):
    id: str
    ticker: str
    headline: str
    content: str
    source_name: str = "User / External Feed"
    source_url: Optional[str] = None
    event_category: Literal["real_event", "unverified_rumor", "custom"] = "custom"
    submitted_at: str
    suspicious: bool = False
    injection_reasons: List[str] = Field(default_factory=list)
    verification_status: VerificationStatus = "unverified"
    verification_note: str = ""


class ShockAddRequest(BaseModel):
    ticker: str = Field(..., min_length=1, max_length=32)
    headline: str = Field(..., min_length=3, max_length=240)
    content: str = Field(..., min_length=3, max_length=3000)
    source_name: str = Field(default="External News / Analyst Feed", max_length=120)
    source_url: Optional[str] = Field(default=None, max_length=500)


class ShockRerunRequest(BaseModel):
    ticker: str = Field(..., min_length=1, max_length=32)
    baseline_report_id: Optional[str] = None


class ShockComparison(BaseModel):
    ticker: str
    before_direction: Optional[ForecastDirection] = None
    after_direction: ForecastDirection
    before_probability: Optional[int] = None
    after_probability: int
    probability_delta: int
    before_risk_level: Optional[RiskLevel] = None
    after_risk_level: RiskLevel
    before_confidence: Optional[int] = None
    after_confidence: int
    change_summary: str
    impact_breakdown: List[str]
    shock_verifications: List[Dict[str, Any]]


class ShockRerunResponse(BaseModel):
    before_report: Optional[ResearchReport] = None
    after_report: ResearchReport
    comparison: ShockComparison


class AnalysisHistoryItem(BaseModel):
    report_id: str
    ticker: str
    company_name: str
    sector: str
    analyzed_at: str
    forecast_direction: ForecastDirection
    probability_estimate: int
    risk_level: RiskLevel
    verification_confidence: int
    ai_mode: AIMode
    data_mode: DataMode
    current_price: Optional[float] = None


class PortfolioAddRequest(BaseModel):
    ticker: str = Field(..., min_length=1, max_length=32)
    shares: Optional[int] = Field(default=None, ge=1, le=100000)
    allocation_amount: Optional[float] = Field(default=None, gt=0, le=100000)


class PortfolioRemoveRequest(BaseModel):
    ticker: str = Field(..., min_length=1, max_length=32)


class PortfolioHoldingView(BaseModel):
    ticker: str
    company_name: str
    sector: str
    shares: int
    avg_buy_price: float
    current_price: float
    invested_value: float
    current_value: float
    pnl_amount: float
    pnl_percent: float
    allocation_pct: float
    max_drawdown_3m_pct: Optional[float] = None
    data_mode: DataMode
    added_at: str


class SectorExposure(BaseModel):
    sector: str
    value: float
    percentage: float


class PortfolioRiskWarning(BaseModel):
    severity: Literal["HIGH", "MEDIUM", "INFO"]
    title: str
    detail: str


class PortfolioResponse(BaseModel):
    starting_balance: float
    cash_balance: float
    invested_value: float
    current_holdings_value: float
    total_portfolio_value: float
    total_pnl_amount: float
    total_pnl_percent: float
    position_size_limit_pct: float
    diversification_score: int
    portfolio_max_drawdown_pct: Optional[float] = None
    holdings: List[PortfolioHoldingView]
    sector_exposure: List[SectorExposure]
    risk_warnings: List[PortfolioRiskWarning]
    timestamp: str
