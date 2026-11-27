# 06 · Glance 2, checkout and ordered (Antigravity)

Follow GEMINI.md and AGENTS.md. Start with an implementation plan artifact and wait for my approval.

Read docs/BUILD_KIT.md §2 steps 8–11, §3 (LS2, A3, A3u, A4, LS3, LS0), §8.

- LS2 only when `shouldShowGlance2` is true; "Buy in L" → unlock → `/#/app/checkout`.
- Checkout: delivery banner first ("Arrives Wed 3 Dec · before you leave on Fri"), item row, owned row ("Yours, not added" with ✓), seller line, reminder checkbox (unchecked), total, "Pay ₹2,239 via UPI".
- Edge states from logic: price changed, sold out (swap), cut-off passed (purchase disabled, link to wear-what-you-own).
- UpiSheetMock (3 neutral UPI rows, "(simulated)") → 1 s → `/#/app/ordered`: check animation, Sunday look card (image 06), "Your lock screen goes back to your photo after the wedding", Done → LS3 if reminder ticked, else LS0.

Acceptance: the full happy path in §3 runs with no dead ends; back works everywhere. Commit `06: checkout`.

**Verify:** use the built-in browser at 360 × 800, attach screenshots of every screen you touched to the walkthrough, list the 3 biggest issues and fix them before saying done.
