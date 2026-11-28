# 13 · Edge-case fixes + commerce model + brief coverage (Claude Code)

Follow CLAUDE.md and AGENTS.md. Plan mode first. Log every decision in docs/decisions.md.

## A. Edge-case bugs found on the live site (fix + test each)
1. **Sold out in L must not auto-swap.** Today checkout silently replaces the maroon jacket with the black wool one. Substituting what goes in someone's cart without asking breaks consent, and his family voted on the maroon. New behaviour: Checkout shows a notice "Maroon is sold out in L" with two choices as rows (Black wool · ₹1,819 · arrives Thu 3 Dec; Mustard print · ₹1,899 · arrives Wed 2 Dec) plus "Ask family again". Pay stays disabled until he picks. Note under the choice: "Your family voted on the maroon." Update tests (replace the auto-swap test).
2. **LS2 "Family suggests another option"** shows the sub-line "3 of 3 · arrives Wed if you order today", which pushes a purchase. Use "2 of 3 suggest another jacket" (real counts) with CTA "See options".
3. **Reviewer jump list: LS2 and LS3 open as an empty lock screen** because they're gated (votes / purchase + reminder). Keep the gates, but make those two jump-list entries set up the needed state first (LS2: simulate a yes majority; LS3: purchased + reminder ticked), and label them "(sets up votes)" / "(sets up order + reminder)".
4. **"Something he owns works"** says a navy blazer works with the kurta, which is odd styling. Change the owned item o3 to "Navy Nehru jacket (2023)" in docs/data/look.json and src/data/look.json, banner: "You already own a navy Nehru jacket that works with your cream kurta. No need to buy."
5. Re-run every edge toggle on the live build after deploy and paste a pass/fail table into docs/qa-report.md.

## B. Commerce model (decision: Glance styles, the retailer sells)
Evidence: Glance positions itself as "not a marketplace" (retailer keeps checkout and the customer), and its only native in-app checkout is an agentic-commerce integration (PayPal, US) where the retailer stays merchant of record. India equivalent: partner checkout API + UPI intent.
- Checkout keeps the in-app flow (the brief's app surface includes "pay"), but make the model explicit: add a compact row "Ordering from your Myntra account · Home, Pune · Change" (linked once, on first purchase) and keep "Sold & delivered by Myntra". The UPI sheet already says "Paying ₹1,699 to Myntra".
- Add a quiet fallback text link under Pay: "Prefer the Myntra app? Continue there" (prototype: a small sheet that explains the hand-off: the item and size L go into his Myntra cart).
- Look hub swap strip: keep 3 curated options (1 default + 2 swaps) as a deliberate cap, not a prototype limit. Add a 4th tile "More on Myntra" that opens a small sheet: "Opens Myntra filtered to Nehru jackets · L · arrives by Thu 3 Dec". No search inside Glance.

## C. Case study (/#/case, still ≤ 700 words) + 2-page PDF
- Add "The brief's four questions" as 4 one-line answers: why hand over a photo (value first, photo optional, three separate permissions); doesn't look like me / flatters (no slimming, Preview not a photo, Doesn't look like me? retires it); public lock screen (his rules: no names or prices, hide my photo, card retires); taste without sameness (learns from orders he kept, swaps he picks, family votes and "Fewer like this"; one safe pick plus one step further, never a feed).
- Add one decision card "Glance styles, the retailer sells": why no search and only 3 options (one moment, persona avoids shopping, choice overload, Glance is not a marketplace), how payment works (Myntra is merchant of record, UPI intent, hand-off fallback).
- Add one line "Parked: price hold until the event, rental, wardrobe import, iOS" before the footer.
- Regenerate public/docs/glance-ai-stylist-case-study.pdf (still 2 pages if possible).

npm test, tsc, build; screenshots of every changed screen at 360×800, read them, fix issues. Commit 13a (edges), 13b (commerce), 13c (case), push, verify live. Low memory: reuse :5173, stop anything you start.
