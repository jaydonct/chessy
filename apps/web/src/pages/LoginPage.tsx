import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/store/auth';

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login, register, loading, error } = useAuthStore();
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok =
      mode === 'login' ? await login(username, password) : await register(username, password);
    if (ok) navigate('/play');
  };

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="mb-4 text-2xl font-bold">
        {mode === 'login' ? 'Log in' : 'Create an account'}
      </h1>
      <Card>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label htmlFor="username" className="mb-1 block text-sm">
              Username
            </label>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              minLength={3}
              className="w-full rounded-lg bg-surface-3 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={8}
              className="w-full rounded-lg bg-surface-3 px-3 py-2 text-sm"
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Sign up'}
          </Button>
        </form>
      </Card>
      <p className="mt-3 text-sm text-content-muted">
        {mode === 'login' ? (
          <>
            No account?{' '}
            <Link to="/register" className="text-accent underline">
              Sign up
            </Link>
          </>
        ) : (
          <>
            Already registered?{' '}
            <Link to="/login" className="text-accent underline">
              Log in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
