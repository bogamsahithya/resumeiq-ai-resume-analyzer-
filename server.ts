import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import dotenv from 'dotenv';
import multer from 'multer';
import mammoth from 'mammoth';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB
const MAX_TEXT_CHARS = 45000;
const MAX_JD_CHARS = 20000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_BYTES, files: 1 },
});

const RESUME_ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    candidate: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        email: { type: 'string' },
        phone: { type: 'string' },
        location: { type: 'string' },
        summary: { type: 'string' },
      },
      required: ['name', 'email', 'phone', 'location', 'summary'],
    },
    education: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          degree: { type: 'string' },
          institution: { type: 'string' },
          year: { type: 'string' },
          details: { type: 'string' },
        },
        required: ['degree', 'institution', 'year', 'details'],
      },
    },
    experience: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          role: { type: 'string' },
          company: { type: 'string' },
          duration: { type: 'string' },
          highlights: { type: 'array', items: { type: 'string' } },
        },
        required: ['role', 'company', 'duration', 'highlights'],
      },
    },
    internships: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          role: { type: 'string' },
          company: { type: 'string' },
          duration: { type: 'string' },
          highlights: { type: 'array', items: { type: 'string' } },
        },
        required: ['role', 'company', 'duration', 'highlights'],
      },
    },
    projects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          techStack: { type: 'array', items: { type: 'string' } },
          description: { type: 'string' },
          impact: { type: 'string' },
        },
        required: ['title', 'techStack', 'description', 'impact'],
      },
    },
    certifications: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          issuer: { type: 'string' },
          year: { type: 'string' },
        },
        required: ['name', 'issuer', 'year'],
      },
    },
    programmingLanguages: { type: 'array', items: { type: 'string' } },
    technicalSkills: { type: 'array', items: { type: 'string' } },
    softSkills: { type: 'array', items: { type: 'string' } },
    scoreBreakdown: {
      type: 'object',
      properties: {
        skills: {
          type: 'object',
          properties: {
            score: { type: 'number' },
            reason: { type: 'string' },
          },
          required: ['score', 'reason'],
        },
        projects: {
          type: 'object',
          properties: {
            score: { type: 'number' },
            reason: { type: 'string' },
          },
          required: ['score', 'reason'],
        },
        education: {
          type: 'object',
          properties: {
            score: { type: 'number' },
            reason: { type: 'string' },
          },
          required: ['score', 'reason'],
        },
        experience: {
          type: 'object',
          properties: {
            score: { type: 'number' },
            reason: { type: 'string' },
          },
          required: ['score', 'reason'],
        },
        formatting: {
          type: 'object',
          properties: {
            score: { type: 'number' },
            reason: { type: 'string' },
          },
          required: ['score', 'reason'],
        },
        certifications: {
          type: 'object',
          properties: {
            score: { type: 'number' },
            reason: { type: 'string' },
          },
          required: ['score', 'reason'],
        },
      },
      required: [
        'skills',
        'projects',
        'education',
        'experience',
        'formatting',
        'certifications',
      ],
    },
    skillAnalysis: {
      type: 'object',
      properties: {
        categories: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              category: { type: 'string' },
              proficiency: { type: 'number' },
              skills: { type: 'array', items: { type: 'string' } },
            },
            required: ['category', 'proficiency', 'skills'],
          },
        },
        strongSkills: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              category: { type: 'string' },
              evidence: { type: 'string' },
            },
            required: ['name', 'category', 'evidence'],
          },
        },
        missingSkills: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              priority: { type: 'string', enum: ['High', 'Medium', 'Low'] },
              reason: { type: 'string' },
            },
            required: ['name', 'priority', 'reason'],
          },
        },
      },
      required: ['categories', 'strongSkills', 'missingSkills'],
    },
    suggestions: {
      type: 'object',
      properties: {
        improvements: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              area: { type: 'string' },
              priority: { type: 'string', enum: ['High', 'Medium', 'Low'] },
              detail: { type: 'string' },
            },
            required: ['title', 'area', 'priority', 'detail'],
          },
        },
        missingKeywords: { type: 'array', items: { type: 'string' } },
        summaryRewrites: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              tone: { type: 'string' },
              text: { type: 'string' },
            },
            required: ['tone', 'text'],
          },
        },
        projectRecommendations: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              project: { type: 'string' },
              suggestion: { type: 'string' },
              suggestedMetric: { type: 'string' },
            },
            required: ['project', 'suggestion', 'suggestedMetric'],
          },
        },
        internshipTips: { type: 'array', items: { type: 'string' } },
        formattingAndGrammar: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              issue: { type: 'string' },
              fix: { type: 'string' },
            },
            required: ['issue', 'fix'],
          },
        },
      },
      required: [
        'improvements',
        'missingKeywords',
        'summaryRewrites',
        'projectRecommendations',
        'internshipTips',
        'formattingAndGrammar',
      ],
    },
  },
  required: [
    'candidate',
    'education',
    'experience',
    'internships',
    'projects',
    'certifications',
    'programmingLanguages',
    'technicalSkills',
    'softSkills',
    'scoreBreakdown',
    'skillAnalysis',
    'suggestions',
  ],
};

