import React, { useState } from 'react';
import {
  LayoutDashboard,
  FileSearch,
  BarChart3,
  Briefcase,
  FileText,
  Home,
  Upload,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react';
import type { PageId, ResumeAnalysis } from '../types';

interface WorkspaceShellProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  analyses: ResumeAnalysis[];
  activeAnalysis: ResumeAnalysis | null;
  onSelectAnalysis: (id: string) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analyzer', label: 'Resume Analyzer', icon: FileSearch },
  { id: 'skills', label: 'Skill Analysis', icon: BarChart3 },
  { id: 'matcher', label: 'Job Matcher', icon: Briefcase },
  { id: 'report', label: 'Improvement Report', icon: FileText },
];

const PAGE_TITLES: Record<PageId, string> = {
  home: 'Home',
  dashboard: 'Dashboard',
  analyzer: 'Resume Analyzer',
  skills: 'Skill Analysis',
  matcher: 'Job Matcher',
  report: 'Improvement Report',
};

export function WorkspaceShell({
  currentPage,
  onNavigate,
  analyses,
  activeAnalysis,
  onSelectAnalysis,
  children,
}: WorkspaceShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-lg font-bold tracking-tight text-[#0F172A] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
          >
            ResumeIQ
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-2 text-slate-500 hover:text-slate-900"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Resume Switcher */}
        {analyses.length > 0 && activeAnalysis && (
          <div className="px-4 py-4 border-b border-slate-200">
            <label
              htmlFor="active-resume-select"
              className="block text-xs font-medium text-slate-500 mb-1.5 px-1"
            >
              Active resume
            </label>
            <div className="relative">
              <select
                id="active-resume-select"
                value={activeAnalysis.id}
                onChange={(e) => onSelectAnalysis(e.target.value)}
                className="w-full appearance-none bg-[#F8FAFC] border border-slate-200 rounded-md py-2 pl-3 pr-8 text-xs font-medium text-slate-900 truncate focus:outline-none focus:border-[#1D4ED8] cursor-pointer"
              >
                {analyses.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.candidate.name || item.fileName} ({item.score.total}/100)
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        )}

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = currentPage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNav(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Back to Home</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline">Workspace</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-medium text-[#0F172A] truncate">
                {PAGE_TITLES[currentPage]}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('analyzer')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Analyze Resume</span>
          </button>
        </header>

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
