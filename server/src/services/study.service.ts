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
  User,
} from '../../../shared/types';
import { AppError } from '../utils/AppError';
import { dataStore, sanitizeUser } from '../repositories/dataStore';
import { SAMPLE_QUIZ_TEMPLATE } from '../data/seedDefaults';
import {
  generateDoubtResponse,
  generateQuizSessionData,
  generateSmartNoteContent,
} from './aiTutor.service';

function getTodayShortLabel(): string {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'LN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export async function getUserProfile(userId: string): Promise<User> {
  const record = await dataStore.findUserById(userId);
  if (!record) throw new AppError(404, 'User not found.', 'USER_NOT_FOUND');
  return sanitizeUser(record);
}

export async function updateUserProfile(
  userId: string,
  patch: {
    fullName?: string;
    gradeOrProgram?: string;
    targetExam?: string;
    dailyGoalMinutes?: number;
  }
): Promise<User> {
  const updateData: Record<string, unknown> = { ...patch };
  if (patch.fullName) {
    updateData.fullName = patch.fullName.trim();
    updateData.avatarInitials = getInitials(patch.fullName);
  }
  const updated = await dataStore.updateUser(userId, updateData);
  if (!updated) throw new AppError(404, 'User not found.', 'USER_NOT_FOUND');
  return sanitizeUser(updated);
}

async function awardXp(userId: string, points: number): Promise<void> {
  const u = await dataStore.findUserById(userId);
  if (!u || points <= 0) return;
  await dataStore.updateUser(userId, { xpPoints: u.xpPoints + points });
}

// Doubts
export async function listUserDoubts(userId: string): Promise<DoubtThread[]> {
  return dataStore.listThreadsByUser(userId);
}

export async function createDoubt(
  userId: string,
  payload: DoubtQueryPayload
): Promise<{ thread: DoubtThread; studentMessage: DoubtMessage; assistantMessage: DoubtMessage }> {
  const studentMessage: DoubtMessage = {
    id: `msg_stu_${Date.now()}`,
    role: 'student',
    content: payload.question.trim() || 'Uploaded problem snapshot',
    attachment: payload.attachment,
    createdAt: formatNowTime(),
  };

  const { resolvedSubject, assistantMessage } = generateDoubtResponse(payload);
  const title =
    studentMessage.content.length > 52
      ? `${studentMessage.content.slice(0, 52)}…`
      : studentMessage.content;

  const thread = await dataStore.createThread(userId, title, resolvedSubject, [
    studentMessage,
    assistantMessage,
  ]);

  const progress = await dataStore.getOrCreateProgress(userId);
  progress.doubtsResolved += 1;
  progress.activities = [
    {
      id: `act_${Date.now()}`,
      type: 'doubt' as const,
      title: `Asked: ${title}`,
      subtitle: `${assistantMessage.responseFormatLabel ?? 'Walkthrough'} • +15 XP`,
      subject: resolvedSubject,
      timestampLabel: 'Just now',
    },
    ...progress.activities,
  ].slice(0, 10);
  await dataStore.saveProgress(userId, progress);
  await awardXp(userId, 15);

  return { thread, studentMessage, assistantMessage };
}

export async function appendDoubtMessage(
  userId: string,
  threadId: string,
  payload: Omit<DoubtQueryPayload, 'subject'> & { subject?: SubjectId }
): Promise<{ thread: DoubtThread; studentMessage: DoubtMessage; assistantMessage: DoubtMessage }> {
  const existing = await dataStore.findThreadById(threadId);
  if (!existing) throw new AppError(404, 'Doubt thread not found.', 'THREAD_NOT_FOUND');
  if (existing.userId !== userId) {
    throw new AppError(403, 'You do not have permission to access this thread.', 'FORBIDDEN');
  }

  const studentMessage: DoubtMessage = {
    id: `msg_stu_${Date.now()}`,
    role: 'student',
    content: payload.question.trim() || 'Uploaded follow-up problem snapshot',
    attachment: payload.attachment,
    createdAt: formatNowTime(),
  };

  const { assistantMessage } = generateDoubtResponse({
    subject: payload.subject ?? existing.subject,
    question: studentMessage.content,
    attachment: payload.attachment,
    autoDetectSubject: payload.autoDetectSubject,
  });

  const updated = await dataStore.appendMessagesToThread(threadId, [
    studentMessage,
    assistantMessage,
  ]);
  if (!updated) throw new AppError(404, 'Doubt thread not found.', 'THREAD_NOT_FOUND');

  const progress = await dataStore.getOrCreateProgress(userId);
  progress.doubtsResolved += 1;
  await dataStore.saveProgress(userId, progress);
  await awardXp(userId, 15);

  return { thread: updated, studentMessage, assistantMessage };
}

