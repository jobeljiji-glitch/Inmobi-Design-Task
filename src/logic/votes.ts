import { toMinutes } from './time'
import type { Instant, Vote } from './types'

export const VOTE_WINDOW_HOURS = 24

export type VoteSummary = {
  yes: number
  tryAnother: number
  pending: number
  total: number
  closed: boolean
  /** Counts only, never names. */
  verdict: 'open' | 'yes' | 'tryAnother' | 'split' | 'none'
}

/**
 * Counts only (yes / try another / pending). Closes 24 h after `sentAt`
 * or once everyone has voted. One vote per member; the latest wins.
 */
export function voteSummary(
  votes: Vote[],
  familySize: number,
  opts: { now?: Instant; sentAt?: Instant } = {},
): VoteSummary {
  const latest = new Map<string, Vote>()
  for (const v of votes) latest.set(v.memberId, v)
  const all = [...latest.values()]
  const yes = all.filter((v) => v.choice === 'yes').length
  const tryAnother = all.length - yes
  const pending = Math.max(0, familySize - all.length)
  const expired =
    !!opts.now && !!opts.sentAt && toMinutes(opts.now) - toMinutes(opts.sentAt) >= VOTE_WINDOW_HOURS * 60
  const closed = pending === 0 || expired
  let verdict: VoteSummary['verdict'] = 'open'
  if (closed) {
    if (all.length === 0) verdict = 'none'
    else if (yes > tryAnother) verdict = 'yes'
    else if (tryAnother > yes) verdict = 'tryAnother'
    else verdict = 'split'
  }
  return { yes, tryAnother, pending, total: familySize, closed, verdict }
}

/** Glance 2 only if votes are in AND before the cut-off AND not yet bought. */
export function shouldShowGlance2(summary: VoteSummary, now: Instant, cutoff: Instant, purchased: boolean): boolean {
  const votesIn = summary.closed && summary.yes + summary.tryAnother > 0
  return votesIn && toMinutes(now) < toMinutes(cutoff) && !purchased
}

/** "Family says yes" or "Family suggests another option" (its CTA opens the swap sheet). */
export const glance2Variant = (s: VoteSummary): 'yes' | 'tryAnother' =>
  s.verdict === 'tryAnother' ? 'tryAnother' : 'yes'
