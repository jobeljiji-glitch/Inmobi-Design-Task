# Glance AI Stylist: Build Kit

**Project:** InMobi / Glance UX case study, "Your AI stylist on the lock screen"
**Designer:** Jobel · **Prepared:** 27 Nov 2026 · **Target submission:** Sat 28 Nov, about 11 am IST
**Research and rationale:** the doc "Glance AI Stylist — Problem Framing & Research" (sections 1–25). This file is the build reference: every asset, prompt, string, token and build step in one place.

---

> **Process note (27 Nov):** this repo follows the Navi-Design-Task setup. Stack, deploy and agent rules live in `AGENTS.md` (they override sections 4, 10 and 11 here); the build prompts live in `prompts/antigravity/` and `prompts/claude-code/`. Product data is in `docs/data/look.json`, tokens in `docs/tokens.css`, and image prompts in `docs/IMAGE_PROMPTS.md`. Deploy is **GitHub Pages with hash routes** (`/#/lock/1`), not Vercel.

## 0. How to use this file

1. Create the project folder (Stage 0) and copy this file into it as `docs/BUILD_KIT.md`.
2. Copy section 10 into the project root as `CLAUDE.md`. Claude Code in Antigravity reads it on every run.
3. Generate the images (section 6) while the scaffold is being built (Stages 1–2 run in parallel).
4. Run the build prompts in section 11 **one stage at a time**. Check each stage's acceptance criteria before moving on.
5. Before deploying, go through the QA checklist (section 12) line by line.

Anything in `[brackets]` is something you fill in.

---

## 1. Project snapshot

| | |
| --- | --- |
| **Brief** | An AI stylist on the lock screen that shows the user wearing real products, picked for something in their day, taking them from "that's me" to "I'll buy it". Deliverables: at least 1 high-fidelity lock screen, at least 1 app screen, a clickable flow from glance to purchase, and 3–5 lines of reasoning per decision. |
| **Platform** | Android only: the Glance OEM lock-screen layer plus the Glance app. Frame 360×800 dp. |
| **Persona** | **Sanjay, 35**, accounts lead in Pune, married to Priya, with a 5-year-old daughter. Medium build, size L, 34 waist. Uses a ₹15–20k Samsung Galaxy M-series and has never changed his lock screen (a family photo, with Glance on). Avoids shopping and always asks "is it worth it?". Stays in his comfort zone. Priya and his sister Meera approve purchases in the family WhatsApp group; he pays himself. |
| **Moment** | Cousin Rohan's wedding in Nashik. **Sat 5 Dec sangeet (evening), Sun 6 Dec wedding (morning).** The family drives up Friday, so the order must arrive by **Thu 3 Dec**. |
| **Direction** | **"One new piece, for the moment."** The lock screen names the event and the single item he needs. The app answers his doubts on one screen (why this, is it worth it, will it fit), then helps him ask family (optional) and check out with only items that arrive in time. |
| **Positions we defend** | Honest over flattering · help him spend well, not more · it's his lock screen, so the look only appears for real moments · familiar first, with step-ups he chooses. |

---

## 2. Selected workflow (condensed)

```
0 Opt-in (once)    selfie + event access + order history, each asked separately and each skippable
1 Detect           calendar: "Rohan's wedding, Nashik, 5–6 Dec"
2 Eligible?        opted in · event 5–14 days away · an item can arrive 1 day before travel · not stopped
                   └─ no → stay silent
3 Build            dress code + venue weather + owned items + 1 new piece (size L, in stock, usual price band)
                   render → automatic face/body check (fail → no card)
4 Glance 1         first screen wake after 6 pm · no sound, no notification · max 1/day, 3/event
5 Response         See the look → app · Not now → snooze 24 h · long-press → Not for this event / Fewer like this / Turn off (+ Undo)
6 Decide (app)     Look hub → Worth it? sheet · Will it fit? sheet · Swap sheet · "you own one that works" state
7 Ask (optional)   WhatsApp share → web vote page (no app) → closes after 24 h or once everyone has voted
8 Glance 2         ONLY if votes are in AND before the cut-off AND not yet bought · shows counts, never names
9 Buy              re-check price and stock · owned items excluded · "Sold & delivered by Myntra" · UPI
10 Wear (opt-in)   Sat 5 pm reminder, only if he ticked the box at checkout
11 Retire          day after the event: card removed, family photo is the only thing left
```

**Edge states to prototype** (reachable from the reviewer menu): price changed · sold out in L (he picks a replacement) · cut-off passed (wear what you own) · family said "Try another" · hide-my-photo mode.

---

## 3. Prototype scope: screens and routes

| ID | Route | Screen | Primary action | Secondary / gestures |
| --- | --- | --- | --- | --- |
| R0 | `/` | Reviewer start (outside the phone frame): title, Start, jump-to menu, reset, edge-state toggles | Start prototype | Jump to any screen |
| LS1 | `/lock/1` | Lock screen · Sat 28 Nov, 7:42 pm · Glance 1 | See the look | Not now · long-press menu · swipe to the next Glance card (cricket) |
| LS2 | `/lock/2` | Lock screen · Mon 30 Nov, 6:58 pm · Glance 2 (family says yes) | Buy in L | Not now · long-press |
| LS3 | `/lock/3` | Lock screen · Sat 5 Dec, 5:00 pm · opt-in reminder | Open look | Dismiss |
| LS0 | `/lock/0` | Lock screen · after the event · family photo only | — | Shows the stylist is gone |
| UN | (overlay) | Unlock transition: fingerprint pulse, then the card expands into the app hero (shared element) | — | — |
| A0 | `/app/consent` | One-time opt-in (3 permissions) | Continue | Skip each one |
| A1 | `/app/look` | Look hub: hero, New/Yours tags, Sangeet/Wedding toggle, why, rows | Ask family | Buy · tap jacket = Swap sheet |
| A1w | `/app/look?sheet=worth` | Worth it? bottom sheet | Got it | Why this, who earns |
| A1f | `/app/look?sheet=fit` | Will it fit? bottom sheet | Got it | Doesn't look like me? |
| A1s | `/app/look?sheet=swap` | Swap sheet: Usual · A step further · Warmer | Choose | Cancel |
| A1n | `/app/look?sheet=notme` | Not me: choose a reason (Face / Body / Colour), regenerate | Regenerate | Cancel |
| A2 | `/app/ask` | Ask the family: poll card preview, WhatsApp | Send to WhatsApp | Back |
| A2s | (overlay) | Android share sheet mock, then WhatsApp chat preview with the link card | Send | — |
| W1 | `/v/sanjay` | Family vote page (mobile web, Chrome chrome) | Looks good | Try another |
| A3 | `/app/checkout` | Checkout | Pay ₹1,699 via UPI | Back · reminder checkbox |
| A3u | (overlay) | UPI app picker plus success (mock) | — | — |
| A4 | `/app/ordered` | Ordered: arrives Wed 2 Dec, Sunday look preview | Done | View Sunday look |
| A5 | `/app/settings` | Glance AI settings: Show on lock screen (moments only / show me less / off), Hide my photo, Quiet hours, Data and permissions | — | — |

