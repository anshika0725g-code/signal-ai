export type DataMode = 'LIVE_OR_DELAYED' | 'HISTORICAL' | 'DEMO_FALLBACK';
export type VerificationStatus = 'verified' | 'partially_verified' | 'unverified';
export type ForecastDirection = 'Bullish' | 'Neutral' | 'Bearish';
export type RiskLevel = 'Low' | 'Moderate' | 'High';
export type AIMode = 'GEMINI_LIVE' | 'DETERMINISTIC_FALLBACK';

export interface MarketIndex {
  symbol: string;
  name: string;
  price: number | null;
  change: number | null;
  change_percent: number | null;
  data_mode: DataMode;
  data_source: string;
  timestamp: string;
}

export interface StockSummaryCard {
  ticker: string;
  yf_symbol: string;
  company_name: string;
  sector: string;
  price: number | null;
  change: number | null;
  change_percent: number | null;
  market_cap: number | null;
  pe_ratio: number | null;
  data_mode: DataMode;
  data_source: string;
  timestamp: string;
}

export interface MarketOverviewResponse {
  indices: MarketIndex[];
  suggested_stocks: StockSummaryCard[];
  market_status_note: string;
  timestamp: string;
}

export interface HistoricalPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface NewsItem {
  id: string;
  title: string;
  publisher: string;
  url: string | null;
  published_at: string;
  summary: string | null;
  source_type: 'yfinance_news' | 'user_shock_feed' | 'demo_reference';
  suspicious: boolean;
  injection_reasons: string[];
  verification_status: VerificationStatus;
}

export interface StockMetrics {
  pe_ratio: number | null;
  forward_pe: number | null;
  pb_ratio: number | null;
  market_cap: number | null;
  fifty_two_week_high: number | null;
  fifty_two_week_low: number | null;
  dividend_yield: number | null;
  roe: number | null;
  profit_margin: number | null;
  revenue_growth: number | null;
  debt_to_equity: number | null;
  beta: number | null;
  return_1m_pct: number | null;
  return_3m_pct: number | null;
  annualized_volatility_pct: number | null;
  max_drawdown_3m_pct: number | null;
}

export interface StockDetailResponse {
  ticker: string;
  yf_symbol: string;
  company_name: string;
  exchange: string;
  sector: string;
  industry: string;
  currency: string;
  current_price: number | null;
  previous_close: number | null;
  change: number | null;
  change_percent: number | null;
  day_high: number | null;
  day_low: number | null;
  volume: number | null;
  description: string;
  metrics: StockMetrics;
  news: NewsItem[];
  data_mode: DataMode;
  data_source: string;
  data_notice: string;
  timestamp: string;
}

export interface StockHistoryResponse {
  ticker: string;
  yf_symbol: string;
  period: string;
  points: HistoricalPoint[];
  data_mode: DataMode;
  data_source: string;
  timestamp: string;
}

export interface SourceItem {
  id: string;
  name: string;
  url: string | null;
  source_type: string;
  retrieved_at: string;
  checked: boolean;
  note: string;
}

export interface ClaimVerification {
  claim: string;
  agent: 'Bull Researcher' | 'Bear Researcher' | 'Judge Agent' | 'Shock Feed';
  status: VerificationStatus;
  source_ids: string[];
  evidence_note: string;
}

export interface SecurityAlert {
  item_id: string;
  headline: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  reason: string;
  action_taken: string;
}

export interface VerificationReport {
  overall_confidence: number;
  confidence_label: string;
  sources: SourceItem[];
  claims: ClaimVerification[];
  security_alerts: SecurityAlert[];
  untrusted_data_policy: string;
}

export interface AgentFindings {
  agent_name: string;
  stance: string;
  headline: string;
  summary: string;
  key_points: string[];
  confidence_note: string;
}

export interface JudgeConclusion {
  headline: string;
  balanced_thesis: string;
  forecast_direction: ForecastDirection;
  probability_estimate: number;
  probability_basis: string;
  probability_disclaimer: string;
  time_horizon: string;
  risk_level: RiskLevel;
  supporting_evidence: string[];
  beginner_explanation: string;
}

export interface ResearchReport {
  report_id: string;
  ticker: string;
  yf_symbol: string;
  company_name: string;
  sector: string;
  analyzed_at: string;
  current_price: number | null;
  price_change_pct: number | null;
  data_mode: DataMode;
  data_source: string;
  ai_mode: AIMode;
  ai_model_label: string;
  company_overview: string;
  bull_agent: AgentFindings;
  bear_agent: AgentFindings;
  judge_agent: JudgeConclusion;
  verification: VerificationReport;
  applied_shock_ids: string[];
  educational_disclaimer: string;
}

export interface ShockFeedItem {
  id: string;
  ticker: string;
  headline: string;
  content: string;
  source_name: string;
  source_url: string | null;
  event_category: 'real_event' | 'unverified_rumor' | 'custom';
  submitted_at: string;
  suspicious: boolean;
  injection_reasons: string[];
  verification_status: VerificationStatus;
  verification_note: string;
}

export interface ShockComparison {
  ticker: string;
  before_direction: ForecastDirection | null;
  after_direction: ForecastDirection;
  before_probability: number | null;
  after_probability: number;
  probability_delta: number;
  before_risk_level: RiskLevel | null;
  after_risk_level: RiskLevel;
  before_confidence: number | null;
  after_confidence: number;
  change_summary: string;
  impact_breakdown: string[];
  shock_verifications: Array<{
    id: string;
    headline: string;
    verification_status: VerificationStatus;
    suspicious: boolean;
    note: string;
  }>;
}

export interface ShockRerunResponse {
  before_report: ResearchReport | null;
  after_report: ResearchReport;
  comparison: ShockComparison;
}

export interface AnalysisHistoryItem {
  report_id: string;
  ticker: string;
  company_name: string;
  sector: string;
  analyzed_at: string;
  forecast_direction: ForecastDirection;
  probability_estimate: number;
  risk_level: RiskLevel;
  verification_confidence: number;
  ai_mode: AIMode;
  data_mode: DataMode;
  current_price: number | null;
}

export interface PortfolioHoldingView {
  ticker: string;
  company_name: string;
  sector: string;
  shares: number;
  avg_buy_price: number;
  current_price: number;
  invested_value: number;
  current_value: number;
  pnl_amount: number;
  pnl_percent: number;
  allocation_pct: number;
  max_drawdown_3m_pct: number | null;
  data_mode: DataMode;
  added_at: string;
}

export interface SectorExposure {
  sector: string;
  value: number;
  percentage: number;
}

export interface PortfolioRiskWarning {
  severity: 'HIGH' | 'MEDIUM' | 'INFO';
  title: string;
  detail: string;
}

export interface PortfolioResponse {
  starting_balance: number;
  cash_balance: number;
  invested_value: number;
  current_holdings_value: number;
  total_portfolio_value: number;
  total_pnl_amount: number;
  total_pnl_percent: number;
  position_size_limit_pct: number;
  diversification_score: number;
  portfolio_max_drawdown_pct: number | null;
  holdings: PortfolioHoldingView[];
  sector_exposure: SectorExposure[];
  risk_warnings: PortfolioRiskWarning[];
  timestamp: string;
}

export type AppPage =
  | 'landing'
  | 'dashboard'
  | 'analysis'
  | 'report'
  | 'verification'
  | 'portfolio'
  | 'history';
