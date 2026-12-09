import React from 'react';
import {
  ArrowRight,
  Briefcase,
  Scale,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react';
import type { AppPage } from '../types';

interface LandingPageProps {
  onGetStarted: () => void;
  onNavigate: (page: AppPage) => void;
  onQuickAnalyze: (ticker: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onGetStarted,
  onNavigate,
  onQuickAnalyze,
}) => {
  return (
    <div className="space-y-12 pb-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl glass-card p-8 md:p-12 border border-white/10">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold tracking-wide">
            <ShieldCheck className="w-3.5 h-3.5" />
            AUTONOMOUS INDIAN EQUITY RESEARCH DESK · EDUCATIONAL MVP
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.1]">
            Find the signal.{' '}
            <span className="text-emerald-400">Ignore the noise.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            SIGNAL AI transforms raw NSE/BSE market data, financial ratios, and breaking news into
            structured multi-agent equity research. Three specialized agents debate the Bull and
            Bear case, verify claims against traceable sources, quarantine prompt-injected noise,
            and stress-test risk inside a ₹1,00,000 paper portfolio.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={onGetStarted}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition shadow-lg shadow-emerald-500/20"
            >
              Get Started — Open Market Desk
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onQuickAnalyze('RELIANCE')}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white font-semibold text-sm border border-white/10 transition"
            >
              Try Instant Research: RELIANCE
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Live / Delayed NSE Data via yfinance
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-400" />
              3-Agent Adversarial Debate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Untrusted-Data &amp; Prompt-Injection Guard
            </span>
          </div>
        </div>
      </section>

      {/* Three-Agent Process */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-white">Three-Agent Research Architecture</h2>
          <p className="text-sm text-slate-400 mt-1">
            Instead of a single-pass chatbot summary, SIGNAL AI enforces adversarial debate and
            evidence grounding before issuing an educational forecast.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="glass-card glass-card-hover rounded-2xl p-6 space-y-3 border-t-2 border-t-emerald-500/70">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-lg font-bold text-white">1. Bull Researcher</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Evaluates revenue growth, ROE, profit margins, 3-month institutional momentum, and
              verified positive catalysts to build the strongest upside thesis.
            </p>
          </div>

          <div className="glass-card glass-card-hover rounded-2xl p-6 space-y-3 border-t-2 border-t-red-500/70">
            <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-400" />
            </div>
            <h3 className="text-lg font-bold text-white">2. Bear Researcher</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Challenges the upside case by examining P/E stretch, leverage, annualized volatility,
              peak-to-trough drawdowns, and verified downside headwinds.
            </p>
          </div>

          <div className="glass-card glass-card-hover rounded-2xl p-6 space-y-3 border-t-2 border-t-sky-500/70">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center">
              <Scale className="w-5 h-5 text-sky-400" />
            </div>
            <h3 className="text-lg font-bold text-white">3. Judge Agent</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Weighs both arguments against the Verification Centre, discards unverified rumors or
              poisoned text, and outputs a balanced thesis with an explicit heuristic probability.
            </p>
          </div>
        </div>
      </section>

      {/* Verification, Shock Testing & Risk */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2.5 text-emerald-300 font-semibold text-sm">
            <ShieldCheck className="w-5 h-5" />
            Source Verification Centre
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Every claim links to its source and is marked{' '}
            <span className="text-emerald-300 font-medium">Verified</span>,{' '}
            <span className="text-amber-300 font-medium">Partially Verified</span>, or{' '}
            <span className="text-red-300 font-medium">Unverified</span>. Unchecked citations are
            never falsely marked verified.
          </p>
          <button
            onClick={() => onNavigate('verification')}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
          >
            Inspect Verification Centre <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="glass-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2.5 text-amber-300 font-semibold text-sm">
            <Zap className="w-5 h-5" />
            Live Market Shock Stress-Testing
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Inject real corporate events, unverified fraud rumors, or prompt-injection payloads
            into the feed and rerun the 3-agent desk live with before/after forecast comparisons.
          </p>
          <button
            onClick={() => onQuickAnalyze('TCS')}
            className="text-xs font-semibold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1"
          >
            Launch Analysis &amp; Shock Lab <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="glass-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2.5 text-sky-300 font-semibold text-sm">
            <Briefcase className="w-5 h-5" />
            ₹1,00,000 Paper Risk Desk
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Simulate position sizing with a 25% single-stock limit, sector concentration monitoring,
            3-month drawdown tracking, and diversification scoring — with zero real money risk.
          </p>
          <button
            onClick={() => onNavigate('portfolio')}
            className="text-xs font-semibold text-sky-300 hover:text-sky-200 inline-flex items-center gap-1"
          >
            Open Virtual Portfolio <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Educational Disclaimer */}
      <div className="rounded-2xl bg-amber-500/5 border border-amber-500/20 p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-300 leading-relaxed">
          <strong className="text-amber-300">Educational Use &amp; Risk Disclaimer:</strong> SIGNAL
          AI is built purely for educational research and portfolio simulation. It is NOT a SEBI
          registered investment advisor, does not provide buy/sell calls, and never executes real
          brokerage transactions.
        </p>
      </div>
    </div>
  );
};
