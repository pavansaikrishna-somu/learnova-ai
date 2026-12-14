import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import {
  getCurrentUserById,
  loginSeededDemoUser,
  loginUser,
  registerUser,
} from '../services/auth.service';
import { AppError } from '../utils/AppError';

export async function registerController(req: AuthenticatedRequest, res: Response): Promise<void> {
  const session = await registerUser(req.body);
  res.status(201).json({ success: true, source: 'api', data: session });
}

export async function loginController(req: AuthenticatedRequest, res: Response): Promise<void> {
  const session = await loginUser(req.body);
  res.status(200).json({ success: true, source: 'api', data: session });
}

export async function demoLoginController(_req: AuthenticatedRequest, res: Response): Promise<void> {
  const session = await loginSeededDemoUser();
  res.status(200).json({ success: true, source: 'api', data: session });
}

export async function meController(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.authUser) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const user = await getCurrentUserById(req.authUser.id);
  res.status(200).json({ success: true, source: 'api', data: user });
}

export async function logoutController(_req: AuthenticatedRequest, res: Response): Promise<void> {
  // Stateless JWT logout; clients clear token storage upon 200 response
  res.status(200).json({
    success: true,
    source: 'api',
    data: { loggedOut: true },
    message: 'Signed out successfully.',
  });
}

