import { Chess, type Move, type Square } from 'chess.js';

const PIECE_VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/**
 * True when the position after `move` lets the opponent win material: the moved
 * piece is attacked, and either undefended or worth more than its cheapest
 * attacker. A cheap static-exchange test, not a full search - it only decides
 * the "Brilliant" hint for moves the engine already likes.
 */
export function givesMaterial(chess: Chess, move: Move): boolean {
  const moved = chess.get(move.to as Square);
  if (!moved) return false;
  const value = PIECE_VALUE[moved.type];
  if (value < 3) return false;

  const enemy = move.color === 'w' ? 'b' : 'w';
  const attackers = chess.attackers(move.to as Square, enemy);
  if (attackers.length === 0) return false;
  if (chess.attackers(move.to as Square, move.color).length === 0) return true;

  const cheapest = Math.min(
    ...attackers.map((square) => PIECE_VALUE[chess.get(square as Square)?.type ?? 'k']),
  );
  return cheapest < value;
}

/** Every move sequence that starts a known opening, as space-joined SAN. */
export function bookPrefixesFrom(openings: { pgn: string }[]): Set<string> {
  const prefixes = new Set<string>();
  for (const { pgn } of openings) {
    const sans = pgn
      .replace(/\{[^}]*\}/g, ' ')
      .replace(/\d+\.(\.\.)?/g, ' ')
      .replace(/\b(1-0|0-1|1\/2-1\/2)\b/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
    for (let i = 1; i <= sans.length; i++) prefixes.add(sans.slice(0, i).join(' '));
  }
  return prefixes;
}

let cached: Promise<Set<string>> | null = null;

/** Opening book loaded from `public/data/openings.json`, fetched once. */
export function loadBook(): Promise<Set<string>> {
  cached ??= fetch('/data/openings.json')
    .then((response) => (response.ok ? response.json() : []))
    .then((openings: { pgn: string }[]) => bookPrefixesFrom(openings))
    .catch(() => {
      cached = null;
      return new Set<string>();
    });
  return cached;
}

export function inBook(book: Set<string>, sans: string[]): boolean {
  return book.has(sans.join(' '));
}
