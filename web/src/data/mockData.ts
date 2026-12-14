import type {
  ActivityItem,
  DoubtThread,
  ProgressSummary,
  QuizSession,
  SmartNote,
  User,
} from '@shared/types';

export const DEMO_USER: User = {
  id: 'stu_aarav_01',
  fullName: 'Aarav Mehta',
  email: 'aarav.mehta@learnova.edu',
  gradeOrProgram: 'Grade 12 • STEM Track',
  targetExam: 'JEE & AP Honors 2027',
  avatarInitials: 'AM',
  streakDays: 14,
  xpPoints: 2840,
  dailyGoalMinutes: 90,
  createdAt: '2026-09-01T08:00:00.000Z',
};

export const INITIAL_DOUBT_THREADS: DoubtThread[] = [
  {
    id: 'thread_calc_01',
    title: 'Integration by parts for x·e^(2x)',
    subject: 'mathematics',
    updatedAt: 'Today, 6:40 PM',
    messages: [
      {
        id: 'msg_1',
        role: 'student',
        content:
          'How do I evaluate the indefinite integral of x * e^(2x) dx without mixing up u and dv?',
        createdAt: '6:38 PM',
      },
      {
        id: 'msg_2',
        role: 'assistant',
        content:
          'Great question! Use the LIATE priority rule (Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential) to choose u cleanly.',
        confidenceLabel: 'Mock AI Walkthrough',
        steps: [
          {
            title: '1. Choose u and dv using LIATE',
            explanation:
              'x is Algebraic (A) and e^(2x) is Exponential (E). Since A precedes E, set u = x and dv = e^(2x) dx.',
            formula: 'u = x  →  du = dx   |   dv = e^(2x) dx  →  v = (1/2)e^(2x)',
          },
          {
            title: '2. Apply the integration by parts identity',
            explanation: 'Substitute u, du, v into ∫ u dv = u·v − ∫ v du.',
            formula: '∫ x·e^(2x) dx = (x/2)e^(2x) − ∫ (1/2)e^(2x) dx',
          },
          {
            title: '3. Evaluate the remaining integral & simplify',
            explanation: 'Factor out (1/4)e^(2x) and include the constant of integration C.',
            formula: '= (x/2)e^(2x) − (1/4)e^(2x) + C = (1/4)e^(2x)(2x − 1) + C',
          },
        ],
        keyTakeaway:
          'Differentiate the polynomial term (u = x) so it drops to a constant after one step.',
        createdAt: '6:39 PM',
      },
    ],
  },
  {
    id: 'thread_phys_02',
    title: "Faraday's law & Lenz's law sign convention",
    subject: 'physics',
    updatedAt: 'Yesterday',
    messages: [
      {
        id: 'msg_3',
        role: 'student',
        content:
          'Why does Faraday’s law have a negative sign, and how do I predict the induced current direction?',
        createdAt: 'Yesterday',
      },
      {
        id: 'msg_4',
        role: 'assistant',
        content:
          'The negative sign encodes Lenz’s Law—nature opposes changes in magnetic flux to conserve energy.',
        confidenceLabel: 'Mock AI Walkthrough',
        steps: [
          {
            title: '1. Interpret the equation',
            explanation:
              'Induced EMF equals the negative rate of change of magnetic flux Φ_B through N loops.',
            formula: 'ε = −N (dΦ_B / dt)',
          },
          {
            title: '2. Apply the Right-Hand Rule',
            explanation:
              'If flux into the loop increases, the induced current generates a magnetic field pointing out of the loop to oppose that increase.',
          },
        ],
        keyTakeaway:
          'Always ask: "What is changing?"—then point your thumb to oppose that change, not the field itself.',
        createdAt: 'Yesterday',
      },
    ],
  },
];

