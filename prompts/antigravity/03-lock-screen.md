# 03 · Lock screen system (Antigravity)

Follow GEMINI.md and AGENTS.md. Start with an implementation plan artifact and wait for my approval.

Read docs/BUILD_KIT.md §3 (LS0–LS3, UN), §8 lock copy, §12 A1–A8; docs/device-android.md.

Build `src/screens/lock/`: LockScreen (layers: image → scrims → clock → "Styled by Glance AI" chip → GlanceCard → page dots → GestureBar), LongPressMenu, UnlockTransition, CricketCard.
- LS1 (`/#/lock/1`): image `/img/sanjay/03-sangeet-j1.webp` (use a placeholder until images exist), copy ls1.*. "See the look" → unlock pulse (400 ms) → shared-element transition into the A1 hero → `/#/app/look`.
- "Not now" → card fades, family wallpaper shows, snackbar "Hidden until tomorrow. Undo".
- Long-press 500 ms (and a visible ⋮ button) → menu: Not now · Not for this event · Fewer like this · Turn off on lock screen (opens settings, doesn't silently turn off). Each with Undo.
- Swipe left/right → the cricket card (no stylist label) to prove the stylist is one card among many.
- LS2, LS3, LS0 per §8. LS0 is the family wallpaper only.
- Respect store settings: hidePhoto → flat-lay image; showMode 'less' → ambient pill "Look ready for Rohan's wedding" on the family wallpaper.

Acceptance: headline ≤ 2 lines at 360 px; no price or names on any lock screen; keyboard path for long-press; reduced motion disables transitions. Commit `03: lock screen`.

**Verify:** use the built-in browser at 360 × 800, attach screenshots of every screen you touched to the walkthrough, list the 3 biggest issues and fix them before saying done.
