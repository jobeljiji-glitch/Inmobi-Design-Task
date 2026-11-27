# 08 · Real images and polish (Antigravity)

Follow GEMINI.md and AGENTS.md. Start with an implementation plan artifact and wait for my approval.

Prerequisite: PNGs/JPGs exist in public/img/** (BUILD_KIT §5). Read them.

1. Run `node scripts/optimize-images.mjs` (WebP 1080w + 540w). Wire them in with srcset; eager on lock heroes, lazy elsewhere; preload the A1 hero from LS1.
2. Tune the focal point per image so his head never sits under the clock or the card.
3. Check text contrast over each real image; strengthen the scrim if needed.
4. Motion: card entrance (fade + 12 px rise, 300 ms, emphasized), sheet spring, segmented crossfade 200 ms, press scale 0.98. Nothing else.

Acceptance: no layout shift on image load; Lighthouse mobile performance ≥ 85 on /#/lock/1. Commit `08: images and polish`.

**Verify:** use the built-in browser at 360 × 800, attach screenshots of every screen you touched to the walkthrough, list the 3 biggest issues and fix them before saying done.
