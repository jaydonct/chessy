import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GameView } from '@/features/play/GameView';
import { useGame } from '@/features/play/useGame';
import { useEngine } from '@/lib/engine/useEngine';
import type { Color, PieceSymbol, Square } from '@/lib/chess/game';
import { Button } from '@/components/ui/Button';

const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function PlayComputer() {
  const [params] = useSearchParams();
  const startFen = params.get('fen') ?? undefined;
  const [level, setLevel] = useState(3);
  const [humanColor, setHumanColor] = useState<Color>('w');
  const [seed, setSeed] = useState(0);

  return (
    <ComputerGame
      key={`${level}-${humanColor}-${seed}-${startFen ?? ''}`}
      level={level}
      humanColor={humanColor}
      startFen={startFen}
      onRestart={() => setSeed((s) => s + 1)}
      onLevel={setLevel}
      onColorFlag={() => setHumanColor((c) => (c === 'w' ? 'b' : 'w'))}
    />
  );
}

function ComputerGame({
  level,
  humanColor,
  startFen,
  onRestart,
  onLevel,
  onColorFlag,
}: {
  level: number;
  humanColor: Color;
  startFen?: string;
  onRestart: () => void;
  onLevel: (l: number) => void;
  onColorFlag: () => void;
}) {
  const game = useGame({ timeControl: null, startFen });
  const { bestMove } = useEngine();
  const { state, result, makeMove } = game;
  const thinking = useRef(false);

  useEffect(() => {
    if (result || state.turn === humanColor || thinking.current) return;
    thinking.current = true;
    let cancelled = false;
    void bestMove(state.fen, level).then((uci) => {
      thinking.current = false;
      if (cancelled || !uci || uci.length < 4) return;
      makeMove(
        uci.slice(0, 2) as Square,
        uci.slice(2, 4) as Square,
        (uci[4] as PieceSymbol | undefined) ?? undefined,
      );
    });
    return () => {
      cancelled = true;
    };
  }, [state.fen, state.turn, result, humanColor, level, bestMove, makeMove]);

  return (
    <GameView
      game={game}
      topName={humanColor === 'w' ? `Computer (level ${level})` : 'You'}
      bottomName={humanColor === 'w' ? 'You' : `Computer (level ${level})`}
      movableColor={humanColor}
      onNewGame={onRestart}
      extraControls={
        <div className="flex flex-wrap gap-1">
          {LEVELS.map((l) => (
            <Button
              key={l}
              variant={l === level ? 'primary' : 'ghost'}
              className="px-2 py-1 text-xs"
              onClick={() => onLevel(l)}
            >
              {l}
            </Button>
          ))}
          <Button variant="ghost" className="px-2 py-1 text-xs" onClick={onColorFlag}>
            Switch color
          </Button>
        </div>
      }
    />
  );
}
