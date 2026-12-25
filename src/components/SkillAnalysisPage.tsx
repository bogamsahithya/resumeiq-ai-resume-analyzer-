import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Upload } from 'lucide-react';
import type { PageId, ResumeAnalysis } from '../types';

interface SkillAnalysisPageProps {
  activeAnalysis: ResumeAnalysis | null;
  onNavigate: (page: PageId) => void;
}

const PIE_COLORS = ['#1D4ED8', '#0F172A', '#15803D'];

export function SkillAnalysisPage({ activeAnalysis, onNavigate }: SkillAnalysisPageProps) {
  if (!activeAnalysis) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
            Skill Analysis
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Visualize technical, programming, and soft skills alongside priority gaps.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg px-6 py-16 text-center max-w-2xl">
          <h2 className="font-display text-lg font-semibold text-[#0F172A] mb-2">
            Upload a resume to inspect skills
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
            Skill categories, proficiency charts, and missing skill recommendations are generated from your analyzed resume.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('analyzer')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Go to Resume Analyzer</span>
          </button>
        </div>
      </div>
    );
  }

  const categoryData = activeAnalysis.skillAnalysis.categories.map((cat) => ({
    name: cat.category,
    proficiency: cat.proficiency,
    count: cat.skills.length,
    skills: cat.skills,
  }));

  const compositionData = [
    { name: 'Programming Languages', value: activeAnalysis.programmingLanguages.length },
    { name: 'Technical Skills', value: activeAnalysis.technicalSkills.length },
    { name: 'Soft Skills', value: activeAnalysis.softSkills.length },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
          Skill Analysis
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Categorized skill breakdown for {activeAnalysis.candidate.name} · Target: {activeAnalysis.targetRole}
        </p>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Estimated proficiency by category
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-6">
            Grounded in depth of resume usage across projects, internships, and work history
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryData}
                margin={{ top: 8, right: 16, left: 0, bottom: 24 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#334155', fontSize: 11 }}
                  angle={-15}
                  textAnchor="end"
                  interval={0}
                  height={50}
                  axisLine={{ stroke: '#E2E8F0' }}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: '#64748B', fontSize: 11 }}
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
                  formatter={(value: unknown) => [`${value}%`, 'Evidence strength']}
                />
                <Bar dataKey="proficiency" fill="#1D4ED8" radius={[4, 4, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Skill balance profile
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Relative coverage across skill groups
          </p>
          <div className="h-72 w-full">
            {categoryData.length >= 3 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={categoryData}>
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis
                    dataKey="name"
                    tick={{ fill: '#334155', fontSize: 11 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fill: '#94A3B8', fontSize: 10 }}
                  />
                  <Radar
                    name="Proficiency"
                    dataKey="proficiency"
                    stroke="#1D4ED8"
                    fill="#1D4ED8"
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                Add more skill groups for radar visualization.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Composition + Grouped List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Skill type mix
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Distribution of extracted languages, tools, and soft skills
          </p>
          <div className="h-56 w-full">
            {compositionData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={compositionData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {compositionData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                No skills extracted yet.
              </div>
            )}
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs">
            {compositionData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    aria-hidden="true"
                  />
                  {item.name}
                </span>
                <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
          <h2 className="font-display text-base font-semibold text-[#0F172A] mb-4">
            Skills by category
          </h2>
          <div className="divide-y divide-slate-100">
            {categoryData.map((group) => (
              <div key={group.name} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-4 mb-1">
                  <p className="text-sm font-semibold text-[#0F172A]">{group.name}</p>
                  <span className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
                    {group.count} skills · {group.proficiency}%
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {group.skills.length > 0 ? group.skills.join(' · ') : 'None listed'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Strong Skills Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Strong skills backed by evidence
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="py-3 px-6">Skill</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-6">Resume Evidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {activeAnalysis.skillAnalysis.strongSkills.map((item) => (
                <tr key={item.name}>
                  <td className="py-3.5 px-6 font-medium text-[#15803D] whitespace-nowrap">
                    {item.name}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {item.category}
                  </td>
                  <td className="py-3.5 px-6 text-slate-600">{item.evidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Missing / Recommended Skills Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Missing & recommended skills
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Skills that would strengthen competitiveness for {activeAnalysis.targetRole}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="py-3 px-6">Recommended Skill</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-6">Why It Matters</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {activeAnalysis.skillAnalysis.missingSkills.map((item) => (
                <tr key={item.name}>
                  <td className="py-3.5 px-6 font-medium text-[#0F172A] whitespace-nowrap">
                    {item.name}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`text-xs font-semibold ${
                        item.priority === 'High'
                          ? 'text-[#B91C1C]'
                          : item.priority === 'Medium'
                            ? 'text-[#B45309]'
                            : 'text-slate-600'
                      }`}
                    >
                      {item.priority}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-slate-600">{item.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