export async function removeDoubtThread(userId: string, threadId: string): Promise<void> {
  const existing = await dataStore.findThreadById(threadId);
  if (!existing) throw new AppError(404, 'Doubt thread not found.', 'THREAD_NOT_FOUND');
  if (existing.userId !== userId) {
    throw new AppError(403, 'You do not have permission to delete this thread.', 'FORBIDDEN');
  }
  await dataStore.deleteThread(threadId);
}

// Smart Notes
export async function listUserNotes(
  userId: string,
  filters?: { subject?: SubjectId; search?: string; starred?: boolean }
): Promise<SmartNote[]> {
  let notes = await dataStore.listNotesByUser(userId);
  if (filters?.subject) {
    notes = notes.filter((n) => n.subject === filters.subject);
  }
  if (filters?.starred) {
    notes = notes.filter((n) => n.isStarred);
  }
  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    notes = notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }
  return notes;
}

export async function generateAndSaveNote(
  userId: string,
  payload: GenerateNotePayload
): Promise<SmartNote> {
  const noteInput = generateSmartNoteContent(payload);
  const created = await dataStore.createNote(userId, noteInput);

  const progress = await dataStore.getOrCreateProgress(userId);
  progress.notesGenerated += 1;
  progress.milestones = progress.milestones.map((ms) => {
    if (ms.id !== 'ms_notes_arch') return ms;
    const earned = progress.notesGenerated >= 20;
    return {
      ...ms,
      earned,
      progressPercent: Math.min(100, Math.round((progress.notesGenerated / 20) * 100)),
      badgeLabel: earned ? 'Unlocked' : `${progress.notesGenerated} / 20 Notes`,
    };
  });
  progress.activities = [
    {
      id: `act_${Date.now()}`,
      type: 'note' as const,
      title: `Created Smart Notes: ${created.title}`,
      subtitle: `${created.format} • ${created.flashcards.length} flashcards • +25 XP`,
      subject: created.subject,
      timestampLabel: 'Just now',
    },
    ...progress.activities,
  ].slice(0, 10);
  await dataStore.saveProgress(userId, progress);
  await awardXp(userId, 25);

  return created;
}

export async function updateUserNote(
  userId: string,
  noteId: string,
  patch: { title?: string; isStarred?: boolean; summary?: string }
): Promise<SmartNote> {
  const existing = await dataStore.findNoteById(noteId);
  if (!existing) throw new AppError(404, 'Smart note not found.', 'NOTE_NOT_FOUND');
  if (existing.userId !== userId) {
    throw new AppError(403, 'You do not have permission to update this note.', 'FORBIDDEN');
  }
  const updated = await dataStore.updateNote(noteId, patch);
  if (!updated) throw new AppError(404, 'Smart note not found.', 'NOTE_NOT_FOUND');
  return updated;
}

export async function removeUserNote(userId: string, noteId: string): Promise<void> {
  const existing = await dataStore.findNoteById(noteId);
  if (!existing) throw new AppError(404, 'Smart note not found.', 'NOTE_NOT_FOUND');
  if (existing.userId !== userId) {
    throw new AppError(403, 'You do not have permission to delete this note.', 'FORBIDDEN');
  }
  await dataStore.deleteNote(noteId);
}

// Quizzes
export async function getSampleQuiz(): Promise<QuizSession> {
  return SAMPLE_QUIZ_TEMPLATE;
}

