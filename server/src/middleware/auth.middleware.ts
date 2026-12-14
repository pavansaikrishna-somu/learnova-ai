import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';
import { verifyAccessToken } from '../services/auth.service';
import { dataStore } from '../repositories/dataStore';

export interface AuthenticatedRequest extends Request {
  authUser?: {
    id: string;
    email: string;
    role: 'student' | 'admin';
  };
}

export async function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'Authentication token is required.', 'UNAUTHORIZED');
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new AppError(401, 'Authentication token is required.', 'UNAUTHORIZED');
    }

    const decoded = verifyAccessToken(token);
    const user = await dataStore.findUserById(decoded.sub);
    if (!user) {
      throw new AppError(401, 'User account is no longer active.', 'UNAUTHORIZED');
    }

    req.authUser = {
      id: user.id,
      email: user.email,
      role: user.role,
    };
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRole(...roles: ('student' | 'admin')[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
      return;
    }
    if (!roles.includes(req.authUser.role)) {
      next(new AppError(403, 'Insufficient permissions for this resource.', 'FORBIDDEN'));
      return;
    }
    next();
  };
}

