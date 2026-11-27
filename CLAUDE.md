@AGENTS.md

# Claude Code specifics

- **Plan first.** For each prompt in `prompts/claude-code/`, start in plan mode, show the plan, then implement.
- **Look at the images.** Use the Read tool on files in `public/img/` and `reference/` before building screens that use them.
- **See your own output.** After building a screen run:
  `npx playwright screenshot --viewport-size=360,800 --device-scale-factor=3 "http://localhost:5173/Inmobi-Design-Task/#/<route>" shots/<name>.png`
  then Read the PNG and check it against BUILD_KIT §8 and §12. Keep `shots/` out of git.
- **Small commits** after each working step.
- **Tests:** `npm test` for `src/logic/` must pass before you move on.
- Record any decision not covered by the kit in `docs/decisions.md` (one line each).
