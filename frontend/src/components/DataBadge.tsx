import React from 'react';
import { AlertTriangle, Cpu, Database, Radio } from 'lucide-react';
import type { AIMode, DataMode } from '../types';

export const DataModeBadge: React.FC<{
  mode: DataMode;
  source?: string;
  timestamp?: string;
}> = ({ mode, source, timestamp }) => {
  const isDemo = mode === 'DEMO_FALLBACK';
  return (
    <div className="inline-flex flex-wrap items-center gap-2 text-xs">
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium border ${
          isDemo
            ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
            : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
        }`}
      >
        {isDemo ? <AlertTriangle className="w-3.5 h-3.5" /> : <Radio className="w-3.5 h-3.5" />}
        {isDemo ? 'DEMO DATA (Offline Fallback)' : 'LIVE / DELAYED (yfinance)'}
      </span>
      {source && (
        <span className="text-slate-400 inline-flex items-center gap-1">
          <Database className="w-3 h-3 text-slate-500" />
          {source}
        </span>
      )}
      {timestamp && <span className="text-slate-500 font-mono">{timestamp}</span>}
    </div>
  );
};

export const AIModeBadge: React.FC<{
  aiMode: AIMode;
  label?: string;
}> = ({ aiMode, label }) => {
  const isLive = aiMode === 'GEMINI_LIVE';
  return (
    <span
      title={label}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
        isLive
          ? 'bg-sky-500/10 text-sky-300 border-sky-500/30'
          : 'bg-slate-800/80 text-slate-300 border-white/10'
      }`}
    >
      <Cpu className="w-3.5 h-3.5" />
      {isLive ? 'Gemini Live Multi-Agent' : 'Deterministic Fallback Engine'}
    </span>
  );
};
