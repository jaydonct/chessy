import { formatClock } from '@/lib/clock/clock';
import type { Color } from '@/lib/chess/game';

export function Clock({
  color,
  ms,
  active,
  label,
  rating,
}: {
  color: Color;
  ms: number;
  active: boolean;
  label: string;
  rating?: number;
}) {
  const low = ms < 20_000;
  return (
    <div
      className={`flex items-center justify-between rounded-lg px-3 py-2 font-mono text-lg tabular-nums ${
        active ? 'bg-surface-3 text-content' : 'bg-surface-2/60 text-content-muted'
      } ${low && active ? 'text-red-400' : ''}`}
    >
      <span className="flex items-center gap-2">
        <span
          aria-hidden
          className="grid h-6 w-6 shrink-0 place-items-center rounded bg-surface-3 font-sans text-[11px] font-bold text-content-muted"
        >
          {label.slice(0, 2).toUpperCase()}
        </span>
        <span className="font-sans text-sm font-medium text-content-muted">
          {label}
          {rating !== undefined && <span className="ml-1 text-xs">({rating})</span>}
        </span>
      </span>
      <span aria-label={`${color === 'w' ? 'White' : 'Black'} clock`}>{formatClock(ms)}</span>
    </div>
  );
}
