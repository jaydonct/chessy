import { describe, expect, it } from 'vitest';
import { accuracy, classifyMove } from './classify';

describe('classifyMove', () => {
  it('marks the engine move as best', () => {
    expect(classifyMove(100, 100, true, false)).toBe('best');
  });

  it('marks opening lines as book regardless of eval', () => {
    expect(classifyMove(30, 30, true, true)).toBe('book');
  });

  it('bands centipawn loss', () => {
    expect(classifyMove(100, 90, false, false)).toBe('excellent');
    expect(classifyMove(100, 60, false, false)).toBe('good');
    expect(classifyMove(100, 10, false, false)).toBe('inaccuracy');
    expect(classifyMove(100, -100, false, false)).toBe('mistake');
    expect(classifyMove(100, -300, false, false)).toBe('blunder');
  });

  it('calls a throwing-away-a-winning-position a miss', () => {
    expect(classifyMove(500, 100, false, false)).toBe('miss');
  });

  it('awards brilliant to a winning sacrifice', () => {
    expect(classifyMove(400, 390, true, false, true)).toBe('brilliant');
  });
});

describe('accuracy', () => {
  it('is 100 for no losses', () => {
    expect(accuracy([])).toBe(100);
    expect(accuracy([0, 0, 0])).toBeCloseTo(100);
  });

  it('falls with larger losses', () => {
    expect(accuracy([0])).toBeGreaterThan(accuracy([300]));
  });
});
