import type {
  DoubtMessage,
  DoubtThread,
  QuizAttempt,
  QuizSession,
  SmartNote,
  SubjectId,
  User,
} from '../../../shared/types';
import { isMongoConnected } from '../config/database';
import { UserModel } from '../models/User.model';
import { DoubtThreadModel } from '../models/DoubtThread.model';
import { SmartNoteModel } from '../models/SmartNote.model';
import { QuizModel } from '../models/Quiz.model';
import { QuizAttemptModel } from '../models/QuizAttempt.model';
import { ProgressProfileModel } from '../models/Progress.model';
import {
  createStarterProgressForNewUser,
  type StoredProgressState,
} from '../data/seedDefaults';

export interface UserRecord extends User {
  passwordHash: string;
  role: 'student' | 'admin';
}

export interface QuizRecord extends QuizSession {
  userId: string;
}

export interface AttemptRecord extends QuizAttempt {
  userId: string;
}

export interface NoteRecord extends SmartNote {
  userId: string;
}

export interface ThreadRecord extends DoubtThread {
  userId: string;
}

// In-memory store used when MONGODB_URI is not configured (e.g. local dev / automated tests)
const memUsers = new Map<string, UserRecord>();
const memThreads = new Map<string, ThreadRecord>();
const memNotes = new Map<string, NoteRecord>();
const memQuizzes = new Map<string, QuizRecord>();
const memAttempts = new Map<string, AttemptRecord>();
const memProgress = new Map<string, StoredProgressState>();

