import { Router } from 'express';
import {
  generateQuizController,
  listQuizAttemptsController,
  sampleQuizController,
  submitQuizController,
} from '../controllers/quiz.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { generateQuizSchema, submitQuizSchema } from '../validators/schemas';

const router = Router();

router.use(requireAuth);
router.get('/sample', asyncHandler(sampleQuizController));
router.post('/generate', validateBody(generateQuizSchema), asyncHandler(generateQuizController));
router.post('/:quizId/submit', validateBody(submitQuizSchema), asyncHandler(submitQuizController));
router.get('/attempts', asyncHandler(listQuizAttemptsController));

export default router;

