# Working rules for this repo

The gateway that serves this project drops long streams. These rules exist so a
dropped stream costs one item instead of the whole plan. They are not about the
code.

If the user says **"full speed"**, rules 1-3 are suspended for that session.

## Rules

1. One item per turn. Finish it, verify it, stop. Do not start the next item.
2. Keep turns small: at most ~5 tool calls, and never batch more than 3 shell
   commands in one call.
3. Never read a whole file. Use grep, or read with `offset` + `limit`.
4. Do not run the full test suite unless the item touches tested logic.
5. Read `REST_OF_WORK.md` and `PROGRESS.md` before writing anything. Create
   `PROGRESS.md` if it is missing; one line per finished item.
6. After each item: `npm run lint`, `npm run typecheck`, append one line to
   `PROGRESS.md`, then `git commit -m "<item>"`.
7. On a stream error: do not replan, do not restart. Re-read `PROGRESS.md` and
   continue at the next unchecked item.
8. If a requirement is ambiguous, take the smallest working option and record
   the choice in `PROGRESS.md`. Don't ask.

## Where the work order lives

`REST_OF_WORK.md` is the single list of remaining work, P0 through P2.
`PROGRESS.md` records what is already done. Nothing else lists tasks.

## Checks

```
npm run lint
npm run typecheck
npm run typecheck:server
npm test
npm run build
```

The first two are cheap and belong after every item. The rest belong at the end
of a phase, not after each edit.
