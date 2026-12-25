import { useState } from 'react';
import { Upload, Printer, Copy, Check } from 'lucide-react';
import type { PageId, ResumeAnalysis } from '../types';
import { formatShortDate } from '../lib/storage';

interface ImprovementReportPageProps {
  activeAnalysis: ResumeAnalysis | null;
  onNavigate: (page: PageId) => void;
}

type PriorityFilter = 'All' | 'High' | 'Medium' | 'Low';

export function ImprovementReportPage({
  activeAnalysis,
  onNavigate,
}: ImprovementReportPageProps) {
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!activeAnalysis) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
            Improvement Report
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Detailed recommendations, summary rewrites, keywords, and formatting fixes.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-6 py-16 text-center max-w-2xl">
          <h2 className="font-display text-lg font-semibold text-[#0F172A] mb-2">
            No report available yet
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
            Upload your resume to generate tailored improvement steps, rewritten professional summaries, and formatting recommendations.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('analyzer')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Analyze a Resume</span>
          </button>
        </div>
      </div>
    );
  }

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const filteredImprovements =
    priorityFilter === 'All'
      ? activeAnalysis.suggestions.improvements
      : activeAnalysis.suggestions.improvements.filter(
          (item) => item.priority === priorityFilter
        );

  const { suggestions } = activeAnalysis;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
            Improvement Report
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {activeAnalysis.candidate.name} · Score {activeAnalysis.score.total}/100 · Generated{' '}
            {formatShortDate(activeAnalysis.analyzedAt)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print / Save PDF</span>
        </button>
      </div>

      {/* Prioritized Improvement Suggestions */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              Actionable resume improvements
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ordered steps to raise your rubric score and recruiter clarity
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter improvements by priority"
            className="no-print inline-flex items-center gap-1 p-1 bg-slate-100 rounded-md self-start sm:self-auto"
          >
            {(['All', 'High', 'Medium', 'Low'] as PriorityFilter[]).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setPriorityFilter(level)}
                className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                  priorityFilter === level
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {filteredImprovements.length === 0 ? (
          <div className="px-6 py-8 text-sm text-slate-500">
            No {priorityFilter.toLowerCase()} priority suggestions for this resume.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredImprovements.map((item, idx) => (
              <div key={`${item.title}-${idx}`} className="px-6 py-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-sm font-semibold text-[#0F172A]">{item.title}</h3>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500">{item.area}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span
                      className={`font-semibold ${
                        item.priority === 'High'
                          ? 'text-[#B91C1C]'
                          : item.priority === 'Medium'
                            ? 'text-[#B45309]'
                            : 'text-slate-600'
                      }`}
                    >
                      {item.priority} priority
                    </span>
                  </div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed max-w-[78ch]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Missing Keywords */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              Missing keywords for ATS screening
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Weave these terms naturally where they accurately reflect your work
            </p>
          </div>
          {suggestions.missingKeywords.length > 0 && (
            <button
              type="button"
              onClick={() => handleCopy('keywords', suggestions.missingKeywords.join(', '))}
              className="no-print inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedId === 'keywords' ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy list</span>
                </>
              )}
            </button>
          )}
        </div>
        <p className="text-sm text-[#0F172A] leading-relaxed">
          {suggestions.missingKeywords.length > 0
            ? suggestions.missingKeywords.join(' · ')
            : 'No major missing keywords flagged.'}
        </p>
      </section>

      {/* Professional Summary Rewrites */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Suggested professional summaries
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ready-to-use alternatives tailored to your background
          </p>
        </div>
        <div className="divide-y divide-slate-200">
          {suggestions.summaryRewrites.map((rewrite, idx) => (
            <div key={`${rewrite.tone}-${idx}`} className="px-6 py-5">
              <div className="flex items-center justify-between gap-4 mb-2">
                <p className="text-xs font-semibold text-[#1D4ED8]">{rewrite.tone}</p>
                <button
                  type="button"
                  onClick={() => handleCopy(`summary-${idx}`, rewrite.text)}
                  className="no-print inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#0F172A] cursor-pointer"
                >
                  {copiedId === `summary-${idx}` ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#15803D]" />
                      <span className="text-[#15803D]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed max-w-[78ch]">
                {rewrite.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Project Recommendations */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Project improvement recommendations
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="py-3 px-6">Project</th>
                <th className="py-3 px-6">How to Strengthen It</th>
                <th className="py-3 px-6">Metric to Track</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {suggestions.projectRecommendations.map((rec, idx) => (
                <tr key={`${rec.project}-${idx}`} className="align-top">
                  <td className="py-3.5 px-6 font-medium text-[#0F172A] whitespace-nowrap">
                    {rec.project}
                  </td>
                  <td className="py-3.5 px-6 text-slate-600 leading-relaxed">{rec.suggestion}</td>
                  <td className="py-3.5 px-6 text-xs text-slate-700 leading-relaxed">
                    {rec.suggestedMetric}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Internship Tips & Formatting/Grammar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <h2 className="font-display text-base font-semibold text-[#0F172A] mb-4">
            Internship opportunity tips
          </h2>
          <ol className="space-y-3 text-sm text-slate-600 leading-relaxed list-decimal pl-5">
            {suggestions.internshipTips.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ol>
        </section>

        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <h2 className="font-display text-base font-semibold text-[#0F172A] mb-4">
            Formatting & grammar recommendations
          </h2>
          <div className="divide-y divide-slate-100">
            {suggestions.formattingAndGrammar.map((entry, idx) => (
              <div key={idx} className="py-3 first:pt-0 last:pb-0">
                <p className="text-sm font-medium text-[#0F172A]">{entry.issue}</p>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  Fix: {entry.fix}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
