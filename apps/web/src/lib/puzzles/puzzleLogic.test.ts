import { describe, expect, it } from 'vitest';
import { uciToMove } from '@/features/puzzles/usePuzzle';

// Puzzle-flow logic exercised without React: opponent setup + solution matching.
describe('uciToMove', () => {
  it('splits a plain move', () => {
    expect(uciToMove('e2e4')).toEqual({ from: 'e2', to: 'e4', promotion: undefined });
  });

  it('keeps a promotion suffix', () => {
    expect(uciToMove('e7e8q')).toEqual({ from: 'e7', to: 'e8', promotion: 'q' });
  });
});
