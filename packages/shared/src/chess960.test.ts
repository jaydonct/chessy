import { describe, expect, it } from 'vitest';
import { random960BackRank, random960Fen } from './chess960';

describe('Chess960', () => {
  it('produces a legal back rank', () => {
    for (let i = 0; i < 200; i++) {
      const back = random960BackRank();
      expect(back).toHaveLength(8);
      expect([...back].sort().join('')).toBe('bbknnqrr');
      // Bishops on opposite colours.
      const bishops = [...back].flatMap((p, idx) => (p === 'b' ? [idx] : []));
      expect(bishops[0]! % 2).not.toBe(bishops[1]! % 2);
      // King between the rooks.
      const rooks = [...back].flatMap((p, idx) => (p === 'r' ? [idx] : []));
      const king = back.indexOf('k');
      expect(rooks[0]!).toBeLessThan(king);
      expect(king).toBeLessThan(rooks[1]!);
    }
  });

  it('builds a full FEN', () => {
    const fen = random960Fen();
    expect(fen.split(' ')[1]).toBe('w');
    expect(fen.split('/')).toHaveLength(8);
  });
});
