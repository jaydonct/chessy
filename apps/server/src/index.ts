import express from 'express';
import { existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import { createServer } from 'node:http';
import { z } from 'zod';
import {
  createUser,
  createGuest,
  db,
  findUserById,
  findUserByName,
  persist,
  verifyPassword,
  hashPassword,
} from './store.ts';
import { setupRealtime } from './realtime.ts';

const PORT = Number(process.env.PORT ?? 3001);
const SECRET = process.env.CHESSARENA_SECRET ?? 'dev-secret-change-me';
const ALLOWED = (
  process.env.CHESSARENA_ORIGIN ?? 'http://localhost:5173,http://localhost:5199'
).split(',');

const app = express();
app.use(express.json({ limit: '256kb' }));
app.use(cookieParser());

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Naive in-memory rate limit per IP for auth endpoints.
const attempts = new Map<string, { count: number; reset: number }>();
function rateLimit(req: express.Request, res: express.Response, next: express.NextFunction) {
  const ip = req.ip ?? 'unknown';
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.reset < now) {
    attempts.set(ip, { count: 1, reset: now + 60_000 });
    return next();
  }
  if (entry.count >= 20) return res.status(429).json({ error: 'Too many requests' });
  entry.count += 1;
  next();
}

/**
 * Lightweight arithmetic challenge, no third-party captcha service.
 * The answer lives in memory for two minutes and can be solved only once.
 */
const captchas = new Map<string, { answer: number; exp: number }>();
function issueCaptcha(): { id: string; question: string } {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  const op = Math.random() < 0.5 ? '+' : 'x';
  const id = randomBytes(8).toString('hex');
  captchas.set(id, { answer: op === '+' ? a + b : a * b, exp: Date.now() + 120_000 });
  if (captchas.size > 5000) {
    const now = Date.now();
    for (const [key, value] of captchas) if (value.exp < now) captchas.delete(key);
  }
  return { id, question: `${a} ${op} ${b}` };
}
function solveCaptcha(id: unknown, answer: unknown): boolean {
  if (typeof id !== 'string' || typeof answer !== 'number') return false;
  const entry = captchas.get(id);
  if (!entry || entry.exp < Date.now()) return false;
  if (entry.answer !== answer) return false;
  captchas.delete(id);
  return true;
}

/** Expose the challenge so the web client can show it before creating a name. */
app.get('/api/captcha', rateLimit, (_req, res) => {
  res.json(issueCaptcha());
});

export const captchaGate = { issueCaptcha, solveCaptcha };

const credentials = z.object({
  username: z
    .string()
    .min(3)
    .max(24)
    .regex(/^[a-zA-Z0-9_]+$/),
  password: z.string().min(4).max(12),
});

function publicUser(u: {
  id: string;
  username: string;
  rating: unknown;
  createdAt: string;
  friends?: string[];
}) {
  return {
    id: u.id,
    username: u.username,
    rating: u.rating,
    createdAt: u.createdAt,
    friends: u.friends ?? [],
  };
}

function authFromCookie(req: express.Request): { id: string; username: string } | null {
  const token: unknown = req.cookies?.token;
  if (typeof token !== 'string') return null;
  try {
    return jwt.verify(token, SECRET) as { id: string; username: string };
  } catch {
    return null;
  }
}

app.post('/api/auth/register', rateLimit, (req, res) => {
  const parsed = credentials.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid username or password' });
  if (findUserByName(parsed.data.username))
    return res.status(409).json({ error: 'Username taken' });
  const user = createUser(parsed.data.username, parsed.data.password);
  const token = jwt.sign({ id: user.id, username: user.username }, SECRET, { expiresIn: '7d' });
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 3600 * 1000 });
  res.json(publicUser(user));
});

app.post('/api/auth/login', rateLimit, (req, res) => {
  const parsed = credentials.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid credentials' });
  const user = findUserByName(parsed.data.username);
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return res.status(401).json({ error: 'Wrong username or password' });
  }
  const token = jwt.sign({ id: user.id, username: user.username }, SECRET, { expiresIn: '7d' });
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 3600 * 1000 });
  res.json(publicUser(user));
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('token');
  res.json({ ok: true });
});

/**
 * Accountless identity: creates or reuses a passwordless profile and issues the
 * cookie. Re-sending the same name from the same browser renames the profile.
 */
