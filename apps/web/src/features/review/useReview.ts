import { useCallback, useState } from 'react';
import { Chess } from 'chess.js';
import { evaluatePositions } from '@/lib/review/analyze';
import { accuracy, classifyMove, type MoveClass } from '@/lib/review/classify';
import { givesMaterial, inBook, loadBook } from '@/lib/review/hints';

export interface ReviewedMove {
  index: number;
  san: string;
  uci: string;
  color: 'w' | 'b';
  fenAfter: string;
  cpBefore: number;
  cpAfter: number;
  loss: number;
  cls: MoveClass;
}

export interface ReviewResult {
  moves: ReviewedMove[];
  fens: string[];
  whiteAccuracy: number;
  blackAccuracy: number;
}

export function useReview() {
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [review, setReview] = useState<ReviewResult | null>(null);

  const run = useCallback(async (pgn: string, depth = 12) => {
    const chess = new Chess();
    chess.loadPgn(pgn);
    const history = chess.history({ verbose: true });
    const startFen = history.length > 0 ? history[0].before : chess.fen();
    const fens = [startFen, ...history.map((m) => m.after)];

    setRunning(true);
    setProgress(0);
    const evals = await evaluatePositions(fens, depth, (done, total) =>
      setProgress(Math.round((done / total) * 100)),
    );
    if (evals.length !== fens.length) {
      setRunning(false);
      setReview(null);
      return;
    }

    const book = await loadBook();
    const moves: ReviewedMove[] = history.map((m, i) => {
      const turn = m.color;
      // eval before / after from the mover's perspective
      const cpBefore = turn === 'w' ? evals[i].cp : -evals[i].cp;
      const cpAfter = turn === 'w' ? evals[i + 1].cp : -evals[i + 1].cp;
      const isBest = evals[i].bestMove === `${m.from}${m.to}${m.promotion ?? ''}`;
      const loss = Math.max(0, cpBefore - cpAfter);
      const sacrifice = givesMaterial(new Chess(m.after), m);
      return {
        index: i,
        san: m.san,
        uci: `${m.from}${m.to}${m.promotion ?? ''}`,
        color: turn,
        fenAfter: m.after,
        cpBefore,
        cpAfter,
        loss,
        cls: classifyMove(
          cpBefore,
          cpAfter,
          isBest,
          inBook(
            book,
            history.slice(0, i + 1).map((h) => h.san),
          ),
          sacrifice,
        ),
      };
    });

    setReview({
      moves,
      fens,
      whiteAccuracy: accuracy(moves.filter((m) => m.color === 'w').map((m) => m.loss)),
      blackAccuracy: accuracy(moves.filter((m) => m.color === 'b').map((m) => m.loss)),
    });
    setRunning(false);
    setProgress(100);
  }, []);

  return { run, progress, running, review };
}
