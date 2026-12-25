import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { Upload, ArrowRight, Trash2, FileText } from 'lucide-react';
import type { JobMatchResult, PageId, ResumeAnalysis } from '../types';
import { formatFileSize, formatShortDate, getScoreTone } from '../lib/storage';

interface DashboardPageProps {
  analyses: ResumeAnalysis[];
  activeAnalysis: ResumeAnalysis | null;
  matches: JobMatchResult[];
  onSelectAnalysis: (id: string) => void;
  onDeleteAnalysis: (id: string) => void;
  onNavigate: (page: PageId) => void;
}

export function DashboardPage({
  analyses,
  activeAnalysis,
  matches,
  onSelectAnalysis,
  onDeleteAnalysis,
  onNavigate,
}: DashboardPageProps) {
  if (!activeAnalysis) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
            Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Your resume score overview, extracted skills, and recent analyses will appear here.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg px-6 py-16 text-center max-w-2xl">
          <div className="w-12 h-12 mx-auto rounded-lg bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center mb-4">
            <FileText className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-semibold text-[#0F172A] mb-2">
            No resume analyzed yet
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto mb-6 leading-relaxed">
            Upload a PDF or DOCX resume to calculate your 100-point rubric score, map technical and soft skills, and unlock personalized improvement recommendations.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('analyzer')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Upload First Resume</span>
          </button>
        </div>
      </div>
    );
  }

  const tone = getScoreTone(activeAnalysis.score.total);
  const { breakdown } = activeAnalysis.score;

  const chartData = [
    { name: 'Skills', score: breakdown.skills.score, max: 25, pct: Math.round((breakdown.skills.score / 25) * 100) },
    { name: 'Projects', score: breakdown.projects.score, max: 20, pct: Math.round((breakdown.projects.score / 20) * 100) },
    { name: 'Experience', score: breakdown.experience.score, max: 20, pct: Math.round((breakdown.experience.score / 20) * 100) },
    { name: 'Education', score: breakdown.education.score, max: 15, pct: Math.round((breakdown.education.score / 15) * 100) },
    { name: 'Formatting', score: breakdown.formatting.score, max: 10, pct: Math.round((breakdown.formatting.score / 10) * 100) },
    { name: 'Certifications', score: breakdown.certifications.score, max: 10, pct: Math.round((breakdown.certifications.score / 10) * 100) },
  ];

  const totalSkillsCount =
    activeAnalysis.programmingLanguages.length +
    activeAnalysis.technicalSkills.length +
    activeAnalysis.softSkills.length;

  const latestMatchForActive = matches.find((m) => m.resumeId === activeAnalysis.id) ?? null;

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
            Dashboard
          </h1>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mt-1">
            <span className="font-medium text-slate-700">{activeAnalysis.candidate.name}</span>
            <span aria-hidden="true">·</span>
            <span>{activeAnalysis.fileName}</span>
            <span aria-hidden="true">·</span>
            <span>{formatShortDate(activeAnalysis.analyzedAt)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('report')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>View Improvement Report</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Top KPI Strip (single elevation) */}
      <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-6">
          <p className="text-xs font-medium text-slate-500 mb-2">Overall Score</p>
          <div className="flex items-baseline gap-2">
            <span className={`font-mono text-3xl font-semibold tabular-nums ${tone.text}`}>
              {activeAnalysis.score.total}
            </span>
            <span className="font-mono text-sm text-slate-400 tabular-nums">/ 100</span>
          </div>
          <p className="text-xs text-slate-600 mt-1">{activeAnalysis.score.label}</p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500 mb-2">Skills Identified</p>
          <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums">
            {totalSkillsCount}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            {activeAnalysis.programmingLanguages.length} languages · {activeAnalysis.softSkills.length} soft skills
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500 mb-2">Projects & Internships</p>
          <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums">
            {activeAnalysis.projects.length + activeAnalysis.internships.length}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            {activeAnalysis.projects.length} projects · {activeAnalysis.internships.length} internships
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500 mb-2">Job Compatibility</p>
          {latestMatchForActive ? (
            <>
              <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums">
                {latestMatchForActive.compatibilityScore}%
              </p>
              <p className="text-xs text-slate-600 mt-1 truncate">
                {latestMatchForActive.jobTitle}
              </p>
            </>
          ) : (
            <>
              <p className="font-mono text-3xl font-semibold text-slate-300 tabular-nums">—</p>
              <button
                type="button"
                onClick={() => onNavigate('matcher')}
                className="text-xs font-medium text-[#1D4ED8] hover:underline mt-1 cursor-pointer"
              >
                Compare with a job description
              </button>
            </>
          )}
        </div>
      </div>

      {/* Score Breakdown Chart + Skills Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0F172A]">
                Rubric score breakdown
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Percentage achieved within each weighted category
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analyzer')}
              className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Read scoring reasons
            </button>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 16, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={{ stroke: '#E2E8F0' }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={100}
                  tick={{ fill: '#0F172A', fontSize: 12, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown, _name: unknown, props: { payload?: { score: number; max: number } }) => [
                    `${props.payload?.score ?? 0} / ${props.payload?.max ?? 0} pts (${value}%)`,
                    'Score',
                  ]}
                />
                <Bar dataKey="pct" radius={[0, 4, 4, 0]} barSize={24}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.pct >= 80
                          ? '#15803D'
                          : entry.pct >= 60
                            ? '#1D4ED8'
                            : '#D97706'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              Skills snapshot
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('skills')}
              className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Skill Analysis
            </button>
          </div>

          <div className="space-y-5 flex-1">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1.5">Programming Languages</p>
              <p className="text-sm text-[#0F172A] leading-relaxed">
                {activeAnalysis.programmingLanguages.length > 0
                  ? activeAnalysis.programmingLanguages.join(' · ')
                  : 'None listed in document'}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-500 mb-1.5">Key Technical Skills</p>
              <p className="text-sm text-[#0F172A] leading-relaxed">
                {activeAnalysis.technicalSkills.length > 0
                  ? activeAnalysis.technicalSkills.slice(0, 12).join(' · ')
                  : 'None listed in document'}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-500 mb-1.5">High-Priority Missing Skills</p>
              <div className="space-y-1.5 mt-2">
                {activeAnalysis.skillAnalysis.missingSkills.slice(0, 4).map((skill) => (
                  <div key={skill.name} className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-[#0F172A] truncate">{skill.name}</span>
                    <span
                      className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                        skill.priority === 'High'
                          ? 'text-[#B91C1C]'
                          : skill.priority === 'Medium'
                            ? 'text-[#B45309]'
                            : 'text-slate-500'
                      }`}
                    >
                      {skill.priority} priority
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Analysis Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Recent analyses
          </h2>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {analyses.length} saved
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="py-3 px-6">Candidate / File</th>
                <th className="py-3 px-4">Format</th>
                <th className="py-3 px-4">Target Role</th>
                <th className="py-3 px-4">Analyzed</th>
                <th className="py-3 px-4 text-right">Score</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {analyses.map((item) => {
                const isSelected = item.id === activeAnalysis.id;
                const itemTone = getScoreTone(item.score.total);
                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      isSelected ? 'bg-[#EFF6FF]/50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-6">
                      <button
                        type="button"
                        onClick={() => onSelectAnalysis(item.id)}
                        className="text-left group cursor-pointer"
                      >
                        <p className="font-medium text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors">
                          {item.candidate.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate max-w-[260px]">
                          {item.fileName} · {formatFileSize(item.fileSize)}
                        </p>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-xs font-mono text-slate-600">{item.fileType}</td>
                    <td className="py-3 px-4 text-slate-600 truncate max-w-[200px]">
                      {item.targetRole}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {formatShortDate(item.analyzedAt)}
                    </td>
                    <td className={`py-3 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${itemTone.text}`}>
                      {item.score.total} / 100
                    </td>
                    <td className="py-3 px-6 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectAnalysis(item.id);
                            onNavigate('analyzer');
                          }}
                          className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                        >
                          {isSelected ? 'Viewing' : 'Open'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteAnalysis(item.id)}
                          aria-label={`Delete analysis for ${item.fileName}`}
                          className="p-1 text-slate-400 hover:text-[#B91C1C] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
