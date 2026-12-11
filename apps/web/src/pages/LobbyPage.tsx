import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { io, type Socket } from 'socket.io-client';
import { API_BASE } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/store/auth';

const PRESETS = [
  { label: '1+0', minutes: 1, increment: 0 },
  { label: '3+2', minutes: 3, increment: 2 },
  { label: '5+0', minutes: 5, increment: 0 },
  { label: '10+0', minutes: 10, increment: 0 },
];

export default function LobbyPage() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [preset, setPreset] = useState(PRESETS[2]);
  const [customMinutes, setCustomMinutes] = useState('');
  const [customIncrement, setCustomIncrement] = useState('');
  const [queued, setQueued] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user, refresh } = useAuthStore();
  const socketRef = useRef<Socket | null>(null);

  // A typed time control wins over the preset buttons.
  const minutes = customMinutes ? Number(customMinutes) : preset.minutes;
  const increment =
    customMinutes || customIncrement ? Number(customIncrement || 0) : preset.increment;
  const valid =
    Number.isFinite(minutes) &&
    minutes >= 1 &&
    minutes <= 180 &&
    increment >= 0 &&
    increment <= 180;

  useEffect(() => {
    void refresh();
    const s = io(API_BASE, { withCredentials: true, transports: ['websocket', 'polling'] });
    socketRef.current = s;
    setSocket(s);
    s.on('game:start', ({ id }: { id: string }) => navigate(`/play/online/${id}`));
    s.on('game:created', ({ id }: { id: string }) => navigate(`/play/online/${id}`));
    s.on('connect_error', () => setError('Cannot reach the game server. Is it running?'));
    return () => {
      s.disconnect();
    };
  }, [navigate, refresh]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">Play Online</h1>
      {!user && (
        <Card className="mb-4">
          <p className="text-sm">
            You are playing as a guest.{' '}
            <Link to="/login" className="text-accent underline">
              Log in
            </Link>{' '}
            to play rated games.
          </p>
        </Card>
      )}
      {error && <p className="mb-3 text-sm text-red-400">{error}</p>}

      <Card>
        <p className="mb-2 text-sm font-medium">Time control</p>
        <div className="mb-4 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p.label}
              variant={preset.label === p.label ? 'primary' : 'secondary'}
              onClick={() => {
                setPreset(p);
                setCustomMinutes('');
                setCustomIncrement('');
              }}
            >
              {p.label}
            </Button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-2 border-t border-line pt-3">
          <label className="text-xs text-content-muted">
            Minutes
            <input
              value={customMinutes}
              onChange={(e) => setCustomMinutes(e.target.value.replace(/\D/g, '').slice(0, 3))}
              placeholder={String(preset.minutes)}
              inputMode="numeric"
              className="mt-1 block w-20 rounded-lg bg-surface-3 px-2 py-1 text-sm text-content"
            />
          </label>
          <label className="text-xs text-content-muted">
            Increment (s)
            <input
              value={customIncrement}
              onChange={(e) => setCustomIncrement(e.target.value.replace(/\D/g, '').slice(0, 3))}
              placeholder={String(preset.increment)}
              inputMode="numeric"
              className="mt-1 block w-20 rounded-lg bg-surface-3 px-2 py-1 text-sm text-content"
            />
          </label>
          <span className="text-sm font-semibold tabular-nums text-content">
            {valid ? minutes + '+' + increment : '1-180 minutes'}
          </span>
        </div>{' '}
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={!socket || queued || !valid}
            onClick={() => {
              setQueued(true);
              socket?.emit('queue:join', { minutes, increment });
            }}
          >
            {queued ? 'Searching for an opponent…' : 'Quick pair'}
          </Button>
          <Button
            variant="secondary"
            disabled={!socket || !valid}
            onClick={() => socket?.emit('game:create', { minutes, increment })}
          >
            Create a challenge link
          </Button>
          {queued && (
            <Button
              variant="ghost"
              onClick={() => {
                socket?.emit('queue:leave');
                setQueued(false);
              }}
            >
              Cancel
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
