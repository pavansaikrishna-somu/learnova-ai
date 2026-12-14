import mongoose, { Schema, type Document } from 'mongoose';

export interface UserDocument extends Document {
  fullName: string;
  email: string;
  passwordHash: string;
  role: 'student' | 'admin';
  gradeOrProgram: string;
  targetExam: string;
  avatarInitials: string;
  streakDays: number;
  xpPoints: number;
  dailyGoalMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<UserDocument>(
  {
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    gradeOrProgram: { type: String, required: true, trim: true },
    targetExam: { type: String, default: 'Academic Excellence 2027', trim: true },
    avatarInitials: { type: String, required: true },
    streakDays: { type: Number, default: 1, min: 0 },
    xpPoints: { type: Number, default: 150, min: 0 },
    dailyGoalMinutes: { type: Number, default: 60, min: 10, max: 720 },
  },
  { timestamps: true }
);

export const UserModel =
  mongoose.models.User ?? mongoose.model<UserDocument>('User', UserSchema);

