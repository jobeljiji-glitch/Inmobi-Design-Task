import { canShowCard } from './caps'
import { isOptedIn } from './eligibility'
import type { CardEvent, Instant, ScenarioPoint, Settings } from './types'

/** What the lock screen shows in its card slot. */
export type LockView = 'card' | 'pill' | 'wallpaper'

/**
 * Re-entering the same simulated moment (refresh, jump list, back) is the same showing, not a new one:
 * ignore 'shown' events for this card at this instant so the daily / event caps don't hide it.
 */
export const historyBefore = (history: CardEvent[], card: string, now: Instant) =>
  history.filter((h) => !(h.action === 'shown' && h.card === card && h.at === now))

/** True if this card was already recorded as shown at this instant (so don't record it twice). */
export const alreadyShown = (history: CardEvent[], card: string, now: Instant) =>
  history.some((h) => h.action === 'shown' && h.card === card && h.at === now)

/**
 * LS0 is after the event: family wallpaper only. Otherwise the caps decide: card, the quiet pill
 * ("Show me less"), or nothing. Dismissals land in the history, so Not now / Not for this event hide the
 * card, Fewer like this leaves the pill, and Undo (which restores the history) brings the card back.
 */
export function lockView(input: {
  point: ScenarioPoint
  history: CardEvent[]
  now: Instant
  settings: Settings
  eventId: string
  /** LS2 needs the votes in (votes.ts glance2().show). Off by default, so LS2 never claims a yes it doesn't have. */
  glance2Show?: boolean
  /** LS3 (Sat 5 pm) is opt-in: only if he bought and ticked "Remind me" at checkout. Off by default. */
  reminderOn?: boolean
}): LockView {
  const { point, history, now, settings, eventId } = input
  if (point === 'ls0') return 'wallpaper'
  // A0: without calendar + orders consent the stylist has nothing to go on, so it stays silent.
  if (!isOptedIn(settings)) return 'wallpaper'
  if (point === 'ls2' && !input.glance2Show) return 'wallpaper'
  if (point === 'ls3' && !input.reminderOn) return 'wallpaper'
  const d = canShowCard(historyBefore(history, point, now), now, settings, eventId)
  if (!d.show) return 'wallpaper'
  return d.variant === 'chip' ? 'pill' : 'card'
}

/**
 * Lock-screen image when the look shows: the flat-lay (outfit only) if he turned on Hide my photo, or never
 * gave the photo permission in A0 (no photo, no render of him).
 */
export const showFlatLay = (settings: Settings) => settings.hidePhoto || !settings.consent.photo
