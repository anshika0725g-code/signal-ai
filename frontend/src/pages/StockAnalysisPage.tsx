import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Briefcase,
  ExternalLink,
  Newspaper,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DataModeBadge } from '../components/DataBadge';
import { api } from '../services/api';
import type {
  StockDetailResponse,
  StockHistoryResponse,
} from '../types';
import { formatINR, formatMarketCap, formatPercent } from '../utils/format';

interface StockAnalysisPageProps {
  ticker: string;
  onChangeTicker: (ticker: string) => void;
  onRunAnalysis: (ticker: string, horizon: string) => void;
  analyzing: boolean;
  onAddedToPortfolio: () => void;
}

const PERIODS = ['1mo', '3mo', '6mo', '1y'] as const;

export const StockAnalysisPage: React.FC<StockAnalysisPageProps> = ({
  ticker,
  onChangeTicker,
  onRunAnalysis,
  analyzing,
  onAddedToPortfolio,
}) => {
  const [searchTerm, setSearchTerm] = useState(ticker);
  const [detail, setDetail] = useState<StockDetailResponse | null>(null);
  const [history, setHistory] = useState<StockHistoryResponse | null>(null);
  const [period, setPeriod] = useState<string>('3mo');
  const [horizon, setHorizon] = useState<string>('3 Months');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [portfolioMsg, setPortfolioMsg] = useState<string | null>(null);
  const [addingPortfolio, setAddingPortfolio] = useState(false);

  useEffect(() => {
    setSearchTerm(ticker);
    let mounted = true;
    setLoading(true);
    setError(null);
    setPortfolioMsg(null);

    Promise.all([api.getStockDetail(ticker), api.getStockHistory(ticker, period)])
      .then(([d, h]) => {
        if (!mounted) return;
        setDetail(d);
        setHistory(h);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Unable to fetch stock data.');
        setDetail(null);
        setHistory(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [ticker, period]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchTerm.trim().toUpperCase();
    if (cleaned) onChangeTicker(cleaned);
  };

  const handleQuickBuy = async () => {
    if (!detail) return;
    setAddingPortfolio(true);
    setPortfolioMsg(null);
    try {
      await api.addPortfolioPosition({ ticker: detail.ticker, allocation_amount: 15000 });
      setPortfolioMsg(`Added ₹15,000 virtual position in ${detail.ticker} to Paper Portfolio.`);
      onAddedToPortfolio();
    } catch (err) {
      setPortfolioMsg(err instanceof Error ? err.message : 'Could not add to portfolio.');
    } finally {
      setAddingPortfolio(false);
    }
  };

  const positive = (detail?.change ?? 0) >= 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Search Header */}
      <div className="glass-card rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Enter NSE ticker (e.g. RELIANCE, TCS, INFY, HDFCBANK)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090D14] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition"
          >
            Load
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {['RELIANCE', 'TCS', 'INFY', 'HDFCBANK'].map((t) => (
            <button
              key={t}
              onClick={() => onChangeTicker(t)}
              className={`px-3 py-2 rounded-xl text-xs font-mono font-semibold border transition ${
                ticker.toUpperCase() === t
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="glass-card rounded-2xl p-10 text-center space-y-3">
          <Activity className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
          <p className="text-sm text-slate-300">Fetching NSE market quotes, metrics &amp; history...</p>
        </div>
      )}

      {error && !loading && (
        <div className="glass-card rounded-2xl p-6 border border-red-500/30 text-red-300 space-y-2">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-5 h-5" />
            Unable to Load Ticker
          </div>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {detail && !loading && (
        <>
          {/* Main Quote Banner */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-white/10 font-mono text-xs font-bold text-white">
                    {detail.yf_symbol}
                  </span>
                  <span className="text-xs text-slate-400">
                    {detail.sector} · {detail.industry}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">{detail.company_name}</h1>
                <DataModeBadge
                  mode={detail.data_mode}
                  source={detail.data_source}
                  timestamp={detail.timestamp}
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="sm:text-right">
                  <p className="text-3xl font-extrabold font-mono text-white">
                    {formatINR(detail.current_price)}
                  </p>
                  <p
                    className={`text-sm font-mono font-semibold ${
                      positive ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {detail.change !== null ? `${detail.change >= 0 ? '+' : ''}₹${detail.change.toFixed(2)}` : ''}{' '}
                    ({formatPercent(detail.change_percent)})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={horizon}
                    onChange={(e) => setHorizon(e.target.value)}
                    className="px-3 py-3 rounded-xl bg-[#090D14] border border-white/10 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="1 Month">Horizon: 1 Month</option>
                    <option value="3 Months">Horizon: 3 Months</option>
                    <option value="6 Months">Horizon: 6 Months</option>
                  </select>
                  <button
                    onClick={() => onRunAnalysis(detail.ticker, horizon)}
                    disabled={analyzing}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition shadow-lg shadow-emerald-500/20 disabled:opacity-60"
                  >
                    <Sparkles className={`w-4 h-4 ${analyzing ? 'animate-spin' : ''}`} />
                    {analyzing ? 'Running 3-Agent Desk...' : 'ANALYSE STOCK'}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
              <p className="text-xs text-slate-400">{detail.data_notice}</p>
              <button
                onClick={handleQuickBuy}
                disabled={addingPortfolio}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-white border border-white/10 transition"
              >
                <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
                {addingPortfolio ? 'Adding...' : 'Simulate ₹15,000 Paper Buy'}
              </button>
            </div>
            {portfolioMsg && (
              <div className="text-xs px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                {portfolioMsg}
              </div>
            )}
          </div>

          {/* Chart & Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Historical Price Chart */}
            <div className="lg:col-span-8 glass-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-white">Historical Price Action</h2>
                  <p className="text-xs text-slate-400">
                    Closing price series ({history?.data_source || detail.data_source})
                  </p>
                </div>
                <div className="flex items-center gap-1 bg-[#090D14] p-1 rounded-xl border border-white/10">
                  {PERIODS.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPeriod(p)}
                      className={`px-3 py-1 rounded-lg text-xs font-mono font-semibold transition ${
                        period === p
                          ? 'bg-emerald-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {p.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-72 w-full">
                {history && history.points.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={history.points}>
                      <defs>
                        <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="5%"
                            stopColor={positive ? '#10b981' : '#ef4444'}
                            stopOpacity={0.35}
                          />
                          <stop
                            offset="95%"
                            stopColor={positive ? '#10b981' : '#ef4444'}
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis
                        dataKey="date"
                        stroke="#64748b"
                        tick={{ fontSize: 11 }}
                        minTickGap={24}
                      />
                      <YAxis
                        domain={['auto', 'auto']}
                        stroke="#64748b"
                        tick={{ fontSize: 11 }}
                        tickFormatter={(v) => `₹${v}`}
                        width={70}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0c1018',
                          borderColor: 'rgba(255,255,255,0.12)',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                        formatter={(value: number) => [formatINR(value), 'Close']}
                      />
                      <Area
                        type="monotone"
                        dataKey="close"
                        stroke={positive ? '#10b981' : '#ef4444'}
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#priceFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-slate-500">
                    Historical chart unavailable.
                  </div>
                )}
              </div>
            </div>

            {/* Financial Metrics */}
            <div className="lg:col-span-4 glass-card rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-white">Key Fundamental &amp; Risk Metrics</h2>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: 'Market Cap', value: formatMarketCap(detail.metrics.market_cap) },
                  {
                    label: 'Trailing P/E',
                    value: detail.metrics.pe_ratio ? `${detail.metrics.pe_ratio.toFixed(2)}x` : 'N/A',
                  },
                  {
                    label: 'Price / Book',
                    value: detail.metrics.pb_ratio ? `${detail.metrics.pb_ratio.toFixed(2)}x` : 'N/A',
                  },
                  { label: 'ROE', value: formatPercent(detail.metrics.roe, true) },
                  { label: 'Profit Margin', value: formatPercent(detail.metrics.profit_margin, true) },
                  {
                    label: 'Revenue Growth',
                    value: formatPercent(detail.metrics.revenue_growth, true),
                  },
                  {
                    label: '52W High / Low',
                    value: `${formatINR(detail.metrics.fifty_two_week_high)} / ${formatINR(detail.metrics.fifty_two_week_low)}`,
                  },
                  {
                    label: '3M Return',
                    value: formatPercent(detail.metrics.return_3m_pct),
                  },
                  {
                    label: '3M Max Drawdown',
                    value:
                      detail.metrics.max_drawdown_3m_pct !== null
                        ? `-${detail.metrics.max_drawdown_3m_pct.toFixed(2)}%`
                        : 'N/A',
                  },
                  {
                    label: 'Volatility (Ann.)',
                    value:
                      detail.metrics.annualized_volatility_pct !== null
                        ? `${detail.metrics.annualized_volatility_pct.toFixed(1)}%`
                        : 'N/A',
                  },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="p-3 rounded-xl bg-[#090D14] border border-white/[0.06]"
                  >
                    <p className="text-[11px] text-slate-400">{m.label}</p>
                    <p className="font-mono font-semibold text-white text-xs mt-1">{m.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Company Overview + News */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-3">
              <h2 className="text-lg font-bold text-white">Company Profile</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{detail.description}</p>
            </div>

            <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Newspaper className="w-5 h-5 text-sky-400" />
                  <h2 className="text-lg font-bold text-white">Recent Company News</h2>
                </div>
                <span className="text-[11px] text-slate-500">External headlines screened as untrusted</span>
              </div>

              {detail.news.length === 0 ? (
                <p className="text-sm text-slate-400">
                  No recent company news headlines returned by Yahoo Finance for {detail.yf_symbol}.
                </p>
              ) : (
                <div className="space-y-3">
                  {detail.news.map((n) => (
                    <div
                      key={n.id}
                      className="p-4 rounded-xl bg-[#090D14] border border-white/[0.07] space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-white">{n.title}</p>
                        {n.url && (
                          <a
                            href={n.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sky-400 hover:text-sky-300 shrink-0"
                            title="Open source URL"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                        <span>{n.publisher}</span>
                        <span>•</span>
                        <span>{n.published_at}</span>
                        <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
                          {n.verification_status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