const JOB_MATCH_SCHEMA = {
  type: 'object',
  properties: {
    compatibilityScore: { type: 'number' },
    verdict: { type: 'string' },
    summary: { type: 'string' },
    matchingSkills: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          skill: { type: 'string' },
          evidence: { type: 'string' },
        },
        required: ['skill', 'evidence'],
      },
    },
    missingSkills: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          skill: { type: 'string' },
          importance: { type: 'string', enum: ['Critical', 'Preferred'] },
          howToAdd: { type: 'string' },
        },
        required: ['skill', 'importance', 'howToAdd'],
      },
    },
    skillsToLearn: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          skill: { type: 'string' },
          timeframe: { type: 'string' },
          resourceHint: { type: 'string' },
        },
        required: ['skill', 'timeframe', 'resourceHint'],
      },
    },
    tailoringTips: { type: 'array', items: { type: 'string' } },
  },
  required: [
    'compatibilityScore',
    'verdict',
    'summary',
    'matchingSkills',
    'missingSkills',
    'skillsToLearn',
    'tailoringTips',
  ],
};

function clampScore(value: unknown, max: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round(Math.max(0, Math.min(max, num)));
}

function getScoreLabel(total: number): string {
  if (total >= 85) return 'Strong Resume';
  if (total >= 70) return 'Solid Foundation';
  if (total >= 55) return 'Needs Refinement';
  return 'Early Draft';
}

function hasPdfMagicBytes(buffer: Buffer): boolean {
  return (
    buffer.length >= 4 &&
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46
  );
}

function hasZipMagicBytes(buffer: Buffer): boolean {
  return (
    buffer.length >= 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04
  );
}

function sanitizeFileName(rawName: string): string {
  const base = path.basename(rawName || 'resume.pdf');
  return base.replace(/[^\w.\- ()]/g, '_').slice(0, 120);
}

function safeString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value.trim() : fallback;
}

function safeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((item) => item.length > 0);
}

async function callGeminiWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 0;
      const retryable = status === 503 || status === 500 || status === 504;
      if (!retryable || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

function formatApiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err ?? '');
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 0;

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message: 'Analysis service is not configured yet. Please check your API key in Settings > Secrets.',
    };
  }
  if (status === 403 || /PERMISSION_DENIED|API_KEY_INVALID/i.test(rawMessage)) {
    return {
      status: 403,
      message: 'The configured API key could not be authorized. Please verify it in Settings > Secrets.',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMessage)) {
    return {
      status: 429,
      message: 'Analysis quota has been temporarily reached. Please wait a moment and try again.',
    };
  }
  if (rawMessage.includes('Unexpected token') || rawMessage.includes('JSON')) {
    return {
      status: 502,
      message: 'Could not parse the structured resume evaluation. Please try uploading again.',
    };
  }
  return {
    status: 500,
    message: 'Unable to complete resume analysis right now. Please try again with a clear PDF or DOCX file.',
  };
}

