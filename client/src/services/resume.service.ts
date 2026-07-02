import api from './api';
import { Resume, JobDescription } from '../types/api.types';

export const resumeService = {
  upload: async (file: File): Promise<{ resume: Resume }> => {
    const form = new FormData();
    form.append('resume', file);
    const { data } = await api.post('/resumes/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  analyze: async (id: string): Promise<{ resume: Resume }> => {
    const { data } = await api.post(`/resumes/${id}/analyze`);
    return data.data;
  },

  getAll: async (): Promise<{ resumes: Resume[] }> => {
    const { data } = await api.get('/resumes');
    return data.data;
  },

  getById: async (id: string): Promise<{ resume: Resume }> => {
    const { data } = await api.get(`/resumes/${id}`);
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/resumes/${id}`);
  },

  setPrimary: async (id: string): Promise<{ resume: Resume }> => {
    const { data } = await api.put(`/resumes/${id}/primary`);
    return data.data;
  },
};

export const jobService = {
  create: async (payload: { title: string; company?: string; rawText: string }): Promise<{ job: JobDescription }> => {
    const { data } = await api.post('/jobs', payload);
    return data.data;
  },

  getAll: async (): Promise<{ jobs: JobDescription[] }> => {
    const { data } = await api.get('/jobs');
    return data.data;
  },

  getById: async (id: string): Promise<{ job: JobDescription }> => {
    const { data } = await api.get(`/jobs/${id}`);
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/jobs/${id}`);
  },

  analyze: async (id: string): Promise<any> => {
    const { data } = await api.post(`/jobs/${id}/analyze`);
    return data.data;
  },

  compareWithResume: async (jobId: string, resumeId: string): Promise<any> => {
    const { data } = await api.post(`/jobs/${jobId}/compare/${resumeId}`);
    return data.data;
  },
};
