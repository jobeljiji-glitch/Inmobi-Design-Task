# QA report · step 09

BUILD_KIT §12 (A1–A8, B1–B11, accessibility, device) run against every §3 route at **360 × 800** and **412 × 915**.

**How it was run**
- `scripts/qa-walk.mjs [baseUrl] [outDir]` covers all 18 routes, each loaded directly in a fresh logged-out context.
  - Each route is checked for HTTP ≥ 400, failed requests and console errors, plus these DOM checks: targets ≥ 48 dp, target spacing, accessible names, `alt`, broken images, raw icon ligatures, horizontal overflow, timer/scarcity words, and price, family names and headline length on the lock card.
  - The same script walks the 90-second happy path by tapping, and flips all 7 reviewer-panel edge toggles.
  - Output: `shots/qa/<w>x<h>/*.png` and `shots/qa/results.json`.
- `scripts/lock-text-contrast.mjs` measures B2 on the real render of LS1, LS1 + Hide my photo, LS2, LS3 and LS0. It hides all text, then takes the brightest background pixel under each text element and compares it with that element's computed colour. Output: `shots/qa/contrast.json`.
- Unit tests: `npm test`, 118 passing in 10 files (`src/logic/*.test.ts`).
- `shots/` is git-ignored. Every path below is reproduced by the commands above.

## Summary

| | 360 × 800 | 412 × 915 |
|---|---|---|
| Routes loaded directly | 18 / 18 | 18 / 18 |
| HTTP ≥ 400 / failed requests / console errors | 0 | 0 |
| Targets < 48 dp · unnamed controls · `img` without alt · raw icon names · horizontal overflow | 0 · 0 · 0 · 0 · 0 | 0 · 0 · 0 · 0 · 0 |
| Happy path steps (tapped) | 20 / 20 | 20 / 20 |
| Edge toggles via reviewer panel | 7 / 7 | 7 / 7 |
| Lowest lock-screen text contrast | 6.59 : 1 (LS0 clock) | 6.87 : 1 (LS0 clock) |

## Non-invasive (A1–A8)

| ID | Check | 360 | 412 | Evidence | Fix |
|---|---|---|---|---|---|
| A1 | Consent exists, each permission separate and skippable | Pass | Pass | `shots/qa/*/A0.png`: three separate switches and a "Continue" button. Tests: `needs calendar and orders consent (photo optional)`, `A0: without calendar or orders consent the lock screen stays silent; the photo is optional` | — |
| A2 | Stylist appears only for the event; LS0 shows it gone | Pass | Pass | Walk step `LS0 (stylist gone)` checks that "Styled by Glance AI" is absent, `walk-20.png`. Tests: `event must be 5–14 days away`, `LS0 is the family wallpaper only, even after an order with the reminder (the card retires)` | — |
| A3 | No notification, sound or vibration; cap stated | Pass | Pass | No `Notification`, `vibrate`, `Audio` or `setInterval` anywhere in `src/`. Caps are enforced and tested: `max 1 per day`, `max 3 per event; other events do not count`, `quiet hours 22:00–08:00 block the card; can be turned off`. A5 shows "at most once a day" and "Quiet hours: 10 pm – 8 am". | Cap stated in `/#/case` § 5 "Frequency limits (A3)" (step 10) |
| A4 | One card in a swipeable stack; wallpaper visible under "Not now" | Pass | Pass | Pager dots on LS1 (`LS1.png`). Swipe to cricket and Not now → wallpaper: `shots/03-ls1-cricket.png`, `shots/03-ls1-notnow.png` (from `scripts/lock-states.mjs`) | — |
| A5 | Not now / Not for this event / Fewer like this / Turn off each ≤ 2 taps, with Undo, no guilt-trip | Pass | Pass | Not now takes 1 tap; the others take 2 (⋮ → item). Tests: `Not now hides the card; Undo brings it back`, `Not for this event stops the event; Undo restores it`, `Fewer like this switches to show me less; Turn off does not silently turn off` | — |
| A6 | No timers or scarcity copy; the deadline is the real cut-off | Pass | Pass | The scarcity/timer regex matched 0 of 18 routes (`results.json` → `scarce`). Tests: `order cut-off is Tue 1 Dec 23:59 and j1 arrives Wed 2 Dec`, `cut-off passed (clock): after Tue 1 Dec 23:59` | — |
| A7 | "Styled by Glance AI" on every stylist card; disclosure in Worth it? | Pass | Pass | `styledBy: true` on LS1, LS2, LS3 and A1. `A1w.png` shows "Why this, and who earns: Glance earns a small commission…" | — |
| A8 | No price or family names on the lock screen; hide-my-photo works | Pass | Pass | Lock audit: `price:false family:[]` on LS1, and on LS2 and LS3 as reached in the walk. Hide-my-photo edge: no person render, flat-lay shown (`edge-hide-my-photo.png`). Tests: `never shows a price (A8)`, `keeps the names inside the app`, `flat-lay when Hide my photo is on or the photo permission is off` | — |

