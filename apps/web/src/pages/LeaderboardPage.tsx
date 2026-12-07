import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';

interface Row {
  rank: number;
  username: string;
  rating: { rating: number };
}

export default function LeaderboardPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    void api<Row[]>('/api/leaderboard')
      .then(setRows)
      .catch(() => setError('Leaderboard needs the API server running.'));
  }, []);

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">Leaderboard</h1>
      {error ? (
        <p className="text-sm text-content-muted">{error}</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-content-muted">No rated players yet.</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-content-muted">
              <th className="py-1">#</th>
              <th>Player</th>
              <th className="text-right">Rating</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.username} className="border-t border-line">
                <td className="py-2">{r.rank}</td>
                <td>
                  <Link to={`/profile/${r.username}`} className="hover:text-accent">
                    {r.username}
                  </Link>
                </td>
                <td className="text-right font-mono">{r.rating.rating}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