export const INITIAL_SMART_NOTES: SmartNote[] = [
  {
    id: 'note_cs_01',
    title: 'Dynamic Programming: Memoization vs Tabulation',
    subject: 'computer-science',
    format: 'structured',
    readingTimeMinutes: 4,
    summary:
      'A concise comparison of top-down memoization and bottom-up tabulation with complexity guidelines and common state transition patterns.',
    keywords: ['Optimal Substructure', 'Overlapping Subproblems', 'O(n) Space', 'DAG'],
    sections: [
      {
        heading: 'When Dynamic Programming Applies',
        bullets: [
          'Optimal Substructure: Optimal solution can be built from optimal subproblem solutions.',
          'Overlapping Subproblems: Identical subproblems are evaluated repeatedly in naive recursion.',
        ],
        callout: 'Tip: Start by defining the recurrence relation before writing any loop.',
      },
      {
        heading: 'Top-Down vs Bottom-Up Tradeoffs',
        bullets: [
          'Memoization: Recursive + cache map; computes only reachable states.',
          'Tabulation: Iterative + table; avoids recursion stack overflow and allows space optimization.',
        ],
      },
    ],
    flashcards: [
      {
        front: 'What two properties qualify a problem for Dynamic Programming?',
        back: 'Optimal substructure and overlapping subproblems.',
      },
      {
        front: 'How can 2D DP tables often be space-optimized?',
        back: 'When row i only depends on row i−1, keep only a rolling 1D array.',
      },
    ],
    sourceSnippet: 'Lecture 07 — Algorithms & Complexity: DP State Transitions',
    createdAt: 'Dec 13, 2026',
    isStarred: true,
  },
  {
    id: 'note_bio_02',
    title: 'Cellular Respiration: Glycolysis to Oxidative Phosphorylation',
    subject: 'biology',
    format: 'cornell',
    readingTimeMinutes: 5,
    summary:
      'End-to-end ATP yield breakdown across glycolysis, pyruvate oxidation, the citric acid cycle, and the electron transport chain.',
    keywords: ['NADH', 'ATP Synthase', 'Chemiosmosis', 'Mitochondria'],
    sections: [
      {
        heading: 'Stage Locations & Net Outputs',
        bullets: [
          'Glycolysis (Cytosol): 2 Pyruvate, 2 net ATP, 2 NADH (oxygen-independent).',
          'Krebs Cycle (Mitochondrial Matrix): 2 ATP, 6 NADH, 2 FADH₂, 4 CO₂ per glucose.',
          'Oxidative Phosphorylation (Inner Membrane): ~26–28 ATP driven by proton gradient.',
        ],
        callout: 'Oxygen serves as the final electron acceptor, forming H₂O.',
      },
    ],
    flashcards: [
      {
        front: 'Where does glycolysis take place?',
        back: 'In the cytosol, outside the mitochondria.',
      },
      {
        front: 'What is the final electron acceptor in the electron transport chain?',
        back: 'Molecular oxygen (O₂), which combines with protons to form water.',
      },
    ],
    sourceSnippet: 'AP Biology Unit 3 — Cellular Energetics Chapter Summary',
    createdAt: 'Dec 11, 2026',
    isStarred: false,
  },
  {
    id: 'note_chem_03',
    title: 'Chemical Equilibrium & Le Chatelier’s Principle',
    subject: 'chemistry',
    format: 'cheat-sheet',
    readingTimeMinutes: 3,
    summary:
      'Quick-reference rules for predicting equilibrium shifts under concentration, pressure, volume, and temperature changes.',
    keywords: ['Kc vs Kp', 'Reaction Quotient Q', 'Endothermic', 'Catalyst'],
    sections: [
      {
        heading: 'Comparing Q and K',
        bullets: [
          'Q < K: Reaction shifts right (toward products).',
          'Q > K: Reaction shifts left (toward reactants).',
          'Q = K: System is at dynamic equilibrium.',
        ],
        callout: 'Only temperature changes the numerical value of K!',
      },
    ],
    flashcards: [
      {
        front: 'Does adding a catalyst change the equilibrium constant K?',
        back: 'No. Catalysts speed up forward and reverse rates equally.',
      },
    ],
    sourceSnippet: 'Physical Chemistry Notes — Equilibrium Shifts',
    createdAt: 'Dec 09, 2026',
    isStarred: true,
  },
  {
    id: 'note_ml_04',
    title: 'Gradient Descent & Bias-Variance Tradeoff',
    subject: 'machine-learning',
    format: 'structured',
    readingTimeMinutes: 4,
    summary:
      'Core optimization mechanics of mini-batch gradient descent, learning rate scheduling, and diagnosing underfitting vs overfitting.',
    keywords: ['Loss Surface', 'Learning Rate', 'Regularization', 'Generalization'],
    sections: [
      {
        heading: 'Optimization & Update Rule',
        bullets: [
          'Parameters θ update opposite to the gradient of loss L(θ): θ ← θ − α·∇L(θ).',
          'Too large α diverges; too small α stalls in flat saddle regions.',
        ],
        callout: 'Use learning-rate warmup + cosine decay or AdamW for stable transformer/CNN convergence.',
      },
      {
        heading: 'Diagnosing Bias vs Variance',
        bullets: [
          'High Bias (Underfitting): High training and validation error → increase model capacity or reduce regularization.',
          'High Variance (Overfitting): Low training error, high validation error → add data, dropout, or L2 weight decay.',
        ],
      },
    ],
    flashcards: [
      {
        front: 'What indicates high variance (overfitting) during model evaluation?',
        back: 'Low training loss paired with significantly higher validation/test loss.',
      },
      {
        front: 'Why use mini-batch SGD instead of full-batch gradient descent?',
        back: 'Mini-batches fit in GPU memory, yield faster parameter updates, and add regularizing gradient noise.',
      },
    ],
    sourceSnippet: 'CS229 / ML Foundations — Optimization & Generalization',
    createdAt: 'Dec 12, 2026',
    isStarred: true,
  },
];

