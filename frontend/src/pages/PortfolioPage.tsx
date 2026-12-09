import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  PieChart as PieChartIcon,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { api } from '../services/api';
import type { PortfolioResponse } from '../types';
import { formatINR, formatPercent } from '../utils/format';

interface PortfolioPageProps {
  onSelectStock: (ticker: string) => void;
  refreshSignal?: number;
}

const CHART_COLORS = ['#10b981', '#38bdf8', '#f59e0b', '#a78bfa', '#f43f5e', '#14b8a6'];

export const PortfolioPage: React.FC<PortfolioPageProps> = ({
  onSelectStock,
  refreshSignal = 0,
}) => {
  const [portfolio, setPortfolio] = useState<PortfolioResponse | null>(null);
  const [tickerInput, setTickerInput] = useState('RELIANCE');
  const [mode, setMode] = useState<'amount' | 'shares'>('amount');
  const [valueInput, setValueInput] = useState('20000');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPortfolio = async () => {
    setLoading(true);
    try {
      const data = await api.getPortfolio();
      setPortfolio(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load portfolio.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortfolio();
  }, [refreshSignal]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(valueInput);
    if (!tickerInput.trim() || Number.isNaN(num) || num <= 0) {
      setError('Enter a valid ticker and positive amount/shares.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const updated = await api.addPortfolioPosition(
        mode === 'amount'
          ? { ticker: tickerInput.trim().toUpperCase(), allocation_amount: num }
          : { ticker: tickerInput.trim().toUpperCase(), shares: Math.floor(num) }
      );
      setPortfolio(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add position.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (ticker: string) => {
    setError(null);
    try {
      const updated = await api.removePortfolioPosition(ticker);
      setPortfolio(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove position.');
    }
  };

  const handleReset = async () => {
    setError(null);
    try {
      const updated = await api.resetPortfolio();
      setPortfolio(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset portfolio.');
    }
  };

  const pnlPos = (portfolio?.total_pnl_amount ?? 0) >= 0;

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <Briefcase className="w-4 h-4" />
            Educational Paper Portfolio &amp; Risk Desk
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Virtual ₹1,00,000 Portfolio Simulator
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            No real money or brokerage integration. Monitors 25% position size limits, sector
            concentration, and 3-month max drawdown.
          </p>
        </div>

        <button
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-slate-300 transition self-start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset ₹1,00,000 Balance
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Top Metric Cards */}
      {portfolio && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="glass-card rounded-2xl p-4">
            <p className="text-xs text-slate-400">Total Virtual Value</p>
            <p className="text-xl font-bold font-mono text-white mt-1">
              {formatINR(portfolio.total_portfolio_value)}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Start: {formatINR(portfolio.starting_balance)}
            </p>
          </div>

          <div className="glass-card rounded-2xl p-4">
            <p className="text-xs text-slate-400">Available Virtual Cash</p>
            <p className="text-xl font-bold font-mono text-emerald-300 mt-1">
              {formatINR(portfolio.cash_balance)}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Invested: {formatINR(portfolio.invested_value)}
            </p>
          </div>

          <div className="glass-card rounded-2xl p-4">
            <p className="text-xs text-slate-400">Estimated P&amp;L</p>
            <p
              className={`text-xl font-bold font-mono mt-1 ${
                pnlPos ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {pnlPos ? '+' : ''}
              {formatINR(portfolio.total_pnl_amount)}
            </p>
            <p className={`text-[11px] font-mono ${pnlPos ? 'text-emerald-300' : 'text-red-300'}`}>
              {formatPercent(portfolio.total_pnl_percent)}
            </p>
          </div>

          <div className="glass-card rounded-2xl p-4">
            <p className="text-xs text-slate-400">Diversification Score</p>
            <p className="text-xl font-bold font-mono text-sky-300 mt-1">
              {portfolio.diversification_score} / 100
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Position limit: {portfolio.position_size_limit_pct}% max
            </p>
          </div>

          <div className="glass-card rounded-2xl p-4">
            <p className="text-xs text-slate-400">Weighted 3M Max Drawdown</p>
            <p className="text-xl font-bold font-mono text-amber-300 mt-1">
              {portfolio.portfolio_max_drawdown_pct !== null
                ? `-${portfolio.portfolio_max_drawdown_pct.toFixed(2)}%`
                : 'N/A'}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Historical equity risk</p>
          </div>
        </div>
      )}

      {/* Add Position + Risk Warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleAdd} className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Add Virtual Stock Position</h2>
          <div>
            <label className="block text-xs text-slate-400 mb-1">NSE Ticker</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={tickerInput}
                onChange={(e) => setTickerInput(e.target.value.toUpperCase())}
                placeholder="RELIANCE"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#090D14] border border-white/10 text-sm font-mono text-white focus:outline-none focus:border-emerald-500/50"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {['RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ICICIBANK', 'ITC'].map((sym) => (
                <button
                  type="button"
                  key={sym}
                  onClick={() => setTickerInput(sym)}
                  className="px-2 py-0.5 rounded bg-white/5 hover:bg-emerald-500/15 text-[11px] font-mono text-slate-300 border border-white/10"
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-[#090D14] p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => {
                setMode('amount');
                setValueInput('20000');
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition ${
                mode === 'amount' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
              }`}
            >
              Allocate ₹ Amount
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('shares');
                setValueInput('5');
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition ${
                mode === 'shares' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
              }`}
            >
              Exact Share Count
            </button>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              {mode === 'amount' ? 'Virtual Allocation (₹ INR)' : 'Number of Shares'}
            </label>
            <input
              type="number"
              min="1"
              value={valueInput}
              onChange={(e) => setValueInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090D14] border border-white/10 text-sm font-mono text-white focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {submitting ? 'Executing Paper Allocation...' : 'Add to Virtual Portfolio'}
          </button>
        </form>

        {/* Sector Exposure Chart */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-white">Sector Exposure &amp; Risk Alerts</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="h-52">
              {portfolio && portfolio.sector_exposure.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={portfolio.sector_exposure}
                      dataKey="value"
                      nameKey="sector"
                      innerRadius={48}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {portfolio.sector_exposure.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0c1018',
                        borderColor: 'rgba(255,255,255,0.12)',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                      formatter={(val: number) => [formatINR(val), 'Exposure']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full rounded-xl border border-dashed border-white/10 flex items-center justify-center text-xs text-slate-500 p-4 text-center">
                  Add stocks to visualize sector exposure.
                </div>
              )}
            </div>

            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {portfolio?.risk_warnings.map((w, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-xs space-y-0.5 ${
                    w.severity === 'HIGH'
                      ? 'bg-red-500/10 border-red-500/35 text-red-200'
                      : w.severity === 'MEDIUM'
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                        : 'bg-sky-500/10 border-sky-500/25 text-sky-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold">
                    {w.severity === 'HIGH' ? (
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{w.title}</span>
                  </div>
                  <p className="text-[11px] opacity-85">{w.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">
          Virtual Holdings ({portfolio?.holdings.length ?? 0})
        </h2>

        {loading && !portfolio ? (
          <p className="text-sm text-slate-400">Loading portfolio...</p>
        ) : portfolio && portfolio.holdings.length === 0 ? (
          <p className="text-sm text-slate-400">
            No stocks held yet. Use the form above to add virtual NSE equities from your ₹1,00,000
            balance.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs text-slate-400">
                  <th className="py-3 pr-4">Stock</th>
                  <th className="py-3 px-3">Shares</th>
                  <th className="py-3 px-3">Avg Price</th>
                  <th className="py-3 px-3">Current</th>
                  <th className="py-3 px-3">Value</th>
                  <th className="py-3 px-3">Allocation</th>
                  <th className="py-3 px-3">Est. P&amp;L</th>
                  <th className="py-3 px-3">3M Drawdown</th>
                  <th className="py-3 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {portfolio?.holdings.map((h) => {
                  const pos = h.pnl_amount >= 0;
                  const overLimit = h.allocation_pct > portfolio.position_size_limit_pct;
                  return (
                    <tr key={h.ticker} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 pr-4">
                        <button
                          onClick={() => onSelectStock(h.ticker)}
                          className="text-left group"
                        >
                          <p className="font-mono font-bold text-white group-hover:text-emerald-400">
                            {h.ticker}
                          </p>
                          <p className="text-[11px] text-slate-400">{h.sector}</p>
                        </button>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-slate-200">{h.shares}</td>
                      <td className="py-3.5 px-3 font-mono text-slate-300">
                        {formatINR(h.avg_buy_price)}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-white">
                        {formatINR(h.current_price)}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-white">
                        {formatINR(h.current_value)}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`font-mono text-xs px-2 py-0.5 rounded-full ${
                            overLimit
                              ? 'bg-red-500/15 text-red-300 border border-red-500/35'
                              : 'bg-white/5 text-slate-200'
                          }`}
                        >
                          {h.allocation_pct.toFixed(1)}%
                        </span>
                      </td>
                      <td
                        className={`py-3.5 px-3 font-mono text-xs ${
                          pos ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {pos ? '+' : ''}
                        {formatINR(h.pnl_amount)} ({formatPercent(h.pnl_percent)})
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs text-amber-300">
                        {h.max_drawdown_3m_pct !== null
                          ? `-${h.max_drawdown_3m_pct.toFixed(1)}%`
                          : 'N/A'}
                      </td>
                      <td className="py-3.5 pl-3 text-right">
                        <button
                          onClick={() => handleRemove(h.ticker)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-300 hover:bg-red-500/10 transition"
                          title="Sell virtual position"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
