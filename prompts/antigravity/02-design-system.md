# 02 · Design system components (Antigravity)

Follow GEMINI.md and AGENTS.md. Start with an implementation plan artifact and wait for my approval.

Read AGENTS.md, .agents/rules/design-fidelity.md, docs/BUILD_KIT.md §7, docs/device-android.md.

Build `src/ds/`: StatusBar (light/dark variants), GestureBar, LockClock, GlanceCard (eyebrow, headline, sub, primary, text button, optional label chip), Button (filled, tonal, outlined, text; 48 dp), Chip (with icon + label), TopAppBar (back, title, subtitle, overflow), Segmented, InfoRow, BottomSheet (scrim, handle, swipe/scrim/Esc close, focus trap), Snackbar (with Undo), Checkbox, Switch, Avatar (initials), Icon (Material Symbols Rounded). Create `src/data/copy.ts` with every string from §8, typed by screen.

Add a `/#/ds` gallery route showing every component in each state.

Acceptance: no raw hex anywhere in src/ (grep), all targets ≥ 48 dp, contrast checked on the gallery. Commit `02: design system`.

**Verify:** use the built-in browser at 360 × 800, attach screenshots of every screen you touched to the walkthrough, list the 3 biggest issues and fix them before saying done.
