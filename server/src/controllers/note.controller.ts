import type { Response } from 'express';
import type { SubjectId } from '../../../shared/types';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { AppError } from '../utils/AppError';
import {
  generateAndSaveNote,
  listUserNotes,
  removeUserNote,
  updateUserNote,
} from '../services/study.service';

export async function listNotesController(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const subject = typeof req.query.subject === 'string' ? (req.query.subject as SubjectId) : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const starred = req.query.starred === 'true';

  const notes = await listUserNotes(req.authUser.id, { subject, search, starred });
  res.status(200).json({ success: true, source: 'api', data: notes });
}

export async function generateNoteController(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const note = await generateAndSaveNote(req.authUser.id, req.body);
  res.status(201).json({ success: true, source: 'api', data: note });
}

export async function updateNoteController(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const noteId = String(req.params.noteId);
  const updated = await updateUserNote(req.authUser.id, noteId, req.body);
  res.status(200).json({ success: true, source: 'api', data: updated });
}

export async function deleteNoteController(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const noteId = String(req.params.noteId);
  await removeUserNote(req.authUser.id, noteId);
  res.status(200).json({ success: true, source: 'api', data: { deleted: true, noteId } });
}

