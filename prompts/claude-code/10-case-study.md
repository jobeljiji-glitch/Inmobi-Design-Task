# 10 · Case-study page (the single submission link) (Claude Code)

Follow CLAUDE.md and AGENTS.md. Start in plan mode, show the plan, then implement.

Read docs/BUILD_KIT.md §13 and the research doc summary in §1–§2.

Build `/#/case`: a long-scroll page outside the phone frame, same tokens, max 70ch text. Sections: problem + persona card + moment; research highlights (4 cards with source links); the four tensions and the side we took; ideation summary + selected direction; workflow (image in public/img/misc/workflow.png if provided); high-fidelity screen gallery (static captures of LS1, A1, Worth it?, LS2, Checkout) each with its decision note from §13; "Try the prototype" button + QR code; other directions.

Acceptance: every image has alt text; links open; readable on a phone. Commit `10: case study`, push.

**Verify:** run the dev server, take Playwright screenshots at 360 × 800 (command in CLAUDE.md) of every screen you touched, Read them, list the 3 biggest issues and fix them before saying done.
