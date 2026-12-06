# Decisions

- **npm workspaces instead of pnpm** — pnpm is not installed on this machine; npm gives the same `apps/*` / `packages/*` layout with zero setup.
- **Tailwind CSS v4** (CSS-first config via `@theme` tokens) — no `tailwind.config.js` needed; tokens live in `src/styles/index.css`.
- **Stockfish 19 "lite-single" WASM** copied into `public/stockfish/` (loader expects sibling `stockfish.wasm`). The full 95 MB wasm is skipped; the lite build is enough for levels 1–8 and analysis. Worker is created as a classic worker from `/stockfish/stockfish.js`.
- **Board built custom** (SVG pieces from Lichess `cburnett`/`merida`, CSS grid) rather than `react-chessboard`, so highlights, arrows, coords and promotion dialog are fully controlled.
- **Clocks use `performance.now()` deltas** driven by one `requestAnimationFrame` loop, never interval counting; pure `GameClock` is unit-tested.
- **Placeholder routes** for review/puzzles/learn/etc. until Phases 4–5; routes are already wired so the shell is complete.
- **i18n scaffold** uses react-i18next with `en` only; `id` key currently aliases `en` until translated.
