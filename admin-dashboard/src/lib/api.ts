const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem('lmq_admin_access_token');
}

export function setStoredTokens(access: string, refresh: string) {
  localStorage.setItem('lmq_admin_access_token', access);
  localStorage.setItem('lmq_admin_refresh_token', refresh);
}

export function clearStoredTokens() {
  localStorage.removeItem('lmq_admin_access_token');
  localStorage.removeItem('lmq_admin_refresh_token');
  localStorage.removeItem('lmq_admin_user');
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiEnvelope<T>> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const body = await res.json().catch(() => ({
    success: false,
    message: 'Unable to parse server response',
  }));

  if (!res.ok) {
    throw new ApiError(body.message || `Request failed (${res.status})`, res.status);
  }

  return body as ApiEnvelope<T>;
}
