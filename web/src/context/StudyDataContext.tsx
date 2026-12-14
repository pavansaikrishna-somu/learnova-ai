import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  ActivityItem,
  DoubtMessage,
  DoubtQueryPayload,
  DoubtThread,
  GenerateNotePayload,
  GenerateQuizPayload,
  ProgressSummary,
  QuizSession,
  SmartNote,
  SubjectId,
} from '@shared/types';
import {
  INITIAL_PROGRESS_SUMMARY,
  SAMPLE_QUIZ,
} from '@/data/mockData';
import { studyApiService, type QuizSubmissionResult } from '@/services/studyApiService';
import { useAuth } from './AuthContext';

interface StudyDataContextValue {
  threads: DoubtThread[];
  notes: SmartNote[];
  progress: ProgressSummary;
  activities: ActivityItem[];
  sampleQuiz: QuizSession;
  isSyncing: boolean;
  syncError: string | null;
  refreshAll: () => Promise<void>;
  submitNewDoubt: (payload: DoubtQueryPayload) => Promise<{
    thread: DoubtThread;
    assistantMessage: DoubtMessage;
  }>;
  sendFollowUpDoubt: (
    threadId: string,
    payload: Omit<DoubtQueryPayload, 'subject'> & { subject?: SubjectId }
  ) => Promise<DoubtThread>;
  deleteDoubtThread: (threadId: string) => Promise<void>;
  createSmartNote: (payload: GenerateNotePayload) => Promise<SmartNote>;
  deleteSmartNote: (noteId: string) => Promise<void>;
  toggleStarNote: (noteId: string) => Promise<void>;
  generateQuiz: (payload: GenerateQuizPayload) => Promise<QuizSession>;
  submitQuizAttempt: (
    quizId: string,
    answers: Record<string, number>,
    timeSpentSeconds: number
  ) => Promise<QuizSubmissionResult>;
  logStudySession: (subject: SubjectId, minutes: number) => Promise<void>;
}

const StudyDataContext = createContext<StudyDataContextValue | undefined>(undefined);

export function StudyDataProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user, refreshUser } = useAuth();
  const [threads, setThreads] = useState<DoubtThread[]>([]);
  const [notes, setNotes] = useState<SmartNote[]>([]);
  const [progress, setProgress] = useState<ProgressSummary>(INITIAL_PROGRESS_SUMMARY);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [sampleQuiz, setSampleQuiz] = useState<QuizSession>(SAMPLE_QUIZ);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const refreshAll = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      const [fetchedThreads, fetchedNotes, fetchedProgress, fetchedActivities, fetchedSample] =
        await Promise.all([
          studyApiService.listDoubts(),
          studyApiService.listNotes(),
          studyApiService.getProgressSummary(),
          studyApiService.getActivities(),
          studyApiService.getSampleQuiz(),
        ]);

      setThreads(fetchedThreads);
      setNotes(fetchedNotes);
      setProgress(fetchedProgress);
      setActivities(fetchedActivities);
      setSampleQuiz(fetchedSample);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to sync workspace data.');
    } finally {
      setIsSyncing(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      void refreshAll();
    } else {
      setThreads([]);
      setNotes([]);
      setActivities([]);
      setProgress(INITIAL_PROGRESS_SUMMARY);
    }
  }, [isAuthenticated, user?.id, refreshAll]);

  const syncSummaryAndUser = useCallback(async () => {
    const [nextProgress, nextActivities] = await Promise.all([
      studyApiService.getProgressSummary(),
      studyApiService.getActivities(),
    ]);
    setProgress(nextProgress);
    setActivities(nextActivities);
    await refreshUser();
  }, [refreshUser]);

  const submitNewDoubt = useCallback(
    async (payload: DoubtQueryPayload) => {
      const result = await studyApiService.createDoubt(payload);
      setThreads((prev) => [result.thread, ...prev]);
      await syncSummaryAndUser();
      return { thread: result.thread, assistantMessage: result.assistantMessage };
    },
    [syncSummaryAndUser]
  );

  const sendFollowUpDoubt = useCallback(
    async (
      threadId: string,
      payload: Omit<DoubtQueryPayload, 'subject'> & { subject?: SubjectId }
    ) => {
      const result = await studyApiService.appendDoubtMessage(threadId, payload);
      setThreads((prev) =>
        prev.map((t) => (t.id === threadId ? result.thread : t))
      );
      await syncSummaryAndUser();
      return result.thread;
    },
    [syncSummaryAndUser]
  );

  const deleteDoubtThread = useCallback(async (threadId: string) => {
    await studyApiService.deleteDoubt(threadId);
    setThreads((prev) => prev.filter((t) => t.id !== threadId));
  }, []);

  const createSmartNote = useCallback(
    async (payload: GenerateNotePayload) => {
      const note = await studyApiService.generateNote(payload);
      setNotes((prev) => [note, ...prev]);
      await syncSummaryAndUser();
      return note;
    },
    [syncSummaryAndUser]
  );

  const deleteSmartNote = useCallback(async (noteId: string) => {
    await studyApiService.deleteNote(noteId);
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  }, []);

  const toggleStarNote = useCallback(
    async (noteId: string) => {
      const target = notes.find((n) => n.id === noteId);
      if (!target) return;
      const updated = await studyApiService.updateNote(noteId, {
        isStarred: !target.isStarred,
      });
      setNotes((prev) => prev.map((n) => (n.id === noteId ? updated : n)));
    },
    [notes]
  );

  const generateQuiz = useCallback(async (payload: GenerateQuizPayload) => {
    return studyApiService.generateQuiz(payload);
  }, []);

  const submitQuizAttempt = useCallback(
    async (quizId: string, answers: Record<string, number>, timeSpentSeconds: number) => {
      const res = await studyApiService.submitQuiz(quizId, {
        answers,
        timeSpentSeconds,
      });
      await syncSummaryAndUser();
      return res;
    },
    [syncSummaryAndUser]
  );

  const logStudySession = useCallback(
    async (subject: SubjectId, minutes: number) => {
      const updatedProgress = await studyApiService.logStudyMinutes({ subject, minutes });
      setProgress(updatedProgress);
      const nextActivities = await studyApiService.getActivities();
      setActivities(nextActivities);
      await refreshUser();
    },
    [refreshUser]
  );

  const value = useMemo<StudyDataContextValue>(
    () => ({
      threads,
      notes,
      progress,
      activities,
      sampleQuiz,
      isSyncing,
      syncError,
      refreshAll,
      submitNewDoubt,
      sendFollowUpDoubt,
      deleteDoubtThread,
      createSmartNote,
      deleteSmartNote,
      toggleStarNote,
      generateQuiz,
      submitQuizAttempt,
      logStudySession,
    }),
    [
      threads,
      notes,
      progress,
      activities,
      sampleQuiz,
      isSyncing,
      syncError,
      refreshAll,
      submitNewDoubt,
      sendFollowUpDoubt,
      deleteDoubtThread,
      createSmartNote,
      deleteSmartNote,
      toggleStarNote,
      generateQuiz,
      submitQuizAttempt,
      logStudySession,
    ]
  );

  return (
    <StudyDataContext.Provider value={value}>{children}</StudyDataContext.Provider>
  );
}

export function useStudyData(): StudyDataContextValue {
  const ctx = useContext(StudyDataContext);
  if (!ctx) {
    throw new Error('useStudyData must be used inside StudyDataProvider');
  }
  return ctx;
}
