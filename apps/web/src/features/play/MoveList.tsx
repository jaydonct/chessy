import type { HistoryEntry } from '@/lib/chess/game';

const FIGURINE: Record<string, string> = {
  k: 'K',
  q: 'Q',
  r: 'R',
  b: 'B',
  n: 'N',
  p: '',
};

function figurine(san: string): string {
  const first = san[0];
  return FIGURINE[first] !== undefined && FIGURINE[first] !== ''
    ? FIGURINE[first] + san.slice(1)
    : san;
}

export function MoveList({
  history,
  current,
  onSelect,
}: {
  history: HistoryEntry[];
  current: number;
  onSelect: (index: number) => void;
}) {
  const rows: { index: number; white?: HistoryEntry; black?: HistoryEntry }[] = [];
  history.forEach((entry, i) => {
    const rowIndex = Math.floor(i / 2);
    rows[rowIndex] ??= { index: rowIndex };
    if (i % 2 === 0) rows[rowIndex].white = entry;
    else rows[rowIndex].black = entry;
  });

  return (
    <div className="scrollbar-thin max-h-[420px] overflow-y-auto text-sm">
      {rows.length === 0 && <p className="p-2 text-content-muted">No moves yet.</p>}
      <table className="w-full">
        <tbody>
          {rows.map((row) => (
            <tr key={row.index} className="odd:bg-surface-3/40">
              <td className="w-8 px-2 py-1 text-right text-content-muted">{row.index + 1}.</td>
              {[row.white, row.black].map((entry, i) =>
                entry ? (
                  <td key={i} className="px-1 py-1">
                    <button
                      onClick={() =>
                        onSelect(entry === row.white ? row.index * 2 : row.index * 2 + 1)
                      }
                      className={`w-full rounded px-2 py-0.5 text-left ${
                        current === (entry === row.white ? row.index * 2 : row.index * 2 + 1)
                          ? 'bg-accent/30 text-content'
                          : 'hover:bg-surface-3'
                      }`}
                    >
                      {figurine(entry.san)}
                    </button>
                  </td>
                ) : (
                  <td key={i} />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
