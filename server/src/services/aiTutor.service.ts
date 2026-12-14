import type {
  DoubtMessage,
  DoubtQueryPayload,
  DoubtStep,
  GenerateNotePayload,
  GenerateQuizPayload,
  NoteSection,
  QuizDifficulty,
  QuizQuestion,
  QuizSession,
  SmartNote,
  SubjectId,
} from '../../../shared/types';
import { SUBJECT_CATALOG } from '../../../shared/constants/subjects';

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export interface SubjectDetectionResult {
  subject: SubjectId;
  confidence: 'high' | 'medium' | 'fallback';
  matchedKeywords: string[];
}

const SUBJECT_KEYWORDS: Record<SubjectId, string[]> = {
  'machine-learning': [
    'machine learning',
    'gradient descent',
    'neural network',
    'backpropagation',
    'backprop',
    'transformer',
    'self-attention',
    'overfitting',
    'underfitting',
    'bias-variance',
    'loss function',
    'cross-entropy',
    'softmax',
    'learning rate',
    'adam',
    'sgd',
    'cnn',
    'rnn',
    'classification',
    'regression',
    'clustering',
    'random forest',
    'regularization',
    'dropout',
  ],
  'computer-science': [
    'algorithm',
    'binary search',
    'big o',
    'time complexity',
    'space complexity',
    'data structure',
    'linked list',
    'binary tree',
    'hash table',
    'stack',
    'queue',
    'graph',
    'dijkstra',
    'dynamic programming',
    'memoization',
    'tabulation',
    'recursion',
    'http',
    'rest api',
    'sql',
    'database',
  ],
  mathematics: [
    'integral',
    'integrate',
    'derivative',
    'differentiate',
    'calculus',
    'limit',
    'matrix',
    'determinant',
    'eigenvalue',
    'polynomial',
    'quadratic',
    'logarithm',
    'trigonometry',
    'probability',
    'standard deviation',
    'normal distribution',
    'theorem',
    'algebra',
  ],
  physics: [
    'force',
    'velocity',
    'acceleration',
    'newton',
    'projectile',
    'momentum',
    'collision',
    'kinetic energy',
    'thermodynamics',
    'isothermal',
    'adiabatic',
    'entropy',
    'faraday',
    'lenz',
    'magnetic flux',
    'electrostatic',
    'coulomb',
    'circuit',
    'impedance',
    'centripetal',
    'quantum',
  ],
  chemistry: [
    'mole',
    'molarity',
    'ph',
    'hydronium',
    'acid',
    'base',
    'buffer',
    'titration',
    'equilibrium',
    'le chatelier',
    'enthalpy',
    'oxidation',
    'reduction',
    'galvanic',
    'anode',
    'cathode',
    'hybridization',
    'sp3',
    'methane',
    'ch4',
    'catalyst',
  ],
  biology: [
    'cell',
    'mitosis',
    'meiosis',
    'chromatid',
    'dna',
    'rna',
    'transcription',
    'translation',
    'enzyme',
    'protein',
    'atp',
    'glycolysis',
    'krebs',
    'respiration',
    'oxidative phosphorylation',
    'photosynthesis',
    'mitochondria',
    'golgi',
    'ribosome',
  ],
  history: [
    'empire',
    'revolution',
    'treaty',
    'magna carta',
    'renaissance',
    'printing press',
    'gutenberg',
    'monarch',
    'constitution',
    'cold war',
    'decolonization',
    'century',
  ],
};

export function detectSubjectFromText(
  text: string,
  fallback: SubjectId = 'mathematics'
): SubjectDetectionResult {
  const normalized = text.toLowerCase();
  if (!normalized.trim()) {
    return { subject: fallback, confidence: 'fallback', matchedKeywords: [] };
  }

  let bestSubject: SubjectId = fallback;
  let bestScore = 0;
  let bestMatches: string[] = [];

  (Object.keys(SUBJECT_KEYWORDS) as SubjectId[]).forEach((subj) => {
    const matches = SUBJECT_KEYWORDS[subj].filter((kw) => normalized.includes(kw));
    const score = matches.reduce((acc, kw) => acc + (kw.includes(' ') ? 2 : 1), 0);
    if (score > bestScore) {
      bestScore = score;
      bestSubject = subj;
      bestMatches = matches;
    }
  });

  if (bestScore === 0) {
    return { subject: fallback, confidence: 'fallback', matchedKeywords: [] };
  }

  return {
    subject: bestSubject,
    confidence: bestScore >= 2 ? 'high' : 'medium',
    matchedKeywords: bestMatches.slice(0, 4),
  };
}

