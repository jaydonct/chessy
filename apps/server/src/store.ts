import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';
import { DEFAULT_RATING, type GlickoPlayer } from '../../../packages/shared/src/rating.ts';

export interface UserRecord {
  id: string;
  username: string;
  passwordHash: string;
  rating: GlickoPlayer;
  createdAt: string;
  friends?: string[];
}

export interface GameRecord {
  id: string;
  whiteId: string | null;
  blackId: string | null;
  whiteName: string;
  blackName: string;
  pgn: string;
  fen: string;
  result: string | null;
  termination: string | null;
  rated: boolean;
  createdAt: string;
}

interface Db {
  users: UserRecord[];
  games: GameRecord[];
  reports: ReportRecord[];
}

export interface ReportRecord {
  id: string;
  by: string;
  against: string;
  reason: string;
  createdAt: string;
}

const DB_PATH = process.env.CHESSARENA_DB ?? 'data/db.json';

function load(): Db {
  if (!existsSync(DB_PATH)) return { users: [], games: [], reports: [] };
  try {
    const parsed = JSON.parse(readFileSync(DB_PATH, 'utf8')) as Partial<Db>;
    return { users: parsed.users ?? [], games: parsed.games ?? [], reports: parsed.reports ?? [] };
  } catch {
    return { users: [], games: [], reports: [] };
  }
}

export const db: Db = load();

export function persist() {
  mkdirSync(dirname(DB_PATH), { recursive: true });
  writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

export function findUserByName(username: string): UserRecord | undefined {
  return db.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
}

export function findUserById(id: string): UserRecord | undefined {
  return db.users.find((u) => u.id === id);
}

export function createUser(username: string, password: string): UserRecord {
  const user: UserRecord = {
    id: randomBytes(8).toString('hex'),
    username,
    passwordHash: hashPassword(password),
    rating: { ...DEFAULT_RATING },
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  persist();
  return user;
}

export function createGuest(username: string, password = ''): UserRecord {
  const user: UserRecord = {
    id: randomBytes(8).toString('hex'),
    username,
    passwordHash: password ? hashPassword(password) : '',
    rating: { ...DEFAULT_RATING },
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  persist();
  return user;
}
