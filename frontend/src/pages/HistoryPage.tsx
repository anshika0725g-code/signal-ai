import React, { useEffect, useState } from 'react';
import { ArrowRight, History, Search } from 'lucide-react';
import { api } from '../services/api';
import type { AnalysisHistoryItem, ForecastDirection } from '../types';
import { formatINR } from '../utils/format';

interface HistoryPageProps {
  onOpenReport: (reportId: string) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ onOpenReport }) => {
  const [items, setItems] = useState<AnalysisHistoryItem[]>([]);
  const [query, setQuery] = useState('');
  const [filterDir, setFilterDir] = useState<'ALL' | ForecastDirection>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getHistory()
      .then((res) => setItems(res))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = items.filter((it) => {
    const matchesQuery =
      !query.trim() ||
      it.ticker.toLowerCase().includes(query.toLowerCase()) ||
      it.company_name.toLowerCase().includes(query.toLowerCase()) ||
      it.sector.toLowerCase().includes(query.toLowerCase());
    const matchesDir = filterDir === 'ALL' || it.forecast_direction === filterDir;
    return matchesQuery && matchesDir;
  });

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
            <History className="w-4 h-4" />
            Research Archive
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">Analysis History</h1>
          <p className="text-xs text-slate-400 mt-1">
            Search, filter, and reopen previously generated multi-agent equity research reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', 'Bullish', 'Neutral', 'Bearish'] as const).map((dir) => (
            <button
              key={dir}
              onClick={() => setFilterDir(dir)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                filterDir === dir
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  : 'bg-white/[0.04] text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              {dir}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-card rounded-2xl p-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by ticker, company name, or sector..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090D14] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      {loading ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-400">
          Loading saved reports...
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center space-y-2">
          <p className="text-sm text-slate-300">No matching research reports found.</p>
          <p className="text-xs text-slate-500">
            Analyze any stock from the Dashboard or Stock Analysis page to populate history.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div
              key={item.report_id}
              className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-base text-white">{item.ticker}</span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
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
                <p className="text-sm font-semibold text-slate-200 line-clamp-1">
                  {item.company_name}
                </p>
                <p className="text-xs text-slate-400">{item.sector}</p>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/[0.06]">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Price: {formatINR(item.current_price)}</span>
                  <span>Verification: {item.verification_confidence}%</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Risk: {item.risk_level}</span>
                  <span className="font-mono">{item.analyzed_at}</span>
                </div>
                <button
                  onClick={() => onOpenReport(item.report_id)}
                  className="w-full mt-1 py-2.5 rounded-xl bg-white/[0.06] hover:bg-emerald-500/20 hover:text-emerald-300 text-xs font-semibold text-white border border-white/10 transition inline-flex items-center justify-center gap-1.5"
                >
                  Open Full Report
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