const RESPONSE_FORMAT_LABELS: Record<SubjectId, string> = {
  mathematics: 'Symbolic Derivation & Verification',
  physics: 'Physical Model & Dimensional Check',
  chemistry: 'Mechanism, Stoichiometry & Conditions',
  'computer-science': 'Algorithmic Walkthrough & Big-O',
  'machine-learning': 'Optimization & Generalization Analysis',
  biology: 'Pathway Sequence & Physiological Context',
  history: 'Chronology, Causality & Legacy',
};

function buildStepsForSubject(subject: SubjectId, question: string, attachmentName?: string): {
  steps: DoubtStep[];
  takeaway: string;
} {
  const qLower = question.toLowerCase();
  const imgCtx = attachmentName ? `Attachment "${attachmentName}" received. ` : '';

  switch (subject) {
    case 'mathematics':
      return {
        steps: [
          {
            title: '1. Given Expressions & Target Form',
            explanation: `${imgCtx}Identify domain constraints and select the appropriate identity or integration/differentiation rule.`,
            formula: qLower.includes('integral')
              ? '∫ u dv = u·v − ∫ v du  (LIATE rule)'
              : 'Simplify f(x) → apply algebraic/calculus identity',
          },
          {
            title: '2. Step-by-Step Symbolic Manipulation',
            explanation: 'Transform one expression per line while preserving signs and boundary constants.',
          },
          {
            title: '3. Sanity & Reverse Verification',
            explanation: 'Differentiate antiderivatives or substitute boundary roots to confirm correctness.',
          },
        ],
        takeaway: 'Verify symbolic solutions by reversing the operation.',
      };
    case 'physics':
      return {
        steps: [
          {
            title: '1. System Boundary & Governing Law',
            explanation: `${imgCtx}Define coordinate axes and choose the relevant conservation or Newton law.`,
            formula: qLower.includes('projectile')
              ? 'R = (v₀² · sin(2θ)) / g'
              : 'ΣF = m·a   |   ΔU = Q − W',
          },
          {
            title: '2. Vector Decomposition in SI Units',
            explanation: 'Resolve components cleanly along orthogonal axes before solving.',
          },
          {
            title: '3. Dimensional & Limiting-Case Check',
            explanation: 'Verify SI unit consistency on both sides of the final expression.',
          },
        ],
        takeaway: 'Solve symbolically first and check SI units before substituting numbers.',
      };
    case 'chemistry':
      return {
        steps: [
          {
            title: '1. Identify Species, Phases & Geometry',
            explanation: `${imgCtx}Determine electron domains, oxidation states, or conjugate acid/base pairs.`,
            formula: qLower.includes('ch4') || qLower.includes('hybrid')
              ? 'CH₄: 4 σ-bonds, 0 lone pairs → sp³ tetrahedral (109.5°)'
              : 'pH = −log₁₀[H₃O⁺]   |   Compare Q vs K',
          },
          {
            title: '2. Conservation & Equilibrium Setup',
            explanation: 'Balance atoms/charges and construct an ICE table where applicable.',
          },
          {
            title: '3. Conditions & Catalyst Check',
            explanation: 'Only temperature changes K; catalysts lower activation energy equally.',
          },
        ],
        takeaway: 'Track electron counts, physical states, and temperature dependence.',
      };
    case 'computer-science':
      return {
        steps: [
          {
            title: '1. Constraints & Data Structure Selection',
            explanation: `${imgCtx}Evaluate input bounds n and memory constraints to pick optimal structures.`,
          },
          {
            title: '2. Pseudocode Walkthrough',
            explanation: 'Trace loop invariants and termination conditions.',
            codeSnippet: `function binarySearch(arr, target):\n  lo = 0, hi = arr.length - 1\n  while lo <= hi:\n    mid = lo + Math.floor((hi - lo) / 2)\n    if arr[mid] == target: return mid\n    if arr[mid] < target: lo = mid + 1\n    else: hi = mid - 1\n  return -1`,
          },
          {
            title: '3. Complexity & Edge Cases',
            explanation: 'Confirm Time and Space Big-O and test empty/single-element inputs.',
            formula: 'Time: O(log n) / O(n)  |  Auxiliary Space: O(1) to O(n)',
          },
        ],
        takeaway: 'Verify loop invariants, midpoint overflow safety, and space complexity.',
      };
    case 'machine-learning':
      return {
        steps: [
          {
            title: '1. Objective, Loss & Data Isolation',
            explanation: `${imgCtx}Define supervised/unsupervised task and isolate train/validation/test splits.`,
            formula: 'θ_{t+1} = θ_t − α · ∇_θ L(θ_t)',
          },
          {
            title: '2. Training Loop & Optimization Dynamics',
            explanation: 'Monitor training vs validation loss curves across epochs.',
            codeSnippet: `for epoch in range(num_epochs):\n  for x_batch, y_batch in train_loader:\n    loss = criterion(model(x_batch), y_batch)\n    optimizer.zero_grad()\n    loss.backward()\n    optimizer.step()`,
          },
          {
            title: '3. Bias-Variance Diagnostics',
            explanation: 'Low train loss + high val loss = overfitting (add regularization/dropout/data); both high = underfitting.',
          },
        ],
        takeaway: 'Compare training vs validation metrics before tuning hyperparameters.',
      };
    case 'biology':
      return {
        steps: [
          {
            title: '1. Cellular Compartment Localization',
            explanation: `${imgCtx}Anchor the pathway to cytosol, mitochondrial matrix, inner membrane, or nucleus.`,
          },
          {
            title: '2. Enzymatic Pathway Sequence',
            explanation: 'Trace substrates, energy carriers (ATP/NADH), and regulatory checkpoints.',
            formula: 'Glucose (Cytosol) → Pyruvate → Matrix (Krebs) → Inner Membrane (ETC + O₂)',
          },
          {
            title: '3. Physiological Role & Exam Distinction',
            explanation: 'Contrast similar stages carefully (e.g., Mitosis Anaphase vs Meiosis Anaphase I).',
          },
        ],
        takeaway: 'Anchor every pathway to location, inputs, outputs, and key enzymes.',
      };
    case 'history':
      return {
        steps: [
          {
            title: '1. Chronological & Structural Context',
            explanation: `${imgCtx}Separate long-term institutional/economic drivers from immediate triggers.`,
          },
          {
            title: '2. Turning Points & Actors',
            explanation: 'Examine key treaties, technologies, and political coalitions.',
          },
          {
            title: '3. Short-Term vs Long-Term Legacy',
            explanation: 'Connect immediate outcomes to multi-decade structural shifts.',
          },
        ],
        takeaway: 'Pair structural causes with concrete turning points and long-term impact.',
      };
  }
}

