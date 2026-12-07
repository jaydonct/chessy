export interface LessonStep {
  fen: string;
  /** SAN move the user must play. */
  move: string;
  prompt: string;
}

export interface Lesson {
  slug: string;
  title: string;
  description: string;
  steps: LessonStep[];
}

// Data-driven lessons: each step is a scripted position + required move.
export const LESSONS: Lesson[] = [
  {
    slug: 'piece-moves',
    title: 'How the pieces move',
    description: 'Move a knight and a rook to their target squares.',
    steps: [
      {
        fen: '8/8/8/8/8/8/8/KN5k w - - 0 1',
        move: 'Nc3',
        prompt: 'Move the knight in an L: Nb1 to c3.',
      },
      {
        fen: '8/8/8/8/8/8/8/KR5k w - - 0 1',
        move: 'Rb7',
        prompt: 'Slide the rook up the b-file.',
      },
    ],
  },
  {
    slug: 'check',
    title: 'Giving check',
    description: 'Attack the enemy king.',
    steps: [
      {
        fen: '7k/8/8/8/8/8/8/Q6K w - - 0 1',
        move: 'Qa8+',
        prompt: 'Give check on the back rank.',
      },
    ],
  },
  {
    slug: 'checkmate',
    title: 'Checkmate',
    description: 'Deliver mate in one.',
    steps: [
      {
        fen: '6k1/5ppp/8/8/8/8/8/R6K w - - 0 1',
        move: 'Ra8#',
        prompt: 'Mate on the back rank.',
      },
    ],
  },
  {
    slug: 'castling',
    title: 'Castling',
    description: 'Get your king safe.',
    steps: [
      {
        fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1',
        move: 'O-O',
        prompt: 'Castle kingside.',
      },
    ],
  },
  {
    slug: 'en-passant',
    title: 'En passant',
    description: 'Capture a pawn in passing.',
    steps: [
      {
        fen: '7k/8/8/3pP3/8/8/8/7K w - d6 0 1',
        move: 'exd6',
        prompt: 'Take the pawn en passant.',
      },
    ],
  },
  {
    slug: 'kq-vs-k',
    title: 'King and queen vs king',
    description: 'Force the lone king to the edge.',
    steps: [
      {
        fen: '7k/8/8/8/8/8/8/Q6K w - - 0 1',
        move: 'Qa8+',
        prompt: 'Cut off the king on the back rank.',
      },
    ],
  },
  {
    slug: 'kr-vs-k',
    title: 'King and rook vs king',
    description: 'Use the rook to make a box.',
    steps: [
      {
        fen: '7k/8/8/8/8/8/8/R6K w - - 0 1',
        move: 'Ra8+',
        prompt: 'Check the king to start the box.',
      },
    ],
  },
  {
    slug: 'opposition',
    title: 'The opposition',
    description: 'Take the opposition in a pawn ending.',
    steps: [
      {
        fen: '8/8/8/3k4/8/3K4/8/8 w - - 0 1',
        move: 'Kc2',
        prompt: 'Step aside to gain the opposition.',
      },
    ],
  },
];
