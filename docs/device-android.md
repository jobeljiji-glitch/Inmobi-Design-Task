# Device: Android 16 phone

- **Design frame:** 360 × 800 dp (the brief's size). Test also at 412 × 915 (a common real phone).
- **Status bar:** 32 dp. Left: time (lock screen shows it in the big clock instead). Right: network, Wi-Fi, battery icons. White on lock screen, on-surface in the app.
- **Gesture bar:** 24 dp area, 108 × 4 dp pill centred, 8 dp from the bottom.
- **Lock screen clock:** date line ("Sat, 29 Nov") 16/24 weight 500, then time 84/88 weight 300, centred, starting 64 dp from the top.
- **Lock screen unlock:** fingerprint icon 56 dp above the gesture bar when the card asks to unlock; tapping a CTA plays a 400 ms pulse, then the shared-element transition into the app.
- **Long-press:** 500 ms on the Glance card opens the menu sheet. Provide a visible ⋮ button (aria-label "More options") for keyboard and screen-reader users.
- **Laptop:** phone frame (radius 36, 10 dp bezel) centred, reviewer panel on the left.
- **Phone:** no frame; fill the viewport; use `env(safe-area-inset-*)`; `100dvh`.
- **Back:** system back (browser back) works on every app screen; Escape closes sheets.
