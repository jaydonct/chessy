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

- Board: premoves, user-drawn arrows, animation speed, board-size slider - all done.
- Engine: the lite Stockfish build (~1.8 MB wasm) ships in `public/stockfish/`. Levels
  map to skill 0-20 with `UCI_LimitStrength` on for levels 1-7, so level 8 is full
  strength of the lite build. Swap in the full build (40 MB) for real ~2800 Elo.
- Puzzles: 2,000 puzzles ship in `public/data/puzzles.json`. Rush (3 min), Streak,
  persistent puzzle rating (Glicko-2) and daily puzzle are done. Missing: per-theme
  progress history, server-side leaderboards for Rush.
- Learn: 8 starter lessons exist in `apps/web/src/features/learn/lessons.ts` but there is no
  opening explorer + "practice vs bot" from a lesson.
- Social: in-game chat is done. Still missing: friends, reports, blocking.
- Daily puzzle: `dailyPuzzle()` in `features/puzzles/puzzles.ts`, one per UTC day.

## P2 - stretch (prompt Phase 9)

Variants (Chess960/KOTH/3-check), tournaments, PWA/offline, board editor, achievements,
blindfold/coordinate trainer, Google OAuth, Redis matchmaking (currently a simple in-process queue).

## Known sharp edges

- Server writes `apps/server/data/db.json` unencrypted; passwords are scrypt-hashed but
  game data is not sensitive. Do not commit that file (already gitignored).
- `CHESSARENA_SECRET` defaults to `dev-secret-change-me`; must be set in production.
- The engine worker path `/stockfish/stockfish.js` is a classic worker; if you swap builds,
  keep the sibling `stockfish.wasm` filename (the loader looks for it).
- Chat is unmoderated and ephemeral (kept in client memory only, 100 messages).
- Matchmaking pairs only identical time controls now, but the queue is a single
  in-process array: one server instance only.