## Usability and accessibility (B1–B11)

| ID | Check | 360 | 412 | Evidence | Fix |
|---|---|---|---|---|---|
| B1 | Lock card headline ≤ 6 words, 1 primary | Pass | Pass | LS1 6 words over 2 lines, LS2 3 words over 1 line, LS3 5 words over 2 lines. One filled button plus one text button per card. Test: `headlines are 6 words or fewer (B1)` | — |
| B2 | Contrast ≥ 4.5 : 1 text, 3 : 1 UI over the brightest image area | Pass | Pass | Lowest per scene (360 / 412): LS1 7.07 / 7.04 (eyebrow) · LS1 hide-photo 12.16 / 12.31 · LS2 7.23 / 7.51 · LS3 7.23 / 7.51 · LS0 6.59 / 6.87 (clock). Full list in `shots/qa/contrast.json` | — |
| B3 | Targets ≥ 48, ≥ 8 apart, primary in the bottom third | Pass | Pass | 0 targets under 48 dp across 18 routes. 0 spacing collisions, except one scroll-under on A0 at 360 (below). Lock primary centre sits at 83 % / 85 % (LS1), 83 % / 85 % (LS2) and 87 % / 89 % (LS3) of the screen height | Spacing rule written down in decisions.md. Note: at 360 × 800, A0's last "Learn more" scrolls under the sticky Continue bar, but the visible part is still tappable |
| B4 | Status bar, gesture bar, back, bottom sheets | Pass | Pass | Every phone screen has a status bar and a gesture bar (`A1.png`, `A3.png`). Back arrow in the top app bar. Sheets have a drag handle, scrim, focus trap and Esc | **Fixed:** a sheet whose focused button disabled itself (Demo → Simulate votes) ignored Esc and lost its focus trap. `BottomSheet` now also listens on `document` while it's open |
| B5 | Status visible: votes, delivery, order | Pass | Pass | W1 shows "0 of 3 voted". After sending, A1 shows the vote status row. A3 shows "Arrives Wed 2 Dec · before you leave on Fri". A4 Ordered (`walk-19.png`) | — |
| B6 | Every action undoable before payment | Pass | Pass | Tests: `swap is undoable`, `swap then undo returns to j1`, `Not me retires the preview; reset brings it back`, `Not now records a snooze, and Undo removes it` | — |
| B7 | Late items hidden; owned items not in the cart | Pass | Pass | Cut-off edge shows "Nothing can reach you before Friday" (`edge-delivery-cut-off-passed.png`). Tests: `no in-band replacement → late state, never an empty cart`, `the sangeet look uses the kurta and the mojaris he owns; both are excluded` | — |
| B8 | Owned items shown as pictures and labels | Pass (with a noted deviation) | Pass | A1 hero is a picture with a "Yours" tag. A3 uses an icon tile plus the label "Yours, not added", because no photo of his own clothes exists (decisions.md, 28 Nov) | — |
| B9 | No colour-only meaning | Pass | Pass | Tags pair an icon with text ("+ New · ₹1,699", "✓ Yours"). Owned rows pair ✓ with text. The segmented button shows ✓ on the selected option | — |
| B10 | Alt text on every render | Pass | Pass | 0 `img` without `alt` on 18 routes at both sizes. Alts come from copy.ts (`a1.alt.*`) | — |
| B11 | "Preview, not a photo" on the hero; no beautified renders | Pass | Pass | `preview: true` on A1, A1f and W1. Image QA was done in step 08 (decisions.md) | — |
| — | Lock card text at 200 % without clipping | Pass | Pass | LS1 at 200 %: 0 clipped elements, no horizontal overflow, and the card scrolls (`LS1-text200.png`). LS2 and LS3 use the same `GlanceCard`; see `shots/03-ls1-text200*.png` | — |
| — | Reduced motion respected | Pass | Pass | `useReducedMotion` in BottomSheet, LockDeck, UnlockTransition, LookHero, Snackbar, Ordered and ChatMock. Reduced unlock goes straight to A1: `shots/03-ls1-reduced.png` | — |

