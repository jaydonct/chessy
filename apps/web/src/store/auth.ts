import { create } from 'zustand';
import { api, type ApiUser } from '@/lib/api';

interface AuthState {
  user: ApiUser | null;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

async function submit(path: string, username: string, password: string): Promise<ApiUser> {
  return api<ApiUser>(path, { method: 'POST', body: JSON.stringify({ username, password }) });
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  loading: false,
  error: '',
  refresh: async () => {
    try {
      set({ user: await api<ApiUser>('/api/me') });
    } catch {
      set({ user: null });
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
    await api('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    set({ user: null });
  },
}));
