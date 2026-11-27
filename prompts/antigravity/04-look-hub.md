# 04 · Look hub and sheets (Antigravity)

Follow GEMINI.md and AGENTS.md. Start with an implementation plan artifact and wait for my approval.

Read docs/BUILD_KIT.md §3 (A1, A1w, A1f, A1s, A1n), §7 component rules, §8 app copy; docs/data/look.json.

Build `/#/app/look`: TopAppBar ("Rohan's wedding" + dates), LookHero (focal point 50% 38%; "+ New · ₹1,699" chip over the jacket and "✓ Yours" over the kurta; "Preview, not a photo" bottom-left), Segmented Sangeet/Wedding (swaps image + why copy, crossfade 200 ms), WhyBlock, InfoRows (Worth it? · Fit), bottom bar (filled "Ask family", outlined "Buy").
Sheets (query `?sheet=`): worth (rows, illustrative 30-day sparkline labelled "Illustrative", the ₹1,148 alternative with its packshot, disclosure), fit (size L chip, fit rows, badge, "Doesn't look like me?"), swap (3 jackets, choosing one updates hero, prices everywhere, with Undo), notme (reason chips → "Fix it" → 1.2 s shimmer → image 10 or re-crop → snackbar).
Edge "owned works" (reviewer toggle): tonal banner a1.owned-alt.

Acceptance: sheets open/close by tap, swipe and Esc; price consistent after swap; alt text on the hero. Commit `04: look hub`.

**Verify:** use the built-in browser at 360 × 800, attach screenshots of every screen you touched to the walkthrough, list the 3 biggest issues and fix them before saying done.
