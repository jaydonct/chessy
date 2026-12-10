import { useEffect, useState } from 'react';
import type { Puzzle } from '@/lib/puzzles/types';

let cache: Promise<Puzzle[]> | null = null;

export function loadPuzzles(): Promise<Puzzle[]> {
  cache ??= fetch('/data/puzzles.json')
    .then((r) => r.json() as Promise<Puzzle[]>)
    .catch(() => []);
  return cache;
}

export function usePuzzles() {
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  useEffect(() => {
    void loadPuzzles().then(setPuzzles);
  }, []);
  return puzzles;
}

export function pickPuzzle(puzzles: Puzzle[], theme?: string, seed = Math.random()): Puzzle | null {
  const pool = theme ? puzzles.filter((p) => p.themes.includes(theme)) : puzzles;
  if (pool.length === 0) return null;
  return pool[Math.floor(seed * pool.length)] ?? null;
}

/** Same puzzle for everyone on a given day, without a server. */
export function dailyPuzzle(puzzles: Puzzle[], date = new Date()): Puzzle | null {
  if (puzzles.length === 0) return null;
  const day = Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86_400_000,
  );
  return puzzles[day % puzzles.length] ?? null;
}

export const PUZZLE_THEMES = [
  'fork',
  'pin',
  'mateIn2',
  'mateIn3',
  'skewer',
  'hangingPiece',
  'discoveredAttack',
  'sacrifice',
  'endgame',
  'opening',
  'middlegame',
];

export interface PuzzleRushStats {
  puzzleRating: number;
  rd: number;
  vol: number;
  bestRush: number;
  bestStreak: number;
  currentStreak: number;
}

const STATS_KEY = 'chessarena-puzzle-stats';

export function loadPuzzleStats(): PuzzleRushStats {
  const raw = localStorage.getItem(STATS_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as PuzzleRushStats;
    } catch {
      /* fall through to defaults */
    }
  }
  return { puzzleRating: 1500, rd: 200, vol: 0.06, bestRush: 0, bestStreak: 0, currentStreak: 0 };
}

export function savePuzzleStats(s: PuzzleRushStats) {
  localStorage.setItem(STATS_KEY, JSON.stringify(s));
}
