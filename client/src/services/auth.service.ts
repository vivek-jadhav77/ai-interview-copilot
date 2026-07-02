import api from './api';
import { User } from '../types/api.types';

interface AuthResponse {
  user: User;
  accessToken: string;
}

export const authService = {
  signup: async (name: string, email: string, password: string): Promise<AuthResponse> => {
    const { data } = await api.post('/auth/signup', { name, email, password });
    if (data.data?.accessToken) localStorage.setItem('accessToken', data.data.accessToken);
    return data.data;
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const { data } = await api.post('/auth/login', { email, password });
    if (data.data?.accessToken) localStorage.setItem('accessToken', data.data.accessToken);
    return data.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
    localStorage.removeItem('accessToken');
  },

  getMe: async (): Promise<User> => {
    const { data } = await api.get('/auth/me');
    return data.data.user;
  },

  forgotPassword: async (email: string): Promise<void> => {
    await api.post('/auth/forgot-password', { email });
  },

  resetPassword: async (token: string, password: string): Promise<void> => {
    const { data } = await api.post('/auth/reset-password', { token, password });
    if (data.data?.accessToken) localStorage.setItem('accessToken', data.data.accessToken);
  },
};
