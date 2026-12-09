import React from 'react';
import {
  Activity,
  Briefcase,
  History,
  LayoutDashboard,
  LineChart,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { AppPage } from '../types';

interface NavbarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  aiStatus?: { ai_mode: string; gemini_configured: boolean } | null;
  activeTicker?: string;
}

const NAV_ITEMS: Array<{ id: AppPage; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'landing', label: 'Overview', icon: Sparkles },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analysis', label: 'Stock Analysis', icon: LineChart },
  { id: 'report', label: 'AI Research', icon: Activity },
  { id: 'verification', label: 'Verification', icon: ShieldCheck },
  { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
  { id: 'history', label: 'History', icon: History },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  aiStatus,
  activeTicker,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#06080D]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 text-left group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center group-hover:bg-emerald-500/25 transition-colors">
            <Activity className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-white text-base">SIGNAL AI</span>
              <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">
                NSE Desk
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Find the signal. Ignore the noise.
            </p>
          </div>
        </button>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {activeTicker && (
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs font-mono text-slate-200">
              {activeTicker}.NS
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
              aiStatus?.gemini_configured
                ? 'bg-sky-500/10 text-sky-300 border-sky-500/30'
                : 'bg-slate-800/90 text-slate-300 border-white/10'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                aiStatus?.gemini_configured ? 'bg-sky-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            {aiStatus?.gemini_configured ? 'Gemini Live' : 'Deterministic Fallback'}
          </span>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="lg:hidden border-t border-white/[0.06] overflow-x-auto">
        <div className="flex items-center gap-1 px-3 py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
