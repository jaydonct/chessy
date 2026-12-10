import { useCallback, useEffect, useState } from 'react';
import { updateRating } from '@shared/rating';
import { loadPuzzleStats, savePuzzleStats, type PuzzleRushStats } from './puzzles';
import type { Puzzle } from '@/lib/puzzles/types';
import { usePuzzle } from './usePuzzle';

export type RushPhase = 'idle' | 'running' | 'ended';

const RUSH_SECONDS = 180;

/** Three-minute survival rush: solve to score, one mistake ends the run. */
export function usePuzzleRush(puzzles: Puzzle[], timed = true) {
  const [stats, setStats] = useState<PuzzleRushStats>(() => loadPuzzleStats());
  const [phase, setPhase] = useState<RushPhase>('idle');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(RUSH_SECONDS);
  const [index, setIndex] = useState(0);

  const puzzle = puzzles.length > 0 ? (puzzles[index % puzzles.length] ?? null) : null;
  const { state, attempt } = usePuzzle(puzzle);

  useEffect(() => {
    if (!timed || phase !== 'running') return;
    if (timeLeft <= 0) {
      setPhase('ended');
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timed, phase, timeLeft]);

  const nextPuzzle = useCallback(() => setIndex((i) => i + 1), []);

  const onMove = useCallback(
    (from: string, to: string, promo?: string): boolean => {
      if (phase !== 'running') return false;
      if (!attempt(from, to, promo)) {
        const final = score + combo;
        const next = { ...stats, bestRush: Math.max(stats.bestRush, final), currentStreak: 0 };
        setStats(next);
        savePuzzleStats(next);
        setPhase('ended');
        return false;
      }
      const newCombo = combo + 1;
      setCombo(newCombo);
      setScore((s) => s + 1 + Math.floor(newCombo / 3));
      const updated = updateRating({ rating: stats.puzzleRating, rd: stats.rd, vol: stats.vol }, [
        { opponent: { rating: puzzle?.rating ?? 1500, rd: 80, vol: 0.06 }, score: 1 },
      ]);
      const next: PuzzleRushStats = {
        ...stats,
        puzzleRating: updated.rating,
        rd: updated.rd,
        vol: updated.vol,
        currentStreak: newCombo,
        bestStreak: Math.max(stats.bestStreak, newCombo),
      };
      setStats(next);
      savePuzzleStats(next);
      setTimeout(nextPuzzle, 400);
      return true;
    },
    [phase, attempt, combo, score, stats, puzzle, nextPuzzle],
  );

  const start = useCallback(() => {
    setIndex(Math.floor(Math.random() * Math.max(puzzles.length, 1)));
    setPhase('running');
    setScore(0);
    setCombo(0);
    setTimeLeft(RUSH_SECONDS);
  }, [puzzles.length]);

  return { state, attempt: onMove, phase, score, combo, timeLeft, start, stats };
}
