/**
 * Lock-screen images in one place. PNGs for now; prompt 08 converts to webp and only this file changes.
 * Paths are relative to Vite's base (import.meta.env.BASE_URL) so GitHub Pages works.
 */
const img = (p: string) => `${import.meta.env.BASE_URL}img/${p}`

export const lockImages = {
  /** 03: LS1, LS2 and LS3 (06 has a busy top, so it never sits behind the clock). */
  look: img('sanjay/03-sangeet-j1.png'),
  /** 07: the family photo, his own wallpaper. If it ever goes missing the warm gradient token shows. */
  family: img('wallpaper/07-family-beach.png'),
  // TODO(08): swap to sanjay/08-flatlay-j1 once generated. Packshot stand-in for hide-my-photo mode.
  flatlay: img('products/j1-jacket.jpg'),
}
