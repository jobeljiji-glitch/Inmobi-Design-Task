# 04 · Look hub and sheets (Claude Code)

Follow CLAUDE.md and AGENTS.md. Start in plan mode, show the plan, then implement.

Read docs/BUILD_KIT.md §3 (A1, A1w, A1f, A1s, A1n), §7 component rules, §8 app copy; docs/data/look.json.

Build `/#/app/look`: TopAppBar ("Rohan's wedding" + dates), LookHero (focal point 50% 38%; "+ New · ₹1,699" chip over the jacket and "✓ Yours" over the kurta; "Preview, not a photo" bottom-left), Segmented Sangeet/Wedding (swaps image + why copy, crossfade 200 ms), WhyBlock, InfoRows (Worth it? · Fit), bottom bar (filled "Ask family", outlined "Buy").
Sheets (query `?sheet=`): worth (rows, illustrative 30-day sparkline labelled "Illustrative", the ₹1,148 alternative with its packshot, disclosure), fit (size L chip, fit rows, badge, "Doesn't look like me?"), swap (3 jackets, choosing one updates hero, prices everywhere, with Undo), notme (reason chips → "Fix it" → 1.2 s shimmer → image 10 or re-crop → snackbar).
Edge "owned works" (reviewer toggle): tonal banner a1.owned-alt.

Acceptance: sheets open/close by tap, swipe and Esc; price consistent after swap; alt text on the hero. Commit `04: look hub`.

**Verify:** run the dev server, take Playwright screenshots at 360 × 800 (command in CLAUDE.md) of every screen you touched, Read them, list the 3 biggest issues and fix them before saying done.
