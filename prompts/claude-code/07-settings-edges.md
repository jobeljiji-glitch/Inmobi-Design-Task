# 07 · Consent, settings, privacy modes, reviewer panel (Claude Code)

Follow CLAUDE.md and AGENTS.md. Start in plan mode, show the plan, then implement.

Read docs/BUILD_KIT.md §3 (A0, A5, R0), §8 settings and consent copy.

- `/#/app/consent`: 3 permission cards (photo, events, orders), each with a toggle, purpose line and "Learn more"; Continue.
- `/#/app/settings`: show mode (moments / show me less / off), Hide my photo, Quiet hours, Data & permissions. Reachable from the A1 overflow and from the long-press "Turn off".
- `/#/` ReviewerPanel (laptop only, beside the frame): title, Start, jump list of all screens, edge toggles (price changed, sold out, cut-off passed, try another, owned works, hide my photo, show me less), Simulate votes, Reset. On phones: a small floating "Demo" button opens it as a sheet.

Acceptance: each mode visibly changes the lock screens; Reset restores the start. Commit `07: settings and reviewer`.

**Verify:** run the dev server, take Playwright screenshots at 360 × 800 (command in CLAUDE.md) of every screen you touched, Read them, list the 3 biggest issues and fix them before saying done.
