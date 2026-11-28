import { afterEach, describe, expect, it, vi } from 'vitest'
import { appPoint, initialState, nowOf, reducer, type Action, type ProtoState } from './reducer'
import { checkout, cutoffFor } from './checkout'
import { event, j1, owned, products } from './fixtures'

const run = (...actions: Action[]): ProtoState => actions.reduce(reducer, initialState)

/** What A3 computes: the purchase flow's moment (appPoint), never the device clock. */
const checkoutAt = (s: ProtoState) =>
  checkout(
    { product: j1, size: 'L', ownedInLook: [owned[0]], catalog: products, now: nowOf({ ...s, point: appPoint(s) }), cutoff: cutoffFor(event.deliverBy) },
    { cutOffPassed: s.edges.cutOffPassed },
  )

const happyPath: Action[] = [
  { type: 'setPoint', point: 'ls1' },
  { type: 'enterApp' },
  { type: 'sendToFamily' },
  { type: 'simulateFamilyVotes', memberIds: ['f1', 'f2', 'f3'] },
  { type: 'setPoint', point: 'ls2' },
  { type: 'enterApp' },
]

describe('scenario clock (11f)', () => {
  afterEach(() => vi.useRealTimers())

  it.each(['2026-11-28T10:00:00Z', '2026-12-02T09:00:00Z', '2027-03-15T12:00:00Z'])(
    'the happy path reaches a payable checkout whatever the real date is (%s)',
    (real) => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(real))
      const s = run(...happyPath)
      expect(nowOf(s)).toBe('2026-11-30T18:58')
      expect(checkoutAt(s)).toMatchObject({ status: 'ready', canPay: true, total: 1699 })
    },
  )

  it('appPoint: before an order, LS3 / LS0 go back to the last pre-cut-off moment; after it, the point stays', () => {
    expect(appPoint(run({ type: 'setPoint', point: 'ls3' }))).toBe('ls1')
    expect(appPoint(run({ type: 'setPoint', point: 'ls0' }))).toBe('ls1')
    expect(appPoint(run({ type: 'sendToFamily' }, { type: 'setPoint', point: 'ls3' }))).toBe('ls2')
    expect(appPoint(run({ type: 'setPoint', point: 'ls2' }))).toBe('ls2')
    const bought = run({ type: 'purchase', productId: 'j1', price: 1699 }, { type: 'setPoint', point: 'ls3' })
    expect(appPoint(bought)).toBe('ls3')
  })

  it('jumping from LS3 into checkout is payable; only the cut-off edge shows "Too late"', () => {
    const atLs3 = run({ type: 'setPoint', point: 'ls3' })
    expect(checkoutAt(atLs3).status).toBe('ready')
    const entered = reducer(atLs3, { type: 'enterApp' })
    expect(entered.point).toBe('ls1')
    expect(checkoutAt(entered).status).toBe('ready')
    expect(checkoutAt(reducer(entered, { type: 'setEdge', edge: 'cutOffPassed', value: true })).status).toBe('late')
    expect(reducer(entered, { type: 'enterApp' })).toBe(entered)
  })

  it('no source file reads the device clock (Date.now() or new Date() with no argument)', () => {
    const sources = import.meta.glob<string>(['../**/*.{ts,tsx}', '!../**/*.test.ts'], { query: '?raw', import: 'default', eager: true })
    expect(Object.keys(sources).length).toBeGreaterThan(20)
    const code = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
    const bad = Object.entries(sources)
      .filter(([, src]) => /Date\.now\s*\(|new Date\s*\(\s*\)|performance\.timeOrigin/.test(code(src)))
      .map(([f]) => f)
    expect(bad).toEqual([])
  })
})