## Device

| Check | Result | Evidence | Fix |
|---|---|---|---|
| Chrome Android, full-screen from the home screen | Pass | `manifest.webmanifest` sets `display: fullscreen` and `start_url ./#/lock/1`, with 192 and 512 icons. Viewport is `viewport-fit=cover` | **Fixed:** there was no manifest before, so "Add to home screen" opened a browser tab |
| 360 × 800 frame and 412 × 915 phone | Pass | Every row above was run at both sizes | — |
| Every route loads directly (hash routes, base `/Inmobi-Design-Task/`) | Pass (local) | 18 / 18 direct loads with 0 responses ≥ 400. The live run is below | — |

## Icon font (Material Symbols Rounded)

| | Before | After |
|---|---|---|
| woff2 | 5,438,332 B (whole font, `material-symbols@0.49`) | **11,892 B** (64 icons, FILL 0..1, wght 400, opsz 24, GRAD 0) |
| Raw ligature text visible | Possible for up to 3 s (`font-display: block` timeout on a 5.4 MB file) | Never. `.icon` is transparent until `html.icons-ready`; it's a 1em box with overflow hidden |
| Guard against missing icons | None | `IconName` union in `src/ds/iconNames.ts`, so `tsc` rejects any icon outside the subset |

Slow-font test (font held back 2 s): before load `icons-ready=false`, icon colour `rgba(0,0,0,0)`. After load, ready. Screenshots: `shots/qa/icons-slow-font-before.png` and `-after.png`.

## Fixed in this step (the three biggest)
1. **Bottom sheet lost Esc and its focus trap** when the focused control disabled itself (B4, a11y). Fix in `src/ds/BottomSheet.tsx`.
2. **Hero LCP hint was dropped.** React 18 warned on `fetchPriority` on every lock and hub image. Fix in `src/screens/shared/images.ts`.
3. **No home-screen full-screen mode** (Device). Added the manifest and icons.

Also: the new 1em icon box squeezed the ✓ in the segmented button at 412 px. Fixed with `flex-shrink: 0` on `.icon`.

## Live site · https://jobeljiji-glitch.github.io/Inmobi-Design-Task/

