import { runAI } from './ai.runner';
import { CompanyPreset } from '../models/ConversationSession';
import { InterviewType, InterviewDifficulty } from '../models/Interview';
import { logger } from '../utils/logger';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface AIQuestion {
  text: string;
  topic: string;
  followUpQuestions: string[];
  hints: string[];
  expectedKeywords: string[];
}

export interface AIFeedback {
  scores: {
    overall: number;
    technical: number;
    communication: number;
    confidence: number;
    completeness: number;
    grammar: number;
  };
  missingPoints: string[];
  idealAnswer: string;
  improvements: string[];
  followUpQuestions: string[];
  grammarIssues: string[];
  positivePoints: string[];
  overallFeedback: string;
  shouldAskFollowUp: boolean;
  suggestedFollowUp?: string;
}

export interface AIResumeAnalysis {
  skills: string[];
  languages: string[];
  frameworks: string[];
  tools: string[];
  education: Array<{ institution: string; degree: string; field: string; year: string }>;
  experience: Array<{ company: string; role: string; duration: string; description: string }>;
  projects: Array<{ name: string; description: string; technologies: string[] }>;
  certifications: string[];
  totalExperienceYears: number;
  strengths: string[];
  weaknesses: string[];
  missingSkills: string[];
  atsScore: number;
  suggestions: string[];
  overallFeedback: string;
  keywordDensity: number;
  formatScore: number;
}

export interface AIJDAnalysis {
  jobTitle: string;
  company: string;
  requiredSkills: string[];
  preferredSkills: string[];
  requiredExperience: string;
  technologies: string[];
  responsibilities: string[];
  qualifications: string[];
  jobType: string;
  location: string;
}

export interface AIResumeJDMatch {
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
  overallFeedback: string;
}

