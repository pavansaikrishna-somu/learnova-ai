import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import type { AuthSession, LoginPayload, SignupPayload, User } from '../../../shared/types';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { dataStore, sanitizeUser, type UserRecord } from '../repositories/dataStore';
import {
  createStarterProgressForNewUser,
  DEMO_PROGRESS_STATE,
  DEMO_STARTER_NOTES,
  DEMO_STARTER_THREADS,
} from '../data/seedDefaults';

export interface JwtPayloadData {
  sub: string;
  email: string;
  role: 'student' | 'admin';
}

export const DEMO_ACCOUNT_EMAIL = 'aarav.mehta@learnova.edu';
// Non-secret demo password strictly for the seeded demo user in local dev/preview
const DEMO_SEED_PASSWORD = 'LearnovaDemoUser#2026';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'LN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function signAccessToken(user: UserRecord): string {
  const payload: JwtPayloadData = {
    sub: user.id,
    email: user.email,
    role: user.role,
  };
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.jwtSecret, options);
}

export function verifyAccessToken(token: string): JwtPayloadData {
  try {
    return jwt.verify(token, env.jwtSecret) as JwtPayloadData;
  } catch {
    throw new AppError(401, 'Invalid or expired authentication token.', 'INVALID_TOKEN');
  }
}

export async function ensureSeededDemoStudent(): Promise<UserRecord> {
  const existing = await dataStore.findUserByEmail(DEMO_ACCOUNT_EMAIL);
  if (existing) return existing;

  const passwordHash = await bcrypt.hash(DEMO_SEED_PASSWORD, 10);
  const demoUser = await dataStore.createUser({
    fullName: 'Aarav Mehta',
    email: DEMO_ACCOUNT_EMAIL,
    passwordHash,
    role: 'student',
    gradeOrProgram: 'Grade 12 • STEM Track',
    targetExam: 'JEE & AP Honors 2027',
    avatarInitials: 'AM',
    streakDays: 14,
    xpPoints: 2840,
    dailyGoalMinutes: 90,
  });

  await dataStore.saveProgress(demoUser.id, structuredClone(DEMO_PROGRESS_STATE));

  for (const t of DEMO_STARTER_THREADS) {
    await dataStore.createThread(demoUser.id, t.title, t.subject, t.messages);
  }
  for (const n of DEMO_STARTER_NOTES) {
    await dataStore.createNote(demoUser.id, n);
  }
  for (const att of DEMO_PROGRESS_STATE.recentAttempts) {
    await dataStore.saveQuizAttempt(demoUser.id, {
      quizId: att.quizId,
      quizTitle: att.quizTitle,
      subject: att.subject,
      score: att.score,
      total: att.total,
      accuracyPercent: att.accuracyPercent,
      timeSpentSeconds: att.timeSpentSeconds,
      completedAt: att.completedAt,
    });
  }

  return demoUser;
}

export async function registerUser(payload: SignupPayload): Promise<AuthSession> {
  const normalizedEmail = payload.email.trim().toLowerCase();
  const existing = await dataStore.findUserByEmail(normalizedEmail);
  if (existing) {
    throw new AppError(409, 'An account with this email already exists.', 'EMAIL_CONFLICT');
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);
  const userRecord = await dataStore.createUser({
    fullName: payload.fullName.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'student',
    gradeOrProgram: payload.gradeOrProgram.trim(),
    targetExam: payload.targetExam?.trim() || 'Academic Excellence 2027',
    avatarInitials: getInitials(payload.fullName),
    streakDays: 1,
    xpPoints: 150,
    dailyGoalMinutes: 60,
  });

  await dataStore.saveProgress(userRecord.id, createStarterProgressForNewUser());

  const token = signAccessToken(userRecord);
  return {
    user: sanitizeUser(userRecord),
    token,
    isDemoMode: false,
  };
}

export async function loginUser(payload: LoginPayload): Promise<AuthSession> {
  const normalizedEmail = payload.email.trim().toLowerCase();
  const userRecord = await dataStore.findUserByEmail(normalizedEmail);
  if (!userRecord) {
    throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const passwordValid = await bcrypt.compare(payload.password, userRecord.passwordHash);
  if (!passwordValid) {
    throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const token = signAccessToken(userRecord);
  return {
    user: sanitizeUser(userRecord),
    token,
    isDemoMode: normalizedEmail === DEMO_ACCOUNT_EMAIL,
  };
}

export async function loginSeededDemoUser(): Promise<AuthSession> {
  const demoUser = await ensureSeededDemoStudent();
  const token = signAccessToken(demoUser);
  return {
    user: sanitizeUser(demoUser),
    token,
    isDemoMode: true,
  };
}

export async function getCurrentUserById(userId: string): Promise<User> {
  const userRecord = await dataStore.findUserById(userId);
  if (!userRecord) {
    throw new AppError(404, 'Authenticated user no longer exists.', 'USER_NOT_FOUND');
  }
  return sanitizeUser(userRecord);
}

