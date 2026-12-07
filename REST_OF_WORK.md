# Remaining work (handoff)

State at handoff: everything typechecks, 26 unit tests pass, web build passes,
server typecheck passes, and a two-client socket game was verified
(create -> join -> two moves).

## How to run

```bash
npm install
npm run dev            # web on :5173
npm run dev:server     # API + sockets on :3001
npm run typecheck && npm run test && npm run build
cd apps/server && npx tsc --noEmit
```

Env: copy `.env.example` to `.env` (server: PORT, CHESSARENA_SECRET,
CHESSARENA_ORIGIN, CHESSARENA_DB; web: VITE_API_BASE).

## P0 - broken or non-compliant

1. `npm run lint` is broken: ESLint is in the script but not installed, no config exists.
   Add ESLint 9 flat config + @typescript-eslint + eslint-plugin-react-hooks, or delete the script.
2. `docker-compose.yml` is missing. `Dockerfile` exists (multi-stage; the API serves
   `apps/web/dist` on port 3001). Compose needs one app service; Postgres/Redis are unused
   (the store is a JSON file).
3. `docs/review-classification.md` is missing. Source of truth is
   `apps/web/src/lib/review/classify.ts`: loss <20 excellent, <50 good, <100 inaccuracy,
   "miss" when cpBefore>=300 and cpAfter<=150, <250 mistake, else blunder; mate = +/-100000.
4. No ESLint/Prettier/Husky, so the per-phase check discipline is not enforced.
5. No `.github/workflows/ci.yml` (install -> lint -> typecheck -> test -> build).

## P1 - simplified or absent features

- Board: no premoves; no user-drawn arrows (right-click marks squares); no animation-speed
  setting; no board-size slider.
- Engine: the lite Stockfish build (~1.8 MB wasm) ships in `public/stockfish/`. Fine for
  levels 1-8, but level 8 is not ~2800 Elo. Swap in the full build for real strength.
- Review: `isSacrifice` is never passed, so "Brilliant" never appears; book detection is off.
  Wire those two call sites in `useReview.ts`.
- Puzzles: 2,000 puzzles ship in `public/data/puzzles.json`. Missing: Puzzle Rush, Streak,
  puzzle rating, daily puzzle, per-theme progress. `scripts/import-puzzles.ts` does not exist
  (data came from lichess_db_puzzle.csv.zst via a one-off python step).
- Learn: 8 starter lessons exist in `apps/web/src/features/learn/lessons.ts` but there is no
  opening explorer + "practice vs bot" from a lesson.
- Social: no friends, no chat, no reports. Auth, profiles, leaderboards, game history are done.
- Daily puzzle: daily selection is just a random pick seeded by date - implement if wanted.

## P2 - stretch (prompt Phase 9)

Variants (Chess960/KOTH/3-check), tournaments, PWA/offline, board editor, achievements,
blindfold/coordinate trainer, Google OAuth, Redis matchmaking (currently a simple in-process queue).

## Known sharp edges

- Server writes `apps/server/data/db.json` unencrypted; passwords are scrypt-hashed but
  game data is not sensitive. Do not commit that file (already gitignored).
- `CHESSARENA_SECRET` defaults to `dev-secret-change-me`; must be set in production.
- The engine worker path `/stockfish/stockfish.js` is a classic worker; if you swap builds,
  keep the sibling `stockfish.wasm` filename (the loader looks for it).
- `review/:id` expects a PGN the server saved (see `finish()` in realtime.ts); the review page
  itself only accepts pasted PGN today - no fetch by id yet.
