import { memo } from 'react';
import type { Color, PieceSymbol, Square } from '@/lib/chess/game';
import { pieceUrl, type PieceSet } from './boardSettings';

interface CellData {
  color: Color;
  type: PieceSymbol;
}

export interface SquareCellProps {
  square: Square;
  file: string;
  rank: number;
  cell: CellData | null;
  light: boolean;
  theme: { light: string; dark: string };
  pieceSet: PieceSet;
  selected: boolean;
  dest: boolean;
  capture: boolean;
  last: boolean;
  check: boolean;
  marked: boolean;
  premove: boolean;
  showCoords: boolean;
  rankLabel?: string;
  fileLabel?: string;
  dragging: boolean;
  dragOver: boolean;
  slideDx?: number;
  slideDy?: number;
  slideMs?: number;
  onPointerDown: () => void;
  onPointerEnter: () => void;
  onPointerUp: () => void;
  onClick: () => void;
  onRightDown: () => void;
  onRightUp: () => void;
}

export const SquareCell = memo(function SquareCell(p: SquareCellProps) {
  const { cell, square } = p;
  return (
    <div
      role="gridcell"
      tabIndex={0}
      aria-label={`${square}${cell ? ` ${cell.color === 'w' ? 'white' : 'black'} ${cell.type}` : ''}`}
      aria-selected={p.selected}
      onClick={p.onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          p.onClick();
        }
      }}
      onPointerDown={(e) => {
        if (e.button === 2) p.onRightDown();
        else if (e.button === 0) p.onPointerDown();
      }}
      onPointerEnter={p.onPointerEnter}
      onPointerUp={(e) => {
        if (e.button === 2) p.onRightUp();
        else if (e.button === 0) p.onPointerUp();
      }}
      onContextMenu={(e) => e.preventDefault()}
      className="relative cursor-pointer outline-none"
      style={{ background: p.light ? p.theme.light : p.theme.dark }}
    >
      {p.last && <div className="pointer-events-none absolute inset-0 bg-yellow-400/40" />}
      {p.check && (
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(255,60,60,0.85)_10%,transparent_70%)]" />
      )}
      {p.selected && <div className="pointer-events-none absolute inset-0 bg-yellow-300/50" />}
      {p.marked && <div className="pointer-events-none absolute inset-0 bg-red-500/50" />}
      {p.premove && (
        <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(45deg,rgba(120,170,255,0.45)_0_6px,transparent_6px_12px)]" />
      )}
      {p.dragOver && (
        <div className="pointer-events-none absolute inset-0 ring-2 ring-inset ring-white/70" />
      )}
      {cell && (
        <img
          src={pieceUrl(p.pieceSet, cell.color, cell.type)}
          alt=""
          draggable={false}
          className={`absolute inset-0 h-full w-full p-[6%] ${
            p.dragging ? 'opacity-50' : ''
          } ${cell.type === 'n' || cell.type === 'b' ? 'scale-[0.95]' : ''}`}
          style={
            p.slideMs !== undefined
              ? {
                  animation: `piece-slide ${p.slideMs}ms ease-out`,
                  ['--dx' as string]: `${p.slideDx ?? 0}%`,
                  ['--dy' as string]: `${p.slideDy ?? 0}%`,
                }
              : undefined
          }
        />
      )}
      {p.dest && !p.capture && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-1/3 w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/25" />
      )}
      {p.dest && p.capture && (
        <div className="pointer-events-none absolute inset-0 rounded-full ring-[6px] ring-inset ring-black/25" />
      )}
      {p.showCoords && p.rankLabel && (
        <span
          className="pointer-events-none absolute left-0.5 top-0.5 text-[9px] font-semibold"
          style={{ color: p.light ? p.theme.dark : p.theme.light }}
        >
          {p.rankLabel}
        </span>
      )}
      {p.showCoords && p.fileLabel && (
        <span
          className="pointer-events-none absolute bottom-0.5 right-0.5 text-[9px] font-semibold"
          style={{ color: p.light ? p.theme.dark : p.theme.light }}
        >
          {p.fileLabel}
        </span>
      )}
    </div>
  );
});

function squareCenter(sq: Square, orientation: Color): { x: number; y: number } {
  const file = sq.charCodeAt(0) - 97; // 0..7
  const rank = Number(sq[1]) - 1; // 0..7
  const x = orientation === 'w' ? file : 7 - file;
  const y = orientation === 'w' ? 7 - rank : rank;
  return { x: (x + 0.5) * 12.5, y: (y + 0.5) * 12.5 };
}

export function Arrows({
  arrows,
  orientation,
}: {
  arrows: { from: Square; to: Square; color?: string }[];
  orientation: Color;
}) {
  if (arrows.length === 0) return null;
  return (
    <svg
      viewBox="0 0 100 100"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
    >
      <defs>
        {arrows.map((a, i) => (
          <marker
            key={i}
            id={`arrowhead-${i}`}
            markerWidth="4"
            markerHeight="4"
            refX="2"
            refY="2"
            orient="auto"
          >
            <path d="M0,0 L4,2 L0,4 z" fill={a.color ?? 'rgba(255,170,0,0.85)'} />
          </marker>
        ))}
      </defs>
      {arrows.map((a, i) => {
        const from = squareCenter(a.from, orientation);
        const to = squareCenter(a.to, orientation);
        return (
          <line
            key={i}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke={a.color ?? 'rgba(255,170,0,0.85)'}
            strokeWidth="2.4"
            strokeLinecap="round"
            markerEnd={`url(#arrowhead-${i})`}
          />
        );
      })}
    </svg>
  );
}

export function PromotionDialog({
  color,
  pieceSet,
  onPick,
  onCancel,
}: {
  color: Color;
  pieceSet: PieceSet;
  onPick: (piece: PieceSymbol) => void;
  onCancel: () => void;
}) {
  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center bg-black/50"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-label="Choose promotion piece"
        className="flex gap-2 rounded-xl bg-surface-2 p-3 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {(['q', 'r', 'b', 'n'] as PieceSymbol[]).map((piece) => (
          <button
            key={piece}
            onClick={() => onPick(piece)}
            aria-label={`Promote to ${piece}`}
            className="h-14 w-14 rounded-lg hover:bg-surface-3"
          >
            <img src={pieceUrl(pieceSet, color, piece)} alt="" className="h-full w-full" />
          </button>
        ))}
      </div>
    </div>
  );
}
