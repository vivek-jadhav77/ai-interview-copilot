// Shared API types

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'user' | 'admin';
  streak: number;
  totalInterviews: number;
  badges: string[];
  achievements: string[];
  settings: { notifications: boolean; theme: 'light' | 'dark' | 'system'; emailNotifications: boolean };
  createdAt: string;
}

export interface Resume {
  _id: string;
  userId: string;
  fileName: string;
  cloudinaryUrl: string;
  rawText: string;
  parsedData: {
    skills: string[];
    languages: string[];
    frameworks: string[];
    tools: string[];
    education: Array<{ institution: string; degree: string; field: string; year: string }>;
    experience: Array<{ company: string; role: string; duration: string; description: string }>;
    projects: Array<{ name: string; description: string; technologies: string[] }>;
    certifications: string[];
    totalExperienceYears: number;
  };
  analysis?: {
    strengths: string[];
    weaknesses: string[];
    missingSkills: string[];
    atsScore: number;
    suggestions: string[];
    overallFeedback: string;
    keywordDensity: number;
    formatScore: number;
  };
  isAnalyzed: boolean;
  isPrimary: boolean;
  createdAt: string;
}

export interface JobDescription {
  _id: string;
  userId: string;
  title: string;
  company?: string;
  rawText: string;
  parsedData?: {
    jobTitle: string;
    company: string;
    requiredSkills: string[];
    preferredSkills: string[];
    requiredExperience: string;
    technologies: string[];
    responsibilities: string[];
    qualifications: string[];
  };
  resumeComparison?: {
    resumeId: string;
    analysis: {
      matchPercentage: number;
      matchedSkills: string[];
      missingSkills: string[];
      suggestions: string[];
      overallFeedback: string;
    };
    analyzedAt: string;
  };
  createdAt: string;
}

export type InterviewType = 
  | 'behavioral' | 'technical' | 'hr' | 'system-design' 
  | 'coding' | 'frontend' | 'backend' | 'fullstack'
  | 'javascript' | 'react' | 'node' | 'mongodb'
  | 'dbms' | 'os' | 'cn' | 'oop' | 'dsa';

export type InterviewDifficulty = 'easy' | 'medium' | 'hard';
export type InterviewMode = 'practice' | 'timed' | 'mock';
export type InterviewStatus = 'setup' | 'in-progress' | 'completed' | 'abandoned';
export type CompanyPreset = 'generic' | 'google' | 'microsoft' | 'amazon' | 'meta' | 'atlassian' | 'startup';

export interface Interview {
  _id: string;
  userId: string;
  resumeId?: Resume | string;
  jobDescriptionId?: JobDescription | string;
  title: string;
  type: InterviewType;
  mode: InterviewMode;
  difficulty: InterviewDifficulty;
  status: InterviewStatus;
  totalQuestions: number;
  answeredQuestions: number;
  overallScore?: number;
  duration?: number;
  startedAt?: string;
  completedAt?: string;
  isBookmarked: boolean;
  createdAt: string;
}

export interface Question {
  _id: string;
  interviewId: string;
  text: string;
  type: string;
  difficulty: InterviewDifficulty;
  topic: string;
  order: number;
  followUpQuestions: string[];
  hints: string[];
  isBookmarked: boolean;
  timeLimit?: number;
}

export interface Answer {
  _id: string;
  questionId: string;
  interviewId: string;
  textAnswer?: string;
  voiceTranscript?: string;
  answerType: 'text' | 'voice' | 'both';
  timeTaken: number;
  wordCount: number;
  isSkipped: boolean;
  createdAt: string;
}

export interface FeedbackScores {
  overall: number;
  technical: number;
  communication: number;
  confidence: number;
  completeness: number;
  grammar: number;
}

export interface Feedback {
  _id: string;
  answerId: string;
  questionId: Question | string;
  interviewId: string;
  scores: FeedbackScores;
  missingPoints: string[];
  idealAnswer: string;
  improvements: string[];
  followUpQuestions: string[];
  grammarIssues: string[];
  positivePoints: string[];
  overallFeedback: string;
  createdAt: string;
}

export interface TopicScore {
  topic: string;
  score: number;
  questionsCount: number;
}

export interface LearningResource {
  title: string;
  url: string;
  type: 'article' | 'video' | 'course' | 'book' | 'practice';
  priority: 'high' | 'medium' | 'low';
}

export interface Report {
  _id: string;
  interviewId: Interview | string;
  userId: string;
  overallScore: number;
  topicScores: TopicScore[];
  weakTopics: string[];
  strongTopics: string[];
  totalQuestions: number;
  answeredQuestions: number;
  skippedQuestions: number;
  recommendations: string[];
  summary: string;
  learningPath: LearningResource[];
  generatedAt: string;
}

export interface UserStats {
  totalInterviews: number;
  averageScore: number;
  streak: number;
  badges: string[];
  recent: Array<{ date: string; score: number; type: string }>;
  typePerformance: Array<{ type: string; averageScore: number; count: number }>;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  pagination?: { total: number; page: number; limit: number; totalPages: number };
}
