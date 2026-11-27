import { describe, expect, it } from 'vitest'
import { glance2Variant, shouldShowGlance2, voteSummary } from './votes'
import { cutoffFor } from './checkout'
import { event } from './fixtures'
import type { Vote, VoteChoice } from './types'

const v = (memberId: string, choice: VoteChoice, at = '2026-11-30T10:00'): Vote => ({ memberId, choice, at })
const SENT = '2026-11-29T20:00'
const CUTOFF = cutoffFor(event.deliverBy) // Tue 2 Dec 23:59

describe('voteSummary', () => {
  it('counts only: yes / try another / pending', () => {
    const s = voteSummary([v('f1', 'yes'), v('f2', 'tryAnother')], 3, { now: '2026-11-30T12:00', sentAt: SENT })
    expect(s).toMatchObject({ yes: 1, tryAnother: 1, pending: 1, total: 3, closed: false, verdict: 'open' })
    expect(JSON.stringify(s)).not.toMatch(/Priya|Meera|Anil|f1|f2/)
  })
  it('closes when everyone has voted (happy path: 3 of 3 yes)', () => {
    const s = voteSummary([v('f1', 'yes'), v('f2', 'yes'), v('f3', 'yes')], 3)
    expect(s).toMatchObject({ yes: 3, pending: 0, closed: true, verdict: 'yes' })
  })
  it('closes 24 h after sending even with votes pending', () => {
    expect(voteSummary([v('f1', 'yes')], 3, { now: '2026-11-30T19:59', sentAt: SENT }).closed).toBe(false)
    expect(voteSummary([v('f1', 'yes')], 3, { now: '2026-11-30T20:00', sentAt: SENT })).toMatchObject({
      closed: true,
      verdict: 'yes',
    })
  })
  it('nobody voted: closes empty after 24 h', () => {
    expect(voteSummary([], 3, { now: '2026-12-01T18:58', sentAt: SENT })).toMatchObject({
      closed: true,
      verdict: 'none',
      pending: 3,
    })
  })
  it('family said try another', () => {
    const s = voteSummary([v('f1', 'tryAnother'), v('f2', 'tryAnother'), v('f3', 'yes')], 3)
    expect(s.verdict).toBe('tryAnother')
    expect(glance2Variant(s)).toBe('tryAnother')
  })
  it('a tie is split; the latest vote per member wins', () => {
    expect(voteSummary([v('f1', 'yes'), v('f2', 'tryAnother')], 2).verdict).toBe('split')
    expect(voteSummary([v('f1', 'tryAnother'), v('f1', 'yes')], 1)).toMatchObject({ yes: 1, tryAnother: 0, verdict: 'yes' })
  })
})

describe('shouldShowGlance2', () => {
  const allYes = voteSummary([v('f1', 'yes'), v('f2', 'yes'), v('f3', 'yes')], 3)
  it('happy path: votes in, Mon 1 Dec before the cut-off, not bought', () => {
    expect(CUTOFF).toBe('2026-12-02T23:59')
    expect(shouldShowGlance2(allYes, '2026-12-01T18:58', CUTOFF, false)).toBe(true)
    expect(glance2Variant(allYes)).toBe('yes')
  })
  it('not while votes are still open', () => {
    const open = voteSummary([v('f1', 'yes')], 3, { now: '2026-11-30T12:00', sentAt: SENT })
    expect(shouldShowGlance2(open, '2026-11-30T12:00', CUTOFF, false)).toBe(false)
  })
  it('not when nobody voted', () => {
    const none = voteSummary([], 3, { now: '2026-12-01T18:58', sentAt: SENT })
    expect(shouldShowGlance2(none, '2026-12-01T18:58', CUTOFF, false)).toBe(false)
  })
  it('not after the cut-off', () => {
    expect(shouldShowGlance2(allYes, '2026-12-03T09:00', CUTOFF, false)).toBe(false)
  })
  it('not once purchased', () => {
    expect(shouldShowGlance2(allYes, '2026-12-01T18:58', CUTOFF, true)).toBe(false)
  })
})
