export type SubjectId =
  | 'mathematics'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'computer-science'
  | 'machine-learning'
  | 'history';

export interface SubjectInfo {
  id: SubjectId;
  name: string;
  shortName: string;
  accentColor: string;
  softBg: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  gradeOrProgram: string;
  targetExam: string;
  avatarInitials: string;
  streakDays: number;
  xpPoints: number;
  dailyGoalMinutes: number;
  createdAt: string;
}

export interface AuthSession {
  user: User;
  token: string;
  isDemoMode: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface SignupPayload {
  fullName: string;
  email: string;
  password: string;
  gradeOrProgram: string;
  targetExam?: string;
}

export interface DoubtStep {
  title: string;
  explanation: string;
  formula?: string;
  codeSnippet?: string;
}

export interface DoubtAttachment {
  name: string;
  sizeBytes: number;
  previewUrl: string;
  mimeType: string;
}

export interface DoubtMessage {
  id: string;
  role: 'student' | 'assistant';
  content: string;
  detectedSubject?: SubjectId;
  responseFormatLabel?: string;
  attachment?: DoubtAttachment;
  steps?: DoubtStep[];
  keyTakeaway?: string;
  confidenceLabel?: string;
  createdAt: string;
}

export interface DoubtThread {
  id: string;
  title: string;
  subject: SubjectId;
  updatedAt: string;
  messages: DoubtMessage[];
}

export interface DoubtQueryPayload {
  subject: SubjectId;
  question: string;
  attachment?: DoubtAttachment;
  autoDetectSubject?: boolean;
}

export type NoteFormat = 'structured' | 'cornell' | 'flashcards' | 'cheat-sheet';

export interface NoteSection {
  heading: string;
  bullets: string[];
  callout?: string;
}

export interface FlashcardItem {
  front: string;
  back: string;
}

export interface SmartNote {
  id: string;
  title: string;
  subject: SubjectId;
  format: NoteFormat;
  readingTimeMinutes: number;
  summary: string;
  keywords: string[];
  sections: NoteSection[];
  flashcards: FlashcardItem[];
  sourceSnippet: string;
  createdAt: string;
  isStarred: boolean;
}

export interface GenerateNotePayload {
  title: string;
  subject: SubjectId;
  format: NoteFormat;
  sourceText: string;
  focusLevel: 'concise' | 'balanced' | 'deep-dive';
}

export type QuizDifficulty = 'foundation' | 'intermediate' | 'exam-ready';

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topicTag: string;
}

export interface QuizSession {
  id: string;
  title: string;
  subject: SubjectId;
  topic: string;
  difficulty: QuizDifficulty;
  estimatedMinutes: number;
  questions: QuizQuestion[];
  createdAt: string;
}

export interface GenerateQuizPayload {
  subject: SubjectId;
  topic: string;
  difficulty: QuizDifficulty;
  questionCount: number;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  subject: SubjectId;
  score: number;
  total: number;
  accuracyPercent: number;
  timeSpentSeconds: number;
  completedAt: string;
}

export interface SubjectProgress {
  subject: SubjectId;
  masteryPercent: number;
  completedTopics: number;
  totalTopics: number;
  weeklyHours: number;
  trendDelta: number;
  nextRecommendedTopic: string;
}

export interface WeeklyStudyPoint {
  day: string;
  minutesStudied: number;
  targetMinutes: number;
  quizzesCompleted: number;
}

export interface StudyMilestone {
  id: string;
  title: string;
  description: string;
  earned: boolean;
  progressPercent: number;
  badgeLabel: string;
}

export interface ActivityItem {
  id: string;
  type: 'doubt' | 'note' | 'quiz' | 'milestone';
  title: string;
  subtitle: string;
  subject: SubjectId;
  timestampLabel: string;
}

export interface ProgressSummary {
  overallMastery: number;
  weeklyStudyHours: number;
  averageQuizAccuracy: number;
  doubtsResolved: number;
  notesGenerated: number;
  subjectProgress: SubjectProgress[];
  weeklyActivity: WeeklyStudyPoint[];
  milestones: StudyMilestone[];
  recentAttempts: QuizAttempt[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  source: 'mock' | 'api';
  message?: string;
}

