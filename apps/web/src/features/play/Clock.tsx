import { formatClock } from '@/lib/clock/clock';
import type { Color } from '@/lib/chess/game';

export function Clock({
  color,
  ms,
  active,
  label,
}: {
  color: Color;
  ms: number;
  active: boolean;
  label: string;
}) {
  const low = ms < 20_000;
  return (
    <div
      className={`flex items-center justify-between rounded-lg px-3 py-2 font-mono text-lg tabular-nums ${
        active ? 'bg-surface-3 text-content' : 'bg-surface-2/60 text-content-muted'
      } ${low && active ? 'text-red-400' : ''}`}
    >
      <span className="font-sans text-sm font-medium text-content-muted">{label}</span>
      <span aria-label={`${color === 'w' ? 'White' : 'Black'} clock`}>{formatClock(ms)}</span>
    </div>
  );
}
