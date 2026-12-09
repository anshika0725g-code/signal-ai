import type {
  AnalysisHistoryItem,
  MarketOverviewResponse,
  PortfolioResponse,
  ResearchReport,
  ShockFeedItem,
  ShockRerunResponse,
  StockDetailResponse,
  StockHistoryResponse,
} from '../types';

const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) msg = String(body.detail);
    } catch {
      // ignore json parse error
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () =>
    request<{ status: string; ai_mode: string; gemini_configured: boolean; timestamp: string }>(
      '/health'
    ),

  getMarketOverview: () => request<MarketOverviewResponse>('/market/overview'),

  getStockDetail: (ticker: string) =>
    request<StockDetailResponse>(`/stock/${encodeURIComponent(ticker.trim())}`),

  getStockHistory: (ticker: string, period = '3mo') =>
    request<StockHistoryResponse>(
      `/stock/${encodeURIComponent(ticker.trim())}/history?period=${encodeURIComponent(period)}`
    ),

  analyzeStock: (ticker: string, horizon = '3 Months') =>
    request<ResearchReport>('/analyze', {
      method: 'POST',
      body: JSON.stringify({ ticker, horizon }),
    }),

  getHistory: () => request<AnalysisHistoryItem[]>('/history'),

  getReportById: (reportId: string) =>
    request<ResearchReport>(`/history/${encodeURIComponent(reportId)}`),

  getPortfolio: () => request<PortfolioResponse>('/portfolio'),

  addPortfolioPosition: (payload: {
    ticker: string;
    shares?: number;
    allocation_amount?: number;
  }) =>
    request<PortfolioResponse>('/portfolio', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  removePortfolioPosition: (ticker: string) =>
    request<PortfolioResponse>('/portfolio/remove', {
      method: 'POST',
      body: JSON.stringify({ ticker }),
    }),

  resetPortfolio: () =>
    request<PortfolioResponse>('/portfolio/reset', {
      method: 'POST',
    }),

  getShockFeed: (ticker: string) =>
    request<ShockFeedItem[]>(`/market-shock/${encodeURIComponent(ticker.trim())}`),

  addMarketShock: (payload: {
    ticker: string;
    headline: string;
    content: string;
    source_name: string;
    source_url?: string;
  }) =>
    request<ShockFeedItem[]>('/market-shock', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  clearMarketShocks: (ticker: string) =>
    request<{ status: string; ticker: string }>(
      `/market-shock/clear/${encodeURIComponent(ticker.trim())}`,
      { method: 'POST' }
    ),

  rerunWithMarketShock: (ticker: string, baselineReportId?: string) =>
    request<ShockRerunResponse>('/market-shock/rerun', {
      method: 'POST',
      body: JSON.stringify({ ticker, baseline_report_id: baselineReportId }),
    }),
};
