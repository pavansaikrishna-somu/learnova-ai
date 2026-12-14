import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { AppError } from '../utils/AppError';
import {
  getProgressSummary,
  getUserActivities,
  logStudyMinutes,
} from '../services/study.service';

export async function progressSummaryController(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const summary = await getProgressSummary(req.authUser.id);
  res.status(200).json({ success: true, source: 'api', data: summary });
}

export async function progressActivitiesController(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const activities = await getUserActivities(req.authUser.id);
  res.status(200).json({ success: true, source: 'api', data: activities });
}

export async function logStudyController(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const summary = await logStudyMinutes(req.authUser.id, req.body);
  res.status(201).json({ success: true, source: 'api', data: summary });
}

