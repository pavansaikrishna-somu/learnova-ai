import { Router } from 'express';
import {
  getProfileController,
  updateProfileController,
} from '../controllers/user.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { updateProfileSchema } from '../validators/schemas';

const router = Router();

router.use(requireAuth);
router.get('/profile', asyncHandler(getProfileController));
router.patch('/profile', validateBody(updateProfileSchema), asyncHandler(updateProfileController));

export default router;

