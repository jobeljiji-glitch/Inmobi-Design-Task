/**
 * App images in one place (PNG/JPG now; prompt 08 converts to webp and only this file changes).
 * Paths go through Vite's base so GitHub Pages works.
 */
const img = (p: string) => `${import.meta.env.BASE_URL}img/${p}`

/** A look render by key from src/logic/look.ts heroFor(), e.g. '03-sangeet-j1'. */
export const renderSrc = (key: string) => img(`sanjay/${key}.png`)

/** Retailer packshots: jackets use the tight jacket crop (no model face); r1 the listing image. */
export const packshotSrc = (id: string) => img(id.startsWith('j') ? `products/${id}-jacket.jpg` : `products/${id}.jpg`)
