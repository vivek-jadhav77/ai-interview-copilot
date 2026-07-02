import { InterviewType, InterviewDifficulty, InterviewMode, CompanyPreset } from '../types/api.types';

export const INTERVIEW_TYPES: { value: InterviewType; label: string; icon: string; description: string }[] = [
  { value: 'behavioral', label: 'Behavioral', icon: '🧠', description: 'Situational & experience questions' },
  { value: 'technical', label: 'Technical', icon: '⚙️', description: 'Problem-solving & engineering concepts' },
  { value: 'hr', label: 'HR', icon: '🤝', description: 'Culture fit & career goals' },
  { value: 'system-design', label: 'System Design', icon: '🏗️', description: 'Architecture & scalability' },
  { value: 'coding', label: 'Coding', icon: '💻', description: 'Algorithms & data structures' },
  { value: 'frontend', label: 'Frontend', icon: '🎨', description: 'HTML, CSS, JavaScript, UI' },
  { value: 'backend', label: 'Backend', icon: '🔧', description: 'APIs, databases, servers' },
  { value: 'fullstack', label: 'Full Stack', icon: '🌐', description: 'End-to-end development' },
  { value: 'react', label: 'React', icon: '⚛️', description: 'React ecosystem & patterns' },
  { value: 'node', label: 'Node.js', icon: '🟢', description: 'Node, Express, runtime' },
  { value: 'javascript', label: 'JavaScript', icon: '🟡', description: 'Core JS concepts' },
  { value: 'mongodb', label: 'MongoDB', icon: '🍃', description: 'NoSQL, aggregation, indexing' },
  { value: 'dsa', label: 'DSA', icon: '📊', description: 'Data structures & algorithms' },
  { value: 'oop', label: 'OOP', icon: '🔷', description: 'Object-oriented principles' },
  { value: 'dbms', label: 'DBMS', icon: '🗄️', description: 'Database management systems' },
  { value: 'os', label: 'OS', icon: '💾', description: 'Operating systems concepts' },
  { value: 'cn', label: 'Networking', icon: '🌐', description: 'Computer networking' },
];

export const DIFFICULTY_OPTIONS: { value: InterviewDifficulty; label: string; color: string }[] = [
  { value: 'easy', label: 'Easy', color: 'text-green-500' },
  { value: 'medium', label: 'Medium', color: 'text-yellow-500' },
  { value: 'hard', label: 'Hard', color: 'text-red-500' },
];

export const MODE_OPTIONS: { value: InterviewMode; label: string; icon: string; description: string }[] = [
  { value: 'practice', label: 'Practice', icon: '📚', description: 'No time limit, focus on learning' },
  { value: 'timed', label: 'Timed', icon: '⏱️', description: 'Time-pressured like a real interview' },
  { value: 'mock', label: 'Mock Interview', icon: '🎯', description: 'Simulates a real interview session' },
];

export const COMPANY_PRESETS: { value: CompanyPreset; label: string; logo: string; description: string }[] = [
  { value: 'generic', label: 'Generic SWE', logo: '🖥️', description: 'Standard software engineering interview' },
  { value: 'google', label: 'Google', logo: '🔍', description: 'Algorithm-focused, system design' },
  { value: 'microsoft', label: 'Microsoft', logo: '🪟', description: 'OOP, design, behavioral' },
  { value: 'amazon', label: 'Amazon', logo: '📦', description: 'Leadership Principles (STAR)' },
  { value: 'meta', label: 'Meta', logo: '🔵', description: 'Product thinking, performance' },
  { value: 'atlassian', label: 'Atlassian', logo: '🟦', description: 'Teamwork, pragmatic engineering' },
  { value: 'startup', label: 'Startup', logo: '🚀', description: 'Versatility, ship fast, ownership' },
];

export const QUESTION_COUNTS = [5, 8, 10, 12, 15];

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  RESUME: '/resume',
  JOBS: '/jobs',
  INTERVIEW_SETUP: '/interview/setup',
  INTERVIEW_ROOM: '/interview/:id/room',
  INTERVIEW_REPORT: '/interview/:id/report',
  HISTORY: '/history',
  ANALYTICS: '/analytics',
  ADMIN: '/admin',
} as const;
