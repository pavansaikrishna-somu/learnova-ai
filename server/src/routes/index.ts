import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import doubtRoutes from './doubt.routes';
import noteRoutes from './note.routes';
import quizRoutes from './quiz.routes';
import progressRoutes from './progress.routes';
import { isMongoConnected } from '../config/database';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'learnova-api',
    database: isMongoConnected() ? 'mongodb' : 'memory',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/doubts', doubtRoutes);
router.use('/notes', noteRoutes);
router.use('/quizzes', quizRoutes);
router.use('/progress', progressRoutes);

export default router;

