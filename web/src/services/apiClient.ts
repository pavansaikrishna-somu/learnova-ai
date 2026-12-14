export const API_CONFIG = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, ''),
  platform: 'web' as const,
};

const SESSION_STORAGE_KEY = 'learnova_auth_session_v1';

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(statusCode: number, message: string, code = 'API_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function getStoredToken(): string | null {
  try {
    const raw =
      sessionStorage.getItem(SESSION_STORAGE_KEY) ??
      localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { token?: string };
    return parsed.token ?? null;
  } catch {
    return null;
  }
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  source?: 'api' | 'mock';
  message?: string;
  error?: {
    code?: string;
    message?: string;
  };
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const { auth = true, headers, ...rest } = options;
  const url = `${API_CONFIG.baseUrl}${path}`;
  const reqHeaders = new Headers(headers);

  if (!reqHeaders.has('Content-Type') && rest.body) {
    reqHeaders.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      reqHeaders.set('Authorization', `Bearer ${token}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(url, { ...rest, headers: reqHeaders });
  } catch {
    throw new ApiError(
      0,
      'Unable to reach the Learnova backend server. Ensure the Express API is running on port 5000.',
      'NETWORK_ERROR'
    );
  }

  let body: ApiEnvelope<T> | null = null;
  try {
    body = (await response.json()) as ApiEnvelope<T>;
  } catch {
    body = null;
  }

  if (!response.ok || !body?.success) {
    const message =
      body?.error?.message ??
      body?.message ??
      `Request failed with status ${response.status}`;
    const code = body?.error?.code ?? 'HTTP_ERROR';
    throw new ApiError(response.status, message, code);
  }

  return body.data;
}
