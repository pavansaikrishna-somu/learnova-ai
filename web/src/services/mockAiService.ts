import type {
  ApiResponse,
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
} from '@shared/types';
import { SUBJECT_CATALOG } from '@shared/constants/subjects';

async function simulateNetworkLatency(ms = 400): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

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
    'attention mechanism',
    'overfitting',
    'underfitting',
    'bias-variance',
    'loss function',
    'cross-entropy',
    'softmax',
    'sigmoid',
    'relu',
    'epoch',
    'batch size',
    'learning rate',
    'adam',
    'sgd',
    'cnn',
    'rnn',
    'lstm',
    'classification',
    'linear regression',
    'logistic regression',
    'k-means',
    'clustering',
    'random forest',
    'svm',
    'regularization',
    'dropout',
    'hyperparameter',
    'validation loss',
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
    'hashmap',
    'stack',
    'queue',
    'heap',
    'graph',
    'dijkstra',
    'bfs',
    'dfs',
    'dynamic programming',
    'memoization',
    'tabulation',
    'recursion',
    'iteration',
    'http',
    'rest api',
    'sql',
    'database',
    'compiler',
    'operating system',
    'deadlock',
    'thread',
    'typescript',
    'javascript',
    'python',
  ],
  mathematics: [
    'integral',
    'integrate',
    'integration',
    'derivative',
    'differentiate',
    'calculus',
    'limit',
    'lim ',
    'matrix',
    'matrices',
    'determinant',
    'eigenvalue',
    'eigenvector',
    'polynomial',
    'quadratic',
    'logarithm',
    'trigonometry',
    'sin(',
    'cos(',
    'tan(',
    'probability',
    'standard deviation',
    'normal distribution',
    'theorem',
    'algebra',
    'differential equation',
    'slope field',
  ],
  physics: [
    'force',
    'velocity',
    'acceleration',
    'newton',
    'projectile',
    'launch angle',
    'momentum',
    'collision',
    'kinetic energy',
    'potential energy',
    'thermodynamics',
    'internal energy',
    'isothermal',
    'adiabatic',
    'entropy',
    'faraday',
    'lenz',
    'magnetic flux',
    'electromagnetic',
    'electric field',
    'electrostatic',
    'coulomb',
    'circuit',
    'impedance',
    'voltage',
    'current',
    'resistor',
    'capacitor',
    'centripetal',
    'circular motion',
    'wavelength',
    'optics',
    'quantum',
    'torque',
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
    'gibbs',
    'oxidation',
    'reduction',
    'redox',
    'galvanic',
    'anode',
    'cathode',
    'orbital',
    'hybridization',
    'sp3',
    'sp2',
    'bond angle',
    'hydrogen bond',
    'intermolecular',
    'covalent',
    'ionic',
    'stoichiometry',
    'catalyst',
    'methane',
    'ch4',
    'reaction quotient',
  ],
  biology: [
    'cell',
    'mitosis',
    'meiosis',
    'chromatid',
    'dna',
    'rna',
    'mrna',
    'transcription',
    'translation',
    'enzyme',
    'protein',
    'atp',
    'glycolysis',
    'krebs',
    'citric acid',
    'respiration',
    'oxidative phosphorylation',
    'photosynthesis',
    'chloroplast',
    'mitochondria',
    'golgi',
    'ribosome',
    'lysosome',
    'osmosis',
    'genetics',
    'allele',
    'mutation',
    'organism',
  ],
  history: [
    'empire',
    'revolution',
    'industrial revolution',
    'treaty',
    'magna carta',
    'renaissance',
    'reformation',
    'printing press',
    'gutenberg',
    'monarch',
    'constitution',
    'colonial',
    'decolonization',
    'cold war',
    'civilization',
    'dynasty',
    'century',
    'world war',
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

function buildSubjectSteps(subject: SubjectId, question: string, attachmentName?: string): {
  steps: DoubtStep[];
  takeaway: string;
} {
  const qLower = question.toLowerCase();
  const imageContext = attachmentName
    ? `Extracted context from "${attachmentName}" alongside your prompt.`
    : '';

  switch (subject) {
    case 'mathematics':
      return {
        steps: [
          {
            title: '1. Given Expressions & Target Form',
            explanation: `${imageContext} Identify domain constraints, independent variable(s), and whether substitution, integration by parts, or an algebraic identity applies.`,
            formula: qLower.includes('integral') || qLower.includes('∫')
              ? 'Form: ∫ f(x) dx  →  check u-substitution or LIATE (∫ u dv = uv − ∫ v du)'
              : qLower.includes('matrix') || qLower.includes('det')
              ? 'Check: det(A) ≠ 0 ⇔ A⁻¹ exists  |  A·v = λ·v'
              : 'Target: Isolate the unknown or express f′(x) in canonical simplified form',
          },
          {
            title: '2. Step-by-Step Symbolic Manipulation',
            explanation:
              'Apply algebraic or calculus rules one transformation per line, preserving signs, constants of integration, and boundary limits.',
            formula: qLower.includes('limit') || qLower.includes('lim')
              ? 'Evaluate indeterminate 0/0 via algebraic factoring, trig limits, or L’Hôpital’s rule'
              : 'Verify each intermediate step by differentiating or substituting back',
          },
          {
            title: '3. Edge-Case & Sanity Verification',
            explanation:
              'Test a boundary value (e.g., x = 0 or x = 1) or differentiate your antiderivative to confirm the original integrand is recovered.',
          },
        ],
        takeaway:
          'In Mathematics, always verify symbolic results by reversing the operation (differentiate integrals, substitute roots back).',
      };

    case 'physics':
      return {
        steps: [
          {
            title: '1. System Boundary, Assumptions & Governing Law',
            explanation: `${imageContext} Define coordinate axes, state idealizations (e.g., negligible drag), and pick the conservation law or equation of motion.`,
            formula: qLower.includes('projectile') || qLower.includes('angle')
              ? 'R = (v₀² · sin(2θ)) / g   (maximized when sin(2θ) = 1 ⇒ θ = 45°)'
              : qLower.includes('thermo') || qLower.includes('adiabatic')
              ? 'First Law: ΔU = Q − W   |   Isothermal: ΔU = 0, Adiabatic: Q = 0'
              : 'Core Laws: ΣF = m·a  |  ΔK + ΔU = W_nc  |  ε = −N(dΦ_B/dt)',
          },
          {
            title: '2. Decompose Vectors & Substitute Quantities',
            explanation:
              'Resolve forces or velocities into perpendicular components (x and y) before solving algebraically in SI units.',
            formula: 'v_x = v₀·cos(θ)   |   v_y(t) = v₀·sin(θ) − g·t',
          },
          {
            title: '3. Dimensional & Limiting-Case Check',
            explanation:
              'Confirm both sides share identical SI units (meters, Newtons, Joules) and check extreme limits (θ → 0° or m → ∞).',
          },
        ],
        takeaway:
          'Solve symbolically first and check SI units before plugging in numbers—sign and angle errors appear immediately.',
      };

    case 'chemistry':
      return {
        steps: [
          {
            title: '1. Identify Species, Oxidation States & Geometry',
            explanation: `${imageContext} Determine electron pairs, acid/base conjugates, or reactant phases before setting up equilibrium or stoichiometry.`,
            formula: qLower.includes('ch4') || qLower.includes('hybrid') || qLower.includes('methane')
              ? 'CH₄: 4 σ-bonds, 0 lone pairs → steric number 4 → sp³ tetrahedral (109.5°)'
              : qLower.includes('ph') || qLower.includes('acid')
              ? 'pH = −log₁₀[H₃O⁺]   |   Henderson–Hasselbalch: pH = pK_a + log([A⁻]/[HA])'
              : 'Compare Reaction Quotient Q vs Equilibrium Constant K (Q < K ⇒ shifts right)',
          },
          {
            title: '2. Apply Conservation of Mass, Charge & Equilibrium',
            explanation:
              'Balance atoms and charges first; use an ICE table (Initial, Change, Equilibrium) for weak acids, buffers, or Kc/Kp calculations.',
          },
          {
            title: '3. Standard Conditions & Catalyst Rule Check',
            explanation:
              'Catalysts lower activation energy (E_a) for both directions equally without changing ΔH or K; only temperature alters K.',
          },
        ],
        takeaway:
          'Track electron counts, phases (aq, g, l, s), and temperature dependence—those three details govern most chemistry problems.',
      };

    case 'computer-science':
      return {
        steps: [
          {
            title: '1. Clarify Constraints & Select Data Structure',
            explanation: `${imageContext} Inspect input size n, ordering guarantees, and memory limits to choose between arrays, hash maps, stacks/queues, graphs, or DP tables.`,
          },
          {
            title: '2. Structured Pseudocode Walkthrough',
            explanation: qLower.includes('dp') || qLower.includes('dynamic') || qLower.includes('recursion')
              ? 'Bottom-up tabulation avoids recursion call-stack overhead and enables O(1)/O(n) rolling-state space optimization.'
              : 'Trace base cases, loop invariants, and state transitions step by step.',
            codeSnippet: qLower.includes('binary search')
              ? `function binarySearch(arr, target):\n  lo = 0, hi = arr.length - 1\n  while lo <= hi:\n    mid = lo + Math.floor((hi - lo) / 2)\n    if arr[mid] == target: return mid\n    if arr[mid] < target: lo = mid + 1\n    else: hi = mid - 1\n  return -1`
              : `// Iterative DP Pattern (avoids stack overflow)\ndp[0] = baseCase\nfor state from 1 to n:\n  dp[state] = combine(dp[state - 1], ...)\nreturn dp[n]`,
          },
          {
            title: '3. Complexity & Edge-Case Analysis',
            explanation:
              'State both Time and Space complexity explicitly, and test empty inputs, single-element arrays, and integer overflow on midpoints.',
            formula: 'Complexity Check: Time = O(n) or O(log n)  |  Auxiliary Space = O(1) to O(n)',
          },
        ],
        takeaway:
          'Always verify base cases, off-by-one bounds (lo <= hi), and auxiliary stack/heap space before finalizing code.',
      };

    case 'machine-learning':
      return {
        steps: [
          {
            title: '1. Formulate Model, Loss Objective & Data Split',
            explanation: `${imageContext} Clarify whether the task is supervised (regression/classification) or unsupervised, and isolate train/validation/test splits to prevent leakage.`,
            formula: qLower.includes('classification') || qLower.includes('entropy')
              ? 'Cross-Entropy Loss: L = −Σ y_i · log(ŷ_i)   with ŷ = softmax(z)'
              : 'Update Rule: θ_{t+1} = θ_t − α · ∇_θ L(θ_t)',
          },
          {
            title: '2. Optimization & Training Dynamics',
            explanation:
              'Compute gradients on mini-batches, inspect training vs validation loss curves, and tune learning rate α or optimizer momentum.',
            codeSnippet: `# Standard Mini-Batch Training Loop\nfor epoch in range(num_epochs):\n  for x_batch, y_batch in train_loader:\n    preds = model(x_batch)\n    loss = criterion(preds, y_batch)\n    optimizer.zero_grad()\n    loss.backward()\n    optimizer.step()`,
          },
          {
            title: '3. Bias-Variance & Regularization Diagnostics',
            explanation:
              'If training loss is low while validation loss rises, reduce variance with more data, L2 weight decay, dropout, or early stopping. If both are high, reduce bias via richer features or capacity.',
          },
        ],
        takeaway:
          'Diagnose every ML failure by comparing training vs validation metrics first—it separates optimization, bias, and variance issues.',
      };

    case 'biology':
      return {
        steps: [
          {
            title: '1. Cellular Location & Biological System Context',
            explanation: `${imageContext} Anchor the process to its exact organelle/compartment (cytosol, mitochondrial matrix, inner membrane, nucleus, or rough ER).`,
          },
          {
            title: '2. Sequential Pathway & Regulatory Enzymes',
            explanation:
              'Trace inputs → enzymatic intermediates → outputs in chronological order, noting ATP/NADH energy coupling or gene-expression checkpoints.',
            formula: qLower.includes('respiration') || qLower.includes('atp')
              ? 'Glucose (Cytosol: Glycolysis) → Pyruvate → Matrix (Krebs) → Inner Membrane (ETC + O₂ → ~30-32 ATP)'
              : 'DNA (Nucleus) —[RNA Polymerase]→ mRNA —[Ribosome]→ Polypeptide',
          },
          {
            title: '3. Physiological Significance & Common Exam Trap',
            explanation:
              'Distinguish closely related stages (e.g., sister chromatids separate in Anaphase of mitosis / Anaphase II, whereas homologous chromosomes separate in Anaphase I).',
          },
        ],
        takeaway:
          'Anchor every biological process to WHERE it happens, WHAT goes in, WHAT comes out, and WHICH enzyme/cofactor drives it.',
      };

    case 'history':
      return {
        steps: [
          {
            title: '1. Chronological Anchor & Structural Causes',
            explanation: `${imageContext} Situate the event in its century/region and separate long-term structural causes (economic, social, institutional) from immediate triggers.`,
          },
          {
            title: '2. Key Turning Points & Primary Actors',
            explanation:
              'Trace how coalitions, treaties, technologies, or reforms shifted power balances during the pivotal phase.',
          },
          {
            title: '3. Short-Term Outcome & Long-Term Historical Legacy',
            explanation:
              'Connect immediate political or economic shifts to downstream developments across later decades.',
          },
        ],
        takeaway:
          'Strong historical explanations pair structural causes with specific primary turning points and measurable long-term effects.',
      };
  }
}

export async function solveDoubtMock(
  payload: DoubtQueryPayload
): Promise<ApiResponse<DoubtMessage>> {
  await simulateNetworkLatency(550);

  const detection = detectSubjectFromText(payload.question, payload.subject);
  const resolvedSubject =
    payload.autoDetectSubject && detection.confidence !== 'fallback'
      ? detection.subject
      : payload.subject;

  const subjectInfo = SUBJECT_CATALOG[resolvedSubject];
  const formatLabel = RESPONSE_FORMAT_LABELS[resolvedSubject];
  const hasImage = Boolean(payload.attachment);
  const cleanQuestion = payload.question.trim() || 'Uploaded problem snapshot';

  const { steps, takeaway } = buildSubjectSteps(
    resolvedSubject,
    cleanQuestion,
    payload.attachment?.name
  );

  const autoSwitchedNote =
    resolvedSubject !== payload.subject
      ? ` Auto-detected ${subjectInfo.name} from your question terms (${detection.matchedKeywords.join(', ')}).`
      : '';

  const message: DoubtMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    role: 'assistant',
    detectedSubject: resolvedSubject,
    responseFormatLabel: formatLabel,
    content: hasImage
      ? `Mock AI Preview (${subjectInfo.name} • ${formatLabel}): Analyzed your question alongside "${payload.attachment?.name}".${autoSwitchedNote}`
      : `Mock AI Preview (${subjectInfo.name} • ${formatLabel}): Structured breakdown for "${cleanQuestion.slice(0, 88)}${cleanQuestion.length > 88 ? '…' : ''}".${autoSwitchedNote}`,
    confidenceLabel: `Simulated ${subjectInfo.shortName} Tutor`,
    steps,
    keyTakeaway: `${takeaway} (Demo preview—connect /api/ai/doubts for live LLM + vision OCR.)`,
    createdAt: formatNowTime(),
  };

  return {
    success: true,
    source: 'mock',
    data: message,
  };
}

