import { useState } from 'react';
import { Board } from '@/features/board/Board';
import { Button } from '@/components/ui/Button';
import { usePuzzle } from '@/features/puzzles/usePuzzle';
import { usePuzzleRush } from '@/features/puzzles/usePuzzleRush';
import { pickPuzzle, PUZZLE_THEMES, usePuzzles } from '@/features/puzzles/puzzles';
import { IconClock, IconFlame } from '@/components/ui/icons';
import type { Square } from '@/lib/chess/game';

function fmt(sec: number) {
  return `${Math.floor(sec / 60)}:${(sec % 60).toString().padStart(2, '0')}`;
}

type Mode = 'normal' | 'rush' | 'streak';

export default function PuzzlesPage() {
  const puzzles = usePuzzles();
  const [mode, setMode] = useState<Mode>('normal');
  const [theme, setTheme] = useState<string | null>(null);
  const [seed, setSeed] = useState(() => Math.random());

  const puzzle = pickPuzzle(puzzles, theme ?? undefined, seed);
  const normal = usePuzzle(puzzle);
  const run = usePuzzleRush(puzzles, mode === 'rush');
  const inRun = mode !== 'normal';

  const state = inRun ? run.state : normal.state;
  const attempt = inRun ? run.attempt : normal.attempt;
  const playable = inRun ? run.phase === 'running' : state?.status === 'playing';

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-2 py-4 lg:flex-row">
      <div className="flex-1">
        <div className="mb-2 flex items-center gap-2">
          <h1 className="text-xl font-bold">Puzzles</h1>
          <div className="ml-auto flex gap-1">
            {(['normal', 'rush', 'streak'] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded px-2 py-1 text-xs capitalize ${
                  mode === m ? 'bg-accent text-white' : 'bg-surface-3'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {inRun && (
          <div className="mb-2 flex items-center gap-3 text-sm">
            {mode === 'rush' && (
              <span className="rounded bg-surface-2 px-2 py-1 font-semibold tabular-nums">
                <IconClock className="mr-1 inline h-4 w-4" />
                {fmt(run.timeLeft)}
              </span>
            )}
            <span className="rounded bg-surface-2 px-2 py-1 font-semibold tabular-nums">
              {mode === 'rush' ? `Score ${run.score}` : `Streak ${run.combo}`}
            </span>
            {run.combo > 1 && (
              <span className="rounded bg-accent/20 px-2 py-1 text-accent">
                <IconFlame className="mr-1 inline h-4 w-4" />x{run.combo}
              </span>
            )}
            <span className="ml-auto text-content-muted">
              Best {mode === 'rush' ? run.stats.bestRush : run.stats.bestStreak}
            </span>
          </div>
        )}

        {inRun && run.phase !== 'running' && (
          <div className="mb-3 rounded-xl border border-line bg-surface-2 p-4 text-center">
            {run.phase === 'idle' ? (
              <p className="text-sm text-content-muted">
                {mode === 'rush'
                  ? 'Solve as many as you can in 3 minutes. One mistake ends the run.'
                  : 'Solve as many as you can in a row. One mistake ends the streak.'}
              </p>
            ) : (
              <p className="font-semibold">
                Run over — {mode === 'rush' ? `score ${run.score}` : `streak ${run.combo}`}
              </p>
            )}
            <Button className="mt-3" onClick={run.start}>
              {run.phase === 'idle' ? 'Start' : 'Try again'}
            </Button>
          </div>
        )}

        <Board
          fen={
            state?.fen ?? puzzle?.fen ?? 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
          }
          movable={playable ? undefined : null}
          lastMove={state?.lastMove as { from: Square; to: Square } | null}
          hintMoves={state?.hint ? [state.hint as Square] : []}
          onMove={(from, to, promo) => attempt(from, to, promo)}
        />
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

        <div className="rounded-xl border border-line bg-surface-2 p-3 text-sm">
          <p className="text-content-muted">
            Puzzle rating{' '}
            <span className="ml-1 rounded bg-surface-3 px-1.5 font-semibold text-content tabular-nums">
              {Math.round(run.stats.puzzleRating)}
            </span>
          </p>
          <p className="mt-1 text-xs text-content-muted">
            Best streak <span className="text-content">{run.stats.bestStreak}</span>
          </p>
          {puzzle && !inRun && (
            <>
              <p className="mt-2 text-content-muted">
                Puzzle <span className="text-content">{puzzle.rating}</span>
              </p>
              <p className="mt-1 text-xs text-content-muted">{puzzle.themes.join(', ')}</p>
            </>
          )}
        </div>

        {!inRun && normal.state && (
          <div className="mt-3 space-y-2">
            {normal.state.status === 'solved' && (
              <p className="rounded bg-accent/20 p-2 text-sm text-accent">Solved!</p>
            )}
            {normal.state.status === 'failed' && (
              <p className="rounded bg-red-500/20 p-2 text-sm text-red-400">
                Not the move — try again.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {normal.state.status === 'failed' && <Button onClick={normal.retry}>Retry</Button>}
              {normal.state.status === 'playing' && (
                <Button variant="secondary" onClick={normal.showHint}>
                  Hint
                </Button>
              )}
              {(normal.state.status !== 'playing' || normal.state.remaining.length === 0) && (
                <Button onClick={() => setSeed(Math.random())}>Next puzzle</Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
