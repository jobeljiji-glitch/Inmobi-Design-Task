import { describe, expect, it } from 'vitest'
import { checkout, closestInBand, cutoffFor, type CheckoutState } from './checkout'
import { CHANGED_PRICE, SCENARIO_TIMES } from './scenario'
import { event, j1, j2, j3, owned, products } from './fixtures'

const base: CheckoutState = {
  product: j1,
  size: 'L',
  ownedInLook: [owned[0]],
  catalog: products,
  now: SCENARIO_TIMES.ls2,
  cutoff: cutoffFor(event.deliverBy),
}

describe('checkout', () => {
  it('happy path: j1 in L, ₹2,239, arrives Wed 3 Dec, owned kurta excluded', () => {
    const r = checkout(base)
    expect(r).toMatchObject({ status: 'ready', total: 2239, canPay: true, arrives: '2026-12-03', notices: [] })
    expect(r.item).toEqual({ product: j1, size: 'L', price: 2239 })
    expect(r.excludedOwned.map((o) => o.id)).toEqual(['o1'])
  })
  it('price changed: ₹2,239 → ₹2,299 with notice and new total', () => {
    const r = checkout(base, { priceChangedTo: CHANGED_PRICE })
    expect(r.total).toBe(2299)
    expect(r.notices).toEqual([{ key: 'a3.price-changed', from: 2239, to: 2299 }])
    expect(r.canPay).toBe(true)
  })
  it('price "changed" to the same price shows no notice', () => {
    expect(checkout(base, { priceChangedTo: 2239 }).notices).toEqual([])
  })
  it('sold out in L: swaps to the closest in-band product', () => {
    const r = checkout(base, { soldOut: true })
    expect(r.item?.product.id).toBe('j3')
    expect(r.total).toBe(j3.price)
    expect(r.notices).toEqual([{ key: 'a3.soldout', from: j1, to: j3 }])
    expect(r.arrives).toBe(j3.arrives)
  })
  it('sold out is also detected from stock data', () => {
    const r = checkout({ ...base, product: { ...j1, inStock: ['M', 'XL'] } })
    expect(r.notices[0].key).toBe('a3.soldout')
  })
  it('sold out and price changed together', () => {
    const r = checkout(base, { soldOut: true, priceChangedTo: 3599 })
    expect(r.notices.map((n) => n.key)).toEqual(['a3.soldout', 'a3.price-changed'])
    expect(r.total).toBe(3599)
  })
  it('cut-off passed (flag): no purchase, wear what you own', () => {
    const r = checkout(base, { cutOffPassed: true })
    expect(r).toMatchObject({ status: 'late', canPay: false, total: 0, notices: [{ key: 'a3.late' }] })
    expect(r.item).toBeUndefined()
    expect(r.excludedOwned).toHaveLength(1)
  })
  it('cut-off passed (clock): after Tue 2 Dec 23:59', () => {
    expect(checkout({ ...base, now: '2026-12-03T00:00' }).status).toBe('late')
    expect(checkout({ ...base, now: '2026-12-02T23:59' }).status).toBe('ready')
  })
  it('no in-band replacement → late state, never an empty cart', () => {
    expect(checkout({ ...base, catalog: [j1] }, { soldOut: true })).toMatchObject({ status: 'late', canPay: false })
  })
})

describe('closestInBand', () => {
  it('prefers not-cheaper, then nearest price; skips out-of-stock and out-of-band', () => {
    expect(closestInBand(j1, products, 'L')?.id).toBe('j3')
    expect(closestInBand(j1, [j1, j2], 'L')?.id).toBe('j2')
    expect(closestInBand(j1, [{ ...j3, inStock: ['M'] }, j2], 'L')?.id).toBe('j2')
    expect(closestInBand(j1, [{ ...j3, price: 9999 }], 'L')).toBeUndefined()
  })
})
