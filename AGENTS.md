# AGENTS.md: shared rules for every coding agent (Antigravity, Claude Code, others)

## What we're building
A high-fidelity, clickable **prototype** of **Glance AI Stylist**: an AI stylist on the Android lock screen, for the InMobi / Glance UX case study. It must look and behave like a real **Android 16 phone (360 × 800 dp)** running the Glance lock-screen layer plus the Glance app. Persona: **Sanjay, 35**. Moment: cousin **Rohan's wedding** (sangeet Sat 6 Dec, wedding Sun 7 Dec, travel Fri, deliver by Thu). Direction: **"One new piece, for the moment."**

It is a prototype: **no backend, no real payments, no real WhatsApp**. All state is simulated in the browser.

## Sources of truth (in this order)
1. `docs/BUILD_KIT.md`: screens and routes (§3), workflow (§2), assets (§5), copy deck (§8, **use it verbatim**), QA (§12), decision notes (§13).
2. `docs/data/look.json`: all product, event, family and price data.
3. `docs/tokens.css`: colour, type, shape, spacing, motion tokens.
4. `docs/device-android.md`: frame, status bar, gesture bar, safe areas.
5. `reference/`: optional screenshots of real Android lock screens and Glance AI (if present, look at them).

If two sources disagree, the higher one wins. If something isn't specified, choose what a real Android 16 / Material 3 Expressive app would do and add one line to `docs/decisions.md`.

## Stack (don't change without a line in `docs/decisions.md`)
- Vite + React 18 + TypeScript (strict)
- Tailwind CSS 3, with **all colours, radii, spacing and type mapped to the CSS variables in `docs/tokens.css`** (copied to `src/styles/tokens.css`)
- State: Zustand store wrapping a **pure reducer** in `src/logic/` (eligibility, frequency caps, votes, delivery cut-off, checkout edge states)
- Simulated clock: scenario time points (LS1 Sat 29 Nov 19:42 · LS2 Mon 1 Dec 18:58 · LS3 Sat 6 Dec 17:00 · LS0 Mon 8 Dec 08:15). Never call `Date.now()` in components.
- Motion: `motion` (Framer Motion) for the unlock transition, sheets and card entrance
- Icons: Material Symbols Rounded (`material-symbols` package)
- Font: Roboto Flex (`@fontsource-variable/roboto-flex`)
- Tests: Vitest for `src/logic/`; Playwright for screenshots
- Router: **hash routing** (`/#/lock/1`) so GitHub Pages works on refresh
- Deploy: GitHub Pages via `.github/workflows/deploy.yml`; Vite `base` = `/Inmobi-Design-Task/`

## Folder layout
```
src/
  logic/        pure domain: types, eligibility, caps, votes, checkout, money format (NO React)
  store/        Zustand store + scenario clock
  ds/           design-system components (tokens only, no raw hex)
  screens/      lock/, app/, web/ (vote page), mocks/ (share sheet, WhatsApp, UPI)
  demo/         PhoneFrame, ReviewerPanel (jump list, edge toggles, reset)
  data/         look.json (copied from docs/data), copy.ts (from BUILD_KIT §8)
docs/           kit, tokens, device, decisions.md (agents append), image prompts
reference/      optional screenshots (read-only)
public/img/     generated images and packshots (see BUILD_KIT §5)
```

## Hard rules
- **No raw hex in components.** Tokens only. Add a token if missing and note it.
- **Logic lives in `src/logic/` and is unit-tested** before any UI uses it.
- **Money:** integer rupees; format `₹2,239` (Indian grouping, no decimals).
- **Lock-screen card:** 1 eyebrow, 1 headline (≤ 6 words), 1 supporting line, 1 primary button, 1 text button. **No price and no family names on the lock screen.**
- **Non-invasive by design:** no notification UI, no sound, no countdown timers, no scarcity copy. Every dismiss has Undo. (BUILD_KIT §12, A1–A8.)
- **Honesty:** "Styled by Glance AI" on every stylist card; "Preview, not a photo" on the hero; commission disclosure in Worth it?.
- **No third-party brand assets:** no Glance, Myntra, WhatsApp, UPI-app or Fabindia logo artwork. Text names only, neutral icons. WhatsApp and UPI screens are labelled "(simulated)". Product photos are the retailer packshots in `public/img/products/`, used for this case study only.
- **Accessibility:** tap targets ≥ 48 dp with ≥ 8 dp spacing; every icon button has an `aria-label`; text contrast ≥ 4.5:1 (UI 3:1); alt text from copy.ts on every render; `prefers-reduced-motion` respected; sheets trap focus and close on Esc.

## Verification loop (every screen)
1. Run the dev server and open the screen at **360 × 800** (and once at 412 × 915).
2. Screenshot it. Check: headline ≤ 2 lines, nothing under the clock or gesture bar, contrast over the brightest image area, targets ≥ 48 dp.
3. List the 3 biggest problems against BUILD_KIT §8 and §12 and fix them.
4. `npm test` must pass for logic.
5. Commit with a message naming the step (e.g. `03: lock screen glance 1`).

## Definition of done (whole prototype)
- The 90-second happy path in BUILD_KIT §3 runs with no dead ends.
- Every edge state (price changed, sold out, cut-off passed, family said try another, hide my photo, show me less) can be triggered from the reviewer panel and shows the specified copy.
- Laptop view: phone frame + reviewer panel. Android phone: the app fills the screen with correct safe areas.
- Deployed to GitHub Pages; the link works logged out on a phone; `/#/case` is the case-study page.
