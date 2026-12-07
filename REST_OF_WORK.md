# Remaining work (handoff)

State at handoff: everything typechecks, 26 unit tests pass, web build passes,
server typecheck passes, and a two-client socket game was verified
(create -> join -> two moves).

State now: P0 complete. 33 unit tests pass, lint/typecheck/build all green.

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

All five are done (verified: lint, both typechecks, 33 tests, build):

1. `npm run lint` works: ESLint 9 flat config in `eslint.config.js` with
   @typescript-eslint, react-hooks, react-refresh and globals.
2. `docker-compose.yml` added: one `app` service, published on `${PORT:-3001}`,
   JSON store on the `data` volume. `CHESSARENA_SECRET` is required (`:?`) so it
   cannot start with the dev default. Postgres/Redis are deliberately absent.
3. `docs/review-classification.md` added, matching `classify.ts`.
4. ESLint + Prettier (`.prettierrc.json`, `.prettierignore`) + Husky
   (`.husky/pre-commit` -> lint-staged). `core.hooksPath` is `.husky/_`.
5. `.github/workflows/ci.yml`: install -> lint -> typecheck (web + server) ->
   test -> build on push to master and on pull requests.

## P1 - simplified or absent features

- Board: no premoves; no user-drawn arrows (right-click marks squares); no animation-speed
  setting; no board-size slider.
- Engine: the lite Stockfish build (~1.8 MB wasm) ships in `public/stockfish/`. Fine for
  levels 1-8, but level 8 is not ~2800 Elo. Swap in the full build for real strength.
- Review: `isSacrifice` and book detection are now wired in `useReview.ts` via
  `lib/review/hints.ts` (static-exchange heuristic + opening prefixes from
  `public/data/openings.json`). "Brilliant" and "Book" can appear.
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