app.post('/api/guest', rateLimit, (req, res) => {
  const raw = String((req.body as { username?: unknown }).username ?? '').trim();
  const name = raw.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 20) || 'Guest';

  const claims = authFromCookie(req);
  const mine = claims ? findUserById(claims.id) : null;

  // Creating a brand-new identity needs the captcha; renaming your own profile
  // does not, so a returning browser never sees the challenge twice.
  if (!mine) {
    const body = req.body as { captchaId?: unknown; captchaAnswer?: unknown };
    if (!solveCaptcha(body.captchaId, body.captchaAnswer)) {
      return res.status(400).json({ error: 'Captcha required', captcha: true });
    }
  }

  if (mine) {
    // Rename, unless another player already holds the name.
    const taken = findUserByName(name);
    if (taken && taken.id !== mine.id) return res.status(409).json({ error: 'Name taken' });
    mine.username = name;
    persist();
    const token = jwt.sign({ id: mine.id, username: mine.username }, SECRET, { expiresIn: '365d' });
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 365 * 24 * 3600 * 1000 });
    return res.json(publicUser(mine));
  }

  // New browser: take the name if it is free, otherwise it must be unlocked.
  const existing = findUserByName(name);
  const body = req.body as { password?: unknown };
  const password = typeof body.password === 'string' ? body.password : '';
  if (password.length < 4 || password.length > 12) {
    return res.status(400).json({ error: 'Password must be 4-12 characters' });
  }
  if (existing?.passwordHash && !verifyPassword(password, existing.passwordHash)) {
    return res
      .status(401)
      .json({ error: 'That name is taken. Enter its password or pick another.' });
  }
  const user = existing ?? createGuest(name, password);
  if (existing && !existing.passwordHash) existing.passwordHash = hashPassword(password);
  const token = jwt.sign({ id: user.id, username: user.username }, SECRET, { expiresIn: '365d' });
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 365 * 24 * 3600 * 1000 });
  res.json(publicUser(user));
});

app.get('/api/me', (req, res) => {
  const claims = authFromCookie(req);
  if (!claims) return res.status(401).json({ error: 'Not logged in' });
  const user = findUserById(claims.id);
  if (!user) return res.status(401).json({ error: 'Not logged in' });
  res.json(publicUser(user));
});

app.get('/api/leaderboard', (_req, res) => {
  const top = [...db.users]
    .sort((a, b) => b.rating.rating - a.rating.rating)
    .slice(0, 50)
    .map((u, i) => ({ rank: i + 1, ...publicUser(u) }));
  res.json(top);
});

app.get('/api/users/:username', (req, res) => {
  const user = findUserByName(req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const games = db.games
    .filter((g) => g.whiteName === user.username || g.blackName === user.username)
    .slice(-30)
    .reverse();
  res.json({ ...publicUser(user), games });
});

// Friends: a flat list of usernames on each side, no request/accept flow.
app.post('/api/friends/:username', (req, res) => {
  const claims = authFromCookie(req);
  if (!claims) return res.status(401).json({ error: 'Not logged in' });
  const me = findUserById(claims.id);
  const other = findUserByName(req.params.username);
  if (!me || !other) return res.status(404).json({ error: 'User not found' });
  if (other.id === me.id) return res.status(400).json({ error: 'That is you' });
  me.friends = [...new Set([...(me.friends ?? []), other.username])];
  persist();
  res.json({ friends: me.friends });
});

app.delete('/api/friends/:username', (req, res) => {
  const claims = authFromCookie(req);
  if (!claims) return res.status(401).json({ error: 'Not logged in' });
  const me = findUserById(claims.id);
  if (!me) return res.status(401).json({ error: 'Not logged in' });
  me.friends = (me.friends ?? []).filter(
    (name) => name.toLowerCase() !== req.params.username.toLowerCase(),
  );
  persist();
  res.json({ friends: me.friends });
});

app.get('/api/games/:id', (req, res) => {
  const game = db.games.find((g) => g.id === req.params.id);
  if (!game) return res.status(404).json({ error: 'Game not found' });
  res.json(game);
});

// Reports are write-only for users; stored for the operator to review.
app.post('/api/reports', (req, res) => {
  const claims = authFromCookie(req);
  if (!claims) return res.status(401).json({ error: 'Not logged in' });
  const against = String((req.body as { against?: unknown }).against ?? '').trim();
  const reason = String((req.body as { reason?: unknown }).reason ?? '')
    .trim()
    .slice(0, 500);
  const target = findUserByName(against);
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (target.id === claims.id) return res.status(400).json({ error: 'That is you' });
  if (!reason) return res.status(400).json({ error: 'A reason is required' });
  db.reports.push({
    id: randomBytes(8).toString('hex'),
    by: claims.username,
    against: target.username,
    reason,
    createdAt: new Date().toISOString(),
  });
  persist();
  res.json({ ok: true });
});

// Serve the built web app when it exists next to the server (Docker/production).
const webDist = join(dirname(fileURLToPath(import.meta.url)), '../../web/dist');
if (existsSync(webDist)) {
  app.use(express.static(webDist));
  app.get('*', (_req, res) => res.sendFile(join(webDist, 'index.html')));
}

const server = createServer(app);
setupRealtime(server, (req) => authFromCookie(req as express.Request));

server.listen(PORT, () => {
  console.log(`ChessArena server on http://localhost:${PORT}`);
  persist();
});
