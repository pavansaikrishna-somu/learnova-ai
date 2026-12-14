import mongoose, { Schema, type Document } from 'mongoose';
import type { SubjectId } from '../../../shared/types';

export interface QuizAttemptDocument extends Document {
  userId: string;
  quizId: string;
  quizTitle: string;
  subject: SubjectId;
  score: number;
  total: number;
  accuracyPercent: number;
  timeSpentSeconds: number;
  completedAtLabel: string;
  createdAt: Date;
}

const QuizAttemptSchema = new Schema<QuizAttemptDocument>(
  {
    userId: { type: String, required: true, index: true },
    quizId: { type: String, required: true },
    quizTitle: { type: String, required: true },
    subject: { type: String, required: true },
    score: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 1 },
    accuracyPercent: { type: Number, required: true, min: 0, max: 100 },
    timeSpentSeconds: { type: Number, required: true, min: 1 },
    completedAtLabel: { type: String, default: 'Just now' },
  },
  { timestamps: true }
);

export const QuizAttemptModel =
  mongoose.models.QuizAttempt ??
  mongoose.model<QuizAttemptDocument>('QuizAttempt', QuizAttemptSchema);