**Happy path for reviewers (about 90 seconds):** LS1 → See the look → A1 → Worth it? → Fit → Ask family → W1 (vote) → LS2 → Buy in L → A3 → Pay → A4 → LS3 → LS0.

---

## 4. Folder structure

```
glance-stylist/
├─ CLAUDE.md                     ← section 10
├─ docs/BUILD_KIT.md             ← this file
├─ public/
│  └─ img/
│     ├─ sanjay/                 ← generated (section 6)
│     ├─ products/               ← retailer packshots (section 5)
│     ├─ wallpaper/              ← family photo
│     └─ misc/                   ← cricket card bg, avatars (optional)
├─ src/
│  ├─ data/look.json             ← section 9
│  ├─ data/copy.ts               ← section 8
│  ├─ styles/tokens.css          ← section 7
│  ├─ components/                ← PhoneFrame, StatusBar, GestureBar, LockScreen, GlanceCard,
│  │                               BottomSheet, Chip, Button, TopAppBar, Segmented, ProductRow ...
│  ├─ screens/                   ← one file per screen ID
│  ├─ state/proto.ts             ← prototype state (votes, swap choice, edge toggles, reset)
│  └─ main.tsx / App.tsx / routes.tsx
└─ scripts/optimize-images.mjs   ← sharp: to WebP, 1080w and 540w
```

---

## 5. Asset manifest

**A. Generated images** (prompts in section 6). Export as PNG, then the optimizer script converts to WebP.

| # | File | Size / ratio | Used on | Status |
| --- | --- | --- | --- | --- |
| 01 | `sanjay/01-anchor-full.png` | 2:3, ≥1024 px wide | reference only | [ ] |
| 02 | `sanjay/02-anchor-face.png` | 1:1 | reference only | [ ] |
| 03 | `sanjay/03-sangeet-j1.png` | 9:16, ≥1080×1920 | LS1, LS2, A1 (Sangeet), A2, W1 | [ ] |
| 04 | `sanjay/04-sangeet-j2.png` | 9:16 | A1 after swap (printed) | [ ] |
| 05 | `sanjay/05-sangeet-j3.png` | 9:16 | A1 after swap (wool) | [ ] |
| 06 | `sanjay/06-wedding-j1.png` | 9:16 | A1 (Wedding toggle), A4, LS3 alt | [ ] |
| 07 | `wallpaper/07-family-beach.png` | 9:16 | LS0, the base layer under every Glance card, cricket card | [ ] |
| 08 | `sanjay/08-flatlay-j1.png` | 1:1 | Hide-my-photo mode, W1 secondary | [ ] |
| 09 | `misc/09-cricket-bg.png` | 9:16 | Second Glance card (shows the stylist is one card among many) | [ ] optional |
| 10 | `sanjay/10-regenerated-j1.png` | 9:16 | "Not me" result: a variant of 03 with a slightly different crop or pose | [ ] optional |

**B. Real product packshots.** Open each link, save the main image as shown, and confirm stock in L.

| Key | Product | Link | Price (27 Nov) | Save as | Role |
| --- | --- | --- | --- | --- | --- |
| j1 | Fabindia Men Pure Cotton Nehru Jacket (maroon) | https://www.myntra.com/nehru-jackets/fabindia/fabindia-men-pure-cotton-nehru-jacket/37341932/buy | ₹1,699 | `products/j1.jpg` | Default |
| j2 | Fabindia Printed Cotton Woven Nehru Jacket (mustard) | https://www.myntra.com/nehru-jackets/fabindia/fabindia-printed-cotton-woven-nehru-jackets/44836806/buy | ₹1,899 | `products/j2.jpg` | A step further |
| j3 | Fabindia Men Woven Design Pure Wool Nehru Jacket (black) | https://www.myntra.com/nehru-jackets/fabindia/fabindia-men-woven-design-pure-wool-nehru-jacket/31957836/buy | ₹1,819 | `products/j3.jpg` | Warmer |
| r1 | Vastraa Fusion Men Checkered Nehru Jacket | https://www.flipkart.com/vastraa-fusion-sleeveless-solid-men-jacket/p/itm877cd6e626c19 | ₹1,148 (4.1★, 1,541 ratings) | `products/r1.jpg` | Honest cheaper alternative (shown in Worth it? only) |

> Prices move. Re-checked live on 27 Nov evening: the first three jackets picked were sold out in L, so j1–j3 were replaced with in-stock Fabindia pieces (L available). Re-check all four before submission and update `look.json`. The 30-day price history in the prototype is **illustrative** and is labelled as such in the case study.

**C. UI assets (no generation needed)**

| Asset | Source |
| --- | --- |
| Font: Roboto Flex (variable) | `npm i @fontsource-variable/roboto-flex` |
| Icons: Material Symbols Rounded | `npm i material-symbols` (or the Google Fonts CSS) |
| Family avatars (Priya, Meera, Anil) | Initials in tonal circles, not photos (privacy, and no extra generation) |
| Glance label | Text only: "Styled by Glance AI" in label-medium, plus a sparkle icon. **Do not copy Glance's logo artwork.** |
| WhatsApp, UPI, Myntra mentions | Text names only. No third-party logos inside the UI mock; use neutral icons. |

---

## 6. Image generation prompts

**Tool:** a multi-reference image model (Gemini image / Nano Banana, in the Gemini app, AI Studio or Antigravity). **Rule:** make 01 first; every later image is an edit with references attached. Writing each image from scratch makes the face drift.

