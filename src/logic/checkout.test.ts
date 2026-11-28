import { describe, expect, it } from 'vitest'
import { alternativesInBand, checkout, closestInBand, cutoffFor, ownedFor, recheck, seenOf, type CheckoutState } from './checkout'
import { CHANGED_PRICE, SCENARIO_TIMES } from './scenario'
import { event, j1, j2, j3, owned, products } from './fixtures'
import { formatDay, weekdayOf } from './time'
import { copy } from '../data/copy'

const base: CheckoutState = {
  product: j1,
  size: 'L',
  ownedInLook: [owned[0]],
  catalog: products,
  now: SCENARIO_TIMES.ls2,
  cutoff: cutoffFor(event.deliverBy),
}

describe('checkout', () => {
  it('happy path: j1 in L, ₹1,699, arrives Wed 2 Dec, owned kurta excluded', () => {
    const r = checkout(base)
    expect(r).toMatchObject({ status: 'ready', total: 1699, canPay: true, arrives: '2026-12-02', notices: [] })
    expect(r.item).toEqual({ product: j1, size: 'L', price: 1699 })
    expect(r.excludedOwned.map((o) => o.id)).toEqual(['o1'])
  })
  it('price changed: ₹1,699 → ₹1,759 with notice and new total', () => {
    const r = checkout(base, { priceChangedTo: CHANGED_PRICE })
    expect(r.total).toBe(1759)
    expect(r.notices).toEqual([{ key: 'a3.price-changed', from: 1699, to: 1759 }])
    expect(r.canPay).toBe(true)
  })
  it('price "changed" to the same price shows no notice', () => {
    expect(checkout(base, { priceChangedTo: 1699 }).notices).toEqual([])
  })
  it('sold out in L: never swaps for him; nothing in the cart, Pay disabled, options closest first', () => {
    const r = checkout(base, { soldOut: true })
    expect(r).toMatchObject({ status: 'soldOut', canPay: false, total: 0 })
    expect(r.item).toBeUndefined()
    expect(r.notices).toEqual([{ key: 'a3.soldout', from: j1, options: [j3, j2] }])
  })
  it('sold out, he picks black wool: payable at ₹1,819, arrives Thu 3 Dec; the notice stays', () => {
    const r = checkout({ ...base, product: j3, original: j1 }, { soldOut: true })
    expect(r).toMatchObject({ status: 'ready', canPay: true, total: 1819, arrives: '2026-12-03' })
    expect(r.item?.product.id).toBe('j3')
    expect(r.notices[0]).toMatchObject({ key: 'a3.soldout', from: j1 })
  })
  it('sold out, he picks mustard print: ₹1,899, arrives Wed 2 Dec', () => {
    const r = checkout({ ...base, product: j2, original: j1 }, { soldOut: true })
    expect(r).toMatchObject({ status: 'ready', canPay: true, total: 1899, arrives: '2026-12-02' })
  })
  it('sold out is also detected from stock data', () => {
    const gone = { ...j1, inStock: ['M', 'XL'] }
    const r = checkout({ ...base, product: gone })
    expect(r.status).toBe('soldOut')
    expect(r.notices[0].key).toBe('a3.soldout')
  })
  it('sold out, picked, and price changed together', () => {
    const r = checkout({ ...base, product: j3, original: j1 }, { soldOut: true, priceChangedTo: 1879 })
    expect(r.notices.map((n) => n.key)).toEqual(['a3.soldout', 'a3.price-changed'])
    expect(r.total).toBe(1879)
  })
  it('cut-off passed (flag): no purchase, wear what you own', () => {
    const r = checkout(base, { cutOffPassed: true })
    expect(r).toMatchObject({ status: 'late', canPay: false, total: 0, notices: [{ key: 'a3.late' }] })
    expect(r.item).toBeUndefined()
    expect(r.excludedOwned).toHaveLength(1)
  })
  it('cut-off passed (clock): after Tue 1 Dec 23:59', () => {
    expect(checkout({ ...base, now: '2026-12-02T00:00' }).status).toBe('late')
    expect(checkout({ ...base, now: '2026-12-01T23:59' }).status).toBe('ready')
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
  it('alternativesInBand lists every option, closest first', () => {
    expect(alternativesInBand(j1, products, 'L').map((p) => p.id)).toEqual(['j3', 'j2'])
    expect(alternativesInBand(j1, [j1], 'L')).toEqual([])
  })
})

describe('owned items are never in the cart', () => {
  it('the sangeet look uses the kurta and the mojaris he owns; both are excluded', () => {
    const mine = ownedFor(owned, 'sangeet')
    expect(mine.map((o) => o.id)).toEqual(['o1', 'o4'])
    const r = checkout({ ...base, ownedInLook: mine })
    expect(r.excludedOwned.map((o) => o.id)).toEqual(['o1', 'o4'])
    expect(r.item?.product.id).toBe('j1')
    expect(r.total).toBe(1699)
  })
})

describe('recheck before Pay', () => {
  const ready = checkout(base)
  it('unchanged since he looked: ok', () => {
    expect(recheck(seenOf(ready), checkout(base))).toEqual({ ok: true })
  })
  it('price moved since he looked: blocked, he sees the new total first', () => {
    expect(recheck(seenOf(ready), checkout(base, { priceChangedTo: CHANGED_PRICE }))).toEqual({ ok: false, reason: 'changed' })
  })
  it('sold out since he looked: blocked until he picks another', () => {
    expect(recheck(seenOf(ready), checkout(base, { soldOut: true }))).toEqual({ ok: false, reason: 'unavailable' })
  })
  it('the new state, once seen, can be paid', () => {
    const changed = checkout(base, { priceChangedTo: CHANGED_PRICE })
    expect(recheck(seenOf(changed), checkout(base, { priceChangedTo: CHANGED_PRICE }))).toEqual({ ok: true })
  })
  it('past the cut-off: never pays', () => {
    expect(recheck(seenOf(ready), checkout(base, { cutOffPassed: true }))).toEqual({ ok: false, reason: 'late' })
    expect(seenOf(checkout(base, { cutOffPassed: true }))).toBeNull()
  })
})

describe('checkout copy (BUILD_KIT §8 verbatim for j1)', () => {
  it('dates', () => {
    expect(formatDay('2026-12-02')).toBe('Wed 2 Dec')
    expect(formatDay('2026-12-03')).toBe('Thu 3 Dec')
    expect(weekdayOf(event.travelDate)).toBe('Fri')
  })
  it('a3 and a4 strings', () => {
    const r = checkout(base)
    const x = copy.a3Extra
    expect(x.delivery(formatDay(r.arrives!), weekdayOf(event.travelDate))).toBe(copy.a3.delivery)
    expect(x.item('j1', 'L', 'Fabindia', 1699)).toBe(copy.a3.item)
    expect(x.owned.o1).toBe(copy.a3.owned)
    expect(x.total(1699)).toBe(copy.a3.total)
    expect(x.cta(1699)).toBe(copy.a3.cta)
    expect(x.priceChanged(1699, CHANGED_PRICE)).toBe(copy.a3.priceChanged)
    expect(x.soldout('Maroon', 'L')).toBe(copy.a3.soldout)
    expect(x.soldoutOption('j3', 1819, formatDay(j3.arrives))).toBe('Black wool · ₹1,819 · arrives Thu 3 Dec')
    expect(x.soldoutVoted('Family', x.colourOf('j1'))).toBe('Family voted on the maroon.')
    expect(x.soldoutOption('j2', 1899, formatDay(j2.arrives))).toBe('Mustard print · ₹1,899 · arrives Wed 2 Dec')
    expect(copy.a4Extra.delivery(formatDay(r.arrives!))).toBe(copy.a4.delivery)
  })
  it('both sold-out options still arrive before Friday travel', () => {
    const r = checkout({ ...base, product: j3, original: j1 }, { soldOut: true })
    expect(copy.a3Extra.delivery(formatDay(r.arrives!), weekdayOf(event.travelDate))).toBe(
      'Arrives Thu 3 Dec · before you leave on Fri',
    )
  })
})
