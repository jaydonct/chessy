import { describe, expect, it } from 'vitest';

/**
 * The board maps a pointer position to a square from its own rect, instead of
 * relying on per-square pointer events (which missed the square under the
 * cursor during a fast drag). Mirror that math here.
 */
function squareAt(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  files: string[],
  ranks: number[],
): string | null {
  const col = Math.floor(((clientX - rect.left) / rect.width) * 8);
  const row = Math.floor(((clientY - rect.top) / rect.height) * 8);
  if (col < 0 || col > 7 || row < 0 || row > 7) return null;
  const file = files[col];
  const rank = ranks[row];
  return file && rank ? `${file}${rank}` : null;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS_WHITE = [8, 7, 6, 5, 4, 3, 2, 1];
const RECT = { left: 100, top: 50, width: 400, height: 400 };

describe('board square hit-testing', () => {
  it('maps the top-left cell to a8 for white', () => {
    expect(squareAt(100 + 1, 50 + 1, RECT, FILES, RANKS_WHITE)).toBe('a8');
  });

  it('maps the bottom-right cell to h1 for white', () => {
    expect(squareAt(100 + 399, 50 + 399, RECT, FILES, RANKS_WHITE)).toBe('h1');
  });

  it('maps the centre to d4', () => {
    // 4th column, 5th row from the top.
    expect(squareAt(100 + 175, 50 + 225, RECT, FILES, RANKS_WHITE)).toBe('d4');
  });

  it('returns null outside the board', () => {
    expect(squareAt(0, 0, RECT, FILES, RANKS_WHITE)).toBeNull();
    expect(squareAt(100 + 500, 50 + 10, RECT, FILES, RANKS_WHITE)).toBeNull();
  });
});
