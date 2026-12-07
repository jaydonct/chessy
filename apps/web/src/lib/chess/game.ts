import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js';

export type { Color, Move, PieceSymbol, Square };

export type Termination =
  | 'checkmate'
  | 'stalemate'
  | 'insufficient-material'
  | 'threefold-repetition'
  | 'fifty-move'
  | 'resignation'
  | 'timeout'
  | 'agreement'
  | 'abandonment'
  | null;

export interface HistoryEntry {
  san: string;
  uci: string;
  from: Square;
  to: Square;
  piece: PieceSymbol;
  color: Color;
  captured?: PieceSymbol;
  promotion?: PieceSymbol;
  fen: string;
}

/** Thin typed wrapper over chess.js. All rule logic lives here, not in components. */
export class GameEngine {
  private chess: Chess;

  constructor(fen?: string) {
    this.chess = fen ? new Chess(fen) : new Chess();
  }

  fen(): string {
    return this.chess.fen();
  }

  turn(): Color {
    return this.chess.turn();
  }

  inCheck(): boolean {
    return this.chess.inCheck();
  }

  board(): ReturnType<Chess['board']> {
    return this.chess.board();
  }

  movesFrom(square: Square): Move[] {
    return this.chess.moves({ square, verbose: true });
  }

  move(from: Square, to: Square, promotion?: PieceSymbol): Move | null {
    try {
      return this.chess.move({ from, to, promotion });
    } catch {
      return null;
    }
  }

  history(): HistoryEntry[] {
    return this.chess.history({ verbose: true }).map((m) => ({
      san: m.san,
      uci: `${m.from}${m.to}${m.promotion ?? ''}`,
      from: m.from,
      to: m.to,
      piece: m.piece,
      color: m.color,
      captured: m.captured,
      promotion: m.promotion,
      fen: m.after,
    }));
  }

  pgn(): string {
    return this.chess.pgn();
  }

  isGameOver(): boolean {
    return this.chess.isGameOver();
  }

  /** chess.js-derived termination for natural end states. */
  naturalTermination(): Termination {
    if (!this.chess.isGameOver()) return null;
    if (this.chess.isCheckmate()) return 'checkmate';
    if (this.chess.isStalemate()) return 'stalemate';
    if (this.chess.isInsufficientMaterial()) return 'insufficient-material';
    if (this.chess.isThreefoldRepetition()) return 'threefold-repetition';
    if (this.chess.isDrawByFiftyMoves()) return 'fifty-move';
    return 'agreement';
  }

  /** Result string from the perspective of natural end. */
  naturalResult(): '1-0' | '0-1' | '1/2-1/2' | null {
    const t = this.naturalTermination();
    if (t === null) return null;
    if (t === 'checkmate') return this.chess.turn() === 'w' ? '0-1' : '1-0';
    return '1/2-1/2';
  }

  loadPgn(pgn: string): void {
    this.chess.loadPgn(pgn);
  }

  loadFen(fen: string): void {
    this.chess.load(fen);
  }

  undo(): Move | null {
    return this.chess.undo();
  }
}
