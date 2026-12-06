# ChessArena

A chess.com-inspired chess platform with original branding. Play vs the computer (8 levels),
pass & play on one device, an analysis board with Stockfish MultiPV lines, eval bar and
best-move arrow — all offline-capable in the browser.

## Stack

- Vite + React 18 + TypeScript (strict)
- Tailwind CSS v4 (CSS-variable themes)
- Zustand (client state), React Router v6
- chess.js (rules), Stockfish 19 WASM in a Web Worker
- Vitest (unit tests)

## Setup

```bash
npm install        # workspaces: apps/web, packages/shared
npm run dev        # Vite dev server → http://localhost:5173
npm run test       # unit tests
npm run typecheck  # tsc --noEmit
npm run build      # production build
```

## Layout

```
apps/web           React app (src/features/*, src/pages/*, src/lib/*)
packages/shared    shared types/constants (Phase 6)
public/pieces      cburnett + merida piece SVGs (see CREDITS.md)
public/stockfish   Stockfish WASM engine + loader
```

## Architecture notes

- `src/lib/chess/game.ts` — typed wrapper over chess.js (`GameEngine`).
- `src/lib/clock/clock.ts` — pure, drift-free game clock driven by `performance.now()` deltas.
- `src/lib/engine/useEngine.ts` — promise-based Stockfish worker with a request queue
  (bot play and analysis share one worker), MultiPV info streaming, level→Elo mapping.
- `src/features/play/useGame.ts` — game state hook (moves, clocks, result/termination).
- `src/features/play/GameView.tsx` — shared game UI (board, clocks, move list with
  keyboard navigation, resign/draw, game-over panel).

See `DECISIONS.md` for choices and `TODO.md` for what's left.
