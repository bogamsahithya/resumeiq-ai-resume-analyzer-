import React, { useRef, useState } from 'react';
import {
  Upload,
  FileText,
  X,
  AlertCircle,
  Loader2,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import type { PageId, ResumeAnalysis } from '../types';
import { formatFileSize, formatShortDate, getScoreTone } from '../lib/storage';

interface AnalyzerPageProps {
  activeAnalysis: ResumeAnalysis | null;
  onAnalysisComplete: (analysis: ResumeAnalysis) => void;
  onNavigate: (page: PageId) => void;
}

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];

function validateFile(file: File): string | null {
  const name = file.name.toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext));
  if (!hasValidExt) {
    return 'Unsupported file type. Please choose a PDF (.pdf) or Word (.docx) document.';
  }
  if (file.size === 0) {
    return 'The selected file is empty. Please upload a valid resume document.';
  }
  if (file.size > MAX_BYTES) {
    return 'File exceeds the 8 MB limit. Please upload a smaller PDF or DOCX file.';
  }
  return null;
}

export function AnalyzerPage({
  activeAnalysis,
  onAnalysisComplete,
  onNavigate,
}: AnalyzerPageProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetRole, setTargetRole] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFilePicked = (file: File | null) => {
    setError(null);
    if (!file) return;
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    handleFilePicked(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a PDF or DOCX resume before analyzing.');
      return;
    }

    setError(null);
    setIsAnalyzing(true);

    try {
      const formData = new FormData();
      formData.append('resume', selectedFile);
      if (targetRole.trim()) {
        formData.append('targetRole', targetRole.trim());
      }

      const response = await fetch('/api/analyze-resume', {
        method: 'POST',
        body: formData,
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.error || 'Resume analysis failed. Please try again.');
      }

      if (!payload?.analysis) {
        throw new Error('Unexpected response from analysis service.');
      }

      onAnalysisComplete(payload.analysis as ResumeAnalysis);
      setSelectedFile(null);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to analyze resume. Please check your file and try again.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const breakdownRows = activeAnalysis
    ? [
        { key: 'Skills', ...activeAnalysis.score.breakdown.skills },
        { key: 'Projects', ...activeAnalysis.score.breakdown.projects },
        { key: 'Experience', ...activeAnalysis.score.breakdown.experience },
        { key: 'Education', ...activeAnalysis.score.breakdown.education },
        { key: 'Formatting & Readability', ...activeAnalysis.score.breakdown.formatting },
        { key: 'Certifications', ...activeAnalysis.score.breakdown.certifications },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
          Resume Analyzer
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Upload a PDF or DOCX resume to extract structured details and calculate a weighted 100-point score.
        </p>
      </div>

      {/* Upload Form Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-6"
      >
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={`rounded-lg border-2 border-dashed px-6 py-12 text-center transition-colors cursor-pointer ${
            isDragging
              ? 'border-[#1D4ED8] bg-[#EFF6FF]/60'
              : selectedFile
                ? 'border-[#15803D]/50 bg-[#F0FDF4]/40'
                : 'border-slate-300 bg-[#F8FAFC] hover:border-[#1D4ED8]'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(e) => handleFilePicked(e.target.files?.[0] ?? null)}
            className="hidden"
          />

          {selectedFile ? (
            <div className="flex flex-col items-center">
              <div className="w-11 h-11 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#15803D] mb-3">
                <FileText className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-[#0F172A] break-all max-w-md">
                {selectedFile.name}
              </p>
              <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                {selectedFile.name.toLowerCase().endsWith('.pdf') ? 'PDF' : 'DOCX'} ·{' '}
                {formatFileSize(selectedFile.size)}
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(null);
                  if (inputRef.current) inputRef.current.value = '';
                }}
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#B91C1C] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Remove file</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="w-11 h-11 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#1D4ED8] mb-3">
                <Upload className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-[#0F172A]">
                Drop your resume here, or click to browse
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Accepts PDF (.pdf) and Word (.docx) files · Maximum 8 MB
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-8">
            <label
              htmlFor="target-role-input"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Target role (optional)
            </label>
            <input
              id="target-role-input"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g., Frontend Software Engineer, Data Analyst Intern, Full-Stack Developer"
              maxLength={120}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>
          <div className="md:col-span-4">
            <button
              type="submit"
              disabled={!selectedFile || isAnalyzing}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-slate-300 disabled:cursor-not-allowed rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing resume...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Upload & Analyze</span>
                </>
              )}
            </button>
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
      </form>

      {/* Extracted Resume Analysis */}
      {activeAnalysis && !isAnalyzing && (
        <div className="space-y-8">
          {/* Candidate Profile Summary */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-slate-200">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  {activeAnalysis.candidate.name}
                </h2>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs text-slate-600">
                  {activeAnalysis.candidate.email && (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {activeAnalysis.candidate.email}
                    </span>
                  )}
                  {activeAnalysis.candidate.phone && (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {activeAnalysis.candidate.phone}
                    </span>
                  )}
                  {activeAnalysis.candidate.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {activeAnalysis.candidate.location}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  {activeAnalysis.fileName} · {activeAnalysis.fileType} · Analyzed{' '}
                  {formatShortDate(activeAnalysis.analyzedAt)} · Target: {activeAnalysis.targetRole}
                </p>
              </div>

              <div className="shrink-0 md:text-right">
                <p className="text-xs font-medium text-slate-500">Overall Resume Score</p>
                <div className="flex items-baseline md:justify-end gap-1.5 mt-1">
                  <span
                    className={`font-mono text-4xl font-bold tabular-nums ${
                      getScoreTone(activeAnalysis.score.total).text
                    }`}
                  >
                    {activeAnalysis.score.total}
                  </span>
                  <span className="font-mono text-sm text-slate-400 tabular-nums">/ 100</span>
                </div>
                <p className="text-xs font-medium text-slate-700 mt-0.5">
                  {activeAnalysis.score.label}
                </p>
              </div>
            </div>

            {activeAnalysis.candidate.summary && (
              <div className="pt-5">
                <p className="text-xs font-medium text-slate-500 mb-1.5">Extracted summary</p>
                <p className="text-sm text-slate-700 leading-relaxed max-w-[75ch]">
                  {activeAnalysis.candidate.summary}
                </p>
              </div>
            )}

            <div className="pt-5 mt-5 border-t border-slate-100 flex flex-wrap gap-6 text-xs font-medium">
              <button
                type="button"
                onClick={() => onNavigate('skills')}
                className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline cursor-pointer"
              >
                <span>Explore Skill Charts</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('matcher')}
                className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline cursor-pointer"
              >
                <span>Match Against Job Description</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('report')}
                className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline cursor-pointer"
              >
                <span>View Improvement Report</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Detailed 100-Point Score Breakdown with Explanations */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="font-display text-base font-semibold text-[#0F172A]">
                Score breakdown & justification
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Why each weighted rubric score was assigned to your resume
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="py-3 px-6">Category</th>
                    <th className="py-3 px-4 w-36">Progress</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Points</th>
                    <th className="py-3 px-6">Explanation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {breakdownRows.map((row) => {
                    const pct = Math.round((row.score / row.max) * 100);
                    return (
                      <tr key={row.key} className="align-top">
                        <td className="py-4 px-6 font-medium text-[#0F172A] whitespace-nowrap">
                          {row.key}
                        </td>
                        <td className="py-4 px-4">
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-1.5">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                backgroundColor:
                                  pct >= 80 ? '#15803D' : pct >= 60 ? '#1D4ED8' : '#D97706',
                              }}
                            />
                          </div>
                          <p className="text-[11px] font-mono text-slate-500 mt-1 tabular-nums">
                            {pct}%
                          </p>
                        </td>
                        <td className="py-4 px-4 text-right font-mono font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                          {row.score} / {row.max}
                        </td>
                        <td className="py-4 px-6 text-slate-600 leading-relaxed max-w-xl">
                          {row.reason}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Extracted Sections Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Education */}
            <section className="bg-white border border-slate-200 rounded-lg p-6">
              <h3 className="font-display text-base font-semibold text-[#0F172A] mb-4">
                Education
              </h3>
              {activeAnalysis.education.length === 0 ? (
                <p className="text-sm text-slate-500">No education entries detected.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {activeAnalysis.education.map((edu, idx) => (
                    <div key={`${edu.degree}-${idx}`} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-sm font-semibold text-[#0F172A]">{edu.degree}</p>
                        <span className="text-xs font-mono text-slate-500 whitespace-nowrap tabular-nums">
                          {edu.year}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{edu.institution}</p>
                      {edu.details && (
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{edu.details}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Certifications */}
            <section className="bg-white border border-slate-200 rounded-lg p-6">
              <h3 className="font-display text-base font-semibold text-[#0F172A] mb-4">
                Certifications
              </h3>
              {activeAnalysis.certifications.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No certifications listed. Adding verified credentials can earn up to 10 points.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {activeAnalysis.certifications.map((cert, idx) => (
                    <div key={`${cert.name}-${idx}`} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-sm font-semibold text-[#0F172A]">{cert.name}</p>
                        <span className="text-xs font-mono text-slate-500 whitespace-nowrap tabular-nums">
                          {cert.year || '—'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{cert.issuer}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Work Experience */}
            <section className="bg-white border border-slate-200 rounded-lg p-6">
              <h3 className="font-display text-base font-semibold text-[#0F172A] mb-4">
                Work experience
              </h3>
              {activeAnalysis.experience.length === 0 ? (
                <p className="text-sm text-slate-500">No full-time work experience detected.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {activeAnalysis.experience.map((exp, idx) => (
                    <div key={`${exp.company}-${idx}`} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-sm font-semibold text-[#0F172A]">{exp.role}</p>
                        <span className="text-xs font-mono text-slate-500 whitespace-nowrap">
                          {exp.duration}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 mb-2">{exp.company}</p>
                      <ul className="space-y-1 text-xs text-slate-600 leading-relaxed list-disc pl-4">
                        {exp.highlights.map((h, hIdx) => (
                          <li key={hIdx}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Internships */}
            <section className="bg-white border border-slate-200 rounded-lg p-6">
              <h3 className="font-display text-base font-semibold text-[#0F172A] mb-4">
                Internships
              </h3>
              {activeAnalysis.internships.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No internships listed. See the Improvement Report for internship positioning tips.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {activeAnalysis.internships.map((intern, idx) => (
                    <div key={`${intern.company}-${idx}`} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-sm font-semibold text-[#0F172A]">{intern.role}</p>
                        <span className="text-xs font-mono text-slate-500 whitespace-nowrap">
                          {intern.duration}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 mb-2">{intern.company}</p>
                      <ul className="space-y-1 text-xs text-slate-600 leading-relaxed list-disc pl-4">
                        {intern.highlights.map((h, hIdx) => (
                          <li key={hIdx}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Projects Section */}
          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <h3 className="font-display text-base font-semibold text-[#0F172A] mb-4">
              Projects
            </h3>
            {activeAnalysis.projects.length === 0 ? (
              <p className="text-sm text-slate-500">No projects extracted from the resume.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {activeAnalysis.projects.map((proj, idx) => (
                  <div key={`${proj.title}-${idx}`} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0F172A]">{proj.title}</p>
                      {proj.techStack.length > 0 && (
                        <p className="text-xs text-slate-500">{proj.techStack.join(' · ')}</p>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                      {proj.description}
                    </p>
                    {proj.impact && (
                      <p className="text-xs text-[#15803D] mt-1.5 font-medium">
                        Outcome: {proj.impact}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Skills Lists */}
          <section className="bg-white border border-slate-200 rounded-lg p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-xs font-semibold text-slate-500 mb-2">Programming Languages</h3>
              <p className="text-sm text-[#0F172A] leading-relaxed">
                {activeAnalysis.programmingLanguages.length > 0
                  ? activeAnalysis.programmingLanguages.join(' · ')
                  : 'None listed'}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500 mb-2">Technical Skills</h3>
              <p className="text-sm text-[#0F172A] leading-relaxed">
                {activeAnalysis.technicalSkills.length > 0
                  ? activeAnalysis.technicalSkills.join(' · ')
                  : 'None listed'}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500 mb-2">Soft Skills</h3>
              <p className="text-sm text-[#0F172A] leading-relaxed">
                {activeAnalysis.softSkills.length > 0
                  ? activeAnalysis.softSkills.join(' · ')
                  : 'None listed'}
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