export function generateDoubtResponse(payload: DoubtQueryPayload): {
  resolvedSubject: SubjectId;
  assistantMessage: DoubtMessage;
} {
  const detection = detectSubjectFromText(payload.question, payload.subject);
  const resolvedSubject =
    payload.autoDetectSubject !== false && detection.confidence !== 'fallback'
      ? detection.subject
      : payload.subject;

  const subjectInfo = SUBJECT_CATALOG[resolvedSubject];
  const formatLabel = RESPONSE_FORMAT_LABELS[resolvedSubject];
  const cleanQuestion = payload.question.trim() || 'Uploaded problem snapshot';
  const { steps, takeaway } = buildStepsForSubject(
    resolvedSubject,
    cleanQuestion,
    payload.attachment?.name
  );

  const assistantMessage: DoubtMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    role: 'assistant',
    detectedSubject: resolvedSubject,
    responseFormatLabel: formatLabel,
    content: payload.attachment
      ? `${subjectInfo.name} (${formatLabel}): Analyzed your question alongside "${payload.attachment.name}".`
      : `${subjectInfo.name} (${formatLabel}): Structured breakdown for "${cleanQuestion.slice(0, 88)}${cleanQuestion.length > 88 ? '…' : ''}".`,
    confidenceLabel: `Simulated ${subjectInfo.shortName} Tutor`,
    steps,
    keyTakeaway: takeaway,
    createdAt: formatNowTime(),
  };

  return { resolvedSubject, assistantMessage };
}

