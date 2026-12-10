import { useMemo, useState } from 'react';
import { random960Fen } from '@shared/chess960';
import { GameView } from '@/features/play/GameView';
import { useGame } from '@/features/play/useGame';
import { TIME_CONTROLS } from '@/lib/clock/clock';
import { Button } from '@/components/ui/Button';

const PRESETS = ['bullet-1+0', 'blitz-3+0', 'blitz-5+0', 'rapid-10+0'] as const;

export default function PlayLocal() {
  const [preset, setPreset] = useState<(typeof PRESETS)[number]>('blitz-5+0');
  const [variant, setVariant] = useState<'standard' | 'chess960'>('standard');
  const [seed, setSeed] = useState(0);

  return (
    <LocalGame
      key={`${preset}-${variant}-${seed}`}
      preset={preset}
      variant={variant}
      seed={seed}
      onRestart={() => setSeed((s) => s + 1)}
      onPreset={setPreset}
      onVariant={setVariant}
    />
  );
}

function LocalGame({
  preset,
  variant,
  seed,
  onRestart,
  onPreset,
  onVariant,
}: {
  preset: (typeof PRESETS)[number];
  variant: 'standard' | 'chess960';
  seed: number;
  onRestart: () => void;
  onPreset: (p: (typeof PRESETS)[number]) => void;
  onVariant: (v: 'standard' | 'chess960') => void;
}) {
  const startFen = useMemo(
    () => (variant === 'chess960' ? random960Fen() : undefined),
    // A fresh layout per game, seeded by the restart counter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [variant, seed],
  );
  const game = useGame({ timeControl: TIME_CONTROLS[preset], startFen });
  return (
    <GameView
      game={game}
      topName="Black"
      bottomName="White"
      onNewGame={onRestart}
      extraControls={
        <div className="flex flex-wrap gap-1">
          {(['standard', 'chess960'] as const).map((v) => (
            <Button
              key={v}
              variant={v === variant ? 'primary' : 'ghost'}
              className="px-2 py-1 text-xs"
              onClick={() => onVariant(v)}
            >
              {v === 'chess960' ? 'Chess960' : 'Standard'}
            </Button>
          ))}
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
