# 05 · Ask the family and vote page (Claude Code)

Follow CLAUDE.md and AGENTS.md. Start in plan mode, show the plan, then implement.

Read docs/BUILD_KIT.md §3 (A2, A2s, W1), §8.

- `/#/app/ask`: poll card preview (hero, question, two answer pills), recipient "Family (WhatsApp)", privacy line, "Send to WhatsApp".
- ShareSheetMock (Android share sheet, neutral icons, labelled "(simulated)") → ChatMock (one bubble with link card) → "Back to Glance" → A1 shows "Waiting for votes · 0 of 3".
- `/#/v/sanjay`: mobile-Chrome style page (URL bar glance.ai/v/sanjay), question, image, two big buttons, note, count; voting shows thanks and updates the store.
- Reviewer panel: "Simulate votes" (0 → 2 → 3 of 3 over 1.5 s), then "Go to lock screen (Mon)".
- Edge "family said try another": LS2 shows "Family suggests another option"; CTA opens the swap sheet.

Acceptance: /#/v/sanjay works standalone on a phone; counts only, never names, on the lock screen. Commit `05: ask family`.

**Verify:** run the dev server, take Playwright screenshots at 360 × 800 (command in CLAUDE.md) of every screen you touched, Read them, list the 3 biggest issues and fix them before saying done.
