import type { EngineLine } from './types';

/** Parse a Stockfish `info ... pv ...` line into engine lines. */
export function parseInfo(line: string): EngineLine[] {
  if (!line.startsWith('info') || !line.includes(' pv ')) return [];
  const field = (name: string): string | undefined => {
    const m = line.match(new RegExp(`\\b${name} (-?\\w+)`));
    return m?.[1];
  };
  const pvIdx = line.indexOf(' pv ');
  const pv = line
    .slice(pvIdx + 4)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const scoreKind = field('score');
  let cp: number | null = null;
  let mate: number | null = null;
  if (scoreKind === 'cp') cp = Number(field('cp') ?? 0);
  else if (scoreKind === 'mate') mate = Number(field('mate') ?? 0);
  return [
    {
      depth: Number(field('depth') ?? 0),
      cp,
      mate,
      pv,
      multipv: Number(field('multipv') ?? 1),
    },
  ];
}

/** Convert a side-to-move score to white's perspective. */
export function whitePerspective(line: EngineLine, turn: 'w' | 'b'): number {
  const raw = line.mate !== null ? (line.mate > 0 ? 10000 : -10000) : (line.cp ?? 0);
  return turn === 'w' ? raw : -raw;
}
