import { describe, expect, it } from 'vitest';
import { DEFAULT_RATING, updateRating } from '@shared/rating';

describe('Glicko-2', () => {
  it('raises rating after a win vs an equal', () => {
    const next = updateRating({ rating: 1500, rd: 80, vol: 0.06 }, [
      { opponent: { rating: 1500, rd: 80, vol: 0.06 }, score: 1 },
    ]);
    expect(next.rating).toBeGreaterThan(1500);
    expect(next.rd).toBeLessThan(80);
  });

  it('lowers rating after a loss', () => {
    const next = updateRating({ rating: 1500, rd: 80, vol: 0.06 }, [
      { opponent: { rating: 1500, rd: 80, vol: 0.06 }, score: 0 },
    ]);
    expect(next.rating).toBeLessThan(1500);
  });

  it('beats a much stronger opponent for a bigger gain', () => {
    const vsEqual = updateRating({ rating: 1500, rd: 80, vol: 0.06 }, [
      { opponent: { rating: 1500, rd: 80, vol: 0.06 }, score: 1 },
    ]);
    const vsStrong = updateRating({ rating: 1500, rd: 80, vol: 0.06 }, [
      { opponent: { rating: 2000, rd: 80, vol: 0.06 }, score: 1 },
    ]);
    expect(vsStrong.rating).toBeGreaterThan(vsEqual.rating);
  });

  it('keeps a draw near the middle', () => {
    const next = updateRating({ rating: 1500, rd: 80, vol: 0.06 }, [
      { opponent: { rating: 1500, rd: 80, vol: 0.06 }, score: 0.5 },
    ]);
    expect(Math.abs(next.rating - 1500)).toBeLessThanOrEqual(1);
  });

  it('increases RD when idle', () => {
    const next = updateRating(DEFAULT_RATING, []);
    expect(next.rd).toBeGreaterThanOrEqual(DEFAULT_RATING.rd);
  });
});
