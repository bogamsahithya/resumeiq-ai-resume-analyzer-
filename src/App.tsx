import { useState, useEffect } from 'react';
import type { JobMatchResult, PageId, ResumeAnalysis } from './types';
import {
  loadSavedAnalyses,
  saveAnalyses,
  loadSavedMatches,
  saveMatches,
} from './lib/storage';
import { HomePage } from './components/HomePage';
import { WorkspaceShell } from './components/WorkspaceShell';
import { DashboardPage } from './components/DashboardPage';
import { AnalyzerPage } from './components/AnalyzerPage';
import { SkillAnalysisPage } from './components/SkillAnalysisPage';
import { JobMatcherPage } from './components/JobMatcherPage';
import { ImprovementReportPage } from './components/ImprovementReportPage';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [analyses, setAnalyses] = useState<ResumeAnalysis[]>(() => loadSavedAnalyses());
  const [activeId, setActiveId] = useState<string | null>(() => {
    const saved = loadSavedAnalyses();
    return saved[0]?.id ?? null;
  });
  const [matches, setMatches] = useState<JobMatchResult[]>(() => loadSavedMatches());

  useEffect(() => {
    saveAnalyses(analyses);
  }, [analyses]);

  useEffect(() => {
    saveMatches(matches);
  }, [matches]);

  const activeAnalysis = analyses.find((a) => a.id === activeId) ?? analyses[0] ?? null;

  const handleNavigate = (page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleAnalysisComplete = (analysis: ResumeAnalysis) => {
    setAnalyses((prev) => [analysis, ...prev.filter((item) => item.id !== analysis.id)]);
    setActiveId(analysis.id);
  };

  const handleDeleteAnalysis = (id: string) => {
    setAnalyses((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (activeId === id) {
        setActiveId(next[0]?.id ?? null);
      }
      return next;
    });
    setMatches((prev) => prev.filter((m) => m.resumeId !== id));
  };

  const handleMatchComplete = (result: JobMatchResult) => {
    setMatches((prev) => [result, ...prev]);
  };

  if (currentPage === 'home') {
    return <HomePage onNavigate={handleNavigate} savedCount={analyses.length} />;
  }

  return (
    <WorkspaceShell
      currentPage={currentPage}
      onNavigate={handleNavigate}
      analyses={analyses}
      activeAnalysis={activeAnalysis}
      onSelectAnalysis={(id) => setActiveId(id)}
    >
      {currentPage === 'dashboard' && (
        <DashboardPage
          analyses={analyses}
          activeAnalysis={activeAnalysis}
          matches={matches}
          onSelectAnalysis={(id) => setActiveId(id)}
          onDeleteAnalysis={handleDeleteAnalysis}
          onNavigate={handleNavigate}
        />
      )}
      {currentPage === 'analyzer' && (
        <AnalyzerPage
          activeAnalysis={activeAnalysis}
          onAnalysisComplete={handleAnalysisComplete}
          onNavigate={handleNavigate}
        />
      )}
      {currentPage === 'skills' && (
        <SkillAnalysisPage
          activeAnalysis={activeAnalysis}
          onNavigate={handleNavigate}
        />
      )}
      {currentPage === 'matcher' && (
        <JobMatcherPage
          activeAnalysis={activeAnalysis}
          matches={matches}
          onMatchComplete={handleMatchComplete}
          onNavigate={handleNavigate}
        />
      )}
      {currentPage === 'report' && (
        <ImprovementReportPage
          activeAnalysis={activeAnalysis}
          onNavigate={handleNavigate}
        />
      )}
    </WorkspaceShell>
  );
}