| File | Attach as references |
| --- | --- |
| 01 | none |
| 02 | 01 |
| 03 | 01, 02, `products/j1-jacket.jpg` |
| 04 / 05 | 03, `products/j2.jpg` or `products/j3.jpg` |
| 06 | 01, 02, `products/j1-jacket.jpg` |
| 07 | none |
| 08 | `products/j1-jacket.jpg` |
| 09 | none |
| 10 | 03 |

### 01 · Anchor, full body
```
Photorealistic full-body studio photograph of an Indian man, 35 years old, about 173 cm tall, medium build, warm medium-brown skin, short neat black hair, light stubble, calm friendly expression. Natural skin texture with no retouching, no slimming and no idealised physique. He wears a plain white crew-neck t-shirt and dark grey straight trousers. Standing straight, front view, arms relaxed. Plain light-grey seamless background, soft even daylight, 50 mm lens at chest height. Vertical 2:3.
```

### 02 · Anchor, face
```
Same man as the reference image: identical face, hairline, stubble, skin tone and build. Head-and-shoulders portrait, three-quarter angle, same light-grey background and soft daylight. Photorealistic, no retouching. Square 1:1.
```

### 03 · Sangeet hero (jacket 1) — the most important image
```
Use reference images 1 and 2 for the man's identity and body: keep his face and build exactly, and do not slim or beautify him. Use reference image 3 for the Nehru jacket: match its colour, weave, collar and button count exactly. He wears that jacket over a plain cream cotton kurta reaching mid-thigh, a white churidar pyjama and tan leather mojaris. Setting: an evening sangeet on a garden lawn in Nashik, warm string lights and marigold garlands softly out of focus, a few guests blurred in the background. He stands three-quarter to camera with a relaxed half-smile. Composition for a phone lock screen, vertical 9:16: full body visible, head at about 38% from the top, the top 25% darker and quiet for the clock, the bottom 30% less busy for a text card. Photorealistic, 35 mm lens, shallow depth of field, natural skin.
```

### 04 / 05 · Swaps (jacket 2 printed, jacket 3 wool)
```
Edit the attached sangeet photo: keep the man, his pose, expression, kurta, background, lighting and framing exactly the same. Replace only the Nehru jacket with the jacket in the attached packshot, matching its colour, pattern, fabric and buttons exactly. Do not change his face or body shape.
```

### 06 · Sunday wedding look (jacket 1)
```
Use reference images 1 and 2 for the man's identity and body exactly, with no slimming. Use reference image 3 for the Nehru jacket, matched exactly. He wears the jacket over a crisp white full-sleeve formal shirt, buttoned to the collar, with beige trousers and brown leather loafers. Setting: a morning Hindu wedding venue, a softly lit mandap with white and yellow flowers, guests out of focus. Soft morning daylight. Three-quarter stance, gentle smile. Vertical 9:16: head at about 38% from the top, quiet top and bottom bands. Photorealistic, 35 mm lens.
```

### 07 · Family-photo wallpaper (his own lock screen)
```
Candid photograph taken by a parent on a phone: an Indian woman in her early 30s in a simple cotton kurta, laughing, holding hands with her 5-year-old daughter on a beach in Goa at golden hour, waves behind them, warm natural light, slight motion. Ordinary family snapshot quality, not a studio shoot. Vertical 9:16, subjects in the lower half, open sky in the top third for the clock.
```

### 08 · Flat-lay (hide-my-photo mode)
```
Top-down flat-lay on a warm off-white linen surface: the Nehru jacket from the reference image, laid open, over a folded plain cream cotton kurta, with tan leather mojaris beside them. Soft daylight, gentle shadows, no person. Square 1:1. Match the jacket's colour and weave exactly.
```

### 09 · Cricket card background (optional)
```
Moody wide shot of an Indian cricket stadium at night under floodlights, seen from high in the stands, crowd as soft bokeh, no players identifiable, no logos, no text, no team colours. Vertical 9:16, darker top third.
```

### 10 · Regenerated look after "Not me" (optional)
```
Edit the attached photo: keep the man's identity, body, outfit and setting identical. Change only the camera angle slightly (a little more frontal) and his expression to a natural, open smile. No slimming, no skin smoothing.
```

### Image QA, before any image goes in
- [ ] The face matches 01.
- [ ] The body matches 01 (no slimming, no bulking up).
- [ ] Jacket colour, weave and button count match the packshot.
- [ ] Hands and fingers look normal.
- [ ] There is no text, logo or watermark.
- [ ] The clock zone (top 25%) and card zone (bottom 30%) are clear.
- [ ] Skin tone is the same across 03, 04, 05 and 06.
- [ ] It looks like a photo of an ordinary man, not a model.

---

## 7. Design tokens (Material 3 Expressive, custom warm palette)

The palette takes its warmth from the sangeet image (marigold and dusk). Every text pair was checked against WCAG 2.2: body text on surface 16.6:1, on-surface-variant 9.0:1, on-primary 7.7:1, the outline as a UI element 4.3:1 (minimum 3:1), and white on the lock card 15.3:1.

