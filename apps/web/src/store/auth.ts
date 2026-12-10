import { create } from 'zustand';
import { api, type ApiUser } from '@/lib/api';

interface AuthState {
  /** Local player identity, created on first visit without any form. */
  user: ApiUser | null;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  rename: (username: string) => Promise<boolean>;
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const NAME_KEY = 'chessarena-name';

/** A friendly default name, e.g. "QuietRook42". */
export function randomName(): string {
  const adjectives = ['Quiet', 'Swift', 'Bold', 'Calm', 'Sharp', 'Brave', 'Clever', 'Keen'];
  const pieces = ['Rook', 'Knight', 'Bishop', 'Pawn', 'Queen', 'King'];
  const a = adjectives[Math.floor(Math.random() * adjectives.length)];
  const p = pieces[Math.floor(Math.random() * pieces.length)];
  return `${a}${p}${Math.floor(Math.random() * 90 + 10)}`;
}

/**
 * Accountless identity: the server issues a guest profile for this browser and
 * remembers it in an httpOnly cookie. No signup, no password, no email.
 */
export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  loading: false,
  error: '',
  refresh: async () => {
    if (get().user) return;
    set({ loading: true });
    try {
      set({ user: await api<ApiUser>('/api/me'), loading: false });
    } catch {
      // No cookie yet: ask the server for a guest profile.
      try {
        const name = localStorage.getItem(NAME_KEY) ?? randomName();
        localStorage.setItem(NAME_KEY, name);
        set({
          user: await api<ApiUser>('/api/guest', {
            method: 'POST',
            body: JSON.stringify({ username: name }),
          }),
          loading: false,
        });
      } catch {
        set({ user: null, loading: false });
      }
    }
  },
  rename: async (username) => {
    try {
      const user = await api<ApiUser>('/api/guest', {
        method: 'POST',
        body: JSON.stringify({ username }),
      });
      localStorage.setItem(NAME_KEY, user.username);
      set({ user });
      return true;
    } catch {
      return false;
    }
  },
  login: async (username, password) => {
    set({ loading: true, error: '' });
    try {
      set({
        user: await api<ApiUser>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username, password }),
        }),
        loading: false,
      });
      return true;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Login failed', loading: false });
      return false;
    }
  },
  register: async (username, password) => {
    set({ loading: true, error: '' });
    try {
      set({
        user: await api<ApiUser>('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ username, password }),
        }),
        loading: false,
      });
      return true;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Registration failed', loading: false });
      return false;
    }
  },
  logout: async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    set({ user: null });
  },
}));
