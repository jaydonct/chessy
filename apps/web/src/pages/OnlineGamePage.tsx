import { useParams, Link } from 'react-router-dom';
import { useMemo } from 'react';
import { Chess } from 'chess.js';
import { Board } from '@/features/board/Board';
import { Button } from '@/components/ui/Button';
import { CapturedPieces } from '@/features/play/CapturedPieces';
import { MoveList } from '@/features/play/MoveList';
import { Clock } from '@/features/play/Clock';
import type { HistoryEntry } from '@/lib/chess/game';
import { useOnlineGame } from '@/features/online/useOnlineGame';
import { GameChat } from '@/features/online/GameChat';
import { useAuthStore } from '@/store/auth';
import type { Square } from '@/lib/chess/game';

export default function OnlineGamePage() {
  const { id } = useParams();
  const online = useOnlineGame(id ?? null);
  const { state } = online;
  const me = useAuthStore((s) => s.user?.username ?? '');

  const history = useMemo(() => {
    try {
      return new Chess(state?.pgn || undefined).history({ verbose: true }).map((m) => ({
        san: m.san,
        uci: `${m.from}${m.to}${m.promotion ?? ''}`,
        from: m.from,
        to: m.to,
        piece: m.piece,
        color: m.color,
        captured: m.captured,
        promotion: m.promotion,
        fen: m.after,
      })) as HistoryEntry[];
    } catch {
      return [] as HistoryEntry[];
    }
  }, [state?.pgn]);

  if (!state) {
    return <p className="p-8 text-content-muted">Connecting to game…</p>;
  }

  if (!state.started) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="mb-2 text-xl font-bold">Waiting for your opponent</h1>
        <p className="mb-4 text-sm text-content-muted">Share this link:</p>
        <code className="block break-all rounded bg-surface-3 p-3 text-xs">
          {window.location.href}
        </code>
      </div>
    );
  }

  const myColor = state.myColor ?? 'w';
  const topName = myColor === 'w' ? state.blackName : state.whiteName;
  const bottomName = myColor === 'w' ? state.whiteName : state.blackName;
  const topColor = myColor === 'w' ? 'b' : 'w';
  const topRating = (topColor === 'w' ? state.whiteRating : state.blackRating) ?? undefined;
  const bottomRating = (myColor === 'w' ? state.whiteRating : state.blackRating) ?? undefined;
  const turn = state.fen.includes(' b ') ? 'b' : 'w';

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-2 py-4 sm:flex-row">
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-1">
          <Clock
            color={topColor}
            ms={topColor === 'w' ? state.clock.white : state.clock.black}
            active={!state.result && turn === topColor}
            label={topName}
            rating={topRating}
          />
          <CapturedPieces history={history} by={topColor} />
        </div>
        <Board
          fen={state.fen}
          orientation={myColor}
          movable={!state.result && turn === myColor ? myColor : null}
          premoveColor={!state.result ? myColor : null}
          onMove={(from, to, promo) => {
            online.move(from, to, promo);
            return true;
          }}
          lastMove={state.lastMove as { from: Square; to: Square } | null}
        />
        <div className="flex flex-col gap-1">
          <Clock
            color={myColor}
            ms={myColor === 'w' ? state.clock.white : state.clock.black}
            active={!state.result && turn === myColor}
            label={bottomName}
            rating={bottomRating}
          />
          <CapturedPieces history={history} by={myColor} />
        </div>
      </div>
      <div className="w-full sm:w-72">
        {state.result ? (
          <div className="rounded-xl border border-line bg-surface-2 p-4 text-center">
            <p className="text-lg font-bold">
              {state.result === '1/2-1/2'
                ? 'Draw'
                : state.result === '1-0'
                  ? 'White wins'
                  : 'Black wins'}
            </p>
            <p className="text-sm text-content-muted">{state.termination}</p>
            <div className="mt-3 flex flex-col gap-2">
              <Link
                to={`/review/${state.id}`}
                className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
              >
                Review game
              </Link>
              <Link to="/play" className="text-accent underline">
                Back to play
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {online.drawOffered && (
              <div className="rounded bg-surface-2 p-2 text-sm">
                <p className="mb-1">{online.drawOffered} offers a draw.</p>
                <div className="flex gap-2">
                  <Button className="px-2 py-1 text-xs" onClick={online.acceptDraw}>
                    Accept
                  </Button>
                </div>
              </div>
            )}
            <Button variant="danger" onClick={online.resign}>
              Resign
            </Button>
            <Button variant="secondary" onClick={online.offerDraw}>
              Offer draw
            </Button>
          </div>
        )}
        {!online.connected && <p className="mt-2 text-xs text-red-400">Reconnecting…</p>}
        <div className="mt-3 rounded-xl border border-line bg-surface-2">
          <MoveList history={history} current={history.length - 1} onSelect={() => {}} />
        </div>
        <div className="mt-3">
          <GameChat messages={online.chat} onSend={online.sendChat} me={me} />
        </div>
      </div>
    </div>
  );
}
