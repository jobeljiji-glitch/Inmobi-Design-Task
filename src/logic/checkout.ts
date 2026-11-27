import { addDays, toMinutes } from './time'
import { TRANSIT_DAYS } from './scenario'
import type { DateStr, Instant, OwnedItem, Product } from './types'

export type CheckoutState = {
  product: Product
  size: string
  /** Owned items worn in the look; never added to the cart. */
  ownedInLook: OwnedItem[]
  /** Candidates for a sold-out swap. */
  catalog: Product[]
  now: Instant
  cutoff: Instant
}

export type CheckoutEdges = { priceChangedTo?: number; soldOut?: boolean; cutOffPassed?: boolean }

export type CheckoutNotice =
  | { key: 'a3.price-changed'; from: number; to: number }
  | { key: 'a3.soldout'; from: Product; to: Product }
  | { key: 'a3.late' }

export type CheckoutResult = {
  status: 'ready' | 'late'
  item?: { product: Product; size: string; price: number }
  excludedOwned: OwnedItem[]
  notices: CheckoutNotice[]
  total: number
  canPay: boolean
  arrives?: DateStr
}

/** Last moment an order still arrives by `deliverBy`. */
export const cutoffFor = (deliverBy: DateStr): Instant => `${addDays(deliverBy, -TRANSIT_DAYS)}T23:59`

export const inStock = (p: Product, size: string) => !p.inStock || p.inStock.includes(size)

/**
 * Closest match for a sold-out piece: in stock in the size, inside the usual band
 * (±60 % of the price), preferring not cheaper than the original, then nearest price.
 */
export function closestInBand(original: Product, catalog: Product[], size: string): Product | undefined {
  const lo = original.price * 0.4
  const hi = original.price * 1.6
  const ok = catalog.filter((p) => p.id !== original.id && inStock(p, size) && p.price >= lo && p.price <= hi)
  const score = (p: Product) => (p.price >= original.price ? 0 : 1e6) + Math.abs(p.price - original.price)
  return [...ok].sort((a, b) => score(a) - score(b))[0]
}

/** Re-check price and stock at checkout; owned items excluded; past the cut-off → wear what you own. */
export function checkout(state: CheckoutState, edges: CheckoutEdges = {}): CheckoutResult {
  const excludedOwned = state.ownedInLook
  const late = { status: 'late', excludedOwned, notices: [{ key: 'a3.late' }], total: 0, canPay: false } as const
  if (edges.cutOffPassed || toMinutes(state.now) > toMinutes(state.cutoff)) return { ...late, notices: [...late.notices] }

  const notices: CheckoutNotice[] = []
  let product = state.product
  if (edges.soldOut || !inStock(product, state.size)) {
    const swap = closestInBand(product, state.catalog, state.size)
    if (!swap) return { ...late, notices: [...late.notices] }
    notices.push({ key: 'a3.soldout', from: product, to: swap })
    product = swap
  }
  let price = product.price
  if (edges.priceChangedTo !== undefined && edges.priceChangedTo !== price) {
    notices.push({ key: 'a3.price-changed', from: price, to: edges.priceChangedTo })
    price = edges.priceChangedTo
  }
  return {
    status: 'ready',
    item: { product, size: state.size, price },
    excludedOwned,
    notices,
    total: price,
    canPay: true,
    arrives: product.arrives,
  }
}
