import type { NextFunction, RequestHandler, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';

export function asyncHandler(
  fn: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req as AuthenticatedRequest, res, next)).catch(next);
  };
}

