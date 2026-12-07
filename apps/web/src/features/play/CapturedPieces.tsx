import { useMemo } from 'react';
import type { HistoryEntry } from '@/lib/chess/game';
import { pieceUrl, useBoardSettings } from '@/features/board/boardSettings';

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };

/** Pieces captured by `by` plus material difference (positive = `by` is ahead). */
export function CapturedPieces({ history, by }: { history: HistoryEntry[]; by: 'w' | 'b' }) {
  const pieceSet = useBoardSettings((s) => s.pieceSet);
  const { pieces, diff } = useMemo(() => {
    const pieces: string[] = [];
    let diff = 0;
    for (const h of history) {
      if (!h.captured || h.color !== by) continue;
      // The capturing side takes a piece of the opposite color.
      pieces.push((by === 'w' ? 'b' : 'w') + h.captured);
      diff += VALUE[h.captured] ?? 0;
    }
    for (const h of history) {
      if (!h.captured || h.color === by) continue;
      diff -= VALUE[h.captured] ?? 0;
    }
    return { pieces, diff };
  }, [history, by]);

  const sorted = [...pieces].sort((a, b) => (VALUE[a[1]] ?? 0) - (VALUE[b[1]] ?? 0));
  return (
    <div className="flex h-5 items-center gap-0.5">
      {sorted.map((p, i) => (
        <img
          key={i}
          src={pieceUrl(pieceSet, p[0] as 'w' | 'b', p[1])}
          alt=""
          className="h-4 w-4 opacity-80"
        />
      ))}
      {diff > 0 && <span className="ml-1 text-xs text-content-muted">+{diff}</span>}
    </div>
  );
}
