import { Link } from 'react-router-dom';
import { brand } from '@/config/brand';
import { Board } from '@/features/board/Board';
import { usePuzzle } from '@/features/puzzles/usePuzzle';
import { dailyPuzzle, loadPuzzleStats, usePuzzles } from '@/features/puzzles/puzzles';
import { useAuthStore } from '@/store/auth';
import type { Square } from '@/lib/chess/game';

const playCards = [
  {
    to: '/play/online',
    title: 'Play online',
    desc: 'Bullet, blitz and rapid against real players.',
  },
  {
    to: '/play/computer',
    title: 'Play computers',
    desc: 'Eight levels, beginner to master, plus Chess960.',
  },
  { to: '/play/local', title: 'Pass and play', desc: 'Two players, one board, any time control.' },
];

const studyCards = [
  { to: '/puzzles', title: 'Puzzles', desc: 'Rush, streak and a fresh daily puzzle.' },
  { to: '/analysis', title: 'Game review', desc: 'Every move explained, with engine lines.' },
  { to: '/openings', title: 'Openings', desc: 'Step through lines, then practise them.' },
];

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent">{kicker}</p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-content">{title}</h2>
    </div>
  );
}

const cardCls =
  'rounded-2xl border border-line bg-surface-2 p-5 transition-smooth hover-lift hover:border-accent/60 hover:bg-surface-3';

export function Landing() {
  const user = useAuthStore((s) => s.user);
  const puzzles = usePuzzles();
  const daily = dailyPuzzle(puzzles);
  const { state, attempt } = usePuzzle(daily);
  const stats = loadPuzzleStats();

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16">
      <section className="py-12 text-center sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">{brand.name}</p>
        <h1 className="mx-auto mt-3 max-w-2xl text-4xl font-extrabold tracking-tight text-content sm:text-5xl">
          Play chess.
          <span className="block text-content-muted">Understand every game.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-content-muted">
          {user
            ? 'Welcome back. Ready for your next game?'
            : 'Play free, get a clear review after every game, and sharpen your tactics along the way.'}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/play"
            className="rounded-xl bg-accent px-7 py-3.5 font-semibold text-white transition-smooth hover-lift hover:bg-accent-hover"
          >
            Play now
          </Link>
          <Link
            to="/puzzles"
            className="rounded-xl border border-line bg-surface-2 px-7 py-3.5 font-semibold text-content transition-smooth hover-lift hover:bg-surface-3"
          >
            Try a puzzle
          </Link>
        </div>
      </section>
      <section className="mb-14">
        <SectionTitle kicker="Play" title="Play what you like" />
        <div className="grid gap-3 sm:grid-cols-3">
          {playCards.map((l) => (
            <Link key={l.to} to={l.to} className={cardCls}>
              <h3 className="font-semibold text-content">{l.title}</h3>
              <p className="mt-1 text-sm text-content-muted">{l.desc}</p>
              <span className="mt-3 inline-block text-sm font-medium text-accent">Open</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mb-14">
        <SectionTitle kicker="Study" title="Learn, review, improve" />
        <div className="grid gap-3 sm:grid-cols-3">
          {studyCards.map((l) => (
            <Link key={l.to} to={l.to} className={cardCls}>
              <h3 className="font-semibold text-content">{l.title}</h3>
              <p className="mt-1 text-sm text-content-muted">{l.desc}</p>
              <span className="mt-3 inline-block text-sm font-medium text-accent">Open</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid items-start gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <SectionTitle kicker="Daily puzzle" title="One position. One solution." />
          <p className="max-w-md text-content-muted">
            A fresh puzzle every day, for everyone. Solve it here, or open the puzzle trainer for
            Rush and Streak.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm text-content-muted">
            <span className="rounded-lg bg-surface-3 px-3 py-1.5">
              Rating {Math.round(stats.puzzleRating)}
            </span>
            <span className="rounded-lg bg-surface-3 px-3 py-1.5">
              Best streak {stats.bestStreak}
            </span>
            <span className="rounded-lg bg-surface-3 px-3 py-1.5">Best rush {stats.bestRush}</span>
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-surface-2 p-3">
          {state ? (
            <Board
              fen={state.fen}
              movable={state.status === 'playing' ? undefined : null}
              lastMove={state.lastMove as { from: Square; to: Square } | null}
              onMove={(from, to, promo) => attempt(from, to, promo)}
            />
          ) : (
            <p className="text-sm text-content-muted">Loading...</p>
          )}
        </div>
      </section>
    </div>
  );
}
