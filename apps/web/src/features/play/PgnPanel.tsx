import { useState } from 'react';
import { Button } from '@/components/ui/Button';

export function PgnPanel({ pgn, fen }: { pgn: string; fen: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState('');

  const copy = async (text: string, kind: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(''), 1500);
    } catch {
      setCopied('copy failed');
    }
  };

  return (
    <div className="rounded-xl border border-line bg-surface-2 p-3 text-sm">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between font-medium"
        aria-expanded={open}
      >
        Import / Export
        <span className="text-content-muted">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="mt-2 space-y-2">
          <textarea
            readOnly
            value={pgn}
            aria-label="PGN"
            className="h-24 w-full resize-none rounded bg-surface-3 p-2 font-mono text-xs"
          />
          <div className="flex flex-wrap gap-1">
            <Button className="px-2 py-1 text-xs" onClick={() => void copy(pgn, 'PGN copied')}>
              Copy PGN
            </Button>
            <Button
              variant="secondary"
              className="px-2 py-1 text-xs"
              onClick={() => void copy(fen, 'FEN copied')}
            >
              Copy FEN
            </Button>
            <Button
              variant="secondary"
              className="px-2 py-1 text-xs"
              onClick={() => {
                const blob = new Blob([pgn], { type: 'application/x-chess-pgn' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'chessarena-game.pgn';
                a.click();
              }}
            >
              Download
            </Button>
          </div>
          {copied && <p className="text-xs text-accent">{copied}</p>}
        </div>
      )}
    </div>
  );
}