```css
/* src/styles/tokens.css */
:root {
  /* Colour roles: app (light) */
  --md-primary: #6B4E16;
  --md-on-primary: #FFFFFF;
  --md-primary-container: #F9DDB0;
  --md-on-primary-container: #261900;
  --md-secondary: #6A5D4C;
  --md-secondary-container: #F3E0CB;
  --md-on-secondary-container: #241A0E;
  --md-surface: #FFFBF7;
  --md-surface-container-low: #FAF3EC;
  --md-surface-container: #F4EDE5;
  --md-surface-container-high: #EEE7DF;
  --md-on-surface: #1F1B16;
  --md-on-surface-variant: #50453A;
  --md-outline: #82766A;
  --md-outline-variant: #D4C4B5;
  --md-success: #2E6B3F;
  --md-error: #BA1A1A;
  --md-scrim: rgba(0, 0, 0, 0.32);

  /* Lock screen */
  --lock-text: #FFFFFF;
  --lock-text-muted: #E9E1D9;
  --lock-card-bg: rgba(42, 36, 29, 0.72);      /* plus backdrop-filter: blur(24px) saturate(1.2) */
  --lock-card-border: rgba(255, 255, 255, 0.14);
  --lock-scrim-top: linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,0) 28%);
  --lock-scrim-bottom: linear-gradient(0deg, rgba(0,0,0,.72) 0%, rgba(0,0,0,0) 45%);
  --lock-cta-bg: var(--md-primary-container);
  --lock-cta-fg: var(--md-on-primary-container);

  /* Type: Roboto Flex */
  --font: "Roboto Flex Variable", "Roboto Flex", system-ui, sans-serif;
  --clock: 300 84px/88px var(--font);           /* lock clock, tabular figures */
  --display-s: 400 36px/44px var(--font);
  --headline-s: 500 24px/32px var(--font);      /* lock card headline */
  --title-l: 500 22px/28px var(--font);
  --title-m: 600 16px/24px var(--font);
  --body-l: 400 16px/24px var(--font);
  --body-m: 400 14px/20px var(--font);
  --label-l: 600 14px/20px var(--font);
  --label-m: 600 12px/16px var(--font);

  /* Shape (M3 Expressive) */
  --r-xs: 4px; --r-s: 8px; --r-m: 12px; --r-l: 16px; --r-xl: 28px; --r-full: 999px;

  /* Spacing: 4dp grid */
  --s-1: 4px; --s-2: 8px; --s-3: 12px; --s-4: 16px; --s-5: 20px; --s-6: 24px; --s-8: 32px;

  /* Elevation */
  --e-1: 0 1px 2px rgba(0,0,0,.08), 0 1px 3px rgba(0,0,0,.06);
  --e-3: 0 4px 12px rgba(0,0,0,.12);

  /* Motion */
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-emphasized: cubic-bezier(0.05, 0.7, 0.1, 1);
  --d-short: 200ms; --d-medium: 300ms; --d-long: 450ms;

  /* Device */
  --frame-w: 360px; --frame-h: 800px;
  --status-h: 32px; --gesture-h: 24px;
  --touch-min: 48px;
}
@media (prefers-reduced-motion: reduce) {
  :root { --d-short: 0ms; --d-medium: 0ms; --d-long: 0ms; }
}
```

