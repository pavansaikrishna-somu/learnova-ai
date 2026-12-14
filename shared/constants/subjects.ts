import type { SubjectId, SubjectInfo } from '../types';

export const SUBJECT_CATALOG: Record<SubjectId, SubjectInfo> = {
  mathematics: {
    id: 'mathematics',
    name: 'Mathematics',
    shortName: 'Math',
    accentColor: '#2563EB',
    softBg: 'rgba(37, 99, 235, 0.1)',
  },
  physics: {
    id: 'physics',
    name: 'Physics',
    shortName: 'Physics',
    accentColor: '#7C3AED',
    softBg: 'rgba(124, 58, 237, 0.1)',
  },
  chemistry: {
    id: 'chemistry',
    name: 'Chemistry',
    shortName: 'Chem',
    accentColor: '#0EA5E9',
    softBg: 'rgba(14, 165, 233, 0.1)',
  },
  biology: {
    id: 'biology',
    name: 'Biology',
    shortName: 'Bio',
    accentColor: '#10B981',
    softBg: 'rgba(16, 185, 129, 0.1)',
  },
  'computer-science': {
    id: 'computer-science',
    name: 'Computer Science',
    shortName: 'CS',
    accentColor: '#4F46E5',
    softBg: 'rgba(79, 70, 229, 0.1)',
  },
  'machine-learning': {
    id: 'machine-learning',
    name: 'Machine Learning',
    shortName: 'ML',
    accentColor: '#9333EA',
    softBg: 'rgba(147, 51, 234, 0.1)',
  },
  history: {
    id: 'history',
    name: 'World History',
    shortName: 'History',
    accentColor: '#F59E0B',
    softBg: 'rgba(245, 158, 11, 0.12)',
  },
};

export const SUBJECT_LIST: SubjectInfo[] = Object.values(SUBJECT_CATALOG);

