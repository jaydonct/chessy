import { useCallback, useEffect, useState } from 'react';
import { Board } from '@/features/board/Board';
import { Button } from '@/components/ui/Button';
import type { Color, Square } from '@/lib/chess/game';
import type { GameApi } from './useGame';
import { MoveList } from './MoveList';
import { Clock } from './Clock';
import { CapturedPieces } from './CapturedPieces';
import { PgnPanel } from './PgnPanel';

export interface GameViewProps {
  game: GameApi;
  topName: string;
  bottomName: string;
  onNewGame?: () => void;
  extraControls?: React.ReactNode;
  arrows?: { from: Square; to: Square; color?: string }[];
  /** Limits moving to one side only (e.g. the human's color). */
  movableColor?: Color | 'both';
}

export function GameView({
  game,
  topName,
  bottomName,
  onNewGame,
  extraControls,
  arrows = [],
  movableColor = 'both',
}: GameViewProps) {
  const { state, result, termination, orientation, times, makeMove, resign, draw, flip } = game;
  const [viewIndex, setViewIndex] = useState<number | null>(null);
  const [confirmResign, setConfirmResign] = useState(false);

  const topColor: Color = orientation === 'w' ? 'b' : 'w';
  const bottomColor: Color = orientation;

  const viewingHistory = viewIndex !== null;
  const viewFen = viewingHistory ? (state.history[viewIndex]?.fen ?? state.fen) : state.fen;

  const goTo = useCallback(
    (index: number | null) =>
      setViewIndex(index === null || index >= state.history.length ? null : Math.max(0, index)),
    [state.history.length],
  );
  const viewLast = viewingHistory ? (state.history[viewIndex] ?? null) : null;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      const last = state.history.length - 1;
      const at = viewIndex ?? last;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        goTo(at - 1);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        goTo(at + 1);
      } else if (e.key === 'Home') {
        goTo(0);
      } else if (e.key === 'End') {
        goTo(null);
      } else if (e.key.toLowerCase() === 'f') {
        flip();
      } else if (e.key === 'Escape') {
        setConfirmResign(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewIndex, state.history.length, goTo, flip]);

  const shownLastMove = viewingHistory
    ? viewLast
      ? { from: viewLast.from, to: viewLast.to }
      : null
    : state.lastMove;
  const shownCheck = viewingHistory ? null : state.checkSquare;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-2 py-4 sm:flex-row">
      <div className="flex flex-1 flex-col gap-2">
        <div>
          <Clock
            color={topColor}
            ms={times[topColor]}
            active={!result && state.turn === topColor}
            label={topName}
          />
          <CapturedPieces history={state.history} by={topColor} />
        </div>
        <Board
          fen={viewFen}
          orientation={orientation}
          movable={
            result || viewingHistory
              ? null
              : movableColor === 'both'
                ? state.turn
                : state.turn === movableColor
                  ? state.turn
                  : null
          }
          onMove={(from, to, promo) => makeMove(from, to, promo)}
          lastMove={shownLastMove}
          checkSquare={shownCheck}
          arrows={arrows}
        />
        <div>
          <Clock
            color={bottomColor}
            ms={times[bottomColor]}
            active={!result && state.turn === bottomColor}
            label={bottomName}
          />
          <CapturedPieces history={state.history} by={bottomColor} />
        </div>
      </div>

      <div className="flex w-full flex-col gap-3 sm:w-72">
        <MoveList
          history={state.history}
          current={viewIndex ?? state.history.length - 1}
          onSelect={goTo}
        />
        {viewingHistory && <Button onClick={() => goTo(null)}>Back to live</Button>}
        {result ? (
          <div className="rounded-xl border border-line bg-surface-2 p-4 text-center">
            <p className="text-lg font-bold">
              {result === '1/2-1/2' ? 'Draw' : result === '1-0' ? 'White wins' : 'Black wins'}
            </p>
            <p className="text-sm text-content-muted">{termination}</p>
            {onNewGame && (
              <Button className="mt-3 w-full" onClick={onNewGame}>
                New game
              </Button>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={flip}>
              Flip
            </Button>
            {!viewingHistory && (
              <>
                <Button
                  variant="danger"
                  onClick={() => {
                    if (confirmResign) resign(bottomColor === 'w' ? 'w' : 'b');
                    else setConfirmResign(true);
                  }}
                >
                  {confirmResign ? 'Confirm resign?' : 'Resign'}
                </Button>
                <Button variant="secondary" onClick={draw}>
                  Offer draw
                </Button>
              </>
            )}
            {extraControls}
          </div>
        )}
        <PgnPanel pgn={game.exportPgn()} fen={state.fen} />
      </div>
    </div>
  );
}
