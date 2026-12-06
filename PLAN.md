# ChessArena — Plan

Chess.com-inspired chess platform, original branding, built phase by phase from
`CHESS_CLONE_MASTER_PROMPT.md`.

## Stack confirmation

- **Web**: Vite 8 + React 18 + TypeScript (strict), Tailwind CSS 4, Zustand, React Router v6, chess.js 1.4, Stockfish WASM (`stockfish` npm, v19) in a Web Worker, Vitest + React Testing Library, Playwright (Phase 8).
- **Package manager**: npm (pnpm not installed on this machine; npm workspaces give the same layout).
- **Backend (Phase 6)**: Node + Express + TypeScript + Socket.IO + Prisma + PostgreSQL, JWT httpOnly cookies, Zod schemas in `packages/shared`. Redis optional, in-memory fallback.
- **Pieces/sounds**: open-licensed (cburnett, GPL/CC) with attribution in `CREDITS.md`.

## Folder tree

```
/apps/web  React app (feature folders under src/features)
/apps/server  Node API + Socket.IO (Phase 6)
/packages/shared  types, zod schemas, rating math, constants
/docs, /scripts, /public
```

## Phase order

1. Foundation (scaffold, routing, theme, brand config, i18n scaffold)
2. Board & local play (board component, chess.js wrapper, clocks, sounds, PGN/FEN)
3. Stockfish (worker, vs-computer 8 levels, analysis board, eval bar)
4. Game review (classification, accuracy, eval graph, IndexedDB history)
5. Puzzles & Learn (puzzle trainer, lessons, opening explorer)
6. Claude Sonnet 5.5 & accounts (Prisma, auth, Glicko-2, leaderboards)
7. Online multiplayer (Socket.IO, server clocks, matchmaking)
8. Polish & ship (PWA, a11y, e2e, Docker)
9. Stretch (variants, tournaments, board editor)

## Risks

- **Stockfish WASM loading in Vite dev** — known friction; mitigation: copy wasm files via Vite `public/` and load worker from there; fallback documented in DECISIONS.md if broken.
- **Puzzle dataset size** — ship a small curated subset (~2,000) via import script; full Lichess DB stays external.
- **Windows dev environment** — no pnpm/npm-workspace quirks; using npm workspaces.
- **Lichess opening/puzzle downloads** — done once via `scripts/`, attributed in CREDITS.md; not committed in bulk if licenses require.