export const SAMPLE_QUIZ: QuizSession = {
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
      explanation:
        'By the product rule (uv)′ = u′v + uv′: with u = 3x² (u′ = 6x) and v = sin(x) (v′ = cos(x)), we get 6x·sin(x) + 3x²·cos(x).',
      topicTag: 'Product Rule',
    },
    {
      id: 'q2',
      prompt: 'At a local extremum of a differentiable function f(x), which statement is always true?',
      options: [
        'f″(x) = 0',
        'f(x) = 0',
        'f′(x) = 0',
        'f′(x) > 0',
      ],
      correctIndex: 2,
      explanation:
        'Fermat’s theorem states that if f is differentiable at an interior local maximum or minimum c, then f′(c) = 0.',
      topicTag: 'Critical Points',
    },
    {
      id: 'q3',
      prompt: 'A particle moves with position s(t) = t³ − 6t² + 9t. When is its instantaneous velocity zero?',
      options: [
        't = 0 and t = 3',
        't = 1 and t = 3',
        't = 2 only',
        't = 1 and t = 2',
      ],
      correctIndex: 1,
      explanation:
        'Velocity v(t) = s′(t) = 3t² − 12t + 9 = 3(t − 1)(t − 3). Setting v(t) = 0 yields t = 1 and t = 3.',
      topicTag: 'Kinematics',
    },
    {
      id: 'q4',
      prompt: 'What is lim (x → 0) [sin(5x) / x]?',
      options: ['0', '1', '5', '1/5'],
      correctIndex: 2,
      explanation:
        'Rewrite as 5 · [sin(5x)/(5x)]. Since lim (u → 0) sin(u)/u = 1, the limit evaluates to 5.',
      topicTag: 'Limits',
    },
  ],
};

export const INITIAL_PROGRESS_SUMMARY: ProgressSummary = {
  overallMastery: 79,
  weeklyStudyHours: 11.4,
  averageQuizAccuracy: 84,
  doubtsResolved: 36,
  notesGenerated: 19,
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
      progressPercent: 88,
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
      quizId: 'q_calc',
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
    {
      id: 'att_3',
      quizId: 'q_chem',
      quizTitle: 'Equilibrium & Le Chatelier',
      subject: 'chemistry',
      score: 6,
      total: 8,
      accuracyPercent: 75,
      timeSpentSeconds: 360,
      completedAt: 'Dec 11, 2026',
    },
  ],
};

export const INITIAL_ACTIVITY_FEED: ActivityItem[] = [
  {
    id: 'act_1',
    type: 'quiz',
    title: 'Scored 90% on Integration Techniques Sprint',
    subtitle: '9/10 correct • +120 XP earned',
    subject: 'mathematics',
    timestampLabel: '2 hours ago',
  },
  {
    id: 'act_2',
    type: 'doubt',
    title: 'Resolved doubt: Integration by parts for x·e^(2x)',
    subtitle: '3-step walkthrough saved to study history',
    subject: 'mathematics',
    timestampLabel: '3 hours ago',
  },
  {
    id: 'act_3',
    type: 'note',
    title: 'Created Smart Notes: Dynamic Programming',
    subtitle: 'Structured summary + 2 flashcards',
    subject: 'computer-science',
    timestampLabel: 'Yesterday',
  },
  {
    id: 'act_4',
    type: 'milestone',
    title: 'Unlocked 14-Day Focus Streak badge',
    subtitle: 'Consistent daily goal momentum',
    subject: 'physics',
    timestampLabel: '2 days ago',
  },
];

