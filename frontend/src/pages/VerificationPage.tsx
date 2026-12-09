import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Link2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { AppPage, ResearchReport, VerificationStatus } from '../types';

interface VerificationPageProps {
  report: ResearchReport | null;
  onNavigate: (page: AppPage) => void;
}

const statusPill = (status: VerificationStatus) => {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
        <CheckCircle2 className="w-3 h-3" />
        Verified
      </span>
    );
  }
  if (status === 'partially_verified') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/35">
        <AlertTriangle className="w-3 h-3" />
        Partially Verified
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-500/15 text-red-300 border border-red-500/35">
      <AlertOctagon className="w-3 h-3" />
      Unverified
    </span>
  );
};

export const VerificationPage: React.FC<VerificationPageProps> = ({ report, onNavigate }) => {
  if (!report) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center space-y-4">
        <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">Verification Centre</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Run an AI analysis on any NSE stock first to inspect claim-to-source traceability,
          verification confidence, and untrusted-input quarantine logs.
        </p>
        <button
          onClick={() => onNavigate('dashboard')}
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  const v = report.verification;

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Confidence Meter */}
      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <ShieldCheck className="w-4 h-4" />
            Verification Centre · {report.ticker}
          </div>
          <h1 className="text-2xl font-bold text-white">
            Source Traceability &amp; Prompt-Injection Audit
          </h1>
          <p className="text-xs text-slate-400 max-w-2xl">{v.untrusted_data_policy}</p>
        </div>

        <div className="p-4 rounded-xl bg-[#090D14] border border-white/10 min-w-[240px] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Verification Confidence</span>
            <span className="font-mono font-bold text-emerald-300">{v.overall_confidence}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                v.overall_confidence >= 70
                  ? 'bg-emerald-400'
                  : v.overall_confidence >= 45
                    ? 'bg-amber-400'
                    : 'bg-red-400'
              }`}
              style={{ width: `${v.overall_confidence}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-300 font-medium">{v.confidence_label}</p>
        </div>
      </div>

      {/* Security Alerts */}
      {v.security_alerts.length > 0 && (
        <div className="rounded-2xl bg-red-500/10 border border-red-500/40 p-5 space-y-3">
          <div className="flex items-center gap-2 text-red-300 font-bold">
            <ShieldAlert className="w-5 h-5" />
            Suspicious Content &amp; Unverified Rumor Warnings ({v.security_alerts.length})
          </div>
          <div className="space-y-2.5">
            {v.security_alerts.map((al) => (
              <div
                key={al.item_id}
                className="p-3.5 rounded-xl bg-black/30 border border-red-500/25 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">{al.headline}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-300">
                    {al.severity}
                  </span>
                </div>
                <p className="text-xs text-red-200">{al.reason}</p>
                <p className="text-[11px] text-slate-300">Action: {al.action_taken}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Claims to Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Factual Claims &amp; Verification Status</h2>
          <div className="space-y-3">
            {v.claims.map((c, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#090D14] border border-white/[0.08] space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {c.agent}
                  </span>
                  {statusPill(c.status)}
                </div>
                <p className="text-sm text-white">{c.claim}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-1">
                  <span>{c.evidence_note}</span>
                  <span className="font-mono text-sky-300">
                    Sources: {c.source_ids.join(', ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sources Registry */}
        <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Link2 className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-white">Sources Registry ({v.sources.length})</h2>
          </div>

          <div className="space-y-3">
            {v.sources.map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-xl bg-[#090D14] border border-white/[0.08] space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono text-sky-300">{s.id}</span>
                    <p className="text-sm font-semibold text-white">{s.name}</p>
                  </div>
                  {s.url && (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sky-400 hover:text-sky-300 shrink-0"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
                <p className="text-xs text-slate-400">{s.note}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span>{s.checked ? 'Direct API / Metadata Checked' : 'Not Independently Crawled'}</span>
                  <span className="font-mono">{s.retrieved_at}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
