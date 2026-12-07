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