let idCounter = 1;
function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${Date.now()}_${idCounter}`;
}

export function clearMemoryStore(): void {
  memUsers.clear();
  memThreads.clear();
  memNotes.clear();
  memQuizzes.clear();
  memAttempts.clear();
  memProgress.clear();
}

export function sanitizeUser(record: UserRecord): User {
  const { passwordHash: _pw, role: _r, ...publicUser } = record;
  return publicUser;
}

export const dataStore = {
  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.trim().toLowerCase();
    if (isMongoConnected()) {
      const doc = await UserModel.findOne({ email: normalized });
      if (!doc) return null;
      return {
        id: String(doc._id),
        fullName: doc.fullName,
        email: doc.email,
        passwordHash: doc.passwordHash,
        role: doc.role,
        gradeOrProgram: doc.gradeOrProgram,
        targetExam: doc.targetExam,
        avatarInitials: doc.avatarInitials,
        streakDays: doc.streakDays,
        xpPoints: doc.xpPoints,
        dailyGoalMinutes: doc.dailyGoalMinutes,
        createdAt: doc.createdAt.toISOString(),
      };
    }

    for (const u of memUsers.values()) {
      if (u.email.toLowerCase() === normalized) return u;
    }
    return null;
  },

  async findUserById(id: string): Promise<UserRecord | null> {
    if (isMongoConnected()) {
      const doc = await UserModel.findById(id);
      if (!doc) return null;
      return {
        id: String(doc._id),
        fullName: doc.fullName,
        email: doc.email,
        passwordHash: doc.passwordHash,
        role: doc.role,
        gradeOrProgram: doc.gradeOrProgram,
        targetExam: doc.targetExam,
        avatarInitials: doc.avatarInitials,
        streakDays: doc.streakDays,
        xpPoints: doc.xpPoints,
        dailyGoalMinutes: doc.dailyGoalMinutes,
        createdAt: doc.createdAt.toISOString(),
      };
    }
    return memUsers.get(id) ?? null;
  },

  async createUser(input: Omit<UserRecord, 'id' | 'createdAt'>): Promise<UserRecord> {
    if (isMongoConnected()) {
      const doc = await UserModel.create({
        ...input,
        email: input.email.toLowerCase(),
      });
      return {
        id: String(doc._id),
        fullName: doc.fullName,
        email: doc.email,
        passwordHash: doc.passwordHash,
        role: doc.role,
        gradeOrProgram: doc.gradeOrProgram,
        targetExam: doc.targetExam,
        avatarInitials: doc.avatarInitials,
        streakDays: doc.streakDays,
        xpPoints: doc.xpPoints,
        dailyGoalMinutes: doc.dailyGoalMinutes,
        createdAt: doc.createdAt.toISOString(),
      };
    }

    const record: UserRecord = {
      ...input,
      email: input.email.toLowerCase(),
      id: nextId('usr'),
      createdAt: new Date().toISOString(),
    };
    memUsers.set(record.id, record);
    return record;
  },

  async updateUser(
    id: string,
    patch: Partial<Pick<UserRecord, 'fullName' | 'gradeOrProgram' | 'targetExam' | 'avatarInitials' | 'dailyGoalMinutes' | 'xpPoints' | 'streakDays'>>
  ): Promise<UserRecord | null> {
    if (isMongoConnected()) {
      const doc = await UserModel.findByIdAndUpdate(id, { $set: patch }, { new: true });
      if (!doc) return null;
      return {
        id: String(doc._id),
        fullName: doc.fullName,
        email: doc.email,
        passwordHash: doc.passwordHash,
        role: doc.role,
        gradeOrProgram: doc.gradeOrProgram,
        targetExam: doc.targetExam,
        avatarInitials: doc.avatarInitials,
        streakDays: doc.streakDays,
        xpPoints: doc.xpPoints,
        dailyGoalMinutes: doc.dailyGoalMinutes,
        createdAt: doc.createdAt.toISOString(),
      };
    }

    const existing = memUsers.get(id);
    if (!existing) return null;
    const updated: UserRecord = { ...existing, ...patch };
    memUsers.set(id, updated);
    return updated;
  },

  // Doubt Threads
  async listThreadsByUser(userId: string): Promise<DoubtThread[]> {
    if (isMongoConnected()) {
      const docs = await DoubtThreadModel.find({ userId }).sort({ updatedAt: -1 });
      return docs.map((d) => ({
        id: String(d._id),
        title: d.title,
        subject: d.subject,
        updatedAt: d.updatedAtLabel,
        messages: d.messages,
      }));
    }

    return Array.from(memThreads.values())
      .filter((t) => t.userId === userId)
      .reverse()
      .map(({ userId: _u, ...rest }) => rest);
  },

  async findThreadById(threadId: string): Promise<ThreadRecord | null> {
    if (isMongoConnected()) {
      const d = await DoubtThreadModel.findById(threadId);
      if (!d) return null;
      return {
        id: String(d._id),
        userId: d.userId,
        title: d.title,
        subject: d.subject,
        updatedAt: d.updatedAtLabel,
        messages: d.messages,
      };
    }
    return memThreads.get(threadId) ?? null;
  },

  async createThread(
    userId: string,
    title: string,
    subject: SubjectId,
    messages: DoubtMessage[]
  ): Promise<DoubtThread> {
    if (isMongoConnected()) {
      const d = await DoubtThreadModel.create({
        userId,
        title,
        subject,
        updatedAtLabel: 'Just now',
        messages,
      });
      return {
        id: String(d._id),
        title: d.title,
        subject: d.subject,
        updatedAt: d.updatedAtLabel,
        messages: d.messages,
      };
    }

    const record: ThreadRecord = {
      id: nextId('thread'),
      userId,
      title,
      subject,
      updatedAt: 'Just now',
      messages,
    };
    memThreads.set(record.id, record);
    const { userId: _u, ...pub } = record;
    return pub;
  },

  async appendMessagesToThread(
    threadId: string,
    newMessages: DoubtMessage[]
  ): Promise<DoubtThread | null> {
    if (isMongoConnected()) {
      const d = await DoubtThreadModel.findByIdAndUpdate(
        threadId,
        {
          $push: { messages: { $each: newMessages } },
          $set: { updatedAtLabel: 'Just now' },
        },
        { new: true }
      );
      if (!d) return null;
      return {
        id: String(d._id),
        title: d.title,
        subject: d.subject,
        updatedAt: d.updatedAtLabel,
        messages: d.messages,
      };
    }

    const existing = memThreads.get(threadId);
    if (!existing) return null;
    const updated: ThreadRecord = {
      ...existing,
      updatedAt: 'Just now',
      messages: [...existing.messages, ...newMessages],
    };
    memThreads.set(threadId, updated);
    const { userId: _u, ...pub } = updated;
    return pub;
  },

  async deleteThread(threadId: string): Promise<boolean> {
    if (isMongoConnected()) {
      const res = await DoubtThreadModel.findByIdAndDelete(threadId);
      return Boolean(res);
    }
    return memThreads.delete(threadId);
  },

  // Smart Notes
  async listNotesByUser(userId: string): Promise<SmartNote[]> {
    if (isMongoConnected()) {
      const docs = await SmartNoteModel.find({ userId }).sort({ createdAt: -1 });
      return docs.map((d) => ({
        id: String(d._id),
        title: d.title,
        subject: d.subject,
        format: d.format,
        readingTimeMinutes: d.readingTimeMinutes,
        summary: d.summary,
        keywords: d.keywords,
        sections: d.sections,
        flashcards: d.flashcards,
        sourceSnippet: d.sourceSnippet,
        createdAt: d.createdAtLabel,
        isStarred: d.isStarred,
      }));
    }

    return Array.from(memNotes.values())
      .filter((n) => n.userId === userId)
      .reverse()
      .map(({ userId: _u, ...pub }) => pub);
  },

  async findNoteById(noteId: string): Promise<NoteRecord | null> {
    if (isMongoConnected()) {
      const d = await SmartNoteModel.findById(noteId);
      if (!d) return null;
      return {
        id: String(d._id),
        userId: d.userId,
        title: d.title,
        subject: d.subject,
        format: d.format,
        readingTimeMinutes: d.readingTimeMinutes,
        summary: d.summary,
        keywords: d.keywords,
        sections: d.sections,
        flashcards: d.flashcards,
        sourceSnippet: d.sourceSnippet,
        createdAt: d.createdAtLabel,
        isStarred: d.isStarred,
      };
    }
    return memNotes.get(noteId) ?? null;
  },

  async createNote(userId: string, note: Omit<SmartNote, 'id'>): Promise<SmartNote> {
    if (isMongoConnected()) {
      const d = await SmartNoteModel.create({
        ...note,
        userId,
        createdAtLabel: note.createdAt,
      });
      return {
        id: String(d._id),
        title: d.title,
        subject: d.subject,
        format: d.format,
        readingTimeMinutes: d.readingTimeMinutes,
        summary: d.summary,
        keywords: d.keywords,
        sections: d.sections,
        flashcards: d.flashcards,
        sourceSnippet: d.sourceSnippet,
        createdAt: d.createdAtLabel,
        isStarred: d.isStarred,
      };
    }

    const record: NoteRecord = { ...note, id: nextId('note'), userId };
    memNotes.set(record.id, record);
    const { userId: _u, ...pub } = record;
    return pub;
  },

  async updateNote(
    noteId: string,
    patch: Partial<Pick<SmartNote, 'title' | 'isStarred' | 'summary'>>
  ): Promise<SmartNote | null> {
    if (isMongoConnected()) {
      const d = await SmartNoteModel.findByIdAndUpdate(noteId, { $set: patch }, { new: true });
      if (!d) return null;
      return {
        id: String(d._id),
        title: d.title,
        subject: d.subject,
        format: d.format,
        readingTimeMinutes: d.readingTimeMinutes,
        summary: d.summary,
        keywords: d.keywords,
        sections: d.sections,
        flashcards: d.flashcards,
        sourceSnippet: d.sourceSnippet,
        createdAt: d.createdAtLabel,
        isStarred: d.isStarred,
      };
    }

    const existing = memNotes.get(noteId);
    if (!existing) return null;
    const updated: NoteRecord = { ...existing, ...patch };
    memNotes.set(noteId, updated);
    const { userId: _u, ...pub } = updated;
    return pub;
  },

  async deleteNote(noteId: string): Promise<boolean> {
    if (isMongoConnected()) {
      const res = await SmartNoteModel.findByIdAndDelete(noteId);
      return Boolean(res);
    }
    return memNotes.delete(noteId);
  },

  // Quizzes & Attempts
  async createQuiz(userId: string, quiz: Omit<QuizSession, 'id'>): Promise<QuizSession> {
    if (isMongoConnected()) {
      const d = await QuizModel.create({
        ...quiz,
        userId,
        createdAtLabel: quiz.createdAt,
      });
      return {
        id: String(d._id),
        title: d.title,
        subject: d.subject,
        topic: d.topic,
        difficulty: d.difficulty,
        estimatedMinutes: d.estimatedMinutes,
        questions: d.questions,
        createdAt: d.createdAtLabel,
      };
    }

    const record: QuizRecord = { ...quiz, id: nextId('quiz'), userId };
    memQuizzes.set(record.id, record);
    const { userId: _u, ...pub } = record;
    return pub;
  },

  async findQuizById(quizId: string): Promise<QuizRecord | null> {
    if (isMongoConnected()) {
      const d = await QuizModel.findById(quizId);
      if (!d) return null;
      return {
        id: String(d._id),
        userId: d.userId,
        title: d.title,
        subject: d.subject,
        topic: d.topic,
        difficulty: d.difficulty,
        estimatedMinutes: d.estimatedMinutes,
        questions: d.questions,
        createdAt: d.createdAtLabel,
      };
    }
    return memQuizzes.get(quizId) ?? null;
  },

  async saveQuizAttempt(userId: string, attempt: Omit<QuizAttempt, 'id'>): Promise<QuizAttempt> {
    if (isMongoConnected()) {
      const d = await QuizAttemptModel.create({
        ...attempt,
        userId,
        completedAtLabel: attempt.completedAt,
      });
      return {
        id: String(d._id),
        quizId: d.quizId,
        quizTitle: d.quizTitle,
        subject: d.subject,
        score: d.score,
        total: d.total,
        accuracyPercent: d.accuracyPercent,
        timeSpentSeconds: d.timeSpentSeconds,
        completedAt: d.completedAtLabel,
      };
    }

    const record: AttemptRecord = { ...attempt, id: nextId('att'), userId };
    memAttempts.set(record.id, record);
    const { userId: _u, ...pub } = record;
    return pub;
  },

  async listQuizAttemptsByUser(userId: string): Promise<QuizAttempt[]> {
    if (isMongoConnected()) {
      const docs = await QuizAttemptModel.find({ userId }).sort({ createdAt: -1 }).limit(20);
      return docs.map((d) => ({
        id: String(d._id),
        quizId: d.quizId,
        quizTitle: d.quizTitle,
        subject: d.subject,
        score: d.score,
        total: d.total,
        accuracyPercent: d.accuracyPercent,
        timeSpentSeconds: d.timeSpentSeconds,
        completedAt: d.completedAtLabel,
      }));
    }

    return Array.from(memAttempts.values())
      .filter((a) => a.userId === userId)
      .reverse()
      .map(({ userId: _u, ...pub }) => pub);
  },

  // Progress Profile
  async getOrCreateProgress(userId: string): Promise<StoredProgressState> {
    if (isMongoConnected()) {
      let doc = await ProgressProfileModel.findOne({ userId });
      if (!doc) {
        doc = await ProgressProfileModel.create({
          userId,
          ...createStarterProgressForNewUser(),
        });
      }
      return {
        overallMastery: doc.overallMastery,
        weeklyStudyHours: doc.weeklyStudyHours,
        averageQuizAccuracy: doc.averageQuizAccuracy,
        totalQuizzesTaken: doc.totalQuizzesTaken,
        doubtsResolved: doc.doubtsResolved,
        notesGenerated: doc.notesGenerated,
        subjectProgress: doc.subjectProgress,
        weeklyActivity: doc.weeklyActivity,
        milestones: doc.milestones,
        recentAttempts: await dataStore.listQuizAttemptsByUser(userId),
        activities: doc.activities,
      };
    }

    let existing = memProgress.get(userId);
    if (!existing) {
      existing = createStarterProgressForNewUser();
      memProgress.set(userId, existing);
    }
    return existing;
  },

  async saveProgress(userId: string, progress: StoredProgressState): Promise<StoredProgressState> {
    if (isMongoConnected()) {
      await ProgressProfileModel.findOneAndUpdate(
        { userId },
        { $set: progress },
        { upsert: true, new: true }
      );
      return progress;
    }

    memProgress.set(userId, progress);
    return progress;
  },
};

