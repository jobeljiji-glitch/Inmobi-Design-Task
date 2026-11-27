# 02 · Design system components (Claude Code)

Follow CLAUDE.md and AGENTS.md. Start in plan mode, show the plan, then implement.

Read AGENTS.md, .agents/rules/design-fidelity.md, docs/BUILD_KIT.md §7, docs/device-android.md.

Build `src/ds/`: StatusBar (light/dark variants), GestureBar, LockClock, GlanceCard (eyebrow, headline, sub, primary, text button, optional label chip), Button (filled, tonal, outlined, text; 48 dp), Chip (with icon + label), TopAppBar (back, title, subtitle, overflow), Segmented, InfoRow, BottomSheet (scrim, handle, swipe/scrim/Esc close, focus trap), Snackbar (with Undo), Checkbox, Switch, Avatar (initials), Icon (Material Symbols Rounded). Create `src/data/copy.ts` with every string from §8, typed by screen.

Add a `/#/ds` gallery route showing every component in each state.

Acceptance: no raw hex anywhere in src/ (grep), all targets ≥ 48 dp, contrast checked on the gallery. Commit `02: design system`.

**Verify:** run the dev server, take Playwright screenshots at 360 × 800 (command in CLAUDE.md) of every screen you touched, Read them, list the 3 biggest issues and fix them before saying done.
