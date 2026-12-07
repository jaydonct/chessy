import { useMemo } from 'react';

/** Eval chart drawn as an inline SVG area plot — no chart lib needed. */
export function EvalGraph({
  points,
  current,
  onSelect,
}: {
  points: { ply: number; cp: number }[];
  current: number | null;
  onSelect: (ply: number) => void;
}) {
  const W = 400;
  const H = 120;
  const clamped = useMemo(
    () => points.map((p) => ({ ply: p.ply, cp: Math.max(-600, Math.min(600, p.cp)) })),
    [points],
  );
  if (clamped.length < 2) {
    return (
      <div className="rounded bg-surface-2 p-4 text-sm text-content-muted">No eval data yet.</div>
    );
  }
  const maxPly = clamped[clamped.length - 1].ply;
  const x = (ply: number) => (ply / Math.max(1, maxPly)) * W;
  const y = (cp: number) => H / 2 - (cp / 600) * (H / 2);
  const path = clamped
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.ply).toFixed(1)},${y(p.cp).toFixed(1)}`)
    .join(' ');
  const area = `${path} L${W},${H / 2} L0,${H / 2} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-28 w-full rounded bg-surface-2"
      role="img"
      aria-label="Evaluation graph"
      onClick={(e) => {
        const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
        const ratio = (e.clientX - rect.left) / rect.width;
        onSelect(Math.round(ratio * maxPly));
      }}
    >
      <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke="var(--line)" strokeWidth="1" />
      <path d={area} fill="rgba(95,168,85,0.35)" />
      <path d={path} fill="none" stroke="var(--accent)" strokeWidth="2" />
      {current !== null && (
        <line
          x1={x(current)}
          y1="0"
          x2={x(current)}
          y2={H}
          stroke="var(--content)"
          strokeWidth="1"
          strokeDasharray="3 2"
        />
      )}
    </svg>
  );
}
