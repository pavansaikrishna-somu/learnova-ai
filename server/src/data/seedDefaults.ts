import type {
  ActivityItem,
  DoubtThread,
  ProgressSummary,
  QuizAttempt,
  QuizSession,
  SmartNote,
  StudyMilestone,
  SubjectProgress,
  WeeklyStudyPoint,
} from '../../../shared/types';
import { SUBJECT_LIST } from '../../../shared/constants/subjects';

export interface StoredProgressState extends ProgressSummary {
  totalQuizzesTaken: number;
  activities: ActivityItem[];
}

export function createStarterProgressForNewUser(): StoredProgressState {
  const subjectProgress: SubjectProgress[] = SUBJECT_LIST.map((s) => ({
    subject: s.id,
    masteryPercent: 20,
    completedTopics: 0,
    totalTopics: 15,
    weeklyHours: 0,
    trendDelta: 0,
    nextRecommendedTopic: `${s.name} Fundamentals`,
  }));

  const weeklyActivity: WeeklyStudyPoint[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(
    (day) => ({
      day,
      minutesStudied: 0,
      targetMinutes: 60,
      quizzesCompleted: 0,
    })
  );

  const milestones: StudyMilestone[] = [
    {
      id: 'ms_streak',
      title: '14-Day Focus Streak',
      description: 'Study consistently for 14 consecutive days.',
      earned: false,
      progressPercent: 7,
      badgeLabel: '1 / 14 Days',
    },
    {
      id: 'ms_quiz_ace',
      title: 'Quiz Precision 85%+',
      description: 'Maintain an 85% average across 10 adaptive quizzes.',
      earned: false,
      progressPercent: 0,
      badgeLabel: '0 / 10 Quizzes',
    },
    {
      id: 'ms_notes_arch',
      title: 'Knowledge Architect',
      description: 'Generate and review 20 Smart Note decks.',
      earned: false,
      progressPercent: 0,
      badgeLabel: '0 / 20 Notes',
    },
  ];

  return {
    overallMastery: 20,
    weeklyStudyHours: 0,
    averageQuizAccuracy: 0,
    doubtsResolved: 0,
    notesGenerated: 0,
    totalQuizzesTaken: 0,
    subjectProgress,
    weeklyActivity,
    milestones,
    recentAttempts: [],
    activities: [],
  };
}

export const DEMO_PROGRESS_STATE: StoredProgressState = {
  overallMastery: 79,
  weeklyStudyHours: 11.4,
  averageQuizAccuracy: 84,
  doubtsResolved: 36,
  notesGenerated: 19,
  totalQuizzesTaken: 9,
  subjectProgress: [
    {
      subject: 'mathematics',
      masteryPercent: 86,
      completedTopics: 19,
      totalTopics: 22,
      weeklyHours: 3.6,
      trendDelta: 6,
      nextRecommendedTopic: 'Differential Equations & Slope Fields',
    },
    {
      subject: 'physics',
      masteryPercent: 79,
      completedTopics: 15,
      totalTopics: 19,
      weeklyHours: 2.8,
      trendDelta: 4,
      nextRecommendedTopic: 'AC Circuits & Impedance',
    },
    {
      subject: 'computer-science',
      masteryPercent: 91,
      completedTopics: 17,
      totalTopics: 18,
      weeklyHours: 2.5,
      trendDelta: 8,
      nextRecommendedTopic: 'Shortest Path Algorithms (Dijkstra)',
    },
    {
      subject: 'machine-learning',
      masteryPercent: 83,
      completedTopics: 10,
      totalTopics: 12,
      weeklyHours: 2.2,
      trendDelta: 7,
      nextRecommendedTopic: 'Attention Mechanisms & Transformer Scaling',
    },
    {
      subject: 'chemistry',
      masteryPercent: 68,
      completedTopics: 11,
      totalTopics: 16,
      weeklyHours: 1.5,
      trendDelta: 3,
      nextRecommendedTopic: 'Acid-Base Buffer Titration Curves',
    },
    {
      subject: 'biology',
      masteryPercent: 72,
      completedTopics: 12,
      totalTopics: 17,
      weeklyHours: 1.0,
      trendDelta: -1,
      nextRecommendedTopic: 'DNA Replication & Transcription',
    },
    {
      subject: 'history',
      masteryPercent: 74,
      completedTopics: 9,
      totalTopics: 12,
      weeklyHours: 0.8,
      trendDelta: 2,
      nextRecommendedTopic: 'Post-1945 Decolonization & Cold War Treaties',
    },
  ],
  weeklyActivity: [
    { day: 'Mon', minutesStudied: 85, targetMinutes: 90, quizzesCompleted: 1 },
    { day: 'Tue', minutesStudied: 105, targetMinutes: 90, quizzesCompleted: 2 },
    { day: 'Wed', minutesStudied: 70, targetMinutes: 90, quizzesCompleted: 1 },
    { day: 'Thu', minutesStudied: 115, targetMinutes: 90, quizzesCompleted: 2 },
    { day: 'Fri', minutesStudied: 95, targetMinutes: 90, quizzesCompleted: 1 },
    { day: 'Sat', minutesStudied: 130, targetMinutes: 90, quizzesCompleted: 3 },
    { day: 'Sun', minutesStudied: 84, targetMinutes: 90, quizzesCompleted: 1 },
  ],
  milestones: [
    {
      id: 'ms_streak',
      title: '14-Day Focus Streak',
      description: 'Studied at least 30 minutes for 14 consecutive days.',
      earned: true,
      progressPercent: 100,
      badgeLabel: 'Unlocked',
    },
    {
      id: 'ms_quiz_ace',
      title: 'Quiz Precision 85%+',
      description: 'Maintain an 85% average across 10 adaptive quizzes.',
      earned: false,
      progressPercent: 90,
      badgeLabel: '9 / 10 Quizzes',
    },
    {
      id: 'ms_notes_arch',
      title: 'Knowledge Architect',
      description: 'Generate and review 20 Smart Note decks.',
      earned: false,
      progressPercent: 95,
      badgeLabel: '19 / 20 Notes',
    },
  ],
  recentAttempts: [
    {
      id: 'att_1',
      quizId: 'quiz_sample_01',
      quizTitle: 'Integration Techniques Sprint',
      subject: 'mathematics',
      score: 9,
      total: 10,
      accuracyPercent: 90,
      timeSpentSeconds: 340,
      completedAt: 'Today, 4:15 PM',
    },
    {
      id: 'att_2',
      quizId: 'q_em',
      quizTitle: 'Electromagnetic Induction Check',
      subject: 'physics',
      score: 7,
      total: 8,
      accuracyPercent: 88,
      timeSpentSeconds: 295,
      completedAt: 'Yesterday',
    },
  ],
  activities: [
    {
      id: 'act_1',
      type: 'quiz',
      title: 'Scored 90% on Integration Techniques Sprint',
      subtitle: '9/10 correct • +135 XP earned',
      subject: 'mathematics',
      timestampLabel: '2 hours ago',
    },
    {
      id: 'act_2',
      type: 'doubt',
      title: 'Resolved doubt: Integration by parts for x·e^(2x)',
      subtitle: 'Symbolic Derivation & Verification saved',
      subject: 'mathematics',
      timestampLabel: '3 hours ago',
    },
  ],
};

export const DEMO_STARTER_THREADS: Omit<DoubtThread, 'id'>[] = [
  {
    title: 'Integration by parts for x·e^(2x)',
    subject: 'mathematics',
    updatedAt: 'Today, 6:40 PM',
    messages: [
      {
        id: 'msg_demo_1',
        role: 'student',
        content: 'How do I evaluate the indefinite integral of x * e^(2x) dx without mixing up u and dv?',
        createdAt: '6:38 PM',
      },
      {
        id: 'msg_demo_2',
        role: 'assistant',
        detectedSubject: 'mathematics',
        responseFormatLabel: 'Symbolic Derivation & Verification',
        content: 'Use the LIATE priority rule (Algebraic x before Exponential e^(2x)).',
        confidenceLabel: 'Backend Math Tutor',
        steps: [
          {
            title: '1. Choose u and dv using LIATE',
            explanation: 'Set u = x (du = dx) and dv = e^(2x) dx (v = (1/2)e^(2x)).',
            formula: '∫ x·e^(2x) dx = (1/4)e^(2x)(2x − 1) + C',
          },
        ],
        keyTakeaway: 'Differentiate the polynomial term so it simplifies after one step.',
        createdAt: '6:39 PM',
      },
    ],
  },
];

export const DEMO_STARTER_NOTES: Omit<SmartNote, 'id'>[] = [
  {
    title: 'Gradient Descent & Bias-Variance Tradeoff',
    subject: 'machine-learning',
    format: 'structured',
    readingTimeMinutes: 4,
    summary: 'Core optimization mechanics of mini-batch gradient descent and diagnosing underfitting vs overfitting.',
    keywords: ['Loss Surface', 'Learning Rate', 'Regularization', 'Generalization'],
    sections: [
      {
        heading: 'Optimization & Update Rule',
        bullets: [
          'Parameters θ update opposite to the gradient: θ ← θ − α·∇L(θ).',
          'High variance shows up as low training loss paired with rising validation loss.',
        ],
        callout: 'Use learning-rate warmup + cosine decay or AdamW for stable convergence.',
      },
    ],
    flashcards: [
      {
        front: 'What indicates high variance (overfitting) during model evaluation?',
        back: 'Low training loss paired with significantly higher validation/test loss.',
      },
    ],
    sourceSnippet: 'CS229 / ML Foundations — Optimization & Generalization',
    createdAt: 'Dec 12, 2026',
    isStarred: true,
  },
];

export const SAMPLE_QUIZ_TEMPLATE: QuizSession = {
  id: 'quiz_sample_01',
  title: 'Calculus & Kinematics Diagnostic',
  subject: 'mathematics',
  topic: 'Derivatives & Rate of Change',
  difficulty: 'intermediate',
  estimatedMinutes: 6,
  createdAt: 'Ready to start',
  questions: [
    {
      id: 'q1',
      prompt: 'If f(x) = 3x² · sin(x), what is f′(x) using the product rule?',
      options: [
        '6x · cos(x)',
        '6x · sin(x) + 3x² · cos(x)',
        '3x² · sin(x) + 6x · cos(x)',
        '6x · sin(x) − 3x² · cos(x)',
      ],
      correctIndex: 1,
      explanation: 'By (uv)′ = u′v + uv′: 6x·sin(x) + 3x²·cos(x).',
      topicTag: 'Product Rule',
    },
    {
      id: 'q2',
      prompt: 'At an interior local extremum of a differentiable function f(x), which statement holds?',
      options: ['f″(x) = 0', 'f(x) = 0', 'f′(x) = 0', 'f′(x) > 0'],
      correctIndex: 2,
      explanation: 'Fermat’s theorem guarantees f′(c) = 0 at interior differentiable extrema.',
      topicTag: 'Critical Points',
    },
    {
      id: 'q3',
      prompt: 'What is lim (x → 0) [sin(5x) / x]?',
      options: ['0', '1', '5', '1/5'],
      correctIndex: 2,
      explanation: '5 · [sin(5x)/(5x)] → 5 as x → 0.',
      topicTag: 'Limits',
    },
  ],
};

export type { QuizAttempt };

