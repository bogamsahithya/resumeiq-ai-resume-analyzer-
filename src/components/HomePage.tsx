import { useState } from 'react';
import { ArrowRight, FileCheck2 } from 'lucide-react';
import type { PageId } from '../types';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  savedCount: number;
}

const RUBRIC_ROWS = [
  { category: 'Skills', points: 25, focus: 'Technical depth, programming languages, tools, and soft skills' },
  { category: 'Projects', points: 20, focus: 'Complexity, stack clarity, real-world utility, and measurable outcomes' },
  { category: 'Experience', points: 20, focus: 'Work history, internships, action verbs, and quantified impact' },
  { category: 'Education', points: 15, focus: 'Degree relevance, institution, graduation timeline, and coursework' },
  { category: 'Formatting & Readability', points: 10, focus: 'Section structure, grammar clarity, and ATS compatibility' },
  { category: 'Certifications', points: 10, focus: 'Verified industry credentials, licenses, and structured training' },
];

const CAPABILITIES = [
  {
    index: '01.',
    title: 'PDF & DOCX Parsing',
    detail: 'Drop a multi-column PDF or Word resume up to 8 MB. Contact details, education, projects, internships, certifications, and work history are extracted into clean structured records.',
  },
  {
    index: '02.',
    title: 'Transparent 100-Point Scoring',
    detail: 'Every score category includes an explicit written explanation tied directly to evidence inside your document—no vague black-box grades.',
  },
  {
    index: '03.',
    title: 'Visual Skill Mapping',
    detail: 'See technical skills, programming languages, and soft skills broken into category proficiency charts alongside strong skills and priority gaps.',
  },
  {
    index: '04.',
    title: 'Job Description Matching',
    detail: 'Paste any role posting to calculate compatibility, isolate matching vs. missing requirements, and get a focused study and tailoring plan.',
  },
];

