# Review move classification

Single source of truth: `classifyMove()` in `apps/web/src/lib/review/classify.ts`.
All inputs are centipawn (cp) values from the **mover's perspective** (white eval
negated for black). Mate scores are mapped to ±100000 by `parseScoreCp` in
`apps/web/src/lib/review/analyze.ts`.

Inputs:

- `cpBefore` — engine eval before the move
- `cpAfter` — engine eval after the move
- `isBest` — the played move equals the engine's first choice
- `inBook` — position is a known opening line → `book` (checked first)
- `isSacrifice` — the move gives up material while staying winning

Classification order (first match wins):

1. `inBook` → **Book**
2. `isBest && loss < 20`:
   - `isSacrifice && cpBefore > 150` → **Brilliant**
   - `loss < 5` → **Best**
   - else → **Great**
3. `loss = max(0, cpBefore - cpAfter)`:
   - `loss < 20` → **Excellent**
   - `loss < 50` → **Good**
   - `loss < 100` → **Inaccuracy**
   - `cpBefore >= 300 && cpAfter <= 150` → **Miss** (blew a winning position)
   - `loss < 250` → **Mistake**
   - else → **Blunder**

Accuracy percentage: `accuracy()` in the same file —
`mean(100 * e^(-loss / 250))` over each side's moves.
