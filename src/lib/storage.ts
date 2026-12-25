import type { JobMatchResult, ResumeAnalysis } from '../types';

const ANALYSES_KEY = 'resumeiq_analyses_v1';
const MATCHES_KEY = 'resumeiq_job_matches_v1';
const MAX_SAVED_ANALYSES = 12;
const MAX_SAVED_MATCHES = 20;

export function loadSavedAnalyses(): ResumeAnalysis[] {
  try {
    const raw = window.localStorage.getItem(ANALYSES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAnalyses(items: ResumeAnalysis[]): void {
  try {
    window.localStorage.setItem(
      ANALYSES_KEY,
      JSON.stringify(items.slice(0, MAX_SAVED_ANALYSES))
    );
  } catch {
    // Ignore storage quota issues safely
  }
}

export function loadSavedMatches(): JobMatchResult[] {
  try {
    const raw = window.localStorage.getItem(MATCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMatches(items: JobMatchResult[]): void {
  try {
    window.localStorage.setItem(
      MATCHES_KEY,
      JSON.stringify(items.slice(0, MAX_SAVED_MATCHES))
    );
  } catch {
    // Ignore storage quota issues safely
  }
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getScoreTone(score: number): {
  text: string;
  bar: string;
  label: string;
} {
  if (score >= 80) {
    return { text: 'text-[#15803D]', bar: '#15803D', label: 'Strong' };
  }
  if (score >= 60) {
    return { text: 'text-[#B45309]', bar: '#D97706', label: 'Solid' };
  }
  return { text: 'text-[#B91C1C]', bar: '#DC2626', label: 'Needs Work' };
}
