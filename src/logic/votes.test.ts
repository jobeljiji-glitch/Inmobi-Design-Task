import { describe, expect, it } from 'vitest'
import { glance2, majorityYes, primaryAction, glance2Variant, nextVoter, shouldShowGlance2, voteSummary } from './votes'
import { cutoffFor } from './checkout'
import { event } from './fixtures'
import type { Vote, VoteChoice } from './types'

const v = (memberId: string, choice: VoteChoice, at = '2026-11-29T10:00'): Vote => ({ memberId, choice, at })
const SENT = '2026-11-28T20:00'
const CUTOFF = cutoffFor(event.deliverBy) // Tue 1 Dec 23:59

describe('voteSummary', () => {
  it('counts only: yes / try another / pending', () => {
    const s = voteSummary([v('f1', 'yes'), v('f2', 'tryAnother')], 3, { now: '2026-11-29T12:00', sentAt: SENT })
    expect(s).toMatchObject({ yes: 1, tryAnother: 1, pending: 1, total: 3, closed: false, verdict: 'open' })
    expect(JSON.stringify(s)).not.toMatch(/Priya|Meera|Anil|f1|f2/)
  })
  it('closes when everyone has voted (happy path: 3 of 3 yes)', () => {
    const s = voteSummary([v('f1', 'yes'), v('f2', 'yes'), v('f3', 'yes')], 3)
    expect(s).toMatchObject({ yes: 3, pending: 0, closed: true, verdict: 'yes' })
  })
  it('closes 24 h after sending even with votes pending', () => {
    expect(voteSummary([v('f1', 'yes')], 3, { now: '2026-11-29T19:59', sentAt: SENT }).closed).toBe(false)
    expect(voteSummary([v('f1', 'yes')], 3, { now: '2026-11-29T20:00', sentAt: SENT })).toMatchObject({
      closed: true,
      verdict: 'yes',
    })
  })
  it('nobody voted: closes empty after 24 h', () => {
    expect(voteSummary([], 3, { now: '2026-11-30T18:58', sentAt: SENT })).toMatchObject({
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
    const split = voteSummary([v('f1', 'yes'), v('f2', 'tryAnother')], 2)
    expect(split.verdict).toBe('split')
    expect(glance2Variant(split)).toBeNull()
    expect(voteSummary([v('f1', 'tryAnother'), v('f1', 'yes')], 1)).toMatchObject({ yes: 1, tryAnother: 0, verdict: 'yes' })
  })
})

describe('shouldShowGlance2', () => {
  const allYes = voteSummary([v('f1', 'yes'), v('f2', 'yes'), v('f3', 'yes')], 3)
  it('happy path: votes in, Mon 30 Nov before the cut-off, not bought', () => {
    expect(CUTOFF).toBe('2026-12-01T23:59')
    expect(shouldShowGlance2(allYes, '2026-11-30T18:58', CUTOFF, false)).toBe(true)
    expect(glance2Variant(allYes)).toBe('yes')
  })
  it('not while votes are still open', () => {
    const open = voteSummary([v('f1', 'yes')], 3, { now: '2026-11-29T12:00', sentAt: SENT })
    expect(shouldShowGlance2(open, '2026-11-29T12:00', CUTOFF, false)).toBe(false)
  })
  it('not when nobody voted', () => {
    const none = voteSummary([], 3, { now: '2026-11-30T18:58', sentAt: SENT })
    expect(shouldShowGlance2(none, '2026-11-30T18:58', CUTOFF, false)).toBe(false)
  })
  it('not after the cut-off', () => {
    expect(shouldShowGlance2(allYes, '2026-12-02T09:00', CUTOFF, false)).toBe(false)
  })
  it('not once purchased', () => {
    expect(shouldShowGlance2(allYes, '2026-11-30T18:58', CUTOFF, true)).toBe(false)
  })
})

describe('glance2 (LS2 only once the votes are actually in)', () => {
  const LS1 = '2026-11-28T19:42'
  const LS2 = '2026-11-30T18:58'
  const base = { groupSize: 3, now: LS2, cutoff: CUTOFF, purchased: false }
  const yes3 = [v('f1', 'yes'), v('f2', 'yes'), v('f3', 'yes')]
  it('hidden if the question was never sent', () => {
    expect(glance2({ ...base, votes: [] }).show).toBe(false)
  })
  it('hidden when sent but nobody voted', () => {
    expect(glance2({ ...base, votes: [], sentAt: LS1 }).show).toBe(false)
  })
  it('hidden while votes are open (sent an hour ago, 2 of 3 in)', () => {
    expect(glance2({ ...base, votes: yes3.slice(0, 2), sentAt: '2026-11-30T18:00' }).show).toBe(false)
  })
  it('happy path: 3 of 3 yes on Mon', () => {
    expect(glance2({ ...base, votes: yes3, sentAt: LS1 })).toEqual({
      show: true,
      variant: 'yes',
      yes: 3,
      tryAnother: 0,
      total: 3,
    })
  })
  it('1 yes of 3 after the 24 h window: no "They said yes" (not a majority), family photo only', () => {
    expect(glance2({ ...base, votes: [v('f1', 'yes')], sentAt: LS1 }).show).toBe(false)
  })
  it('2 of 3 yes after the window: "They said yes"', () => {
    expect(glance2({ ...base, votes: yes3.slice(0, 2), sentAt: LS1 })).toMatchObject({ show: true, variant: 'yes', yes: 2 })
  })
  it('2 yes + 1 try another: yes (majority of the family)', () => {
    const votes = [v('f1', 'yes'), v('f2', 'yes'), v('f3', 'tryAnother')]
    expect(glance2({ ...base, votes, sentAt: LS1 })).toMatchObject({ show: true, variant: 'yes' })
  })
  it('most votes cast said try another: the try-another card', () => {
    expect(glance2({ ...base, votes: [v('f1', 'tryAnother')], sentAt: LS1 })).toMatchObject({
      show: true,
      variant: 'tryAnother',
      tryAnother: 1,
    })
    const votes = [v('f1', 'tryAnother'), v('f2', 'tryAnother'), v('f3', 'yes')]
    expect(glance2({ ...base, votes, sentAt: LS1 })).toMatchObject({ show: true, variant: 'tryAnother' })
  })
  it('a 1–1 split after the window: no Glance 2', () => {
    expect(glance2({ ...base, votes: [v('f1', 'yes'), v('f2', 'tryAnother')], sentAt: LS1 }).show).toBe(false)
  })
  it('family said try another', () => {
    const votes = [v('f1', 'tryAnother'), v('f2', 'tryAnother'), v('f3', 'tryAnother')]
    expect(glance2({ ...base, votes, sentAt: LS1 })).toMatchObject({ show: true, variant: 'tryAnother', tryAnother: 3 })
  })
  it('hidden after the cut-off (edge) and once bought', () => {
    expect(glance2({ ...base, votes: yes3, sentAt: LS1, cutOffPassed: true }).show).toBe(false)
    expect(glance2({ ...base, votes: yes3, sentAt: LS1, purchased: true }).show).toBe(false)
  })
  it('counts only: no member ids or names in the output', () => {
    expect(JSON.stringify(glance2({ ...base, votes: yes3, sentAt: LS1 }))).not.toMatch(/f1|f2|f3|Priya|Meera|Anil/)
  })
})

describe('nextVoter', () => {
  const fam = [{ id: 'f1' }, { id: 'f2' }, { id: 'f3' }]
  it('is the first member without a vote, then null', () => {
    expect(nextVoter([], fam)).toBe('f1')
    expect(nextVoter([v('f1', 'yes')], fam)).toBe('f2')
    expect(nextVoter([v('f1', 'yes'), v('f3', 'yes'), v('f2', 'tryAnother')], fam)).toBeNull()
  })
})

describe('majorityYes (more than half of the people asked)', () => {
  const s = (votes: Vote[], size = 3) => voteSummary(votes, size)
  it('needs a majority of the whole group, not of the votes cast', () => {
    expect(majorityYes(s([]))).toBe(false)
    expect(majorityYes(s([v('f1', 'yes')]))).toBe(false)
    expect(majorityYes(s([v('f1', 'yes'), v('f2', 'yes')]))).toBe(true)
    expect(majorityYes(s([v('f1', 'yes'), v('f2', 'tryAnother'), v('f3', 'tryAnother')]))).toBe(false)
    expect(majorityYes(s([v('f1', 'yes'), v('f2', 'yes'), v('f3', 'yes')]))).toBe(true)
  })
  it('follows the size of the group asked: 2 of 4 is not enough, 3 of 5 is, 2 of 2 is', () => {
    expect(majorityYes(s([v('w1', 'yes'), v('w2', 'yes')], 4))).toBe(false)
    expect(majorityYes(s([v('w1', 'yes'), v('w2', 'yes'), v('w3', 'yes')], 4))).toBe(true)
    expect(majorityYes(s([v('c1', 'yes'), v('c2', 'yes')], 5))).toBe(false)
    expect(majorityYes(s([v('c1', 'yes'), v('c2', 'yes'), v('c3', 'yes')], 5))).toBe(true)
    expect(majorityYes(s([v('p1', 'yes')], 2))).toBe(false)
    expect(majorityYes(s([v('p1', 'yes'), v('p2', 'yes')], 2))).toBe(true)
  })
})

describe('primaryAction (A1 bottom bar follows how he decides)', () => {
  it('asksFirst before a majority yes: Get opinions leads, Buy is secondary', () => {
    expect(primaryAction('asksFirst', false)).toEqual({ primary: 'ask', secondary: 'buy' })
  })
  it('decidesAlone: Buy leads, Get opinions is secondary', () => {
    expect(primaryAction('decidesAlone', false)).toEqual({ primary: 'buy', secondary: 'ask' })
  })
  it('any style after a majority yes: Buy leads, Ask again is secondary', () => {
    expect(primaryAction('asksFirst', true)).toEqual({ primary: 'buy', secondary: 'askAgain' })
    expect(primaryAction('decidesAlone', true)).toEqual({ primary: 'buy', secondary: 'askAgain' })
  })
})
