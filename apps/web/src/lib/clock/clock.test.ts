import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameClock, TIME_CONTROLS, formatClock } from './clock';

describe('formatClock', () => {
  it('shows tenths under 20 seconds', () => {
    expect(formatClock(15_400)).toBe('15.4');
    expect(formatClock(0)).toBe('0.0');
  });

  it('shows m:ss otherwise', () => {
    expect(formatClock(65_000)).toBe('1:05');
    expect(formatClock(300_000)).toBe('5:00');
  });
});

describe('GameClock', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts down only the running side', () => {
    const clock = new GameClock({ base: 60_000, increment: 0 });
    clock.switchTo('w', 0);
    clock.tick(5_000);
    expect(clock.remaining('w')).toBe(55_000);
    expect(clock.remaining('b')).toBe(60_000);
  });

  it('adds increment after a move', () => {
    const clock = new GameClock({ base: 60_000, increment: 3_000 });
    clock.switchTo('w', 0);
    clock.tick(2_000);
    clock.addIncrement('w');
    expect(clock.remaining('w')).toBe(61_000);
  });

  it('flags a side that runs out', () => {
    const clock = new GameClock({ base: 10_000, increment: 0 });
    clock.switchTo('b', 0);
    expect(clock.tick(10_001)).toBe('b');
    expect(clock.remaining('b')).toBe(0);
    expect(clock.current()).toBeNull();
  });

  it('ignores backward time', () => {
    const clock = new GameClock({ base: 60_000, increment: 0 });
    clock.switchTo('w', 1_000);
    expect(clock.tick(500)).toBeNull();
    expect(clock.remaining('w')).toBe(60_000);
  });

  it('has sane presets', () => {
    expect(TIME_CONTROLS['rapid-15+10'].base).toBe(900_000);
  });
});
