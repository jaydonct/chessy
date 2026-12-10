export const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:3001';

export interface ApiUser {
  id: string;
  username: string;
  rating: { rating: number; rd: number; vol: number };
  createdAt: string;
  friends?: string[];
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      body && typeof body === 'object' && 'error' in body
        ? String((body as { error: unknown }).error)
        : 'Request failed';
    throw new Error(message);
  }
  return body as T;
}
