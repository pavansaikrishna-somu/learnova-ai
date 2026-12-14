import { Router } from 'express';
import {
  logStudyController,
  progressActivitiesController,
  progressSummaryController,
} from '../controllers/progress.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { logStudySchema } from '../validators/schemas';

const router = Router();

router.use(requireAuth);
router.get('/summary', asyncHandler(progressSummaryController));
router.get('/activities', asyncHandler(progressActivitiesController));
router.post('/study-log', validateBody(logStudySchema), asyncHandler(logStudyController));

export default router;

