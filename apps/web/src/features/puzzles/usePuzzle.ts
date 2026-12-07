import { useCallback, useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import type { Puzzle } from '@/lib/puzzles/types';
import { useBoardSettings } from '@/features/board/boardSettings';
import { playSound } from '@/lib/sound';

export interface PuzzleState {
  fen: string;
  status: 'playing' | 'solved' | 'failed';
  /** Solution moves from the current position. */
  remaining: string[];
  lastMove: { from: string; to: string } | null;
  hint: string | null;
}

export function usePuzzle(puzzle: Puzzle | null) {
  const [state, setState] = useState<PuzzleState | null>(null);

  useEffect(() => {
    if (!puzzle) {
      setState(null);
      return;
    }
    const chess = new Chess(puzzle.fen);
    const moves = puzzle.moves.split(' ');
    // Play the opponent's setup move first.
    chess.move(uciToMove(moves[0]));
    setState({
      fen: chess.fen(),
      status: 'playing',
      remaining: moves.slice(1),
      lastMove: { from: moves[0].slice(0, 2), to: moves[0].slice(2, 4) },
      hint: null,
    });
  }, [puzzle]);

  const attempt = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (!state || state.status !== 'playing') return false;
      const expected = state.remaining[0];
      const played = `${from}${to}${promotion ?? ''}`;
      if (played !== expected) {
        if (useBoardSettings.getState().sound) playSound('capture');
        setState({ ...state, status: 'failed' });
        return false;
      }
      const chess = new Chess(state.fen);
      chess.move(uciToMove(played));
      const remaining = state.remaining.slice(1);
      if (remaining.length === 0) {
        if (useBoardSettings.getState().sound) playSound('promote');
        setState({
          fen: chess.fen(),
          status: 'solved',
          remaining,
          lastMove: { from, to },
          hint: null,
        });
        return true;
      }
      // Opponent replies automatically.
      const reply = remaining[0];
      chess.move(uciToMove(reply));
      if (useBoardSettings.getState().sound) playSound('move');
      setState({
        fen: chess.fen(),
        status: 'playing',
        remaining: remaining.slice(1),
        lastMove: { from: reply.slice(0, 2), to: reply.slice(2, 4) },
        hint: null,
      });
      return true;
    },
    [state],
  );

  const showHint = useCallback(() => {
    if (!state) return;
    const next = state.remaining[0];
    setState({ ...state, hint: next?.slice(0, 2) ?? null });
  }, [state]);

  const retry = useCallback(() => {
    if (!puzzle) return;
    const chess = new Chess(puzzle.fen);
    const moves = puzzle.moves.split(' ');
    chess.move(uciToMove(moves[0]));
    setState({
      fen: chess.fen(),
      status: 'playing',
      remaining: moves.slice(1),
      lastMove: { from: moves[0].slice(0, 2), to: moves[0].slice(2, 4) },
      hint: null,
    });
  }, [puzzle]);

  return { state, attempt, showHint, retry };
}

export function uciToMove(uci: string) {
  return {
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci[4] as 'q' | 'r' | 'b' | 'n' | undefined,
  };
}
