import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { AppError } from '../utils/AppError';
import { getUserProfile, updateUserProfile } from '../services/study.service';

export async function getProfileController(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const profile = await getUserProfile(req.authUser.id);
  res.status(200).json({ success: true, source: 'api', data: profile });
}

export async function updateProfileController(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const updated = await updateUserProfile(req.authUser.id, req.body);
  res.status(200).json({ success: true, source: 'api', data: updated });
}

