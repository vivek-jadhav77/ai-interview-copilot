import api from './api';
import {
  Interview, Question, Answer, Feedback, Report,
  InterviewType, InterviewDifficulty, InterviewMode, CompanyPreset,
} from '../types/api.types';

export interface CreateInterviewPayload {
  title?: string;
  type: InterviewType;
  mode: InterviewMode;
  difficulty: InterviewDifficulty;
  resumeId?: string;
  jobDescriptionId?: string;
  companyPreset?: CompanyPreset;
  totalQuestions?: number;
}

export interface CreateInterviewResponse {
  interview: Interview;
  session: { _id: string; currentQuestionIndex: number; totalQuestionsPlanned: number };
  currentQuestion: { _id: string; text: string; order: number };
}

export interface SubmitAnswerResponse {
  answer: Answer;
  feedback: Feedback;
  nextQuestion: { _id: string; text: string; order: number } | null;
  isComplete: boolean;
  progress: { current: number; total: number };
}

export const interviewService = {
  create: async (payload: CreateInterviewPayload): Promise<CreateInterviewResponse> => {
    const { data } = await api.post('/interviews', payload);
    return data.data;
  },

  submitAnswer: async (
    interviewId: string,
    questionId: string,
    textAnswer: string,
    voiceTranscript?: string,
    timeTaken?: number
  ): Promise<SubmitAnswerResponse> => {
    const { data } = await api.post(`/interviews/${interviewId}/answer`, {
      questionId, textAnswer, voiceTranscript, timeTaken,
    });
    return data.data;
  },

  getAll: async (params?: Record<string, string | number>): Promise<{ interviews: Interview[]; pagination: any }> => {
    const { data } = await api.get('/interviews', { params });
    return { interviews: data.data.interviews, pagination: data.pagination };
  },

  getById: async (id: string): Promise<{
    interview: Interview; questions: Question[]; answers: Answer[]; feedbacks: Feedback[];
  }> => {
    const { data } = await api.get(`/interviews/${id}`);
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/interviews/${id}`);
  },

  generateReport: async (id: string): Promise<{ report: Report }> => {
    const { data } = await api.post(`/interviews/${id}/report`);
    return data.data;
  },

  getReport: async (id: string): Promise<{ report: Report }> => {
    const { data } = await api.get(`/reports/${id}`);
    return data.data;
  },

  getFeedback: async (interviewId: string): Promise<{ feedbacks: Feedback[] }> => {
    const { data } = await api.get(`/feedback/${interviewId}`);
    return data.data;
  },
};