const app = express();
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.post(
  '/api/analyze-resume',
  (req: Request, res: Response, next: NextFunction) => {
    upload.single('resume')(req, res, (err: unknown) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          res.status(413).json({
            error: 'File is too large. Please upload a PDF or DOCX smaller than 8 MB.',
          });
          return;
        }
        res.status(400).json({ error: `Upload error: ${err.message}` });
        return;
      }
      if (err) {
        res.status(400).json({ error: 'Invalid file upload request.' });
        return;
      }
      next();
    });
  },
  async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'API key is missing. Please configure GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const file = req.file;
      if (!file || !file.buffer || file.buffer.length === 0) {
        res.status(400).json({ error: 'Please upload a valid PDF or DOCX resume file.' });
        return;
      }

      const cleanFileName = sanitizeFileName(file.originalname);
      const ext = path.extname(cleanFileName).toLowerCase();
      const targetRole = safeString(req.body?.targetRole, '').slice(0, 120);

      let fileType: 'PDF' | 'DOCX';
      let contentBlock:
        | { type: 'document'; mime_type: 'application/pdf'; data: string }
        | { type: 'text'; text: string };

      if (ext === '.pdf') {
        if (!hasPdfMagicBytes(file.buffer)) {
          res.status(400).json({
            error: 'The uploaded file does not appear to be a valid PDF document.',
          });
          return;
        }
        fileType = 'PDF';
        contentBlock = {
          type: 'document',
          mime_type: 'application/pdf',
          data: file.buffer.toString('base64'),
        };
      } else if (ext === '.docx') {
        if (!hasZipMagicBytes(file.buffer)) {
          res.status(400).json({
            error: 'The uploaded file does not appear to be a valid DOCX document.',
          });
          return;
        }
        fileType = 'DOCX';
        const extracted = await mammoth.extractRawText({ buffer: file.buffer });
        const resumeText = extracted.value.trim();
        if (resumeText.length < 25) {
          res.status(400).json({
            error: 'We could not extract enough text from that DOCX file. Ensure it is not blank or image-only.',
          });
          return;
        }
        contentBlock = {
          type: 'text',
          text: `Resume text extracted from DOCX:\n\n${resumeText.slice(0, MAX_TEXT_CHARS)}`,
        };
      } else {
        res.status(400).json({
          error: 'Unsupported file format. Please upload a PDF (.pdf) or Word (.docx) file.',
        });
        return;
      }

      const roleContext = targetRole
        ? `The candidate is targeting the role: "${targetRole}". Tailor missing skills, missing keywords, and improvement recommendations toward this role.`
        : 'Infer the most likely target role from the resume content and tailor missing skills, keywords, and improvement recommendations accordingly.';

      const prompt = `Analyze the attached resume carefully and return a complete, honest, evidence-based JSON evaluation.

${roleContext}

Scoring Rubric (strictly follow these maximums and justify each score with specific observations from the resume):
- skills: 0 to 25 points (breadth, depth, relevance, and clarity of technical & soft skills)
- projects: 0 to 20 points (complexity, tech stack clarity, real-world utility, quantified outcomes)
- education: 0 to 15 points (degree relevance, academic details, coursework/honors if listed)
- experience: 0 to 20 points (internships, work history, action verbs, measurable impact)
- formatting: 0 to 10 points (readability, structure, section clarity, grammar, ATS friendliness)
- certifications: 0 to 10 points (relevant verified certifications, licenses, or structured credentials)

Rules:
- Extract every section honestly. If a field such as phone, email, internships, or certifications is absent in the resume, return an empty string or empty array rather than inventing details.
- For skillAnalysis.categories, group skills into 4 to 6 meaningful categories (e.g., Programming Languages, Frontend & UI, Backend & APIs, Data & Databases, Cloud & DevOps, Soft Skills) with realistic proficiency estimates (0-100) based strictly on resume evidence.
- Provide 4 to 8 strongSkills, 4 to 8 missingSkills, 5 to 8 concrete improvements, 6 to 12 missingKeywords, 2 to 3 distinct professional summaryRewrites (e.g., "Concise & Impactful", "Technical Specialist", "Early-Career / Internship"), projectRecommendations for the listed projects (or portfolio advice if none), 4 to 6 internshipTips, and 3 to 6 formattingAndGrammar findings.`;

      const interaction = await callGeminiWithRetry(() =>
        ai.interactions.create({
          model: 'gemini-helium',
          system_instruction:
            'You are an experienced technical recruiter and career coach evaluating resumes. Be accurate, constructive, beginner-friendly, and grounded strictly in the provided document. Never invent credentials, metrics, employers, or contact information that are not present in the resume.',
          input: [contentBlock, { type: 'text', text: prompt }],
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: RESUME_ANALYSIS_SCHEMA,
          },
          store: false,
        })
      );

      const jsonText = interaction.output_text?.trim();
      if (!jsonText) {
        res.status(502).json({
          error: 'The analysis returned an empty response. Please try uploading the resume again.',
        });
        return;
      }

      const parsed = JSON.parse(jsonText);

      const skillsScore = clampScore(parsed?.scoreBreakdown?.skills?.score, 25);
      const projectsScore = clampScore(parsed?.scoreBreakdown?.projects?.score, 20);
      const educationScore = clampScore(parsed?.scoreBreakdown?.education?.score, 15);
      const experienceScore = clampScore(parsed?.scoreBreakdown?.experience?.score, 20);
      const formattingScore = clampScore(parsed?.scoreBreakdown?.formatting?.score, 10);
      const certificationsScore = clampScore(parsed?.scoreBreakdown?.certifications?.score, 10);

      const total =
        skillsScore +
        projectsScore +
        educationScore +
        experienceScore +
        formattingScore +
        certificationsScore;

      const normalized = {
        id: crypto.randomUUID(),
        fileName: cleanFileName,
        fileType,
        fileSize: file.size,
        analyzedAt: new Date().toISOString(),
        targetRole: targetRole || 'General Software & Tech Role',
        candidate: {
          name: safeString(parsed?.candidate?.name, 'Unnamed Candidate'),
          email: safeString(parsed?.candidate?.email, ''),
          phone: safeString(parsed?.candidate?.phone, ''),
          location: safeString(parsed?.candidate?.location, ''),
          summary: safeString(parsed?.candidate?.summary, ''),
        },
        education: Array.isArray(parsed?.education) ? parsed.education : [],
        experience: Array.isArray(parsed?.experience) ? parsed.experience : [],
        internships: Array.isArray(parsed?.internships) ? parsed.internships : [],
        projects: Array.isArray(parsed?.projects) ? parsed.projects : [],
        certifications: Array.isArray(parsed?.certifications) ? parsed.certifications : [],
        programmingLanguages: safeStringArray(parsed?.programmingLanguages),
        technicalSkills: safeStringArray(parsed?.technicalSkills),
        softSkills: safeStringArray(parsed?.softSkills),
        score: {
          total,
          label: getScoreLabel(total),
          breakdown: {
            skills: {
              score: skillsScore,
              max: 25,
              reason: safeString(parsed?.scoreBreakdown?.skills?.reason, 'Evaluated based on listed skills.'),
            },
            projects: {
              score: projectsScore,
              max: 20,
              reason: safeString(parsed?.scoreBreakdown?.projects?.reason, 'Evaluated based on project depth.'),
            },
            education: {
              score: educationScore,
              max: 15,
              reason: safeString(parsed?.scoreBreakdown?.education?.reason, 'Evaluated based on education background.'),
            },
            experience: {
              score: experienceScore,
              max: 20,
              reason: safeString(parsed?.scoreBreakdown?.experience?.reason, 'Evaluated based on work and internship history.'),
            },
            formatting: {
              score: formattingScore,
              max: 10,
              reason: safeString(parsed?.scoreBreakdown?.formatting?.reason, 'Evaluated based on document structure and readability.'),
            },
            certifications: {
              score: certificationsScore,
              max: 10,
              reason: safeString(parsed?.scoreBreakdown?.certifications?.reason, 'Evaluated based on listed certifications.'),
            },
          },
        },
        skillAnalysis: {
          categories: Array.isArray(parsed?.skillAnalysis?.categories)
            ? parsed.skillAnalysis.categories.map((cat: Record<string, unknown>) => ({
                category: safeString(cat.category, 'Other'),
                proficiency: clampScore(cat.proficiency, 100),
                skills: safeStringArray(cat.skills),
              }))
            : [],
          strongSkills: Array.isArray(parsed?.skillAnalysis?.strongSkills)
            ? parsed.skillAnalysis.strongSkills
            : [],
          missingSkills: Array.isArray(parsed?.skillAnalysis?.missingSkills)
            ? parsed.skillAnalysis.missingSkills
            : [],
        },
        suggestions: {
          improvements: Array.isArray(parsed?.suggestions?.improvements)
            ? parsed.suggestions.improvements
            : [],
          missingKeywords: safeStringArray(parsed?.suggestions?.missingKeywords),
          summaryRewrites: Array.isArray(parsed?.suggestions?.summaryRewrites)
            ? parsed.suggestions.summaryRewrites
            : [],
          projectRecommendations: Array.isArray(parsed?.suggestions?.projectRecommendations)
            ? parsed.suggestions.projectRecommendations
            : [],
          internshipTips: safeStringArray(parsed?.suggestions?.internshipTips),
          formattingAndGrammar: Array.isArray(parsed?.suggestions?.formattingAndGrammar)
            ? parsed.suggestions.formattingAndGrammar
            : [],
        },
      };

      res.json({ analysis: normalized });
    } catch (err: unknown) {
      console.error('Resume analysis error:', err instanceof Error ? err.message : err);
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  }
);

