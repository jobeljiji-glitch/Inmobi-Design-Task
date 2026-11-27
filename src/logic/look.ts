import type { Product } from './types'

export type LookPart = 'sangeet' | 'wedding'

export type HeroPick = {
  /** Image key without folder or extension, e.g. '03-sangeet-j1' (the UI maps it to a file). */
  render: string
  /** Which alt text describes what is actually shown. */
  alt: LookPart
  /** True when the preview was retired ("Doesn't look like me?") but has no regenerated render: the UI re-crops it. */
  recrop: boolean
}

const keyOf = (path: string) => path.replace(/^.*\//, '').replace(/\.[a-z0-9]+$/i, '')

/**
 * The A1 hero for the chosen jacket and event part. Only j1 has a wedding render (06), so a swapped
 * jacket on "Wedding" falls back to its own sangeet render, with the sangeet alt so the text stays true.
 */
export function heroFor(product: Product, part: LookPart, retired: boolean): HeroPick {
  const renders = product.renders ?? {}
  // After "Doesn't look like me?" the sangeet preview is the regenerated render (10, a re-framing of 03) when there is one.
  if (retired && part === 'sangeet' && renders.regenerated) {
    return { render: keyOf(renders.regenerated), alt: 'sangeet', recrop: false }
  }
  const own = renders[part]
  const path = own ?? renders.sangeet
  if (!path) throw new Error(`No render for ${product.id}`)
  return { render: keyOf(path), alt: own ? part : 'sangeet', recrop: retired }
}

/** 30 illustrative days of price. When a product has none, it is flat at today's price. */
export function illustrativeHistory(product: Product, points = 6): number[] {
  const h = product.priceHistoryIllustrative
  return h && h.length > 1 ? h : Array.from({ length: points }, () => product.price)
}
