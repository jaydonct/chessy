import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, type ApiUser } from '@/lib/api';

interface GameRow {
  id: string;
  whiteName: string;
  blackName: string;
  result: string | null;
  termination: string | null;
  createdAt: string;
}

interface Profile extends ApiUser {
  games: GameRow[];
}

export default function ProfilePage() {
  const { username } = useParams();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!username) return;
    void api<Profile>(`/api/users/${encodeURIComponent(username)}`)
      .then(setProfile)
      .catch(() => setError('Profile not found (or the API server is offline).'));
  }, [username]);

  if (error) return <p className="p-8 text-content-muted">{error}</p>;
  if (!profile) return <p className="p-8 text-content-muted">Loading…</p>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold">{profile.username}</h1>
      <p className="mt-1 text-sm text-content-muted">
        Rating <span className="font-mono text-content">{profile.rating.rating}</span> · Joined{' '}
        {new Date(profile.createdAt).toLocaleDateString()}
      </p>

      <h2 className="mb-2 mt-6 font-semibold">Recent games</h2>
      {profile.games.length === 0 ? (
        <p className="text-sm text-content-muted">No games yet.</p>
      ) : (
        <ul className="divide-y divide-line text-sm">
          {profile.games.map((g) => (
            <li key={g.id} className="flex items-center justify-between py-2">
              <Link to={`/review/${g.id}`} className="hover:text-accent">
                {g.whiteName} {g.result ?? '·'} {g.blackName}
              </Link>
              <span className="text-xs text-content-muted">{g.termination}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
