import { Router } from 'express';
import {
  appendDoubtMessageController,
  createDoubtController,
  deleteDoubtController,
  listDoubtsController,
} from '../controllers/doubt.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import {
  appendDoubtMessageSchema,
  createDoubtSchema,
} from '../validators/schemas';

const router = Router();

router.use(requireAuth);
router.get('/', asyncHandler(listDoubtsController));
router.post('/', validateBody(createDoubtSchema), asyncHandler(createDoubtController));
router.post(
  '/:threadId/messages',
  validateBody(appendDoubtMessageSchema),
  asyncHandler(appendDoubtMessageController)
);
router.delete('/:threadId', asyncHandler(deleteDoubtController));

export default router;

