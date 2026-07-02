import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const formatDate = (date: string | Date, format: 'short' | 'long' | 'relative' = 'short'): string => {
  const d = new Date(date);
  if (isNaN(d.getTime())) return 'Invalid date';

  if (format === 'relative') {
    const now = Date.now();
    const diff = now - d.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
  }

  if (format === 'long') {
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const formatDuration = (seconds: number): string => {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m < 60) return s > 0 ? `${m}m ${s}s` : `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return `${h}h ${rem}m`;
};

export const getScoreColor = (score: number): string => {
  if (score >= 80) return 'text-green-500';
  if (score >= 60) return 'text-yellow-500';
  if (score >= 40) return 'text-orange-500';
  return 'text-red-500';
};

export const getScoreLabel = (score: number): string => {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Average';
  return 'Needs Work';
};

export const getScoreBadgeClass = (score: number): string => {
  if (score >= 80) return 'score-excellent';
  if (score >= 60) return 'score-good';
  if (score >= 40) return 'score-average';
  return 'score-poor';
};

export const capitalizeFirst = (str: string): string =>
  str.charAt(0).toUpperCase() + str.slice(1).replace(/-/g, ' ');

export const truncate = (str: string, max: number): string =>
  str.length > max ? str.slice(0, max) + '…' : str;

export const getInitials = (name: string): string =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export const extractErrorMessage = (error: unknown): string => {
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object') {
    const axiosError = error as any;
    return (
      axiosError?.response?.data?.message ||
      axiosError?.message ||
      'An unexpected error occurred'
    );
  }
  return 'An unexpected error occurred';
};

/**
 * Returns true when the backend indicated the failure is temporary and
 * the client should offer a "Retry" option rather than treating it as final.
 */
export const isTemporaryError = (error: unknown): boolean => {
  if (!error || typeof error !== 'object') return false;
  const axiosError = error as any;
  return axiosError?.response?.data?.temporary === true;
};

/**
 * Returns the suggested retry-after seconds from a temporary backend error,
 * or a default of 30 if not provided.
 */
export const getRetryAfter = (error: unknown, defaultSecs = 30): number => {
  if (!error || typeof error !== 'object') return defaultSecs;
  const axiosError = error as any;
  return axiosError?.response?.data?.retryAfter ?? defaultSecs;
};

