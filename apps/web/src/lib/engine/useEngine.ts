import { useCallback, useEffect, useRef, useState } from 'react';
import { parseInfo } from './parse';
import type { EngineLine } from './types';

/** Level → UCI settings for 8 bot levels (~500 → ~2800 Elo). */
export const BOT_LEVELS: Record<number, { elo: number; skill: number; movetime: number }> = {
  1: { elo: 500, skill: 0, movetime: 300 },
  2: { elo: 800, skill: 2, movetime: 400 },
  3: { elo: 1100, skill: 4, movetime: 500 },
  4: { elo: 1400, skill: 6, movetime: 600 },
  5: { elo: 1700, skill: 8, movetime: 800 },
  6: { elo: 2000, skill: 12, movetime: 1000 },
  7: { elo: 2400, skill: 16, movetime: 1200 },
  8: { elo: 2800, skill: 20, movetime: 1500 },
};

interface Search {
  commands: string[];
  resolve: (bestMove: string) => void;
}

/**
 * Promise-based Stockfish WASM engine worker.
 * Searches are queued so bot play and analysis never collide on one worker.
 * Info lines from the current search stream into `lines` (MultiPV-aware).
 */
export function useEngine() {
  const workerRef = useRef<Worker | null>(null);
  const queueRef = useRef<Search[]>([]);
  const busyRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [lines, setLines] = useState<EngineLine[]>([]);
  const [depth, setDepth] = useState(0);
  const readyRef = useRef(false);

  const pump = useCallback(() => {
    const worker = workerRef.current;
    const next = queueRef.current[0];
    if (!worker || !next || busyRef.current) return;
    // Never send a search before the engine finished its UCI handshake.
    if (!readyRef.current) return;
    busyRef.current = true;
    setLines([]);
    setDepth(0);
    for (const cmd of next.commands) worker.postMessage(cmd);
  }, []);

  const ensureWorker = useCallback((): Worker | null => {
    if (workerRef.current) return workerRef.current;
    try {
      const worker = new Worker('/stockfish/stockfish.js');
      worker.onerror = () => setFailed(true);
      worker.onmessage = (e: MessageEvent) => {
        const line = typeof e.data === 'string' ? e.data : String(e.data);
        if (line === 'uciok') {
          readyRef.current = true;
          setReady(true);
          pump();
        }
        const current = queueRef.current[0];
        if (!current) return;
        if (line.startsWith('bestmove')) {
          const move = line.split(/\s+/)[1] ?? '';
          queueRef.current.shift();
          busyRef.current = false;
          current.resolve(move === '(none)' ? '' : move);
          pump();
          return;
        }
        // Only the running search may update the visible lines.
        if (line.startsWith('info') && line.includes(' pv ') && !line.includes('bound')) {
          const [parsed] = parseInfo(line);
          if (!parsed) return;
          setDepth(parsed.depth);
          setLines((prev) => {
            if (prev.some((l) => l.multipv === parsed.multipv && l.depth > parsed.depth))
              return prev;
            const next = prev.filter((l) => l.multipv !== parsed.multipv);
            next.push(parsed);
            next.sort((a, b) => a.multipv - b.multipv);
            return next;
          });
        }
      };
      worker.postMessage('uci');
      worker.postMessage('setoption name Threads value 1');
      worker.postMessage('setoption name Hash value 32');
      workerRef.current = worker;
      return worker;
    } catch {
      setFailed(true);
      return null;
    }
  }, [pump]);

  useEffect(() => {
    ensureWorker();
    return () => {
      // Drop pending searches: their promises can never resolve once the worker
      // is gone, and a stale busy flag would block every later search.
      workerRef.current?.terminate();
      workerRef.current = null;
      queueRef.current = [];
      busyRef.current = false;
    };
  }, [ensureWorker]);

  const search = useCallback(
    (commands: string[]): Promise<string> =>
      new Promise((resolve) => {
        queueRef.current.push({ commands, resolve });
        pump();
      }),
    [pump],
  );

  /** Best move for bot play at a given level. */
  const bestMove = useCallback(
    (fen: string, level: number): Promise<string> => {
      const cfg = BOT_LEVELS[level] ?? BOT_LEVELS[3];
      return search([
        'ucinewgame',
        'position fen ' + fen,
        `setoption name Skill Level value ${cfg.skill}`,
        `setoption name UCI_LimitStrength value ${cfg.elo <= 2400 ? 'true' : 'false'}`,
        `setoption name UCI_Elo value ${cfg.elo}`,
        `go movetime ${cfg.movetime}`,
      ]);
    },
    [search],
  );

  /** Free analysis with MultiPV and a depth cap. */
  const analyze = useCallback(
    (fen: string, opts: { multipv?: number; depth?: number } = {}): Promise<string> => {
      const { multipv = 1, depth: maxDepth = 18 } = opts;
      return search([
        'ucinewgame',
        'position fen ' + fen,
        `setoption name MultiPV value ${multipv}`,
        `setoption name UCI_LimitStrength value false`,
        `go depth ${maxDepth}`,
      ]);
    },
    [search],
  );

  const stop = useCallback(() => {
    workerRef.current?.postMessage('stop');
  }, []);

  return { ready, failed, lines, depth, bestMove, analyze, stop };
}

export type EngineApi = ReturnType<typeof useEngine>;