export function generateSmartNoteContent(
  payload: GenerateNotePayload
): Omit<SmartNote, 'id'> {
  const detection = detectSubjectFromText(
    `${payload.title} ${payload.sourceText}`,
    payload.subject
  );
  const resolvedSubject = detection.confidence === 'high' ? detection.subject : payload.subject;
  const subjectInfo = SUBJECT_CATALOG[resolvedSubject];
  const cleanTitle = payload.title.trim() || `${subjectInfo.name} Study Summary`;

  const sentences = payload.sourceText
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);

  const bulletCap =
    payload.focusLevel === 'concise' ? 2 : payload.focusLevel === 'balanced' ? 4 : 6;
  const extractedBullets =
    sentences.length >= 2
      ? sentences.slice(0, bulletCap)
      : [
          `Core scope and definition of ${cleanTitle} in ${subjectInfo.name}.`,
          `Primary governing mechanism or rule highlighted in your input.`,
          `Boundary conditions and common exam verification checks.`,
        ].slice(0, bulletCap);

  const words = `${cleanTitle} ${payload.sourceText}`
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 4);
  const keywords = Array.from(new Set(words)).slice(0, 5);

  const sections: NoteSection[] =
    payload.format === 'cornell'
      ? [
          {
            heading: 'Cornell Cue Column',
            bullets: [
              `How is ${cleanTitle} defined from first principles?`,
              `Which edge conditions alter the outcome?`,
            ],
          },
          {
            heading: 'Main Lecture Notes',
            bullets: extractedBullets,
            callout: `Summary: ${extractedBullets[0]}`,
          },
        ]
      : payload.format === 'cheat-sheet'
      ? [
          {
            heading: 'High-Yield Rules & Formulas',
            bullets: extractedBullets,
            callout: 'Check SI units, signs, and boundary conditions before submitting.',
          },
        ]
      : payload.format === 'flashcards'
      ? [
          {
            heading: 'Flashcard Deck Overview',
            bullets: [
              `Active-recall cards synthesized for "${cleanTitle}" (${subjectInfo.name}).`,
            ],
          },
        ]
      : [
          {
            heading: `${subjectInfo.name} Structured Breakdown`,
            bullets: extractedBullets,
          },
        ];

  const flashcards = [
    {
      front: `What is the central principle behind "${cleanTitle}"?`,
      back: extractedBullets[0],
    },
    {
      front: `What key mechanism or relationship does ${cleanTitle} rely on?`,
      back: extractedBullets[1] ?? extractedBullets[0],
    },
    {
      front: `What should you verify when applying ${cleanTitle} in ${subjectInfo.name}?`,
      back: extractedBullets[2] ?? 'Check boundary assumptions and units.',
    },
  ];

  return {
    title: cleanTitle,
    subject: resolvedSubject,
    format: payload.format,
    readingTimeMinutes:
      payload.focusLevel === 'concise' ? 2 : payload.focusLevel === 'balanced' ? 4 : 6,
    summary: `${subjectInfo.name} Note (${payload.format}, ${payload.focusLevel}): Synthesized from your study material.`,
    keywords: keywords.length >= 2 ? keywords : [subjectInfo.shortName, payload.format, 'Revision'],
    sections,
    flashcards,
    sourceSnippet: payload.sourceText.trim().slice(0, 120) || 'Custom topic prompt',
    createdAt: 'Just now',
    isStarred: false,
  };
}

interface TaggedQuestion extends QuizQuestion {
  difficulty: QuizDifficulty;
}

