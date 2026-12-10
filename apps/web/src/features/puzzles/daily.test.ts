import { describe, expect, it } from 'vitest';
import { dailyPuzzle } from './puzzles';
import type { Puzzle } from '@/lib/puzzles/types';

const make = (id: string): Puzzle => ({
  id,
  fen: '8/8/8/8/8/8/8/K6k w - - 0 1',
  moves: 'a1a2',
  rating: 1200,
  themes: [],
  gameUrl: '',
});

describe('dailyPuzzle', () => {
  const puzzles = [make('a'), make('b'), make('c')];

  it('returns the same puzzle for the same day', () => {
    const d = new Date('2026-01-02T10:00:00Z');
    expect(dailyPuzzle(puzzles, d)?.id).toBe(
      dailyPuzzle(puzzles, new Date('2026-01-02T23:00:00Z'))?.id,
    );
  });

  it('rotates across days', () => {
    const first = dailyPuzzle(puzzles, new Date('2026-01-01T00:00:00Z'))?.id;
    const second = dailyPuzzle(puzzles, new Date('2026-01-02T00:00:00Z'))?.id;
    expect(first).not.toBe(second);
  });

  it('returns null on an empty pool', () => {
    expect(dailyPuzzle([], new Date())).toBeNull();
  });
});
