import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { AIModeBadge, DataModeBadge } from '../components/DataBadge';
import { MarketShockPanel } from '../components/MarketShockPanel';
import type { AppPage, ResearchReport } from '../types';
import { formatINR, formatPercent } from '../utils/format';

interface ResearchReportPageProps {
  report: ResearchReport | null;
  activeTicker: string;
  analyzing: boolean;
  onGenerateReport: (ticker: string) => void;
  onReportUpdated: (report: ResearchReport) => void;
  onNavigate: (page: AppPage) => void;
}

export const ResearchReportPage: React.FC<ResearchReportPageProps> = ({
  report,
  activeTicker,
  analyzing,
  onGenerateReport,
  onReportUpdated,
  onNavigate,
}) => {
  if (!report) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center space-y-4">
        <Sparkles className="w-10 h-10 text-emerald-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">No Active Research Report Loaded</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Launch the autonomous 3-agent desk (Bull Researcher, Bear Researcher, and Judge Agent) on{' '}
          <span className="font-mono text-white">{activeTicker}</span> to generate a complete
          thesis, verification audit, and Market Shock testbed.
        </p>
        <button
          onClick={() => onGenerateReport(activeTicker)}
          disabled={analyzing}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition"
        >
          <Sparkles className={`w-4 h-4 ${analyzing ? 'animate-spin' : ''}`} />
          {analyzing ? 'Running Agents...' : `Analyse ${activeTicker} Now`}
        </button>
      </div>
    );
  }

  const dir = report.judge_agent.forecast_direction;
  const dirColor =
    dir === 'Bullish'
      ? 'text-emerald-400 bg-emerald-500/15 border-emerald-500/35'
      : dir === 'Bearish'
        ? 'text-red-400 bg-red-500/15 border-red-500/35'
        : 'text-slate-200 bg-slate-700/50 border-white/15';

  const riskColor =
    report.judge_agent.risk_level === 'Low'
      ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30'
      : report.judge_agent.risk_level === 'High'
        ? 'text-red-300 bg-red-500/10 border-red-500/30'
        : 'text-amber-300 bg-amber-500/10 border-amber-500/30';

  return (
    <div className="space-y-8 pb-12">
      {/* Top Report Header */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-white/10 font-mono text-xs font-bold text-white">
                {report.yf_symbol}
              </span>
              <AIModeBadge aiMode={report.ai_mode} label={report.ai_model_label} />
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${riskColor}`}>
                Risk: {report.judge_agent.risk_level}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              {report.company_name} — AI Research Report
            </h1>

            <DataModeBadge
              mode={report.data_mode}
              source={report.data_source}
              timestamp={report.analyzed_at}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="px-4 py-3 rounded-xl bg-[#090D14] border border-white/10 text-right">
              <p className="text-[11px] text-slate-400">Reference Price</p>
              <p className="text-lg font-bold font-mono text-white">
                {formatINR(report.current_price)}
              </p>
              <p
                className={`text-xs font-mono ${
                  (report.price_change_pct ?? 0) >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {formatPercent(report.price_change_pct)}
              </p>
            </div>

            <div className={`px-5 py-3 rounded-xl border text-center ${dirColor}`}>
              <p className="text-[11px] uppercase tracking-wider opacity-80">Forecast Stance</p>
              <p className="text-xl font-extrabold">{dir}</p>
              <p className="text-xs font-mono">
                {report.judge_agent.probability_estimate}% Heuristic · {report.judge_agent.time_horizon}
              </p>
            </div>
          </div>
        </div>

        {/* Security Alerts inside Report if any */}
        {report.verification.security_alerts.length > 0 && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/35 space-y-2">
            <div className="flex items-center gap-2 text-red-300 font-bold text-sm">
              <ShieldAlert className="w-5 h-5" />
              Untrusted Content / Verification Alerts ({report.verification.security_alerts.length})
            </div>
            {report.verification.security_alerts.map((alert) => (
              <div key={alert.item_id} className="text-xs text-red-200/90 space-y-0.5">
                <p className="font-semibold">
                  [{alert.severity}] {alert.headline}
                </p>
                <p className="text-red-300/80">
                  Reason: {alert.reason} — {alert.action_taken}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Company Overview */}
        <div className="p-4 rounded-xl bg-[#090D14] border border-white/[0.07] space-y-1.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Company Overview
          </h2>
          <p className="text-sm text-slate-200 leading-relaxed">{report.company_overview}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => onNavigate('verification')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-white transition"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Open Verification Centre ({report.verification.overall_confidence}% Confidence)
          </button>
          <button
            onClick={() => onNavigate('portfolio')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-white transition"
          >
            <Briefcase className="w-4 h-4 text-sky-400" />
            Simulate Position in Paper Portfolio
          </button>
        </div>
      </div>

      {/* Three Separate Visual Agent Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Multi-Agent Debate Breakdown</h2>
          <span className="text-xs text-slate-400">
            AI Engine: {report.ai_model_label}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* AGENT 1: BULL RESEARCHER */}
          <div className="glass-card rounded-2xl p-6 border-t-4 border-t-emerald-500 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-emerald-300">
                  <TrendingUp className="w-4 h-4" />
                  {report.bull_agent.agent_name}
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  {report.bull_agent.stance}
                </span>
              </div>
              <h3 className="text-base font-bold text-white">{report.bull_agent.headline}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{report.bull_agent.summary}</p>
              <ul className="space-y-2 pt-1">
                {report.bull_agent.key_points.map((pt, idx) => (
                  <li key={idx} className="text-xs text-slate-200 flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-[11px] text-slate-500 pt-3 border-t border-white/[0.06]">
              {report.bull_agent.confidence_note}
            </p>
          </div>

          {/* AGENT 2: BEAR RESEARCHER */}
          <div className="glass-card rounded-2xl p-6 border-t-4 border-t-red-500 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-red-300">
                  <TrendingDown className="w-4 h-4" />
                  {report.bear_agent.agent_name}
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-red-500/10 text-red-300 border border-red-500/30">
                  {report.bear_agent.stance}
                </span>
              </div>
              <h3 className="text-base font-bold text-white">{report.bear_agent.headline}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{report.bear_agent.summary}</p>
              <ul className="space-y-2 pt-1">
                {report.bear_agent.key_points.map((pt, idx) => (
                  <li key={idx} className="text-xs text-slate-200 flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-[11px] text-slate-500 pt-3 border-t border-white/[0.06]">
              {report.bear_agent.confidence_note}
            </p>
          </div>

          {/* AGENT 3: JUDGE AGENT */}
          <div className="glass-card rounded-2xl p-6 border-t-4 border-t-sky-500 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-sky-300">
                  <Scale className="w-4 h-4" />
                  Agent 3 · Judge Agent
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/30">
                  Final Synthesis
                </span>
              </div>
              <h3 className="text-base font-bold text-white">{report.judge_agent.headline}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {report.judge_agent.balanced_thesis}
              </p>

              <div className="p-3 rounded-xl bg-[#090D14] border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Heuristic Probability</span>
                  <span className="font-mono font-bold text-sky-300">
                    {report.judge_agent.probability_estimate}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-sky-400 rounded-full transition-all"
                    style={{ width: `${report.judge_agent.probability_estimate}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 pt-1">
                  {report.judge_agent.probability_basis}
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Supporting Evidence
                </p>
                {report.judge_agent.supporting_evidence.map((ev, idx) => (
                  <p key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                    <span className="text-sky-400">•</span>
                    <span>{ev}</span>
                  </p>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2.5">
              {report.judge_agent.probability_disclaimer}
            </p>
          </div>
        </div>
      </section>

      {/* Beginner-Friendly Explanation */}
      <section className="glass-card rounded-2xl p-6 space-y-2 border border-sky-500/20">
        <div className="flex items-center gap-2 text-sky-300 font-bold text-sm">
          <BookOpen className="w-4 h-4" />
          Beginner-Friendly Explanation
        </div>
        <p className="text-sm text-slate-200 leading-relaxed">
          {report.judge_agent.beginner_explanation}
        </p>
      </section>

      {/* Mandatory Market Shock Lab */}
      <MarketShockPanel
        ticker={report.ticker}
        currentReport={report}
        onReportUpdated={onReportUpdated}
      />

      {/* Disclaimer */}
      <p className="text-xs text-slate-500 text-center">{report.educational_disclaimer}</p>
    </div>
  );
};
