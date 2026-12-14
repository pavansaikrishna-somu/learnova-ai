import mongoose, { Schema, type Document } from 'mongoose';
import type {
  ActivityItem,
  StudyMilestone,
  SubjectProgress,
  WeeklyStudyPoint,
} from '../../../shared/types';

export interface ProgressProfileDocument extends Document {
  userId: string;
  overallMastery: number;
  weeklyStudyHours: number;
  averageQuizAccuracy: number;
  totalQuizzesTaken: number;
  doubtsResolved: number;
  notesGenerated: number;
  subjectProgress: SubjectProgress[];
  weeklyActivity: WeeklyStudyPoint[];
  milestones: StudyMilestone[];
  activities: ActivityItem[];
  updatedAt: Date;
}

const SubjectProgressSchema = new Schema(
  {
    subject: { type: String, required: true },
    masteryPercent: { type: Number, required: true },
    completedTopics: { type: Number, required: true },
    totalTopics: { type: Number, required: true },
    weeklyHours: { type: Number, required: true },
    trendDelta: { type: Number, required: true },
    nextRecommendedTopic: { type: String, required: true },
  },
  { _id: false }
);

const WeeklyStudyPointSchema = new Schema(
  {
    day: { type: String, required: true },
    minutesStudied: { type: Number, required: true },
    targetMinutes: { type: Number, required: true },
    quizzesCompleted: { type: Number, required: true },
  },
  { _id: false }
);

const StudyMilestoneSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    earned: { type: Boolean, required: true },
    progressPercent: { type: Number, required: true },
    badgeLabel: { type: String, required: true },
  },
  { _id: false }
);

const ActivityItemSchema = new Schema(
  {
    id: { type: String, required: true },
    type: { type: String, enum: ['doubt', 'note', 'quiz', 'milestone'], required: true },
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    subject: { type: String, required: true },
    timestampLabel: { type: String, required: true },
  },
  { _id: false }
);

const ProgressProfileSchema = new Schema<ProgressProfileDocument>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    overallMastery: { type: Number, default: 70 },
    weeklyStudyHours: { type: Number, default: 0 },
    averageQuizAccuracy: { type: Number, default: 0 },
    totalQuizzesTaken: { type: Number, default: 0 },
    doubtsResolved: { type: Number, default: 0 },
    notesGenerated: { type: Number, default: 0 },
    subjectProgress: { type: [SubjectProgressSchema], default: [] },
    weeklyActivity: { type: [WeeklyStudyPointSchema], default: [] },
    milestones: { type: [StudyMilestoneSchema], default: [] },
    activities: { type: [ActivityItemSchema], default: [] },
  },
  { timestamps: true }
);

export const ProgressProfileModel =
  mongoose.models.ProgressProfile ??
  mongoose.model<ProgressProfileDocument>('ProgressProfile', ProgressProfileSchema);
