// Glicko-2 (see http://www.glicko.net/glicko/glicko2.pdf).
export interface GlickoPlayer {
  rating: number;
  rd: number;
  vol: number;
}

export interface GlickoResult {
  opponent: GlickoPlayer;
  /** 1 = win, 0.5 = draw, 0 = loss */
  score: number;
}

export const DEFAULT_RATING: GlickoPlayer = { rating: 1500, rd: 350, vol: 0.06 };

const SCALE = 173.7178;
const TAU = 0.5;
const EPSILON = 1e-6;

function g(phi: number): number {
  return 1 / Math.sqrt(1 + (3 * phi * phi) / (Math.PI * Math.PI));
}

function expected(mu: number, muJ: number, phiJ: number): number {
  return 1 / (1 + Math.exp(-g(phiJ) * (mu - muJ)));
}

export function updateRating(player: GlickoPlayer, results: GlickoResult[]): GlickoPlayer {
  const mu = (player.rating - 1500) / SCALE;
  const phi = player.rd / SCALE;
  const sigma = player.vol;

  if (results.length === 0) {
    const phiStar = Math.sqrt(phi * phi + sigma * sigma);
    return { ...player, rd: Math.min(350, phiStar * SCALE) };
  }

  let vSum = 0;
  let dSum = 0;
  for (const r of results) {
    const muJ = (r.opponent.rating - 1500) / SCALE;
    const phiJ = r.opponent.rd / SCALE;
    const e = expected(mu, muJ, phiJ);
    vSum += g(phiJ) * g(phiJ) * e * (1 - e);
    dSum += g(phiJ) * (r.score - e);
  }
  const v = 1 / vSum;
  const delta = v * dSum;

  // Illinois root-finding for the new volatility.
  const a = Math.log(sigma * sigma);
  let A = a;
  const f = (x: number) =>
    (Math.exp(x) * (delta * delta - phi * phi - v - Math.exp(x))) /
      (2 * (phi * phi + v + Math.exp(x)) ** 2) -
    (x - a) / (TAU * TAU);

  let B: number;
  if (delta * delta > phi * phi + v) {
    B = Math.log(delta * delta - phi * phi - v);
  } else {
    let k = 1;
    while (f(a - k * TAU) < 0) k += 1;
    B = a - k * TAU;
  }
  let fa = f(A);
  let fb = f(B);
  while (Math.abs(B - A) > EPSILON) {
    const C = A + ((A - B) * fa) / (fb - fa);
    const fc = f(C);
    if (fc * fb <= 0) {
      A = B;
      fa = fb;
    } else {
      fa /= 2;
    }
    B = C;
    fb = fc;
  }
  const sigmaPrime = Math.exp(A / 2);

  const phiStar = Math.sqrt(phi * phi + sigmaPrime * sigmaPrime);
  const phiPrime = 1 / Math.sqrt(1 / (phiStar * phiStar) + 1 / v);
  const muPrime = mu + phiPrime * phiPrime * dSum;

  return {
    rating: Math.round(muPrime * SCALE + 1500),
    rd: Math.min(350, Math.round(phiPrime * SCALE)),
    vol: sigmaPrime,
  };
}
