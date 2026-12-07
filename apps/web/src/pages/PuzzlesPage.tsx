import { useState } from 'react';
import { Board } from '@/features/board/Board';
import { Button } from '@/components/ui/Button';
import { usePuzzle } from '@/features/puzzles/usePuzzle';
import { usePuzzles, pickPuzzle, PUZZLE_THEMES } from '@/features/puzzles/puzzles';
import type { Square } from '@/lib/chess/game';

export default function PuzzlesPage() {
  const puzzles = usePuzzles();
  const [theme, setTheme] = useState<string | null>(null);
  const [seed, setSeed] = useState(() => Math.random());
  const puzzle = pickPuzzle(puzzles, theme ?? undefined, seed);
  const { state, attempt, showHint, retry } = usePuzzle(puzzle);

  const next = () => {
    setSeed(Math.random());
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-2 py-4 lg:flex-row">
      <div className="flex-1">
        <h1 className="mb-2 text-xl font-bold">Puzzles</h1>
        {state ? (
          <Board
            fen={state.fen}
            movable={state.status === 'playing' ? undefined : null}
            lastMove={state.lastMove as { from: Square; to: Square } | null}
            hintMoves={state.hint ? [state.hint as Square] : []}
            onMove={(from, to, promo) => attempt(from, to, promo)}
          />
        ) : (
          <p className="text-content-muted">Loading puzzle…</p>
        )}
      </div>
      <div className="w-full lg:w-72">
        <div className="mb-3 flex flex-wrap gap-1">
          <button
            onClick={() => setTheme(null)}
            className={`rounded px-2 py-1 text-xs ${!theme ? 'bg-accent text-white' : 'bg-surface-3'}`}
          >
            Any
          </button>
          {PUZZLE_THEMES.map((t) => (
            <button
              key={t}
              onClick={() => {
                setTheme(t);
                setSeed(Math.random());
              }}
              className={`rounded px-2 py-1 text-xs ${theme === t ? 'bg-accent text-white' : 'bg-surface-3'}`}
            >
              {t}
            </button>
          ))}
        </div>
        {puzzle && (
          <div className="rounded-xl border border-line bg-surface-2 p-3 text-sm">
            <p className="text-content-muted">
              Rating <span className="text-content">{puzzle.rating}</span>
            </p>
            <p className="mt-1 text-xs text-content-muted">{puzzle.themes.join(', ')}</p>
          </div>
        )}
        {state && (
          <div className="mt-3 space-y-2">
            {state.status === 'solved' && (
              <p className="rounded bg-accent/20 p-2 text-sm text-accent">Solved!</p>
            )}
            {state.status === 'failed' && (
              <p className="rounded bg-red-500/20 p-2 text-sm text-red-400">
                Not the move — try again.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {state.status === 'failed' && <Button onClick={retry}>Retry</Button>}
              {state.status === 'playing' && (
                <Button variant="secondary" onClick={showHint}>
                  Hint
                </Button>
              )}
              {(state.status !== 'playing' || state.remaining.length === 0) && (
                <Button onClick={next}>Next puzzle</Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
