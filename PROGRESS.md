# Progress

One line per finished item. Work order lives in `REST_OF_WORK.md`.

- P0 lint: ESLint 9 flat config (`eslint.config.js`), `npm run lint` passes.
- P0 compose: `docker-compose.yml`, one `app` service, data volume, secret required.
- P0 docs: `docs/review-classification.md` matches `classify.ts`.
- P0 tooling: Prettier configs + Husky pre-commit via lint-staged.
- P0 CI: `.github/workflows/ci.yml`, install -> lint -> typecheck -> test -> build.
- P1 review: `lib/review/hints.ts` wires `givesMaterial` + opening book into
  `useReview.ts`; 7 tests added. Brilliant and Book can now appear.

Next: Board premoves.

- A: Board premoves. Board takes premoveColor; queued premoves show a hatched square, auto-play on your turn, drop if illegal (promotion defaults to queen). Wired in OnlineGamePage. Not enabled for local/computer games.
- Fix: piece SVGs moved from root public/pieces to pps/web/public/pieces - they 404'd (SPA fallback served HTML), so boards rendered with no pieces.
- Fix: pieces (above) + visual pass: new neutral-slate palette, Inter/JetBrains Mono stack, tighter heading tracking, recessed 3D board frame (oard-frame), refined button variants (secondary has border, primary/danger get press state).
- A: User-drawn arrows: right-click drag draws a yellow arrow, right-click without drag keeps the red square mark, same arrow again to erase.
- A: Board-size slider in Settings (60-120%), applied via maxWidth on the board frame.
- A: Move-animation setting (off/fast/normal/slow) with piece slide between squares.
- A: Puzzle Rush (3 min, combo scoring) + Streak mode + persistent puzzle rating (Glicko-2) and best-run stats in localStorage.
- A: Home dashboard (chess.com-style): greeting, primary play CTAs, quick-link grid, daily-puzzle widget with rating. dailyPuzzle() picks one per UTC day; 3 tests.
- Fix: matchmaking now only pairs players with the same time control (was pairing 1+0 with 10+0).
- A: In-game chat: chat:send/chat:message sockets (rate-free, 300 char cap) + GameChat panel on the online game page.
- A: Online game shows captured pieces + material diff for both sides (history rebuilt from the server PGN).
- A: /review/:id loads the saved PGN from /api/games/:id; finished online games link straight to review.
- A: Online game shows the move list (read-only) beside the board.
- A: Friends: POST/DELETE /api/friends/:username, friends list on the profile, add/remove button when logged in.
- A: 'Practice this position vs the computer' from any lesson step; PlayComputer accepts ?fen= (useGame startFen).
- A: PWA: manifest.webmanifest, custom sw.js (app shell cache-first, API network-only), favicon.svg (the referenced icon was missing), SW registered in prod only.
- A: Chess960 variant for Pass & Play: @shared/chess960 random960Fen (bishops opposite colours, king between rooks), variant toggle on PlayLocal. 2 tests.
- A: Openings explorer accepts moves that follow the line (click to step) and offers 'Play this line vs computer'.
- A: Player cards: clock shows an initials avatar + optional rating; online game uses it for both sides.
- A: Sidebar user card (initials avatar, username, rating) linking to the profile.
- A: Player reports: POST /api/reports (stored in db.reports, validated), Report button on profiles.
- A: Chess960 also available vs the computer (variant toggle, random layout per game).
- A: Online player cards show each side's rating (server snapshot includes it).
- Fix: board click now keeps the selection and shows legal moves (pointerdown selected, then onClick deselected in the same click).
- Fix: drag shows a ghost piece under the cursor; pointer capture on the grid; drag vs click disambiguated.
- Fix: analysis stuck on 'Thinking': the unmount cleanup left busyRef true and the queue populated; also no search starts before uciok.
- A: Accountless mode: guest identity created on first visit, persisted in localStorage, server-side profile auto-created via /api/guest. No login/register forms needed for default play.
- Fix: puzzle crash (black screen) - Board threw on an empty FEN and unmounted the whole app; new Chess() now falls back to the start position.
- Fix: analysis arrowhead was scaled by strokeWidth (markerUnits default), so it covered a whole square; now userSpaceOnUse + 3.2 units.
- A: Orange theme (accent #f97316, warm boards) + landing page restructured like taketaketake: hero, Play/Study sections, daily-puzzle block
- A: Captcha gate: GET /api/captcha issues a one-shot arithmetic challenge; /api/guest requires it for new identities (renames exempt). CaptchaGate modal on first visit.
- Fix: scroll felt like concrete - my scroll-interception hook fought native scrolling; deleted it (native scroll needs no helper).
- A: No emoji in UI: new line-icon set (clock, flame) in components/ui/icons.tsx, figurines replaced with letters, gate copy cleaned.
- A: Login/register pages removed; one accountless flow with the captcha gate plus a name field in Settings.
- Fix: page crashes showed a black screen; ErrorBoundary around every Claude Sonnet 5.5 shows a retry panel instead.
- A: Leaderboard removed (no audience).
- A: Sidebar pinned to the viewport (sticky, h-screen) so Settings and theme sit at the bottom of the screen, not the page.
- A: Monochrome SVG icon set for nav/mobile/settings; no emoji anywhere.
- A: Optional password per profile: a taken name needs the right password; verified create/deny/wrong/restore.
- A: Log out in the sidebar (drops cookie + stored name, gate asks again).
- A: Custom time control on the lobby (minutes + increment, 1-180).
- Fix: arrowhead 3.2 -> 4.4 units (between the tiny one and the 9.6 square-filling one).
- Fix: captcha challenge can retry on same question (check answer first, delete only on success).
- A: Split Sign up and Log in tabs; password now 4-12 chars (required, not optional).
- A: Login with password restores profiles from other browsers with same name+password.
- A: Analysis arrow head is now 7 units (only the analysis arrow; user-drawn arrows stay 4.4) and reaches further into the destination square.
