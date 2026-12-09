import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  History,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import { DataModeBadge } from '../components/DataBadge';
import { api } from '../services/api';
import type {
  AnalysisHistoryItem,
  AppPage,
  MarketOverviewResponse,
} from '../types';
import { formatINR, formatMarketCap, formatPercent } from '../utils/format';

interface DashboardPageProps {
  onSelectStock: (ticker: string) => void;
  onAnalyzeStock: (ticker: string) => void;
  onOpenReport: (reportId: string) => void;
  onNavigate: (page: AppPage) => void;
}

const POPULAR_CHIPS = ['RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ICICIBANK', 'SBIN', 'TATAMOTORS', 'ITC'];

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onSelectStock,
  onAnalyzeStock,
  onOpenReport,
  onNavigate,
}) => {
  const [overview, setOverview] = useState<MarketOverviewResponse | null>(null);
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, hist] = await Promise.all([api.getMarketOverview(), api.getHistory()]);
      setOverview(ov);
      setHistory(hist);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load market dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim().toUpperCase();
    if (!trimmed) return;
    onSelectStock(trimmed);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Top Search & Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Indian Market Research Desk</h1>
          <p className="text-sm text-slate-400 mt-1">
            {overview?.market_status_note || 'Loading NSE & BSE market pulse...'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onNavigate('portfolio')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-white transition"
          >
            <Briefcase className="w-4 h-4 text-emerald-400" />
            Paper Portfolio
          </button>
          <button
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-white transition"
          >
            <History className="w-4 h-4 text-sky-400" />
            Reports ({history.length})
          </button>
          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-slate-300 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search NSE ticker (e.g., RELIANCE, TCS, INFY, HDFCBANK, TATAMOTORS, SBIN)..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#090D14] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition shrink-0"
          >
            Inspect Stock
          </button>
        </form>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500">Quick tickers:</span>
          {POPULAR_CHIPS.map((sym) => (
            <button
              key={sym}
              onClick={() => onSelectStock(sym)}
              className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-emerald-500/15 hover:text-emerald-300 border border-white/[0.08] text-slate-300 font-mono transition"
            >
              {sym}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Indices */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Benchmark Indices</h2>
          {overview && (
            <span className="text-xs text-slate-500 font-mono">Updated: {overview.timestamp}</span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loading && !overview
            ? [1, 2].map((i) => (
                <div key={i} className="glass-card rounded-2xl p-5 h-32 animate-pulse" />
              ))
            : overview?.indices.map((idx) => {
                const pos = (idx.change ?? 0) >= 0;
                return (
                  <div key={idx.symbol} className="glass-card rounded-2xl p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono text-slate-400">{idx.symbol}</span>
                        <h3 className="text-lg font-bold text-white">{idx.name}</h3>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          pos
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-red-500/15 text-red-300'
                        }`}
                      >
                        {pos ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowDownRight className="w-3.5 h-3.5" />
                        )}
                        {formatPercent(idx.change_percent)}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-3">
                      <span className="text-2xl font-bold font-mono text-white">
                        {idx.price !== null
                          ? idx.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })
                          : 'N/A'}
                      </span>
                      <span
                        className={`text-sm font-mono ${
                          pos ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {idx.change !== null ? `${idx.change >= 0 ? '+' : ''}${idx.change.toFixed(2)}` : ''}
                      </span>
                    </div>

                    <DataModeBadge mode={idx.data_mode} source={idx.data_source} />
                  </div>
                );
              })}
        </div>
      </section>

      {/* Suggested Stocks */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Featured NSE Leaders</h2>
          <span className="text-xs text-slate-400">Click to inspect charts or launch 3-agent AI desk</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading && !overview
            ? [1, 2, 3, 4].map((i) => (
                <div key={i} className="glass-card rounded-2xl p-5 h-44 animate-pulse" />
              ))
            : overview?.suggested_stocks.map((st) => {
                const pos = (st.change ?? 0) >= 0;
                return (
                  <div
                    key={st.ticker}
                    className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold font-mono text-white">{st.ticker}</span>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            pos
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-red-500/15 text-red-300'
                          }`}
                        >
                          {formatPercent(st.change_percent)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{st.company_name}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{st.sector}</p>
                    </div>

                    <div>
                      <p className="text-xl font-bold font-mono text-white">
                        {formatINR(st.price)}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                        <span>P/E: {st.pe_ratio ? `${st.pe_ratio.toFixed(1)}x` : 'N/A'}</span>
                        <span>MCap: {formatMarketCap(st.market_cap)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => onSelectStock(st.ticker)}
                        className="flex-1 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-white transition"
                      >
                        Metrics
                      </button>
                      <button
                        onClick={() => onAnalyzeStock(st.ticker)}
                        className="flex-1 py-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-xs font-semibold text-emerald-300 border border-emerald-500/30 transition inline-flex items-center justify-center gap-1"
                      >
                        <Sparkles className="w-3 h-3" />
                        Analyse
                      </button>
                    </div>
                  </div>
                );
              })}
        </div>
      </section>

      {/* Recent Analyses */}
      <section className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-semibold text-white">Recent AI Research Reports</h2>
          </div>
          {history.length > 0 && (
            <button
              onClick={() => onNavigate('history')}
              className="text-xs text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 font-medium"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 p-6 text-center space-y-2">
            <p className="text-sm text-slate-300">No AI research reports generated yet.</p>
            <p className="text-xs text-slate-500">
              Select any NSE stock above and click &ldquo;Analyse&rdquo; to launch the 3-agent
              Bull / Bear / Judge desk.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {history.slice(0, 6).map((item) => (
              <button
                key={item.report_id}
                onClick={() => onOpenReport(item.report_id)}
                className="text-left p-4 rounded-xl bg-[#090D14] hover:bg-white/[0.04] border border-white/[0.08] transition space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-sm text-white">{item.ticker}</span>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      item.forecast_direction === 'Bullish'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : item.forecast_direction === 'Bearish'
                          ? 'bg-red-500/15 text-red-300'
                          : 'bg-slate-700/60 text-slate-300'
                    }`}
                  >
                    {item.forecast_direction} · {item.probability_estimate}%
                  </span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-1">{item.company_name}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Risk: {item.risk_level}</span>
                  <span>{item.analyzed_at}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
