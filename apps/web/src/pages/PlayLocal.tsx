import { useState } from 'react';
import { GameView } from '@/features/play/GameView';
import { useGame } from '@/features/play/useGame';
import { TIME_CONTROLS } from '@/lib/clock/clock';
import { Button } from '@/components/ui/Button';

const PRESETS = ['bullet-1+0', 'blitz-3+0', 'blitz-5+0', 'rapid-10+0'] as const;

export default function PlayLocal() {
  const [preset, setPreset] = useState<(typeof PRESETS)[number]>('blitz-5+0');
  const [seed, setSeed] = useState(0);

  return (
    <LocalGame
      key={`${preset}-${seed}`}
      preset={preset}
      onRestart={() => setSeed((s) => s + 1)}
      onPreset={setPreset}
    />
  );
}

function LocalGame({
  preset,
  onRestart,
  onPreset,
}: {
  preset: (typeof PRESETS)[number];
  onRestart: () => void;
  onPreset: (p: (typeof PRESETS)[number]) => void;
}) {
  const game = useGame({ timeControl: TIME_CONTROLS[preset] });
  return (
    <GameView
      game={game}
      topName="Black"
      bottomName="White"
      onNewGame={onRestart}
      extraControls={
        <div className="flex flex-wrap gap-1">
          {PRESETS.map((p) => (
            <Button
              key={p}
              variant={p === preset ? 'primary' : 'ghost'}
              className="px-2 py-1 text-xs"
              onClick={() => onPreset(p)}
            >
              {p.replace('-', ' ')}
            </Button>
          ))}
        </div>
      }
    />
  );
}