**Component rules**
- Buttons: filled (primary-container on the lock screen, primary in the app), tonal, text. Height 48dp, radius full, label-l. At least 8dp between targets.
- Bottom sheet: radius-xl top corners, drag handle 32×4, scrim, swipe down or tap the scrim to close, focus moves into the sheet.
- Chips: "+ New" (tonal primary with icon), "✓ Yours" (outlined with icon). Always icon **plus** text, never colour alone.
- Lock card: 16dp side margins, radius-xl, padding 20dp, blurred bg, max 2 text blocks plus 1 button row. The headline is 6 words or fewer.
- Images: `object-fit: cover`, focal point at 50% 38% (Sanjay's head), `alt` written per section 8.

---

## 8. Copy deck

**Lock screen**
| Key | Text |
| --- | --- |
| lock.label | Styled by Glance AI |
| ls1.eyebrow | SAT 5 – SUN 6 DEC |
| ls1.headline | Wedding next weekend: add a jacket |
| ls1.sub | Goes over your cream kurta |
| ls1.cta | See the look |
| ls1.dismiss | Not now |
| ls2.eyebrow | SANGEET · SAT 5 DEC |
| ls2.headline | Family says yes |
| ls2.sub | 3 of 3 · arrives Wed if you order today |
| ls2.cta | Buy in L |
| ls3.eyebrow | TONIGHT · SANGEET |
| ls3.headline | Jacket over your cream kurta |
| ls3.sub | Tan mojaris. Have a great evening. |
| ls3.cta | Open look |
| longpress.title | Glance AI styling |
| longpress.items | Not now (until tomorrow) · Not for this event · Fewer like this · Turn off on lock screen |
| longpress.undo | Hidden until tomorrow. Undo |
| unlock.hint | Unlock to continue |

**App · Look (A1)**
| Key | Text |
| --- | --- |
| a1.title | Rohan's wedding |
| a1.dates | Sat 5 – Sun 6 Dec · Nashik |
| a1.tag.new | New · ₹1,699 |
| a1.tag.yours | Yours |
| a1.toggle | Sangeet · Wedding |
| a1.why.sangeet | Festive, not flashy. Your cream kurta stays; the jacket makes it an occasion. Nashik evenings are cool, so a jacket helps. |
| a1.why.wedding | Same jacket over your white shirt for the morning ceremony. One buy, two looks. |
| a1.row.worth | Worth it? · ₹1,699 |
| a1.row.fit | Fit · L, from orders you kept |
| a1.cta | Ask family |
| a1.secondary | Buy |
| a1.preview | Preview, not a photo |
| a1.owned-alt (edge) | You already own a navy Nehru jacket that works with your cream kurta. No need to buy. See how to wear it → |
| a1.alt.sangeet | Preview: you in a woven Nehru jacket over your cream kurta at an evening sangeet. |
| a1.alt.wedding | Preview: you in the same jacket over a white shirt at a morning wedding. |

**Worth it? sheet (A1w)**
| Key | Text |
| --- | --- |
| worth.title | Is it worth it? |
| worth.price | ₹1,699 on Myntra |
| worth.price.sub | Lowest price we found today |
| worth.looks | 2 looks this weekend |
| worth.looks.sub | Sangeet + wedding, and office functions after |
| worth.trend | Price steady for 30 days |
| worth.trend.sub | No sale announced before your event |
| worth.alt | A ₹1,148 option exists (4.1★) |
| worth.alt.sub | Thinner fabric, no known brand. We picked Fabindia for fit and finish. |
| worth.disclosure | Why this, and who earns: Glance earns a small commission from Myntra if you buy. No brand paid to be shown here. |
| worth.ok | Got it |

**Will it fit? sheet (A1f)**
| Key | Text |
| --- | --- |
| fit.title | Will it fit? |
| fit.size | L |
| fit.size.sub | Based on 3 orders you kept |
| fit.rows | Shoulders · true to size / Waist · relaxed / Length · hip length |
| fit.badge | Preview, not a photo. Real fabric drapes a little differently. |
| fit.notme | Doesn't look like me? |
| fit.ok | Got it |
| notme.title | What looks off? |
| notme.options | Face · Body shape · Colour · Something else |
| notme.cta | Fix it |
| notme.done | Updated. This preview won't be used again. |

**Swap sheet (A1s)**
| Key | Text |
| --- | --- |
| swap.title | Try a different jacket |
| swap.j1 | Usual · Maroon cotton · ₹1,699 |
| swap.j2 | A step further · Mustard print · ₹1,899 |
| swap.j3 | Warmer · Black wool · ₹1,819 |
| swap.cta | Choose |

**Ask the family (A2) and vote page (W1)**
| Key | Text |
| --- | --- |
| a2.title | Ask the family |
| a2.question | Jacket for Rohan's wedding? |
| a2.answers | Looks good · Try another |
| a2.to | Family (WhatsApp) |
| a2.privacy | Only this preview is shared. Votes come back to you. |
| a2.cta | Send to WhatsApp |
| wa.message | Jacket for Rohan's wedding? Tap to vote 👇 glance.ai/v/sanjay |
| w1.title | Sanjay asks: |
| w1.question | Jacket for the sangeet? |
| w1.yes | Looks good |
| w1.no | Try another |
| w1.note | No app or login needed |
| w1.count | 2 of 3 voted |
| w1.thanks | Thanks! Sanjay will see your vote. |

**Checkout (A3) and Ordered (A4)**
| Key | Text |
| --- | --- |
| a3.title | Checkout |
| a3.delivery | Arrives Wed 2 Dec · before you leave on Fri |
| a3.item | Maroon Nehru jacket · L · Fabindia · ₹1,699 |
| a3.owned | Cream kurta · Yours, not added |
| a3.seller | Sold & delivered by Myntra |
| a3.remind | Remind me what to wear on Sat, 5 pm |
| a3.total | Total ₹1,699 |
| a3.cta | Pay ₹1,699 via UPI |
| a3.price-changed (edge) | Price updated from ₹1,699 to ₹1,759 since this morning. |
| a3.soldout (edge) | Maroon is sold out in L. Pick one: Black wool · ₹1,819 · arrives Thu 3 Dec, or Mustard print · ₹1,899 · arrives Wed 2 Dec. "Your family voted on the maroon." · Ask family again. Pay stays disabled until he picks; never auto-swap. |
| a3.late (edge) | Nothing can reach you before Friday now. Here's how to wear what you own → |
| a4.title | Ordered |
| a4.delivery | Arrives Wed 2 Dec |
| a4.sunday | Sunday morning: same jacket, white shirt |
| a4.lockscreen | Your lock screen goes back to your photo after the wedding. |
| a4.done | Done |

**Settings (A5) and consent (A0)**
| Key | Text |
| --- | --- |
| a5.show | Show on lock screen: Only for real moments (on) · Show me less · Off |
| a5.hide | Hide my photo on the lock screen (show the outfit only) |
| a5.quiet | Quiet hours: 10 pm – 8 am |
| a5.data | Your photo, events and orders: view or delete |
| a0.title | Styling for your moments |
| a0.1 | Your photo: to show looks on you. Processed securely, never shared without your tap. |
| a0.2 | Your calendar events: to notice occasions like weddings. Titles and dates only. |
| a0.3 | Your Glance orders: to know your size and what you already own. |
| a0.cta | Continue |

---

## 9. Data: `src/data/look.json`

```json
{
  "user": { "name": "Sanjay", "size": "L", "pincode": "411038", "keptOrders": 3 },
  "event": {
    "id": "rohan-wedding",
    "title": "Rohan's wedding",
    "place": "Nashik",
    "parts": [
      { "key": "sangeet", "label": "Sangeet", "date": "2026-12-05", "time": "evening" },
      { "key": "wedding", "label": "Wedding", "date": "2026-12-06", "time": "morning" }
    ],
    "travelDate": "2026-12-04",
    "deliverBy": "2026-12-03"
  },
  "owned": [
    { "id": "o1", "name": "Cream cotton kurta + white pyjama", "usedIn": ["sangeet"] },
    { "id": "o2", "name": "White formal shirt + beige trousers", "usedIn": ["wedding"] },
    { "id": "o3", "name": "Navy Nehru jacket (2023)", "usedIn": [], "note": "used for the 'don't buy' edge state" }
  ],
  "products": [
    { "id": "j1", "role": "usual", "label": "Usual", "name": "Men Pure Cotton Nehru Jacket", "brand": "Fabindia", "store": "Myntra",
      "price": 1699, "url": "https://www.myntra.com/nehru-jackets/fabindia/fabindia-men-pure-cotton-nehru-jacket/37341932/buy",
      "packshot": "/img/products/j1.webp", "renders": { "sangeet": "/img/sanjay/03-sangeet-j1.webp", "wedding": "/img/sanjay/06-wedding-j1.webp" },
      "fit": { "shoulders": "true to size", "waist": "relaxed", "length": "hip length" },
      "arrives": "2026-12-02", "priceHistoryIllustrative": [1699, 1699, 1699, 1699, 1699, 1699] },
    { "id": "j2", "role": "step", "label": "A step further", "name": "Printed Cotton Woven Nehru Jacket", "brand": "Fabindia", "store": "Myntra",
      "price": 1899, "url": "https://www.myntra.com/nehru-jackets/fabindia/fabindia-printed-cotton-woven-nehru-jackets/44836806/buy",
      "packshot": "/img/products/j2.webp", "renders": { "sangeet": "/img/sanjay/04-sangeet-j2.webp" }, "arrives": "2026-12-02" },
    { "id": "j3", "role": "warm", "label": "Warmer", "name": "Men Woven Design Pure Wool Nehru Jacket", "brand": "Fabindia", "store": "Myntra",
      "price": 1819, "url": "https://www.myntra.com/nehru-jackets/fabindia/fabindia-men-woven-design-pure-wool-nehru-jacket/31957836/buy",
      "packshot": "/img/products/j3.webp", "renders": { "sangeet": "/img/sanjay/05-sangeet-j3.webp" }, "arrives": "2026-12-03" }
  ],
  "valueAlternative": { "id": "r1", "name": "Vastraa Fusion Men Checkered Nehru Jacket", "store": "Flipkart", "price": 1148, "rating": 4.1, "ratings": "1.5K+",
    "note": "Thinner fabric, no known brand",
    "url": "https://www.flipkart.com/vastraa-fusion-sleeveless-solid-men-jacket/p/itm877cd6e626c19" },
  "family": [
    { "id": "f1", "name": "Priya", "initial": "P" },
    { "id": "f2", "name": "Meera", "initial": "M" },
    { "id": "f3", "name": "Anil", "initial": "A" }
  ],
  "lockTimes": { "ls1": "Sat 28 Nov · 7:42", "ls2": "Mon 30 Nov · 6:58", "ls3": "Sat 5 Dec · 5:00", "ls0": "Mon 7 Dec · 8:15" },
  "disclosure": "Glance earns a small commission from Myntra if you buy. No brand paid to be shown here."
}
```

---

## 10. `CLAUDE.md` (put at the project root)

```markdown
# Glance AI Stylist: prototype rules for Claude Code

## What this is
A clickable, high-fidelity Android prototype for a UX case study (InMobi / Glance). It is NOT a production app. Full spec: docs/BUILD_KIT.md (read the sections a task names before coding).

## Stack
- Vite + React 18 + TypeScript, React Router, Framer Motion (`motion`), plain CSS with CSS Modules + src/styles/tokens.css.
- Fonts: @fontsource-variable/roboto-flex. Icons: material-symbols (Rounded).
- No backend. Prototype state in src/state/proto.ts (React context + localStorage, wrapped in try/catch), with a reset.

## Layout
- Desktop: render the phone in a centred 360×800 PhoneFrame with a reviewer panel beside it.
- Mobile (width < 500): render full-screen with no frame, using env(safe-area-inset-*).
- Every screen includes StatusBar (32dp) and GestureBar (24dp) like Android 16.

## Non-negotiable UX rules (from BUILD_KIT section 12)
- Touch targets ≥ 48×48px, with ≥ 8px between them. Primary actions in the bottom third.
- Text contrast ≥ 4.5:1 (use tokens only, never ad-hoc colours). Text over photos always sits on a scrim or the blurred lock card.
- The lock card has: 1 eyebrow, 1 headline (≤ 6 words), 1 supporting line, 1 primary button, 1 text button. Nothing else.
- Never colour alone: tags carry an icon AND a label.
- Every image has descriptive alt text from src/data/copy.ts.
- No fake urgency, no countdown timers, no "only X left".
- Respect prefers-reduced-motion. Keyboard and TalkBack-friendly: real <button>s, focus management in sheets, aria-labels.
- All strings come from src/data/copy.ts; all product data from src/data/look.json.

## Code style
- One component per file, typed props, no any. Small, readable components.
- Animate only transform and opacity. Shared-element transition: lock-screen image → app hero (motion layoutId).
- Do not add libraries beyond the stack without asking.

## Done means
- The stage's acceptance criteria in BUILD_KIT section 11 all pass.
- `npm run build` passes with no TypeScript errors.
- You list what you changed, and anything you could not do.
```

---

## 11. Build stages and Antigravity prompts

Run each prompt in Claude Code (Antigravity agent panel) inside the project. Wait, review, test in the browser, then continue. Times are estimates for the remaining window.

| Stage | What | Time | Depends on |
| --- | --- | --- | --- |
| S0 | Project setup, kit, CLAUDE.md | 15 min | — |
| S1 | Image generation and packshots (you, in parallel) | 2 h | — |
| S2 | Scaffold, tokens, PhoneFrame, reviewer panel, routes | 45 min | S0 |
| S3 | Lock screen system (LS1, carousel, long-press, unlock transition) | 1.5 h | S2 (placeholders OK) |
| S4 | Look hub plus sheets (Worth it?, Fit, Swap, Not me) | 2 h | S3 |
| S5 | Ask the family, share mock, vote page, vote state | 1.25 h | S4 |
| S6 | LS2, Checkout, UPI mock, Ordered, LS3, LS0 | 1.25 h | S5 |
| S7 | Consent, Settings, edge states, hide-my-photo | 45 min | S6 |
| S8 | Swap in real images, optimize, motion polish | 1 h | S1, S7 |
| S9 | QA pass (section 12) and fixes | 45 min | S8 |
| S10 | Deploy to GitHub Pages, test on an Android phone | 30 min | S9 |
| S11 | Case-study page at `/case` (the single submission link) | 1.5 h | S10 |

### S0 · Setup (you, in a terminal)
```bash
npm create vite@latest glance-stylist -- --template react-ts
cd glance-stylist
npm i react-router-dom motion @fontsource-variable/roboto-flex material-symbols
npm i -D sharp
mkdir -p docs public/img/{sanjay,products,wallpaper,misc} src/{data,styles,components,screens,state} scripts
# copy this file to docs/BUILD_KIT.md and section 10 to ./CLAUDE.md
```

### S2 · Scaffold
```
Read CLAUDE.md and docs/BUILD_KIT.md sections 3, 4, 7, 8, 9.
1. Create src/styles/tokens.css exactly as in section 7 and import it globally with the Roboto Flex font.
2. Create src/data/look.json (section 9) and src/data/copy.ts with every string from section 8, typed and grouped by screen.
3. Build PhoneFrame (360×800, radius 36, subtle bezel; full-screen under 500px width), StatusBar (time from props, network/battery icons), GestureBar.
4. Set up React Router with every route in section 3, each rendering a placeholder screen title.
5. Build the reviewer panel (desktop only, left of the frame): title "Glance AI Stylist: prototype", Start button, jump list of all screen IDs, edge-state toggles (price changed, sold out, cut-off passed, family said try another, hide my photo) and Reset.
6. Create src/state/proto.ts: context with { swapChoice, votes, purchased, remindMe, edge flags, lockMode } plus reset; persist to localStorage inside try/catch.
Use grey placeholder images for now (/img/placeholder-9x16.svg).
Acceptance: all routes reachable from the panel; the frame looks right at 1440×900 and at 390×844; npm run build passes.
```

### S3 · Lock screen system
```
Read docs/BUILD_KIT.md sections 2, 3 (LS*), 7 (lock tokens, component rules), 8 (lock copy).
Build components LockScreen, LockClock, GlanceCard, LongPressMenu, UnlockTransition.
LockScreen layers, bottom to top: wallpaper image (07, or the look image when a stylist card is active) → --lock-scrim-top/bottom → clock (date line + large time, centred at the top) → "Styled by Glance AI" label chip under the clock (only on stylist cards) → GlanceCard at the bottom (16dp margins) → small page dots → GestureBar.
- LS1: image 03, copy ls1.*. "See the look" → UnlockTransition (fingerprint pulse 400ms, then the image scales into the A1 hero via motion layoutId) → /app/look.
- "Not now" → the card fades, the family wallpaper shows, and a snackbar says longpress.undo with Undo.
- Long-press (500ms) on the card → LongPressMenu bottom sheet with the 4 options; each closes with an Undo snackbar.
- Horizontal swipe → the second Glance card (cricket: image 09 or a dark gradient, "IND vs SA · 2nd ODI · LIVE", no stylist label) to show the stylist is one card among many.
- LS2, LS3, LS0 per section 8. LS0 = family wallpaper only, clock and notifications, with no card.
- Price never appears on the lock screen.
Acceptance: the headline is ≤ 2 lines at 360 width; targets ≥ 48px; works with mouse and touch; long-press has a keyboard path (context-menu key or a visible ⋮ button with aria-label "More options"); reduced motion disables the transitions.
```

### S4 · Look hub plus sheets
```
Read sections 3 (A1, A1w, A1f, A1s, A1n), 7, 8.
Build TopAppBar (back + title + dates), LookHero (image, focal point 50% 38%, tags "+ New · ₹1,699" over the jacket and "✓ Yours" over the kurta, positioned from look.json; the "Preview, not a photo" label bottom-left), Segmented (Sangeet / Wedding, switching the hero image and the "why" copy with a crossfade), WhyBlock, InfoRow (Worth it?, Fit), a bottom action bar (filled "Ask family", outlined "Buy").
BottomSheet component: scrim, drag handle, swipe or scrim tap to close, focus trap, Esc closes.
- Worth it? sheet: rows per copy worth.*; a 30-day sparkline from priceHistoryIllustrative (no axis, label "Illustrative"); value-alternative row with the r1 packshot; the disclosure in body-m on-surface-variant; "Got it".
- Fit sheet: size chip L + sub, 3 fit rows, badge, "Doesn't look like me?" → Not me sheet (4 option chips → "Fix it" → 1.2s shimmer → hero swaps to image 10 or a re-cropped 03 → snackbar notme.done).
- Swap sheet: 3 cards (packshot, label, name, price); choosing one swaps the hero render, updates the price on the tag and in the rows, closes the sheet, and is undoable.
- Edge "owned works" (reviewer toggle): show a tonal banner a1.owned-alt above the action bar.
- "Buy" → /app/checkout; "Ask family" → /app/ask.
Acceptance: every sheet opens and closes by tap, swipe and Esc; the price stays consistent everywhere after a swap; TalkBack/alt text is present on the hero.
```

### S5 · Ask the family plus vote page
```
Read sections 3 (A2, A2s, W1), 8.
- A2: preview card (hero image, question, two answer pills shown as static), recipient row (WhatsApp group icon placeholder + "Family (WhatsApp)"), privacy line a2.privacy, filled "Send to WhatsApp".
- Tap → ShareSheetMock (Android share sheet: 4 app targets as neutral icons, WhatsApp first) → WhatsAppChatMock (one message bubble with a link card showing image + wa.message) → "Back to Glance" returns to A1 with a status row "Waiting for votes · 0 of 3".
- W1 /v/sanjay: render as mobile Chrome (URL bar glance.ai/v/sanjay). Title, question, image, two large buttons, note, count. Tapping a vote shows w1.thanks and increments votes in proto state.
- Reviewer panel: "Simulate votes" button → sets votes to 3 yes over 1.5s (2 of 3 → 3 of 3), then offers "Go to lock screen (Mon)" → /lock/2.
- Edge "family said try another": LS2 shows "Family suggests another option", and the CTA opens the swap sheet.
Acceptance: the vote page works standalone at /v/sanjay on a phone; the vote count updates; no family names ever appear on the lock screen.
```

### S6 · Glance 2, checkout, ordered
```
Read sections 2 (steps 8–11), 3 (LS2, A3, A3u, A4, LS3, LS0), 8.
- LS2 per copy; "Buy in L" → UnlockTransition → /app/checkout.
- Checkout: delivery banner first (tonal success), item row (packshot, name, size, brand, price), owned row ("Yours, not added", with a ✓ icon), seller line, reminder checkbox (unchecked by default), total, filled "Pay ₹1,699 via UPI".
- Edge toggles: price changed (shows a3.price-changed above the total, with the new total), sold out (a3.soldout: he chooses black wool or mustard; no auto-swap), cut-off passed (disables purchase and shows a3.late linking to the owned-items look).
- Pay → UpiSheetMock (3 neutral UPI app rows) → 1s processing → /app/ordered.
- Ordered: check animation, a4.* copy, Sunday look card (image 06), Done → LS3 if the reminder is ticked, else LS0.
Acceptance: the whole happy path in section 3 runs without dead ends; Back works on every app screen.
```

### S7 · Consent, settings, privacy modes
```
Read sections 3 (A0, A5), 8.
- A0 consent: 3 permission cards (photo, events, orders), each with a toggle, a one-line purpose and "Learn more"; Continue.
- A5 settings: segmented "Only for real moments / Show me less / Off", Hide my photo switch, Quiet hours row, Data & permissions row. Reach it from the A1 overflow menu and from the long-press menu "Turn off on lock screen" (opens A5 with Off focused, not silently off).
- Hide my photo ON → every lock screen uses image 08 (flat-lay) in place of the person image; app screens unchanged.
- Show me less → LS1 becomes the ambient chip variant: family wallpaper plus a small pill "Look ready for the wedding".
Acceptance: each mode visibly changes the lock screens; settings persist until Reset.
```

### S8 · Real images and polish
```
1. Write scripts/optimize-images.mjs with sharp: every PNG/JPG in public/img/** → WebP quality 82 at 1080w and 540w; keep originals out of the build.
2. Replace the placeholders with the real files per BUILD_KIT section 5; use srcset (540w/1080w) and loading="eager" on the lock-screen hero, "lazy" elsewhere; preload the A1 hero after LS1 mounts.
3. Tune the focal point per image so Sanjay's head never sits under the clock or the card.
4. Motion polish: card entrance (fade + 12px rise, 300ms, emphasized), sheet spring, segmented crossfade 200ms, button press scale 0.98. No other animation.
Acceptance: Lighthouse mobile performance ≥ 85 on /lock/1; no layout shift when images load.
```

### S9 · QA
```
Run the full checklist in docs/BUILD_KIT.md section 12 against every screen. Report a table: item, pass/fail, fix made. Fix all fails. Check contrast with the browser devtools picker on the lock card over images 03, 06 and 07.
```

### S10 · Deploy
```bash
git push   # GitHub Actions builds and deploys to https://jobeljiji-glitch.github.io/Inmobi-Design-Task/
```
Open the URL on an Android phone in Chrome → ⋮ → Add to Home screen → open it full-screen. Walk the happy path, then each edge toggle.

### S11 · Case-study page (the single submission link)
```
Add route /case: a long-scroll case-study page (not inside the phone frame) using the same tokens. Sections:
1. The problem in one line + persona card (Sanjay) + the moment.
2. Research highlights (4 cards: Glance's audience, reviews, value-seeking, lock-screen ads) with source links.
3. The four tensions and the side we took (02 honest over flattering, 03 public vs private, 01 photo trust, 04 taste without sameness).
4. Ideation: embed the concept sketches as images (export from the doc), scoring summary, the selected direction.
5. The workflow diagram (image) + guardrails summary.
6. High-fidelity screens gallery (static exports of LS1, A1, A1w, LS2, A3) with the 3–5 line decision notes from section 13.
7. "Try the prototype" button → / (and a QR code for phones).
8. Other directions (iOS, rent, price hold, sister styles).
Keep it scannable: max 70ch text width, real headings, alt text on every image.
```

---

## 12. QA checklist (guardrails from doc section 19)

**Non-invasive**
- [ ] A1 Consent screen exists; each permission is separate and skippable.
- [ ] A2 The stylist appears only for the event; LS0 shows it gone after the event.
- [ ] A3 No notification, sound or vibration anywhere; the cap is stated in the case study (1/day, 3/event, quiet hours).
- [ ] A4 It is one card in a swipeable Glance stack; the family wallpaper is visible under "Not now".
- [ ] A5 Not now / Not for this event / Fewer like this / Turn off are each ≤ 2 taps, with Undo; no guilt-trip wording.
- [ ] A6 No timers or scarcity copy; the deadline equals the real delivery cut-off.
- [ ] A7 "Styled by Glance AI" on every stylist card; the disclosure appears in Worth it?.
- [ ] A8 No price on the lock screen; no family names on the lock screen; hide-my-photo works.

**Usability and accessibility**
- [ ] B1 Every lock card: headline ≤ 6 words, 1 primary action.
- [ ] B2 Contrast ≥ 4.5:1 for text (≥ 3:1 for UI) over the brightest part of every image.
- [ ] B3 Targets ≥ 48px, ≥ 8px apart, primary actions in the bottom third.
- [ ] B4 Android patterns: status bar, gesture bar, back behaviour, bottom sheets.
- [ ] B5 Status is visible: votes, delivery date, order state.
- [ ] B6 Every action is undoable before payment.
- [ ] B7 Late items are hidden; owned items are not in the cart.
- [ ] B8 Owned items are shown as pictures and labels.
- [ ] B9 No colour-only meaning (tags have icons and text).
- [ ] B10 Alt text on every render.
- [ ] B11 "Preview, not a photo" is visible on the hero; no beautified renders (image QA passed).
- [ ] Text scales to 200% without clipping on the lock card (test with browser zoom).
- [ ] Reduced motion respected.

**Device**
- [ ] Chrome Android, full-screen from the home screen.
- [ ] 360×800 desktop frame and 412×915 real phone.
- [ ] Every route loads directly on GitHub Pages (hash routes, Vite `base` = `/Inmobi-Design-Task/`).

---

## 13. Submission content (drafts to edit)

**Decision notes (3–5 lines each)**

1. **Lock screen leads with the moment, not the product.** Sanjay never browses; a date forces the purchase. "Wedding next weekend: add a jacket" is readable in two seconds and tells him the reason and the effort before he sees a price. The price stays behind unlock, because a price on a public screen reads as an ad and exposes his spending.
2. **One new piece, not an outfit.** His blocker is "is it worth it?", not "do I like it?". Building on the kurta he owns makes the purchase small and believable, and "Yours, not added" in checkout proves we mean it. We'd rather sell one jacket he keeps than three he returns.
3. **Doubts answered on one screen.** The Look hub opens the answers to "why", "worth it" and "will it fit" as sheets, so he never loses his place. Showing a cheaper rival (₹1,148) and our commission is what makes "lowest price we found" credible.
4. **Honest render.** No slimming; "Preview, not a photo"; fit notes by area; a one-tap "doesn't look like me" that retires the bad render. A flattering image wins the tap and loses the return.
5. **Family votes where the family already is.** The question goes to the family WhatsApp group as a link that needs no app. Votes come back as one lock-screen card, counts only, and only if the order can still arrive in time.
6. **Borrow the lock screen, then give it back.** No notifications, at most one card a day and three per event, quiet hours, and Undo on every dismiss. After the wedding the card retires and his family photo is all that's left. That is the opposite of the experience behind most Glance reviews.

**Other directions (one line each):** iOS via a Live Activity plus wallpaper and Siri · price hold until the event · rental for one-off formals · a sister restyles one piece from the vote link · wardrobe import from order history · public-safe outfit-only mode as the default for some users.

---

## 14. Sources

- Glance lock-screen demographics: YourStory, Glance Smart Lock Screen Trends Report India 2024 — https://yourstory.com/2024/03/inmobi-glance-lock-screen-235m-active-users-2023-ipl-world-cup
- Glance price band: Counterpoint — https://counterpointresearch.com/?p=969379
- Glance AI on Samsung US only: Business Standard — https://www.business-standard.com/companies/news/glance-ai-launches-on-samsung-us-powered-by-google-imagen4-125060401190_1.html
- Glance AI engagement claims: Retail Dive press release — https://gcp.retaildive.com/press-release/20250522-glance-ai-launches-ai-native-commerce-platform-built-on-deep-commerce-intel-1
- Lock-screen ad attitudes: YouGov — https://yougov.com/articles/44673-do-consumers-want-see-ads-their-phones-lock-screen
- Ethnic-wear buyers: Digital Terminal (Flipkart) — https://digitalterminal.in/amp/story/e-commerce/flipkart-fashion-crosses-6-million-ethnic-wear-shoppers
- Wedding season: Social Samosa — https://www.socialsamosa.com/marketing-shorts/wedding-season-demand-non-metro-growth-snapdeal-marketing-play-ishwar-rv-10899207
- Play Store reviews: https://play.google.com/store/apps/details?id=com.glance.ai
- Android Police critique: https://tech.yahoo.com/apps/articles/tested-virtually-unknown-ai-app-133710855.html
- Academic: Oliver (1980); Awad & Krishnan (2006); Iyengar & Lepper (2000); Eiband et al. (CHI 2017); Pielot et al. (MobileHCI 2014); Mehrotra et al. (CHI 2016); Mathur et al. (CSCW 2019); Norton, Mochon & Ariely (2012); Park & Kim (2024); Case, *Calm Technology* (2015); WCAG 2.2; Material 3.
