# 09 · QA and deploy (Claude Code)

Follow CLAUDE.md and AGENTS.md. Start in plan mode, show the plan, then implement.

Run the whole checklist in docs/BUILD_KIT.md §12 against every screen, at 360 × 800 and 412 × 915. Report a table (item, pass/fail, fix). Fix every fail. Then `npm test`, `npm run build`, commit `09: QA fixes`, push, and confirm the live site works logged out on a phone. Walk the 90-second happy path and every edge toggle on the live link.

**Verify:** run the dev server, take Playwright screenshots at 360 × 800 (command in CLAUDE.md) of every screen you touched, Read them, list the 3 biggest issues and fix them before saying done.
