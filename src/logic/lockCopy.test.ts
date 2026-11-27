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
    for (const h of [copy.ls1.headline, copy.ls2.headline, copy.ls3.headline])
      expect(h.trim().split(/\s+/).length).toBeLessThanOrEqual(6)
  })

  it('uses the A8 wording from BUILD_KIT §8', () => {
    expect(copy.ls1.headline).toBe('Wedding next weekend: add a jacket')
    expect(copy.ls2.eyebrow).toBe('SANGEET · SAT 6 DEC')
    expect(copy.lockExtra.ambient).toBe('Look ready for the wedding')
  })

  it('keeps the names inside the app', () => {
    expect(copy.a1.title).toBe("Rohan's wedding")
    expect(copy.wa.message).toContain('Rohan')
  })
})
