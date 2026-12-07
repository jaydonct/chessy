export interface Puzzle {
  id: string;
  fen: string;
  /** Space-separated UCI moves; first is the opponent's setup move. */
  moves: string;
  rating: number;
  themes: string[];
  gameUrl: string;
}
