import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { bookPrefixesFrom, givesMaterial, inBook } from './hints';

describe('givesMaterial', () => {
  it('flags a piece dropped on a square only the opponent attacks', () => {
    const chess = new Chess('4k3/8/2p5/8/5N2/8/8/4K3 w - - 0 1');
    const move = chess.move('Nd5');
    expect(givesMaterial(chess, move)).toBe(true);
  });

  it('ignores a quiet developing move', () => {
    const chess = new Chess();
    const move = chess.move('Nf3');
    expect(givesMaterial(chess, move)).toBe(false);
  });

  it('ignores pawn moves', () => {
    const chess = new Chess();
    const move = chess.move('e4');
    expect(givesMaterial(chess, move)).toBe(false);
  });

  it('ignores an even trade where the cheapest attacker matches the piece', () => {
    const chess = new Chess('4k3/2n5/8/8/2P2N2/8/8/4K3 w - - 0 1');
    const move = chess.move('Nd5');
    // Knight on d5 is attacked by a knight and defended by a pawn: an even
    // trade, not a sacrifice.
    expect(givesMaterial(chess, move)).toBe(false);
  });

  it('flags a queen left where a rook can take it', () => {
    const chess = new Chess('4k3/8/8/7r/2PQ4/8/8/4K3 w - - 0 1');
    const move = chess.move('Qd5');
    expect(givesMaterial(chess, move)).toBe(true);
  });
});

describe('bookPrefixesFrom', () => {
  const book = bookPrefixesFrom([{ pgn: '1. e4 e5 2. Nf3' }, { pgn: '1. d4 d5 2. c4' }]);

  it('matches every prefix of a known line', () => {
    expect(inBook(book, ['e4'])).toBe(true);
    expect(inBook(book, ['e4', 'e5', 'Nf3'])).toBe(true);
  });

  it('rejects moves that leave the book', () => {
    expect(inBook(book, ['e4', 'e5', 'Nf3', 'Nc6'])).toBe(false);
    expect(inBook(book, ['e4', 'e5', 'Bc4'])).toBe(false);
  });
});
