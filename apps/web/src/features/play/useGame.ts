import { useCallback, useEffect, useRef, useState } from 'react';
import {
  GameEngine,
  type Color,
  type HistoryEntry,
  type PieceSymbol,
  type Square,
  type Termination,
} from '@/lib/chess/game';
import { GameClock, type TimeControl } from '@/lib/clock/clock';
import { playSound } from '@/lib/sound';
import { useBoardSettings } from '@/features/board/boardSettings';

export type GameResult = '1-0' | '0-1' | '1/2-1/2' | null;

export interface GameState {
  fen: string;
  history: HistoryEntry[];
  turn: Color;
  inCheck: boolean;
  result: GameResult;
  termination: Termination;
  checkSquare: Square | null;
  lastMove: { from: Square; to: Square } | null;
}

function findKing(engine: GameEngine, color: Color): Square | null {
  for (const row of engine.board()) {
    for (const cell of row) {
      if (cell && cell.type === 'k' && cell.color === color) return cell.square;
    }
  }
  return null;
}

export function deriveState(engine: GameEngine): GameState {
  const history = engine.history();
  const last = history[history.length - 1] ?? null;
  const inCheck = engine.inCheck();
  return {
    fen: engine.fen(),
    history,
    turn: engine.turn(),
    inCheck,
    result: engine.naturalResult(),
    termination: engine.naturalTermination(),
    checkSquare: inCheck ? findKing(engine, engine.turn()) : null,
    lastMove: last ? { from: last.from, to: last.to } : null,
  };
}

export interface UseGameOptions {
  timeControl?: TimeControl | null;
  startFen?: string;
}

/**
 * Drives a local game: rules via GameEngine, clocks via GameClock.
 * Rendered by both Pass & Play and Play vs Computer.
 */
export function useGame({ timeControl = null, startFen }: UseGameOptions = {}) {
  const [orientation, setOrientation] = useState<Color>('w');
  const engineRef = useRef<GameEngine>(new GameEngine(startFen));
  const clockRef = useRef<GameClock | null>(timeControl ? new GameClock(timeControl) : null);
  const [state, setState] = useState<GameState>(() => deriveState(engineRef.current));
  const [times, setTimes] = useState<{ w: number; b: number }>(() => ({
    w: timeControl?.base ?? 0,
    b: timeControl?.base ?? 0,
  }));
  const [customEnd, setCustomEnd] = useState<{ result: GameResult; termination: Termination } | null>(
    null,
  );

  // Start white's clock when a timed game begins and after each move.
  useEffect(() => {
    if (!clockRef.current) return;
    clockRef.current.switchTo(state.turn, performance.now());
  }, [state.turn, state.fen]);

  useEffect(() => {
    const clock = clockRef.current;
    if (!clock || state.result || customEnd) return;
    let raf = 0;
    const loop = () => {
      const flagged = clock.tick(performance.now());
      setTimes({ w: clock.remaining('w'), b: clock.remaining('b') });
      if (flagged) {
        setCustomEnd({ result: flagged === 'w' ? '0-1' : '1-0', termination: 'timeout' });
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [state.fen, state.result, customEnd]);

  const makeMove = useCallback(
    (from: Square, to: Square, promotion?: PieceSymbol): boolean => {
      if (state.result || customEnd) return false;
      const engine = engineRef.current;
      const mover = engine.turn();
      const move = engine.move(from, to, promotion);
      if (!move) return false;
      const clock = clockRef.current;
      if (clock) clock.addIncrement(mover);
      const next = deriveState(engine);
      if (useBoardSettings.getState().sound) {
        if (next.result) playSound('gameEnd');
        else if (next.inCheck) playSound('check');
        else if (move.promotion) playSound('promote');
        else if (move.flags.includes('k') || move.flags.includes('q')) playSound('castle');
        else if (move.captured) playSound('capture');
        else playSound('move');
      }
      setState(next);
      return true;
    },
    [state.result, customEnd],
  );

  const resign = useCallback(
    (color: Color) => {
      setCustomEnd({ result: color === 'w' ? '0-1' : '1-0', termination: 'resignation' });
    },
    [],
  );

  const draw = useCallback(() => {
    setCustomEnd({ result: '1/2-1/2', termination: 'agreement' });
  }, []);

  const undo = useCallback(() => {
    if (engineRef.current.undo()) setState(deriveState(engineRef.current));
  }, []);

  const exportPgn = useCallback(() => engineRef.current.pgn(), []);
  const exportFen = useCallback(() => engineRef.current.fen(), []);
  const flip = useCallback(() => setOrientation((o) => (o === 'w' ? 'b' : 'w')), []);
  const setSide = useCallback((c: Color) => setOrientation(c), []);

  const result = customEnd?.result ?? state.result;
  const termination = customEnd?.termination ?? state.termination;

  return {
    state,
    result,
    termination,
    orientation,
    times,
    makeMove,
    resign,
    draw,
    undo,
    flip,
    exportPgn,
    exportFen,
    setSide,
    engine: engineRef.current,
  };
}

export type GameApi = ReturnType<typeof useGame>;

