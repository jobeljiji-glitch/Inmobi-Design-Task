# Image prompts (from BUILD_KIT section 6)

## 6. Image generation prompts

**Tool:** a multi-reference image model (Gemini image / Nano Banana, in the Gemini app, AI Studio or Antigravity). **Rule:** make 01 first; every later image is an edit with references attached. Writing each image from scratch makes the face drift.

| File | Attach as references |
| --- | --- |
| 01 | none |
| 02 | 01 |
| 03 | 01, 02, `products/j1-jacket.jpg` |
| 04 / 05 | 03, `products/j2-jacket.jpg` or `products/j3-jacket.jpg` |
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

