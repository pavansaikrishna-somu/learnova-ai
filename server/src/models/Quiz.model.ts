import mongoose, { Schema, type Document } from 'mongoose';
import type { QuizDifficulty, QuizQuestion, SubjectId } from '../../../shared/types';

export interface QuizDocument extends Document {
  userId: string;
  title: string;
  subject: SubjectId;
  topic: string;
  difficulty: QuizDifficulty;
  estimatedMinutes: number;
  questions: QuizQuestion[];
  createdAtLabel: string;
  createdAt: Date;
  updatedAt: Date;
}

const QuizQuestionSchema = new Schema(
  {
    id: { type: String, required: true },
    prompt: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true },
    explanation: { type: String, required: true },
    topicTag: { type: String, required: true },
  },
  { _id: false }
);

const QuizSchema = new Schema<QuizDocument>(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ['foundation', 'intermediate', 'exam-ready'],
      required: true,
    },
    estimatedMinutes: { type: Number, required: true },
    questions: { type: [QuizQuestionSchema], default: [] },
    createdAtLabel: { type: String, default: 'Just now' },
  },
  { timestamps: true }
);

export const QuizModel =
  mongoose.models.Quiz ?? mongoose.model<QuizDocument>('Quiz', QuizSchema);

