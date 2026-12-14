import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AuthSession, LoginPayload, SignupPayload, User } from '@shared/types';
import { authService } from '@/services/authService';
import { ApiError } from '@/services/apiClient';

interface AuthContextValue {
  user: User | null;
  session: AuthSession | null;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  loginAsDemo: () => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfile: (patch: {
    fullName?: string;
    gradeOrProgram?: string;
    targetExam?: string;
    dailyGoalMinutes?: number;
  }) => Promise<User>;
}

const SESSION_STORAGE_KEY = 'learnova_auth_session_v1';
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredSession(): { session: AuthSession; rememberMe: boolean } | null {
  try {
    const fromSession = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (fromSession) {
      return { session: JSON.parse(fromSession) as AuthSession, rememberMe: false };
    }
    const fromLocal = localStorage.getItem(SESSION_STORAGE_KEY);
    if (fromLocal) {
      return { session: JSON.parse(fromLocal) as AuthSession, rememberMe: true };
    }
    return null;
  } catch {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(SESSION_STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistSession = useCallback((nextSession: AuthSession | null, rememberMe = true) => {
    setSession(nextSession);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(SESSION_STORAGE_KEY);
    if (nextSession) {
      const serialized = JSON.stringify(nextSession);
      if (rememberMe) {
        localStorage.setItem(SESSION_STORAGE_KEY, serialized);
      } else {
        sessionStorage.setItem(SESSION_STORAGE_KEY, serialized);
      }
    }
  }, []);

  // Verify persisted JWT against /api/auth/me on mount
  useEffect(() => {
    let active = true;
    const stored = readStoredSession();

    if (!stored) {
      setIsLoading(false);
      return;
    }

    setSession(stored.session);
    authService
      .getCurrentUser()
      .then((freshUser) => {
        if (!active) return;
        persistSession(
          { ...stored.session, user: freshUser },
          stored.rememberMe
        );
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.statusCode === 401) {
          persistSession(null);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [persistSession]);

  const login = useCallback(
    async (payload: LoginPayload): Promise<void> => {
      const authSession = await authService.login(payload);
      persistSession(authSession, payload.rememberMe ?? true);
    },
    [persistSession]
  );

  const signup = useCallback(
    async (payload: SignupPayload): Promise<void> => {
      const authSession = await authService.register(payload);
      persistSession(authSession, true);
    },
    [persistSession]
  );

  const loginAsDemo = useCallback(async (): Promise<void> => {
    const authSession = await authService.loginDemo();
    persistSession(authSession, true);
  }, [persistSession]);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authService.logout();
    } catch {
      // Clear local session even if server is unreachable
    } finally {
      persistSession(null);
    }
  }, [persistSession]);

  const refreshUser = useCallback(async (): Promise<void> => {
    const stored = readStoredSession();
    if (!stored) return;
    const freshUser = await authService.getCurrentUser();
    persistSession({ ...stored.session, user: freshUser }, stored.rememberMe);
  }, [persistSession]);

  const updateProfile = useCallback(
    async (patch: {
      fullName?: string;
      gradeOrProgram?: string;
      targetExam?: string;
      dailyGoalMinutes?: number;
    }): Promise<User> => {
      const updatedUser = await authService.updateProfile(patch);
      const stored = readStoredSession();
      if (stored) {
        persistSession({ ...stored.session, user: updatedUser }, stored.rememberMe);
      }
      return updatedUser;
    },
    [persistSession]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      session,
      isAuthenticated: Boolean(session?.token),
      isDemoMode: Boolean(session?.isDemoMode),
      isLoading,
      login,
      signup,
      loginAsDemo,
      logout,
      refreshUser,
      updateProfile,
    }),
    [session, isLoading, login, signup, loginAsDemo, logout, refreshUser, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
