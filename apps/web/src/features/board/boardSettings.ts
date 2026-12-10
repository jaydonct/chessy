import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PieceSet = 'cburnett' | 'merida';
export type BoardTheme = 'green' | 'brown' | 'blue' | 'purple';

export const BOARD_THEMES: Record<BoardTheme, { light: string; dark: string }> = {
  green: { light: '#e9edcc', dark: '#779556' },
  brown: { light: '#f0d9b5', dark: '#b58863' },
  blue: { light: '#dee3e6', dark: '#8ca2ad' },
  purple: { light: '#e6e0ef', dark: '#8377a7' },
};

interface BoardSettings {
  pieceSet: PieceSet;
  theme: BoardTheme;
  coordinates: boolean;
  showLegalMoves: boolean;
  sound: boolean;
  boardSize: number;
  /** Piece slide duration in ms; 0 disables the animation. */
  moveAnimation: number;
  setPieceSet: (p: PieceSet) => void;
  setTheme: (t: BoardTheme) => void;
  setCoordinates: (v: boolean) => void;
  setShowLegalMoves: (v: boolean) => void;
  setSound: (v: boolean) => void;
  setBoardSize: (v: number) => void;
  setMoveAnimation: (v: number) => void;
}

export const useBoardSettings = create<BoardSettings>()(
  persist(
    (set) => ({
      pieceSet: 'cburnett',
      theme: 'green',
      coordinates: true,
      showLegalMoves: true,
      sound: true,
      boardSize: 100,
      moveAnimation: 200,
      setPieceSet: (pieceSet) => set({ pieceSet }),
      setTheme: (theme) => set({ theme }),
      setCoordinates: (coordinates) => set({ coordinates }),
      setShowLegalMoves: (showLegalMoves) => set({ showLegalMoves }),
      setSound: (sound) => set({ sound }),
      setBoardSize: (boardSize) => set({ boardSize }),
      setMoveAnimation: (moveAnimation) => set({ moveAnimation }),
    }),
    { name: 'chessarena-board' },
  ),
);

export function pieceUrl(set: PieceSet, color: 'w' | 'b', piece: string): string {
  return `/pieces/${set}/${color}${piece.toUpperCase()}.svg`;
}
