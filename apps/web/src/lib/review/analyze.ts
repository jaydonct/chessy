// Sequential position analysis for game review on a dedicated worker,
// so it never competes with the play/analysis engine queue.
export interface PositionEval {
  /** Centipawns from white's perspective; mates mapped to ±100000. */
  cp: number;
  bestMove: string;
}

const MATE = 100_000;

export function evaluatePositions(
  fens: string[],
  depth: number,
  onProgress?: (done: number, total: number) => void,
): Promise<PositionEval[]> {
  if (typeof Worker === 'undefined' || fens.length === 0) return Promise.resolve([]);
  const worker = new Worker('/stockfish/stockfish.js');
  const results: PositionEval[] = [];
  let index = 0;

  return new Promise((resolve) => {
    let lastCp = 0;

    const runNext = () => {
      if (index >= fens.length) {
        worker.terminate();
        resolve(results);
        return;
      }
      onProgress?.(index, fens.length);
      worker.postMessage('ucinewgame');
      worker.postMessage('position fen ' + fens[index]);
      worker.postMessage(`go depth ${depth}`);
    };

    worker.onmessage = (e: MessageEvent) => {
      const line = typeof e.data === 'string' ? e.data : String(e.data);
      if (line === 'uciok') {
        worker.postMessage('setoption name MultiPV value 1');
        runNext();
        return;
      }
      if (line.startsWith('info') && line.includes(' pv ')) {
        lastCp = parseScoreCp(line, fens[index].split(' ')[1]);
      }
      if (line.startsWith('bestmove')) {
        results.push({ cp: lastCp, bestMove: line.split(/\s+/)[1] ?? '' });
        index += 1;
        runNext();
      }
    };

    worker.postMessage('uci');
  });
}

/** cp score on `line`, normalized to white's perspective. */
export function parseScoreCp(line: string, turn: string): number {
  const mate = line.match(/score mate (-?\d+)/);
  const cp = line.match(/score cp (-?\d+)/);
  let value = 0;
  if (mate) {
    const m = Number(mate[1]);
    value = m > 0 ? MATE - Math.abs(m) : -MATE + Math.abs(m);
  } else if (cp) {
    value = Number(cp[1]);
  }
  return turn === 'w' ? value : -value;
}
