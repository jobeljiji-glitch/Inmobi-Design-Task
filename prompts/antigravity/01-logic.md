# 01 · Pure logic and tests (Antigravity)

Follow GEMINI.md and AGENTS.md. Start with an implementation plan artifact and wait for my approval.

Read AGENTS.md, .agents/rules/logic.md, docs/BUILD_KIT.md §2 and §8 (edge copy), docs/data/look.json.

Build `src/logic/` (pure TS) exactly as .agents/rules/logic.md lists: types, isEligible, canShowCard, voteSummary, shouldShowGlance2, checkout (with edge states), formatINR. Then `src/store/` with Zustand: scenario clock (LS0–LS3 time points), swapChoice, votes, purchased, remindMe, settings (showMode: moments | less | off, hidePhoto, quietHours), card history, edge flags, reset(). Persist to localStorage inside try/catch.

Acceptance: `npm test` passes with tests for every function and every edge in §2 (price changed, sold out in L, cut-off passed, try another, nobody voted, 3× Not now, quiet hours, stopped for event). Commit `01: logic`.

**Verify:** use the built-in browser at 360 × 800, attach screenshots of every screen you touched to the walkthrough, list the 3 biggest issues and fix them before saying done.