export async function generateSmartNoteMock(
  payload: GenerateNotePayload
): Promise<ApiResponse<SmartNote>> {
  await simulateNetworkLatency(520);

  const detection = detectSubjectFromText(
    `${payload.title} ${payload.sourceText}`,
    payload.subject
  );
  const resolvedSubject =
    detection.confidence === 'high' ? detection.subject : payload.subject;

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
          `Core scope and formal definition of ${cleanTitle} in ${subjectInfo.name}.`,
          `Primary governing mechanism, relationship, or workflow highlighted in your source text.`,
          `Boundary conditions, common misconceptions, and quick verification rules.`,
          `High-yield exam application for ${cleanTitle}.`,
        ].slice(0, bulletCap);

  const words = `${cleanTitle} ${payload.sourceText}`
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 4);
  const uniqueKeywords = Array.from(new Set(words)).slice(0, 5);
  const keywords =
    uniqueKeywords.length >= 2
      ? uniqueKeywords
      : [subjectInfo.shortName, payload.format, 'Key Concept', 'Revision'];

  let sections: NoteSection[];
  if (payload.format === 'cornell') {
    sections = [
      {
        heading: 'Cornell Cue Column (Self-Test Prompts)',
        bullets: [
          `How would you define ${cleanTitle} from first principles?`,
          `What happens when key assumptions or parameters change?`,
        ],
      },
      {
        heading: 'Main Lecture Notes',
        bullets: extractedBullets,
        callout: `Cornell Summary: ${extractedBullets[0]}`,
      },
    ];
  } else if (payload.format === 'cheat-sheet') {
    sections = [
      {
        heading: 'High-Yield Rules & Key Takeaways',
        bullets: extractedBullets,
        callout: 'Quick Exam Check: Verify units, signs, and edge conditions before locking in an answer.',
      },
      {
        heading: 'Common Pitfalls to Avoid',
        bullets: [
          `Confusing prerequisite assumptions in ${subjectInfo.name} when applying ${cleanTitle}.`,
          'Skipping dimensional or boundary sanity checks on final results.',
        ],
      },
    ];
  } else if (payload.format === 'flashcards') {
    sections = [
      {
        heading: 'Flashcard Deck Overview',
        bullets: [
          `Generated ${Math.max(4, extractedBullets.length)} active-recall cards covering "${cleanTitle}".`,
          'Click any card below to flip between prompt and answer during spaced repetition.',
        ],
      },
    ];
  } else {
    sections = [
      {
        heading: `${subjectInfo.name} Structured Breakdown`,
        bullets: extractedBullets,
        callout:
          'Mock Note Preview: Ready to connect to the Express AI backend for PDF, slide, and lecture transcript parsing.',
      },
      {
        heading: 'Active Recall Synthesis',
        bullets: [
          `Summarize ${cleanTitle} in two plain-English sentences without looking at the bullets above.`,
          `Connect ${cleanTitle} to one practical problem or case study in ${subjectInfo.name}.`,
        ],
      },
    ];
  }

  const baseFlashcards = [
    {
      front: `What is the core principle of "${cleanTitle}"?`,
      back: extractedBullets[0],
    },
    {
      front: `What key mechanism or rule does ${cleanTitle} rely on?`,
      back: extractedBullets[1] ?? extractedBullets[0],
    },
    {
      front: `Which keywords are most strongly linked to ${cleanTitle}?`,
      back: keywords.join(' • '),
    },
    {
      front: `What is an important edge case or distinction in ${subjectInfo.name} for this topic?`,
      back: extractedBullets[2] ?? `Always check conditions & units when applying ${cleanTitle}.`,
    },
  ];

  const flashcards =
    payload.format === 'flashcards'
      ? [
          ...baseFlashcards,
          {
            front: `Self-Test: How would you apply ${cleanTitle} on an exam problem?`,
            back: extractedBullets[3] ?? 'Identify knowns, apply the governing relationship, and verify the result.',
          },
        ]
      : baseFlashcards.slice(0, payload.focusLevel === 'concise' ? 2 : 3);

  const note: SmartNote = {
    id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: cleanTitle,
    subject: resolvedSubject,
    format: payload.format,
    readingTimeMinutes:
      payload.focusLevel === 'concise' ? 2 : payload.focusLevel === 'balanced' ? 4 : 6,
    summary: `Simulated ${subjectInfo.name} Note (${payload.format} format, ${payload.focusLevel} depth): Synthesized from your material for active recall.`,
    keywords,
    sections,
    flashcards,
    sourceSnippet: payload.sourceText.trim().slice(0, 120) || 'Custom topic prompt',
    createdAt: 'Just now',
    isStarred: false,
  };

  return {
    success: true,
    source: 'mock',
    data: note,
  };
}

