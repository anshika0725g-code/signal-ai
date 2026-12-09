import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryPage } from './pages/HistoryPage';
import { LandingPage } from './pages/LandingPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ResearchReportPage } from './pages/ResearchReportPage';
import { StockAnalysisPage } from './pages/StockAnalysisPage';
import { VerificationPage } from './pages/VerificationPage';
import { api } from './services/api';
import type { AppPage, ResearchReport } from './types';

export function App() {
  const [page, setPage] = useState<AppPage>('landing');
  const [activeTicker, setActiveTicker] = useState<string>('RELIANCE');
  const [activeReport, setActiveReport] = useState<ResearchReport | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [portfolioRefresh, setPortfolioRefresh] = useState<number>(0);
  const [aiStatus, setAiStatus] = useState<{
    ai_mode: string;
    gemini_configured: boolean;
  } | null>(null);

  useEffect(() => {
    api
      .health()
      .then((h) => setAiStatus({ ai_mode: h.ai_mode, gemini_configured: h.gemini_configured }))
      .catch(() => {});
  }, []);

  const handleSelectStock = (ticker: string) => {
    setGlobalError(null);
    setActiveTicker(ticker.toUpperCase());
    setPage('analysis');
  };

  const handleRunAnalysis = async (ticker: string, horizon = '3 Months') => {
    setGlobalError(null);
    setAnalyzing(true);
    const upper = ticker.toUpperCase();
    setActiveTicker(upper);
    try {
      const rep = await api.analyzeStock(upper, horizon);
      setActiveReport(rep);
      setPage('report');
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Analysis failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleOpenReport = async (reportId: string) => {
    setGlobalError(null);
    try {
      const rep = await api.getReportById(reportId);
      setActiveTicker(rep.ticker);
      setActiveReport(rep);
      setPage('report');
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Could not load report.');
    }
  };

  return (
    <div className="min-h-screen bg-[#06080D] text-slate-100 flex flex-col">
      <Navbar
        currentPage={page}
        onNavigate={(p) => {
          setGlobalError(null);
          setPage(p);
        }}
        aiStatus={aiStatus}
        activeTicker={activeTicker}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-8">
        {globalError && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/35 text-sm text-red-300 flex items-center justify-between gap-3">
            <span>{globalError}</span>
            <button
              onClick={() => setGlobalError(null)}
              className="text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {page === 'landing' && (
          <LandingPage
            onGetStarted={() => setPage('dashboard')}
            onNavigate={setPage}
            onQuickAnalyze={(t) => handleRunAnalysis(t)}
          />
        )}

        {page === 'dashboard' && (
          <DashboardPage
            onSelectStock={handleSelectStock}
            onAnalyzeStock={(t) => handleRunAnalysis(t)}
            onOpenReport={handleOpenReport}
            onNavigate={setPage}
          />
        )}

        {page === 'analysis' && (
          <StockAnalysisPage
            ticker={activeTicker}
            onChangeTicker={(t) => setActiveTicker(t)}
            onRunAnalysis={handleRunAnalysis}
            analyzing={analyzing}
            onAddedToPortfolio={() => setPortfolioRefresh((n) => n + 1)}
          />
        )}

        {page === 'report' && (
          <ResearchReportPage
            report={activeReport}
            activeTicker={activeTicker}
            analyzing={analyzing}
            onGenerateReport={(t) => handleRunAnalysis(t)}
            onReportUpdated={(rep) => setActiveReport(rep)}
            onNavigate={setPage}
          />
        )}

        {page === 'verification' && (
          <VerificationPage report={activeReport} onNavigate={setPage} />
        )}

        {page === 'portfolio' && (
          <PortfolioPage
            onSelectStock={handleSelectStock}
            refreshSignal={portfolioRefresh}
          />
        )}

        {page === 'history' && <HistoryPage onOpenReport={handleOpenReport} />}
      </main>

      <footer className="border-t border-white/[0.06] py-5 px-4 text-center text-xs text-slate-500">
        SIGNAL AI — Find the signal. Ignore the noise. · Educational Indian Equity Research MVP ·
        Not investment advice.
      </footer>
    </div>
  );
}

export default App;
