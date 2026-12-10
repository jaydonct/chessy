import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Chess } from 'chess.js';
import { Board } from '@/features/board/Board';
import { Button } from '@/components/ui/Button';
import { ImportBox } from '@/features/play/ImportBox';
import { useReview } from '@/features/review/useReview';
import { CLASS_LABELS, type MoveClass } from '@/lib/review/classify';
import { EvalGraph } from '@/features/review/EvalGraph';
import { api } from '@/lib/api';

export const CLASS_COLOR: Record<MoveClass, string> = {
  brilliant: 'text-cyan-400',
  great: 'text-blue-400',
  best: 'text-green-400',
  excellent: 'text-emerald-400',
  good: 'text-lime-500',
  book: 'text-amber-600',
  inaccuracy: 'text-yellow-400',
  mistake: 'text-orange-400',
  miss: 'text-red-400',
  blunder: 'text-red-500',
};

export default function ReviewPage() {
  const { id } = useParams();
  const [pgn, setPgn] = useState('');
  const [ply, setPly] = useState<number | null>(null);
  const { run, progress, running, review } = useReview();
  const [error, setError] = useState('');

  // /review/:id pulls the saved PGN for a finished online game.
  useEffect(() => {
    if (!id) return;
    void api<{ pgn?: string }>(`/api/games/${id}`)
      .then((g) => g.pgn && setPgn(g.pgn))
      .catch(() => setError('That game could not be loaded.'));
  }, [id]);

  const start = () => {
    try {
      new Chess().loadPgn(pgn);
    } catch {
      setError('That PGN could not be read.');
      return;
    }
    setError('');
    setPly(null);
    void run(pgn, 12);
  };

  const shownFen = review
    ? ply === null
      ? (review.fens[0] ?? null)
      : (review.moves[ply]?.fenAfter ?? review.fens[0])
    : null;
  const graphPoints = review
    ? [{ ply: 0, cp: 0 }, ...review.moves.map((m) => ({ ply: m.index + 1, cp: m.cpAfter }))]
    : [];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 px-2 py-4 lg:flex-row">
      <div className="flex-1">
        <h1 className="mb-2 text-xl font-bold">Game review</h1>
        <div className="mb-3">
          <ImportBox
            onLoad={(fen) => {
              setPgn(`[FEN "${fen}"] ${new Chess(fen).history().join(' ')}`);
            }}
          />
        </div>
        <label className="mb-1 block text-sm font-medium" htmlFor="review-pgn">
          PGN
        </label>
        <textarea
          id="review-pgn"
          value={pgn}
          onChange={(e) => setPgn(e.target.value)}
          placeholder="Paste a game PGN…"
          className="h-28 w-full resize-none rounded bg-surface-3 p-2 font-mono text-xs"
        />
        <div className="mt-2 flex items-center gap-2">
          <Button onClick={start} disabled={running || !pgn.trim()}>
            {running ? `Analysing… ${progress}%` : 'Review game'}
          </Button>
          {error && <span className="text-xs text-red-400">{error}</span>}
        </div>
        {shownFen && (
          <div className="mt-4 max-w-md">
            <Board fen={shownFen} movable={null} />
          </div>
        )}
      </div>

      <div className="w-full lg:w-80">
        {review ? (
          <>
            <div className="mb-3 grid grid-cols-2 gap-2 text-center">
              <div className="rounded bg-surface-2 p-2">
                <p className="text-xs text-content-muted">White accuracy</p>
                <p className="text-xl font-bold">{review.whiteAccuracy.toFixed(1)}%</p>
              </div>
              <div className="rounded bg-surface-2 p-2">
                <p className="text-xs text-content-muted">Black accuracy</p>
                <p className="text-xl font-bold">{review.blackAccuracy.toFixed(1)}%</p>
              </div>
            </div>
            <EvalGraph points={graphPoints} current={ply} onSelect={setPly} />
            <div className="scrollbar-thin mt-3 max-h-80 overflow-y-auto text-sm">
              {review.moves.map((m) => (
                <button
                  key={m.index}
                  onClick={() => setPly(m.index)}
                  className={`flex w-full items-center justify-between rounded px-2 py-1 text-left ${
                    ply === m.index ? 'bg-accent/25' : 'hover:bg-surface-3'
                  }`}
                >
                  <span className="font-mono">
                    {Math.floor(m.index / 2) + 1}
                    {m.color === 'w' ? '.' : '…'} {m.san}
                  </span>
                  <span className={`text-xs ${CLASS_COLOR[m.cls]}`}>{CLASS_LABELS[m.cls]}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <p className="text-sm text-content-muted">
            Load a game and review it — each move is graded by centipawn loss.
          </p>
        )}
      </div>
    </div>
  );
}