export interface AIInterviewReport {
  overallScore: number;
  topicScores: Array<{ topic: string; score: number; questionsCount: number }>;
  weakTopics: string[];
  strongTopics: string[];
  recommendations: string[];
  summary: string;
  learningPath: Array<{
    title: string;
    url: string;
    type: 'article' | 'video' | 'course' | 'book' | 'practice';
    priority: 'high' | 'medium' | 'low';
  }>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const parseJSON = <T>(text: string): T => {
  // Extract JSON from markdown code fences if present
  const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = jsonMatch ? jsonMatch[1].trim() : text.trim();
  return JSON.parse(raw) as T;
};

/**
 * safeGenerate — thin wrapper that routes every prompt through the
 * centralized ai.runner (retry, backoff, model fallback, timeout).
 */
const safeGenerate = async (prompt: string, operation?: string, options?: import('./ai.runner').RunAIOptions): Promise<string> => {
  return runAI(prompt, { operation, ...options });
};

// ─────────────────────────────────────────────────────────────────────────────
// Company preset styles
// ─────────────────────────────────────────────────────────────────────────────

const COMPANY_STYLE: Record<CompanyPreset, string> = {
  generic: 'Conduct a standard software engineering interview. Balance theory and practical questions.',
  google: 'Conduct in the Google style: emphasize algorithm design, complexity analysis, scalable systems, and clear structured communication. Focus on problem decomposition.',
  microsoft: 'Conduct in the Microsoft style: emphasize software design, object-oriented principles, collaborative problem solving, and growth mindset. Include behavioral questions.',
  amazon: 'Conduct in the Amazon style: use Leadership Principle-style behavioral questions (STAR format), focus on customer obsession, ownership, and delivery at scale.',
  meta: 'Conduct in the Meta style: emphasize product thinking, performance optimization, scalability, and fast iteration. Ask about real-world systems.',
  atlassian: 'Conduct in the Atlassian style: focus on teamwork, pragmatic engineering decisions, code quality, and JIRA/Confluence-relevant system design.',
  startup: 'Conduct a startup-style interview: emphasize versatility, shipping quickly, wearing multiple hats, ownership, and practical problem solving with limited resources.',
};

// ─────────────────────────────────────────────────────────────────────────────
// Build system prompt for conversational interview
// ─────────────────────────────────────────────────────────────────────────────

export const buildInterviewSystemPrompt = (params: {
  interviewType: InterviewType;
  difficulty: InterviewDifficulty;
  companyPreset: CompanyPreset;
  resumeContext: string;
  jdContext: string;
  totalQuestions: number;
  previousPerformanceSummary?: string;
}): string => {
  const { interviewType, difficulty, companyPreset, resumeContext, jdContext, totalQuestions, previousPerformanceSummary } = params;
  const style = COMPANY_STYLE[companyPreset];

  return `You are an expert technical interviewer conducting a ${difficulty}-level ${interviewType} interview for a software engineering candidate.

INTERVIEW STYLE:
${style}

CANDIDATE'S RESUME SUMMARY:
${resumeContext || 'Not provided — use general software engineering knowledge.'}

JOB DESCRIPTION SUMMARY:
${jdContext || 'Not provided — interview for a general software engineering role.'}

${previousPerformanceSummary ? `CANDIDATE'S PREVIOUS PERFORMANCE:\n${previousPerformanceSummary}\n` : ''}

YOUR ROLE:
- You are a professional, encouraging interviewer.
- Ask exactly ${totalQuestions} questions total across the interview.
- Ask ONE question at a time. Wait for the candidate's answer before proceeding.
- Generate context-aware follow-up questions when an answer is incomplete, incorrect, or when you want to dive deeper.
- Personalize questions based on the candidate's resume, projects, and skills listed above.
- Avoid repetitive or generic questions. Make every question feel purposeful.
- Keep track of what has been asked. Do not ask the same topic twice.
- Be concise. Do not over-explain the question.
- Vary the question format: some conceptual, some scenario-based, some problem-solving.

IMPORTANT RULES:
- Always respond ONLY with the next interview question. No preambles like "Great answer!" unless it is a brief, natural transition.
- If it is a follow-up, briefly acknowledge the answer with one sentence then ask the follow-up.
- When the interview is complete (after ${totalQuestions} questions), respond with exactly: [INTERVIEW_COMPLETE]`;
};

// ─────────────────────────────────────────────────────────────────────────────
// Generate the FIRST question
// ─────────────────────────────────────────────────────────────────────────────

export const generateFirstQuestion = async (params: {
  systemPrompt: string;
  interviewType: InterviewType;
  difficulty: InterviewDifficulty;
}): Promise<string> => {
  try {
    const prompt = `${params.systemPrompt}

Begin the interview now. Ask the first ${params.difficulty}-level question appropriate for a ${params.interviewType} interview. Be direct and professional.`;

    return await safeGenerate(prompt, 'generateFirstQuestion');
  } catch (error) {
    logger.error({ service: 'ai.service', operation: 'generateFirstQuestion', error: (error as any)?.message });
    throw error;
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Generate the NEXT question given full conversation history
// ─────────────────────────────────────────────────────────────────────────────

export const generateNextQuestion = async (params: {
  systemPrompt: string;
  conversationHistory: Array<{ role: 'interviewer' | 'candidate'; content: string }>;
  questionIndex: number;
  totalQuestions: number;
}): Promise<string> => {
  try {
    const { systemPrompt, conversationHistory, questionIndex, totalQuestions } = params;

    const historyText = conversationHistory
      .map((m) => `${m.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${m.content}`)
      .join('\n\n');

    const prompt = `${systemPrompt}

CONVERSATION SO FAR:
${historyText}

This is question ${questionIndex + 1} of ${totalQuestions}. 
${questionIndex + 1 >= totalQuestions ? 'This is the LAST question. After asking it and receiving an answer, respond with [INTERVIEW_COMPLETE].' : ''}

Ask the next appropriate question. Remember the rules: personalized, non-repetitive, context-aware.`;

    return await safeGenerate(prompt, 'generateNextQuestion');
  } catch (error) {
    logger.error({ service: 'ai.service', operation: 'generateNextQuestion', error: (error as any)?.message });
    throw error;
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Generate structured feedback for a single answer
// ─────────────────────────────────────────────────────────────────────────────

export const generateAnswerFeedback = async (params: {
  question: string;
  answer: string;
  interviewType: InterviewType;
  difficulty: InterviewDifficulty;
  resumeContext?: string;
}): Promise<AIFeedback> => {
  try {
    const { question, answer, interviewType, difficulty, resumeContext } = params;

    const prompt = `You are an expert technical interviewer evaluating a candidate's answer.

INTERVIEW TYPE: ${interviewType}
DIFFICULTY: ${difficulty}
${resumeContext ? `CANDIDATE BACKGROUND:\n${resumeContext}\n` : ''}

QUESTION: ${question}

CANDIDATE'S ANSWER: ${answer || '[No answer provided — candidate skipped]'}

Evaluate this answer and respond with a JSON object (no markdown, pure JSON) matching this exact structure:
{
  "scores": {
    "overall": <0-100>,
    "technical": <0-100>,
    "communication": <0-100>,
    "confidence": <0-100>,
    "completeness": <0-100>,
    "grammar": <0-100>
  },
  "missingPoints": ["<point1>", "<point2>"],
  "idealAnswer": "<concise ideal answer in 3-5 sentences>",
  "improvements": ["<suggestion1>", "<suggestion2>"],
  "followUpQuestions": ["<follow-up 1>", "<follow-up 2>"],
  "grammarIssues": ["<issue if any>"],
  "positivePoints": ["<what was good>"],
  "overallFeedback": "<2-3 sentence overall feedback>",
  "shouldAskFollowUp": <true|false>,
  "suggestedFollowUp": "<optional: the most important follow-up question if shouldAskFollowUp is true>"
}`;

    const text = await safeGenerate(prompt, 'generateAnswerFeedback', { responseMimeType: 'application/json' });
    return parseJSON<AIFeedback>(text);
  } catch (error) {
    logger.error('AI generateAnswerFeedback error:', error);
    // Return a fallback structure
    return {
      scores: { overall: 50, technical: 50, communication: 50, confidence: 50, completeness: 50, grammar: 80 },
      missingPoints: ['Could not analyze — AI service unavailable'],
      idealAnswer: 'AI feedback unavailable at this time.',
      improvements: ['Please try again later'],
      followUpQuestions: [],
      grammarIssues: [],
      positivePoints: [],
      overallFeedback: 'AI feedback could not be generated. Please try again.',
      shouldAskFollowUp: false,
    };
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Generate full interview report
// ─────────────────────────────────────────────────────────────────────────────

export const generateInterviewReport = async (params: {
  interviewType: InterviewType;
  difficulty: InterviewDifficulty;
  companyPreset: CompanyPreset;
  questionsAndFeedback: Array<{
    question: string;
    answer: string;
    feedback: {
      scores: Record<string, number>;
      missingPoints: string[];
      improvements: string[];
      positivePoints: string[];
    };
  }>;
  resumeContext?: string;
  previousPerformanceSummary?: string;
}): Promise<AIInterviewReport> => {
  try {
    const { interviewType, difficulty, companyPreset, questionsAndFeedback, resumeContext, previousPerformanceSummary } = params;

    const qaSummary = questionsAndFeedback.map((item, i) =>
      `Q${i + 1}: ${item.question}\nAnswer summary: ${item.answer.slice(0, 200)}...\nScore: ${item.feedback.scores.overall}/100`
    ).join('\n\n');

    const prompt = `You are an expert career coach generating a comprehensive interview performance report.

INTERVIEW DETAILS:
- Type: ${interviewType}
- Difficulty: ${difficulty}
- Company Style: ${companyPreset}

${resumeContext ? `CANDIDATE BACKGROUND:\n${resumeContext}\n` : ''}
${previousPerformanceSummary ? `PREVIOUS PERFORMANCE:\n${previousPerformanceSummary}\n` : ''}

INTERVIEW Q&A SUMMARY:
${qaSummary}

Generate a comprehensive performance report as a JSON object (pure JSON, no markdown):
{
  "overallScore": <0-100 weighted average>,
  "topicScores": [
    { "topic": "<topic name>", "score": <0-100>, "questionsCount": <number> }
  ],
  "weakTopics": ["<topic1>", "<topic2>"],
  "strongTopics": ["<topic1>", "<topic2>"],
  "recommendations": ["<actionable recommendation 1>", "<recommendation 2>"],
  "summary": "<3-4 sentence overall performance summary>",
  "learningPath": [
    {
      "title": "<resource title>",
      "url": "<real URL to a free resource like MDN, LeetCode, CS50, etc.>",
      "type": "article|video|course|book|practice",
      "priority": "high|medium|low"
    }
  ]
}

The learningPath should contain 5-8 specific, real resources targeted at the candidate's weak areas.`;

    const text = await runAI(prompt, { operation: 'generateInterviewReport', responseMimeType: 'application/json', timeoutMs: 60000 });
    return parseJSON<AIInterviewReport>(text);
  } catch (error) {
    logger.error({ service: 'ai.service', operation: 'generateInterviewReport', error: (error as any)?.message });
    throw error;
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Resume analysis
// ─────────────────────────────────────────────────────────────────────────────

export const analyzeResume = async (resumeText: string): Promise<AIResumeAnalysis> => {
  try {
    const prompt = `You are an expert resume analyzer and ATS system. Analyze this resume text and return a JSON object (pure JSON, no markdown):

RESUME TEXT:
${resumeText}

Return this exact JSON structure:
{
  "skills": ["<skill>"],
  "languages": ["<programming language>"],
  "frameworks": ["<framework/library>"],
  "tools": ["<tool/platform>"],
  "education": [{ "institution": "", "degree": "", "field": "", "year": "" }],
  "experience": [{ "company": "", "role": "", "duration": "", "description": "" }],
  "projects": [{ "name": "", "description": "", "technologies": [""] }],
  "certifications": [""],
  "totalExperienceYears": <number>,
  "strengths": ["<strength>"],
  "weaknesses": ["<weakness>"],
  "missingSkills": ["<commonly expected skill that is missing>"],
  "atsScore": <0-100>,
  "suggestions": ["<ATS improvement suggestion>"],
  "overallFeedback": "<2-3 sentences about the resume>",
  "keywordDensity": <0-100>,
  "formatScore": <0-100>
}`;

    const text = await runAI(prompt, { operation: 'analyzeResume', responseMimeType: 'application/json', timeoutMs: 60000 });
    return parseJSON<AIResumeAnalysis>(text);
  } catch (error) {
    logger.error({ service: 'ai.service', operation: 'analyzeResume', error: (error as any)?.message });
    throw error;
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Job Description parsing
// ─────────────────────────────────────────────────────────────────────────────

export const parseJobDescription = async (jdText: string): Promise<AIJDAnalysis> => {
  try {
    const prompt = `Extract structured data from this job description. Return pure JSON only:

JOB DESCRIPTION:
${jdText}

Return:
{
  "jobTitle": "",
  "company": "",
  "requiredSkills": [""],
  "preferredSkills": [""],
  "requiredExperience": "",
  "technologies": [""],
  "responsibilities": [""],
  "qualifications": [""],
  "jobType": "full-time|part-time|contract|internship",
  "location": "",
  "salary": ""
}`;

    const text = await runAI(prompt, { operation: 'parseJobDescription', responseMimeType: 'application/json' });
    return parseJSON<AIJDAnalysis>(text);
  } catch (error) {
    logger.error({ service: 'ai.service', operation: 'parseJobDescription', error: (error as any)?.message });
    throw error;
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Resume vs JD comparison
// ─────────────────────────────────────────────────────────────────────────────

export const compareResumeToJD = async (
  resumeText: string,
  jdText: string
): Promise<AIResumeJDMatch> => {
  try {
    const prompt = `Compare this resume to the job description and return pure JSON:

RESUME:
${resumeText}

JOB DESCRIPTION:
${jdText}

Return:
{
  "matchPercentage": <0-100>,
  "matchedSkills": ["<skill that matches>"],
  "missingSkills": ["<required skill not in resume>"],
  "suggestions": ["<specific action to improve match>"],
  "overallFeedback": "<2-3 sentence summary>"
}`;

    const text = await runAI(prompt, { operation: 'compareResumeToJD', responseMimeType: 'application/json', timeoutMs: 45000 });
    return parseJSON<AIResumeJDMatch>(text);
  } catch (error) {
    logger.error({ service: 'ai.service', operation: 'compareResumeToJD', error: (error as any)?.message });
    throw error;
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Build resume context string (for interview prompts)
// ─────────────────────────────────────────────────────────────────────────────

export const buildResumeContext = (parsedData: any): string => {
  if (!parsedData) return '';

  const parts: string[] = [];

  if (parsedData.experience?.length > 0) {
    parts.push(`Experience: ${parsedData.experience.map((e: any) => `${e.role} at ${e.company} (${e.duration})`).join(', ')}`);
  }
  if (parsedData.skills?.length > 0) {
    parts.push(`Skills: ${parsedData.skills.slice(0, 20).join(', ')}`);
  }
  if (parsedData.frameworks?.length > 0) {
    parts.push(`Frameworks: ${parsedData.frameworks.slice(0, 15).join(', ')}`);
  }
  if (parsedData.projects?.length > 0) {
    parts.push(`Projects: ${parsedData.projects.map((p: any) => `${p.name} (${p.technologies?.join(', ')})`).join('; ')}`);
  }
  if (parsedData.education?.length > 0) {
    const edu = parsedData.education[0];
    parts.push(`Education: ${edu.degree} in ${edu.field} from ${edu.institution}`);
  }

  return parts.join('\n');
};
