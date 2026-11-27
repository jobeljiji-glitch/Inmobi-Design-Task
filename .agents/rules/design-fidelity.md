# Design fidelity (always on)

- Android 16 phone, 360 × 800 dp: status bar 32 dp (time, network, battery), gesture bar 24 dp, no notch cut-out drawn.
- Lock screen anatomy (bottom → top): wallpaper or look image → top and bottom scrims → clock (date line + large time, centred) → "Styled by Glance AI" chip → Glance card (16 dp side margins, radius 28, blurred tinted bg) → page dots → gesture bar.
- Material 3 Expressive: rounded-full buttons 48 dp high, bottom sheets with radius 28 top corners and a drag handle, tonal and outlined chips with icon + label.
- Type: Roboto Flex only. Lock clock 84/88 weight 300 tabular; lock headline 24/32 weight 500; body 14/20.
- Images: object-fit cover, focal point 50% 38% (Sanjay's head never under the clock or the card).
- Copy: verbatim from BUILD_KIT §8 via src/data/copy.ts. No lorem ipsum, no invented numbers.
- Never put price or family names on the lock screen.
