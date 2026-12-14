import { Router } from 'express';
import {
  demoLoginController,
  loginController,
  logoutController,
  meController,
  registerController,
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { loginSchema, registerSchema } from '../validators/schemas';

const router = Router();

router.post('/register', validateBody(registerSchema), asyncHandler(registerController));
router.post('/signup', validateBody(registerSchema), asyncHandler(registerController));
router.post('/login', validateBody(loginSchema), asyncHandler(loginController));
router.post('/demo', asyncHandler(demoLoginController));
router.get('/me', requireAuth, asyncHandler(meController));
router.post('/logout', requireAuth, asyncHandler(logoutController));

export default router;

