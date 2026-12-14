import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { AppError } from '../utils/AppError';
import {
  createUserQuiz,
  getSampleQuiz,
  listUserQuizAttempts,
  submitUserQuiz,
} from '../services/study.service';

export async function sampleQuizController(_req: AuthenticatedRequest, res: Response): Promise<void> {
  const quiz = await getSampleQuiz();
  res.status(200).json({ success: true, source: 'api', data: quiz });
}

export async function generateQuizController(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const quiz = await createUserQuiz(req.authUser.id, req.body);
  res.status(201).json({ success: true, source: 'api', data: quiz });
}

export async function submitQuizController(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const quizId = String(req.params.quizId);
  const result = await submitUserQuiz(req.authUser.id, quizId, req.body);
  res.status(201).json({ success: true, source: 'api', data: result });
}

export async function listQuizAttemptsController(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const attempts = await listUserQuizAttempts(req.authUser.id);
  res.status(200).json({ success: true, source: 'api', data: attempts });
}

