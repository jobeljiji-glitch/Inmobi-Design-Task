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
