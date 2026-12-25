import React, { useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Upload,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { JobMatchResult, PageId, ResumeAnalysis } from '../types';
import { formatShortDate, getScoreTone } from '../lib/storage';

interface JobMatcherPageProps {
  activeAnalysis: ResumeAnalysis | null;
  matches: JobMatchResult[];
  onMatchComplete: (result: JobMatchResult) => void;
  onNavigate: (page: PageId) => void;
}

const SAMPLE_JDS = [
  {
    label: 'Frontend Engineer',
    title: 'Junior Frontend Software Engineer',
    text: `We are seeking a Junior Frontend Engineer to build responsive web applications using React, TypeScript, and Tailwind CSS. Requirements: strong command of JavaScript (ES6+), HTML5, CSS3, REST APIs, Git version control, and component-driven UI design. Experience with state management, unit testing (Vitest or Jest), accessibility (WCAG AA), and Vite or Next.js is preferred. Strong communication skills and ability to collaborate with product designers in Agile sprints.`,
  },
  {
    label: 'Python / Backend Intern',
    title: 'Software Engineering Intern (Backend)',
    text: `Join our platform engineering team to develop scalable APIs and data pipelines. Required skills: Python, SQL (PostgreSQL or MySQL), REST API development (Flask, FastAPI, or Django), Git, and basic data structures and algorithms. Preferred: Docker, Redis, automated testing with pytest, CI/CD workflows, and familiarity with cloud deployment (AWS or GCP).`,
  },
];

export function JobMatcherPage({
  activeAnalysis,
  matches,
  onMatchComplete,
  onNavigate,
}: JobMatcherPageProps) {
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [isMatching, setIsMatching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentMatch, setCurrentMatch] = useState<JobMatchResult | null>(() =>
    activeAnalysis ? matches.find((m) => m.resumeId === activeAnalysis.id) ?? null : null
  );

  if (!activeAnalysis) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
            Job Matcher
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Compare your resume against any job description to see compatibility and missing skills.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-6 py-16 text-center max-w-2xl">
          <h2 className="font-display text-lg font-semibold text-[#0F172A] mb-2">
            Analyze a resume before matching
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
            Upload your PDF or DOCX resume first so we can compare your real skills and projects against a job posting.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('analyzer')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Resume</span>
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (jobDescription.trim().length < 30) {
      setError('Please paste a job description of at least 30 characters.');
      return;
    }

    setError(null);
    setIsMatching(true);

    try {
      const response = await fetch('/api/match-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysis: activeAnalysis,
          jobTitle: jobTitle.trim(),
          jobDescription: jobDescription.trim(),
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.error || 'Could not compare job description.');
      }

      if (!payload?.match) {
        throw new Error('Unexpected response from matching service.');
      }

      const result = payload.match as JobMatchResult;
      setCurrentMatch(result);
      onMatchComplete(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to run job match right now. Please try again.'
      );
    } finally {
      setIsMatching(false);
    }
  };

  const activeResumeMatches = matches.filter((m) => m.resumeId === activeAnalysis.id);
  const displayedMatch =
    currentMatch && currentMatch.resumeId === activeAnalysis.id
      ? currentMatch
      : activeResumeMatches[0] ?? null;

  const gaugeData = displayedMatch
    ? [
        { name: 'Match', value: displayedMatch.compatibilityScore },
        { name: 'Gap', value: Math.max(0, 100 - displayedMatch.compatibilityScore) },
      ]
    : [];

  const gaugeColor = displayedMatch
    ? getScoreTone(displayedMatch.compatibilityScore).bar
    : '#1D4ED8';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
          Job Matcher
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Comparing <span className="font-medium text-slate-800">{activeAnalysis.candidate.name}</span> ({activeAnalysis.fileName}) against target job requirements.
        </p>
      </div>

      {/* Job Description Input Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex-1 max-w-md">
            <label
              htmlFor="job-title-input"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Job title (optional)
            </label>
            <input
              id="job-title-input"
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g., Full-Stack Software Engineer"
              maxLength={140}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500">Load sample JD:</span>
            {SAMPLE_JDS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setJobTitle(sample.title);
                  setJobDescription(sample.text);
                  setError(null);
                }}
                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="job-desc-textarea"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Job description
          </label>
          <textarea
            id="job-desc-textarea"
            rows={7}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job posting, required skills, responsibilities, and qualifications here..."
            className="w-full px-3.5 py-3 text-sm bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none leading-relaxed"
          />
          <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono tabular-nums">{jobDescription.length} characters</span>
            <span>Minimum 30 characters</span>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isMatching || jobDescription.trim().length < 30}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-slate-300 disabled:cursor-not-allowed rounded-md transition-colors cursor-pointer"
          >
            {isMatching ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Calculating match...</span>
              </>
            ) : (
              <span>Compare Resume to Job</span>
            )}
          </button>
        </div>
      </form>

      {/* Match Results */}
      {displayedMatch && !isMatching && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-4 flex flex-col items-center">
              <div className="relative w-44 h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={gaugeData}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      startAngle={90}
                      endAngle={-270}
                      innerRadius={60}
                      outerRadius={78}
                      strokeWidth={0}
                    >
                      <Cell fill={gaugeColor} />
                      <Cell fill="#E2E8F0" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    className={`font-mono text-3xl font-bold tabular-nums ${
                      getScoreTone(displayedMatch.compatibilityScore).text
                    }`}
                  >
                    {displayedMatch.compatibilityScore}%
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">Compatibility</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-8">
              <p className="text-xs font-medium text-slate-500 mb-1">
                {displayedMatch.verdict} · {formatShortDate(displayedMatch.matchedAt)}
              </p>
              <h2 className="font-display text-xl font-bold text-[#0F172A] mb-2">
                {displayedMatch.jobTitle}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed max-w-[65ch]">
                {displayedMatch.summary}
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-6 text-xs text-slate-600">
                <span>
                  <strong className="font-mono text-[#15803D] tabular-nums">
                    {displayedMatch.matchingSkills.length}
                  </strong>{' '}
                  matching skills
                </span>
                <span>
                  <strong className="font-mono text-[#B91C1C] tabular-nums">
                    {displayedMatch.missingSkills.length}
                  </strong>{' '}
                  missing skills
                </span>
                <span>
                  <strong className="font-mono text-[#0F172A] tabular-nums">
                    {displayedMatch.skillsToLearn.length}
                  </strong>{' '}
                  skills recommended to learn
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Matching Skills */}
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                <h3 className="font-display text-base font-semibold text-[#0F172A]">
                  Matching skills
                </h3>
              </div>
              {displayedMatch.matchingSkills.length === 0 ? (
                <p className="text-sm text-slate-500">No direct overlaps detected.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {displayedMatch.matchingSkills.map((item) => (
                    <div key={item.skill} className="py-3 first:pt-0 last:pb-0">
                      <p className="text-sm font-medium text-[#0F172A]">{item.skill}</p>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        {item.evidence}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Missing Skills */}
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <XCircle className="w-4 h-4 text-[#B91C1C]" />
                <h3 className="font-display text-base font-semibold text-[#0F172A]">
                  Missing skills
                </h3>
              </div>
              {displayedMatch.missingSkills.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Your resume already covers the main requirements listed.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {displayedMatch.missingSkills.map((item) => (
                    <div key={item.skill} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-[#0F172A]">{item.skill}</p>
                        <span
                          className={`text-xs font-semibold whitespace-nowrap ${
                            item.importance === 'Critical'
                              ? 'text-[#B91C1C]'
                              : 'text-[#B45309]'
                          }`}
                        >
                          {item.importance}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        {item.howToAdd}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Learning Plan & Tailoring Tips */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h3 className="font-display text-base font-semibold text-[#0F172A]">
                  Recommended skills to learn
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                      <th className="py-3 px-6">Skill</th>
                      <th className="py-3 px-4 whitespace-nowrap">Timeframe</th>
                      <th className="py-3 px-6">Suggested Starting Point</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {displayedMatch.skillsToLearn.map((item) => (
                      <tr key={item.skill}>
                        <td className="py-3.5 px-6 font-medium text-[#0F172A] whitespace-nowrap">
                          {item.skill}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-mono text-slate-600 whitespace-nowrap">
                          {item.timeframe}
                        </td>
                        <td className="py-3.5 px-6 text-slate-600">{item.resourceHint}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6">
              <h3 className="font-display text-base font-semibold text-[#0F172A] mb-4">
                Tailoring tips for this posting
              </h3>
              <ol className="space-y-3 text-sm text-slate-600 leading-relaxed list-decimal pl-5">
                {displayedMatch.tailoringTips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ol>
            </div>
          </div>

          {/* Match History for Active Resume */}
          {activeResumeMatches.length > 1 && (
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h3 className="font-display text-base font-semibold text-[#0F172A]">
                  Previous job matches
                </h3>
              </div>
              <div className="divide-y divide-slate-200 text-sm">
                {activeResumeMatches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setCurrentMatch(m)}
                    className={`w-full px-6 py-3.5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                      displayedMatch.id === m.id ? 'bg-[#EFF6FF]/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#0F172A] truncate">{m.jobTitle}</p>
                      <p className="text-xs text-slate-500">{formatShortDate(m.matchedAt)}</p>
                    </div>
                    <span
                      className={`font-mono font-semibold tabular-nums shrink-0 ${
                        getScoreTone(m.compatibilityScore).text
                      }`}
                    >
                      {m.compatibilityScore}%
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
