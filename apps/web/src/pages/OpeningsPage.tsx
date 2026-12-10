import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Chess } from 'chess.js';
import { Board } from '@/features/board/Board';

interface Opening {
  eco: string;
  name: string;
  pgn: string;
}

export default function OpeningsPage() {
  const [openings, setOpenings] = useState<Opening[]>([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Opening | null>(null);
  const [ply, setPly] = useState(0);

  useEffect(() => {
    void fetch('/data/openings.json')
      .then((r) => r.json() as Promise<Opening[]>)
      .then(setOpenings)
      .catch(() => setOpenings([]));
  }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return openings.filter(
      (o) => o.name.toLowerCase().includes(q) || o.eco.toLowerCase().includes(q),
    );
  }, [openings, query]);

  const fens = useMemo(() => {
    if (!selected) return [];
    const chess = new Chess();
    try {
      chess.loadPgn(selected.pgn);
    } catch {
      return [];
    }
    const history = chess.history({ verbose: true });
    return [new Chess().fen(), ...history.map((m) => m.after)];
  }, [selected]);

  useEffect(() => {
    setPly(Math.max(0, fens.length - 1));
  }, [fens]);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 lg:flex-row">
      <div className="w-full lg:w-96">
        <h1 className="mb-3 text-xl font-bold">Openings</h1>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or ECO code…"
          className="mb-3 w-full rounded-lg bg-surface-3 px-3 py-2 text-sm"
          aria-label="Search openings"
        />
        <div className="scrollbar-thin max-h-[28rem] space-y-1 overflow-y-auto pr-1">
          {filtered.slice(0, 200).map((o) => (
            <button
              key={`${o.eco}-${o.name}`}
              onClick={() => setSelected(o)}
              className={`block w-full rounded px-2 py-1 text-left text-sm ${
                selected === o ? 'bg-accent/25' : 'hover:bg-surface-3'
              }`}
            >
              <span className="font-mono text-xs text-content-muted">{o.eco}</span> {o.name}
            </button>
          ))}
          {filtered.length === 0 && <p className="text-sm text-content-muted">No matches.</p>}
        </div>
      </div>

      <div className="flex-1">
        {selected && fens.length > 0 ? (
          <>
            <h2 className="mb-1 font-bold">
              {selected.eco} · {selected.name}
            </h2>
            <p className="mb-2 font-mono text-xs text-content-muted">{selected.pgn}</p>
            <div className="max-w-md">
              <Board
                fen={fens[ply]}
                movable={ply < fens.length - 1 ? (ply % 2 === 0 ? 'w' : 'b') : null}
                onMove={(from, to) => {
                  // Any move that continues the line advances the explorer.
                  const next = fens[ply + 1];
                  if (!next) return false;
                  const chess = new Chess(fens[ply]);
                  if (!chess.move({ from, to, promotion: 'q' })) return false;
                  if (chess.fen() !== next) return false;
                  setPly((p) => p + 1);
                  return true;
                }}
              />
            </div>
            <div className="mt-2 flex gap-2">
              <button
                className="rounded bg-surface-3 px-2 py-1 text-xs disabled:opacity-50"
                onClick={() => setPly((p) => Math.max(0, p - 1))}
                disabled={ply === 0}
              >
                Back
              </button>
              <button
                className="rounded bg-surface-3 px-2 py-1 text-xs disabled:opacity-50"
                onClick={() => setPly((p) => Math.min(fens.length - 1, p + 1))}
                disabled={ply >= fens.length - 1}
              >
                Next →
              </button>
              <Link
                to={`/play/computer?fen=${encodeURIComponent(fens[ply])}`}
                className="rounded bg-surface-3 px-2 py-1 text-xs text-accent hover:bg-line"
              >
                Play this line vs computer
              </Link>
            </div>
          </>
        ) : (
          <p className="text-content-muted">Pick an opening to step through it.</p>
        )}
      </div>
    </div>
  );
}
