export type MoveClass =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'book'
  | 'inaccuracy'
  | 'mistake'
  | 'miss'
  | 'blunder';

/** Centipawn loss bands. Documented in docs/review-classification.md. */
export const CLASS_LABELS: Record<MoveClass, string> = {
  brilliant: 'Brilliant',
  great: 'Great',
  best: 'Best',
  excellent: 'Excellent',
  good: 'Good',
  book: 'Book',
  inaccuracy: 'Inaccuracy',
  mistake: 'Mistake',
  miss: 'Miss',
  blunder: 'Blunder',
};

/** Classify a move from the mover's perspective.
 *
 * @param cpBefore  eval (mover's POV, cp) before the move, engine best line
 * @param cpAfter   eval (mover's POV, cp) after the move was played
 * @param isBest    the played move equals the engine's first choice
 * @param inBook    the position is a known opening line
 * @param isSacrifice played move gives up material while staying winning (brilliant)
 */
export function classifyMove(
  cpBefore: number,
  cpAfter: number,
  isBest: boolean,
  inBook: boolean,
  isSacrifice = false,
): MoveClass {
  if (inBook) return 'book';
  const loss = Math.max(0, cpBefore - cpAfter);
  if (isBest && loss < 20) {
    if (isSacrifice && cpBefore > 150) return 'brilliant';
    if (loss < 5) return 'best';
    return 'great';
  }
  if (loss < 20) return 'excellent';
  if (loss < 50) return 'good';
  if (loss < 100) return 'inaccuracy';
  if (cpBefore >= 300 && cpAfter <= 150) return 'miss';
  if (loss < 250) return 'mistake';
  return 'blunder';
}

/** Accuracy percentage from a list of centipawn losses. */
export function accuracy(cpLosses: number[]): number {
  if (cpLosses.length === 0) return 100;
  // Lichess-style: win% delta averaged. Simple monotonic approximation:
  const perMove = cpLosses.map((loss) => 100 * Math.exp(-loss / 250));
  return perMove.reduce((a, b) => a + b, 0) / perMove.length;
}
