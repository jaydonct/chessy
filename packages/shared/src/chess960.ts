/**
 * Fischer Random (Chess960): a legal back-rank layout.
 * Standard algorithm: bishops on opposite colours first, then queen,
 * then the two knights in the remaining five squares, rest rooks/kings.
 * The king always sits between the rooks (knight placement can't break that
 * because rooks take the remaining ends around the king).
 */
export function random960BackRank(random: () => number = Math.random): string {
  const sq: (string | null)[] = new Array(8).fill(null);
  const free = () => sq.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  const pick = (list: number[]) => list[Math.floor(random() * list.length)]!;

  // Light-square bishop on an odd index, dark-square bishop on an even index
  // (a1 is dark in standard numbering, so parity flips; either split works
  // as long as the two bishops land on opposite colours).
  sq[pick(free().filter((i) => i % 2 === 0))] = 'b';
  sq[pick(free().filter((i) => i % 2 === 1))] = 'b';
  sq[pick(free())] = 'q';

  const forKnights = free();
  const k1 = pick(forKnights);
  const k2 = pick(forKnights.filter((i) => i !== k1));
  sq[k1] = 'n';
  sq[k2] = 'n';

  const rest = free();
  const [r1, k, r2] = rest;
  sq[r1!] = 'r';
  sq[k!] = 'k';
  sq[r2!] = 'r';

  return sq.join('');
}

/** Full FEN for a random Chess960 start position (white to move). */
export function random960Fen(random: () => number = Math.random): string {
  const back = random960BackRank(random);
  const black = back.toLowerCase();
  return `${black}/pppppppp/8/8/8/8/PPPPPPPP/${back} w KQkq - 0 1`;
}