export async function createUserQuiz(
  userId: string,
  payload: GenerateQuizPayload
): Promise<QuizSession> {
  const quizData = generateQuizSessionData(payload);
  return dataStore.createQuiz(userId, quizData);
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

export async function submitUserQuiz(
  userId: string,
  quizId: string,
  input: { answers: Record<string, number>; timeSpentSeconds: number }
): Promise<QuizSubmissionResult> {
  let quiz: QuizSession | null = null;

  if (quizId === SAMPLE_QUIZ_TEMPLATE.id) {
    quiz = SAMPLE_QUIZ_TEMPLATE;
  } else {
    const found = await dataStore.findQuizById(quizId);
    if (!found) throw new AppError(404, 'Quiz session not found.', 'QUIZ_NOT_FOUND');
    if (found.userId !== userId) {
      throw new AppError(403, 'You do not have permission to submit this quiz.', 'FORBIDDEN');
    }
    quiz = found;
  }

  let score = 0;
  const breakdown = quiz.questions.map((q) => {
    const selected = input.answers[q.id];
    const selectedIndex = typeof selected === 'number' ? selected : null;
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) score += 1;
    return {
      questionId: q.id,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const total = quiz.questions.length;
  const accuracyPercent = Math.round((score / total) * 100);
  const xpEarned = Math.max(20, score * 15);

  const attempt = await dataStore.saveQuizAttempt(userId, {
    quizId: quiz.id,
    quizTitle: quiz.title,
    subject: quiz.subject,
    score,
    total,
    accuracyPercent,
    timeSpentSeconds: Math.max(5, Math.round(input.timeSpentSeconds)),
    completedAt: 'Just now',
  });

  const progress = await dataStore.getOrCreateProgress(userId);
  const prevTotal = progress.totalQuizzesTaken;
  const nextTotal = prevTotal + 1;
  progress.totalQuizzesTaken = nextTotal;
  progress.averageQuizAccuracy = Math.round(
    (progress.averageQuizAccuracy * prevTotal + accuracyPercent) / nextTotal
  );

  const minsAdded = Math.max(2, Math.round(attempt.timeSpentSeconds / 60));
  progress.subjectProgress = progress.subjectProgress.map((sp) => {
    if (sp.subject !== quiz.subject) return sp;
    const delta = accuracyPercent >= 80 ? 2 : 1;
    return {
      ...sp,
      masteryPercent: Math.min(99, sp.masteryPercent + delta),
      trendDelta: sp.trendDelta + delta,
      weeklyHours: Number((sp.weeklyHours + minsAdded / 60).toFixed(1)),
    };
  });

  progress.overallMastery = Math.round(
    progress.subjectProgress.reduce((sum, sp) => sum + sp.masteryPercent, 0) /
      Math.max(1, progress.subjectProgress.length)
  );

  const today = getTodayShortLabel();
  progress.weeklyActivity = progress.weeklyActivity.map((pt) =>
    pt.day === today
      ? {
          ...pt,
          minutesStudied: pt.minutesStudied + minsAdded,
          quizzesCompleted: pt.quizzesCompleted + 1,
        }
      : pt
  );
  progress.weeklyStudyHours = Number(
    (progress.weeklyActivity.reduce((s, p) => s + p.minutesStudied, 0) / 60).toFixed(1)
  );

  progress.milestones = progress.milestones.map((ms) => {
    if (ms.id !== 'ms_quiz_ace') return ms;
    const earned = nextTotal >= 10 && progress.averageQuizAccuracy >= 85;
    return {
      ...ms,
      earned,
      progressPercent: earned ? 100 : Math.min(98, Math.round((Math.min(10, nextTotal) / 10) * 100)),
      badgeLabel: earned ? 'Unlocked' : `${Math.min(10, nextTotal)} / 10 Quizzes`,
    };
  });

  progress.recentAttempts = [attempt, ...progress.recentAttempts].slice(0, 8);
  progress.activities = [
    {
      id: `act_${Date.now()}`,
      type: 'quiz' as const,
      title: `Scored ${accuracyPercent}% on ${quiz.title}`,
      subtitle: `${score}/${total} correct • +${xpEarned} XP`,
      subject: quiz.subject,
      timestampLabel: 'Just now',
    },
    ...progress.activities,
  ].slice(0, 10);

  await dataStore.saveProgress(userId, progress);
  await awardXp(userId, xpEarned);

  return { attempt, breakdown, xpEarned };
}

export async function listUserQuizAttempts(userId: string): Promise<QuizAttempt[]> {
  return dataStore.listQuizAttemptsByUser(userId);
}

// Progress
export async function getProgressSummary(userId: string): Promise<ProgressSummary> {
  const state = await dataStore.getOrCreateProgress(userId);
  const { totalQuizzesTaken: _t, activities: _a, ...summary } = state;
  return summary;
}

export async function getUserActivities(userId: string): Promise<ActivityItem[]> {
  const state = await dataStore.getOrCreateProgress(userId);
  return state.activities;
}

export async function logStudyMinutes(
  userId: string,
  input: { subject: SubjectId; minutes: number }
): Promise<ProgressSummary> {
  const progress = await dataStore.getOrCreateProgress(userId);
  const today = getTodayShortLabel();

  progress.weeklyActivity = progress.weeklyActivity.map((pt) =>
    pt.day === today ? { ...pt, minutesStudied: pt.minutesStudied + input.minutes } : pt
  );
  progress.weeklyStudyHours = Number(
    (progress.weeklyActivity.reduce((s, p) => s + p.minutesStudied, 0) / 60).toFixed(1)
  );
  progress.subjectProgress = progress.subjectProgress.map((sp) =>
    sp.subject === input.subject
      ? {
          ...sp,
          weeklyHours: Number((sp.weeklyHours + input.minutes / 60).toFixed(1)),
          masteryPercent: Math.min(99, sp.masteryPercent + 1),
        }
      : sp
  );
  progress.overallMastery = Math.round(
    progress.subjectProgress.reduce((sum, sp) => sum + sp.masteryPercent, 0) /
      Math.max(1, progress.subjectProgress.length)
  );
  progress.activities = [
    {
      id: `act_${Date.now()}`,
      type: 'milestone' as const,
      title: `Logged ${input.minutes} min study session`,
      subtitle: `Consistent focus • +10 XP`,
      subject: input.subject,
      timestampLabel: 'Just now',
    },
    ...progress.activities,
  ].slice(0, 10);

  await dataStore.saveProgress(userId, progress);
  await awardXp(userId, 10);

  const { totalQuizzesTaken: _t, activities: _a, ...summary } = progress;
  return summary;
}
