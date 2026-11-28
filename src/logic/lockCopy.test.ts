import { describe, expect, it } from 'vitest'
import { copy } from '../data/copy'
import look from '../data/look.json'

/** QA A8 + B1: the lock screen is public. No names, no prices, short headlines. */
const lockStrings: string[] = [
  ...Object.values(copy.ls1),
  ...Object.values(copy.ls2),
  ...Object.values(copy.ls3),
  copy.lockExtra.ambient,
  copy.lockExtra.ls3Dismiss,
  ...Object.values(copy.lockExtra.done),
  copy.longpress.title,
  ...copy.longpress.items,
  copy.longpress.undo,
  ...Object.values(copy.lockExtra.ls2Another),
  copy.lockExtra.ls2Sub(3, 3),
  copy.lockExtra.ls2Sub(2, 3),
  copy.lockExtra.ls2AnotherSub(2, 3),
  copy.lockExtra.ls2AnotherSub(3, 3),
  copy.lockExtra.hint,
  copy.lockExtra.moreOptions,
  ...Object.values(copy.lockExtra.shortcuts),
]

// The groom ("Rohan's wedding" is the event title) and every family member.
const names = [look.event.title.split("'")[0], ...look.family.map((f) => f.name)]

describe('lock-screen copy', () => {
  it.each(names)('never names %s (A8)', (name) => {
    for (const s of lockStrings) expect(s.toLowerCase()).not.toContain(name.toLowerCase())
  })

  it('never shows a price (A8)', () => {
    for (const s of lockStrings) expect(s).not.toMatch(/₹|\bRs\b/)
  })

  it('headlines are 6 words or fewer (B1)', () => {
    for (const h of [copy.ls1.headline, copy.ls2.headline, copy.ls3.headline, copy.lockExtra.ls2Another.headline])
      expect(h.trim().split(/\s+/).length).toBeLessThanOrEqual(6)
  })

  it('uses the A8 wording from BUILD_KIT §8', () => {
    expect(copy.ls1.headline).toBe('Wedding next weekend: add a jacket')
    expect(copy.ls2.eyebrow).toBe('SANGEET · SAT 5 DEC')
    expect(copy.lockExtra.ambient).toBe('Look ready for the wedding')
  })

  it('A1 price helpers reproduce §8 verbatim for j1, and swap labels match look.json prices', () => {
    const [j1, ...rest] = look.products
    expect(copy.a1Extra.tagNew(j1.price)).toBe(copy.a1.tag.new)
    expect(copy.a1Extra.rowWorth(j1.price)).toBe(copy.a1.row.worth)
    expect(copy.a1Extra.worthPrice(j1.price, j1.store)).toBe(copy.worth.price)
    for (const p of [j1, ...rest])
      expect(copy.swap[p.id as 'j1' | 'j2' | 'j3'].endsWith(copy.a1Extra.tagNew(p.price).slice(6))).toBe(true)
  })

  it('count helpers reproduce §8 verbatim', () => {
    expect(copy.lockExtra.ls2Sub(3, 3)).toBe(copy.ls2.sub)
    expect(copy.w1Extra.count(2, 3)).toBe(copy.w1.count)
  })

  it('the public vote page has no surname, phone number, or price other than the jacket', () => {
    const w1 = [...Object.values(copy.w1), copy.w1Extra.url, copy.w1Extra.closed, copy.w1Extra.alt, copy.w1Extra.flatlayAlt]
    for (const s of w1) {
      expect(s).not.toMatch(/₹/)
      expect(s).not.toMatch(/\d{5,}|\+91/)
    }
    expect(copy.w1Extra.caption('Maroon Nehru jacket', 1699)).toBe('Maroon Nehru jacket · ₹1,699')
  })

  it('keeps the names inside the app', () => {
    expect(copy.a1.title).toBe("Rohan's wedding")
    expect(copy.wa.message).toContain('Rohan')
  })
})
