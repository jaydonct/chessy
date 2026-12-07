import { useState } from 'react';
import { Chess } from 'chess.js';
import { Button } from '@/components/ui/Button';

/** Accepts a FEN or PGN string and returns the resulting FEN. */
export function textToFen(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const chess = new Chess();
  // FEN starts with the board field; PGN starts with tags or moves.
  const looksFen = /^[rnbqkpRNBQKP1-8/]+ [wb] /.test(trimmed);
  try {
    if (looksFen) {
      chess.load(trimmed);
    } else {
      chess.loadPgn(trimmed);
    }
    return chess.fen();
  } catch {
    return null;
  }
}

export function ImportBox({ onLoad }: { onLoad: (fen: string) => void }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const load = (value: string) => {
    const fen = textToFen(value);
    if (!fen) {
      setError('Could not read that PGN or FEN.');
      return;
    }
    setError('');
    onLoad(fen);
  };

  return (
    <div className="rounded-xl border border-line bg-surface-2 p-3 text-sm">
      <label className="mb-1 block font-medium" htmlFor="import-box">
        Import PGN or FEN
      </label>
      <textarea
        id="import-box"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste PGN or FEN here…"
        className="h-20 w-full resize-none rounded bg-surface-3 p-2 font-mono text-xs"
      />
      <div className="mt-2 flex flex-wrap gap-2">
        <Button className="px-2 py-1 text-xs" onClick={() => load(text)}>
          Load
        </Button>
        <label className="cursor-pointer rounded-lg bg-surface-3 px-2 py-1 text-xs hover:bg-line">
          Upload .pgn
          <input
            type="file"
            accept=".pgn,text/plain"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              void file.text().then((t) => {
                setText(t);
                load(t);
              });
            }}
          />
        </label>
      </div>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
