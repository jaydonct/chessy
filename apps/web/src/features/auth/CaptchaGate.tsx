import { useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/Button';

/**
 * Shown once per browser, before a guest identity exists. A one-line arithmetic
 * answer is the whole captcha: enough to stop scripted floods, no third party.
 */
export function CaptchaGate() {
  const captcha = useAuthStore((s) => s.captcha);
  const rename = useAuthStore((s) => s.rename);
  const error = useAuthStore((s) => s.error);
  const [name, setName] = useState('');
  const [answer, setAnswer] = useState('');
  const [password, setPassword] = useState('');

  if (!captcha) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-surface/90 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-surface-2 p-6">
        <h2 className="text-lg font-bold text-content">Welcome</h2>
        <p className="mt-1 text-sm text-content-muted">
          Pick a name to play. No account, no email. This browser keeps your profile.
        </p>
        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const value = Number(answer);
            if (!Number.isFinite(value)) return;
            void rename(name.trim() || 'Guest', value, password.trim() || undefined);
          }}
        >
          <div>
            <label htmlFor="guest-name" className="mb-1 block text-sm">
              Name
            </label>
            <input
              id="guest-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              maxLength={20}
              className="w-full rounded-lg bg-surface-3 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="guest-pass" className="mb-1 block text-sm">
              Password <span className="text-content-muted">(optional)</span>
            </label>
            <input
              id="guest-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full rounded-lg bg-surface-3 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="captcha" className="mb-1 block text-sm">
              What is {captcha.question}?
            </label>
            <input
              id="captcha"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              inputMode="numeric"
              required
              className="w-full rounded-lg bg-surface-3 px-3 py-2 text-sm"
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" className="w-full">
            Start playing
          </Button>
        </form>
      </div>
    </div>
  );
}
