# Decisions log (agents append one line each)

- 27 Nov: Android only (Glance OEM lock screen + app); iOS listed under "other directions".
- 27 Nov: Persona Sanjay, 35 (fits Glance's 35+ users and the 25–35 ethnic-wear buyer core); no interviews, desk research only.
- 27 Nov: Deploy on GitHub Pages with hash routes, mirroring Navi-Design-Task.
- 27 Nov: Scaffolded Vite in a temp folder and copied files in, so the kit's README.md and .gitignore weren't overwritten.
- 27 Nov: React pinned to 18 (create-vite now defaults to 19); TS `strict: true` added to the template tsconfigs.
- 27 Nov: `npm test` = `vitest run --passWithNoTests` until src/logic tests exist (CI runs npm test).
- 27 Nov: `/`, `/case`, `/ds` render outside the phone frame; every other route renders inside PhoneFrame.
- 27 Nov: Added src-only tokens for the demo frame (--device-bezel, --device-backdrop, --device-screen, --frame-radius, --bezel-w) and Tailwind spacing 10/12/16/20 as multiples of --s-1.
- 27 Nov: Installed Playwright CLI has no --device-scale-factor flag; screenshots taken with a small script using deviceScaleFactor 3.
- 27 Nov: Scenario instants are naive local ISO strings (`YYYY-MM-DDTHH:mm`) with UTC arithmetic, so logic is timezone-free and never reads the real clock.
- 27 Nov: Order cut-off = deliverBy − 2 transit days, 23:59 (Tue 2 Dec 23:59), matching "arrives Wed if you order today" on Mon.
- 27 Nov: Opt-in for eligibility = calendar + orders consent; the photo is optional (no photo → flat-lay).
- 27 Nov: "3× Not now" is handled by the 3-per-event cap (each Not now follows a shown card); no extra auto-stop rule.
- 27 Nov: "Fewer like this" sets show mode to "Show me less"; "Turn off" only records intent (UI opens Settings with Off focused, per S7).
- 27 Nov: Sold-out swap = closest in-band (±60 % price), preferring not cheaper, then nearest price → j3 (per S6). Copy a3.soldout's "₹2,449" becomes the substitute's real price (₹3,499); no ₹2,449 product exists in look.json.
- 27 Nov: Price-changed edge adds ₹60 to the chosen piece (j1 ₹2,239 → ₹2,299 as in the copy at the time; now ₹1,699 → ₹1,759); skipped when sold out is also on.
- 27 Nov: Store = Zustand `persist` over the pure reducer in src/logic/reducer.ts; localStorage wrapped in try/catch; every dismiss and swap is undoable via one snapshot.
- 27 Nov (evening, live re-check): original j1/j2/j3 were sold out in L on Myntra. Replaced with in-stock Fabindia pieces: j1 Men Pure Cotton Nehru Jacket, maroon, ₹1,699 (MRP ₹1,999); j2 Printed Cotton Woven, mustard, ₹1,899 (MRP ₹2,499); j3 Woven Design Pure Wool, black, ₹1,819 (MRP ₹3,499). r1 Vastraa Fusion now ₹1,148, 4.1★, 1,541 ratings, listed as Checkered. Price-changed edge is now ₹1,699 → ₹1,759; sold-out swap lands on j3 at ₹1,819.
