# 11 · UI refinement: from wireframe to product (Claude Code)

Follow CLAUDE.md and AGENTS.md. Plan mode first. This is a visual + layout pass across EVERY screen. Logic, copy keys and guardrail tests stay; layouts, tokens and components change. Log each decision in docs/decisions.md (one line each).

## Why
Reviewer feedback on the current build (phone screenshots):
- The lock card is too big: it hides most of the outfit, which is the whole point ("see yourself in it").
- The app reads as a wireframe: oversized type, chunky pills, big empty paddings, stacked full-width rows. Vital info (price, arrival, fit, family status) is pushed below the fold.
- Material 3 *Expressive* (huge shapes, large type, heavy tonal fills) is wrong for a fashion/commerce surface. Fashion apps (Myntra, Zara, Uniqlo, H&M) are image-first, quiet chrome, small precise type, one strong CTA.

## Design direction (decide, then apply everywhere)
- Base: Material 3 (baseline, not Expressive) for Android-native components, 48dp touch targets, system bars, motion. Brand layer: "quiet editorial".
  - Principles: content first / deference (Apple HIG: clarity, deference, depth), hierarchy through size and weight not boxes, one primary action per screen, progressive disclosure (details in sheets, not on the page).
- Colour: warm off-white surface, near-black ink text, ONE accent used sparingly (keep the existing warm brown as accent only for small highlights/links; primary CTA = ink/near-black filled, white text). Remove large tonal fills and beige blocks. Success green only as a small icon, never a big banner. Re-check every text pair ≥ 4.5:1.
- Type (Roboto Flex): headline 22/28 medium (one per screen max), title 16/22 medium, body 14/20, label 12/16 medium, caption 11/14. Price may use 18 medium. Nothing larger than 22 except the lock clock. Tighter letter-spacing on headings.
- Shape: chips/buttons fully rounded but compact (visual 36-40dp, 48dp hit area via padding/::before), cards radius 12, sheets radius 20 top, images radius 12 inside content, full-bleed heroes square-cornered.
- Spacing: 16dp page margins, 8/12/16 rhythm, no section gaps > 24dp. Lists use 56dp rows with 1px dividers instead of card-per-row.
- Icons 20dp in rows, 24dp in bars. Remove decorative icon blobs (big circles behind icons).

## Lock screen (LS1, LS2, LS3, LS0, cricket, ambient)
Model it on real Android 16 lock screens with notifications:
- Clock: when a card is present, use Android's compact clock: date 14sp + time ~56sp, left-aligned, top-left under the status bar (Android shrinks the clock when notifications exist). LS0 (no card) keeps the large centred clock.
- Glance card = notification-sized: 12dp side margins, radius 24, translucent dark glass (blur 20-24px, ~55% black), height ≤ 92dp at 360×800 (≤ 12% of screen).
  - Row 1 (12sp, muted): ✦ "Styled by Glance AI · Sat 5 Dec" (this satisfies A7; remove the separate floating chip).
  - Row 2 (15sp medium, max 2 lines): the headline.
  - Right side, vertically centred: compact light pill CTA ("See look" / "Buy in L"), 36dp visual, 48dp hit.
  - "Not now" leaves the card: swipe sideways to dismiss (like a notification) with the existing Undo snackbar, plus long-press → existing menu. Add accessible actions (aria) for both, and a one-time hint under the card on first view: "Swipe to dismiss · hold for options". A5 must still pass (≤ 2 actions, Undo).
- Position the card just above Android's lock shortcut row (add the two 44dp shortcut buttons bottom-left/right and the small lock icon/fingerprint area so it reads as a real lock screen). Pager dots small, between card and shortcuts.
- Tune hero object-position so head to mojaris (whole outfit) is visible above the card at 360×800 and 412×915. Re-run lock contrast; keep ≥ 4.5:1 via the top scrim.

## App screens
- Look hub (A1): hero ~68% full-bleed under a transparent top bar (back, small title "Rohan's wedding" 16sp + dates 12sp, ⋮). Sangeet/Wedding = small segmented pill overlaid on the hero (top-right under bar). Garment tags become small dot hotspots that expand to a label on tap ("New · ₹1,699", "Yours"); "Preview, not a photo" = 11sp caption bottom-left of hero. Below: a persistent panel (radius 20, overlapping the hero by 16dp) with: product line (name 16 medium, Fabindia · L, price 18 medium right), "Arrives Wed 2 Dec" 12sp; an inline horizontal swap strip of the 3 jackets (56dp thumbnails, selected ring) replacing the swap sheet; a row of compact info chips "Worth it? ›", "Fit: L ›", "Why this ›" opening the existing sheets; vote status as one 12sp line. Sticky bottom bar: before votes → primary "Ask family", secondary "Buy"; after a majority yes → primary "Buy in L · ₹1,699", secondary "Ask again". (Log this as a decision.)
- Sheets (Worth it?, Fit, Not me, menus): content-height, 14sp rows, 48dp rows, no oversized titles (title 18). Worth it?: price row, sparkline + "Illustrative", cheaper option row with 40dp thumbnail, disclosure as 12sp text. Fit: size chip + 3 rows in one compact list.
- Ask family (A2): WhatsApp-style link preview card (1:1 image 96dp + question + two vote buttons shown as preview), recipients row, one-line privacy note, primary "Send". Vote page (W1) gets the same compaction.
- Checkout (A3): slim delivery line with icon (no green banner), item row, one line "Already yours: cream kurta, tan mojaris ✓", seller 12sp, reminder as a switch row, sticky total + "Pay ₹1,699". UPI sheet compact list.
- Ordered (A4): compact header (small check icon + "Arrives Wed 2 Dec"), item line, Sunday look card at 4:5 max 60% width or a smaller full-width 3:2 crop, one-line lock-screen note, Done.
- Settings (A5): replace the 3-way segmented control (labels wrap) with a radio list (title + one-line description each), switches for Hide my photo and Quiet hours, Privacy row.
- Consent (A0): compact rows (24dp icon, title, one-line purpose, switch), "Learn more" as a small info button opening a sheet; sticky Continue. Everything visible without scrolling at 360×800.
- Reviewer "Demo" chip: it currently covers the status bar. Move it to a small translucent edge tab on the right edge (24×56 visual, 48 hit), hidden on W1; laptop panel unchanged.

## Real-phone rendering bug
On a real phone (standalone/narrow) there's a black/white band above the fake status bar and two status bars. Add viewport-fit=cover, paint each screen's background into env(safe-area-inset-top/bottom), and hide the fake status bar + gesture bar when not inside the laptop frame (the real phone has its own). theme-color per screen (dark on lock, light in app).

## QA (thorough)
- npm test, tsc, lint, build. Update tests that assert layout copy only where copy legitimately moved.
- Re-run scripts/qa-walk.mjs at 360×800 and 412×915, 200% text, reduced motion; lock contrast script; 48dp scan; alt-text scan; no horizontal overflow.
- Before/after screenshots for every screen into shots/11/ (before = current main). Read every PNG; list and fix the top issues until nothing looks wireframe-y: misaligned baselines, orphan words, inconsistent radii, double paddings, truncation.
- Update docs/qa-report.md. Commit in logical steps (11a tokens, 11b lock, 11c app, 11d sheets/flows, 11e phone fixes), push, verify live.
- Low memory: reuse :5173, stop anything you start.