Deployed by Actions run [46069192293](https://github.com/jobeljiji-glitch/Inmobi-Design-Task/actions/runs/46069192293) (commit `b049947`): success. Checked with `node scripts/qa-walk.mjs https://jobeljiji-glitch.github.io/Inmobi-Design-Task/ shots/live`, using fresh contexts with no cookies or storage (logged out).

| Check | 360 × 800 | 412 × 915 | Evidence |
|---|---|---|---|
| Root and manifest | 200 | 200 | `curl` on `/` and `/manifest.webmanifest` |
| 18 routes loaded directly (hash refresh) | Pass, 0 responses ≥ 400, 0 console errors | Pass, same | `shots/live/<size>/<id>.png` |
| Happy path LS1 → A1 → Worth it? → Fit → Ask family → share sheet → chat → W1 `/#/v/sanjay` → LS2 → Buy in L → A3 → Pay → UPI → A4 → LS3 → LS0 | 20 / 20 | 20 / 20 | `shots/live/<size>/walk-NN.png` |
| Edge toggles from the reviewer panel: price changed, sold out, cut-off, family says try another, owned works, hide my photo, show me less | 7 / 7 | 7 / 7 | `shots/live/<size>/edge-*.png` |
| Fonts and images under the `/Inmobi-Design-Task/` base | All 200 | All 200 | `assets/material-symbols-rounded-subset-*.woff2` (11.9 kB), Roboto Flex latin and latin-ext, `img/sanjay`, `img/products`, `img/wallpaper` WebP |
| Icons on a slow font | Hidden until loaded | — | `shots/live/icons-slow-font-*.png` |

LS2 and LS3 on the live walk: no ₹ and no family names. Headlines are 3 words / 1 line and 5 words / 2 lines. "Styled by Glance AI" is present on both.

The happy path seeds 3 of 3 votes with the reviewer panel's "Simulate votes", because the vote page records one vote per visitor. That is the intended demo route.

**Not covered here:** a physical Android phone. The 412 × 915 run is Chromium emulation. On a real phone, open the link, then use Chrome ⋮ → Add to home screen to check full-screen mode.

---

# Step 11 · UI refinement (quiet editorial) · re-run

Every screen was relaid out (tokens, lock card, app screens, sheets, real-phone rendering), so the §12 checks were run again on the dev build at **360 × 800** and **412 × 915**. Logic, copy keys and guardrail tests are unchanged apart from the additions listed in `docs/decisions.md` (11a–11e).

| Check | Result |
|---|---|
| `npm test` | 120 passing (adds: lock-hint flag, `familyApproves`, new lock strings in the A8 copy test) |
| `tsc -b` · `oxlint` · `vite build` | clean · clean · built |
| `scripts/qa-walk.mjs`, 18 routes × 2 sizes | 0 targets < 48 dp, 0 spacing conflicts, 0 unnamed controls, 0 missing alt, 0 broken images, 0 raw icon names, 0 horizontal overflow, 0 timer or scarcity words |
| Happy path by tapping (qa-walk), both sizes | all steps ✓, including the A3 reminder (now a switch) → LS3 |
| `scripts/flows-11.mjs` (every A1 sheet, swap + Undo, share, chat, votes, UPI, A4, Done) | 19 steps, 0 console errors, at 360 × 800, 412 × 915 and with reduced motion |
| Reviewer edge toggles | 7 / 7 at both sizes |
| 200 % text, LS1 | card grows (CTA wraps under the headline, "Styled by Glance AI" wraps, never truncates); 0 clipped, scrollable, no overflow |
| Lock text contrast (`lock-text-contrast.mjs`) | all ≥ 4.5:1; lowest 6.76:1 (LS0 clock, phone mode); 5.18:1 on the clock inside the laptop frame |
| Lock card size | 86 dp tall at 360 × 800 (target ≤ 92); head to mojaris visible above it at both sizes |
| Real phone (`scripts/phone-11.mjs`, simulated 28 / 20 dp insets) | no mock status / gesture bars, screen colour painted into the insets, theme-color #000 on lock + A1 and #FBF8F4 in the app, Demo tab 48 × 56 on the right edge (hidden on W1, laptop and while a sheet is open) |

**Before / after:** `node scripts/shots-all.mjs shots/11 before` (taken on 53510cd, before 11a) and `… shots/11 after --412`.

**Fixed during the re-run (the biggest)**
1. 200 % text: the CTA squeezed the headline and "Styled by Glance AI" truncated (an A7 risk). The card row now wraps and the meta line wraps.
2. The vote line ("Votes in · 3 of 3") sat half under A1's sticky bar. It now rides on the bar (B5).
3. The new Demo edge tab overlapped A5 switch rows (qa-walk spacing). It now sits 40 % down over imagery and 72 % down on app screens, and hides while a sheet is open. The hotspot label no longer overlaps its dot's 48 dp box.

**Not testable here:** `display-mode: fullscreen` (installed from the home screen) can't be emulated in Playwright; the mock bars come back there by CSS and need a check on the device.

---

# Step 13 · Edge toggles on the live build

Run on **2026-11-28** after deploying 8cbc960 (13a–13c): `node scripts/qa-walk.mjs https://jobeljiji-glitch.github.io/Inmobi-Design-Task/ shots/live13`. Each toggle is flipped from the reviewer panel (Demo tab) in a fresh browser context. Results are in `shots/live13/results.json`, with screenshots in `shots/live13/<size>/edge-*.png`.

| Edge toggle | What the walk checks | 360 × 800 | 412 × 915 |
|---|---|---|---|
| Price changed | A3 shows ₹1,759 and the price notice | PASS | PASS |
| Sold out in L | "Maroon is sold out in L"; Pay disabled before a pick; picking Black wool enables "Pay ₹1,819" (no auto-swap) | PASS | PASS |
| Delivery cut-off passed | "Nothing can reach you before Friday…" | PASS | PASS |
| Family says try another | Simulated votes → LS2 "Family suggests another option", sub "3 of 3 suggest another jacket" | PASS | PASS |
| Something he owns works | A1 banner "…navy Nehru jacket… No need to buy." | PASS | PASS |
| Hide my photo | LS1 shows the flat-lay, no render of him | PASS | PASS |
| Show me less | LS1 shows the pill, no card | PASS | PASS |

The happy path (LS1 → A1 → A2 → W1 → LS2 → A3 with the reminder → UPI → A4 → LS3 → LS0) passed 20 / 20 steps at both sizes on the live build. Before the push, the same walk passed 7 / 7 toggles at both sizes on the dev build. The jump-list set-ups ("LS2 (sets up votes)", "LS3 (sets up order + reminder)") were checked on the dev build with `scripts/shots-13.mjs`: each shows the stylist card.

---

# Step 14 · "Get opinions" on the live build

Run on **2026-11-28** after deploying fc48067: `node scripts/qa-walk.mjs https://jobeljiji-glitch.github.io/Inmobi-Design-Task/ shots/live14`. Results are in `shots/live14/results.json`. `npm test`: 136 passing in 11 files (adds `majorityYes` for groups of 2 / 3 / 4 / 5, `primaryAction` × 3, `setAskGroup` clears votes).

| Check | 360 × 800 | 412 × 915 |
|---|---|---|
| Routes loaded directly (targets, names, alt, broken images, overflow, network) | 18 / 18 clean | 18 / 18 clean |
| Happy path, tapped (A1 → "Get opinions" → A2 → W1 → LS2 "They said yes" → A3 → UPI → A4 → LS3 → LS0) | 20 / 20 | 20 / 20 |

| Edge toggle | What the walk checks | 360 × 800 | 412 × 915 |
|---|---|---|---|
| Price changed | A3 shows ₹1,759 and the price notice | PASS | PASS |
| Sold out in L | "Maroon is sold out in L"; Pay disabled until he picks; Black wool enables "Pay ₹1,819" | PASS | PASS |
| Delivery cut-off passed | "Nothing can reach you before Friday…" | PASS | PASS |
| They say try another | Simulated votes → LS2 "They'd pick another", visible sub "3 of 3 suggest another jacket" | PASS | PASS |
| Decides alone (new) | A1 bar: outlined "Get opinions", primary "Buy in L · ₹1,699" | PASS | PASS |
| Something he owns works | A1 banner "…navy Nehru jacket… No need to buy." | PASS | PASS |
| Hide my photo | LS1 shows the flat-lay, no render of him | PASS | PASS |
| Show me less | LS1 shows the pill, no card | PASS | PASS |

Lock audit (A8) unchanged: no price and no names on any lock card; LS2 shows counts only and never names the group. The A2 Change sheet, the A1 states (asks first, decides alone, after a yes), LS2 yes / try-another and W1 were screenshotted at 360 × 800 with `scripts/shots-14.mjs` on the dev build before the push.