app.post('/api/match-job', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'API key is missing. Please configure GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const analysis = req.body?.analysis;
    const jobTitle = safeString(req.body?.jobTitle, '').slice(0, 140);
    const jobDescription = safeString(req.body?.jobDescription, '').slice(0, MAX_JD_CHARS);

    if (!analysis || typeof analysis !== 'object') {
      res.status(400).json({ error: 'Please select or analyze a resume first.' });
      return;
    }

    if (jobDescription.length < 30) {
      res.status(400).json({
        error: 'Please paste a job description (at least 30 characters) to run a comparison.',
      });
      return;
    }

    const resumeSnapshot = JSON.stringify({
      candidate: analysis.candidate,
      programmingLanguages: analysis.programmingLanguages,
      technicalSkills: analysis.technicalSkills,
      softSkills: analysis.softSkills,
      education: analysis.education,
      experience: analysis.experience,
      internships: analysis.internships,
      projects: analysis.projects,
      certifications: analysis.certifications,
    }).slice(0, MAX_TEXT_CHARS);

    const prompt = `Compare this candidate's structured resume data against the target job description. Calculate an honest compatibilityScore from 0 to 100 based on required skills, tools, experience level, projects, and education alignment.

Target Job Title: ${jobTitle || 'Not specified'}

Job Description:
${jobDescription}

Candidate Resume Profile:
${resumeSnapshot}

Provide:
- compatibilityScore (0-100 integer)
- verdict (short clear label such as "Strong Match", "Good Match", "Partial Match", or "Early Fit")
- summary (2-3 clear sentences explaining why the candidate earned this compatibility score)
- matchingSkills (skills present in both resume and job description, citing evidence from the resume)
- missingSkills (skills/requirements from the job description absent from the resume, marked "Critical" or "Preferred", with concrete howToAdd guidance)
- skillsToLearn (prioritized learning roadmap with realistic timeframe and resourceHint)
- tailoringTips (4 to 6 specific bullet adjustments to better align this resume with the role)`;

    const interaction = await callGeminiWithRetry(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are a careful hiring analyst comparing resumes against job descriptions. Only credit skills supported by the resume profile. Give honest, practical, beginner-friendly recommendations.',
        input: prompt,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: JOB_MATCH_SCHEMA,
        },
        store: false,
      })
    );

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      res.status(502).json({
        error: 'Job matching returned an empty response. Please try again.',
      });
      return;
    }

    const parsed = JSON.parse(jsonText);
    const compatibilityScore = clampScore(parsed?.compatibilityScore, 100);

    res.json({
      match: {
        id: crypto.randomUUID(),
        resumeId: safeString(analysis.id, ''),
        resumeName: safeString(analysis.fileName, 'Resume'),
        jobTitle: jobTitle || 'Target Position',
        jobDescriptionSnippet: jobDescription.slice(0, 180) + (jobDescription.length > 180 ? '...' : ''),
        matchedAt: new Date().toISOString(),
        compatibilityScore,
        verdict: safeString(parsed?.verdict, compatibilityScore >= 75 ? 'Strong Match' : compatibilityScore >= 55 ? 'Moderate Match' : 'Early Fit'),
        summary: safeString(parsed?.summary, ''),
        matchingSkills: Array.isArray(parsed?.matchingSkills) ? parsed.matchingSkills : [],
        missingSkills: Array.isArray(parsed?.missingSkills) ? parsed.missingSkills : [],
        skillsToLearn: Array.isArray(parsed?.skillsToLearn) ? parsed.skillsToLearn : [],
        tailoringTips: safeStringArray(parsed?.tailoringTips),
      },
    });
  } catch (err: unknown) {
    console.error('Job matching error:', err instanceof Error ? err.message : err);
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ResumeIQ server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