const QUESTION_BANK: Record<SubjectId, TaggedQuestion[]> = {
  mathematics: [
    {
      id: 'tm_1',
      difficulty: 'foundation',
      prompt: 'Which technique is most effective for evaluating ∫ (2x) / (x² + 1) dx?',
      options: ['Partial fractions', 'u-substitution with u = x² + 1', 'Integration by parts twice', 'x = sec(θ)'],
      correctIndex: 1,
      explanation: '2x is the derivative of x² + 1, yielding ln(x² + 1) + C.',
      topicTag: 'Integration',
    },
    {
      id: 'tm_2',
      difficulty: 'foundation',
      prompt: 'If det(A) = 0 for a square matrix A, what can we conclude about A?',
      options: ['A is orthogonal', 'A is singular (non-invertible)', 'Eigenvalues are positive', 'A = I'],
      correctIndex: 1,
      explanation: 'A square matrix is invertible iff det(A) ≠ 0.',
      topicTag: 'Linear Algebra',
    },
    {
      id: 'tm_3',
      difficulty: 'intermediate',
      prompt: 'For a normal distribution, roughly what percentage of data lies within ±1σ of the mean?',
      options: ['50%', '68%', '95%', '99.7%'],
      correctIndex: 1,
      explanation: 'Empirical rule (68–95–99.7) puts ~68% within 1 standard deviation.',
      topicTag: 'Probability',
    },
    {
      id: 'tm_4',
      difficulty: 'intermediate',
      prompt: 'If f(x) = e^(3x) · cos(x), which rules compute f′(x)?',
      options: ['Power rule only', 'Product rule + chain rule', 'Quotient rule', 'Logarithmic only'],
      correctIndex: 1,
      explanation: 'Product rule handles multiplication while chain rule differentiates e^(3x).',
      topicTag: 'Derivatives',
    },
    {
      id: 'tm_5',
      difficulty: 'exam-ready',
      prompt: 'What is lim (x → 0) [(1 − cos x) / x²]?',
      options: ['0', '1/2', '1', 'Does not exist'],
      correctIndex: 1,
      explanation: 'cos(x) ≈ 1 − x²/2 near 0 gives 1/2.',
      topicTag: 'Limits',
    },
    {
      id: 'tm_6',
      difficulty: 'exam-ready',
      prompt: 'Which theorem guarantees a continuous function on [a, b] attains absolute extrema?',
      options: ['IVT', 'Extreme Value Theorem', 'Rolle’s Theorem', 'Mean Value Theorem'],
      correctIndex: 1,
      explanation: 'Continuity on a closed bounded interval guarantees global min and max.',
      topicTag: 'Real Analysis',
    },
  ],
  physics: [
    {
      id: 'tp_1',
      difficulty: 'foundation',
      prompt: 'In uniform circular motion, which vector always points toward the center?',
      options: ['Tangential velocity', 'Centripetal acceleration', 'Angular momentum', 'Displacement'],
      correctIndex: 1,
      explanation: 'Centripetal acceleration a_c = v²/r always points radially inward.',
      topicTag: 'Mechanics',
    },
    {
      id: 'tp_2',
      difficulty: 'foundation',
      prompt: 'Doubling the distance between two point charges scales electrostatic force by:',
      options: ['2', '1/4', '4', '1/2'],
      correctIndex: 1,
      explanation: 'Coulomb’s law is inverse-square (F ∝ 1/r²).',
      topicTag: 'Electrostatics',
    },
    {
      id: 'tp_3',
      difficulty: 'intermediate',
      prompt: 'Which quantity remains conserved in an isolated inelastic collision?',
      options: ['Kinetic energy only', 'Linear momentum', 'Power', 'Individual speeds'],
      correctIndex: 1,
      explanation: 'Linear momentum is conserved whenever net external impulse is zero.',
      topicTag: 'Momentum',
    },
    {
      id: 'tp_4',
      difficulty: 'intermediate',
      prompt: 'In an adiabatic expansion (Q = 0) doing positive work W > 0, gas temperature:',
      options: ['Increases', 'Decreases', 'Stays constant', 'Doubles'],
      correctIndex: 1,
      explanation: 'ΔU = Q − W = −W < 0, so internal energy and temperature drop.',
      topicTag: 'Thermodynamics',
    },
    {
      id: 'tp_5',
      difficulty: 'exam-ready',
      prompt: 'At what launch angle on flat ground is horizontal projectile range maximized?',
      options: ['30°', '45°', '60°', '75°'],
      correctIndex: 1,
      explanation: 'sin(2θ) peaks at 2θ = 90°, i.e., θ = 45°.',
      topicTag: 'Kinematics',
    },
    {
      id: 'tp_6',
      difficulty: 'exam-ready',
      prompt: 'According to Lenz’s law, an induced current always flows to:',
      options: ['Amplify external flux', 'Oppose the change in magnetic flux', 'Eliminate resistance', 'Match voltage'],
      correctIndex: 1,
      explanation: 'Induced EMF opposes flux changes to conserve energy.',
      topicTag: 'Electromagnetism',
    },
  ],
  chemistry: [
    {
      id: 'tc_1',
      difficulty: 'foundation',
      prompt: 'At 25°C, a solution with pH = 4 has [H₃O⁺] equal to:',
      options: ['10⁻⁴ M', '10⁻¹⁰ M', '4 M', '0.4 M'],
      correctIndex: 0,
      explanation: 'pH = −log₁₀[H₃O⁺] ⇒ [H₃O⁺] = 10⁻⁴ M.',
      topicTag: 'Acids & Bases',
    },
    {
      id: 'tc_2',
      difficulty: 'foundation',
      prompt: 'Which intermolecular force is strongest between H₂O molecules?',
      options: ['London dispersion', 'Hydrogen bonding', 'Ion-induced dipole', 'Metallic'],
      correctIndex: 1,
      explanation: 'O–H bonds enable strong hydrogen bonding between water molecules.',
      topicTag: 'Bonding',
    },
    {
      id: 'tc_3',
      difficulty: 'intermediate',
      prompt: 'In a galvanic cell, oxidation always occurs at the:',
      options: ['Cathode', 'Anode', 'Salt bridge', 'Voltmeter'],
      correctIndex: 1,
      explanation: 'Oxidation occurs at the anode; reduction occurs at the cathode.',
      topicTag: 'Electrochemistry',
    },
    {
      id: 'tc_4',
      difficulty: 'intermediate',
      prompt: 'What is the hybridization and bond angle in methane (CH₄)?',
      options: ['sp, 180°', 'sp², 120°', 'sp³, 109.5°', 'sp³d, 90°'],
      correctIndex: 2,
      explanation: 'Four σ-bonds around carbon yield tetrahedral sp³ geometry (109.5°).',
      topicTag: 'Molecular Geometry',
    },
    {
      id: 'tc_5',
      difficulty: 'exam-ready',
      prompt: 'If reaction quotient Q > K, which direction proceeds spontaneously?',
      options: ['Forward', 'Reverse toward reactants', 'At equilibrium', 'Catalyst-dependent'],
      correctIndex: 1,
      explanation: 'Excess products drive the reverse reaction until Q = K.',
      topicTag: 'Equilibrium',
    },
    {
      id: 'tc_6',
      difficulty: 'exam-ready',
      prompt: 'Which factor alters the numerical value of equilibrium constant K?',
      options: ['Pressure', 'Catalyst', 'Temperature', 'Inert gas at constant V'],
      correctIndex: 2,
      explanation: 'K depends solely on temperature.',
      topicTag: 'Thermochemistry',
    },
  ],
  biology: [
    {
      id: 'tb_1',
      difficulty: 'foundation',
      prompt: 'Which enzyme synthesizes mRNA from a DNA template during transcription?',
      options: ['DNA helicase', 'RNA polymerase', 'DNA ligase', 'Reverse transcriptase'],
      correctIndex: 1,
      explanation: 'RNA polymerase transcribes DNA into RNA.',
      topicTag: 'Molecular Genetics',
    },
    {
      id: 'tb_2',
      difficulty: 'foundation',
      prompt: 'During which phase of mitosis do sister chromatids separate?',
      options: ['Prophase', 'Metaphase', 'Anaphase', 'Telophase'],
      correctIndex: 2,
      explanation: 'Spindle fibers pull sister chromatids apart during anaphase.',
      topicTag: 'Cell Cycle',
    },
    {
      id: 'tb_3',
      difficulty: 'intermediate',
      prompt: 'Which organelle modifies, sorts, and packages proteins for secretion?',
      options: ['Golgi apparatus', 'Lysosome', 'Peroxisome', 'Smooth ER'],
      correctIndex: 0,
      explanation: 'The Golgi apparatus processes and ships proteins from the rough ER.',
      topicTag: 'Cell Structure',
    },
    {
      id: 'tb_4',
      difficulty: 'intermediate',
      prompt: 'Where in a eukaryotic cell does glycolysis occur?',
      options: ['Matrix', 'Inner membrane', 'Cytosol', 'Nucleolus'],
      correctIndex: 2,
      explanation: 'Glycolysis runs in the cytosol without requiring oxygen.',
      topicTag: 'Cellular Respiration',
    },
    {
      id: 'tb_5',
      difficulty: 'exam-ready',
      prompt: 'What is the role of O₂ in oxidative phosphorylation?',
      options: ['Donates electrons to NAD⁺', 'Final electron acceptor in ETC', 'Splits glucose', 'Synthesizes RuBisCO'],
      correctIndex: 1,
      explanation: 'O₂ accepts electrons at Complex IV and combines with H⁺ to form water.',
      topicTag: 'Bioenergetics',
    },
    {
      id: 'tb_6',
      difficulty: 'exam-ready',
      prompt: 'Which enzyme relieves DNA supercoiling ahead of the replication fork?',
      options: ['DNA primase', 'Topoisomerase', 'DNA ligase', 'Telomerase'],
      correctIndex: 1,
      explanation: 'Topoisomerase relieves torsional strain ahead of helicase.',
      topicTag: 'DNA Replication',
    },
  ],
  'computer-science': [
    {
      id: 'tcs_1',
      difficulty: 'foundation',
      prompt: 'What is the worst-case time complexity of binary search on n sorted elements?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correctIndex: 1,
      explanation: 'Each step halves the search space: O(log n).',
      topicTag: 'Algorithms',
    },
    {
      id: 'tcs_2',
      difficulty: 'foundation',
      prompt: 'Which data structure follows Last-In, First-Out (LIFO)?',
      options: ['Queue', 'Stack', 'Min-Heap', 'Hash Table'],
      correctIndex: 1,
      explanation: 'Stacks push and pop from the top in LIFO order.',
      topicTag: 'Data Structures',
    },
    {
      id: 'tcs_3',
      difficulty: 'intermediate',
      prompt: 'Which HTTP status code confirms a new resource was created?',
      options: ['200 OK', '201 Created', '304 Not Modified', '409 Conflict'],
      correctIndex: 1,
      explanation: '201 Created indicates successful creation.',
      topicTag: 'Web APIs',
    },
    {
      id: 'tcs_4',
      difficulty: 'intermediate',
      prompt: 'Which algorithm finds single-source shortest paths for non-negative edge weights?',
      options: ['Kruskal', 'Dijkstra', 'Topological sort', 'Union-Find'],
      correctIndex: 1,
      explanation: 'Dijkstra’s greedy algorithm handles non-negative edge weights.',
      topicTag: 'Graph Algorithms',
    },
    {
      id: 'tcs_5',
      difficulty: 'exam-ready',
      prompt: 'Why is bottom-up DP tabulation often preferred over top-down memoization?',
      options: ['Avoids recursion stack overflow & enables space compression', 'Needs no recurrence', 'Always O(1)', 'Only for trees'],
      correctIndex: 0,
      explanation: 'Iterative tabulation eliminates recursion depth limits and allows rolling arrays.',
      topicTag: 'Dynamic Programming',
    },
    {
      id: 'tcs_6',
      difficulty: 'exam-ready',
      prompt: 'What does a B-Tree index primarily accelerate in relational databases?',
      options: ['TLS handshakes', 'Range & equality lookups', 'Password hashing', 'CSS painting'],
      correctIndex: 1,
      explanation: 'Sorted balanced B-Tree nodes enable O(log n) lookups and range scans.',
      topicTag: 'Databases',
    },
  ],
  'machine-learning': [
    {
      id: 'tml_1',
      difficulty: 'foundation',
      prompt: '99% training accuracy vs 62% test accuracy indicates:',
      options: ['Underfitting', 'Overfitting (high variance)', 'Vanishing gradient', 'Normalization'],
      correctIndex: 1,
      explanation: 'Large gap between training and test generalization indicates overfitting.',
      topicTag: 'Generalization',
    },
    {
      id: 'tml_2',
      difficulty: 'foundation',
      prompt: 'Standard loss function paired with softmax for multi-class classification:',
      options: ['MSE', 'Categorical Cross-Entropy', 'Hinge Loss', 'Huber Loss'],
      correctIndex: 1,
      explanation: 'Cross-entropy measures divergence between predicted softmax probabilities and true labels.',
      topicTag: 'Loss Functions',
    },
    {
      id: 'tml_3',
      difficulty: 'intermediate',
      prompt: 'If learning rate α in gradient descent is set much too large:',
      options: ['Instant convergence', 'Loss oscillates or diverges', 'Data balances', 'Dropout stops'],
      correctIndex: 1,
      explanation: 'Large steps overshoot minima and cause divergence.',
      topicTag: 'Optimization',
    },
    {
      id: 'tml_4',
      difficulty: 'intermediate',
      prompt: 'Why normalize features before k-NN or gradient-based optimization?',
      options: ['Convert strings', 'Prevent large-scale features from skewing distances/gradients', 'Delete nulls', 'Grow dataset'],
      correctIndex: 1,
      explanation: 'Feature scaling improves conditioning and prevents scale dominance.',
      topicTag: 'Preprocessing',
    },
    {
      id: 'tml_5',
      difficulty: 'exam-ready',
      prompt: 'Why scale Transformer Q·Kᵀ by 1 / √d_k before softmax?',
      options: ['Save GPU RAM', 'Prevent large dot products from saturating softmax gradients', 'Causal masking', 'Replace embeddings'],
      correctIndex: 1,
      explanation: 'Scaling stabilizes variance as d_k increases.',
      topicTag: 'Deep Learning',
    },
    {
      id: 'tml_6',
      difficulty: 'exam-ready',
      prompt: 'Preferred evaluation metric on a 99:1 imbalanced binary dataset:',
      options: ['Train loss', 'Precision-Recall AUC / F1', 'Epoch count', 'Parameter count'],
      correctIndex: 1,
      explanation: 'Accuracy is misleading under severe class imbalance; F1/PR-AUC evaluates minority-class skill.',
      topicTag: 'Evaluation',
    },
  ],
  history: [
    {
      id: 'th_1',
      difficulty: 'foundation',
      prompt: 'Which 1440 invention by Johannes Gutenberg accelerated European literacy?',
      options: ['Steam engine', 'Movable-type printing press', 'Compass', 'Telegraph'],
      correctIndex: 1,
      explanation: 'Movable-type printing spread Renaissance and Reformation texts rapidly.',
      topicTag: 'Renaissance',
    },
    {
      id: 'th_2',
      difficulty: 'foundation',
      prompt: 'Where did the Industrial Revolution begin in the late 18th century?',
      options: ['France', 'Great Britain', 'Germany', 'United States'],
      correctIndex: 1,
      explanation: 'Great Britain’s coal, waterways, capital, and textile inventions led industrialization.',
      topicTag: 'Modern Era',
    },
    {
      id: 'th_3',
      difficulty: 'intermediate',
      prompt: 'Which 1215 English charter placed the monarch under the rule of law?',
      options: ['Westphalia', 'Magna Carta', 'Bill of Rights', 'Edict of Nantes'],
      correctIndex: 1,
      explanation: 'Magna Carta (1215) limited royal authority.',
      topicTag: 'Governance',
    },
    {
      id: 'th_4',
      difficulty: 'intermediate',
      prompt: 'Which 1648 treaties ended the Thirty Years’ War and shaped state sovereignty?',
      options: ['Versailles', 'Peace of Westphalia', 'Congress of Vienna', 'Tordesillas'],
      correctIndex: 1,
      explanation: 'Peace of Westphalia (1648) formalized territorial sovereignty.',
      topicTag: 'Diplomacy',
    },
    {
      id: 'th_5',
      difficulty: 'exam-ready',
      prompt: 'What characterized the 16th-century Columbian Exchange?',
      options: [
        'Transatlantic exchange of crops, livestock, silver, and diseases',
        'EU single market',
        'End of sea trade',
        'Container shipping',
      ],
      correctIndex: 0,
      explanation: 'Old and New Worlds exchanged crops, animals, silver, and pathogens.',
      topicTag: 'Global Exchange',
    },
    {
      id: 'th_6',
      difficulty: 'exam-ready',
      prompt: 'Which 1944 conference created the IMF and World Bank?',
      options: ['Yalta', 'Bretton Woods', 'Potsdam', 'Bandung'],
      correctIndex: 1,
      explanation: 'Bretton Woods (1944) established post-WWII monetary institutions.',
      topicTag: '20th Century',
    },
  ],
};

