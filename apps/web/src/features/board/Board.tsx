import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import type { Color, PieceSymbol, Square } from '@/lib/chess/game';
import { BOARD_THEMES, pieceUrl, useBoardSettings } from './boardSettings';
import { Arrows, PromotionDialog, SquareCell } from './BoardParts';

export interface BoardProps {
  fen: string;
  orientation?: Color;
  /** Which side the user may move, if any. */
  movable?: Color | null;
  onMove?: (from: Square, to: Square, promotion?: PieceSymbol) => boolean;
  lastMove?: { from: Square; to: Square } | null;
  checkSquare?: Square | null;
  hintMoves?: Square[];
  arrows?: { from: Square; to: Square; color?: string }[];
  /** Whose turn it is not, but who may still queue a premove (online play). */
  premoveColor?: Color | null;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const Board = memo(function Board({
  fen,
  orientation = 'w',
  movable = 'w',
  onMove,
  lastMove,
  checkSquare,
  hintMoves = [],
  arrows = [],
  premoveColor = null,
}: BoardProps) {
  const settings = useBoardSettings();
  // A bad or missing FEN must never throw: the whole app unmounts with it.
  const chess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);
  const [selected, setSelected] = useState<Square | null>(null);
  const [dragFrom, setDragFrom] = useState<Square | null>(null);
  const [dragOver, setDragOver] = useState<Square | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [promotion, setPromotion] = useState<{ from: Square; to: Square } | null>(null);
  const [marks, setMarks] = useState<Set<string>>(new Set());
  const [premove, setPremove] = useState<{ from: Square; to: Square } | null>(null);
  const [userArrows, setUserArrows] = useState<{ from: Square; to: Square }[]>([]);
  const [rightDrag, setRightDrag] = useState<Square | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const draggedRef = useRef(false);
  /** Square selected by the pointerdown that opened the current click. */
  const justSelectedRef = useRef<Square | null>(null);

  useEffect(() => setSelected(null), [fen]);

  // Slide animation: track the previous fen so the piece only animates when a
  // move arrived, not on first render or history jumps.
  const prevFen = useRef<string | null>(null);
  const animateMove = prevFen.current !== null && prevFen.current !== fen;
  useEffect(() => {
    prevFen.current = fen;
  }, [fen]);

  const board = chess.board();
  const files = orientation === 'w' ? FILES : [...FILES].reverse();
  const ranks = orientation === 'w' ? [...RANKS].reverse() : RANKS;

  const legalDests = useMemo(() => {
    if (!selected) return new Map<Square, boolean>();
    const map = new Map<Square, boolean>();
    for (const m of chess.moves({ square: selected, verbose: true })) {
      map.set(m.to, Boolean(m.captured));
    }
    return map;
  }, [chess, selected]);

  const isPromotion = useCallback(
    (from: Square, to: Square) =>
      chess.moves({ square: from, verbose: true }).some((m) => m.to === to && m.promotion),
    [chess],
  );

  const attemptMove = useCallback(
    (from: Square, to: Square, promo?: PieceSymbol) => {
      if (!onMove) return;
      if (isPromotion(from, to) && !promo) {
        setPromotion({ from, to });
        return;
      }
      onMove(from, to, promo);
      setSelected(null);
    },
    [onMove, isPromotion],
  );

  const premoving = premoveColor !== null && premoveColor !== chess.turn();
  const canAct = premoving || (movable !== null && movable === chess.turn());

  // Play a queued premove as soon as it becomes our turn. If it is illegal after
  // the opponent's reply, onMove rejects it and the premove is dropped.
  useEffect(() => {
    if (!premove || !onMove || premoving) return;
    onMove(premove.from, premove.to, isPromotion(premove.from, premove.to) ? 'q' : undefined);
    setPremove(null);
  }, [premove, premoving, onMove, isPromotion]);

  /** Square under a pointer event, from the grid's own geometry. */
  const squareAt = useCallback(
    (clientX: number, clientY: number): Square | null => {
      const rect = gridRef.current?.getBoundingClientRect();
      if (!rect) return null;
      const col = Math.floor(((clientX - rect.left) / rect.width) * 8);
      const row = Math.floor(((clientY - rect.top) / rect.height) * 8);
      if (col < 0 || col > 7 || row < 0 || row > 7) return null;
      const file = files[col];
      const rank = ranks[row];
      return file && rank ? (`${file}${rank}` as Square) : null;
    },
    [files, ranks],
  );

  /**
   * Click on a square: select my piece and show its moves, or play a move if a
   * piece is already selected. Clicking the same piece again deselects it.
   */
  const handleSquare = (square: Square, pieceColor: Color | undefined) => {
    if (promotion) return;
    // pointerdown already selected this piece; a plain click on it must not
    // immediately deselect it again.
    if (justSelectedRef.current === square) {
      justSelectedRef.current = null;
      return;
    }
    if (premove) {
      if (square === premove.from || square === premove.to) setPremove(null);
      return;
    }
    if (premoving) {
      if (pieceColor === premoveColor) {
        setSelected(selected === square ? null : square);
        return;
      }
      if (selected && selected !== square) {
        setPremove({ from: selected, to: square });
        setSelected(null);
      }
      return;
    }
    if (selected && legalDests.has(square)) {
      attemptMove(selected, square);
      return;
    }
    // My own piece: select it, or deselect when it is already selected.
    if (canAct && pieceColor === (premoving ? premoveColor : movable)) {
      setSelected(selected === square ? null : square);
      return;
    }
    setSelected(null);
  };

  const theme = BOARD_THEMES[settings.theme];
  const dests = new Set<Square>(
    settings.showLegalMoves ? [...legalDests.keys(), ...hintMoves] : hintMoves,
  );
  const showCoords = settings.coordinates;
  const allArrows = [...arrows, ...userArrows.map((a) => ({ ...a, color: 'rgba(255,170,0,0.7)' }))];
  const boardScale = settings.boardSize / 100;

  const cellAt = (sq: Square) => {
    const fileIndex = FILES.indexOf(sq[0] as (typeof FILES)[number]);
    const rank = Number(sq[1]);
    return board[8 - rank]?.[fileIndex] ?? null;
  };
  const draggedCell = dragFrom ? cellAt(dragFrom) : null;

  const onPointerDown = (e: React.PointerEvent) => {
    const square = squareAt(e.clientX, e.clientY);
    if (!square) return;
    if (e.button === 2) {
      setRightDrag(square);
      return;
    }
    if (e.button !== 0) return;
    const cell = cellAt(square);
    const mine = cell?.color && cell.color === (premoving ? premoveColor : movable);
    if (mine && canAct) {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      draggedRef.current = false;
      justSelectedRef.current = square;
      setDragFrom(square);
      setDragPos({ x: e.clientX, y: e.clientY });
      setSelected(square);
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragFrom) return;
    draggedRef.current = true;
    setDragPos({ x: e.clientX, y: e.clientY });
    setDragOver(squareAt(e.clientX, e.clientY));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (e.button === 2) {
      const square = squareAt(e.clientX, e.clientY);
      if (rightDrag && square && rightDrag !== square) {
        setUserArrows((prev) => {
          const exists = prev.some((a) => a.from === rightDrag && a.to === square);
          if (exists) return prev.filter((a) => !(a.from === rightDrag && a.to === square));
          return [...prev, { from: rightDrag, to: square }];
        });
      } else if (rightDrag) {
        setMarks((prev) => {
          const next = new Set(prev);
          if (next.has(rightDrag)) next.delete(rightDrag);
          else next.add(rightDrag);
          return next;
        });
      }
      setRightDrag(null);
      return;
    }
    if (e.button !== 0) return;
    const square = squareAt(e.clientX, e.clientY);
    const wasDrag = dragFrom;
    setDragFrom(null);
    setDragPos(null);
    setDragOver(null);
    // A click is handled by onClick; only a real drag plays a move here.
    if (wasDrag && square && square !== wasDrag) {
      if (premoving) {
        setPremove({ from: wasDrag, to: square });
        setSelected(null);
      } else if (legalDests.has(square)) {
        attemptMove(wasDrag, square);
      }
    }
    // Suppress the synthetic click that follows a drag, so it cannot undo the
    // selection we just made.
    if (draggedRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <div
      className="board-frame relative mx-auto w-full select-none"
      style={{ maxWidth: `${boardScale * 100}%` }}
    >
      <div
        ref={gridRef}
        role="grid"
        aria-label="Chess board"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onContextMenu={(e) => e.preventDefault()}
        className="grid aspect-square h-full w-full cursor-pointer touch-none grid-cols-8 grid-rows-8 overflow-hidden rounded-[8px]"
      >
        {ranks.map((rank) =>
          files.map((file) => {
            const square = `${file}${rank}` as Square;
            const fileIndex = FILES.indexOf(file);
            const cell = board[8 - rank][fileIndex];
            const isLight = (fileIndex + rank) % 2 === 1;
            const isSelected = selected === square;
            const isDest = dests.has(square);
            const isCapture = Boolean(legalDests.get(square));
            const isLast = lastMove && (lastMove.from === square || lastMove.to === square);

            // Slide the arriving piece in from its origin square.
            let slideDx: number | undefined;
            let slideDy: number | undefined;
            if (animateMove && lastMove && lastMove.to === square) {
              const toFile = FILES.indexOf(lastMove.to[0] as (typeof FILES)[number]);
              const fromFile = FILES.indexOf(lastMove.from[0] as (typeof FILES)[number]);
              const toRank = Number(lastMove.to[1]);
              const fromRank = Number(lastMove.from[1]);
              const dx = fromFile - toFile;
              const dy = fromRank - toRank;
              slideDx = orientation === 'w' ? dx * 100 : -dx * 100;
              slideDy = orientation === 'w' ? -dy * 100 : dy * 100;
            }

            return (
              <SquareCell
                key={square}
                square={square}
                file={file}
                rank={rank}
                cell={cell}
                light={isLight}
                theme={theme}
                pieceSet={settings.pieceSet}
                selected={isSelected}
                dest={isDest}
                capture={isCapture}
                last={Boolean(isLast)}
                check={checkSquare === square}
                marked={marks.has(square)}
                premove={premove !== null && (premove.from === square || premove.to === square)}
                showCoords={showCoords}
                rankLabel={file === files[0] ? String(rank) : undefined}
                fileLabel={rank === ranks[ranks.length - 1] ? file : undefined}
                dragging={dragFrom === square}
                dragOver={dragOver === square}
                slideDx={slideDx}
                slideDy={slideDy}
                slideMs={
                  slideDx !== undefined && settings.moveAnimation > 0
                    ? settings.moveAnimation
                    : undefined
                }
                onActivate={() => handleSquare(square, cell?.color)}
              />
            );
          }),
        )}
      </div>
      {draggedCell && dragPos && (
        <img
          src={pieceUrl(settings.pieceSet, draggedCell.color, draggedCell.type)}
          alt=""
          aria-hidden
          draggable={false}
          className="pointer-events-none fixed z-50 h-[12.5%] w-[12.5%] -translate-x-1/2 -translate-y-1/2 drop-shadow-lg"
          style={{
            left: dragPos.x,
            top: dragPos.y,
            maxWidth: `${(gridRef.current?.getBoundingClientRect().width ?? 0) / 8}px`,
            maxHeight: `${(gridRef.current?.getBoundingClientRect().width ?? 0) / 8}px`,
          }}
        />
      )}
      <Arrows arrows={allArrows} orientation={orientation} />
      <span className="sr-only" aria-live="polite">
        {lastMove ? `Last move ${lastMove.from} to ${lastMove.to}` : ''}
      </span>
      {promotion && (
        <PromotionDialog
          color={movable ?? 'w'}
          pieceSet={settings.pieceSet}
          onPick={(piece) => {
            attemptMove(promotion.from, promotion.to, piece);
            setPromotion(null);
          }}
          onCancel={() => setPromotion(null)}
        />
      )}
    </div>
  );
});
