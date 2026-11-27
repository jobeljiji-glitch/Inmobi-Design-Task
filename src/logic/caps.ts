import { dateOf, hourOf, toMinutes } from './time'
import type { CardEvent, Instant, Settings } from './types'

export const MAX_PER_EVENT = 3
export const SNOOZE_HOURS = 24
export const QUIET_START = 22
export const QUIET_END = 8

export type CardBlock = 'off' | 'stopped' | 'quietHours' | 'eventCap' | 'snoozed' | 'dailyCap'

export type CardDecision = { show: true; variant: 'card' | 'chip' } | { show: false; reason: CardBlock }

export const inQuietHours = (now: Instant) => {
  const h = hourOf(now)
  return h >= QUIET_START || h < QUIET_END
}

/**
 * Frequency caps for one event's stylist cards: max 1 per day and 3 per event,
 * never in quiet hours (22:00–08:00), never after "Not for this event" or Off,
 * and "Not now" snoozes for 24 h. "Show me less" shows the ambient chip instead of the card.
 */
export function canShowCard(history: CardEvent[], now: Instant, settings: Settings, eventId: string): CardDecision {
  if (settings.showMode === 'off') return { show: false, reason: 'off' }
  const mine = history.filter((h) => h.eventId === eventId)
  if (settings.stoppedEventIds.includes(eventId) || mine.some((h) => h.action === 'notForEvent'))
    return { show: false, reason: 'stopped' }
  if (settings.quietHours && inQuietHours(now)) return { show: false, reason: 'quietHours' }
  const shown = mine.filter((h) => h.action === 'shown')
  if (shown.length >= MAX_PER_EVENT) return { show: false, reason: 'eventCap' }
  const lastNotNow = mine.filter((h) => h.action === 'notNow').at(-1)
  if (lastNotNow && toMinutes(now) - toMinutes(lastNotNow.at) < SNOOZE_HOURS * 60)
    return { show: false, reason: 'snoozed' }
  if (shown.some((h) => dateOf(h.at) === dateOf(now))) return { show: false, reason: 'dailyCap' }
  return { show: true, variant: settings.showMode === 'less' ? 'chip' : 'card' }
}
