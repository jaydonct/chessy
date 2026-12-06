import { describe, expect, it } from 'vitest';
import { parseInfo, whitePerspective } from './parse';

describe('parseInfo', () => {
  it('parses a multipv cp line', () => {
    const line =
      'info depth 12 multipv 2 score cp -34 nodes 1000 pv e2e4 e7e5 g1f3';
    const [l] = parseInfo(line);
    expect(l.depth).toBe(12);
    expect(l.cp).toBe(-34);
    expect(l.mate).toBeNull();
    expect(l.pv).toEqual(['e2e4', 'e7e5', 'g1f3']);
    expect(l.multipv).toBe(2);
  });

  it('parses a mate score', () => {
    const [l] = parseInfo('info depth 8 multipv 1 score mate 3 pv d1d5');
    expect(l.mate).toBe(3);
    expect(l.cp).toBeNull();
  });

  it('ignores non-pv info lines', () => {
    expect(parseInfo('info depth 5 nodes 100')).toEqual([]);
  });
});

describe('whitePerspective', () => {
  it('flips score for black to move', () => {
    const line = { depth: 1, cp: 50, mate: null, pv: [], multipv: 1 };
    expect(whitePerspective(line, 'w')).toBe(50);
    expect(whitePerspective(line, 'b')).toBe(-50);
  });

  it('maps mate to ±10000', () => {
    const mate = { depth: 1, cp: null, mate: 2, pv: [], multipv: 1 };
    expect(whitePerspective(mate, 'w')).toBe(10000);
    expect(whitePerspective(mate, 'b')).toBe(-10000);
  });
});
