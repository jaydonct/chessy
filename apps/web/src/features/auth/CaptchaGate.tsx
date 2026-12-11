import { useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/Button';

type Mode = 'signup' | 'login';

/**
 * Shown once per browser. Sign up creates this browser's profile; Log in
 * restores one that already exists elsewhere with the same name and password.
 */
export function CaptchaGate() {
  const captcha = useAuthStore((s) => s.captcha);
  const rename = useAuthStore((s) => s.rename);
  const login = useAuthStore((s) => s.login);
  const error = useAuthStore((s) => s.error);
  const [mode, setMode] = useState<Mode>('signup');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [answer, setAnswer] = useState('');

  if (!captcha) return null;

  const passOk = password.length >= 4 && password.length <= 12;
  const canSubmit = name.trim().length >= 3 && passOk && (mode === 'login' || answer !== '');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    if (mode === 'login') {
      void login(name.trim(), password);
      return;
    }
    const value = Number(answer);
    if (!Number.isFinite(value)) return;
    void rename(name.trim(), value, password);
  };

  const tab = (active: boolean) =>
    'flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-smooth ' +
    (active ? 'bg-surface-3 text-content' : 'text-content-muted hover:text-content');

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-surface/90 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-surface-2 p-6">
        <div className="mb-4 flex gap-1 rounded-lg border border-line p-1">
          <button
            type="button"
            className={tab(mode === 'signup')}
            onClick={() => setMode('signup')}
          >
            Sign up
          </button>
          <button type="button" className={tab(mode === 'login')} onClick={() => setMode('login')}>
            Log in
          </button>
        </div>
        <p className="mb-3 text-sm text-content-muted">
          {mode === 'signup'
            ? 'Create a profile for this browser. No email.'
            : 'Use the name and password you signed up with.'}
        </p>
        <form className="space-y-3" onSubmit={submit}>
          <div>
            <label htmlFor="guest-name" className="mb-1 block text-sm">
              Name
            </label>
            <input
              id="guest-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="3-20 letters or digits"
              maxLength={20}
              autoComplete="username"
              className="w-full rounded-lg bg-surface-3 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="guest-pass" className="mb-1 block text-sm">
              Password <span className="text-content-muted">(4-12 characters)</span>
            </label>
            <input
              id="guest-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              maxLength={12}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="w-full rounded-lg bg-surface-3 px-3 py-2 text-sm"
            />
          </div>
          {mode === 'signup' && (
            <div>
              <label htmlFor="captcha" className="mb-1 block text-sm">
                What is {captcha.question}?
              </label>
              <input
                id="captcha"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                inputMode="numeric"
                className="w-full rounded-lg bg-surface-3 px-3 py-2 text-sm"
              />
            </div>
          )}
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" className="w-full" disabled={!canSubmit}>
            {mode === 'login' ? 'Log in' : 'Start playing'}
          </Button>
        </form>
      </div>
    </div>
  );
}
