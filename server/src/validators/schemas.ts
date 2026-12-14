import { z } from 'zod';

export const SUBJECT_IDS = [
  'mathematics',
  'physics',
  'chemistry',
  'biology',
  'computer-science',
  'machine-learning',
  'history',
] as const;

export const subjectSchema = z.enum(SUBJECT_IDS);

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(100),
  email: z.string().trim().email('Please provide a valid email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long.')
    .regex(/[A-Za-z]/, 'Password must include at least one letter.')
    .regex(/[0-9]/, 'Password must include at least one number.'),
  gradeOrProgram: z.string().trim().min(2, 'Grade or academic program is required.').max(80),
  targetExam: z.string().trim().max(80).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  rememberMe: z.boolean().optional(),
});

export const updateProfileSchema = z
  .object({
    fullName: z.string().trim().min(2).max(100).optional(),
    gradeOrProgram: z.string().trim().min(2).max(80).optional(),
    targetExam: z.string().trim().min(1).max(80).optional(),
    dailyGoalMinutes: z.number().int().min(10).max(720).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'Provide at least one profile field to update.',
  });

const attachmentSchema = z
  .object({
    name: z.string().min(1).max(200),
    sizeBytes: z.number().int().positive().max(5 * 1024 * 1024),
    previewUrl: z.string().min(1),
    mimeType: z.string().regex(/^image\//, 'Only image attachments are supported.'),
  })
  .optional();

export const createDoubtSchema = z
  .object({
    subject: subjectSchema,
    question: z.string().trim().max(4000).default(''),
    attachment: attachmentSchema,
    autoDetectSubject: z.boolean().optional(),
  })
  .refine((data) => data.question.length > 0 || Boolean(data.attachment), {
    message: 'Provide a question or attach an image snapshot.',
  });

export const appendDoubtMessageSchema = z
  .object({
    subject: subjectSchema.optional(),
    question: z.string().trim().max(4000).default(''),
    attachment: attachmentSchema,
    autoDetectSubject: z.boolean().optional(),
  })
  .refine((data) => data.question.length > 0 || Boolean(data.attachment), {
    message: 'Provide a follow-up question or attach an image.',
  });

export const generateNoteSchema = z
  .object({
    title: z.string().trim().max(160).default(''),
    subject: subjectSchema,
    format: z.enum(['structured', 'cornell', 'flashcards', 'cheat-sheet']),
    sourceText: z.string().trim().max(15000).default(''),
    focusLevel: z.enum(['concise', 'balanced', 'deep-dive']).default('balanced'),
  })
  .refine((d) => d.title.length >= 3 || d.sourceText.length >= 20, {
    message: 'Provide a note title (3+ chars) or at least 20 characters of source text.',
  });

export const updateNoteSchema = z
  .object({
    title: z.string().trim().min(2).max(160).optional(),
    isStarred: z.boolean().optional(),
    summary: z.string().trim().min(5).max(1000).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'Provide at least one note field to update.',
  });

export const generateQuizSchema = z.object({
  subject: subjectSchema,
  topic: z.string().trim().max(160).default('Core Concepts'),
  difficulty: z.enum(['foundation', 'intermediate', 'exam-ready']),
  questionCount: z.number().int().min(1).max(6),
});

export const submitQuizSchema = z.object({
  answers: z.record(z.string(), z.number().int().min(0).max(10)),
  timeSpentSeconds: z.number().int().min(1).max(14400).default(60),
});

export const logStudySchema = z.object({
  subject: subjectSchema,
  minutes: z.number().int().min(1).max(600),
});

