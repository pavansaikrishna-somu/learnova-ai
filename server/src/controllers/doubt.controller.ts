import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { AppError } from '../utils/AppError';
import {
  appendDoubtMessage,
  createDoubt,
  listUserDoubts,
  removeDoubtThread,
} from '../services/study.service';

export async function listDoubtsController(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const threads = await listUserDoubts(req.authUser.id);
  res.status(200).json({ success: true, source: 'api', data: threads });
}

export async function createDoubtController(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const result = await createDoubt(req.authUser.id, req.body);
  res.status(201).json({ success: true, source: 'api', data: result });
}

export async function appendDoubtMessageController(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const threadId = String(req.params.threadId);
  const result = await appendDoubtMessage(req.authUser.id, threadId, req.body);
  res.status(201).json({ success: true, source: 'api', data: result });
}

export async function deleteDoubtController(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const threadId = String(req.params.threadId);
  await removeDoubtThread(req.authUser.id, threadId);
  res.status(200).json({ success: true, source: 'api', data: { deleted: true, threadId } });
}

