export type PageId =
  | 'home'
  | 'dashboard'
  | 'analyzer'
  | 'skills'
  | 'matcher'
  | 'report';

export interface ScoreCategory {
  score: number;
  max: number;
  reason: string;
}

export interface ResumeScoreBreakdown {
  skills: ScoreCategory;
  projects: ScoreCategory;
  education: ScoreCategory;
  experience: ScoreCategory;
  formatting: ScoreCategory;
  certifications: ScoreCategory;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  year: string;
  details: string;
}

export interface ExperienceEntry {
  role: string;
  company: string;
  duration: string;
  highlights: string[];
}

export interface ProjectEntry {
  title: string;
  techStack: string[];
  description: string;
  impact: string;
}

export interface CertificationEntry {
  name: string;
  issuer: string;
  year: string;
}

export interface SkillGroup {
  category: string;
  proficiency: number;
  skills: string[];
}

export interface StrongSkill {
  name: string;
  category: string;
  evidence: string;
}

export interface MissingSkill {
  name: string;
  priority: 'High' | 'Medium' | 'Low';
  reason: string;
}

export interface ImprovementItem {
  title: string;
  area: string;
  priority: 'High' | 'Medium' | 'Low';
  detail: string;
}

export interface SummaryRewrite {
  tone: string;
  text: string;
}

export interface ProjectRecommendation {
  project: string;
  suggestion: string;
  suggestedMetric: string;
}

export interface FormattingIssue {
  issue: string;
  fix: string;
}

export interface ResumeAnalysis {
  id: string;
  fileName: string;
  fileType: 'PDF' | 'DOCX';
  fileSize: number;
  analyzedAt: string;
  targetRole: string;
  candidate: {
    name: string;
    email: string;
    phone: string;
    location: string;
    summary: string;
  };
  education: EducationEntry[];
  experience: ExperienceEntry[];
  internships: ExperienceEntry[];
  projects: ProjectEntry[];
  certifications: CertificationEntry[];
  programmingLanguages: string[];
  technicalSkills: string[];
  softSkills: string[];
  score: {
    total: number;
    label: string;
    breakdown: ResumeScoreBreakdown;
  };
  skillAnalysis: {
    categories: SkillGroup[];
    strongSkills: StrongSkill[];
    missingSkills: MissingSkill[];
  };
  suggestions: {
    improvements: ImprovementItem[];
    missingKeywords: string[];
    summaryRewrites: SummaryRewrite[];
    projectRecommendations: ProjectRecommendation[];
    internshipTips: string[];
    formattingAndGrammar: FormattingIssue[];
  };
}

export interface JobMatchResult {
  id: string;
  resumeId: string;
  resumeName: string;
  jobTitle: string;
  jobDescriptionSnippet: string;
  matchedAt: string;
  compatibilityScore: number;
  verdict: string;
  summary: string;
  matchingSkills: Array<{
    skill: string;
    evidence: string;
  }>;
  missingSkills: Array<{
    skill: string;
    importance: 'Critical' | 'Preferred';
    howToAdd: string;
  }>;
  skillsToLearn: Array<{
    skill: string;
    timeframe: string;
    resourceHint: string;
  }>;
  tailoringTips: string[];
}
