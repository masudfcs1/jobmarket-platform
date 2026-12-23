export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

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

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('lmq_access_token');
}

export function setTokens(access: string, refresh: string) {
  localStorage.setItem('lmq_access_token', access);
  localStorage.setItem('lmq_refresh_token', refresh);
}

export function clearTokens() {
  localStorage.removeItem('lmq_access_token');
  localStorage.removeItem('lmq_refresh_token');
  localStorage.removeItem('lmq_user');
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiEnvelope<T>> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  const body = await res.json().catch(() => ({
    success: false,
    message: 'Unable to parse API response',
  }));

  if (!res.ok) {
    throw new Error(body.message || `API error (${res.status})`);
  }

  return body as ApiEnvelope<T>;
}
