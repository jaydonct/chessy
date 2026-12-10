import { Link } from 'react-router-dom';
import { brand } from '@/config/brand';
import { Card } from '@/components/ui/Card';
import { Board } from '@/features/board/Board';
import { usePuzzle } from '@/features/puzzles/usePuzzle';
import { dailyPuzzle, loadPuzzleStats, usePuzzles } from '@/features/puzzles/puzzles';
import { useAuthStore } from '@/store/auth';
import type { Square } from '@/lib/chess/game';

const quickLinks = [
  { to: '/play/computer', title: 'Play vs Computer', desc: '8 levels, from beginner to master.' },
  { to: '/play/local', title: 'Pass & Play', desc: 'Two players, one device.' },
  { to: '/puzzles', title: 'Puzzles', desc: 'Tactics, Rush and Streak modes.' },
  { to: '/analysis', title: 'Analysis', desc: 'Study positions with engine lines.' },
  { to: '/learn', title: 'Learn', desc: 'Guided lessons from the basics up.' },
  { to: '/openings', title: 'Openings', desc: 'Explore opening lines move by move.' },
];

export function Landing() {
  const user = useAuthStore((s) => s.user);
  const puzzles = usePuzzles();
  const daily = dailyPuzzle(puzzles);
  const { state, attempt } = usePuzzle(daily);
  const stats = loadPuzzleStats();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <section className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-content">
          {user ? `Welcome back, ${user.username}` : brand.tagline}
        </h1>
        <p className="mt-1 text-content-muted">
          {user ? 'Ready for your next game?' : `Play free on ${brand.name}.`}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/play/online"
            className="rounded-lg bg-accent px-6 py-3 font-semibold text-white hover:bg-accent-hover"
          >
            Play online
          </Link>
          <Link
            to="/play/computer"
            className="rounded-lg bg-surface-3 px-6 py-3 font-semibold text-content hover:bg-line"
          >
            Play computer
          </Link>
          {!user && (
            <Link
              to="/register"
              className="rounded-lg border border-line px-6 py-3 font-semibold text-content hover:bg-surface-3"
            >
              Sign up free
            </Link>
          )}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <section className="grid gap-4 sm:grid-cols-2">
          {quickLinks.map((l) => (
            <Link key={l.to} to={l.to} className="block focus-visible:rounded-xl">
              <Card className="h-full transition-colors hover:border-accent">
                <h2 className="font-semibold text-content">{l.title}</h2>
                <p className="mt-1 text-sm text-content-muted">{l.desc}</p>
              </Card>
            </Link>
          ))}
        </section>

        <aside>
          <Card className="p-3">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Daily puzzle</h2>
              <Link to="/puzzles" className="text-xs text-accent hover:underline">
                More
              </Link>
            </div>
            {state ? (
              <Board
                fen={state.fen}
                movable={state.status === 'playing' ? undefined : null}
                lastMove={state.lastMove as { from: Square; to: Square } | null}
                onMove={(from, to, promo) => attempt(from, to, promo)}
              />
            ) : (
              <p className="text-sm text-content-muted">Loading…</p>
            )}
            <div className="mt-2 flex items-center justify-between text-xs text-content-muted">
              <span>
                {state?.status === 'solved'
                  ? 'Solved!'
                  : state?.status === 'failed'
                    ? 'Not quite'
                    : 'Your move'}
              </span>
              <span className="tabular-nums">Rating {Math.round(stats.puzzleRating)}</span>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