interface TaggedQuestion extends QuizQuestion {
  difficulty: QuizDifficulty;
}

const QUESTION_TEMPLATES: Record<SubjectId, TaggedQuestion[]> = {
  mathematics: [
    {
      id: 'tm_1',
      difficulty: 'foundation',
      prompt: 'Which technique is most effective for evaluating ∫ (2x) / (x² + 1) dx?',
      options: [
        'Partial fraction decomposition',
        'u-substitution with u = x² + 1',
        'Integration by parts twice',
        'Trigonometric substitution x = sec(θ)',
      ],
      correctIndex: 1,
      explanation: 'Notice the numerator 2x is the exact derivative of the denominator x² + 1, yielding ln(x² + 1) + C.',
      topicTag: 'Integration',
    },
    {
      id: 'tm_2',
      difficulty: 'foundation',
      prompt: 'If det(A) = 0 for a square matrix A, what can we conclude about A?',
      options: [
        'A is orthogonal',
        'A is singular (non-invertible)',
        'All eigenvalues of A are positive',
        'A equals the identity matrix',
      ],
      correctIndex: 1,
      explanation: 'A square matrix is invertible if and only if its determinant is non-zero.',
      topicTag: 'Linear Algebra',
    },
    {
      id: 'tm_3',
      difficulty: 'intermediate',
      prompt: 'For a normal distribution, roughly what percentage of data falls within ±1 standard deviation of the mean?',
      options: ['50%', '68%', '95%', '99.7%'],
      correctIndex: 1,
      explanation: 'By the empirical rule (68–95–99.7), ~68% lies within 1σ of the mean.',
      topicTag: 'Probability',
    },
    {
      id: 'tm_4',
      difficulty: 'intermediate',
      prompt: 'If f(x) = e^(3x) · cos(x), which rule combination is required to compute f′(x)?',
      options: [
        'Power rule only',
        'Product rule combined with chain rule',
        'Quotient rule only',
        'Implicit differentiation',
      ],
      correctIndex: 1,
      explanation: 'e^(3x) requires the chain rule, and multiplying it by cos(x) requires the product rule.',
      topicTag: 'Derivatives',
    },
    {
      id: 'tm_5',
      difficulty: 'exam-ready',
      prompt: 'What is the value of lim (x → 0) [(1 − cos x) / x²]?',
      options: ['0', '1/2', '1', 'Does not exist'],
      correctIndex: 1,
      explanation: 'Using the Taylor expansion cos(x) ≈ 1 − x²/2 or applying L’Hôpital’s rule twice gives 1/2.',
      topicTag: 'Limits',
    },
    {
      id: 'tm_6',
      difficulty: 'exam-ready',
      prompt: 'Which condition guarantees that a continuous function f on [a, b] attains an absolute maximum and minimum?',
      options: [
        'Intermediate Value Theorem',
        'Extreme Value Theorem',
        'Rolle’s Theorem',
        'Mean Value Theorem',
      ],
      correctIndex: 1,
      explanation: 'The Extreme Value Theorem guarantees absolute extrema for any continuous function on a closed, bounded interval [a, b].',
      topicTag: 'Real Analysis',
    },
  ],
  physics: [
    {
      id: 'tp_1',
      difficulty: 'foundation',
      prompt: 'In uniform circular motion, which vector always points toward the center of the circle?',
      options: ['Tangential velocity', 'Centripetal acceleration', 'Angular momentum', 'Displacement'],
      correctIndex: 1,
      explanation: 'Centripetal acceleration a_c = v²/r is always directed radially inward.',
      topicTag: 'Mechanics',
    },
    {
      id: 'tp_2',
      difficulty: 'foundation',
      prompt: 'Doubling the distance between two point charges reduces the electrostatic force by a factor of:',
      options: ['2', '4', '8', '1/2'],
      correctIndex: 1,
      explanation: 'Coulomb’s law follows an inverse-square relationship (F ∝ 1/r²).',
      topicTag: 'Electrostatics',
    },
    {
      id: 'tp_3',
      difficulty: 'intermediate',
      prompt: 'Which quantity remains conserved in an isolated inelastic collision?',
      options: ['Kinetic energy only', 'Linear momentum', 'Mechanical power', 'Speed of each object'],
      correctIndex: 1,
      explanation: 'Total linear momentum is conserved in all collisions without external impulse, even when kinetic energy is not.',
      topicTag: 'Momentum',
    },
    {
      id: 'tp_4',
      difficulty: 'intermediate',
      prompt: 'In an adiabatic expansion of an ideal gas (Q = 0) doing positive work W > 0, what happens to its temperature?',
      options: ['Increases', 'Decreases', 'Remains constant', 'Becomes infinite'],
      correctIndex: 1,
      explanation: 'By ΔU = Q − W, when Q = 0 and W > 0, ΔU < 0, so temperature drops.',
      topicTag: 'Thermodynamics',
    },
    {
      id: 'tp_5',
      difficulty: 'exam-ready',
      prompt: 'At what launch angle θ on level ground is horizontal projectile range maximized (ignoring air drag)?',
      options: ['30°', '45°', '60°', '75°'],
      correctIndex: 1,
      explanation: 'Range R = (v₀² sin 2θ)/g reaches its peak when sin(2θ) = 1, i.e., θ = 45°.',
      topicTag: 'Kinematics',
    },
    {
      id: 'tp_6',
      difficulty: 'exam-ready',
      prompt: 'According to Lenz’s law, an induced current in a closed loop always flows to:',
      options: [
        'Amplify the external magnetic field',
        'Oppose the change in magnetic flux through the loop',
        'Eliminate electrical resistance',
        'Align parallel to the electric potential',
      ],
      correctIndex: 1,
      explanation: 'The minus sign in ε = −dΦ_B/dt reflects energy conservation by opposing flux changes.',
      topicTag: 'Electromagnetism',
    },
  ],
  chemistry: [
    {
      id: 'tc_1',
      difficulty: 'foundation',
      prompt: 'At 25°C, a solution with pH = 4 has a hydronium concentration [H₃O⁺] equal to:',
      options: ['10⁻⁴ M', '10⁻¹⁰ M', '4 M', '0.4 M'],
      correctIndex: 0,
      explanation: 'pH = −log₁₀[H₃O⁺], so [H₃O⁺] = 10⁻⁴ M.',
      topicTag: 'Acids & Bases',
    },
    {
      id: 'tc_2',
      difficulty: 'foundation',
      prompt: 'Which intermolecular force is strongest between water (H₂O) molecules?',
      options: ['London dispersion', 'Hydrogen bonding', 'Ion-induced dipole', 'Metallic bonding'],
      correctIndex: 1,
      explanation: 'Oxygen bonded to hydrogen creates strong O–H···O hydrogen bonds.',
      topicTag: 'Bonding',
    },
    {
      id: 'tc_3',
      difficulty: 'intermediate',
      prompt: 'In a galvanic cell, oxidation always occurs at the:',
      options: ['Cathode', 'Anode', 'Salt bridge', 'Voltmeter'],
      correctIndex: 1,
      explanation: 'Recall "An Ox, Red Cat": oxidation at the anode, reduction at the cathode.',
      topicTag: 'Electrochemistry',
    },
    {
      id: 'tc_4',
      difficulty: 'intermediate',
      prompt: 'What is the hybridization and ideal bond angle around carbon in methane (CH₄)?',
      options: ['sp, 180°', 'sp², 120°', 'sp³, 109.5°', 'sp³d, 90°'],
      correctIndex: 2,
      explanation: 'Four bonding electron domains around carbon form tetrahedral sp³ geometry at 109.5°.',
      topicTag: 'Molecular Geometry',
    },
    {
      id: 'tc_5',
      difficulty: 'exam-ready',
      prompt: 'If the reaction quotient Q > K for a reversible reaction, which direction proceeds spontaneously?',
      options: [
        'Forward toward products',
        'Reverse toward reactants',
        'No net reaction; already at equilibrium',
        'Depends only on catalyst concentration',
      ],
      correctIndex: 1,
      explanation: 'When Q > K, product concentration exceeds equilibrium ratio, driving the reverse reaction.',
      topicTag: 'Equilibrium',
    },
    {
      id: 'tc_6',
      difficulty: 'exam-ready',
      prompt: 'Which factor is the ONLY variable that changes the numerical value of equilibrium constant K?',
      options: ['Pressure', 'Adding a catalyst', 'Temperature', 'Inert gas volume at constant V'],
      correctIndex: 2,
      explanation: 'K is strictly temperature-dependent; pressure, concentration, and catalysts shift Q or rate only.',
      topicTag: 'Thermochemistry',
    },
  ],
  biology: [
    {
      id: 'tb_1',
      difficulty: 'foundation',
      prompt: 'Which enzyme synthesizes a new RNA strand from a DNA template during transcription?',
      options: ['DNA helicase', 'RNA polymerase', 'DNA ligase', 'Reverse transcriptase'],
      correctIndex: 1,
      explanation: 'RNA polymerase binds the promoter and transcribes DNA into mRNA.',
      topicTag: 'Molecular Genetics',
    },
    {
      id: 'tb_2',
      difficulty: 'foundation',
      prompt: 'During which phase of mitosis do sister chromatids separate toward opposite poles?',
      options: ['Prophase', 'Metaphase', 'Anaphase', 'Telophase'],
      correctIndex: 2,
      explanation: 'In anaphase, spindle fibers shorten and pull sister chromatids apart.',
      topicTag: 'Cell Cycle',
    },
    {
      id: 'tb_3',
      difficulty: 'intermediate',
      prompt: 'Which organelle is responsible for modifying, sorting, and packaging proteins for secretion?',
      options: ['Golgi apparatus', 'Lysosome', 'Peroxisome', 'Smooth ER'],
      correctIndex: 0,
      explanation: 'The Golgi apparatus processes and ships proteins received from the rough ER.',
      topicTag: 'Cell Structure',
    },
    {
      id: 'tb_4',
      difficulty: 'intermediate',
      prompt: 'Where in a eukaryotic cell does glycolysis take place?',
      options: ['Mitochondrial matrix', 'Inner mitochondrial membrane', 'Cytosol', 'Nucleolus'],
      correctIndex: 2,
      explanation: 'Glycolysis occurs in the cytosol and does not require oxygen.',
      topicTag: 'Cellular Respiration',
    },
    {
      id: 'tb_5',
      difficulty: 'exam-ready',
      prompt: 'What is the role of molecular oxygen (O₂) in oxidative phosphorylation?',
      options: [
        'Donates electrons directly to NAD⁺',
        'Acts as the final electron acceptor in the electron transport chain',
        'Splits glucose into pyruvate',
        'Synthesizes RuBisCO',
      ],
      correctIndex: 1,
      explanation: 'Oxygen accepts low-energy electrons at Complex IV and combines with H⁺ to form water.',
      topicTag: 'Bioenergetics',
    },
    {
      id: 'tb_6',
      difficulty: 'exam-ready',
      prompt: 'Which enzyme relieves torsional supercoiling ahead of the replication fork during DNA synthesis?',
      options: ['DNA primase', 'Topoisomerase (gyrase)', 'DNA ligase', 'Telomerase'],
      correctIndex: 1,
      explanation: 'Topoisomerase makes transient breaks to relieve supercoiling ahead of helicase.',
      topicTag: 'DNA Replication',
    },
  ],
  'computer-science': [
    {
      id: 'tcs_1',
      difficulty: 'foundation',
      prompt: 'What is the worst-case time complexity of binary search on a sorted array of n elements?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correctIndex: 1,
      explanation: 'Each comparison halves the remaining search interval, giving O(log n).',
      topicTag: 'Algorithms',
    },
    {
      id: 'tcs_2',
      difficulty: 'foundation',
      prompt: 'Which data structure follows Last-In, First-Out (LIFO) order?',
      options: ['Queue', 'Stack', 'Min-Heap', 'Hash Table'],
      correctIndex: 1,
      explanation: 'A stack pushes and pops elements from the top (LIFO).',
      topicTag: 'Data Structures',
    },
    {
      id: 'tcs_3',
      difficulty: 'intermediate',
      prompt: 'Which HTTP status code indicates a resource was successfully created?',
      options: ['200 OK', '201 Created', '304 Not Modified', '409 Conflict'],
      correctIndex: 1,
      explanation: '201 Created confirms that a POST/PUT request created a new resource.',
      topicTag: 'Web APIs',
    },
    {
      id: 'tcs_4',
      difficulty: 'intermediate',
      prompt: 'Which graph algorithm finds shortest paths from a single source when all edge weights are non-negative?',
      options: ['Kruskal’s algorithm', 'Dijkstra’s algorithm', 'Topological sort', 'Union-Find'],
      correctIndex: 1,
      explanation: 'Dijkstra’s greedy algorithm uses a min-priority queue for non-negative weighted graphs.',
      topicTag: 'Graph Algorithms',
    },
    {
      id: 'tcs_5',
      difficulty: 'exam-ready',
      prompt: 'Why is bottom-up DP tabulation often preferred over top-down memoization in production code?',
      options: [
        'It avoids recursion stack overflow and enables rolling-array space optimization',
        'It eliminates the need for a recurrence relation',
        'It always runs in O(1) time',
        'It only works on unsorted graphs',
      ],
      correctIndex: 0,
      explanation: 'Iterative tabulation avoids deep call stacks and often compresses O(n²) space to O(n).',
      topicTag: 'Dynamic Programming',
    },
    {
      id: 'tcs_6',
      difficulty: 'exam-ready',
      prompt: 'In relational databases, what does a B-Tree index primarily accelerate?',
      options: [
        'Network TLS handshakes',
        'Range queries and equality lookups without full table scans',
        'Automatic password hashing',
        'CSS layout painting',
      ],
      correctIndex: 1,
      explanation: 'Balanced B-Tree indexes keep keys sorted for O(log n) lookups and efficient range scans.',
      topicTag: 'Databases',
    },
  ],
  'machine-learning': [
    {
      id: 'tml_1',
      difficulty: 'foundation',
      prompt: 'Which phenomenon occurs when a model achieves 99% accuracy on training data but 62% on unseen test data?',
      options: ['Underfitting (high bias)', 'Overfitting (high variance)', 'Gradient vanishing', 'Data normalization'],
      correctIndex: 1,
      explanation: 'Memorizing training noise without generalizing to validation/test data is overfitting (high variance).',
      topicTag: 'Generalization',
    },
    {
      id: 'tml_2',
      difficulty: 'foundation',
      prompt: 'Which loss function is standard for multi-class classification paired with a softmax output layer?',
      options: ['Mean Squared Error', 'Categorical Cross-Entropy', 'Hinge Loss', 'Huber Loss'],
      correctIndex: 1,
      explanation: 'Categorical cross-entropy measures KL-related divergence between predicted softmax probabilities and true labels.',
      topicTag: 'Loss Functions',
    },
    {
      id: 'tml_3',
      difficulty: 'intermediate',
      prompt: 'What happens if the learning rate α in gradient descent is set much too large?',
      options: [
        'Parameters converge monotonically in 1 step',
        'Loss oscillates or diverges instead of settling into a minimum',
        'Training data automatically balances itself',
        'Dropout is disabled',
      ],
      correctIndex: 1,
      explanation: 'Oversized steps overshoot the valley of the loss surface, causing oscillation or divergence.',
      topicTag: 'Optimization',
    },
    {
      id: 'tml_4',
      difficulty: 'intermediate',
      prompt: 'Why is feature scaling (standardization/normalization) critical before training k-NN or gradient-based linear models?',
      options: [
        'To convert labels into strings',
        'To prevent large-magnitude features from dominating distances or conditioning',
        'To delete missing rows automatically',
        'To increase dataset size',
      ],
      correctIndex: 1,
      explanation: 'Unscaled features skew Euclidean distances in k-NN and create elongated loss contours that slow gradient descent.',
      topicTag: 'Preprocessing',
    },
    {
      id: 'tml_5',
      difficulty: 'exam-ready',
      prompt: 'In Transformer self-attention, why is the dot product Q·Kᵀ scaled by 1 / √d_k before softmax?',
      options: [
        'To reduce GPU memory linearly',
        'To prevent large dot products from pushing softmax into regions with tiny gradients',
        'To enforce causal masking automatically',
        'To replace positional encodings',
      ],
      correctIndex: 1,
      explanation: 'As dimension d_k grows, dot-product variance grows by d_k; dividing by √d_k keeps softmax gradients healthy.',
      topicTag: 'Deep Learning',
    },
    {
      id: 'tml_6',
      difficulty: 'exam-ready',
      prompt: 'Which metric is preferred over raw accuracy when evaluating a binary classifier on a 99:1 imbalanced dataset?',
      options: ['Training loss only', 'Precision-Recall AUC / F1 Score', 'Number of epochs', 'Parameter count'],
      correctIndex: 1,
      explanation: 'A trivial majority-class predictor gets 99% accuracy; Precision-Recall / F1 measures minority-class performance.',
      topicTag: 'Evaluation',
    },
  ],
  history: [
    {
      id: 'th_1',
      difficulty: 'foundation',
      prompt: 'Which invention by Johannes Gutenberg around 1440 dramatically accelerated literacy across Europe?',
      options: ['Steam engine', 'Movable-type printing press', 'Magnetic compass', 'Telegraph'],
      correctIndex: 1,
      explanation: 'Gutenberg’s movable-type press made books affordable and catalyzed the Renaissance and Reformation.',
      topicTag: 'Renaissance',
    },
    {
      id: 'th_2',
      difficulty: 'foundation',
      prompt: 'The Industrial Revolution began in the late 18th century primarily in which country?',
      options: ['France', 'Great Britain', 'Germany', 'United States'],
      correctIndex: 1,
      explanation: 'Britain’s coal reserves, waterways, capital, and textile innovations sparked industrialization.',
      topicTag: 'Modern Era',
    },
    {
      id: 'th_3',
      difficulty: 'intermediate',
      prompt: 'Which 1215 English charter first established that the monarch was subject to the law?',
      options: ['Treaty of Westphalia', 'Magna Carta', 'Bill of Rights', 'Edict of Nantes'],
      correctIndex: 1,
      explanation: 'Magna Carta (1215) placed constitutional limits on royal authority.',
      topicTag: 'Governance',
    },
    {
      id: 'th_4',
      difficulty: 'intermediate',
      prompt: 'Which 1648 treaties ended the Thirty Years’ War and shaped the modern concept of state sovereignty?',
      options: ['Treaty of Versailles', 'Peace of Westphalia', 'Congress of Vienna', 'Treaty of Tordesillas'],
      correctIndex: 1,
      explanation: 'The Peace of Westphalia (1648) established territorial sovereignty principles in Europe.',
      topicTag: 'Diplomacy',
    },
    {
      id: 'th_5',
      difficulty: 'exam-ready',
      prompt: 'What economic shift characterized the Columbian Exchange of the 16th century?',
      options: [
        'Transatlantic transfer of crops, livestock, silver, and pathogens between Old and New Worlds',
        'Creation of the European Union single market',
        'Abolition of maritime trade routes',
        'Invention of container shipping',
      ],
      correctIndex: 0,
      explanation: 'Crops like potatoes/maize transformed global diets while Old World diseases devastated Indigenous populations.',
      topicTag: 'Global Exchange',
    },
    {
      id: 'th_6',
      difficulty: 'exam-ready',
      prompt: 'Which 1944 conference established the IMF and World Bank to stabilize post-WWII international finance?',
      options: ['Yalta Conference', 'Bretton Woods Conference', 'Potsdam Conference', 'Bandung Conference'],
      correctIndex: 1,
      explanation: 'Delegates at Bretton Woods (1944) created the Bretton Woods monetary system, IMF, and IBRD.',
      topicTag: '20th Century',
    },
  ],
};

export async function generateQuizMock(
  payload: GenerateQuizPayload
): Promise<ApiResponse<QuizSession>> {
  await simulateNetworkLatency(520);

  const detection = detectSubjectFromText(payload.topic, payload.subject);
  const resolvedSubject =
    detection.confidence === 'high' ? detection.subject : payload.subject;

  const subjectInfo = SUBJECT_CATALOG[resolvedSubject];
  const pool = QUESTION_TEMPLATES[resolvedSubject];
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

  const clampedCount = Math.min(payload.questionCount, ranked.length);
  const questions: QuizQuestion[] = ranked.slice(0, clampedCount).map((q, idx) => ({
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

  const quiz: QuizSession = {
    id: `quiz_${Date.now()}`,
    title: `${topicLabel} (${diffLabel})`,
    subject: resolvedSubject,
    topic: topicLabel,
    difficulty: payload.difficulty,
    estimatedMinutes: Math.max(3, Math.round(questions.length * 1.5)),
    questions,
    createdAt: 'Generated just now (Mock AI)',
  };

  return {
    success: true,
    source: 'mock',
    data: quiz,
  };
}