export function generateQuizSessionData(
  payload: GenerateQuizPayload
): Omit<QuizSession, 'id'> {
  const detection = detectSubjectFromText(payload.topic, payload.subject);
  const resolvedSubject = detection.confidence === 'high' ? detection.subject : payload.subject;
  const subjectInfo = SUBJECT_CATALOG[resolvedSubject];
  const pool = QUESTION_BANK[resolvedSubject];
  const topicLabel = payload.topic.trim() || `${subjectInfo.name} Core Concepts`;
  const topicWords = topicLabel
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 3);

  const ranked = [...pool].sort((a, b) => {
    const score = (q: TaggedQuestion): number => {
      let s = q.difficulty === payload.difficulty ? 3 : 0;
      const haystack = `${q.prompt} ${q.topicTag}`.toLowerCase();
      for (const word of topicWords) {
        if (haystack.includes(word)) s += 4;
      }
      return s;
    };
    return score(b) - score(a);
  });

  const count = Math.min(payload.questionCount, ranked.length);
  const questions: QuizQuestion[] = ranked.slice(0, count).map((q, idx) => ({
    id: `q_${Date.now()}_${idx}`,
    prompt: q.prompt,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    topicTag: q.topicTag,
  }));

  const diffLabel =
    payload.difficulty === 'exam-ready'
      ? 'Exam-Ready'
      : payload.difficulty === 'intermediate'
      ? 'Intermediate'
      : 'Foundation';

  return {
    title: `${topicLabel} (${diffLabel})`,
    subject: resolvedSubject,
    topic: topicLabel,
    difficulty: payload.difficulty,
    estimatedMinutes: Math.max(3, Math.round(questions.length * 1.5)),
    questions,
    createdAt: 'Generated just now',
  };
}

