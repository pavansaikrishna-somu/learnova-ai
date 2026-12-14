import type {
  ActivityItem,
  DoubtMessage,
  DoubtQueryPayload,
  DoubtThread,
  GenerateNotePayload,
  GenerateQuizPayload,
  ProgressSummary,
  QuizAttempt,
  QuizSession,
  SmartNote,
  SubjectId,
} from '@shared/types';
import { apiRequest } from './apiClient';

export interface DoubtMutationResult {
  thread: DoubtThread;
  studentMessage: DoubtMessage;
  assistantMessage: DoubtMessage;
}

export interface QuizSubmissionResult {
  attempt: QuizAttempt;
  breakdown: {
    questionId: string;
    selectedIndex: number | null;
    correctIndex: number;
    isCorrect: boolean;
    explanation: string;
  }[];
  xpEarned: number;
}

export const studyApiService = {
  // Doubts
  listDoubts(): Promise<DoubtThread[]> {
    return apiRequest<DoubtThread[]>('/api/doubts');
  },

  createDoubt(payload: DoubtQueryPayload): Promise<DoubtMutationResult> {
    return apiRequest<DoubtMutationResult>('/api/doubts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  appendDoubtMessage(
    threadId: string,
    payload: Omit<DoubtQueryPayload, 'subject'> & { subject?: SubjectId }
  ): Promise<DoubtMutationResult> {
    return apiRequest<DoubtMutationResult>(`/api/doubts/${threadId}/messages`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deleteDoubt(threadId: string): Promise<{ deleted: boolean; threadId: string }> {
    return apiRequest<{ deleted: boolean; threadId: string }>(`/api/doubts/${threadId}`, {
      method: 'DELETE',
    });
  },

  // Smart Notes
  listNotes(): Promise<SmartNote[]> {
    return apiRequest<SmartNote[]>('/api/notes');
  },

  generateNote(payload: GenerateNotePayload): Promise<SmartNote> {
    return apiRequest<SmartNote>('/api/notes/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateNote(
    noteId: string,
    patch: { title?: string; isStarred?: boolean; summary?: string }
  ): Promise<SmartNote> {
    return apiRequest<SmartNote>(`/api/notes/${noteId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  deleteNote(noteId: string): Promise<{ deleted: boolean; noteId: string }> {
    return apiRequest<{ deleted: boolean; noteId: string }>(`/api/notes/${noteId}`, {
      method: 'DELETE',
    });
  },

  // Quizzes
  getSampleQuiz(): Promise<QuizSession> {
    return apiRequest<QuizSession>('/api/quizzes/sample');
  },

  generateQuiz(payload: GenerateQuizPayload): Promise<QuizSession> {
    return apiRequest<QuizSession>('/api/quizzes/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  submitQuiz(
    quizId: string,
    payload: { answers: Record<string, number>; timeSpentSeconds: number }
  ): Promise<QuizSubmissionResult> {
    return apiRequest<QuizSubmissionResult>(`/api/quizzes/${quizId}/submit`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Progress
  getProgressSummary(): Promise<ProgressSummary> {
    return apiRequest<ProgressSummary>('/api/progress/summary');
  },

  getActivities(): Promise<ActivityItem[]> {
    return apiRequest<ActivityItem[]>('/api/progress/activities');
  },

  logStudyMinutes(payload: { subject: SubjectId; minutes: number }): Promise<ProgressSummary> {
    return apiRequest<ProgressSummary>('/api/progress/study-log', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

