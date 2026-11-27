/**
 * Every image the app shows, in one place. Sources live in assets-src/img (not deployed);
 * scripts/optimize-images.mjs writes WebP to public/img at 1080w (<key>.webp) and 540w (<key>-540.webp).
 * Paths go through Vite's base so GitHub Pages works.
 */
const url = (p: string) => `${import.meta.env.BASE_URL}img/${p}`

export type ImgSet = { src: string; srcSet: string }

/** A WebP pair by path key without extension, e.g. 'sanjay/03-sangeet-j1'. */
export const imgSet = (key: string): ImgSet => ({
  src: url(`${key}.webp`),
  srcSet: `${url(`${key}-540.webp`)} 540w, ${url(`${key}.webp`)} 1080w`,
})

/** `sizes` presets. Full-bleed images fill the phone (≤ 412 dp); thumbnails are ≤ 80 dp, so they always take the 540. */
export const SIZES = {
  screen: '(max-width: 500px) 100vw, 412px',
  thumb: '80px',
} as const

/** Loading presets: heroes are the LCP, so eager + high priority; everything else lazy. */
// React 18 only passes the lowercase DOM attribute through (camelCase fetchPriority warns and is dropped).
export const HERO_LOAD = { loading: 'eager', fetchpriority: 'high', decoding: 'async' } as const
export const LAZY_LOAD = { loading: 'lazy', decoding: 'async' } as const

/** A look render by key from src/logic/look.ts heroFor(), e.g. '03-sangeet-j1'. */
export const renderSrc = (key: string) => imgSet(`sanjay/${key}`)

/** Retailer packshots: jackets use the tight jacket crop (no model face); r1 the listing image. */
export const packshotSrc = (id: string) => imgSet(id.startsWith('j') ? `products/${id}-jacket` : `products/${id}`)

export const flatlaySrc = imgSet('sanjay/08-flatlay-j1')
export const familySrc = imgSet('wallpaper/07-family-beach')

/**
 * 10-regenerated-j1 is 03 cropped to this box (fractions of the 03 frame). Keep in sync with RECROP in
 * scripts/optimize-images.mjs. Used to keep the A1 tags on the same garment after "Doesn't look like me?".
 */
export const RECROP = { left: 0.06, top: 0.05, width: 0.92, height: 0.92 }
export const REGENERATED_KEY = '10-regenerated-j1'

/** A point (in % of the 03 frame) mapped into the 10 frame. */
export const recropPoint = (p: { x: number; y: number }) => ({
  x: (p.x / 100 - RECROP.left) / RECROP.width * 100,
  y: (p.y / 100 - RECROP.top) / RECROP.height * 100,
})

/**
 * The image that leaves the phone (A2 preview, chat link card, W1 vote page). It follows hide-my-photo:
 * with it on, no render of him is shared — j1 uses the 08 flat-lay, j2/j3 their tight packshot (no face).
 */
export function sharedLookImage(productId: string, renderKey: string, hidePhoto: boolean) {
  if (!hidePhoto) return { ...renderSrc(renderKey), flat: false }
  return { ...(productId === 'j1' ? flatlaySrc : packshotSrc(productId)), flat: true }
}
