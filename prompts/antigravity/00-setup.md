# 00 · Setup and deploy an empty app (Antigravity)

Follow GEMINI.md and AGENTS.md. Start with an implementation plan artifact and wait for my approval.

Read AGENTS.md, docs/BUILD_KIT.md §1–§4 and docs/device-android.md.

1. Scaffold Vite (React + TypeScript) **in the repo root**: `npm create vite@latest . -- --template react-ts`. If it says the folder isn't empty, choose **"Ignore files and continue"**. Keep AGENTS.md, CLAUDE.md, GEMINI.md, .agents/, .github/, docs/, prompts/, reference/, public/img/ and scripts/ untouched.
2. Install: `npm install`, then `npm i react-router-dom zustand motion material-symbols @fontsource-variable/roboto-flex`, then `npm i -D tailwindcss@3 postcss autoprefixer vitest @playwright/test sharp @types/node`. Run `npx tailwindcss init -p --ts`.
3. Copy `docs/tokens.css` → `src/styles/tokens.css` and `docs/data/look.json` → `src/data/look.json`. Map the token variables into `tailwind.config.ts` (colors, borderRadius, spacing, fontFamily). Import Roboto Flex and Material Symbols globally.
4. `vite.config.ts`: `base: '/Inmobi-Design-Task/'`. Add `"test": "vitest run"` to package.json scripts.
5. Hash router with placeholder screens for every route in BUILD_KIT §3 (`/#/`, `/#/lock/0..3`, `/#/app/consent`, `/#/app/look`, `/#/app/ask`, `/#/app/checkout`, `/#/app/ordered`, `/#/app/settings`, `/#/v/sanjay`, `/#/case`, `/#/ds`).
6. `src/demo/PhoneFrame.tsx`: 360 × 800 frame on laptop (radius 36, bezel), full-screen under 500 px width; placeholder status bar and gesture bar.
7. `npm run build` must pass. Commit `00: scaffold`. Push. Confirm the GitHub Action deploys and the page opens at https://jobeljiji-glitch.github.io/Inmobi-Design-Task/ .

Acceptance: every placeholder route opens directly by URL on the live site; refreshing a sub-route doesn't 404; docs/ and rule files are untouched.

**Verify:** use the built-in browser at 360 × 800, attach screenshots of every screen you touched to the walkthrough, list the 3 biggest issues and fix them before saying done.
