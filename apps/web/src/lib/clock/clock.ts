import type { Color } from '@/lib/chess/game';

export interface TimeControl {
  /** Base time in milliseconds per side, 0 = unlimited. */
  base: number;
  /** Increment in milliseconds per move. */
  increment: number;
}

export interface ClockSnapshot {
  white: number;
  black: number;
  running: Color | null;
  lastTick: number;
}

/** Pure, drift-free clock driven by external ticks (performance.now deltas). */
export class GameClock {
  private white: number;
  private black: number;
  private running: Color | null = null;
  private lastTick = 0;
  private readonly increment: number;

  constructor(tc: TimeControl) {
    this.white = tc.base;
    this.black = tc.base;
    this.increment = tc.increment;
  }

  remaining(color: Color): number {
    return color === 'w' ? this.white : this.black;
  }

  current(): Color | null {
    return this.running;
  }

  /** Start/resume the clock for a color at `now` ms. */
  switchTo(color: Color, now: number): void {
    this.tick(now);
    this.running = color;
    this.lastTick = now;
  }

  stop(): void {
    this.running = null;
  }

  /** Subtract elapsed time of the running side. Returns the side that flagged, if any. */
  tick(now: number): Color | null {
    if (this.running === null || now <= this.lastTick) return null;
    const elapsed = now - this.lastTick;
    this.lastTick = now;
    if (this.running === 'w') this.white = Math.max(0, this.white - elapsed);
    else this.black = Math.max(0, this.black - elapsed);
    const flagged = this.remaining(this.running) === 0 ? this.running : null;
    if (flagged) this.running = null;
    return flagged;
  }

  /** Apply increment to the side that just moved. */
  addIncrement(color: Color): void {
    if (color === 'w') this.white += this.increment;
    else this.black += this.increment;
  }

  snapshot(now: number): ClockSnapshot {
    return { white: this.white, black: this.black, running: this.running, lastTick: now };
  }
}

export function formatClock(ms: number): string {
  if (ms <= 0) return '0.0';
  const totalSeconds = ms / 1000;
  if (totalSeconds < 20) return totalSeconds.toFixed(1);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/** Standard presets, all in milliseconds. */
export const TIME_CONTROLS: Record<string, TimeControl> = {
  'bullet-1+0': { base: 60_000, increment: 0 },
  'bullet-2+1': { base: 120_000, increment: 1_000 },
  'blitz-3+0': { base: 180_000, increment: 0 },
  'blitz-3+2': { base: 180_000, increment: 2_000 },
  'blitz-5+0': { base: 300_000, increment: 0 },
  'rapid-10+0': { base: 600_000, increment: 0 },
  'rapid-15+10': { base: 900_000, increment: 10_000 },
};