export function HomePage({ onNavigate, savedCount }: HomePageProps) {
  const [heroError, setHeroError] = useState(false);
  const [reviewError, setReviewError] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-6 lg:px-12 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
        >
          ResumeIQ
        </button>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a href="#capabilities" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
            Features
          </a>
          <a href="#rubric" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
            Scoring Rubric
          </a>
          <a href="#workflow" className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0">
            How It Works
          </a>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Dashboard
          </button>
        </nav>

        <button
          type="button"
          onClick={() => onNavigate(savedCount > 0 ? 'dashboard' : 'analyzer')}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Get Started
        </button>
      </header>

      <main className="flex-1">
        {/* Hero Split Section */}
        <section className="max-w-[1280px] mx-auto px-6 lg:px-12 pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#1D4ED8] mb-4">
                AI Resume Analyzer & Career Workspace
              </p>
              <h1
                className="font-display font-bold tracking-tight text-[#0F172A] leading-[1.1] mb-6"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
              >
                Measure your resume against real hiring standards.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-[58ch] mb-8">
                Upload a PDF or DOCX resume to receive a grounded 100-point score breakdown,
                categorized skill charts, job description compatibility checks, and concrete
                rewriting suggestions for every section.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('analyzer')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Upload & Analyze Resume</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 hover:text-[#0F172A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{savedCount > 0 ? `Open Dashboard (${savedCount})` : 'View Dashboard'}</span>
                </button>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                <span>Supports PDF & DOCX</span>
                <span aria-hidden="true">·</span>
                <span>100-point weighted rubric</span>
                <span aria-hidden="true">·</span>
                <span>Side-by-side job matching</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] lg:min-h-[420px] rounded-lg overflow-hidden bg-slate-200 border border-slate-200">
                {!heroError ? (
                  <img
                    src="/src/assets/images/hero_resume_desk_1798210869612.jpg"
                    alt="Printed technical resume pages arranged cleanly beside a matte laptop and fountain pen on a minimalist desk"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-10 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500">
                    <FileCheck2 className="w-10 h-10 mb-3 text-[#1D4ED8]" />
                    <p className="font-display text-sm font-semibold text-slate-700">ResumeIQ Document Analysis</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-width 4-column metric overview strip */}
          <div className="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">100 pts</p>
              <p className="text-sm text-slate-600 mt-1">Structured scoring rubric across 6 categories</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">PDF / DOCX</p>
              <p className="text-sm text-slate-600 mt-1">Direct parsing up to 8 MB per upload</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">10 fields</p>
              <p className="text-sm text-slate-600 mt-1">Contact, skills, projects, internships & more</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">6 views</p>
              <p className="text-sm text-slate-600 mt-1">Analyzer, skills charts, matcher & full report</p>
            </div>
          </div>
        </section>

        {/* Capabilities Section */}
        <section id="capabilities" className="bg-white border-y border-slate-200">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-12 py-16 lg:py-24">
            <div className="max-w-2xl mb-12">
              <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-[#0F172A] mb-3">
                Built for clear, evidence-based resume reviews
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Every workflow turns your raw document into organized insights you can act on immediately before submitting your next application.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
              {CAPABILITIES.map((item) => (
                <div key={item.index} className="pt-6 border-t border-slate-200">
                  <h3 className="font-display text-lg font-semibold text-[#0F172A] mb-2">
                    <span className="font-mono text-[#1D4ED8] mr-2">{item.index}</span>
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 100-Point Scoring Rubric Table */}
        <section id="rubric" className="max-w-[1280px] mx-auto px-6 lg:px-12 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-[#0F172A] mb-3">
                How your 100-point score is calculated
              </h2>
              <p className="text-slate-600 leading-relaxed mb-6">
                Rather than hiding behind an arbitrary number, ResumeIQ breaks evaluation into six weighted sections totaling exactly 100 points. Each score is paired with a specific explanation referencing your uploaded file.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('analyzer')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] transition-colors cursor-pointer"
              >
                <span>Score your resume now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-7 overflow-x-auto bg-white border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-3.5 px-5">Evaluation Category</th>
                    <th className="py-3.5 px-5">What is reviewed</th>
                    <th className="py-3.5 px-5 text-right">Max Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {RUBRIC_ROWS.map((row) => (
                    <tr key={row.category} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-5 font-medium text-[#0F172A] whitespace-nowrap">
                        {row.category}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">{row.focus}</td>
                      <td className="py-3.5 px-5 text-right font-mono font-semibold text-[#0F172A] tabular-nums">
                        {row.points}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-semibold text-[#0F172A]">
                    <td className="py-3.5 px-5">Total Score</td>
                    <td className="py-3.5 px-5 text-xs font-normal text-slate-600">
                      Combined weighted evaluation
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono tabular-nums">100</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Workflow Editorial Split */}
        <section id="workflow" className="bg-white border-t border-slate-200">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-12 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
              <div className="lg:col-span-6">
                <div className="h-full min-h-[260px] rounded-lg overflow-hidden bg-slate-200 border border-slate-200">
                  {!reviewError ? (
                    <img
                      src="/src/assets/images/editorial_career_review_1798210870228.jpg"
                      alt="Software engineer reviewing a printed resume beside a laptop at a bright minimalist desk"
                      referrerPolicy="no-referrer"
                      onError={() => setReviewError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-8 bg-slate-100 text-slate-500">
                      <span className="text-sm font-medium">Guided Career Review</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-center">
                <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-[#0F172A] mb-6">
                  Three straightforward steps to a stronger application
                </h2>
                <div className="space-y-6">
                  <div className="pb-5 border-b border-slate-200">
                    <p className="font-display text-base font-semibold text-[#0F172A] mb-1">
                      1. Upload your resume file
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Drag and drop your PDF or DOCX document and optionally specify a target role for tailored gap detection.
                    </p>
                  </div>
                  <div className="pb-5 border-b border-slate-200">
                    <p className="font-display text-base font-semibold text-[#0F172A] mb-1">
                      2. Inspect your scores and skill charts
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Review category proficiency graphs, strong skill evidence, and missing keywords identified across your experience and projects.
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-base font-semibold text-[#0F172A] mb-1">
                      3. Match against target job descriptions
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Paste a real job posting to see your compatibility percentage, tailoring checklist, and printable improvement report.
                    </p>
                  </div>
                </div>
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => onNavigate('analyzer')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Start Your Analysis</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#F8FAFC] border-t border-slate-200 px-6 lg:px-12 py-8">
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-[#0F172A]">ResumeIQ</span>
            <span aria-hidden="true">·</span>
            <span>AI Resume Analyzer</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <button type="button" onClick={() => onNavigate('dashboard')} className="hover:text-[#0F172A] cursor-pointer">
              Dashboard
            </button>
            <button type="button" onClick={() => onNavigate('analyzer')} className="hover:text-[#0F172A] cursor-pointer">
              Resume Analyzer
            </button>
            <button type="button" onClick={() => onNavigate('skills')} className="hover:text-[#0F172A] cursor-pointer">
              Skill Analysis
            </button>
            <button type="button" onClick={() => onNavigate('matcher')} className="hover:text-[#0F172A] cursor-pointer">
              Job Matcher
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
