import { toMinutes } from './time'
import type { DecisionStyle, Instant, Vote } from './types'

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
  groupSize: number,
  opts: { now?: Instant; sentAt?: Instant } = {},
): VoteSummary {
  const latest = new Map<string, Vote>()
  for (const v of votes) latest.set(v.memberId, v)
  const all = [...latest.values()]
  const yes = all.filter((v) => v.choice === 'yes').length
  const tryAnother = all.length - yes
  const pending = Math.max(0, groupSize - all.length)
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
  return { yes, tryAnother, pending, total: groupSize, closed, verdict }
}

/** Glance 2 only if votes are in AND before the cut-off AND not yet bought. */
export function shouldShowGlance2(summary: VoteSummary, now: Instant, cutoff: Instant, purchased: boolean): boolean {
  const votesIn = summary.closed && summary.yes + summary.tryAnother > 0
  return votesIn && toMinutes(now) < toMinutes(cutoff) && !purchased
}

/**
 * Which LS2 card the votes honestly support, if any:
 * - "They said yes" only with a majority of the whole group asked (2 of 3, 3 of 3), never 1 of 3.
 * - "They'd pick another" (CTA opens the swap strip) if most of the votes cast said try another.
 * - otherwise null: no Glance 2, his wallpaper stays.
 */
export const glance2Variant = (s: VoteSummary): 'yes' | 'tryAnother' | null => {
  if (!s.closed) return null
  if (s.yes > s.total / 2) return 'yes'
  if (s.tryAnother > s.yes) return 'tryAnother'
  return null
}

export type Glance2 = {
  show: boolean
  /** Only meaningful when `show` is true. */
  variant: 'yes' | 'tryAnother'
  /** Counts only, never names. */
  yes: number
  tryAnother: number
  total: number
}

/**
 * LS2 ("They said yes" / "They'd pick another") from the raw state. Never shown before the
 * question was sent or before any vote is in, after the cut-off (real or the reviewer edge), or once bought.
 */
export function glance2(input: {
  votes: Vote[]
  groupSize: number
  sentAt?: Instant
  now: Instant
  cutoff: Instant
  purchased: boolean
  cutOffPassed?: boolean
}): Glance2 {
  const summary = voteSummary(input.votes, input.groupSize, { now: input.now, sentAt: input.sentAt })
  const variant = glance2Variant(summary)
  const show =
    !!input.sentAt &&
    variant !== null &&
    !input.cutOffPassed &&
    shouldShowGlance2(summary, input.now, input.cutoff, input.purchased)
  return {
    show,
    variant: variant ?? 'yes',
    yes: summary.yes,
    tryAnother: summary.tryAnother,
    total: summary.total,
  }
}

/** The vote page has no login: each visit is simulated as the next family member who hasn't voted yet. */
export const nextVoter = (votes: Vote[], family: { id: string }[]): string | null =>
  family.find((f) => !votes.some((v) => v.memberId === f.id))?.id ?? null

/**
 * Most of the people asked said yes: more than half of the whole group (2 of 3, 3 of 4, 3 of 5), even while
 * votes are pending. Counts only.
 */
export const majorityYes = (s: VoteSummary): boolean => s.yes > s.total / 2

export type PrimaryAction = { primary: 'ask' | 'buy'; secondary: 'buy' | 'ask' | 'askAgain' }

/**
 * A1's bottom bar follows how he decides:
 * - asksFirst, before a majority yes: primary "Get opinions", secondary "Buy".
 * - decidesAlone: primary "Buy in L · ₹…", secondary "Get opinions".
 * - any style, after a majority yes: primary "Buy in L · ₹…", secondary "Ask again".
 */
export function primaryAction(style: DecisionStyle, majority: boolean): PrimaryAction {
  if (majority) return { primary: 'buy', secondary: 'askAgain' }
  return style === 'decidesAlone' ? { primary: 'buy', secondary: 'ask' } : { primary: 'ask', secondary: 'buy' }
}
