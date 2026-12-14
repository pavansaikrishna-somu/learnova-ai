import type { AuthSession, LoginPayload, SignupPayload, User } from '@shared/types';
import { apiRequest } from './apiClient';

export const authService = {
  register(payload: SignupPayload): Promise<AuthSession> {
    return apiRequest<AuthSession>('/api/auth/register', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  login(payload: LoginPayload): Promise<AuthSession> {
    return apiRequest<AuthSession>('/api/auth/login', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  loginDemo(): Promise<AuthSession> {
    return apiRequest<AuthSession>('/api/auth/demo', {
      method: 'POST',
      auth: false,
    });
  },

  getCurrentUser(): Promise<User> {
    return apiRequest<User>('/api/auth/me', { method: 'GET' });
  },

  logout(): Promise<{ loggedOut: boolean }> {
    return apiRequest<{ loggedOut: boolean }>('/api/auth/logout', {
      method: 'POST',
    });
  },

  updateProfile(patch: {
    fullName?: string;
    gradeOrProgram?: string;
    targetExam?: string;
    dailyGoalMinutes?: number;
  }): Promise<User> {
    return apiRequest<User>('/api/users/profile', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },
};

