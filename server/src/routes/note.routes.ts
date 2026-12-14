import { Router } from 'express';
import {
  deleteNoteController,
  generateNoteController,
  listNotesController,
  updateNoteController,
} from '../controllers/note.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { generateNoteSchema, updateNoteSchema } from '../validators/schemas';

const router = Router();

router.use(requireAuth);
router.get('/', asyncHandler(listNotesController));
router.post('/generate', validateBody(generateNoteSchema), asyncHandler(generateNoteController));
router.patch('/:noteId', validateBody(updateNoteSchema), asyncHandler(updateNoteController));
router.delete('/:noteId', asyncHandler(deleteNoteController));

export default router;

