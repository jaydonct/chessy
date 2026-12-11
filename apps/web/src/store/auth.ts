import { create } from 'zustand';
import { api, type ApiUser } from '@/lib/api';

interface AuthState {
  user: ApiUser | null;
  loading: boolean;
  error: string;
  captcha: { id: string; question: string } | null;
  refresh: () => Promise<void>;
  rename: (username: string, answer?: number, password?: string) => Promise<boolean>;
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const NAME_KEY = 'chessarena-name';

export function randomName(): string {
  const adjectives = ['Quiet', 'Swift', 'Bold', 'Calm', 'Sharp', 'Brave', 'Clever', 'Keen'];
  const pieces = ['Rook', 'Knight', 'Bishop', 'Pawn', 'Queen', 'King'];
  const a = adjectives[Math.floor(Math.random() * adjectives.length)];
  const p = pieces[Math.floor(Math.random() * pieces.length)];
  return a + p + Math.floor(Math.random() * 90 + 10);
}

async function submit(path: string, username: string, password: string): Promise<ApiUser> {
  return api<ApiUser>(path, { method: 'POST', body: JSON.stringify({ username, password }) });
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  loading: false,
  error: '',
  captcha: null,
  refresh: async () => {
    if (get().user) return;
    set({ loading: true });
    try {
      set({ user: await api<ApiUser>('/api/me'), loading: false });
      return;
    } catch {
      // No identity yet: fetch a captcha challenge for creating one.
    }
    try {
      const name = localStorage.getItem(NAME_KEY) ?? randomName();
      localStorage.setItem(NAME_KEY, name);
      const captcha = await api<{ id: string; question: string }>('/api/captcha');
      set({ loading: false, captcha });
    } catch {
      set({ user: null, loading: false });
    }
  },
  rename: async (username, answer, password) => {
    try {
      const captcha = get().captcha;
      const body: Record<string, unknown> = { username };
      if (password) body.password = password;
      if (captcha && answer !== undefined) {
        body.captchaId = captcha.id;
        body.captchaAnswer = answer;
      }
      const user = await api<ApiUser>('/api/guest', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      localStorage.setItem(NAME_KEY, user.username);
      set({ user, captcha: null, error: '' });
      return true;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Could not create profile' });
      return false;
    }
  },
  login: async (username, password) => {
    set({ loading: true, error: '' });
    try {
      set({ user: await submit('/api/auth/login', username, password), loading: false });
      return true;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Login failed', loading: false });
      return false;
    }
  },
  register: async (username, password) => {
    set({ loading: true, error: '' });
    try {
      set({ user: await submit('/api/auth/register', username, password), loading: false });
      return true;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Registration failed', loading: false });
      return false;
    }
  },
  logout: async () => {
    // Drop the cookie and the remembered name, then let the gate ask again.
    await api('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    localStorage.removeItem(NAME_KEY);
    set({ user: null, captcha: null, error: '' });
    await get().refresh();
  },
}));
