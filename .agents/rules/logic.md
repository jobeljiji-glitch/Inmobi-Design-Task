# Logic (always on)

- `src/logic/` is pure TypeScript: no React, no Date.now(), no fetch.
- Implement and unit-test:
  - `isEligible(event, now, settings, deliveryEstimate)`: opted in; event 5–14 days away; delivery ≤ travel date − 1 day; not stopped for this event.
  - `canShowCard(history, now, settings)`: max 1 stylist card per day, 3 per event; never in quiet hours (22:00–08:00); never if "Not for this event" or turned off; "Not now" snoozes 24 h.
  - `voteSummary(votes, familySize)`: counts only (yes / try another / pending), closed after 24 h or when all have voted.
  - `shouldShowGlance2(votes, now, cutoff, purchased)`: votes in AND before cut-off AND not purchased.
  - `checkout(state, edges)`: owned items excluded; price-changed, sold-out (swap to the closest in-band product) and cut-off-passed states.
  - `formatINR(n)`: ₹ with Indian grouping.
- Every function has tests for the happy path and each edge in BUILD_KIT §2.
