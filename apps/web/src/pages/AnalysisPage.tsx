import { useEffect, useMemo, useState } from 'react';
import { Board } from '@/features/board/Board';
import { GameEngine, type Color, type PieceSymbol, type Square } from '@/lib/chess/game';
import { useEngine } from '@/lib/engine/useEngine';
import { whitePerspective } from '@/lib/engine/parse';
import { ImportBox } from '@/features/play/ImportBox';

export default function AnalysisPage() {
  const engine = useEngine();
  const [game] = useState(() => new GameEngine());
  const [fen, setFen] = useState(game.fen());
  const [turn, setTurn] = useState<Color>('w');
  const [multipv, setMultipv] = useState(2);
  const [maxDepth, setMaxDepth] = useState(14);

  useEffect(() => {
    void engine.analyze(fen, { multipv, depth: maxDepth });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, multipv, maxDepth]);

  const onMove = (from: Square, to: Square, promotion?: PieceSymbol) => {
    if (!game.move(from, to, promotion)) return false;
    setFen(game.fen());
    setTurn(game.turn());
    return true;
  };

  const lines = engine.lines;
  const best = lines[0];
  const evalCp = best ? whitePerspective(best, turn) : 0;
  const barPercent = Math.max(2, Math.min(98, 50 + evalCp / 10));
  const bestArrow = useMemo(() => {
    if (!best?.pv[0] || best.pv[0].length < 4) return [];
    return [
      {
        from: best.pv[0].slice(0, 2) as Square,
        to: best.pv[0].slice(2, 4) as Square,
        color: 'rgba(120,220,120,0.9)',
        // Bigger head, tucked further into the destination square.
        headSize: 7,
      },
    ];
  }, [best]);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-2 py-4 lg:flex-row">
      <div className="flex flex-1 gap-2">
        <div
          className="w-3 shrink-0 overflow-hidden rounded bg-surface-3"
          role="meter"
          aria-label="Evaluation"
          aria-valuenow={Math.round(evalCp)}
        >
          <div className="bg-content transition-all" style={{ height: `${barPercent}%` }} />
        </div>
        <div className="flex-1">
          <Board fen={fen} movable={turn} onMove={onMove} arrows={bestArrow} lastMove={null} />
        </div>
      </div>

      <div className="w-full lg:w-80">
        <div className="mb-2 flex items-center justify-between">
          <h1 className="text-lg font-bold">Analysis</h1>
          <span className="text-sm text-content-muted">
            depth {engine.depth}
            {engine.failed ? ' · engine unavailable' : ''}
          </span>
        </div>
        <div className="mb-3 flex gap-1">
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              onClick={() => setMultipv(n)}
              className={`rounded px-2 py-1 text-xs ${
                multipv === n ? 'bg-accent text-white' : 'bg-surface-3 text-content-muted'
              }`}
            >
              MultiPV {n}
            </button>
          ))}
          <select
            aria-label="Search depth"
            value={maxDepth}
            onChange={(e) => setMaxDepth(Number(e.target.value))}
            className="rounded bg-surface-3 px-2 py-1 text-xs"
          >
            {[10, 12, 14, 16, 18, 20].map((d) => (
              <option key={d} value={d}>
                depth {d}
              </option>
            ))}
          </select>
        </div>
        <div className="mb-3">
          <ImportBox
            onLoad={(nextFen) => {
              game.loadFen(nextFen);
              setFen(nextFen);
              setTurn(nextFen.split(' ')[1] === 'b' ? 'b' : 'w');
            }}
          />
        </div>
        <ol className="space-y-2">
          {lines.map((l) => (
            <li key={l.multipv} className="rounded-lg bg-surface-2 p-2 text-sm">
              <div className="font-mono text-xs text-content-muted">
                {l.mate !== null
                  ? `M${Math.abs(l.mate)}`
                  : (whitePerspective(l, turn) / 100).toFixed(2)}
                {' · '}depth {l.depth}
              </div>
              <div className="mt-1 break-words font-mono text-xs">{l.pv.join(' ')}</div>
            </li>
          ))}
          {lines.length === 0 && (
            <li className="text-sm text-content-muted">
              {engine.ready ? 'Thinking…' : 'Loading engine…'}
            </li>
          )}
        </ol>
      </div>
    </div>
  );
}
